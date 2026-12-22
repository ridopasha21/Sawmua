"""Generate the tariff index from the Ministry's TGTC ZIP.
Usage: python scripts/import-tgtc.py 2027-TGTC.zip --yil 2027 (requires xlrd).
Only code/description pairs are indexed, not the rate column.
"""
import argparse
import json
import re
from pathlib import Path
from zipfile import ZipFile

import xlrd

from tgtc_kod import fasil_deseni, kod_oku

OUT = Path(__file__).resolve().parents[1] / 'data' / 'tgtc'
DASHES = re.compile(r'^(?:-\s*)+')

def compact(value):
    return ' '.join(value.split())

def extract(sheet, chapter):
    stack = []
    entries = []
    for raw_code, raw_label, *_ in (sheet.row_values(i) for i in range(sheet.nrows)):
        code, digits = str(raw_code).strip(), kod_oku(raw_code)
        label = compact(str(raw_label))
        if not label:
            continue
        if digits:
            if digits[:2] != chapter:
                raise ValueError((chapter, code))
        elif not code and stack:
            digits = ''
        else:
            continue
        dashes = DASHES.match(label)
        if not digits and not dashes:
            # A wrapped continuation, not an independent tariff row.
            prev = stack[-1][1]
            prev[1] = prev[1][:-1] + label if prev[1].endswith('-') else prev[1] + ' ' + label
            continue
        depth = 0 if not dashes else dashes[0].count('-')
        while stack and (stack[-1][0] >= depth or (len(digits) == 4)):
            stack.pop()
        row = [digits, label[dashes.end():] if dashes else label]
        entries.append((row, [parent for _, parent in stack]))
        stack.append((depth, row))
    return {row[0]: [row[0], row[1].rstrip(' :'), ' › '.join(p[1].rstrip(' :') for p in parents[-2:])]
            for row, parents in entries if len(row[0]) == 12}

def main(path, yil):
    dosya = fasil_deseni(yil)
    indexes = {}
    chapters = set()
    with ZipFile(path) as archive:
        for name in archive.namelist():
            match = dosya.fullmatch(name)
            if not match:
                continue
            chapter = match[1]
            if chapter == "77":  # reserved in the nomenclature
                continue
            sheet = xlrd.open_workbook(file_contents=archive.read(name)).sheet_by_index(0)
            rows = extract(sheet, chapter)
            if not rows:
                raise ValueError(f'No results: {name}')
            indexes.setdefault(chapter[0], {}).update(rows)
            chapters.add(int(chapter))
    if chapters != set(range(1, 98)) - {77} | {99}:
        raise ValueError(f'Unexpected chapter set: {sorted(chapters)}')
    assert indexes['8']['851632000019'][1] == 'Diğerleri'
    OUT.mkdir(exist_ok=True)
    for initial, entries in indexes.items():
        (OUT / (initial + '.json')).write_text(
            json.dumps(sorted(entries.values()), ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(sum(len(i) for i in indexes.values()), 'GTİP')

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('zip'); ap.add_argument('--yil', type=int, required=True)
    a = ap.parse_args()
    main(a.zip, a.yil)
