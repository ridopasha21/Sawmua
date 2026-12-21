#!/usr/bin/env python3
"""Build a public HS6 EBTI index from official annual CSV entries.
Usage: python scripts/import-ebti.py YYYY-MM-DD /path/to/ebti-csvs
Only public tariff fields are exported. The CSVs are never written to the site.
"""
import collections
import csv
import datetime as dt
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'data' / 'ebti'
LIMIT = 12  # Brief excerpts; full decision always stays one click away.


def dump(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')


def date(value):
    try:
        return dt.datetime.strptime(value, '%d/%m/%Y').date().isoformat()
    except (TypeError, ValueError):
        return ''


def excerpt(text):
    words = text.split()
    return ' '.join(words[:LIMIT]) + ('…' if len(words) > LIMIT else '')


def build(day, source):
    snapshot = dt.date.fromisoformat(day)
    years = range(snapshot.year - 3, snapshot.year + 1)
    files = [source / f'EBTI_{year}.csv' for year in years]
    photos = json.loads((ROOT / 'fotograf.json').read_text(encoding='utf-8'))
    groups = collections.defaultdict(dict)
    hashes = {}
    for path in files:
        hashes[path.name] = hashlib.sha256(path.read_bytes()).hexdigest()
        with path.open(encoding='utf-8-sig', newline='') as handle:
            for r in csv.DictReader(handle):
                if r['STATUS'] != 'VALID':
                    continue
                start, end = date(r['START_DATE_OF_VALIDITY']), date(r['END_DATE_OF_VALIDITY'])
                if not start or not end or not start <= day <= end:
                    continue
                code, ref = r['NOMENCLATURE_CODE'].strip(), r['BTI_REFERENCE'].strip()
                if not re.fullmatch(r'\d{6}[0-9*]*', code) or not re.fullmatch(r'[A-Za-z0-9 /_.-]{3,65}', ref):
                    continue
                card = [ref, r['ISSUING_COUNTRY'].strip(), code.rstrip('*'), start, end,
                        r['LANGUAGE'].strip(), excerpt(r['DESCRIPTION_OF_GOODS']), excerpt(r['CLASSIFICATION_JUSTIFICATION'])]
                old = groups[code[:6]].get(ref)
                if old is None or (start, end) > (old[3], old[4]):
                    groups[code[:6]][ref] = card

    index, detail = {}, collections.defaultdict(dict)
    for hs, rows in sorted(groups.items()):
        index[hs] = len(rows)
        ranked = sorted(rows.values(), key=lambda r: (r[0] in photos, bool(r[6] and r[7]), r[3], r[0]), reverse=True)
        # One overview card per HS6; where photos were separately checked show these and one more sample.
        selected = [r for r in ranked if r[0] in photos]
        for r in ranked:
            if r not in selected:
                selected.append(r)
                break
        detail[str(int(hs[:2]) // 5 * 5).zfill(2)][hs] = selected

    dump(ROOT / 'index.json', {'meta': {'tarih': day, 'adet': sum(index.values()), 'hs6Adet': len(index),
            'csvSha256': hashes, 'kaynak': 'https://ec.europa.eu/taxation_customs/dds2/ebti/ebti_export_management.jsp?message=extractFull'}, 'hs6': index})
    for block, entries in sorted(detail.items()):
        dump(ROOT / f'kart-{block}.json', entries)


if __name__ == '__main__':
    build(sys.argv[1], Path(sys.argv[2]))
