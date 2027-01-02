"""Resmî Gazete'de yayımlanan, mevzuat.gov.tr'ye henüz girmeyen tebliğler (PDF metin katmanından).

Liste: veri/mevzuat/rg-teblig.json (elle; her kaydın yürürlük maddesi okunmuştur). Metin yayımlandığı günkü hâlidir, sonraki değişiklikler işlenmez.
Aynı ad ve tarihle mevzuat.gov.tr'ye giren belge onun kimliğini alır ve metni oradan gelir (mevzuat-kur.py).
"""
import json
import os
import re

import mevzuat_metni as metni

LISTE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'veri/mevzuat/rg-teblig.json')


def kimlik(u):
    return 'rgt-' + u.split('/')[-1][:-4]


def liste():
    return json.load(open(LISTE))


def duz(s, tablo=None):
    """pdftotext -layout çıktısı → sayfa üstü ve altı yazıları, satır sonu tireleri ve sayfa bölünmesi giderilmiş metin.
    tablo: [önceki paragrafın sonu, satırlar]; PDF'te görüntü olan, gözle yazılıp kontrol edilen tablo."""
    sayfa = []
    for p in metni.harf_duzelt(s).split('\f'):
        p = re.sub(r'^.*Resmî Gazete\s+Sayı\s*:.*$|^\s*Yönetmelik Adı\s*[–-]\s*\d+\s*$', '', p, flags=re.M)
        if p.strip():
            sayfa.append(re.sub(r'^(?:[ \t]*\n)+', '', p).rstrip())
    t = '\n'.join(sayfa)
    t = re.sub(r'\b(Ek|e)-\n\s*(?=[\wçğıöşü])', r'\1-', t)   # “Ek-8”, “e-belge”: tire sözcüğündür
    t = re.sub(r'(?<=[a-zçğıöşüâîûA-ZÇĞİÖŞÜ])-\n\s*(?=[a-zçğıöşüâîûA-ZÇĞİÖŞÜ])', '', t)
    t = re.sub(r'(Bakanlığından:)\s*(.+?)\s*(?=\(ÜRÜN GÜVENLİĞİ VE DENETİMİ: )', lambda m: m[1] + '\n\n' + ' '.join(m[2].split()) + '\n\n', t, count=1, flags=re.S)   # birkaç satıra bölünen ad
    if tablo:
        son, satir = tablo
        ara = re.compile(r'\s+'.join(map(re.escape, son.split())))
        if len(ara.findall(t)) != 1:
            raise ValueError('tablonun yeri bulunamadı: ' + son)
        t = ara.sub(lambda m: m[0] + ''.join('\n\n' + x for x in satir) + '\n\n', t)
    return t


def maddeler(s, tablo=None):
    return metni.maddeler(metni.pdf_paragraflari(duz(s, tablo)))
