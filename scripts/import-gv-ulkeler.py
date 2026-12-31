"""3350 sayılı Karar (İthalat Rejimi) konsolide tablolarından BÜTÜN ülke sütunlarını içeri alır.

Kullanım:
  python3 scripts/import-gv-ulkeler.py kaynak/2026/3350-konsolide.zip --baslangic 2026-08-27 --bitis 2026-12-31 --kontrol 2026-12-17 --karar 3350 --url <zip adresi>

Çıktılar (üretilmiş dosyalar; elle düzenlenmez, tarayıcıda yalnız GTİP kartı yükler):
  data/gumruk/ulkeler.json  · I, II ve IV sayılı listelerin GV ve Ek Mali Yükümlülük (EMY) sütunları, sütun başlıkları;
                              EK-2 (GYÜ) ve EK-4 (EAGÜ) ürün grubu listelerinden GTS sektörleri (hariç sektör çözümü için)
  data/gumruk/kosullu.json  · V (askıya alınan), VI ve VII (nihai kullanım) sayılı listeler: eşya tanımına bağlı uyarılar

Kurallar:
- Yalnız resmî konsolide tablolar. Sütun başlıkları tablodaki kısaltmalardan okunur; ülke grupları “İçindekiler ve
  Kısaltmalar” belgesine göre modules/mense.js'de tanımlıdır.
- Sayı olmayan hücre (bileşik, maktu) boş bırakılır; bilinmeyen oran sıfır yazılmaz.
- V, VI, VII sayılı listeler eşya tanımına veya nihai kullanıma bağlıdır; oran otomatik uygulanmaz, yalnız uyarı üretilir.
"""
import argparse, hashlib, io, json, re, zipfile
from pathlib import Path
import openpyxl
import xlrd

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'data' / 'gumruk'
NUM = re.compile(r'^\s*(\d+(?:[.,]\d+)?)\s*((?:\(\d+\)\s*)*)$')          # “0(1) (2)” gibi birden çok dipnot olabilir
NOTE = re.compile(r'^\s*\((\d+)\)[\s:]*(.+)$', re.S)
SANAYI = {'1': 'S1', '2': 'KATAR', '3': 'BAE', '4': 'EAGÜ', '5': 'ÖTDÜ', '6': 'GYÜ', '7': 'DÜ'}
ADLAR = {'AB': 'AB', 'BK': 'BK', 'EFTA': 'EFTA', 'B-HER': 'B-HER', 'B-HER.': 'B-HER', 'F.ADA': 'F.ADA', 'G.KORE': 'G.KORE',
         'MLZ': 'MLZ', 'KOS': 'KOS', 'SNG': 'SNG', 'VNZ': 'VNZ', 'BAE': 'BAE', 'UKR': 'UKR', 'GÜR': 'GÜR', 'TPS-OIC': 'TPS-OIC', 'D-8': 'D-8',
         'EAGÜ': 'EAGÜ', 'ÖTDÜ': 'ÖTDÜ', 'GYÜ': 'GYÜ', 'DÜ': 'DÜ'}


def sanayi_sutunlari(liste, sutun2):
    """Sanayi listesinin o yılki numaralı sütunları: --sanayi 'S1,VNZ,…,DÜ' bütün sırayı, --sutun2 yalnız 2. sütunu değiştirir."""
    SANAYI['2'] = sutun2
    if liste:
        SANAYI.clear(); SANAYI.update({str(i): g for i, g in enumerate(liste.split(','), 1)})


