#!/usr/bin/env python3
"""Google Drive yedeği için main dalını 6 MB'ı aşmayan zip parçalarına böler.

Drive bağlantısı bir seferde yaklaşık 7 MB yükleyebildiği için bütün dosyalar, hiçbiri bölünmeden parçalara dağıtılır:
  - sawmua-<tarih>-site-N.zip   : sitenin dosyaları (scripts/veri dışındaki her şey)
  - sawmua-<tarih>-kaynak-N.zip : scripts/veri altındaki resmî kaynak dosyaları
Geri yükleme: bütün zip'leri aynı klasöre açın (klasör yapısı korunur); site için bütün site parçaları gerekir.
Zip'ler yazıldıktan sonra yeniden okunur ve origin/main'deki dosyalarla tek tek karşılaştırılır; fark varsa betik hata verir.
Kullanım: python3 scripts/yedek.py <çıktı klasörü>   → oluşan dosyaları ve SHA-256'larını yazar
"""
import hashlib, subprocess, sys, zipfile, zlib, datetime as dt
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
SINIR = 6 * 1024 * 1024
OKU = 'YEDEK-BENI-OKU.txt'


def git(*k, girdi=None):
    return subprocess.run(['git', *k], cwd=KOK, input=girdi, capture_output=True, check=True).stdout


def depo():
    """origin/main'deki dosyalar: {yol: (izin, blob özeti, içerik)}"""
    dosyalar = {}
    # -z: adında boşluk ya da Türkçe harf olan dosyalar da olduğu gibi gelir
    kayitlar = [k for k in git('ls-tree', '-r', '-z', 'origin/main').split(b'\0') if k]
    kayitlar = [(*k.split(b'\t', 1)[0].split(), k.split(b'\t', 1)[1].decode()) for k in kayitlar]
    yigin = git('cat-file', '--batch', girdi=b''.join(oz + b'\n' for _, _, oz, _ in kayitlar))
    i = 0
    for izin, _, oz, yol in kayitlar:
        son = yigin.index(b'\n', i)
        boy = int(yigin[i:son].split()[2])
        dosyalar[yol] = (int(izin, 8), oz.decode(), yigin[son + 1:son + 1 + boy])
        i = son + 1 + boy + 1
    return dosyalar


def parcala(ad, yollar, dosyalar):
    """Yolları, zip'i SINIR'ı aşmayacak gruplara dağıtır (sıkıştırılmış boy + zip'in dosya başına yazdığı künye)."""
    boylar = {p: len(zlib.compress(dosyalar[p][2], 9)) + 2 * len(('sawmua/' + p).encode()) + 100 for p in yollar}
    gruplar = []   # [boy, yollar]; büyükten küçüğe, yer olan ilk parçaya: parça sayısı az kalır
    for p in sorted(yollar, key=lambda p: (-boylar[p], p)):
        if boylar[p] > SINIR:
            raise SystemExit(f'{p} tek başına {SINIR} bayt sınırını aşıyor; yedeğe sığmıyor')
        g = next((g for g in gruplar if g[0] + boylar[p] <= SINIR), None)
        if g is None:
            gruplar.append(g := [0, []])
        g[0] += boylar[p]; g[1].append(p)
    return [(f'{ad}-{n}', sorted(g)) for n, (_, g) in enumerate(gruplar, 1)]


def main():
    cikti = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/sawmua-yedek'); cikti.mkdir(parents=True, exist_ok=True)
    for f in cikti.glob('sawmua-*.zip'):
        f.unlink()
    simdi = dt.datetime.now(); tarih = simdi.date().isoformat()
    dosyalar = depo()
    veri = lambda p: p.startswith('scripts/veri/')
    parcalar = parcala('site', [p for p in dosyalar if not veri(p)], dosyalar) + parcala('kaynak', [p for p in dosyalar if veri(p)], dosyalar)
    adlar = [f'sawmua-{tarih}-{ad}.zip' for ad, _ in parcalar]
    bilgi = (f'sawmua yedeği ({tarih}). {len(adlar)} parçanın hepsini aynı klasöre açın:\n' + ''.join(f'  {a}\n' for a in adlar) +
             'Site için sawmua klasöründe "python3 -m http.server" yazıp http://localhost:8000 adresini açın.\n')
    bulunan = {}
    for i, (ad, (_, yollar)) in enumerate(zip(adlar, parcalar)):
        yol = cikti / ad
        with zipfile.ZipFile(yol, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
            for p in yollar:
                kunye = zipfile.ZipInfo('sawmua/' + p, simdi.timetuple()[:6])
                kunye.compress_type, kunye.external_attr = zipfile.ZIP_DEFLATED, dosyalar[p][0] << 16
                z.writestr(kunye, dosyalar[p][2])
            if i == 0:
                z.writestr('sawmua/' + OKU, bilgi)
        with zipfile.ZipFile(yol) as z:
            for p in z.namelist():
                b = z.read(p)
                bulunan[p.removeprefix('sawmua/')] = hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest()
        boy = yol.stat().st_size
        print(f'{hashlib.sha256(yol.read_bytes()).hexdigest()}  {yol}  {boy}')
        if boy > 7 * 1024 * 1024:
            raise SystemExit(f'{ad} 7 MB sınırını aşıyor')
    bulunan.pop(OKU)
    if bulunan != {p: oz for p, (_, oz, _) in dosyalar.items()}:
        raise SystemExit('Yedek origin/main ile uyuşmuyor; yüklemeyin')
    print(f'{len(adlar)} parça, {len(bulunan)} dosya; hepsi origin/main ile aynı')


if __name__ == '__main__':
    main()
