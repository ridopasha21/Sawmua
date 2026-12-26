"""3350 sayılı Karar (İthalat Rejimi) II sayılı listesinde gümrük vergisi yüzde olmayan (maktu, bileşik, en az / en çok sınırlı)
satırları bütün ülke sütunlarıyla içeri alır. import-gv-igv.py bu satırları almaz.

Kullanım:
  python3 scripts/import-ozgul-gv.py REJİM.zip --yil 2026 --kontrol 2026-12-26 --url <zip adresi> \
      --gecis "2026-01-31:KATAR:5701:1.1%<0.4/m2:10790 sayılı Karar geçici m.1" --gecis "2026-01-31:KATAR::0:10790 sayılı Karar geçici m.1"

Çıktı: data/ozgul-gv-YYYY.js (üretilmiş dosya; elle düzenlenmez). Yeni yılın dosyası data/donemler.js içinde o döneme bağlanır.
Kurallar:
- Tanınmayan hücre, başlık ya da dipnot işlemi durdurur; bilinmeyen değer sıfır yazılmaz.
- --gecis bitiş:sütun:kod öneki:eski oran:dayanak. O güne kadar (gün dahil) sütunun eski oranı geçerlidir (artan vergide geçici madde);
  uyan ilk kayıt uygulanır, boş önek bütün satırlardır. Eski oran bir önceki yılın rejim dosyasından okunur.
Gerekli: openpyxl.
"""
import argparse, hashlib, io, json, re, zipfile
from pathlib import Path
import openpyxl

DATA = Path(__file__).resolve().parents[1] / 'data'
SANAYI = [['S1'], ['KATAR'], ['BAE'], ['EAGÜ'], ['ÖTDÜ'], ['GYÜ'], ['DÜ']]
BIRIM = [(r'/%VOL/HL', 'vol'), (r'/HL', 'hl'), (r'/1000KG/NET', 'ton'), (r'/100KG/BR', 'brut'), (r'/100M(?!\d)', 'metre'), (r'/M2', 'm2'), (r'/?ADET', 'adet')]
SAYI = r'\d+(?:\.\d+)?'


def terim(s):
    """Baştaki tek terim: “0.9EURO/%VOL/HL” → ('0.9/vol', kalan); “17.3” → ('17.3%', kalan)."""
    m = re.match(SAYI, s)
    assert m, s
    kalan = s[m.end():]
    e = re.match(r'EURO?', kalan)
    if not e:
        return m[0] + '%', kalan
    kalan = kalan[e.end():]
    for r, ad in BIRIM:
        if b := re.match(r, kalan):
            return m[0] + '/' + ad, kalan[b.end():]
    raise AssertionError('Birim tanınmadı: ' + s)


def coz(v):
    """Hücre → (ifade, hücredeki dipnotlar). İfade: “17.3%>1/vol” (en az), “8%<2.8/m2” (en çok), “0.9/vol+6.4/hl” (toplam)."""
    s = re.sub(r'\s+', '', str(v)).upper().replace(',', '.')
    notlar = re.findall(r'\((\d+)\)', s)
    s = re.sub(r'\(\d+\)', '', s)
    if re.fullmatch(SAYI, s):
        return re.sub(r'\.0+$', '', s), notlar
    out, s = terim(s)
    while s:
        isaret = next(((k, i) for k, i in (('+', '+'), ('MIN', '>'), ('MAX', '<')) if s.startswith(k)), None)
        assert isaret, v
        t, s = terim(s[len(isaret[0]):])
        out += isaret[1] + t
    assert re.fullmatch(r'[^<>]+(>[^<>+]+)?(<[^<>+]+)?', out), out
    return out, notlar


