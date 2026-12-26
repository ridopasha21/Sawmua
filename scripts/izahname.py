#!/usr/bin/env python3
"""Tarife izahnamesi: Resmî Gazete'deki taranmış metnin yazıya çevrilmiş halini siteye hazırlar.

Kaynak metin  kaynak/izahname/NN.txt        elle denetlenir; sitedeki dosya hep bundan üretilir
Site verisi   data/tarife/izahname/NN.json
Genel Yorum Kuralları ve bölüm genel açıklamaları: kaynak/izahname/genel/ → data/tarife/izahname-genel/

  python3 scripts/izahname.py kur                        bütün fasılların JSON'unu yeniden üretir
  python3 scripts/izahname.py oku <izahname.pdf> <ilk> <son> <klasör>
                                                         PDF sayfalarını tesseract ile okur (tur dil verisi gerekir)
  python3 scripts/izahname.py karsilastir NN <klasör>    kaynak metni okumayla kelime kelime karşılaştırır, farkları yazar

Kaynak metnin yazımı: "@1413" Resmî Gazete sayfası, "# genel" fasıl genel açıklamaları, "# 6401" pozisyon,
"## " ara başlık, satır başındaki her ">" bir girinti, "**…**" asıl metindeki koyu yazı.
Asıl metindeki yazım yanlışları düzeltilmez. Fasıl notları ve alt pozisyon listesi alınmaz; bunlar güncel cetvelden gelir.
"""
import difflib, json, pathlib, re, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parent.parent
KAYNAK, HEDEF = KOK / 'kaynak/izahname', KOK / 'data/tarife/izahname'
GENEL_HEDEF = KOK / 'data/tarife/izahname-genel'


def coz(metin):
    bolumler, sayfa, liste = {}, None, None
    for satir in filter(str.strip, metin.splitlines()):
        if satir.startswith('@'):
            sayfa = int(satir[1:])
        elif satir.startswith('# '):
            liste = bolumler.setdefault(satir[2:].strip(), [])
        else:
            if liste is None or sayfa is None:
                raise SystemExit('Bölüm ya da sayfa yazılmadan metin başlamış: ' + satir[:60])
            if satir.count('**') % 2:
                raise SystemExit('Kapanmamış koyu yazı: ' + satir[:60])
            baslik = satir.startswith('## ')
            govde = satir[3:] if baslik else satir.lstrip('>')
            liste.append([sayfa, 'b' if baslik else len(satir) - len(govde), govde.strip()])
    return bolumler


def kur():
    HEDEF.mkdir(parents=True, exist_ok=True)
    for f in sorted(KAYNAK.glob('[0-9][0-9].txt')):
        b = coz(f.read_text(encoding='utf-8'))
        veri = {'fasil': f.stem, 'genel': b.pop('genel', []), 'pozisyonlar': b}
        (HEDEF / (f.stem + '.json')).write_text(json.dumps(veri, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
        print(f.stem, len(veri['genel']), {k: len(v) for k, v in b.items()})
    # Genel Yorum Kuralları (gyk) ve bölümlerin genel açıklamaları (bölüm numarasıyla: 06, 07, 11…)
    GENEL_HEDEF.mkdir(parents=True, exist_ok=True)
    for f in sorted((KAYNAK / 'genel').glob('*.txt')):
        satirlar = coz(f.read_text(encoding='utf-8'))['genel']
        (GENEL_HEDEF / (f.stem + '.json')).write_text(json.dumps(satirlar, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
        print('genel', f.stem, len(satirlar))


def oku(pdf, ilk, son, klasor):
    k = pathlib.Path(klasor)
    k.mkdir(parents=True, exist_ok=True)
    for p in range(int(ilk), int(son) + 1):
        ad = str(k / f'{p:04d}')
        # Üstteki 300 noktalık şerit gazetenin sayfa başlığıdır; tarama 400 dpi.
        subprocess.run(['pdftoppm', '-gray', '-singlefile', '-r', '400', '-y', '300', '-f', str(p), '-l', str(p), pdf, ad], check=True)
        subprocess.run(['tesseract', ad + '.pgm', ad, '--dpi', '400', '-l', 'tur', '--psm', '4'], check=True, stderr=subprocess.DEVNULL)


def karsilastir(fasil, klasor):
    def kelime(s):
        s = s.replace('**', '').replace('“', '"').replace('”', '"').replace('’', "'")
        return re.sub(r'-\n', '-', s).split()
    b = coz((KAYNAK / (fasil + '.txt')).read_text(encoding='utf-8'))
    biz = kelime('\n'.join(p[2] for l in b.values() for p in l))
    okuma = kelime('\n'.join(f.read_text(encoding='utf-8') for f in sorted(pathlib.Path(klasor).glob('*.txt'))))
    s = difflib.SequenceMatcher(None, biz, okuma, autojunk=False)
    print(len(biz), 'kelimenin', sum(x.size for x in s.get_matching_blocks()), 'tanesi aynı. Farklar:')
    for tur, a, c, d, e in s.get_opcodes():
        if tur != 'equal':
            print('  biz:', ' '.join(biz[max(0, a - 1):c + 1]), '| okuma:', ' '.join(okuma[d:e])[:300])


if __name__ == '__main__':
    isler = {'kur': (kur, 0), 'oku': (oku, 4), 'karsilastir': (karsilastir, 2)}
    ad, *arg = sys.argv[1:] or ['']
    if ad not in isler or len(arg) != isler[ad][1]:
        raise SystemExit(__doc__)
    isler[ad][0](*arg)
