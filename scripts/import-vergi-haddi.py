#!/usr/bin/env python3
"""Bakanlık yıllık TGTC Excel ZIP/RAR paketinin 474 sütununu aktarır.
Dosya adındaki yıl değil, resmî paketin künyesi esas alınır.
Kullanım: python3 scripts/import-vergi-haddi.py <ZIP/RAR> --yil YYYY --karar N --rg ... --url ... --sha256 ... [--degisiklik ...]
"""
import argparse
import hashlib
import json
from decimal import Decimal
from collections import defaultdict
from pathlib import Path
import re
from zipfile import ZipFile
import xlrd
from tgtc_arsiv import rar_xls
from tgtc_kod import kod_oku

ROOT = Path(__file__).resolve().parents[1]
FILENAME = re.compile(r'(\d{2}) fas\Sl \d{4}\.xls$')
SAYI = re.compile(r'\d+(?:[.,]\d+)?')

def xls_uyeleri(path):
    if path.suffix.lower() == '.rar':
        yield from rar_xls(path)
    else:
        with ZipFile(path) as z:
            for info in z.infolist():
                if info.filename.endswith('.xls'):
                    yield info.filename, z.read(info)


def oku(path):
    rates, fasillar = {}, set()
    for n, icerik in xls_uyeleri(path):
        m = FILENAME.fullmatch(Path(n).name)
        if not m or m.group(1) == '77': continue
        fas = m.group(1)
        if fas in fasillar: raise ValueError('Tekrarlanan fasıl: ' + fas)
        fasillar.add(fas)
        s = xlrd.open_workbook(file_contents=icerik).sheet_by_index(0)
        if fas != '99' and not any('474' in str(s.cell_value(i, 3)) for i in range(min(5, s.nrows))):
            raise ValueError('474 sütunu bulunamadı: ' + n)
        k = None
        for i in range(s.nrows):
            row = s.row_values(i)
            c = kod_oku(row[0])
            if c:
                if c[:2] != fas: raise ValueError((n, c))
                k = c if len(c) == 12 else None
                if k:
                    if k in rates: raise ValueError('Tekrarlanan GTİP: ' + k)
                    rates[k] = None
            # Uzun eşyanın tanımında had, aynı GTİP'in devam satırında basılabilir.
            v = str(row[3]).strip() if len(row) > 3 else ''
            if i < 5 or not v: continue
            if not k or rates[k] is not None or not SAYI.fullmatch(v):
                raise ValueError((n, i+1, k, v))
            rates[k] = format(Decimal(v.replace(',', '.')).normalize(), 'f')
    if fasillar != {f'{i:02}' for i in range(1, 98) if i != 77} | {'99'}:
        raise ValueError('Fasıl kümesi eksik veya fazla')
    return rates

def paketle(rates):
    groups = defaultdict(lambda: defaultdict(list))
    for k, v in sorted(rates.items()):
        if v is not None: groups[v][k[:4]].append(k[4:])
    return {v: '|'.join(p+':'+','.join(s) for p,s in g.items()) for v,g in sorted(groups.items(), key=lambda x: Decimal(x[0]))}

def degisiklik_oku(path):
    out = []
    seen = set()
    for line in Path(path).read_text().splitlines():
        if not line or line.startswith('#'): continue
        page, rate, keys = line.split('|')
        for k in keys.split():
            if not re.fullmatch(r'\d{12}', k) or k in seen: raise ValueError(line)
            seen.add(k); out.append([k, rate, int(page)])
    return sorted(out)

def main():
    p = argparse.ArgumentParser()
    p.add_argument('zip', type=Path); p.add_argument('--yil', type=int, required=True)
    p.add_argument('--karar', required=True); p.add_argument('--rg', required=True)
    p.add_argument('--url', required=True); p.add_argument('--sha256', required=True)
    p.add_argument('--degisiklik', type=Path)
    a=p.parse_args()
    if hashlib.sha256(a.zip.read_bytes()).hexdigest() != a.sha256: raise ValueError('Kaynak SHA-256 uyuşmuyor')
    rates = oku(a.zip)
    meta = dict(yil=a.yil, karar=a.karar, rg=a.rg, url=a.url, sha256=a.sha256)
    data = dict(meta=meta, hadler=paketle(rates), bos=sorted(k for k,v in rates.items() if v is None))
    if a.degisiklik:
        if a.yil!=2026: raise ValueError('11507 yalnız 2026 yılı içindir')
        data['degisiklik'] = degisiklik_oku(a.degisiklik)
    out=ROOT/'data'/f'vergi-haddi-{a.yil}.js'
    out.write_text('// scripts/import-vergi-haddi.py ile resmî cetvelden üretilir.\nexport const VERGI_HADDI_'+str(a.yil)+' = '+json.dumps(data,ensure_ascii=False,separators=(',', ':'))+';\n', encoding='utf-8')
    print('GTİP:',len(rates),'sayısal:',len(rates)-len(data['bos']),'boş:',len(data['bos']),'değişiklik:',len(data.get('degisiklik',[])))

if __name__ == '__main__': main()