def basliklar(rows):
    for r in rows[:7]:
        c = ['' if x is None else str(x).strip() for x in r]
        if c[2:9] == list('1234567'):
            return SANAYI
    # 7 numaralı sütun başlıkları iki satıra yayılabilir (GTS sütunları bir alt satırda)
    for r, a in zip(rows[:6], rows[1:7]):
        c = [str(x if x is not None else y if y is not None else '').strip() for x, y in zip(r, a)]
        d = [str(y if y is not None else x if x is not None else '').strip() for x, y in zip(r, a)]
        if d[2:9] == list('1234567') or c[2:9] == list('1234567'):
            return SANAYI
        if c[2].startswith('AB') and 'DÜ' in c:
            return [[g for g in re.split(r'[,\s]+', x.replace('F. ADA', 'F.ADA')) if g] for x in d[2:c.index('DÜ') + 1]]
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('zip'); ap.add_argument('--yil', required=True); ap.add_argument('--kontrol', required=True); ap.add_argument('--url', required=True)
    ap.add_argument('--gecis', action='append', default=[])
    a = ap.parse_args()
    sayfalar, satirlar, dipnotlar = [], {}, {}
    z = zipfile.ZipFile(a.zip)
    for ad in z.namelist():
        if not re.search(r'(^|/)II say.*\.xlsx$', ad, re.I):
            continue
        for ws in openpyxl.load_workbook(io.BytesIO(z.read(ad)), read_only=True, data_only=True).worksheets:
            rows = [list(r) + [None] * 14 for r in ws.iter_rows(values_only=True)]
            bas, sira, metin = basliklar(rows), None, {}
            for r in rows:
                if m := re.match(r'\s*\((\d+|[a-z])\)[\s:]*(.+)', str(r[0] or ''), re.S):
                    metin[m[1]] = ' '.join(m[2].split())
            for i, r in enumerate(rows, 1):
                kod = re.sub(r'[\s.]', '', str(r[0] or ''))
                if not re.fullmatch(r'\d{11,12}', kod) or not any(re.search('EUR', str(x), re.I) for x in r[2:14]):
                    continue
                assert bas, (ad, ws.title)
                kod = kod.zfill(12)
                assert kod not in satirlar, kod
                hucre = [coz(v) for v in r[2:2 + len(bas)]]
                notlar = re.findall(r'\d+|[a-z]', str(r[1] or '')) + hucre[-1][1]
                assert set(notlar) <= set(metin), (kod, notlar)
                if sira is None:
                    sira = len(sayfalar)
                    sayfalar.append({'sayfa': ws.title.strip(), 'sutunlar': bas})
                dipnotlar.setdefault(sira, {}).update({n: metin[n] for n in notlar})
                satirlar[kod] = f"{sira}|{i}|{','.join(h[0] for h in hucre)}|{'.'.join(notlar)}"
    gecis = [dict(zip(('bitis', 'sutun', 'onek', 'oran', 'dayanak'), g.split(':', 4))) for g in a.gecis]
    j = lambda v: json.dumps(v, ensure_ascii=False)
    meta = {'karar': '3350 sayılı Karar', 'liste': 'II sayılı Liste', 'dosya': Path(a.zip).name, 'sha256': hashlib.sha256(Path(a.zip).read_bytes()).hexdigest(), 'url': a.url, 'kontrol': a.kontrol}
    hedef = DATA / f'ozgul-gv-{a.yil}.js'
    hedef.write_text('// ÜRETİLMİŞ DOSYA: elle düzenlemeyin. Kaynak: scripts/import-ozgul-gv.py\n'
        '// 3350 sayılı Karar, II sayılı liste: gümrük vergisi yüzde olmayan satırlar. satirlar: sayfa sırası|Excel satırı|sütunlar|dipnotlar.\n'
        '// İfade: “N%” gümrük kıymetinin yüzdesi, “N/birim” avro; “+” toplanır, “>” en az, “<” en çok. Birimler: vol (hektolitredeki her %1 alkol),\n'
        '// hl (hektolitre), ton (1000 kg net), brut (100 kg brüt), metre (100 m), m2, adet. Düz sayı yüzde orandır.\n'
        '// gecis: “bitis” gününe kadar (dahil) sütunun eski oranı; koda uyan ilk kayıt geçerlidir.\n'
        f'export const OZGUL_GV_{a.yil} = Object.freeze({{\n  meta: {j(meta)},\n  sayfalar: [\n' + ''.join(f'    {j(s)},\n' for s in sayfalar) + '  ],\n'
        '  dipnotlar: {\n' + ''.join(f'    {j(str(k))}: {j(v)},\n' for k, v in sorted(dipnotlar.items())) + '  },\n'
        f'  gecis: {j(gecis)},\n  satirlar: {{\n' + ''.join(f'    {j(k)}: {j(v)},\n' for k, v in sorted(satirlar.items())) + '  },\n});\n', encoding='utf-8')
    print(f'{len(satirlar)} GTİP · {len(sayfalar)} sayfa → {hedef.name}')


if __name__ == '__main__':
    main()
