"""Mevzuat metinlerindeki atıflardan belgeler arası ilişkileri çıkarır.

İlişki türleri: 'd' dayanır (dayanak maddesi, “… dayanılarak”), 'g' değiştirir, 'k' yürürlükten kaldırır, 'a' atıf yapar,
'o' uluslararası anlaşmayı onaylar ya da uygular (Resmî Gazete başlığından; mevzuat-kur.py ekler).
Yalnız metinde açıkça yazılan ve kütüphanede karşılığı bulunan atıf bağlanır; belirsiz olan atlanır, tahmin edilmez.
"""
import re

from mevzuat_sozlesme import bagli

SIRA = r"(?:\s?['’]?(?:inci|ıncı|uncu|üncü|nci|ncı|ncu|ncü|[ıiuü]nc[ıiuü]))?"
TEK = r'(?:(?:geçici|ek|mükerrer)\s+)?\d{1,3}(?:/[A-ZÇ]{1,2}(?![a-z]))?(?:[/-]\d{1,2})?' + SIRA
MADDE = re.compile(r'(' + TEK + r'(?:\s*(?:,|ve|veya|ile|ilâ|ila)\s*' + TEK + r')*)\s*(?:\([^()]{1,12}\)\s*)?(?:madde|md\.)', re.I)
KISA_MADDE = re.compile(r'^\W{0,3}(?:m\.|md\.)\s?(\d{1,3})')
NO = re.compile(r'(?<![\d/])(\d{1,4}(?:/\d{1,5})?)\s+(?:sayılı|Sayılı|SAYILI)\s+')
RG = re.compile(r"(\d{1,2})[./](\d{1,2})[./]((?:19|20)\d\d)\s+(?:tarihli\s+ve|tarih\s+ve|günlü\s+ve|tarihli)\s+(\d{4,5})\s+(?:(?:birinci|ikinci|üçüncü|dördüncü|beşinci|altıncı)?\s*mükerrer\s+)?(?:sayılı|numaralı)\s*(?:\(?\s*(?:\d\.?\s*)?(?:birinci|ikinci|üçüncü)?\s*mükerrer\s*\)?\s*)?Resm[iîı] Gazete", re.I)
DIPNOT = re.compile(r'\[\d+\]|\((?:Değişik|Ek|Mülga|Yeniden düzenleme|Başlığı|Danıştay)[^()]{0,160}\)')
KALDIR = re.compile(r'yürürlükten\s+kaldırıl(?:mıştır|dı\b|dığı)|mülgadır|yürürlükten\s+kaldırmıştır', re.I)
KISMI = re.compile(r'(?:madde|fıkra|bend|bent|bölüm|ibare|cümle|liste|satır|ek-?\s?\d)[a-zçğıöşü]*(?:\s+\S+){0,5}$', re.I)


def kucuk(s):
    return re.sub(r'\s+', ' ', s.replace('İ', 'i').replace('I', 'ı').lower().replace('â', 'a').replace('î', 'i').replace('û', 'u')).strip()


def kucuk_ayni(s):
    """kucuk() gibi, ama uzunluk değişmez; konumlar asıl metinle aynı kalır."""
    k = re.sub(r'\s', ' ', s.replace('İ', 'i').replace('I', 'ı').lower().replace('â', 'a').replace('î', 'i').replace('û', 'u'))
    return k if len(k) == len(s) else ''


# “Gümrük Genel Tebliği (Gümrük İşlemleri) (Seri No: 81)”, “(İthalat: 2026/5)”, “Tebliğ No: 2013/53”
SERI = re.compile(r"Gümrük Genel Tebliği[a-zçğıöşü’']*\s*\([^()]{3,60}\)\s*\((?:Seri|Sıra)\s*No\s*:\s*\d+\)|"
                  r"\((?:İthalat|İhracat|Ürün Güvenliği ve Denetimi)\s*:?\s*(?:No\s*:\s*)?\d{2,4}/\d+\)", re.I)


def teblig_anahtari(ad):
    k = kucuk(ad)
    if re.search(r'değişiklik|kaldırıl', k):
        return None
    m = re.search(r"gümrük genel tebliği[a-zçğıöşü’']*\s*\(([^()]{3,60})\)\s*\((?:seri|sıra)\s*no\s*:\s*(\d+)\)", k)
    if m:
        return ('ggt', m[1].strip(), m[2])
    m = re.search(r'\((ithalat|ihracat|ürün güvenliği ve denetimi)\s*:?\s*(?:no\s*:\s*)?(\d{2,4}/\d+)\)', k)
    return (m[1], m[2]) if m else None


