"""3350 (İthalat Rejimi) ve 3351 (İGV) konsolide tablolarından “Diğer Ülkeler” oranlarını içeri alır.

Kullanım:
  python3 scripts/import-gv-igv.py kaynak/2026/3350-konsolide.zip kaynak/2026/3351-konsolide.zip \
      --baslangic-gv 2026-08-27 --baslangic-igv 2026-07-11 --bitis 2026-12-31 --kontrol 2026-12-17 \
      --karar-gv 3350 --karar-igv 3351 --url-gv <rejim zip adresi> --url-igv <igv zip adresi>

Çıktı: data/gumruk-YYYY.js (yıl --bitis tarihinden) ve data/gumruk-donemleri.js (üretilmiş dosyalar; elle düzenlenmez).
Yeni yıl kendi dosyasına yazılır; önceki yılın dosyası korunur.

Kurallar (proje sahibinin ve ortak notun kuralları):
- Yalnız resmî konsolide tablolar; ticari program veya üçüncü taraf kopyası kullanılmaz.
- GV: I, II ve IV sayılı listeler. IV sayılı listede (balıkçılık) Diğer Ülkeler EMY oranı ayrıca saklanır ve GV
  kaydının dayanağında gösterilir. III sayılı liste (işlenmiş tarım ürünleri) burada alınmaz;
  oranı tarım payıyla birlikte scripts/import-tarim-payi.py alır.
- Hücre sayı değilse (ör. özgül vergi) satır otomatik alınmaz. Aynı GTİP iki listede farklı oranla geçerse
  otomatik alınmaz. Bilinmeyen oran sıfır yazılmaz.
- Dipnot numaraları ve dipnot metinleri saklanır; arayüz oranla birlikte gösterir.
- İGV: Ek-1, Ek-2, Ek-3 (“Çalışma” sayfası hariç). Eklerde yer almayan eşya için İGV kaydı üretilmez;
  motor bunu “3351 eklerinde yok → uygulanmaz” olarak ayrıca ele alır.
Gerekli paket: openpyxl (xlsx okumak için).
"""
import argparse, hashlib, io, json, re, sys, zipfile
from pathlib import Path
import openpyxl

DATA = Path(__file__).resolve().parents[1] / 'data'
NOTE = re.compile(r'^\s*\((\d+|[^\W\d_])\)\s*(.+)$', re.S)      # İGV’de harfli dipnotlar da var: (a), (ç)
# 2027'de ör. 7005.10 için DÜ hücresinde hem oran hem de EMY dipnotu var: “3(1)(3)”.
NUM = re.compile(r'^\s*(\d+(?:[.,]\d+)?)\s*((?:\(\d+\)\s*)*)$')


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def code12(value):
    digits = re.sub(r'[\s.]', '', str(value or ''))
    return digits.zfill(12) if re.fullmatch(r'\d{11,12}', digits) else None


def rate(value):
    if value is None:
        return None, []
    if isinstance(value, (int, float)):
        text = repr(float(value))
    else:
        text = str(value).strip()
    m = NUM.match(text)
    if not m:
        return None, []
    num = float(m.group(1).replace(',', '.'))
    out = ('%.4f' % num).rstrip('0').rstrip('.')
    return out, re.findall(r'\d+', m.group(2))


def sheets(zip_path, wanted):
    with zipfile.ZipFile(zip_path) as z:
        for name in z.namelist():
            if not name.lower().endswith('.xlsx'):
                continue
            label = wanted(name)
            if not label:
                continue
            wb = openpyxl.load_workbook(io.BytesIO(z.read(name)), read_only=True, data_only=True)
            for ws in wb.worksheets:
                # 2027 Ek-1'de 'Dipnotlar' gizli eski kopya. Güncel metinler İGV sayfasının sonunda.
                if ws.title.strip() == 'Dipnotlar' and ws.sheet_state == 'hidden':
                    continue
                yield label, name, ws


def find_du(rows):
    """İlk 7 satırda “Diğer Ülkeler” sütununu bulur: “DÜ”/“D.Ü.” başlığı ya da 1..7 numaralı sütunlardan 7."""
    for r in rows[:7]:
        cells = ['' if c is None else str(c).strip() for c in r]
        for i, c in enumerate(cells):
            if c.replace(' ', '') in ('DÜ', 'D.Ü.', 'D.Ü'):
                return i
        if '1' in cells and '2' in cells and '8' in cells:      # 2024: sanayi listesi sekiz sütunlu
            return cells.index('8')
        if '7' in cells and '1' in cells and '2' in cells:
            return cells.index('7')
    return None


