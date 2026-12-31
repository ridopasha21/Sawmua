"""3350 sayılı Karar (İthalat Rejimi) III sayılı listesini (işlenmiş tarım ürünleri) içeri alır: ülkelere göre GV oranı ve
“tarım payı olarak tahsil edilecek ek mali yükümlülük” (EURO/100 kg net), Tablo 1 (bileşim kodu) ve Tablo 2 (T1, T2 tutarları).

Kullanım:
  python3 scripts/import-tarim-payi.py REJİM.zip --yil 2026 --kontrol 2026-12-26 --url <zip adresi> \
      --baslangic 2026-02-01 [--dipnot-baslangic 210690980019:3:2026-07-11]

Çıktı: data/tarim-payi-YYYY.js (üretilmiş dosya; elle düzenlenmez). Yeni yılın dosyası data/donemler.js içinde o döneme bağlanır.
Kurallar:
- Tanınmayan hücre, başlık ya da dipnot metni işlemi durdurur; bilinmeyen değer sıfır yazılmaz.
- Excel'deki hesap artığı (ör. 72,368) Resmî Gazete'de basılan basamağa yuvarlanır: GV 1, tarım payı 2 hane.
- --baslangic: oranların kesin geçerli olduğu ilk gün. Artan vergide Ocak ayında önceki yılın oranı sürer (10790 geçici m.1);
  2025 listesi işlenmediği için Ocak elle kalır.
- --dipnot-baslangic: yıl içinde bir satıra eklenen dipnotun başladığı gün (GTİP:dipnot:gün).
Gerekli: openpyxl, xlrd, python-docx ve Tablo 2 (.doc) için LibreOffice.
"""
import argparse, hashlib, io, json, re, subprocess, tempfile, zipfile
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
import docx, openpyxl, xlrd

DATA = Path(__file__).resolve().parents[1] / 'data'
GV = [['AB', 'BK', 'B-HER', 'EFTA', 'F.ADA'], ['G.KORE'], ['MLZ'], ['SNG'], ['KOS'], ['İRAN'], ['VNZ'], ['BAE'], ['EAGÜ'], ['ÖTDÜ'], ['GYÜ'], ['DÜ']]
PAY = [['AB', 'BK', 'EFTA', 'F.ADA'], ['G.KORE'], ['MLZ'], ['SNG'], ['KOS'], ['İRAN'], ['VNZ'], ['BAE'], ['DÜ']]


def grup(v):
    return [x for x in re.split(r'[,\s]+', str(v or '').replace('G. KORE', 'G.KORE').strip()) if x]


def sayi(v, hane):
    d = Decimal(repr(v) if isinstance(v, (int, float)) else str(v).strip().replace(',', '.'))
    assert d >= 0
    s = str(d.quantize(Decimal(1).scaleb(-hane), ROUND_HALF_UP))
    return s.rstrip('0').rstrip('.') if '.' in s else s


def pay(v):
    s = re.sub(r'\s', '', str(v))
    return s if s in ('T1', 'T2') else s.strip('()') if s in ('(i)', '(ii)', '(iii)') else sayi(v, 2)


def liste(b):
    ws = openpyxl.load_workbook(io.BytesIO(b), read_only=True, data_only=True).worksheets[0]
    rows = [list(r) + [None] * 24 for r in ws.iter_rows(values_only=True)]
    ust, gts = rows[3], rows[4]
    # 2027 listesinde BAE sonrasına hem GV hem tarım payı için UKR eklenmiştir.
    gv, paylar = GV, PAY
    if grup(ust[10]) == ['UKR']:
        gv = GV[:8] + [['UKR']] + GV[8:]
        paylar = PAY[:8] + [['UKR']] + PAY[8:]
    ayrim = 2 + len(gv)
    son = ayrim + len(paylar)
    bas = [grup(gts[i]) if ayrim - 4 <= i < ayrim - 1 else grup(ust[i]) for i in range(2, son)]
    assert bas == gv + paylar, bas
    satirlar, dipnotlar = {}, {}
    for i, r in enumerate(rows[5:], 6):
        ilk = str(r[0] or '').strip()
        kod = re.sub(r'\D', '', ilk).zfill(12)
        if re.fullmatch(r'[\d.]{11,20}', ilk):
            assert len(kod) == 12 and kod not in satirlar, ilk
            satirlar[kod] = '|'.join([str(i), ','.join(sayi(v, 1) for v in r[2:ayrim]), ','.join(pay(v) for v in r[ayrim:son]), '.'.join(re.findall(r'\d+', str(r[1] or '')))])
        elif m := re.match(r'\((\d+)\)\s*(.+)', ilk, re.S):
            dipnotlar[m[1]] = ' '.join(m[2].split())
        else:
            assert not ilk or re.match(r'\(i{1,3}\):|T1, T2:', ilk), ilk
    assert {n for s in satirlar.values() for n in s.split('|')[3].split('.') if n} <= set(dipnotlar)
    return ws.title.strip(), satirlar, dipnotlar, gv, paylar


def aralik(v, son=None):
    """“>= 1,5 <3” → [1.5, 3]; üst sınır yoksa null."""
    s = str(v).replace(' ', '').replace('|', '').replace(',', '.')
    m = re.fullmatch(r'(?:>=([\d.]+))?(?:<([\d.]+))?', s)
    assert m, v
    say = lambda x: int(float(x)) if float(x).is_integer() else float(x)
    return [say(m[1] or 0), say(m[2]) if m[2] else son]


