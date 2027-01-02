#!/usr/bin/env python3
"""mevzuat-indir.py'nin önbelleğinden Mevzuat sayfasının verisini kurar.

  python3 scripts/mevzuat-kur.py <önbellek klasörü> [kontrol günü YYYY-AA-GG] [--ekle]
  --ekle: yalnız önbellekteki künye ve metinleri ekler; öbür belgelere ve kontrol gününe dokunmaz.

Çıktı (data/mevzuat/):
  dizin.json            bütün belgelerin künyesi, konular, türler, kontrol günü
  iliski.json           belgeler arası ilişkiler: [kaynak sırası, tür, kaynak madde, hedef sırası, hedef madde]
  metin/<kimlik>.json   belgenin maddeleri [{n, b, t}]
  ara/<ön ek>.json      metin arama dizini: {sözcük kökü: [belge sıraları arasındaki farklar]}
  (Önceki veriden: önbellekte metni olmayan belgenin metni ve bağları korunur; resmî siteden çıkan belge silinmez, “z” alır;
  belgelerin sırası değişmez, yeni belge sona eklenir. Böylece günlük güncellemede yalnız değişen dosyalar değişir.)
  sozlesme-rg.json      Resmî Gazete'de anlaşma ve sözleşme başlıkları (yeniden taramaya gerek kalmasın diye saklanır)
"""
import collections
import datetime as dt
import glob
import html
import importlib.util
import json
import multiprocessing
import os
import re
import shutil
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor

BURASI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BURASI)
import mevzuat_iliski as iliski  # noqa: E402
import mevzuat_is as is_basligi  # noqa: E402
import mevzuat_madde as madde  # noqa: E402
import mevzuat_kaldirma as kaldirma  # noqa: E402
import mevzuat_metni as metni  # noqa: E402
import mevzuat_rejim as rejim  # noqa: E402
import mevzuat_rg as rg_teblig  # noqa: E402
import mevzuat_secim as secim  # noqa: E402
import mevzuat_sozlesme as sozlesme  # noqa: E402
import mevzuat_yururluk as yururluk  # noqa: E402

_s = importlib.util.spec_from_file_location('indir', BURASI + '/mevzuat-indir.py')
indir = importlib.util.module_from_spec(_s)
_s.loader.exec_module(indir)

CIKTI = os.path.join(BURASI, '..', 'data', 'mevzuat')
TUR = {1: 'kanun', 4: 'khk', 19: 'cbk', 20: 'karar', 9: 'teblig', 7: 'yonetmelik', 21: 'yonetmelik', 3: 'yonetmelik', 2: 'tuzuk', 22: 'cbgenelge'}
# mevzuat.gov.tr künyesinde “32369” yazıyor; aynı gün yayımlanan Gümrük Yönetmeliği ve atıf yapan metinler 27369 (mükerrer) diyor.
SAYI_DUZELT = {'20.5.200915481': '27369 (Mükerrer)'}
TARIH_DUZELT = {'9.5.47477': '31.12.2026'}   # künyede 31.12.2025 yazıyor; 33477 (3. mükerrer) 31.12.2026 tarihlidir
KISALTMA = {'ab', 'abd', 'tir', 'cmr', 'adr', 'kdv', 'ötv', 'dir', 'hir', 'tse', 'ce', 'bkk', 'kkdf', 'kkk', 'akçt', 'efta', 'kktc', 'gts', 'tps', 'ygm', 'yys',
            'ncts', 'atr', 'eur.1', 'gdo', 'thc', 'pcb', 'pct', 'trt', 'tarex', 'kkd', 'stk', 'imo', 'ii', 'iii', 'iv', 'vi', 'vii', 'viii', 'ix', 'xi', 'xii'}
KUCUK_SOZ = {'ve', 'ile', 'veya', 'ya', 'da', 'de', 'için'}


def iso(d):
    m = re.fullmatch(r'(\d{1,2})\D+(\d{1,2})\D+(\d{4})', (d or '').strip())
    try:
        return dt.date(int(m[3]), int(m[2]), int(m[1])).isoformat() if m else None
    except ValueError:
        return None


def baslik(s):
    """BÜYÜK HARFLİ resmî adı okunur yazıma çevirir; karışık yazılmış ad olduğu gibi kalır."""
    s = re.sub(r'\s+', ' ', s).strip(' .')
    s = re.sub(r'\s*\(KARAR SAYISI\s*:?\s*[\d/]+\)', '', s, flags=re.I)
    harf = [c for c in s if c.isalpha()]
    if not harf or sum(c.isupper() for c in harf) < .8 * len(harf):
        return s

    def soz(m):
        w = m[0]
        k = w.replace('İ', 'i').replace('I', 'ı').lower()
        if re.fullmatch(r'[IVX]+', w) or re.fullmatch(r"[ıiuü]?nc[ıiuü]", k) and re.search(r'\d\s*$', s[:m.start()]):
            return w if w[0] in 'IVX' and len(w) < 5 and not re.search(r'NC', w) else k
        if k in KISALTMA or iliski.kucuk(w) in KISALTMA and len(w) < 5:
            return w
        if k in KUCUK_SOZ and m.start():
            return k
        return ('İ' if k[0] == 'i' else 'I' if k[0] == 'ı' else k[0].upper()) + k[1:]
    return re.sub(r"[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]+", soz, s)