def gts_sektor(z):
    """EK-2 (GYÜ) ve EK-4 (EAGÜ) ürün grubu listeleri: sektör (S-11a…) → GTİP önekleri ve aralıkları.
    Önek “4202”, aralık “95030035-95030099” biçimindedir. EK-1'deki hariç sektörler bu listelerle çözülür."""
    out = {}
    for grup, dosya in (('GYÜ', 'EK-2.xls'), ('EAGÜ', 'EK-4.xls')):
        # 2027 paketi tek üst klasörde, ek adları ör. EK-2 (GYÜ Ürün Grubu).xls.
        aday = [n for n in z.namelist() if Path(n).name in (dosya, f'{dosya[:-4]} ({grup} Ürün Grubu).xls')]
        if len(aday) != 1:
            raise ValueError(f'{dosya} için tek ek bekleniyordu: {aday}')
        sh = xlrd.open_workbook(file_contents=z.read(aday[0])).sheet_by_index(0)
        bas, bolum, sektor = None, '', {}
        for r in range(sh.nrows):
            v = [str(c).strip() for c in sh.row_values(r)] + [''] * 3
            if v[0] == 'BÖLÜM':
                bas = r; continue
            if bas is None or not v[2]:
                continue
            if v[0]:
                bolum = v[0][0].upper() + v[0][1:]
            g = v[2]
            m = re.match(r'^(\d{2})\.\s*Fas', g, re.I)
            if m:
                ogeler = [m.group(1)]
            elif ' ila ' in g:
                a_, b_ = (re.sub(r'\D', '', x) for x in g.split(' ila ', 1))
                ogeler = [a_ + '-' + b_]
            else:
                ogeler = [re.sub(r'\D', '', k) for k in re.findall(r'\d{2}\.\d{2}(?:\.\d{2}){0,4}|\d{4}(?:\.\d{2}){0,4}', g)]
            sektor.setdefault(bolum, []).extend(o for o in ogeler if o)
        out[grup] = {k: sorted(set(v)) for k, v in sektor.items()}
    return out


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def code12(value):
    digits = re.sub(r'[\s.]', '', str(value or ''))
    return digits.zfill(12) if re.fullmatch(r'\d{11,12}', digits) else None


def rate(value):
    if value is None:
        return None
    # Excel'in sayısal formüllerinde sıfır bazen ±1e-14 olarak saklanıyor.
    # Yalnız bu kayan nokta artığını sıfır say; boş, maktu ve diğer oranlar aynı kalır.
    if isinstance(value, (int, float)) and abs(value) < 1e-10:
        return '0'
    text = repr(float(value)) if isinstance(value, (int, float)) else str(value).strip()
    m = NUM.match(text)
    return ('%.4f' % float(m.group(1).replace(',', '.'))).rstrip('0').rstrip('.') if m else None


def dipnot_nolari(value):
    m = NUM.match(value) if isinstance(value, str) else None
    return re.findall(r'\d+', m.group(2)) if m else []


def sutun_dipnotlari(rows, veri, cols):
    """Yalnız bir ülke sütununda duran dipnotlar: {kod: [(grup, metin)]}. Diğer Ülkeler sütununda da olan dipnotu import-gv-igv.py okur."""
    metin = {}
    for r in rows:
        if code12(r[0] if r else None):
            continue
        for c in r:
            m = NOTE.match(str(c)) if c is not None else None
            if m:
                metin.setdefault(m.group(1), cell(m.group(2)))
    du = next((j for j, g, t in cols if g == ['DÜ'] and t == 'GV'), None)
    out = {}
    for r in rows[veri:]:
        d = code12(r[0] if r else None)
        if not d:
            continue
        al = lambda j: dipnot_nolari(r[j]) if j is not None and j < len(r) else []
        for j, g, t in cols:
            if t == 'GV' and j != du:
                out.setdefault(d, []).extend((g[0], metin[n]) for n in al(j) if n not in al(du) and n in metin)
    return {d: v for d, v in out.items() if v}


def cell(v):
    return '' if v is None else ' '.join(str(v).split())


def gruplar(label, sanayi):
    label = cell(label)
    if not label:
        return None
    if sanayi:
        return [SANAYI[label]] if label in SANAYI else None
    out = []
    for parca in re.split(r'[,\n]', label):
        k = parca.replace(' ', '').upper().replace('İ', 'İ')
        k = {'F.ADA': 'F.ADA', 'B-HER.': 'B-HER'}.get(k, k)
        if k not in ADLAR:
            return None
        out.append(ADLAR[k])
    return out


def sema(rows):
    """Başlık bölgesinden sütun şemasını çıkarır: [(sütun, [gruplar], 'GV'|'EMY')]."""
    hi = next((i for i, r in enumerate(rows[:10]) if r and (re.match(r'G\.?T\.?İ\.?P|GTİP', cell(r[0]).upper())
               or any('GÜMRÜK VERGİSİ' in cell(c).upper() for c in r))), None)
    if hi is None:
        return None, None
    veri = hi + 1 + next((k for k, r in enumerate(rows[hi + 1:hi + 9]) if code12(r[0] if r else None)), 0)
    bolge = rows[hi:veri]                       # başlık satırı + alt başlıklar (veri satırı hariç)
    tur_bas = {}
    for r in bolge:
        for j, c in enumerate(r):
            if 'EK MAL' in cell(c).upper():
                tur_bas[j] = 'EMY'
    emy_from = min(tur_bas) if tur_bas else None
    # numaralı (sanayi) mı, adlı (tarım) mı?
    sanayi = any(cell(r[2] if len(r) > 2 else None) == '1' and cell(r[3] if len(r) > 3 else None) == '2' for r in bolge[1:])
    cols = []
    width = max(len(r) for r in bolge)
    for j in range(2, width):
        label = None
        for r in reversed(bolge[1:]):           # alt satır (ör. EAGÜ/4) önce
            v = r[j] if j < len(r) else None
            if cell(v) and cell(v) != 'GTS ÜLKELERİ':
                label = v
                break
        g = gruplar(label, sanayi)
        if g:
            cols.append((j, g, 'EMY' if emy_from is not None and j >= emy_from else 'GV'))
    return cols, veri