def tablo1(b):
    sh = xlrd.open_workbook(file_contents=b).sheet_by_index(0)
    rows = [[str(c).strip().removesuffix('.0') for c in sh.row_values(r)] for r in range(sh.nrows)]
    n = next(i for i, r in enumerate(rows) if any('Nişasta/Glikoz' in c for c in r))
    # Nişasta başlıkları sütunlara hizalı değildir; her grup şekerin yeniden 0'dan başladığı sütunda başlar.
    nis = [aralik(x) for x in re.findall(r'>=\d+(?:<\d+)?', re.sub(r'[\s|]', '', ''.join(rows[n + 1][2:])))]
    seker = [(aralik(alt)[0], aralik(ust)[1] if ust else None) for alt, ust in zip(rows[n + 3][2:21], rows[n + 4][2:21])]
    sutunlar, g = [], -1
    for alt, ust in seker:
        g += alt == 0
        sutunlar.append([*nis[g], alt, ust])
    assert g == len(nis) - 1 and len(sutunlar) == 19
    satirlar, yag = [], None
    for r in rows[n + 5:]:
        if not re.search(r'\d{4}', ''.join(r[2:])):
            continue
        yag = aralik(r[0]) if r[0] else yag
        assert all(re.fullmatch(r'\d{4}|XXX', c) for c in r[2:21]), r
        satirlar.append([*yag, *(aralik(r[1]) if r[1] else [0, None]), ' '.join('' if c == 'XXX' else c for c in r[2:21])])
    return {'sutunlar': sutunlar, 'satirlar': satirlar}


def tablo2(b):
    with tempfile.TemporaryDirectory() as t:
        (Path(t) / 't.doc').write_bytes(b)
        subprocess.run(['soffice', '--headless', '--convert-to', 'docx', '--outdir', t, t + '/t.doc'], check=True, capture_output=True)
        tb = docx.Document(t + '/t.docx').tables[0]
        rows = [[c.text.strip() for c in r.cells] for r in tb.rows]
    assert 'T 1' in rows[0][1] and 'T 2' in rows[0][2]
    out = {k: (sayi(a, 2), sayi(c, 2)) for k, a, c in rows[1:]}
    assert len(out) == len(rows) - 1
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('zip'); ap.add_argument('--yil', required=True); ap.add_argument('--kontrol', required=True); ap.add_argument('--url', required=True)
    ap.add_argument('--baslangic', required=True)
    ap.add_argument('--dipnot-baslangic', action='append', default=[])
    a = ap.parse_args()
    z = zipfile.ZipFile(a.zip)
    bul = lambda d: next(z.read(n) for n in z.namelist() if re.search(d, n.split('/')[-1]))
    sayfa, satirlar, dipnotlar, gv, paylar = liste(bul(r'^III say.*\.xlsx$'))
    t1, t2 = tablo1(bul(r'^Tablo (?:I|1)\b.*\.xls$')), tablo2(bul(r'^Tablo 2.*\.doc$'))
    kodlar = {k for r in t1['satirlar'] for k in r[4].split()}
    assert kodlar == set(t2), (kodlar ^ set(t2))
    basla = {}
    for x in a.dipnot_baslangic:
        kod, no, gun = x.split(':')
        assert no in satirlar[kod].split('|')[3].split('.')
        basla.setdefault(kod, {})[no] = gun
    j = lambda v: json.dumps(v, ensure_ascii=False)
    meta = {'karar': '3350 sayılı Karar', 'liste': 'III sayılı Liste', 'sayfa': sayfa, 'dosya': Path(a.zip).name, 'sha256': hashlib.sha256(Path(a.zip).read_bytes()).hexdigest(), 'url': a.url, 'kontrol': a.kontrol}
    hedef = DATA / f'tarim-payi-{a.yil}.js'
    hedef.write_text('// ÜRETİLMİŞ DOSYA: elle düzenlemeyin. Kaynak: scripts/import-tarim-payi.py\n'
        '// 3350 sayılı Karar, III sayılı liste (işlenmiş tarım ürünleri), Tablo 1 ve Tablo 2. Tarım payı EURO/100 kg net.\n'
        '// satirlar: Excel satırı|GV sütunları|tarım payı sütunları|dipnotlar. T1, T2: bileşim koduna göre tablo2; i: DÜ payının %50’si,\n'
        '// ii: AB payının %80’i, iii: DÜ payının %80’i. tablo1 sütunu: nişasta/glikoz alt, üst, şeker alt, üst; satırı: süt yağı alt, üst,\n'
        '// süt proteini alt, üst, kodlar (boş: tabloda XXX). tablo2: kod,T1,T2.\n'
        f'export const TARIM_PAYI_{a.yil} = Object.freeze({{\n  meta: {j(meta)},\n  gvSutunlari: {j(gv)},\n  paySutunlari: {j(paylar)},\n'
        '  dipnotlar: {\n' + ''.join(f'    {j(k)}: {j(v)},\n' for k, v in dipnotlar.items()) + '  },\n'
        f'  baslangic: {j(a.baslangic)},\n  dipnotBaslangic: {j(basla)},\n'
        '  satirlar: {\n' + ''.join(f'    {j(k)}: {j(v)},\n' for k, v in sorted(satirlar.items())) + '  },\n'
        f'  tablo1: {{\n    sutunlar: {j(t1["sutunlar"])},\n    satirlar: [\n' + ''.join(f'      {j(r)},\n' for r in t1['satirlar']) + '    ],\n  },\n'
        f'  tablo2: {j(";".join(",".join([k, *v]) for k, v in t2.items()))},\n}});\n', encoding='utf-8')
    print(f'{len(satirlar)} GTİP · {len(dipnotlar)} dipnot · {len(t2)} bileşim kodu → {hedef.name}')


if __name__ == '__main__':
    main()