def find_emy_du(rows):
    """IV sayılı listede “EK MALİ YÜKÜMLÜLÜK” bölümündeki ikinci “DÜ” sütunu."""
    for r in rows[:7]:
        cells = ['' if c is None else str(c).strip() for c in r]
        idx = [i for i, c in enumerate(cells) if c.replace(' ', '') in ('DÜ', 'D.Ü.', 'D.Ü')]
        if len(idx) >= 2:
            return idx[1]
    return None


def collect(zip_path, wanted, kind, log):
    out, notes, sources = {}, {}, []
    for label, fname, ws in sheets(zip_path, wanted):
        if ws.title.strip().lower().startswith('çalışma') or ws.title.strip().lower() == 'module1':
            continue
        rows = list(ws.iter_rows(values_only=True))
        du = find_du(rows)
        if du is None:
            log.append(f'{kind} {label}/{ws.title}: Diğer Ülkeler sütunu bulunamadı, sayfa atlandı')
            continue
        emy_du = find_emy_du(rows) if label == 'IV sayılı Liste' else None
        src = len(sources)
        sources.append({'liste': label, 'dosya': fname, 'sayfa': ws.title.strip(), 'sutun': du + 1})
        sheet_notes = {}
        for i, r in enumerate(rows, 1):
            cells = list(r) + [None] * 20
            first = '' if cells[0] is None else str(cells[0]).strip()
            if re.fullmatch(r'\((?:\d+|[^\W\d_])\)', first):  # numara ve metin ayrı hücrelerde
                first = first + ' ' + ' '.join(str(c).strip() for c in cells[1:] if c is not None and str(c).strip())
            m = NOTE.match(first)
            if m and not code12(first):
                sheet_notes[m.group(1)] = ' '.join(m.group(2).split())
                continue
            gtip = code12(first)
            if not gtip:
                continue
            value, cell_notes = rate(cells[du])
            foot = re.findall(r'\d+' if kind == 'GV' else r'\d+|(?<=\()[^\W\d_](?=\))', str(cells[1] or ''))
            foot.extend(cell_notes)
            if value is None:
                log.append(f'{kind} {gtip}: “{cells[du]}” sayı değil ({label}/{ws.title} satır {i}), otomatik alınmadı')
                out.setdefault(gtip, []).append(None)
                continue
            emy = rate(cells[emy_du])[0] if emy_du is not None else None
            out.setdefault(gtip, []).append((value, src, i, sorted(set(foot), key=lambda n: (not n.isdigit(), int(n) if n.isdigit() else 0, n)), emy if emy not in (None, '0') else ''))
        notes[src] = sheet_notes
    final = {}
    for gtip, entries in out.items():
        good = [e for e in entries if e is not None]
        if None in entries or len({e[0] for e in good}) != 1:
            if len(entries) > 1 or None not in entries:
                log.append(f'{kind} {gtip}: tutarsız veya eksik kayıt {entries}, otomatik alınmadı')
            continue
        # 2025’in 84-97. fasıl dosyasında dipnot metinleri birleşik sayfada yok, yalnız fasıl sayfalarında: dipnotunun metni bulunan kayıt alınır.
        final[gtip] = next((e for e in good if e[3] and all(n in notes[e[1]] for n in e[3])), good[0])
        eksik = [n for n in final[gtip][3] if n not in notes[final[gtip][1]]]
        if eksik:
            log.append(f'{kind} {gtip}: dipnot metni bulunamadı {eksik}')
    return final, notes, sources


def pack(rows):
    return ';'.join(f'{g}|{v}|{s}|{i}|{".".join(f)}' + (f'|{e}' if e else '') for g, (v, s, i, f, *rest) in sorted(rows.items()) for e in [rest[0] if rest else ''])


def siki_pack(rows):
    """Eski yıllar için sıkı biçim (modules/gumruk-tablosu.js, parse): değişmeyen baş haneler, kaynak ve ardışık satır yazılmaz."""
    out, kod, src, sat = [], '', None, None
    for g, (v, s, i, f, *rest) in sorted(rows.items()):
        n = 0
        while n < 10 and kod[:n + 2] == g[:n + 2]:
            n += 2
        e = rest[0] if rest else ''
        out.append(f"{g[n:]}|{v}|{'' if s == src else s}|{'' if sat is not None and i == sat + 1 else i}|{'.'.join(f)}" + (f'|{e}' if e else ''))
        kod, src, sat = g, s, i
    return ';'.join(out)