def sozcukler(s):
    return {w[:6] for w in re.findall(r'[a-zçğıöşü]{3,}|\d+', kucuk(s))} - {'hakkın', 'dair', 'ilişki', 'tebliğ', 'yönetm', 'karar', 'sayılı', 'yayıml', 've', 'ile'}


def madde_nolari(liste):
    out = []
    for m in re.finditer(r'(?:(geçici|ek|mükerrer)\s+)?(\d{1,3}(?:/[A-ZÇ]{1,2}(?![a-z]))?)', re.sub(r'(?<=\d)[-/]\d+', '', liste), re.I):
        on = {'g': 'Geçici ', 'e': 'Ek ', 'm': 'Mükerrer '}[kucuk(m[1])[0]] if m[1] else ''
        out.append(on + m[2])
    return out


class Cozucu:
    """Atıf metnini belge kimliğine çevirir. belgeler: [{'i': kimlik, 't': tür, 'n': no, 'a': ad, 'g': RG tarihi (ISO), 's': RG sayısı}]"""

    def __init__(self, belgeler):
        self.no, self.rg, self.genelge, self.teblig, self.ad = {}, {}, {}, {}, []
        for b in belgeler:
            n = str(b.get('n') or '')
            if b['t'] in ('kanun', 'khk'):
                self.no.setdefault((b['t'], n), b['i'])
            elif b['t'] == 'karar':
                self.no.setdefault(('karar', n), b['i'])
            elif b['t'] == 'genelge':
                self.genelge.setdefault((n, b.get('_seri', '')), []).append(b['i'])
            elif b['t'] == 'teblig' and (a := teblig_anahtari(b['a'])):
                self.teblig.setdefault(a, []).append(b['i'])
            if b.get('g') and b.get('s'):
                self.rg.setdefault((b['g'], str(b['s'])), []).append((b['i'], sozcukler(b['a'])))
        self.tur = {b['i']: b['t'] for b in belgeler}
        self.seri = {b['i']: b.get('_seri', '') for b in belgeler}
        # Numarasız da anılan temel metinler
        for ad, k in (('gümrük kanunu', ('kanun', '4458')), ('kaçakçılıkla mücadele kanunu', ('kanun', '5607')),
                      ('özel tüketim vergisi kanunu', ('kanun', '4760')), ('katma değer vergisi kanunu', ('kanun', '3065')),
                      ('kabahatler kanunu', ('kanun', '5326')), ('serbest bölgeler kanunu', ('kanun', '3218'))):
            if k in self.no:
                self.ad.append((ad, self.no[k]))
        for b in belgeler:
            if b['t'] == 'yonetmelik' and kucuk(b['a']) in ('gümrük yönetmeliği', 'ihracat yönetmeliği', 'gümrük işlemlerinin kolaylaştırılması yönetmeliği'):
                self.ad.append((kucuk(b['a']), b['i']))

    def bul(self, t, kisalt=None, seri=''):
        """[(başlangıç, bitiş, kimlik)] ; bitiş, belge adının sonudur."""
        out = []
        for m in RG.finditer(t):
            aday = self.rg.get((f'{m[3]}-{int(m[2]):02d}-{int(m[1]):02d}', m[4]))
            if not aday:
                continue
            ad = t[m.end():m.end() + 330]
            s = sozcukler(ad)
            puan = sorted(((len(k & s) / max(1, len(k)), i) for i, k in aday), reverse=True)
            if len(puan) > 1 and puan[0][0] == puan[1][0] and (n := RG.search(ad)):   # “… (2026/1) ile … (2026/9)”: eşitlikte yalnız kendi adına bakılır
                s = sozcukler(ad[:n.start()])
                puan = sorted(((len(k & s) / max(1, len(k)), i) for i, k in aday), reverse=True)
            if puan[0][0] >= .6 and (len(puan) == 1 or puan[0][0] > puan[1][0]):
                b = re.search(r"(?:Yönetmeli[kğ]|Tebli[ğg]|Karar|Sözleşme|Anlaşma|Protokol|Konvansiyon)[a-zçğıöşü’']*(?:\s*\((?:Seri|Tebliğ|İhracat|İthalat)[^()]*\))?", ad)
                out.append((m.start(), m.end() + (b.end() if b else 0), puan[0][1]))
        dolu = [(a, b) for a, b, _ in out]
        for m in SERI.finditer(t):
            aday = self.teblig.get(teblig_anahtari(m[0]), [])
            if len(aday) == 1 and not any(a <= m.start() < b for a, b in dolu):
                out.append((m.start(), m.end(), aday[0]))
        dolu = [(a, b) for a, b, _ in out]
        for m in NO.finditer(t):
            if any(a <= m.start() < b for a, b in dolu):
                continue
            ad = t[m.end():m.end() + 260]
            if re.match(r'Resm[iî] Gazete', ad, re.I):
                continue
            b = re.search(r"(Kanun Hükmünde Kararname|KHK|Kanun|Kararname|Karar|Genelge|Tebliğ|Yönetmeli)[a-zçğıöşü’']*(?:\s*Hakkında(?:ki)?\s+(?:Kanun|Karar)[a-zçğıöşü’']*)?", ad)
            if not b or re.search(r'[;:]', ad[:b.start()]):
                continue
            tur, no = b[1], m[1]
            if tur in ('Kanun Hükmünde Kararname', 'KHK'):
                k = self.no.get(('khk', no))
            elif tur == 'Kanun':
                k = self.no.get(('kanun', no))
            elif tur == 'Karar':
                k = self.no.get(('karar', no))
            elif tur == 'Genelge':
                y, _, s = no.partition('/')
                yakin = t[max(0, m.start() - 110):m.start()]
                sr = 'r' if re.search(r'RYKGM|Risk Yönetimi ve Kontrol', yakin) else seri
                g = self.genelge.get((f'{y}/{int(s)}' if s else no, sr), [])
                # Resmî Gazete'de yayımlanan Başbakanlık genelgeleri ayrı numara dizisidir.
                k = g[0] if len(g) == 1 and not re.search(r'Resm[iî] Gazete|Başbakanlık|Cumhurbaşkanlığı', yakin + ad[:b.end()]) else None
            else:
                k = None
            if k:
                # “Kanunun Bazı … Hakkında Kanun” gibi uzun adlarda ilk “Kanun” değil, no'nun ait olduğu belge esas alınır.
                out.append((m.start(), m.end() + b.end(), k))
        dolu = [(a, b) for a, b, _ in out]
        k = kucuk_ayni(t)
        if len(k) == len(t):   # küçük harfe çevirme uzunluğu değiştirdiyse konumlar kayar; o parça atlanır
            for ad, i in self.ad:
                for m in re.finditer(r"(?<![a-zçğıöşü])" + ad + r"[a-zçğıöşü’']*", k):
                    if not any(a <= m.start() < b for a, b in dolu):
                        out.append((m.start(), m.end(), i))
            dolu = [(a, b) for a, b, _ in out]
            for ad, i in (kisalt or {}).items():   # belgenin kendi tanımı: “Kanun: 4458 sayılı Gümrük Kanunu”
                for m in re.finditer(r"(?<![\wçğıöşü’'] )(?<![\wçğıöşü])" + ad + r"(?:[uıiü]n)?['’]?(?:[nuıiü]{0,3}n)?(?=\s+(?:geçici |ek )?\d)", t):
                    if not any(a <= m.start() < b for a, b in dolu):
                        out.append((m.start(), m.end(), i))
            dolu = [(a, b) for a, b, _ in out]
            for a, b, i in bagli(k):
                if i in self.tur and not any(x <= a < y for x, y in dolu):
                    out.append((a, b, i))
                    dolu.append((a, b))
        return sorted(out)

    def tanimlar(self, maddeler, dayanak):
        """Belgenin kısa adları: “Kanun: … 4458 sayılı Gümrük Kanununu”. Tanım yoksa tek dayanak kanun esas alınır."""
        out = {}
        for x in maddeler[:12]:
            for m in re.finditer(r'(?:^|\n|\)\s)\s*(?:[a-zçğıöşü]{1,2}\)\s*)?(Kanun|Yönetmelik|Karar)\s*:\s*([^;\n]{5,300})', x['t']):
                b = self.bul(m[2])
                if len({i for *_, i in b}) == 1:
                    out.setdefault(m[1], b[0][2])
        kanun = {h for h in dayanak if self.tur.get(h) == 'kanun'}
        if 'Kanun' not in out and len(kanun) == 1:
            out['Kanun'] = next(iter(kanun))
        return {('Yönetmeliğ' if k == 'Yönetmelik' else k): v for k, v in out.items()}


