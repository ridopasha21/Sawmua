#!/usr/bin/env python3
"""Google Drive yedeği için main dalını 6 MB'ı aşmayan zip parçalarına böler.

Drive bağlantısı bir seferde yaklaşık 7 MB yükleyebildiği için:
  - sawmua-<tarih>-site.zip     : sitenin bütün dosyaları (scripts/veri hariç); tek başına siteyi çalıştırır
  - sawmua-<tarih>-kaynak-N.zip : scripts/veri altındaki resmî kaynak dosyaları, dosya bölünmeden parçalara dağıtılır
Geri yükleme: bütün zip'leri aynı klasöre açın (klasör yapısı korunur).
Kullanım: python3 scripts/yedek.py <çıktı klasörü>   → oluşan dosyaları ve SHA-256'larını yazar
"""
import hashlib, io, subprocess, sys, zipfile, datetime as dt
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
SINIR = 6 * 1024 * 1024


def main():
    cikti = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/sawmua-yedek'); cikti.mkdir(parents=True, exist_ok=True)
    for f in cikti.glob('sawmua-*.zip'):
        f.unlink()
    tarih = dt.date.today().isoformat()
    dosyalar = subprocess.run(['git', 'ls-tree', '-r', '--name-only', 'origin/main'], cwd=KOK, capture_output=True, text=True, check=True).stdout.split()
    oku = lambda p: subprocess.run(['git', 'show', 'origin/main:' + p], cwd=KOK, capture_output=True, check=True).stdout
    site = [p for p in dosyalar if not p.startswith('scripts/veri/')]
    kaynak = sorted((p for p in dosyalar if p.startswith('scripts/veri/')), key=lambda p: p)
    parcalar = [('site', site)]
    # Kaynak dosyaları sıkıştırılmış boyuta göre parçalara dağıt
    grup, boy, n = [], 0, 1
    for p in kaynak:
        b = len(zlib_boy(oku(p)))
        if grup and boy + b > SINIR:
            parcalar.append((f'kaynak-{n}', grup)); grup, boy, n = [], 0, n + 1
        grup.append(p); boy += b
    if grup:
        parcalar.append((f'kaynak-{n}', grup))
    for ad, ps in parcalar:
        yol = cikti / f'sawmua-{tarih}-{ad}.zip'
        with zipfile.ZipFile(yol, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
            for p in ps:
                z.writestr('sawmua/' + p, oku(p))
            if ad == 'site':
                z.writestr('sawmua/YEDEK-BENI-OKU.txt', f'sawmua yedeği ({tarih}). Bütün sawmua-{tarih}-*.zip dosyalarını aynı klasöre açın.\n'
                           'Site için klasörde "python3 -m http.server" yazıp http://localhost:8000 adresini açın.\n')
        h = hashlib.sha256(yol.read_bytes()).hexdigest()
        print(f'{h}  {yol}  {yol.stat().st_size}')
        if yol.stat().st_size > 7 * 1024 * 1024:
            raise SystemExit(f'{yol.name} 7 MB sınırını aşıyor')


def zlib_boy(b):
    import zlib
    return zlib.compress(b, 9)


if __name__ == '__main__':
    main()
