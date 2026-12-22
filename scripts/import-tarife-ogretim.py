"""Tarife çalışma bölümü için resmî TGTC paketinden öğretim verisi üretir.

Kullanım:
  python3 scripts/import-tarife-ogretim.py <TGTC.zip> --yil 2027 --karar '… sayılı Cumhurbaşkanı Kararı' \
      --rg '….12.2026 / … (… Mükerrer)' --yururluk 2027-01-01 --url '<Bakanlık ZIP adresi>'

Çıktı (üretilmiş, elle düzenlenmez):
  data/tarife/genel.json       Genel Yorum Kuralları, bölüm ve fasıl başlıkları, kaynak bilgisi
  data/tarife/fasil/NN.json    Fasıl başlığı, fasıl notları, pozisyon/alt pozisyon tanımları, ölçü birimleri

Kaynak: İstatistik Pozisyonlarına Bölünmüş TGTC Kararının eki; karar, RG ve yürürlük komutta verilir. Resmen yayımlanan mevzuat,
5846 sayılı FSEK m.31 uyarınca serbestçe kullanılabilir. Metinler değiştirilmez; yalnız satır kaydırmaları
birleştirilir ve nokta dolguları temizlenir. Yıl içi değişiklikler (ör. 11507) bu pakete dahil değildir.
Gerekli paket: xlrd.
"""
import argparse, hashlib, json, re, zipfile
from pathlib import Path
import xlrd

from tgtc_kod import fasil_deseni, kod_oku

OUT = Path(__file__).resolve().parents[1] / 'data' / 'tarife'
LEADER = re.compile(r'[.…·]{3,}.*$')
CODE = re.compile(r'^(\d{2}\.\d{2}|\d{4}\.\d{2}(?:\.\d{2}){0,3})$')
DASH = re.compile(r'^(?:-\s*)+')


def rows(z, name):
    sh = xlrd.open_workbook(file_contents=z.read(name)).sheet_by_index(0)
    for i in range(sh.nrows):
        yield [str(c).strip() for c in sh.row_values(i)]


def paragraphs(lines):
    """Boş satırla ayrılmış satır gruplarını tek paragrafa birleştirir; heceleme tirelerini korur."""
    out, cur = [], []
    for ln in lines:
        if not ln:
            if cur: out.append(' '.join(cur)); cur = []
            continue
        cur.append(ln)
    if cur: out.append(' '.join(cur))
    return [re.sub(r'\s+', ' ', p).strip() for p in out if p.strip()]


def contents(z, name):
    bolumler, cur, last = [], None, None
    lines = [' '.join(c for c in r if c) for r in rows(z, name)]
    for r in rows(z, name):
        cells = [c for c in r if c]
        if not cells: continue
        first = cells[0]
        if re.fullmatch(r'BÖLÜM\s+[IVXLC]+', first):
            cur = {'bolum': first.split()[1], 'baslik': '', 'fasillar': []}; bolumler.append(cur); last = None; continue
        if cur is None or first.startswith('Fasıl No') or first == 'İÇİNDEKİLER': continue
        if re.fullmatch(r'\d{1,2}(\.0)?', first) and len(cells) > 1:
            last = {'no': str(int(float(first))).zfill(2), 'baslik': LEADER.sub('', cells[1]).strip()}
            cur['fasillar'].append(last); continue
        text = LEADER.sub('', ' '.join(cells)).strip()
        if last is None:
            cur['baslik'] = (cur['baslik'] + ' ' + text).strip()
        else:
            last['baslik'] = (last['baslik'] + ' ' + text).strip()
    for b in bolumler:
        for f in b['fasillar']:
            f['baslik'] = re.sub(r'\s+', ' ', f['baslik']).strip(' .…')
    return bolumler


NOTE_HEAD = re.compile(r'^(?:(?:alt pozisyon|tali fas[ıi]l|bölüm|ek)\s+)?not(?:lar|ları|u|lar[ıi])?\s*[.:]?$', re.I)