def _cumle(t, a, b):
    s = max(t.rfind(x, 0, a) for x in ('\n', '; ')) + 1
    e = min([x for x in (t.find('\n', b), t.find('. ', b)) if x >= 0] or [len(t)])
    return t[s:e + 1], a - s, b - s


def iliskiler(belge, maddeler, coz):
    """{(tür, kaynak madde, hedef kimlik, hedef madde)} kümesi."""
    out = set()
    degistiren = re.search(r'değişiklik|ek madde|eklenmesi|ek karar|değiştirilme', kucuk(belge['a']))
    kaldiran = re.search(r'yürürlükten kaldırıl', kucuk(belge['a']))
    dayanaklar = set()

    def tara(kisalt, yalniz_dayanak):
        for sira, x in enumerate(maddeler):
            t = DIPNOT.sub(lambda m: ' ' * len(m[0]), x['t'])
            dayanak_mad = bool(re.match(r'(?:hukuki |yasal )?dayanak', kucuk(x['b'])))
            for a, b, h in coz.bul(t, kisalt, coz.seri.get(belge['i'], '')):
                if h == belge['i']:
                    continue
                c, ca, cb = _cumle(t, a, b)
                kal = KALDIR.search(c, cb)
                dy = dayanak_mad or (sira <= 3 and re.search(r'dayanılarak|istinaden|uyarınca hazırlan|gereğince hazırlan|dayanarak', c[cb:]))
                if dy:
                    tur = 'd'
                    dayanaklar.add(h)
                elif yalniz_dayanak:
                    continue
                elif kal and kal.start() - cb <= 45 and coz.tur.get(h) == belge['t'] and not KISMI.search(c[cb:kal.start()]) \
                        and not re.search(r'madde|Kanun|Karar|Yönetmeli|Tebli|Genelge', c[cb:kal.start()]):
                    tur = 'k'
                elif kal and re.match(r'yürürlükten kaldırılan (?:tebliğ|yönetmelik|genelge)', kucuk(x['b'])) and coz.tur.get(h) == belge['t'] \
                        and not KISMI.search(c[cb:kal.start()]):   # “A Tebliği ile B Tebliği yürürlükten kaldırılmıştır”: ikisi de
                    tur = 'k'
                elif kaldiran and sira <= 1 and coz.tur.get(h) == belge['t']:
                    tur = 'k'
                elif degistiren and sira <= 1 and coz.tur.get(h) == belge['t'] and belge['t'] != 'kanun':
                    tur = 'g'
                else:
                    tur = 'a'
                # Belge adından hemen sonra gelen maddeler; araya başka atıf girerse durur.
                son = t[b:b + 150]
                diger = [y for y in (NO.search(son), RG.search(son)) if y]
                if diger:
                    son = son[:min(y.start() for y in diger)]
                m = MADDE.search(son)
                nolar = madde_nolari(m[1]) if m and m.start() < 45 and '.' not in son[:m.start()] else []
                if not nolar and (q := KISA_MADDE.match(son)):
                    nolar = [q[1]]
                for n in nolar or ['']:
                    out.add((tur, x['n'], h, n))

    tara(None, True)
    tara(coz.tanimlar(maddeler, dayanaklar), False)
    return out


