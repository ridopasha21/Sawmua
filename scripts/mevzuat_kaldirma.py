"""Genelge ve yazıların metnindeki kaldırma hükümlerini okur: “2001/33 sayılı, 2004/8 sayılı … Genelgeler yürürlükten kaldırılmıştır.”

mevzuat_iliski.py tek belgeye bitişik hükmü tanır; burada numara listesi ve “İlgide kayıtlı Genelge” çözülür.
Genelge numaraları genel müdürlüklere göre ayrı dizilerde tekrarlanır. Hükümde tarih varsa belgenin tarihiyle tutmalıdır; aday tek değilse bağ kurulmaz.
Madde, fıkra ya da ibare kaldıran hüküm belgeyi kaldırmaz.
"""
import collections
import datetime as dt
import re

GUN = r'(\d{1,2})\s?[./]\s?(\d{1,2})\s?[./]\s?((?:19|20)\d\d)'
OGE = re.compile(r'(?:' + GUN + r"\s*(?:tarihli|tarih|günlü)?\s*(?:ve|,)?\s*)?(?<![\d/.])((?:19|20)\d\d)\s?/\s?(\d{1,3})(?![\d/])(?:\s*(?:sayılı|no\.?lu))*", re.I)
KALDIR = re.compile(r'yürürlükten\s+kald[ıi]r[ıi]l(?:mış|dı\b|mak|acak)|(?<!değil )mülgadır', re.I)
BAG = re.compile(r'[\s,;]*(?:(?:ve|ile)\b)?\s*(?:["“][^"”]{3,250}["”]\s*(?:konulu)?)?[\s,]*$', re.I)
KISMI = re.compile(r'madde|fıkra|bend|bent|bölüm|ibare|cümle|paragraf|hükümleri|hükmü|satır|sırası|\bek[- ]?\d|\beki', re.I)
GENELGE = re.compile(r"genelge(ler)?(nin|n[iı]n|de|den|ye|yi|deki)?(?![a-zçğıöşü])", re.I)
ILGI = re.compile(r'İlgi\s*:\s*(.{10,900}?)(?=\s(?:Bilindiği|İlgide|İlgi\s*\(|\d\s?[-.)]\s|Malum|4458 sayılı Gümrük Kanun|[A-ZÇĞİÖŞÜ][^.:]{40,}?,\s))', re.S)
ILGIDE = re.compile(r"İlgi(?:de|\s*\(?([a-zç])\)?\s*['’]?\s*(?:da|de|ta|te)?)\s+(?:kayıtlı|belirtilen)\s+(?:sayılı\s+)?Genelge(ler)?(?:miz)?\s*(?:,[^.]{0,160})?\s*$", re.I)


def ogeler(s):
    """[(tarih ya da None, 'yıl/no')]"""
    out = []
    for m in OGE.finditer(s):
        try:
            t = dt.date(int(m[3]), int(m[2]), int(m[1])) if m[1] else None
        except ValueError:
            t = None
        out.append((t, f'{m[4]}/{int(m[5])}'))
    return out


def _listeler(once):
    """Kaldırma sözünden geriye doğru, birbirine bağlı “… sayılı Genelge(ler)” listeleri."""
    out, son, ilk = [], len(once), True
    while True:
        g = [m for m in GENELGE.finditer(once, 0, son)]
        if not g:
            return out
        g = g[-1]
        ara = once[g.end():son]
        if ilk:
            kismi = bool(g[2]) or bool(KISMI.search(ara))
            if not kismi and (len(ara) > 60 or re.search(r'\bile\b(?!\s*yürürlük)', ara) or re.search(r'yayımla|dağıt|konu', ara, re.I)):
                return out
        elif BAG.match(ara):
            kismi = bool(g[2])
        else:
            return out
        # Genelge sözünün önündeki kesintisiz numara listesi
        bas = g.start()
        sec = []
        while True:
            m = [x for x in OGE.finditer(once, 0, bas)]
            if not m or not BAG.match(once[m[-1].end():bas]) or (sec and re.search(r'değişik', once[m[-1].end():bas])):
                break
            sec.append(m[-1])
            bas = m[-1].start()
        if not sec:
            return out
        if not kismi:
            out += [x for m in sec for x in ogeler(once[m.start():m.end()])]
        son, ilk = bas, False


def hukumler(metin):
    """Metnin kaldırdığı genelgeler: [(tarih, no)]"""
    t = re.sub(r'\s+', ' ', metin)
    out = []
    ilgi = ILGI.search(t)
    for m in KALDIR.finditer(t):
        once = t[max(0, m.start() - 1500):m.start()]
        y = ILGIDE.search(once)
        if y and ilgi:
            parca = ilgi[1]
            if y[1]:
                p = re.search(r'(?:^|\s)\(?' + y[1] + r'\)\s*(.*?)(?=\s\(?[a-zç]\)\s|$)', parca, re.S | re.I)
                parca = p[1] if p else ''
            o = [x for x in ogeler(parca) if re.search(re.escape(x[1].split('/')[1]) + r'\s*(?:sayılı|no)?.{0,200}genelge', parca, re.I | re.S)]
            if len({n for _, n in o}) == 1 or y[2]:
                out += o
            continue
        # Cümle başı: harften sonra gelen nokta (tarihteki nokta değil)
        c = [x.end() for x in re.finditer(r'(?<=[a-zçğıöşü)”"])[.:;]\s(?=\S)', once)]
        out += _listeler(once[c[-1]:] if c else once)
    return list(dict.fromkeys(out))


def bagla(belgeler, metinler):
    """{(kaldıran, 'k', '', kaldırılan, '')}. belgeler: künyeler ('_seri' ile), metinler: {kimlik: metin}"""
    ara = collections.defaultdict(list)
    for b in belgeler:
        if b['t'] == 'genelge':
            ara[b.get('n')].append(b)
    out = set()
    for b in belgeler:
        if b['t'] not in ('genelge', 'yazi') or b['i'] not in metinler:
            continue
        for gun, no in hukumler(metinler[b['i']]):
            aday = [x for x in ara[no] if x['i'] != b['i'] and (x.get('_seri') == 'sb') == (b.get('_seri') == 'sb')]
            if gun:
                aday = [x for x in aday if not x.get('g') or abs((dt.date.fromisoformat(x['g']) - gun).days) <= 7]
                aday = [x for x in aday if x.get('g')] or [x for x in aday if x.get('_seri') == b.get('_seri')]
                if len({x.get('g') for x in aday}) > 1:
                    continue
            else:   # tarihsiz hükümde dizi belirsizse (aynı numaradan iki genelge) bağ kurulmaz
                aday = [x for x in aday if x.get('_seri') == b.get('_seri')]
                if len(aday) > 1 or re.match(r'gnl-\d+-\d+-2$', b['i']):
                    continue
            for x in aday:   # aynı numara ve tarih, listede eki için ikinci satır açılmış aynı genelgedir
                if not b.get('g') or not x.get('g') or x['g'] <= b['g']:
                    out.add((b['i'], 'k', '', x['i'], ''))
    return out
