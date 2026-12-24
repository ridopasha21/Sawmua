#!/usr/bin/env python3
"""Maddesi olmayan genelgeleri numaralı başlıklarına ayırır; Akademi soruları bu numaralara dayanır.

  python3 scripts/akademi-genelge.py     data/mevzuat/metin/ → data/akademi/metin/

Metin değiştirilmez; yalnız sayfa altındaki imza ve adres satırları ile ekler çıkarılır.
Ardından `node scripts/akademi-denetle.mjs --askiya` çalıştırılır.
"""
import json
import os
import re

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# kimlik: (ad, ilk numaralı başlık, metnin bittiği yer)
GENELGELER = {'gnl-2024-1-2': ('Nakit Kontrolleri Genelgesi (2024/1)', r'^1\. ', r'^2016/1 ve 2017/1 sayılı Genelgeler')}
ALTLIK = re.compile(r'Bu belge güvenli elektronik imza ile imzalanmıştır\..*?(?:\n|\s)\d+/\d+(?=\s|$)', re.S)


def bol(metin, bas, son):
    metin = ALTLIK.sub('', metin)
    metin = metin[re.search(bas, metin, re.M).start():re.search(son, metin, re.M).start()]
    # Bölümün büyük harfli başlığı ne önceki ne sonraki paragrafa aittir.
    metin = re.sub(r'^\d\. [A-ZÇĞİÖŞÜ][^a-zçğıöşü\d]*', '\n', metin, flags=re.M)
    parca = re.split(r'^(\d+\.\d+)\s', metin, flags=re.M)
    return [{'n': n, 'b': '', 't': re.sub(r'\n{2,}', '\n', t).strip()}
            for n, t in zip(parca[1::2], parca[2::2])]


def main():
    for kimlik, (ad, bas, son) in GENELGELER.items():
        with open(os.path.join(KOK, 'data/mevzuat/metin', kimlik + '.json')) as f:
            ham = '\n'.join(x['t'] for x in json.load(f))
        yol, liste = os.path.join(KOK, 'data/akademi/metin', kimlik + '.json'), bol(ham, bas, son)
        with open(yol, 'w') as f:
            f.write('{"belge":%s,"ad":%s,"maddeler":[\n%s\n]}\n' % (json.dumps(kimlik), json.dumps(ad, ensure_ascii=False), ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in liste)))
        print(kimlik, len(liste), 'başlık')


if __name__ == '__main__':
    main()
