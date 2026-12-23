#!/usr/bin/env python3
"""Mevzuat belgelerini gümrük rejimlerine ayırır.

  python3 scripts/mevzuat_rejim.py      data/mevzuat/ üstünde çalışır, dizin.json'a “rejimler” ve belge başına “r” yazar

mevzuat-kur.py sonunda kendiliğinden çalışır. Rejim, 4458 sayılı Kanun'un bölümleridir (m.74–151); serbest bölge ile yeniden
ihracat, imha ve terk rejim değil, diğer işlem ve kullanımlardır (m.152–164). Belge üç yoldan bir rejime girer:
adı rejimi söyler; Kanun'un, Yönetmelik'in ya da 2009/15481 sayılı Karar'ın o rejime ayrılmış maddesine atıf yapar;
genelge ve yazılarda metin rejimin adını en az üç kez anar.
"""
import json
import os
import re

GK, GY, KARAR = '1.5.4458', '7.5.13472', '20.5.200915481'
# ad, kısa ad, {belge: [(ilk, son madde), …]}, belge adında aranan, metinde aranan
REJIM = [
    ('Serbest dolaşıma giriş rejimi', 'Serbest dolaşıma giriş', {GK: [(74, 78)], GY: [(204, 211)]},
     r'serbest dolaşım|ithalat rejimi|nihai kullanım|^ithalat|ithaline|ithalinde|ithalatında|ithalat denetim', r'serbest dolaşıma giriş'),
    ('Transit rejimi', 'Transit', {GK: [(84, 92)], GY: [(212, 278)]}, r'transit(?! ticaret)|\btır\b', r'transit rejimi'),
    ('Gümrük antrepo rejimi', 'Antrepo', {GK: [(93, 107)], GY: [(328, 348), (518, 550)]}, r'antrepo', r'antrepo rejimi'),
    ('Dahilde işleme rejimi', 'Dahilde işleme', {GK: [(108, 122)], GY: [(349, 369)]}, r'dahilde işleme|\bdiib\b|\bdir\b', r'dahilde işleme'),
    ('Gümrük kontrolü altında işleme rejimi', 'Kontrol altında işleme', {GK: [(123, 127)], GY: [(370, 375)]}, r'gümrük kontrolü altında işleme', r'gümrük kontrolü altında işleme'),
    ('Geçici ithalat rejimi', 'Geçici ithalat', {GK: [(128, 134)], GY: [(376, 394)], KARAR: [(16, 44)]},
     r'geçici ithal|\bata\b|yabancı plakalı|taşıtların geçici|^konteynerlerle ilgili gümrük', r'geçici ithalat rejimi'),
    ('Hariçte işleme rejimi', 'Hariçte işleme', {GK: [(135, 149)], GY: [(395, 414)]}, r'hariçte işleme', r'hariçte işleme'),
    ('İhracat rejimi', 'İhracat', {GK: [(150, 151)], GY: [(415, 418)]}, r'\bihra(cat|cı|ç)', r'ihracat rejimi'),
    ('Serbest bölge', 'Serbest bölge', {GK: [(152, 162)], GY: [(419, 432)]}, r'serbest bölge', r'serbest bölge'),
    ('Yeniden ihracat, imha ve terk', 'Yeniden ihracat, imha, terk', {GK: [(163, 164)], GY: [(433, 434)]}, r'yeniden ihra|mahrecine iade|(?<!kitle )\bimha', r'yeniden ihracat|mahrecine iade'),
]
DIGER = 8        # bu sıradan sonrası rejim değil, diğer işlem ve kullanım
ONLEM = {'Damping, sübvansiyon ve korunma', 'Gözetim', 'Kota ve tarife kontenjanı', 'İthalat'}   # GK m.74: serbest dolaşıma girişte uygulanır
DESTEK = r'destek|yardım|teşvik|kredi|şirket|fuar|birlik|marka|turquality|finansman|sigorta|ihracatçı|unvan'


def _f(s):
    return re.sub(r'\s+', ' ', s.replace('İ', 'i').replace('I', 'ı').lower())


def isaretle(dizin, iliski, metin, gizli=None):
    """metin(kimlik) → maddeler. gizli: metni sitede tutulmayan genelgeler {kimlik: maddeler}. dizin yerinde değişir."""
    gizli = gizli or {}
    B = dizin['belgeler']
    atif = [set() for _ in B]
    for a, _, _, h, hm in iliski:
        m = re.match(r'\d+', hm or '')
        for n, r in enumerate(REJIM):
            ara = r[2].get(B[h]['i'])
            if m and any(x <= int(m[0]) <= y for x, y in ara or ()):
                atif[a].add(n)
    for i, b in enumerate(B):
        onceki = b.pop('r', None) or ()
        ad, konu = _f(b['a']), dizin['konular'][b['k']]
        r = set(atif[i])
        for n, (_, _, _, adda, _) in enumerate(REJIM):
            if re.search(adda, ad):
                r.add(n)
        if konu in ONLEM:
            r.add(0)
        if re.search(DESTEK, ad):
            r -= {0, 7}
        if not atif[i] & {7} and re.search(r'ithalat|geçici ihra|yeniden ihra', ad) and not re.search(r'ihracat (rejimi|yönetmeli)|ithalat ve ihracat|ihracat ve ithalat', ad):
            r.discard(7)
        if b.get('o') and b['i'] not in gizli:
            r |= set(onceki)
        elif (b.get('x') or b.get('o')) and b['t'] in ('genelge', 'yazi'):
            t = _f(' '.join(x.get('t', '') for x in gizli.get(b['i']) or metin(b['i'])))
            r |= {n for n, x in enumerate(REJIM) if len(re.findall(x[4], t)) >= 3}
        if b['i'] in (GK, GY):
            r = set(range(len(REJIM)))
        if r:
            b['r'] = sorted(r)
    dizin['rejimler'] = [{'ad': a, 'kisa': k, 'yer': [[i, *x] for i, ara in yer.items() for x in ara], **({'diger': 1} if n >= DIGER else {})} for n, (a, k, yer, _, _) in enumerate(REJIM)]


def calistir(klasor, gizli=None):
    oku = lambda y: json.load(open(os.path.join(klasor, y)))  # noqa: E731
    d = oku('dizin.json')
    isaretle(d, oku('iliski.json'), lambda i: oku(f'metin/{i}.json'), gizli)
    with open(os.path.join(klasor, 'dizin.json'), 'w') as f:
        json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
    return d


if __name__ == '__main__':
    d = calistir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'mevzuat'))
    for n, r in enumerate(d['rejimler']):
        print(r['ad'], sum(n in b.get('r', ()) for b in d['belgeler']))
