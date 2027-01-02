"""Mevzuat Bilgi Sistemi sayfasını (HTML) ya da genelge PDF'inin düz metnini maddelere ayırır.

`mevzuat-kur.py` kullanır. Metin değiştirilmez; yalnız sayfa düzeni (stil, satır kırılması) atılır.
"""
import re
from html.parser import HTMLParser

ATLA = {'style', 'script', 'title', 'head'}
BLOK = {'p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'tr', 'table', 'br'}
MADDE = re.compile(r'^\s*(?:(?P<on>EK|Ek|GEÇİCİ|Geçici|MÜKERRER|Mükerrer)\s+)?(?:MADDE|Madde)\s+(?P<no>\d+(?:\s?/\s?[A-ZÇĞİÖŞÜ]{1,2})?)'
                   r'\s*(?P<not>(?:\([^()]{3,160}\)\s*)?)[-–—.:]?\s*(?:[-–—]\s*)?(?P<govde>.*)$', re.S)
BOLUM = re.compile(r'^(?:[A-ZÇĞİÖŞÜ]+\s+)?(?:KISIM|KİTAP|BÖLÜM|AYIRIM)\b', re.S)
ON_AD = {'E': 'Ek ', 'G': 'Geçici ', 'M': 'Mükerrer '}


class _Duz(HTMLParser):
    """Paragrafları toplar. Küçük tablo satırı “a | b | c” olur; bütün metni saran düzen tablosu paragraflarına açılır."""

    def __init__(self, tablo=False):
        super().__init__(convert_charrefs=True)
        self.tablo = tablo   # boş hücre “–” yazılır, birleşik hücrenin (rowspan) sonraki satırlarına “″” yazılır: sütunlar kaymaz, ortak miktar ayrı miktar sanılmaz
        self.hucre = []      # açık hücrelerin rowspan değeri
        self.sarkan = {}     # sütun → kalan satır sayısı
        self.atla = 0
        self.cur = []
        self.p = []          # içinde bulunulan çerçevenin paragrafları
        self.yigin = []      # dıştaki çerçeveler: (paragraflar, satır)
        self.satir = []

    def _bitir(self):
        t = re.sub(r'\s+', ' ', ''.join(self.cur)).strip()
        if t:
            self.p.append(t)
        self.cur = []

    def _satir_bitir(self):
        if self.tablo and any(self.satir):
            sira, gelen, n = [], list(self.satir), 0
            while gelen or n in self.sarkan:
                if n in self.sarkan:
                    sira.append('″')
                    self.sarkan[n] -= 1
                    if not self.sarkan[n]:
                        del self.sarkan[n]
                else:
                    metin, satir = gelen.pop(0)
                    sira.append(metin or '–')
                    if satir > 1:
                        self.sarkan[n] = satir - 1
                n += 1
            t = '' if not set(sira) - {'–', '″'} else ' | '.join(sira)
        else:
            t = ' | '.join(x for x in self.satir if x)
        if t:
            self.p.append(t)
        self.satir = []

    def _hucre_ac(self):
        self._bitir()
        self.yigin.append((self.p, self.satir))
        self.p, self.satir = [], []

    def _hucre_kapat(self):
        if not self.yigin:
            return
        self._bitir()
        self._satir_bitir()
        ic = self.p
        self.p, self.satir = self.yigin.pop()
        if len(ic) > 3 and sum(map(len, ic)) > 1200:
            self._satir_bitir()
            self.p.extend(ic)
            if self.hucre:
                self.hucre.pop()
        else:
            self.satir.append((' '.join(ic), self.hucre.pop() if self.hucre else 1) if self.tablo else ' '.join(ic))

    def handle_starttag(self, tag, attrs):
        if tag in ATLA:
            self.atla += 1
        elif tag in ('td', 'th'):
            self._hucre_ac()
            self.hucre.append(int(re.sub(r'\D', '', dict(attrs).get('rowspan') or '') or 1))
        elif tag in BLOK:
            self._bitir()

    def handle_endtag(self, tag):
        if tag in ATLA:
            self.atla = max(0, self.atla - 1)
        elif tag in ('td', 'th'):
            self._hucre_kapat()
        elif tag in ('tr', 'table'):
            self._bitir()
            self._satir_bitir()
        elif tag in BLOK:
            self._bitir()

    def handle_data(self, data):
        if not self.atla:
            self.cur.append(data)

    def bitir(self):
        while self.yigin:
            self._hucre_kapat()
        self._bitir()
        self._satir_bitir()


UST_NOT = re.compile(r'\b(\d{4}(?:\.\d\d){4})([1-9])(?!\d)')   # GTİP'e bitişik üst simge dipnot numarası: 2902.30.00.00.00¹ → 2902.30.00.00.00 (1)


def paragraflar(sayfa, tablo=False):
    a = _Duz(tablo)
    a.feed(re.sub(r'<!--.*?-->|<!\[.*?\]>', '', sayfa, flags=re.S))
    a.close()
    a.bitir()
    # “Yürürlük MADDE 4 – …”: başlık ile madde aynı paragrafta kalmışsa ayrılır (alıntı içindeki maddeye dokunulmaz).
    out = []
    for t in a.p:
        m = re.match(r'^(?!(?:EK|GEÇİCİ|MÜKERRER)?\s*MADDE\s)([^“"”|.;]{3,120}?)\s+((?:(?:EK|GEÇİCİ)\s+)?MADDE\s+\d+(?:/[A-Z])?\s*[-–—].*)$', t, re.S)
        out.extend([m[1], m[2]] if m else [t])
    return [UST_NOT.sub(r'\1 (\2)', t) for t in out]


DEGISIKLIK_NOTU = re.compile(r'^\((?:Mülga|Değişik|Ek|İptal|Yeniden)\b')


def _baslik_mi(t):
    # “… belirlenir.[105]” dipnotlu bir cümledir, sonraki maddenin başlığı değil.
    return not DEGISIKLIK_NOTU.match(t) and len(t) <= 160 and not re.search(r'[.;,:|]$|[a-zçğıöşü]\.(?:\d+|(?:\s*\[\d+\])+)$', t) and not re.match(r'^\(?\d+[).]|^[a-zçğıöşü]\)|^[–-]', t)


# Birleştirilmiş kanun metninin sonundaki ekler: işlenemeyen hükümler, değiştiren mevzuatın yürürlük listesi, dipnotlar
KUYRUK = re.compile(r'^(?=.{0,200}(?:KANUN|KARAR|YÖNETMELİ|TEBLİĞ|TÜZÜ|HÜKM))\W*[^a-zçğıöşü]*(?:İŞLENEMEYEN|EK VE DEĞİŞİKLİK GETİREN|EK VE DEĞİŞİKLİK YAPAN)')
DIPNOT = re.compile(r'^\[1\]\s')


def _hepsi_dipnot(paragraf):
    n = sum(bool(re.match(r'^\[\d+\]', x)) for x in paragraf)
    return n >= 1 and not any(MADDE.match(x) for x in paragraf)


def maddeler(paragraf):
    """[{n: madde no ('' = maddeye girmeyen metin), b: başlık, t: metin}]; sıra kaynaktaki gibidir."""
    out, cur, kuyruk, numarali = [], {'n': '', 'b': '', 'p': []}, False, 0
    for sira, t in enumerate(paragraf):
        ad = numarali > 1 and (KUYRUK.search(t[:260]) and 'İşlenemeyen hükümler ve değişiklik listesi' or DIPNOT.match(t) and _hepsi_dipnot(paragraf[sira:]) and 'Dipnotlar')
        if ad and not (kuyruk and cur['b'] == ad):   # son maddeden sonra gelen ekler son maddenin metni sayılmaz
            out.append(cur)
            cur, kuyruk = {'n': '', 'b': ad, 'p': [t]}, True
            continue
        m = None if kuyruk else MADDE.match(t)
        numarali += bool(m)
        if m and (m['govde'] or m['not'] or len(t) < 40):
            baslik = ''
            # Önceki maddenin kendi satırı (ör. “Madde 42 – (Mülga: …)”) sonrakinin başlığı değildir.
            if len(cur['p']) > cur.get('ilk', 0) and _baslik_mi(cur['p'][-1]) and not BOLUM.match(cur['p'][-1]):
                baslik = cur['p'].pop().rstrip(' :')
                while len(cur['p']) > cur.get('ilk', 0) and re.search(r'\b(?:ve|veya|ile)$', cur['p'][-1]) and _baslik_mi(cur['p'][-1]) and not BOLUM.match(cur['p'][-1]):
                    baslik = cur['p'].pop() + ' ' + baslik   # iki satıra bölünmüş başlık
            out.append(cur)
            no = (ON_AD[m['on'][0].upper()] if m['on'] else '') + re.sub(r'\s', '', m['no'])
            cur = {'n': no, 'b': baslik, 'p': [x for x in ((m['not'].strip() + ' ' + m['govde']).strip(),) if x]}
            cur['ilk'] = len(cur['p'])
        else:
            cur['p'].append(t)
    out.append(cur)
    return [{'n': x['n'], 'b': x['b'], 't': '\n'.join(x['p'])} for x in out if x['p'] or x['n']]


def pdf_paragraflari(metin):
    """pdftotext -layout çıktısı: girintili ya da boş satırdan sonraki satır yeni paragraf sayılır."""
    out, cur, bos = [], [], True
    for s in metin.replace('\f', '\n\n').split('\n'):
        if not s.strip():
            bos = True
            continue
        yeni = bos or re.match(r'^\s{6,}\S', s) or re.match(r'^\s*(?:\(?\d{1,2}[).]|[a-zçğıöşü]\)|[-•–])\s', s) or MADDE.match(s)
        if yeni and cur:
            out.append(' '.join(cur))
            cur = []
        cur.append(re.sub(r'\s+', ' ', s.strip()))
        bos = False
    if cur:
        out.append(' '.join(cur))
    return out


def okunur(metin):
    """PDF'in metin katmanı kullanılabilir mi? Taranmış ya da yazı tipi bozuk belgelerde Türkçe harf oranı düşer."""
    harf = [c for c in metin if c.isalpha()]
    if len(harf) < 250:
        return False
    turkce = sum(c in 'ğşıİĞŞĠġĢ' for c in harf) / len(harf)
    bozuk = len(re.findall(r'[~^{}\\�]|\br;|[a-z][A-Z][a-z]', metin)) / len(harf)
    return turkce > .045 and bozuk < .004


def harf_duzelt(metin):
    """Eski Word belgelerinden kalan yanlış harf kodları: TĠCARET → TİCARET"""
    return metin.translate(str.maketrans('ĠġĢõ', 'İŞşı')).replace('\xad', '').replace('\u200b', '').replace('ﬁ', 'fi').replace('ﬂ', 'fl')
