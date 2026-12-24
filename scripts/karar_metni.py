"""Destek kararlarının (Cumhurbaşkanı Kararı) işlenmiş PDF metnini maddelere ayırır; akademi-metin.py kullanır.

Metin değiştirilmez; yalnız sayfa düzeni, dipnot numarası, değişiklik tablosu ve madde başlığı ayrılır.
"""
import re

BASLIK = r'(GEÇİCİ |EK )?MADDE (\d+(?:/[A-Z])?) ?[-–] ?(.*)'


def satirlar(metin):
    """Sayfa numarası ile dipnotu atar."""
    P = []
    for s in metin.split('\f'):
        L = s.split('\n')
        while L and not L[-1].strip():
            L.pop()
        if L and re.fullmatch(r'\s*\d{1,3}\s*', L[-1]):
            L.pop()
        for i, l in enumerate(L):
            yalniz = re.match(r'\s{0,3}\d{1,2}$', l) and i + 1 < len(L) and 'Resmî Gazete' in ' '.join(L[i + 1:i + 4])
            if re.match(r'\s*_{5,}', l) or yalniz or (re.match(r'\s{0,3}\d{1,2}\s+(Bu|\d+/\d+/\d{4})\b', l) and i > len(L) * .5):
                L = L[:i]
                break
        P += L
    return [re.sub(r'\s+', ' ', x).strip() for x in P if x.strip()]


def maddeler(metin):
    M, cur = [], None
    for s in satirlar(metin):
        m = re.match(BASLIK, s)
        if m:
            b = 'Amaç'
            if cur is not None:
                k = []
                while cur['L'] and not re.search(r'[.:;,)”]\d{0,2}$', cur['L'][-1]):
                    k.insert(0, cur['L'].pop())
                i = max([j for j, x in enumerate(k) if re.search(r'BÖLÜM|KISIM', x)], default=-1)
                b = ' '.join(k[i + 2:] if i >= 0 else k)
            cur = {'n': {'GEÇİCİ ': 'Geçici ', 'EK ': 'Ek '}.get(m[1], '') + m[2], 'b': b, 'L': [m[3]]}
            M.append(cur)
        elif cur:
            cur['L'].append(('\n' if re.match(r'(\(\d+\)|[a-zçğıöşü]{1,2}\)) ?', s) else '') + s)
    for a, c in zip(M, M[1:]):  # "(Değişik başlık: …)" notu taşıyan madde başlığı
        L = a['L']
        if '(Değişik başlık' in L[-1]:
            k = L.pop()
        elif len(L) > 1 and 'başlık:' in ' '.join(L[-2:]) and 'Değişik' in L[-2]:
            k = ' '.join([L.pop(-2), L.pop()])
        else:
            continue
        c['b'] = re.sub(r'\s*\((Değişik|Ek).*', '', k).strip()
    D = []
    for c in M:
        t = ''
        for x in c['L']:
            t += x if x.startswith('\n') or not t else ' ' + x
        t = re.sub(r'(yürütür\.) .*TARİHLİ VE.*', r'\1', t, flags=re.S)
        t = re.sub(r'(?<=[a-zçğıöşü]\.)\d{1,2}(?=\n|$)|(?<=;)\d{1,2}(?=\n)', '', t)
        t = re.sub(r'\b([eE])- (?=[a-zçğıöşüİ])', r'\1-', t)
        D.append({'n': c['n'], 'b': re.sub(r'(?<=[a-zçğıöşü])\d{1,2}$', '', c['b']), 't': t.strip()})
    return duzelt(D)


def duzelt(D):
    """İki satıra bölünen başlıklar: 5973 m.13 ve 10962 m.38."""
    kuyruk = ' Eximbank’ın uyguladığı faiz oranı ile CIRR arasındaki farkın desteklenmesi ve'
    for a, c in zip(D, D[1:]):
        if a['t'].endswith(kuyruk):
            a['t'] = a['t'][:-len(kuyruk)]
            c['b'] = kuyruk.strip() + ' ' + c['b']
        c['b'] = re.sub(r'^Tanıtılması (?=Destek programlarının)', '', c['b'])
    return D
