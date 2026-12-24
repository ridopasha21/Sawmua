#!/usr/bin/env python3
"""Madde araması: kanun, karar, yönetmelik ve gümrük tebliğlerinin hangi maddesinde ne geçtiğinin dizini.

  python3 scripts/mevzuat_madde.py      data/mevzuat/ üstünde çalışır

mevzuat-kur.py sonunda kendiliğinden çalışır. Yazdıkları:
  madde.json            {belgeler: [[belge sırası, [[madde no, başlık, uzunluk], …]], …]}; maddeler baştan sona numaralanır
  ara-madde/<ön ek>.json {sözcük kökü: [madde sıraları arasındaki farklar]}
"""
import collections
import json
import os
import re
import shutil
import sys

KLASOR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'mevzuat')
# modules/mevzuat-kutuphane.js ile aynı sadeleştirme ve kök boyu
FOLD = str.maketrans({'İ': 'i', 'I': 'i', 'ı': 'i', 'Ç': 'c', 'ç': 'c', 'Ğ': 'g', 'ğ': 'g', 'Ö': 'o', 'ö': 'o', 'Ş': 's', 'ş': 's', 'Ü': 'u', 'ü': 'u',
                      'Â': 'a', 'â': 'a', 'Î': 'i', 'î': 'i', 'Û': 'u', 'û': 'u'})
KOK = 7


def kokler(s):
    return {w[:KOK] for w in re.findall(r'[a-z0-9]{3,}', s.translate(FOLD).lower())}


def aranir(b, durum):
    """Maddesi aranacak belge: metni bulunan, kaldırılmamış, kendi hükmünü taşıyan mevzuat."""
    if not b.get('x') or durum in ('kalkti', 'cikti', 'degisiklik', 'donem', 'onay'):
        return False
    return b['t'] in ('kanun', 'khk', 'karar', 'yonetmelik') or b['t'] == 'teblig' and b['a'].startswith('Gümrük')


def yaz(yol, veri):
    with open(yol, 'w') as f:
        json.dump(veri, f, ensure_ascii=False, separators=(',', ':'))


def calistir(klasor=None):
    klasor = klasor or KLASOR
    d = json.load(open(klasor + '/dizin.json'))
    belgeler, post, no = [], collections.defaultdict(list), 0
    for sira, b in enumerate(d['belgeler']):
        if not aranir(b, d['yururluk'][b['v']]['kod']):
            continue
        liste = []
        for x in json.load(open(f"{klasor}/metin/{b['i']}.json")):
            if not x.get('n'):
                continue
            t = x.get('t') or ''
            liste.append([x['n'], x.get('b') or '', len(t)])
            for w in kokler((x.get('b') or '') + ' ' + t):
                post[w].append(no)
            no += 1
        if liste:
            belgeler.append([sira, liste])
    shutil.rmtree(klasor + '/ara-madde', ignore_errors=True)
    os.makedirs(klasor + '/ara-madde')
    parca = collections.defaultdict(dict)
    for w in sorted(post):
        L = post[w]
        parca[w[:2]][w] = [L[0]] + [y - x for x, y in zip(L, L[1:])]
    for p, x in parca.items():
        yaz(f'{klasor}/ara-madde/{p}.json', x)
    yaz(klasor + '/madde.json', {'ara': sorted(parca), 'belgeler': belgeler})
    return len(belgeler), no


if __name__ == '__main__':
    print('belge, madde:', *calistir(*sys.argv[1:2]))