def yilbasi_dipnotlari(z):
    out, onceki = {}, None
    for name in sorted(z.namelist()):
        if not (name.lower().endswith('.xlsx') and re.match(r'(I|II|IV) [Ss]', Path(name).name)):
            continue
        for ws in openpyxl.load_workbook(io.BytesIO(z.read(name)), read_only=True, data_only=True).worksheets:
            rows = [tuple(r) for r in ws.iter_rows(values_only=True)]
            cols, veri = sema(rows)
            if not cols or not any(g == ['DÜ'] for _, g, _ in cols):
                if not onceki or onceki[0] != name:
                    continue
                cols, veri = onceki[1], 0
            onceki = (name, cols)
            for d, v in sutun_dipnotlari(rows, veri, cols).items():
                out.setdefault(d, v)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('zip3350')
    ap.add_argument('--baslangic', required=True); ap.add_argument('--bitis', required=True); ap.add_argument('--kontrol', required=True)
    ap.add_argument('--karar', required=True, type=int); ap.add_argument('--url', required=True)   # her yıl değişir, öntanımlı yok
    # Eski yıl (docs/veri-betikleri.md): çıktı klasörü, resmî ZIP, sanayi listesinin o yılki 2. sütunu ve grubu farklı ülkeler.
    ap.add_argument('--cikti'); ap.add_argument('--resmi-zip'); ap.add_argument('--sutun2', default='KATAR'); ap.add_argument('--sanayi'); ap.add_argument('--ulke-gruplari', type=json.loads)
    ap.add_argument('--yilbasi-zip')      # konsolide tablodan önce kalkan kodların sütun dipnotları için yılbaşı Excel'i
    a = ap.parse_args()
    if a.baslangic[:4] == '2027' and not a.sanayi:
        a.sanayi = 'S1,KATAR,BAE,UKR,EAGÜ,ÖTDÜ,GYÜ,DÜ'
    sanayi_sutunlari(a.sanayi, a.sutun2)
    cikti = Path(a.cikti) if a.cikti else OUT
    cikti.mkdir(parents=True, exist_ok=True)
    z = zipfile.ZipFile(a.zip3350)
    sayfalar, satirlar, log, sutun_dip = [], {}, [], {}
    for name in sorted(z.namelist()):
        if not name.lower().endswith('.xlsx'):
            continue
        liste = 'IV sayılı Liste' if re.match(r'IV s', Path(name).name) else 'I sayılı Liste' if re.match(r'I s', Path(name).name) else \
            'II sayılı Liste' if re.match(r'II [Ss]', Path(name).name) else None
        if not liste:
            continue
        wb = openpyxl.load_workbook(io.BytesIO(z.read(name)), read_only=True, data_only=True)
        for ws in wb.worksheets:
            t = ws.title.strip()
            if t.lower().startswith('çalışma') or t.lower() == 'module1':
                continue
            rows = [tuple(r) for r in ws.iter_rows(values_only=True)]
            cols, veri = sema(rows)
            if not cols or not any(g == ['DÜ'] for _, g, _ in cols):
                # Başlık satırı sayfada yoksa (ör. 86–89. fasıllar) aynı dosyanın önceki sayfasının şeması kullanılır.
                onceki = next((s for s in reversed(sayfalar) if s['dosya'] == name), None)
                if not onceki:
                    log.append(f'{name}/{t}: sütun başlıkları okunamadı, sayfa atlandı'); continue
                cols = [(c['sutun'] - 1, c['gruplar'], c['tur']) for c in onceki['sutunlar']]
                veri = next((k for k, r in enumerate(rows[:12]) if code12(r[0] if r else None)), 0)
            idx = len(sayfalar)
            sayfalar.append({'liste': liste, 'dosya': name, 'sayfa': t,
                             'sutunlar': [{'sutun': j + 1, 'gruplar': g, 'tur': tur} for j, g, tur in cols]})
            for d, v in sutun_dipnotlari(rows, veri, cols).items():
                sutun_dip.setdefault(d, v)
            for i, r in enumerate(rows[veri:], veri + 1):
                g = code12(r[0] if r else None)
                if not g:
                    continue
                vals = [rate(r[j]) if j < len(r) else None for j, _, _ in cols]
                if g in satirlar and satirlar[g][1] != vals:
                    log.append(f'{g}: birden fazla listede farklı değer; ilk kayıt korunur ({name}/{t})'); continue
                satirlar.setdefault(g, [idx, vals, i])
    if not satirlar:
        raise ValueError("I, II ve IV sayılı listeler okunamadı")
    # Paketle: her satır “sayfa|satır|v1,v2,…” (boş = sayı değil)
    paket = {g: f'{s}|{i}|' + ','.join('' if v is None else v for v in vals) for g, (s, vals, i) in sorted(satirlar.items())}
    meta = {'karar': f'{a.karar} sayılı Karar', 'dosya': Path(a.resmi_zip or a.zip3350).name, 'sha256': sha256(a.resmi_zip or a.zip3350),
            'url': a.url,
            'baslangic': a.baslangic, 'bitis': a.bitis, 'kontrol': a.kontrol}
    if a.ulke_gruplari:
        meta['ulkeGruplari'] = a.ulke_gruplari
    gts = gts_sektor(z)
    if a.yilbasi_zip:
        for d, v in yilbasi_dipnotlari(zipfile.ZipFile(a.yilbasi_zip)).items():
            if d not in satirlar:
                sutun_dip.setdefault(d, v)
    metinler = sorted({m for v in sutun_dip.values() for _, m in v})
    sutun_dipnot = {'metinler': metinler, 'kodlar': {d: ';'.join(f'{g}:{metinler.index(m)}' for g, m in v) for d, v in sorted(sutun_dip.items())}}
    (cikti / 'ulkeler.json').write_text(json.dumps({'meta': meta, 'sayfalar': sayfalar, 'satirlar': paket, 'gtsSektor': gts, 'sutunDipnot': sutun_dipnot}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

    if a.cikti:      # V–VII sayılı listeler yalnız yürürlükteki yıl için tutulur
        print(f'{len(sayfalar)} sayfa · {len(satirlar)} GTİP · uyarı {len(log)}', *log, sep='\n   ')
        return

    # V, VI, VII: koşullu (eşya tanımı / nihai kullanım) uyarıları
    kosullu = {}
    def ekle(onek, kayit):
        kosullu.setdefault(onek, []).append(kayit)
    for name in z.namelist():
        if not name.lower().endswith('.xlsx'):
            continue
        liste = 'V sayılı Liste' if re.match(r'V [Ss]', Path(name).name) else 'VI sayılı Liste' if re.match(r'VI [Ss]', Path(name).name) else \
            'VII sayılı Liste' if re.match(r'VII [Ss]', Path(name).name) else None
        if not liste:
            continue
        wb = openpyxl.load_workbook(io.BytesIO(z.read(name)), read_only=True, data_only=True)
        for ws in wb.worksheets:
            for i, r in enumerate(ws.iter_rows(values_only=True), 1):
                r = list(r) + [None] * 8
                if liste == 'V sayılı Liste':
                    kodlar, kayitno, tanim, oran, tarih = cell(r[0]), cell(r[1]), cell(r[4]), rate(r[5]), r[6]
                elif liste == 'VI sayılı Liste':
                    kodlar, kayitno, tanim, oran, tarih = cell(r[2]), '', cell(r[4]), rate(r[5]), None
                else:
                    kodlar, kayitno, tanim, oran, tarih = cell(r[0]), '', cell(r[1]) + ' · Nihai ürün: ' + cell(r[2]), rate(r[3]), None
                onekler = [re.sub(r'\D', '', k) for k in re.split(r'[,\s]+', kodlar) if re.fullmatch(r'[\d.]{4,}', k.strip())]
                if not onekler or oran is None:
                    continue
                for o in onekler:
                    ekle(o[:12], {'liste': liste, 'satir': i, 'kayit': kayitno, 'oran': oran, 'tanim': tanim[:400],
                                  'gozden': tarih.strftime('%Y-%m-%d') if hasattr(tarih, 'strftime') else None})
    if not kosullu:
        raise ValueError('V, VI ve VII sayılı listeler okunamadı')
    (OUT / 'kosullu.json').write_text(json.dumps({'meta': meta, 'onekler': kosullu}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{len(sayfalar)} sayfa · {len(satirlar)} GTİP · koşullu önek {len(kosullu)} · uyarı {len(log)}')
    for l in log[:30]:
        print('  ', l)


if __name__ == '__main__':
    main()