def chapter_notes(z, name):
    """Fasıl dosyası: (varsa) önce bölüm başlığı ve bölüm notları, sonra “FASIL N”, fasıl başlığı ve notları.
    “Notlar”, “Alt Pozisyon Notları”, “Tali Fasıl Notu” gibi başlıklar not bölümünü başlatır; “Notlar”
    dışındaki başlıklar ayrı paragraf olarak korunur. Dönüş: (fasıl başlığı, fasıl notları, bölüm notları)."""
    lines = [' '.join(c for c in r if c).strip() for r in rows(z, name)]
    part = 'bolum' if lines and re.match(r'^BÖLÜM\s', lines[0]) else 'fasil'
    title, notes, bnotes, mode = [], [], [], 'title'
    for ln in lines[1:]:
        if re.fullmatch(r'FASIL\s+\d+', ln):
            part, mode, title = 'fasil', 'title', []
            continue
        target = bnotes if part == 'bolum' else notes
        if NOTE_HEAD.match(ln):
            mode = 'notes'
            if ln.lower().rstrip('.: ') not in ('notlar', 'not'):
                target += ['', ln, '']
            continue
        if mode == 'title':
            if ln and part == 'fasil': title.append(ln)
            continue
        target.append(ln)
    return ' '.join(title).strip(), paragraphs(notes), paragraphs(bnotes)


def chapter_codes(z, name):
    desc, units, last = {}, {}, None
    for r in rows(z, name):
        code, text = (r + ['', ''])[0], (r + ['', ''])[1]
        unit = (r + ['', '', ''])[2]
        digits = kod_oku(code)
        if digits:
            clean = DASH.sub('', text).strip()
            if len(digits) == 12:
                if unit: units[digits] = unit
                last = None
            else:
                desc[digits] = clean; last = digits
        elif not code and text and last and not DASH.match(text):
            desc[last] = (desc[last] + ' ' + text).strip()
        elif text and DASH.match(text):
            last = None
    out = {k: re.sub(r'\s+', ' ', v).rstrip(' :').strip() for k, v in desc.items()}
    # Tek alt pozisyonlu pozisyonlar cetvelde “2203.00” gibi yazılır; 4 haneli başlık bu satırdan alınır.
    for k, v in list(out.items()):
        if len(k) == 6 and k.endswith('00') and k[:4] not in out:
            out[k[:4]] = v
    return out, units


def main(a):
    zip_path, dosya = a.zip, fasil_deseni(a.yil)
    sha = hashlib.sha256(Path(zip_path).read_bytes()).hexdigest()
    with zipfile.ZipFile(zip_path) as z:
        names = z.namelist()
        find = lambda suffix: next(n for n in names if n.endswith(suffix))
        rules = paragraphs([' '.join(c for c in r if c) for r in rows(z, find('yorum kuralları.xls'))][1:])
        bolumler = contents(z, find('içindekiler.xls'))
        OUT.mkdir(parents=True, exist_ok=True); (OUT / 'fasil').mkdir(exist_ok=True)
        count = 0
        for b in bolumler:
            for f in b['fasillar']:
                no = f['no']
                note_file = next((n for n in names if re.search(rf'FASIL NOTLARI/Fasıl {int(no)}\.xls$', n)), None)
                code_file = next((n for n in names if (m := dosya.fullmatch(n)) and m[1] == no), None)
                if not code_file:
                    continue
                title, notes, bnotes = chapter_notes(z, note_file) if note_file else (f['baslik'], [], [])
                if bnotes: b['notlar'] = bnotes
                desc, units = chapter_codes(z, code_file)
                (OUT / 'fasil' / f'{no}.json').write_text(json.dumps(
                    {'fasil': no, 'bolum': b['bolum'], 'baslik': title or f['baslik'], 'notlar': notes,
                     'tanimlar': desc, 'birimler': units}, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
                f['dosya'] = True; count += 1
    genel = {'kaynak': {'karar': a.karar, 'rg': a.rg,
                        'yururluk': a.yururluk, 'url': a.url,
                        'sha256': sha, 'not': a.notu},
             'genelKurallar': rules, 'bolumler': bolumler}
    (OUT / 'genel.json').write_text(json.dumps(genel, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    size = sum(p.stat().st_size for p in OUT.rglob('*.json'))
    print(f'{len(bolumler)} bölüm · {count} fasıl dosyası · genel kural paragrafı {len(rules)} · toplam {size // 1024} KB')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('zip'); ap.add_argument('--yil', type=int, required=True)
    for ad in ('karar', 'rg', 'yururluk', 'url'): ap.add_argument('--' + ad, required=True)
    ap.add_argument('--not', dest='notu', default='Yıl içi değişiklikler dahil değildir.')
    main(ap.parse_args())
