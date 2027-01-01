"""Generate the *original* (as first published) tariff index from the Ministry's TGTC ZIP (any year).
Usage: python scripts/import-tgtc.py YYYY-TGTC.zip (requires xlrd).
Only code/description pairs are indexed, not the rate column.
"""
import json
import re
import sys
from pathlib import Path
from zipfile import ZipFile

import xlrd

from tarife_satirlari import satirlar, dipnot_ayir

OUT = Path(__file__).resolve().parents[1] / 'data' / 'tgtc'
FILENAME = re.compile(r'^(?:.*/)?(\d{2}) fasıl \d{4}\.xls$')


def extract(sheet, chapter):
    rows = satirlar(sheet, chapter)
    dipnot_ayir(rows)
    stack, result = [], {}
    for code, depth, label in rows:
        while stack and stack[-1][0] >= depth:
            stack.pop()
        if len(code) == 12:
            if code in result:
                raise ValueError(f'Yinelenen GTİP: {code}')
            result[code] = [code, label, ' › '.join(t for _, t in stack[-2:])]
        else:
            stack.append((depth, label))
    return result


def main(path):
    indexes = {}
    chapters = set()
    with ZipFile(path) as archive:
        for name in archive.namelist():
            match = FILENAME.fullmatch(name)
            if not match:
                continue
            chapter = match[1]
            if chapter == "77":  # reserved in the nomenclature
                continue
            if int(chapter) in chapters:
                raise ValueError(f'Duplicate chapter: {name}')
            sheet = xlrd.open_workbook(file_contents=archive.read(name)).sheet_by_index(0)
            rows = extract(sheet, chapter)
            if not rows:
                raise ValueError(f'No results: {name}')
            indexes.setdefault(chapter[0], {}).update(rows)
            chapters.add(int(chapter))
    if chapters != set(range(1, 98)) - {77} | {99}:
        raise ValueError(f'Unexpected chapter set: {sorted(chapters)}')
    OUT.mkdir(exist_ok=True)
    for initial, entries in indexes.items():
        (OUT / (initial + '.json')).write_text(
            json.dumps(sorted(entries.values()), ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(sum(len(i) for i in indexes.values()), 'GTİP')

if __name__ == '__main__':
    main(sys.argv[1])
