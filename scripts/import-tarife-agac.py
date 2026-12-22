"""TGTC paketinden (Ticaret Bakanlığı) tarife ağacını, cetveldeki satır sırası ve tire düzeyiyle üretir.

Kullanım: python3 scripts/import-tarife-agac.py "2027 TGTC.zip" --yil 2027   (xlrd gerekir)
Çıktı: data/tarife/agac/NN.json → {"fasil": "85", "satirlar": [[kod, tire, tanım], ...]}
  kod: pozisyon (4), alt pozisyon (6), 8, 10 veya 12 hane; kodsuz ara başlıklarda "".
  tire: cetveldeki tire sayısı (pozisyon satırında 0).
Yalnız kod ve tanım alınır; oran sütunları alınmaz. Satır kırılmaları (devam satırları) önceki satıra eklenir.
"""
import argparse
import json
import re
from pathlib import Path
from zipfile import ZipFile

import xlrd

from tgtc_kod import fasil_deseni, kod_oku

OUT = Path(__file__).resolve().parents[1] / 'data' / 'tarife' / 'agac'
DASHES = re.compile(r'^(?:-\s*)+')


def compact(v):
    return ' '.join(str(v).split())


def satirlar(sheet, fasil):
    out, poz = [], None
    for raw_code, raw_label, *_ in (sheet.row_values(i) for i in range(sheet.nrows)):
        code, label = str(raw_code).strip(), compact(raw_label)
        girinti = len(str(raw_label)) - len(str(raw_label).lstrip(' '))
        if not label:
            continue
        digits = kod_oku(raw_code)
        if digits:
            if digits[:2] != fasil:
                raise ValueError((fasil, code))
        elif not code and out:
            digits = ''
        else:
            continue
        dashes = DASHES.match(label)
        # Tanım içindeki girintili “- …” maddeleri (ör. 28 ve 29. fasıllarda parantez içi koşullar) ağaç satırı değil, devam satırıdır.
        if not digits and (not dashes or girinti >= 4):
            prev = out[-1]
            prev[2] = prev[2][:-1] + label if prev[2].endswith('-') else prev[2] + ' ' + label
            continue
        tire = 0 if not dashes else dashes[0].count('-')
        if tire == 0 and len(digits) > 4:
            # Tiresiz kodlu satır: pozisyon satırı yazılmamışsa (ör. 0501.00.00.00.00, 1101.00) pozisyon düzeyindedir;
            # pozisyon satırının hemen altındaysa (ör. 0205 › 0205.00) onun alt pozisyonudur.
            tire = 0 if digits[:4] != poz else 1
        if digits:
            poz = digits[:4]
        out.append([digits, tire, (label[dashes.end():] if dashes else label)])
    for r in out:
        r[2] = r[2].rstrip(' :')
    return out


def main(path, yil):
    dosya = fasil_deseni(yil)
    OUT.mkdir(parents=True, exist_ok=True)
    toplam, fasillar = 0, set()
    with ZipFile(path) as z:
        for name in z.namelist():
            m = dosya.fullmatch(name)
            if not m or m[1] == '77':
                continue
            fasil = m[1]
            rows = satirlar(xlrd.open_workbook(file_contents=z.read(name)).sheet_by_index(0), fasil)
            if not rows or not any(len(r[0]) == 12 for r in rows):
                raise ValueError(f'Boş fasıl: {name}')
            (OUT / f'{fasil}.json').write_text(json.dumps({'fasil': fasil, 'satirlar': rows}, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
            toplam += len(rows)
            fasillar.add(int(fasil))
    if fasillar != set(range(1, 98)) - {77} | {99}:
        raise ValueError(f'Beklenmeyen fasıl kümesi: {sorted(fasillar)}')
    print(len(fasillar), 'fasıl,', toplam, 'satır')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('zip'); ap.add_argument('--yil', type=int, required=True)
    a = ap.parse_args()
    main(a.zip, a.yil)