# --- belgeler ---

# Ekleri tebliğ metnine girmeyen, Resmî Gazete'de ayrı PDF olan belgeler (elle).
RG_EKLERI = {'9.5.21333': [['2027 ücret tarifesi (Ek-1 ve Ek-2)', 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261230-10-1.pdf']]}   # [görünen ad, adres]
# İthalat 2027/1–19, kota 2027/1–3 ve Ukrayna kontenjanları: Resmî Gazete'de yayımlanan asıl metin (33477, 3. mükerrer); kimlik → PDF sırası.
RG_EKLERI |= {f'9.5.{i}': [['Resmî Gazete’deki asıl metin (31.12.2026)', f'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M3-{n}.pdf']]
              for i, n in {47474: 9, 47475: 10, 47476: 21, 47477: 11, 47478: 12, 47479: 13, 47480: 22, 47481: 14, 47482: 15, 47483: 16, 47484: 23, 47485: 17, 47486: 24, 47487: 18, 47488: 19, 47489: 25, 47490: 20, 47491: 26, 47492: 27, 47493: 28, 47494: 29, 47495: 30, 47496: 31, 47497: 32}.items()}


def mevzuat_belgeleri(k):
    d = json.load(open(k + '/kunye.json'))
    out = []
    for i, konu in secim.secim(d).items():
        v = d[i]
        n = v['no']
        if v['t'] == 20 and len(n) > 5:   # 200915481 → 2009/15481
            n = f'{n[:4]}/{n[4:]}' if n[:2] == '20' else f'{n[:2]}/{n[2:]}'
        if v['t'] in (7, 21, 3):
            n = ''                        # sitenin iç sıra numarası; yönetmeliğin sayısı değildir
        teblig = v['t'] == 9 or v['t'] == 7 and re.search(r'TEBLİĞ\s*(\([^()]*\))?\s*$', v['ad'].upper().replace('i', 'İ'))   # bazı tebliğler sitede yönetmelik türünde
        if 'u' in v:
            n = f"{v['rg'][-4:]}/{n}"
        if teblig:
            m = re.search(r'(?:SERİ|SIRA|TEBLİĞ|TEBLİĞ SIRA|İTHALAT|İHRACAT|ÜRÜN GÜVENLİĞİ VE DENETİMİ)\s*(?:NO|NUMARASI)?\s*:?\s*([\dA-Z/.-]*\d)', v['ad'].upper().replace('i', 'İ'))
            n = m[1] if m else ''
        # Sitede sayı “31351 (3. Mükerrer)” biçiminde de gelir.
        r = re.match(r'(\d{2,5})\s*(?:\(?\s*(?:(\d)\.?\s*)?m[üu]kerrer)?', SAYI_DUZELT.get(i, v['sayi'] or ''), re.I)
        s = r[1] if r and int(r[1]) else ''
        muk = int(r[2] or 1) if r and re.search('kerrer', r[0], re.I) else 1 if v['muk'] == 'EVET' else 0
        out.append({'i': i, 't': 'teblig' if teblig else TUR[v['t']], 'n': n, 'a': baslik(v['ad']), 'k': konu, 'g': iso(TARIH_DUZELT.get(i, v['rg'])), 's': s, 'm': muk,
                    '_kabul': iso(v['kabul']), **({'u': v['u'], '_pdf': v['u']} if 'u' in v else {}), **({'ek': RG_EKLERI[i]} if i in RG_EKLERI else {})})
    return out


DURUM_NOTU = re.compile(
    r"\s*[-–]?\s*\((?=[^()]*(?:genelge|sayılı|öngörül))(?=[^()]*(?:kald[ıi]r|kalkt|değişi|değişt|eklenmiş|yürürlük|\bile\s*(?:\)|$)))[^()]*(?:\)|$)|"
    r"\s*[-–]\s*MÜLGA\s+Risk[^()]*\)|\s*[-–]?\s*\bMÜLGA\b\s*(?=\(|$|-)|^MÜLGA\s+|\s*[-–]?\s*\(Mülga[^()]*\)|"
    r"\s*[-–]\s*\d{4}/\d+ sayılı Genelge ile yürürlükten.*$", re.I)
# Üst yazısında “HİZMETE ÖZEL” ibaresi bulunan genelge Bakanlığın açık sitesinde yayımda olsa da burada metniyle tutulmaz:
# yalnız künyesi, bağları, rejimi ve Bakanlığın sayfasına bağlantısı bulunur. İbaresi yalnız taranmış görüntüde okunanlar elle yazılır.
HIZMETE_OZEL = re.compile(r'^\W*h[iİ]zmete\s+özel\b', re.I | re.M)
HIZMETE_OZEL_TARAMA = {'gnl-2021-21'}
NO_LISTE = r'((?:\d{4}/\d{1,3})(?:\s*(?:,|ve|ile)\s*(?:\d{4}/\d{1,3}))*)'


def rg_tebligleri(kunye, gun):
    """Resmî Gazete'den alınan tebliğler; mevzuat.gov.tr'ye girmiş olan (aynı seri ve numara) atlanır. kunye: mevzuat.gov.tr belgeleri"""
    var = {iliski.teblig_anahtari(b['a']) for b in kunye}
    return [{'i': rg_teblig.kimlik(x['u']), 't': 'teblig', 'n': re.search(r'(\d{4}/\d+)\)$', x['a'])[1], 'a': x['a'], 'k': secim.konu(x['a']), 'g': x['g'], 's': x['s'], 'm': x['m'],
             'u': x['u'], '_pdf': x['u'], 'ed': gun, 'yk': x.get('yk')} for x in rg_teblig.liste() if iliski.teblig_anahtari(x['a']) not in var]


def genelge_belgeleri(k):
    """Bakanlığın yıllık genelge listeleri. Aynı yıl içinde Risk Yönetimi ve Kontrol Gn. Md. serisi ayrı numara alır ('r')."""
    out, baslik_iliski = {}, []
    for yol in sorted(glob.glob(k + '/sayfa/genelge-*.html')):
        yil = yol[-9:-5]
        seri = ''
        for h, bag in indir.satirlar(open(yol).read()):
            tum = ' '.join(h)
            if re.search(r'risk yönetimi ve kontrol genel|RYKGM \(', tum.replace('İ', 'i').replace('RİSK', 'risk'), re.I) and (len(h) < 3 or not h[1]):
                seri = 'r'
                continue
            if len(h) >= 3:
                ham, no, tarih = h[:3]
                if 'Sayı' in no or not re.search(r'\d', no):
                    continue
            else:   # 2014–2015 Tek Pencere satırları: “2014/8 sayılı Genelge Tek Pencere Sistemi-…”
                m = re.match(r'(\d{4}/\d+) sayılı Genelge\s+(.+)', tum, re.I)
                if not m:
                    continue
                no, ham, tarih = m[1], m[2], ''
            s = seri or ('r' if re.search(r'RYKGM\)', ham) else '')
            n = f'{yil}/{int(re.search(r"(\d+)\D*$", no)[1])}'
            i = f'gnl-{n.replace("/", "-")}{"-r" if s else ""}'
            if i in out:   # aynı numara iki kez yazılmışsa ikisi de korunur
                i += '-2'
                if i in out:
                    continue
            pdf = [a for a, _ in bag if '.pdf' in a.lower()]
            ad = DURUM_NOTU.sub('', ham).strip(' -–.') or ham
            b = {'i': i, 't': 'genelge', 'n': n, 'a': ad, 'k': None, 'g': iso(tarih), 's': '', 'm': 0,
                 'u': pdf[0] if pdf else indir.GENELGE + yil, '_pdf': pdf[0] if pdf else None, '_seri': s}
            if s:
                b['d'] = 'Risk Yönetimi ve Kontrol Genel Müdürlüğü genelgesi'
            if re.search(r'mülga(?! R[YİI])', ham, re.I) or re.search(r'yürürlükten (?:kaldırıl(?:mış|dı)|kalktı)', ham, re.I):
                b['y'] = 1
            if len(pdf) > 1:
                b['e'] = pdf[1:]
            out[i] = b
            for m in re.finditer(NO_LISTE + r"\s*sayılı\s+genelge(?:ler|si)?\s+(?:ile|ıle)\)?\s*([^()]*)", ham, re.I):
                sonra = m[2]
                tur = 'g' if re.search(r'değiş|eklen', sonra, re.I) else 'k' if re.search(r'kald[ıi]r|kalkt', sonra, re.I) or 'MÜLGA' in ham else None
                if not tur:
                    continue
                for x in re.findall(r'\d{4}/\d+', m[1]):
                    baslik_iliski.append((x, 'r' if 'risk yönetimi' in ham.lower()[:m.start()][-90:] or 'RYKGM' in ham[:m.end()][-90:] else s, tur, i, None))
            m = re.match(r'\W*' + NO_LISTE + r'\s*sayılı\s+genelge(.{0,60})', DURUM_NOTU.sub('', ham), re.I) \
                or re.search(r'\(' + NO_LISTE + r'\s*sayılı\s+genelge(de değişiklik[^()]*)\)|[-–]\s*' + NO_LISTE + r'\s*sayılı genelge(de değişiklik)', ham, re.I)
            if m:
                g = [x for x in m.groups() if x]
                tur = 'k' if re.search(r'yürürlükten|kaldırıl', g[1], re.I) else 'g' if re.search(r'değişiklik|tadil', g[1], re.I) else None
                for x in re.findall(r'\d{4}/\d+', g[0]) if tur else ():
                    baslik_iliski.append((None, s, tur, i, x))
    # numara → kimlik
    ara = collections.defaultdict(list)
    for b in out.values():
        ara[(b['n'], b['_seri'])].append(b['i'])

    def bul(no, seri):
        y, n = no.split('/')
        for sr in (seri, '' if seri else 'r'):
            a = ara.get((f'{y}/{int(n)}', sr), [])
            if len(a) == 1:
                return a[0]
    il = set()
    for kay, seri, tur, i, hed in baslik_iliski:
        a, b = (bul(kay, seri), i) if kay else (i, bul(hed, seri))
        if a and b and a != b:
            il.add((a, tur, '', b, ''))
    return list(out.values()), il


def diger_belgeler(k):
    out = []
    for yol in sorted(glob.glob(k + '/sayfa/yazi-*.html')):
        for h, bag in indir.satirlar(open(yol).read()):
            pdf = [a for a, _ in bag if '.pdf' in a.lower()]
            if len(h) >= 3 and pdf:
                out.append({'i': 'yazi-' + re.sub(r'\D', '', h[2]), 't': 'yazi', 'n': h[2], 'a': h[0], 'k': None, 'g': iso(h[1]), 's': '', 'm': 0, 'u': pdf[0], '_pdf': pdf[0]})
    var = {b['i'] for b in out}
    for y in json.load(open(indir.GGM_YAZI))['yazilar']:
        n, u = y['sayi'].split('-')[-1], indir.adres(y['pdf'])
        if 'yazi-' + n not in var:   # Bakanlığın kendi listesine girerse oradaki künye kullanılır
            out.append({'i': 'yazi-' + n, 't': 'yazi', 'n': n, 'a': y['konu'], 'k': y.get('bolum'), 'g': y['tarih'], 's': '', 'm': 0, 'u': u, '_pdf': u})
    s = open(k + '/sayfa/serbest-bolge.html').read()
    for a, t in re.findall(r'<a\b[^>]*href="([^"]*/data/[^"]*\.pdf)"[^>]*>(.*?)</a>', s, re.S | re.I):
        ad = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', t))).strip()
        m = re.search(r'\(?(\d{4})\s?[-/.]\s?(\d+)\s+[Ss]ayılı\s+[Gg]enelge(?:ler)?\)?', ad)
        if m:
            u = indir.adres(a)
            out.append({'i': f'sbg-{m[1]}-{m[2]}', 't': 'genelge', 'n': f'{m[1]}/{m[2]}', 'a': (ad[:m.start()] + ad[m.end():]).strip(' ()') + ' (Serbest Bölgeler)',
                        'k': 'Serbest bölgeler', 'g': None, 's': '', 'm': 0, 'u': u, '_pdf': u, '_seri': 'sb', 'd': 'Serbest Bölgeler Genel Müdürlüğü genelgesi'})
    return out


def rg_sozlesmeleri(k):
    """Resmî Gazete taramasında bulunan anlaşma başlıkları; önceki taramayla birleştirilir."""
    yol = CIKTI + '/sozlesme-rg.json'
    onceki = json.load(open(yol)) if os.path.exists(yol) else {'bas': None, 'son': None, 'kayit': []}
    kay = {x[4]: x for x in onceki['kayit']}
    gun, hata = [], []
    for s in open(k + '/rg.jsonl') if os.path.exists(k + '/rg.jsonl') else ():
        t, L = json.loads(s)
        gun.append(t)
        for muk, sayi, liste in L:
            if sayi == 'HATA':
                hata.append(t)
            for _, u, ad in liste:
                if sozlesme.sozlesme_basligi(iliski.kucuk(ad)):
                    kay[u] = [t, muk, sayi, re.sub(r'\s+', ' ', ad).strip(), u]
    son = max([x for x in gun + [onceki['son']] if x], default=None)
    bas = min([x for x in gun + [onceki['bas']] if x], default=None)
    liste = sorted(kay.values(), key=lambda x: (x[0], x[1], x[4]), reverse=True)
    if hata:
        print('Resmî Gazete okunamayan gün:', len(hata), hata[:5])
    json.dump({'bas': bas, 'son': son, 'kayit': liste}, open(yol, 'w'), ensure_ascii=False, indent=0)
    out, il = [], set()
    for t, muk, sayi, ad, u in liste:
        i = 'rg-' + re.sub(r'\.\w+(?:#.*)?$', '', u.split('/')[-1])
        m = re.match(r'(\d{4}/\d{3,5}|\d{4,5})\s+(.+)', ad)
        no, ad2 = (m[1], m[2]) if m else ('', ad)
        m = re.search(r'\s*\(Karar Sayısı:?\s*([\d/]+)\)', ad2)
        if m:
            no, ad2 = m[1], ad2.replace(m[0], '')
        out.append({'i': i, 't': 'sozlesme', 'n': no, 'a': ad2, 'k': sozlesme.T_ if re.search(r'taşı|transit|\btır\b', iliski.kucuk(ad2)) else sozlesme.M_ if re.search(r'menşe|serbest ticaret|tercihli', iliski.kucuk(ad2)) else sozlesme.D_ if 'ticaret' in iliski.kucuk(ad2) else sozlesme.G_,
                    'g': t, 's': sayi or '', 'm': muk, 'u': u, 'd': 'uygun bulma kanunu' if 'uygun bulundu' in iliski.kucuk(ad2) else 'onay kararı'})
        for *_, h in sozlesme.bagli(iliski.kucuk(ad), True):
            il.add((i, 'o', '', h, ''))
    return out, il, (bas, son)


# --- metin ---

def _oku(is_):
    i, tur, yol, ocr = is_
    if tur == 'html':
        return i, metni.maddeler(metni.paragraflar(open(yol).read(), i in secim.YILLIK_KOTA)), 1
    s = subprocess.run(['pdftotext', '-layout', yol, '-'], capture_output=True, text=True).stdout
    kaynak = 1
    if tur == 'pdf' and not metni.okunur(s):
        if not (ocr and os.path.exists(ocr)):
            return i, None, 0
        s, kaynak = open(ocr).read(), 2
        if len(re.findall(r'[a-zçğıöşü]{3,}', s)) < 25:
            return i, None, 0
    if i.startswith('rgt-'):
        return i, rg_teblig.maddeler(s, next(x for x in rg_teblig.liste() if rg_teblig.kimlik(x['u']) == i).get('tablo')), kaynak
    s = metni.harf_duzelt(s)
    if i == 'soz-cmr':
        s = s[s.index('Karar Sayısı'):s.index('INTERNATIONAL CARRIAGE OF GOODS')]
    p = metni.pdf_paragraflari(s)
    return i, (metni.maddeler(p) if tur == 'soz' else [{'n': '', 'b': '', 't': '\n'.join(p)}]), kaynak


def metinler(k, belge):
    isler = []
    for b in belge:
        h = f"{k}/metin/{b['i']}.html"
        z = f"{k}/sozlesme/{b['i']}.pdf"
        if os.path.exists(h):
            isler.append((b['i'], 'html', h, None))
        elif os.path.exists(z):
            isler.append((b['i'], 'soz', z, None))
        elif b.get('_pdf'):
            ad = indir.dosya_adi(b['_pdf'])
            if os.path.exists(f'{k}/pdf/{ad}'):
                isler.append((b['i'], 'pdf', f'{k}/pdf/{ad}', f'{k}/ocr/{ad[:-4]}.txt'))
    out = {}
    with ProcessPoolExecutor(mp_context=multiprocessing.get_context('fork')) as ex:
        for i, m, kaynak in ex.map(_oku, isler, chunksize=8):
            m = [x for x in m or () if x['t'].strip() or x['b']]
            if sum(len(x['t']) for x in m) > 60:
                out[i] = (m, kaynak)
    return out


# --- önceki veri ---

def onceki_veri():
    if not os.path.exists(CIKTI + '/dizin.json'):
        return {'belgeler': [], 'konular': []}, []
    return json.load(open(CIKTI + '/dizin.json')), json.load(open(CIKTI + '/iliski.json'))


def cikanlar(eski, kimlik, kunye, kontrol):
    """Önceki veride olup artık resmî sitede bulunmayan belgeler. Künyesi duran ama seçimden çıkarılan belge buraya girmez."""
    out = []
    for b in eski['belgeler']:
        if b['i'] in kimlik or b['i'] in kunye or b['t'] == 'sozlesme' or b['i'].startswith('22.'):
            continue
        out.append({'n': '', 'g': None, 's': '', 'm': 0, **{a: v for a, v in b.items() if a not in 'xyrv' and a != 'vt'}, 'k': eski['konular'][b['k']],
                    'z': b.get('z', kontrol), '_kabul': b.get('c'), '_seri': 'sb' if b['i'].startswith('sbg-') else 'r' if b['i'].endswith('-r') else '',
                    **({'y': 1} if b.get('y') else {})})
    return out


def turu_degisenler(eski, belge):
    """Resmî site belgeyi başka türe taşıyınca (ör. yönetmelik → tebliğ) kimliğin başı değişir: eski kimlik → yeni kimlik.
    Tertip ve sıra numarası, ad ve tarih birlikte tutmalı."""
    var = {b['i'] for b in belge}
    anahtar = lambda b: (b['i'].split('.', 1)[1], b['a'], b.get('g'))  # noqa: E731
    mevzuat = lambda b: re.match(r'\d+\.\d+\.\d+$', b['i'])  # noqa: E731
    yeni = {anahtar(b): b['i'] for b in belge if mevzuat(b)}
    out = {b['i']: yeni[anahtar(b)] for b in eski['belgeler'] if mevzuat(b) and b['i'] not in var and anahtar(b) in yeni}
    # Resmî Gazete'den alınmış tebliğ mevzuat.gov.tr'ye girince oradaki kimliği ve metni geçerli olur.
    seri = {a: b['i'] for b in belge if mevzuat(b) and b.get('t') == 'teblig' and (a := iliski.teblig_anahtari(b['a']))}
    return out | {b['i']: seri[a] for b in eski['belgeler'] if b['i'].startswith('rgt-') and (a := iliski.teblig_anahtari(b['a'])) in seri}


def sirala(eski, belge):
    """Eski belgeler yerinde kalır; yeniler boşalan yerlere, sonra sona yazılır."""
    yer = {b['i']: n for n, b in enumerate(eski['belgeler'])}
    out = [None] * len(yer)
    yeni = []
    for b in belge:
        if b['i'] in yer:
            out[yer[b['i']]] = b
        else:
            yeni.append(b)
    for n, x in enumerate(out):
        if x is None and yeni:
            out[n] = yeni.pop(0)
    out += yeni
    for n in range(len(out)):
        while n < len(out) and out[n] is None:
            out[n] = out.pop()
    return [x for x in out if x]


def yururlukteki_stalar(k):
    """Bakanlığın yürürlükteki STA sayfası → anlaşma adları. Sayfa inmediyse None."""
    s = ''.join(open(y).read() for y in glob.glob(k + '/sayfa/sta-*.html'))
    return sorted(set(re.findall(r'yururlukte-bulunan-stalar/([a-z0-9-]+)"', s))) or None


# --- arama dizini (modules/mevzuat-kutuphane.js ile aynı sadeleştirme) ---

FOLD = str.maketrans({'İ': 'i', 'I': 'i', 'ı': 'i', 'Ç': 'c', 'ç': 'c', 'Ğ': 'g', 'ğ': 'g', 'Ö': 'o', 'ö': 'o', 'Ş': 's', 'ş': 's', 'Ü': 'u', 'ü': 'u',
                      'Â': 'a', 'â': 'a', 'Î': 'i', 'î': 'i', 'Û': 'u', 'û': 'u'})
KOK = 7


def kokler(s):
    return {w[:KOK] for w in re.findall(r'[a-z0-9]{3,}', s.translate(FOLD).lower())}


def yaz(yol, veri):
    with open(yol, 'w') as f:
        json.dump(veri, f, ensure_ascii=False, separators=(',', ':'))


def _iliski(a):
    coz, b, m = a
    return b['i'], iliski.iliskiler(b, m, coz)


def oldugu_gibi(eski):
    """Önceki verinin bütün belgeleri, kurulumun iç alanlarıyla."""
    bos = {'n': '', 'g': None, 's': '', 'm': 0}
    return [{**{a: v for a, v in b.items() if a not in ('v', 'vt', 'kl')}, **{a: v for a, v in bos.items() if a not in b}, 'k': eski['konular'][b['k']], '_kabul': b.get('c'),
             '_seri': 'sb' if b['i'].startswith('sbg-') else 'r' if b['i'].endswith('-r') else ''} for b in eski['belgeler']]


def main(k, kontrol, tam=None, ekle=False):
    """tam: bütün metinler bu gün yeniden indirildiyse o gün.
    ekle: yalnız önbellekteki künyeler eklenir ya da yenilenir; öbür belgelere, bağlarına ve kontrol gününe dokunulmaz (Bakanlık sitesi kapalıyken)."""
    os.makedirs(CIKTI, exist_ok=True)
    eski, eski_il = onceki_veri()
    if ekle:
        genelge_il, rg_il, aralik, gun, kontrol = set(), set(), eski['rg'], kontrol, eski['kontrol']
        gelen = mevzuat_belgeleri(k)
        for b in gelen:
            b['ed'] = gun   # belgenin kendi eklenme günü; sonraki eklemeler değiştirmez, tam güncellemede kalkar
        tasinan = turu_degisenler(eski, gelen)
        duran = [b for b in oldugu_gibi(eski) if b['i'] not in {x['i'] for x in gelen} and b['i'] not in tasinan]
        gelen += [b for b in rg_tebligleri(duran + gelen, gun) if b['i'] not in {x['i'] for x in duran}]
        yeniler = {x['i'] for x in gelen}
        belge = duran + gelen
    else:
        gun = kontrol
        genelgeler, genelge_il = genelge_belgeleri(k)
        rg, rg_il, aralik = rg_sozlesmeleri(k)
        mbs, ilk = mevzuat_belgeleri(k), {b['i']: b.get('ed') for b in eski['belgeler']}
        belge = sozlesme.belgeler() + rg + mbs + genelgeler + diger_belgeler(k) + [{**b, 'ed': ilk.get(b['i']) or gun} for b in rg_tebligleri(mbs, gun)]
    tasinan = turu_degisenler(eski, belge)
    for b in eski['belgeler']:
        if b['i'] in tasinan:   # aynı belge: yeni kimliğiyle eski sırasında kalır; metni yeniden okunur
            b['i'] = tasinan[b['i']]
            b.pop('x', None)
    if not ekle:
        belge += cikanlar(eski, {b['i'] for b in belge}, json.load(open(k + '/kunye.json')), kontrol)
    belge = sirala(eski, belge)
    kimlik = {b['i']: b for b in belge}
    assert len(kimlik) == len(belge), [i for i, n in collections.Counter(b['i'] for b in belge).items() if n > 1]
    metin = metinler(k, belge)
    onceki = {b['i']: b for b in eski['belgeler']}
    for b in belge:
        e = onceki.get(b['i'], {})
        if e.get('o') and b['i'] not in metin:
            b.update(o=1, k=b['k'] or eski['konular'][e['k']], r=e.get('r'))
        if b['i'] not in metin and e.get('x') and (not b.get('_pdf') or b['_pdf'] == e.get('u')):
            metin[b['i']] = ([{'n': '', 'b': '', 't': '', **x} for x in json.load(open(f"{CIKTI}/metin/{b['i']}.json"))], e['x'])

    for b in belge:
        if b['t'] in ('genelge', 'yazi') and (b['i'] in HIZMETE_OZEL_TARAMA or HIZMETE_OZEL.search('\n'.join(x['t'] for x in metin.get(b['i'], ([],))[0]).replace('Ö', 'ö'))):
            b['o'] = 1

    # Konusu listeden gelmeyen genelge ve yazılar: ad, olmazsa metnin başı
    for b in belge:
        if not b['k']:
            bas = metin[b['i']][0][0]['t'][:1500] if b['i'] in metin else ''
            b['k'] = secim.konu(b['a']) or secim.konu(bas) or 'Gümrük işlemleri'

    coz = iliski.Cozucu(belge)
    il = {(kay, t, '', h, '') for kay, t, _, h, _ in genelge_il | rg_il}
    with ProcessPoolExecutor(mp_context=multiprocessing.get_context('fork')) as ex:
        for i, r in ex.map(_iliski, [(coz, kimlik[i], m) for i, (m, _) in metin.items() if not ekle or i in yeniler], chunksize=24):
            for t, km, h, hm in r:
                il.add((i, t, km, h, hm))
    # Genelge genelgeyi yalnız listedeki nota ya da metnindeki açık hükme göre kaldırır; kaldırma adlı genelgede geçen öbür numaralar atıftır.
    kalkan = set() if ekle else kaldirma.bagla(belge, {i: '\n'.join(x['t'] for x in m) for i, (m, _) in metin.items()})
    liste = {(a, h) for a, t, _, h, _ in genelge_il if t == 'k'} | {(x[0], x[3]) for x in kalkan}
    il = {(a, 'a' if t == 'k' and kimlik[a]['t'] in ('genelge', 'yazi') and kimlik[h]['t'] == 'genelge' and (a, h) not in liste else t, km, h, hm)
          for a, t, km, h, hm in il} | kalkan
    # Metni bu kez indirilmeyen ve sitede metni tutulmayan mevzuatın bilinen bağları korunur.
    for a, t, km, h, hm in eski_il:
        a, h = eski['belgeler'][a]['i'], eski['belgeler'][h]['i']
        if a in kimlik and a not in metin and (re.match(r'\d', a) or kimlik[a].get('z') or kimlik[a].get('o')):
            il.add((a, t, km, h, hm))
    # Metni alınamayan değişiklik karar ve tebliğleri: adından
    il |= {x for x in iliski.addan(belge, coz) if not ekle or x[0] in yeniler}
    # Değişiklik belgesi kendinden sonra çıkan belgeyi değiştirmiş olamaz: aynı adlı eski belge kastedilmiştir (ör. 3350'den önceki İthalat Rejimi Kararı).
    il = {x for x in il if not (x[1] == 'g' and x[0] in kimlik and x[3] in kimlik and (kimlik[x[0]].get('g') or '9') < (kimlik[x[3]].get('g') or ''))}
    # Aynı iki belge arasında ad ya da listeden gelen güçlü ilişki varsa, maddesiz atıf tekrar yazılmaz.
    guclu = {(a, c) for a, t, _, c, _ in il if t != 'a'}
    maddeli = {(a, t, km, c) for a, t, km, c, hm in il if hm}
    il = {x for x in il if x[3] in kimlik and not (x[1] == 'a' and not x[4] and ((x[0], x[3]) in guclu or (x[0], 'a', x[2], x[3]) in maddeli))}
    if ekle:   # öbür belgelerin bağları olduğu gibi kalır
        ad = [b['i'] for b in eski['belgeler']]
        il = {x for x in il if x[0] in yeniler} | {(ad[a], t, km, ad[h], hm) for a, t, km, h, hm in eski_il if ad[a] not in yeniler}
    gunlu = json.load(open(yururluk.KLASOR + '/mevzuat-kaldiran.json'))   # kaldırma günü elle kayıtlı belgede durum o güne göre verilir
    for a, t, _, c, hm in il:
        if (not ekle or a in yeniler) and t == 'k' and not hm and c not in gunlu and kimlik[c]['t'] in ('genelge', 'teblig', 'yonetmelik'):
            kimlik[c]['y'] = 1

    for ad in ('metin', 'ara'):
        shutil.rmtree(f'{CIKTI}/{ad}', ignore_errors=True)
        os.makedirs(f'{CIKTI}/{ad}')
    sira = {b['i']: n for n, b in enumerate(belge)}
    konular = sorted({b['k'] for b in belge})
    dizin = collections.defaultdict(dict)
    post = collections.defaultdict(list)
    for b in belge:
        n = sira[b['i']]
        govde = ''
        if b['i'] in metin:
            m, x = metin[b['i']]
        if b['i'] in metin and not b.get('o') and (b['t'] not in ('teblig', 'karar') or b['k'] not in secim.YALNIZ_KUNYE or b['i'] in secim.YILLIK_KOTA):   # damping, gözetim, kota: yalnız ilişkisi
            b['x'] = x
            yaz(f"{CIKTI}/metin/{b['i']}.json", [{a: v for a, v in x.items() if v} for x in m])
            govde = ' '.join(x['b'] + ' ' + x['t'] for x in m)
        for w in sorted(kokler(b['a'] + ' ' + b['n'] + ' ' + govde)):
            post[w].append(n)
    for w, L in post.items():
        dizin[w[:2]][w] = [L[0]] + [y - x for x, y in zip(L, L[1:])]
    for p, d in dizin.items():
        yaz(f'{CIKTI}/ara/{p}.json', d)
    kayit = [{a: (konular.index(v) if a == 'k' else v) for a, v in b.items() if a[0] != '_' and v not in ('', None, 0) or a == 'k'} for b in belge]
    for x, b in zip(kayit, belge):
        if b.get('_kabul') and b['t'] in ('kanun', 'khk'):
            x['c'] = b['_kabul']
    # Listelerde görülen ama belge olmayan PDF'ler: günlük güncelleme bunları her gün “yeni” sanmasın.
    bilinen = {indir.dosya_adi(u) for b in belge for u in [b.get('u'), *b.get('e', [])] if u}
    diger_pdf = sorted(({n[:-4] for n in os.listdir(k + '/pdf')} | set(eski.get('digerpdf') or ())) - {n[:-4] for n in bilinen})
    sta = yururlukteki_stalar(k) or eski.get('sta')
    yaz(CIKTI + '/dizin.json', {'kontrol': kontrol, 'tam': tam or eski.get('tam') or kontrol, 'rg': aralik, 'sta': sta, 'digerpdf': diger_pdf, 'konular': konular, 'ara': sorted(dizin), 'belgeler': kayit})
    yaz(CIKTI + '/iliski.json', sorted([sira[a], t, km, sira[h], hm] for a, t, km, h, hm in il))
    rejim.calistir(CIKTI, {b['i']: metin[b['i']][0] for b in belge if b.get('o') and b['i'] in metin})
    is_basligi.calistir(CIKTI)
    yururluk.calistir(CIKTI, gun)
    madde.calistir(CIKTI)
    print('belge', len(belge), collections.Counter(b['t'] for b in belge))
    print('metin', len(metin), 'ocr', sum(x == 2 for _, x in metin.values()), '| ilişki', len(il), collections.Counter(x[1] for x in il))
    print('RG taraması', aralik)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    _ekle = '--ekle' in sys.argv and not sys.argv.remove('--ekle')
    _gun = sys.argv[2] if len(sys.argv) > 2 else dt.date.today().isoformat()
    main(os.path.abspath(sys.argv[1]), _gun, None if _ekle else _gun, _ekle)