def donemleri_yaz():
    yillar = sorted(m[1] for p in DATA.glob('gumruk-*.js') if (m := re.fullmatch(r'gumruk-(20\d{2})\.js', p.name)))
    (DATA / 'gumruk-donemleri.js').write_text(
        '// ÜRETİLMİŞ DOSYA — elle düzenlemeyin. Kaynak: scripts/import-gv-igv.py (data/gumruk-YYYY.js dosyalarını yıl sırasıyla listeler).\n'
        '// Eski yılın dosyası silinmez: o yılın tarihli işlemlerde oran kendi yılından gelir.\n'
        + ''.join(f"import * as y{y} from './gumruk-{y}.js';\n" for y in yillar)
        + '\nexport const DONEMLER = Object.freeze([' + ', '.join(f'y{y}' for y in yillar) + ']);\n', encoding='utf-8')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('zip3350'); ap.add_argument('zip3351')
    ap.add_argument('--baslangic-gv', required=True); ap.add_argument('--baslangic-igv', required=True)
    ap.add_argument('--bitis', required=True); ap.add_argument('--kontrol', required=True)
    # Karar sayısı ve adres her yıl değişir; öntanımlı değer yok, yanlış yıla eski dayanak yazılmasın.
    ap.add_argument('--karar-gv', required=True, type=int); ap.add_argument('--karar-igv', required=True, type=int)
    ap.add_argument('--url-gv', required=True); ap.add_argument('--url-igv', required=True)
    ap.add_argument('--siki', action='store_true', help='eski yıl: dosyayı sıkı biçimde yaz')
    ap.add_argument('--resmi-zip', nargs=2, metavar=('REJIM', 'IGV'), help='düzleştirilmiş ZIP kullanılıyorsa adı ve özeti yazılacak resmî dosyalar')
    a = ap.parse_args()
    resmi_gv, resmi_igv = a.resmi_zip or (a.zip3350, a.zip3351)
    yil = a.bitis[:4]
    if any(t[:4] != yil for t in (a.baslangic_gv, a.baslangic_igv)):
        ap.error('Başlangıç ve bitiş aynı yılda olmalı.')
    OUT = DATA / f'gumruk-{yil}.js'
    log = []
    gv_lists = lambda n: 'I sayılı Liste' if re.search(r'(^|/)I say', n) else 'IV sayılı Liste' if re.search(r'(^|/)IV say', n) else (
        'II sayılı Liste' if re.search(r'II Say|II say', n) and not re.search(r'III|VII', n) else None)
    igv_lists = lambda n: f'{a.karar_igv} Ekleri' if re.search(r'EK', n, re.I) else None
    gv, gv_notes, gv_src = collect(a.zip3350, gv_lists, 'GV', log)
    igv, igv_notes, igv_src = collect(a.zip3351, igv_lists, 'İGV', log)
    meta = {
        'uretildi': a.kontrol, 'kontrol': a.kontrol,
        'gv': {'karar': f'{a.karar_gv} sayılı Karar', 'dosya': Path(resmi_gv).name, 'sha256': sha256(resmi_gv),
               'url': a.url_gv,
               'baslangic': a.baslangic_gv, 'bitis': a.bitis, 'kaynaklar': gv_src, 'dipnotlar': gv_notes},
        'igv': {'karar': f'{a.karar_igv} sayılı Karar', 'dosya': Path(resmi_igv).name, 'sha256': sha256(resmi_igv),
                'url': a.url_igv,
                'baslangic': a.baslangic_igv, 'bitis': a.bitis, 'kaynaklar': igv_src, 'dipnotlar': igv_notes},
    }
    paketle = siki_pack if a.siki else pack
    body = ('// ÜRETİLMİŞ DOSYA — elle düzenlemeyin. Kaynak: scripts/import-gv-igv.py\n'
            f'// Resmî {a.karar_gv}/{a.karar_igv} konsolide tabloları, “Diğer Ülkeler” sütunu. Otomatik kullanım penceresi hukuki tarih değildir.\n'
            f'export const META = Object.freeze({json.dumps(meta, ensure_ascii=False)});\n'
            + ('export const SIKI = true;\n' if a.siki else '') +
            f'export const GV = {json.dumps(paketle(gv))};\n'
            f'export const IGV = {json.dumps(paketle(igv))};\n')
    OUT.write_text(body, encoding='utf-8')
    donemleri_yaz()
    print(f'GV {len(gv)} GTİP · İGV {len(igv)} GTİP → {OUT.name} ({OUT.stat().st_size // 1024} KB)')
    print(f'Otomatik alınmayan / uyarı: {len(log)}')
    for line in log:
        print('  ', ' '.join(line.split()))


if __name__ == '__main__':
    main()