def _ad_anahtari(k):
    k = re.sub(r"\((?:karar sayısı|tebliğ no|seri no|sıra no|ithalat|ihracat)[^()]*\)|^\d[\d/]* sayılı |[“”\"’']", '', k).strip()
    m = re.match(r'(.*?(?:hakkında|ilişkin|dair|rejimi|uygulanması)?\s*(?:karar|tebliğ|yönetmeli[kğ]))[a-zçğıöşü]*$', k)
    return re.sub(r'yönetmeliğ$', 'yönetmelik', re.sub(r'\s+', ' ', m[1])) if m else None


def addan(belgeler, coz):
    """Adında hangi belgeyi değiştirdiği ya da kaldırdığı yazan karar, tebliğ ve yönetmelikler. Aynı adda birden çok belge varsa bağlanmaz."""
    ana, out = {}, set()
    DEG = re.compile(r'(.+?(?:karar|tebliğ|yönetmeli[kğ])[a-zçğıöşü’\']*(?:\s*\([^()]*\))*[a-zçğıöşü’\']*)\s+(?:bazı maddelerinde |eki? [^ ]+ )?(değişiklik|yürürlükten kaldırıl|ek yapıl)')
    for b in belgeler:
        k = kucuk(b['a'])
        if b['t'] in ('karar', 'teblig', 'yonetmelik') and not re.search(r'değişiklik|kaldırıl|ek yapıl', k) and (a := _ad_anahtari(k)):
            ana.setdefault((b['t'], a), []).append(b['i'])
    for b in belgeler:
        if b['t'] not in ('karar', 'teblig', 'yonetmelik'):
            continue
        m = DEG.match(kucuk(b['a']))
        if not m:
            continue
        tur = 'k' if m[2].startswith('yürürlük') else 'g'
        hedef = [i for _, _, i in coz.bul(b['a']) if i != b['i'] and coz.tur[i] == b['t']]
        if not hedef:
            hedef = ana.get((b['t'], _ad_anahtari(re.sub(r"\s*\([^()]*\)|n[dt][ae]$", '', m[1])) or ''), [])
        if len(set(hedef)) == 1 and hedef[0] != b['i']:
            out.add((b['i'], tur, '', hedef[0], ''))
    return out
