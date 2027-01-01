#!/usr/bin/env python3
"""Resmî Gazete'de yayımlanıp mevzuat.gov.tr'nin birleştirilmiş metnine henüz girmeyen değişiklikleri kitaplığa işler.

  python3 scripts/mevzuat_rg_degisiklik.py      data/mevzuat/ üstünde çalışır (indirme gerektirmez; yürürlük durumlarını da bugüne göre yeniler)

Kayıt: scripts/veri/mevzuat/rg-degisiklik.json, Resmî Gazete'den elle yazılır. mevzuat-kur.py de bu kayıtları uygular; böylece
akşam güncellemesi eski metni geri getirmez. Resmî birleştirilmiş metin değişikliği kendisi gösterince (Karar sayısı metinde
geçince) kayıt uygulanmaz, resmî metin olduğu gibi kalır. Yürürlük günü gelmeyen ya da yeri bulunamayan kayıt da uygulanmaz.
"""
import datetime as dt
import json
import os
import re
import sys

import mevzuat_madde as madde
import mevzuat_yururluk as yururluk

BURASI = os.path.dirname(os.path.abspath(__file__))
KAYIT = os.path.join(BURASI, 'veri', 'mevzuat', 'rg-degisiklik.json')


def kayitlar():
    return json.load(open(KAYIT))


def uygula(maddeler, k, bugun):
    """(yeni maddeler, durum). durum: islendi | resmi (resmî metin zaten gösteriyor) | bekliyor (yürürlükte değil) | yersiz.
    Bir yer bile bulunamazsa hiçbir değişiklik yapılmaz."""
    if k['yururluk'] > bugun:
        return maddeler, 'bekliyor'
    if any(re.search(r'(?<!\d)' + re.escape(k['no']) + r'(?!\d)', x.get('t') or '') for x in maddeler):
        return maddeler, 'resmi'
    yeni = [dict(x) for x in maddeler]
    for i in k['islem']:
        hedef = [x for x in yeni if (x.get('n') == i['n'] if 'n' in i else x.get('b') == i['b'])]
        bul = i.get('eski') or i['sonra']
        if len(hedef) != 1 or hedef[0]['t'].count(bul) != 1:
            return maddeler, 'yersiz'
        hedef[0]['t'] = hedef[0]['t'].replace(bul, i['yeni'] if 'eski' in i else bul + i['ekle'])
    return yeni, 'islendi'


def kunye(k):
    """Belgenin kaydına yazılan not; sayfa bununla metnin nereden tamamlandığını söyler."""
    return {a: k[a] for a in ('ad', 'rg', 'sayi', 'yururluk', 'url')}


def metinlere(metin, belgeler, bugun):
    """mevzuat-kur.py için. metin: {kimlik: (maddeler, kaynak)}; belgeler: {kimlik: künye}"""
    for k in kayitlar():
        i = k['belge']
        if i not in metin or i not in belgeler:
            continue
        m, durum = uygula(metin[i][0], k, bugun)
        metin[i] = (m, metin[i][1])
        if durum == 'islendi':
            belgeler[i].setdefault('ek', []).append(kunye(k))
        print('Resmî Gazete değişikliği', k['no'], i, durum)


def calistir(klasor, bugun):
    yol = klasor + '/dizin.json'
    d = json.load(open(yol))
    sira = {b['i']: n for n, b in enumerate(d['belgeler'])}
    for k in kayitlar():
        dosya = f"{klasor}/metin/{k['belge']}.json"
        m, durum = uygula(json.load(open(dosya)), k, bugun)
        print(k['no'], k['belge'], durum)
        if durum != 'islendi':
            continue
        madde.yaz(dosya, m)
        n = sira[k['belge']]
        d['belgeler'][n].setdefault('ek', []).append(kunye(k))
        # Belge aramasının dizinine yalnız yeni sözcükler eklenir; sıra farkları yeniden yazılır.
        for w in sorted(madde.kokler(' '.join((x.get('b') or '') + ' ' + (x.get('t') or '') for x in m))):
            ara = f'{klasor}/ara/{w[:2]}.json'
            p = json.load(open(ara)) if os.path.exists(ara) else {}
            L, t = [], 0
            for f in p.get(w, ()):
                t += f
                L.append(t)
            if n in L:
                continue
            L = sorted(L + [n])
            p[w] = [L[0]] + [y - x for x, y in zip(L, L[1:])]
            madde.yaz(ara, p)
            d['ara'] = sorted({*d['ara'], w[:2]})
    madde.yaz(yol, d)
    yururluk.calistir(klasor, bugun)   # yürürlük günü gelen ve dönemi dolan belgeler
    madde.calistir(klasor)


if __name__ == '__main__':
    calistir(madde.KLASOR, sys.argv[1] if len(sys.argv) > 1 else dt.datetime.now(dt.timezone(dt.timedelta(hours=3))).date().isoformat())
