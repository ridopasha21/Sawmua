"""Yıllık TGTC paketinden (Ticaret Bakanlığı) tarife ağacını, cetveldeki satır sırası ve tire düzeyiyle üretir.

Kullanım: python3 scripts/import-tarife-agac.py "2026 TGTC.zip" [çıktı klasörü]   (xlrd gerekir)
Eski yılların paketinde Excel dosyaları ZIP içindeki 7z arşivindedir; önce açılır, ZIP yerine “NN fasıl YYYY.xls”
dosyalarının klasörü verilir. Her dosyanın ilk sayfası okunur (68–97. fasıllardaki ikinci sayfa çok eski bir kopyadır).
Çıktı: data/tarife/agac/NN.json → {"fasil": "85", "satirlar": [[kod, tire, tanım], ...]}
  kod: pozisyon (4), alt pozisyon (6), 8, 10 veya 12 hane; kodsuz ara başlıklarda "".
  tire: cetveldeki tire sayısı (pozisyon satırında 0).
Yalnız kod ve tanım alınır; oran sütunları alınmaz. Satır kırılmaları (devam satırları) önceki satıra eklenir.
"""
import json
import re
import sys
from pathlib import Path
from zipfile import ZipFile

import xlrd

from tarife_satirlari import satirlar, dipnot_ayir

OUT = Path(__file__).resolve().parents[1] / 'data' / 'tarife' / 'agac'
FILENAME = re.compile(r'^(?:.*/)?(\d{2}) fas\Sl \d{4}\.xls$')


def dosyalar(path):
    if Path(path).is_dir():
        for p in sorted(Path(path).glob('*.xls')):
            yield p.name, p.read_bytes()
        return
    with ZipFile(path) as z:
        for name in z.namelist():
            yield name, z.read(name)


def main(path, out=OUT):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    toplam, fasillar = 0, set()
    for name, veri in dosyalar(path):
        m = FILENAME.fullmatch(name)
        if not m or m[1] == '77':
            continue
        fasil = m[1]
        if int(fasil) in fasillar:
            raise ValueError(f'Fasıl iki kez geçiyor: {name}')
        rows = satirlar(xlrd.open_workbook(file_contents=veri).sheet_by_index(0), fasil)
        if not rows or not any(len(r[0]) == 12 for r in rows):
            raise ValueError(f'Boş fasıl: {name}')
        dipnot = dipnot_ayir(rows)
        (out / f'{fasil}.json').write_text(json.dumps({'fasil': fasil, 'satirlar': rows, **({'dipnot': dipnot} if dipnot else {})}, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
        toplam += len(rows)
        fasillar.add(int(fasil))
    if fasillar != set(range(1, 98)) - {77} | {99}:
        raise ValueError(f'Beklenmeyen fasıl kümesi: {sorted(fasillar)}')
    print(len(fasillar), 'fasıl,', toplam, 'satır')


if __name__ == '__main__':
    main(*sys.argv[1:3])
