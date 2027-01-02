#!/usr/bin/env python3
"""Mevzuat kütüphanesinin ham verisini resmî sitelerden bir önbellek klasörüne indirir. Kaldığı yerden sürer.

  python3 scripts/mevzuat-indir.py <klasör> kunye      mevzuat.gov.tr'nin kendi aramasından künyeler (kunye.json)
  python3 scripts/mevzuat-indir.py <klasör> metin      seçilen belgelerin metni (metin/<tür.tertip.no>.html)
  python3 scripts/mevzuat-indir.py <klasör> genelge    Bakanlığın genelge ve tasarruflu yazı listeleri ile PDF'leri
  python3 scripts/mevzuat-indir.py <klasör> sozlesme   anlaşma metinleri (Bakanlık sayfaları ve Resmî Gazete)
  python3 scripts/mevzuat-indir.py <klasör> rg [bitiş] Resmî Gazete fihristi, bugünden geriye (rg.jsonl)
  python3 scripts/mevzuat-indir.py <klasör> ocr        metin katmanı olmayan ya da bozuk PDF'lere tesseract (tur)

Sonra: python3 scripts/mevzuat-kur.py <klasör>
"""
import datetime as dt
import hashlib
import html
import http.cookiejar
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mevzuat_rg as rg_teblig  # noqa: E402
import mevzuat_secim as secim  # noqa: E402
from mevzuat_metni import okunur  # noqa: E402

UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
MV = 'https://www.mevzuat.gov.tr'
TB = 'https://ticaret.gov.tr/'
RG = 'https://www.resmigazete.gov.tr/'
GENELGE = TB + 'gumruk-islemleri/mevzuat/genelge/'
YAZI = TB + 'gumruk-islemleri/mevzuat/tasarruflu-yazilar/'
GGM_YAZI = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'veri/mevzuat/ggm-yazilar.json')   # listesi olmayan, duyurularda yayımlanan yazılar
SB = TB + 'serbest-bolgeler/serbest-bolgeler-mevzuati/serbest-bolgeler-genel-mudurlugu-genelgeleri'
STA = TB + 'dis-iliskiler/serbest-ticaret-anlasmalari/yururlukte-bulunan-stalar'
ARAMALAR = ('gümrük|ithalat|ihracat|dış ticaret|serbest bölge|kaçakçılık|menşe|kambiyo|parasının kıymeti|dahilde işleme|hariçte '
            'işleme|antrepo|transit|tarife|damping|haksız rekabet|korunma önlem|gözetim|kota|sübvansiyon|telafi edici|ek mali yükümlülük|serbest '
            'ticaret|gümrük birliği|ticaret politikası|ürün güvenliği|teknik mevzuat|piyasa gözetimi|standardizasyon|teknik düzenlemeler|katma değer '
            'vergisi|özel tüketim vergisi|kaynak kullanımı|bandrol|TIR|akaryakıt|petrol piyasası|tütün|alkol|etil alkol|fikri|sınai mülkiyet|fikir ve '
            'sanat|geçici ithal|taşıt|yolcu|posta|hızlı kargo|elektronik ticaret|tasfiye|laboratuvar|bağlayıcı tarife|yetkilendirilmiş yükümlü|sınır '
            'ticareti|mal ticareti|offset|bedelsiz|kullanılmış|yenileştirilmiş|radyoaktif|atık|kimyasal|nesli '
            'tehlike|CITES|ozon|florlu|silah|patlayıcı|uyuşturucu|kültür varlık|bitki karantina|veteriner|gıda|helal|tıbbi cihaz|kıymetli maden|altın|dış '
            'ticaret sermaye|sektörel dış ticaret|aracı ihracatçı|ihracatçı birlik|devlet yardım|uluslararası rekabet|karayolu taşıma|uluslararası '
            'anlaşma|milletlerarası|çifte kullanım|kitle imha|harp|kimyevi|çevre|mahrece iade|ticaret bakanlığı|müşavir|teminat|uzlaşma|antlaşma|askıya '
            'alma|tek pencere|parası kıymet|türk ceza|ceza muhakemesi|türk ticaret kanunu|karayolları trafik|tabiat varlıklarını koruma|suç gelirleri|ispirto|elektronik '
            'imza|radyo|vergi usul|amme alacak|kabahatler|idari yargılama|tebligat|harçlar|damga vergisi|fon|destekleme ve fiyat '
            'istikrar|liman|denizcilik|sivil havacılık|konteyner|gemi|sınır kapı|kara sınır|il özel').split('|')
TURLER = ['Kanun', 'CumhurbaskaniKararnameleri', 'CumhurbaskanligiVeBakanlarKuruluYonetmelik', 'CumhurbaskaniKararlari',
          'CumhurbaskanligiGenelgeleri', 'KHK', 'Tuzuk', 'KurumVeKurulusYonetmeligi', 'Teblig']
SOZLESME = {   # bu metinler Türkçe ve metin katmanı okunur olduğu için alınır; diğer anlaşmalarda resmî bağlantı verilir
    'soz-tir': 'https://ticaret.gov.tr/data/5ef4593b13b8767a5802179f/1975 tarihli TIR Sözleşmesi-13.03.docx',
    'soz-ortak-transit': 'https://ticaret.gov.tr/data/5c35da9f13b8761de09541e3/5c5315fa06e7bd428e00a53847f4aeb3.pdf',
    'soz-tek-idari-belge': 'https://ticaret.gov.tr/data/5c35da9f13b8761de09541e3/ea440c9991e73e91ae77366c7bea5655.pdf',
    'soz-gats': 'https://ticaret.gov.tr/data/601bd5f013b87614d06b2121/2.1.1.5 GATS (Türkçe Metin).doc',
    'soz-okk-1-95': 'https://ticaret.gov.tr/data/5b87240b13b8761450e18eea/1_95 OKKtr.pdf',
    'soz-okk-2-97': 'https://ticaret.gov.tr/data/5b87240b13b8761450e18eea/2-97 Sayılı Ortaklık Konseyi Kararı.docx',
    'soz-cmr': 'https://www.resmigazete.gov.tr/arsiv/22161.pdf',
    'soz-akct': 'https://ticaret.gov.tr/data/5b8724ca13b8761450e18efa/Türkiye-AKÇT Serbest Ticaret Anlaşması.pdf',
    'sta-bosna-hersek': 'https://ticaret.gov.tr/data/5bfbf5fa13b8762fa4955c76/Serbest Ticaret Anlaşması - Türkçe.pdf',
    'sta-faroe': 'https://ticaret.gov.tr/data/5bfbfb0d13b8762fa4955cbb/TR-FO FTA Text_TR_TR version.doc',
}


KAPALI = 'risk.ticaret.gov.tr'   # sunuculara kapalı; bu genelgeler yalnız bağlantıyla verilir
HATALAR = []   # açılamayan adresler; mevzuat-guncelle.py eksik indirmeyle veri kurmasın diye bakar


def adres(u):
    p = urllib.parse.urlsplit(urllib.parse.urljoin(TB, html.unescape(u).strip()))
    return urllib.parse.urlunsplit(('https', p.netloc, urllib.parse.quote(urllib.parse.unquote(p.path), safe="/()',;:@&=+$!*~-._"), '', ''))


def getir(u, deneme=3):
    for i in range(deneme):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA}), timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            hata = e
            if e.code == 404:
                break
            time.sleep(1 + i)
        except Exception as e:
            hata = e
            time.sleep(1 + i)
    print('HATA', u, hata, flush=True)
    HATALAR.append((u, getattr(hata, 'code', None)))
    return None


def dosya_adi(u):
    return hashlib.md5(adres(u).encode()).hexdigest() + '.pdf'


def satirlar(sayfa):
    """Bakanlığın liste tablosu: [([hücreler], [(adres, metin)])]"""
    duz = lambda x: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', x)).replace('\xa0', ' ')).strip()
    out = []
    for tr in re.findall(r'<tr\b.*?</tr>', sayfa, re.S):
        out.append(([duz(x) for x in re.findall(r'<t[dh]\b.*?</t[dh]>', tr, re.S)],
                    [(adres(a), duz(b)) for a, b in re.findall(r'<a\b[^>]*href="([^"]*)"[^>]*>(.*?)</a>', tr, re.S)]))
    return out


# --- mevzuat.gov.tr künyeleri ---

def kunye(k):
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    op.addheaders = [('User-Agent', UA)]
    jeton = re.search(r'name="antiforgerytoken" type="hidden" value="([^"]+)"', op.open(MV, timeout=40).read().decode())[1]

    def sorgu(ifade, tur, bas):
        kolon = {'data': None, 'name': '', 'searchable': True, 'orderable': False, 'search': {'value': '', 'regex': False}}
        govde = {'draw': 1, 'columns': [kolon] * 3, 'order': [], 'start': bas, 'length': 100, 'search': {'value': '', 'regex': False},
                 'parameters': {'MevzuatTur': tur, 'YonetmelikMevzuatTur': 'OsmanliKanunu', 'AranacakIfade': ifade, 'AranacakYer': '2',
                                'MevzuatNo': '', 'BaslangicTarihi': '', 'BitisTarihi': '', 'antiforgerytoken': jeton}}
        r = urllib.request.Request(MV + '/Anasayfa/MevzuatDatatable', data=json.dumps(govde).encode(),
                                   headers={'Content-Type': 'application/json; charset=utf-8', 'X-Requested-With': 'XMLHttpRequest', 'Referer': MV + '/'})
        return json.loads(op.open(r, timeout=40).read())

    def hepsi(a):
        out, bas = [], 0
        while True:
            for i in range(4):
                try:
                    d = sorgu(*a, bas)
                    break
                except Exception:
                    d = None
                    time.sleep(1.5)
            if not d or 'data' not in d:
                print('HATA', a, flush=True)
                HATALAR.append(('künye araması: ' + a[0] + ' / ' + a[1], None))
                break
            out += d['data']
            bas += 100
            if bas >= min(d['recordsTotal'], 1500) or not d['data']:
                break
        return out

    kayit = {}
    with ThreadPoolExecutor(5) as ex:
        for liste in ex.map(hepsi, [(a, t) for a in ARAMALAR for t in TURLER]):
            for x in liste:
                i = f"{x['mevzuatTur']}.{x['mevzuatTertip']}.{x['mevzuatNo']}"
                ek = {}
                if x['mevzuatTur'] == 22:   # Cumhurbaşkanlığı genelgelerinin numarası her yıl baştan başlar; metni yalnız PDF'tir
                    i, ek = f"cbg-{x['resmiGazeteTarihi'][-4:]}-{x['mevzuatNo']}", {'u': x['url']}
                kayit[i] = {**ek,
                    'ad': re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', x['mevAdi']))).strip(), 't': x['mevzuatTur'], 'no': x['mevzuatNo'],
                    'rg': x['resmiGazeteTarihi'], 'sayi': x['resmiGazeteSayisi'], 'muk': x['mukerrer'], 'kabul': x['kabulTarih']}
    with open(k + '/kunye.json', 'w') as f:
        json.dump(kayit, f, ensure_ascii=False)
    print('künye', len(kayit))


def metin(k, yalniz=None):
    """yalniz: verilirse seçilenlerden yalnız bu kimlikler indirilir."""
    d = json.load(open(k + '/kunye.json'))
    os.makedirs(k + '/metin', exist_ok=True)

    def g(i):
        yol = f'{k}/metin/{i}.html'
        if 'u' in d[i]:
            yol = f"{k}/pdf/{dosya_adi(d[i]['u'])}"
            if not os.path.exists(yol) and (b := getir(adres(d[i]['u']))) and b[:4] == b'%PDF':
                os.makedirs(k + '/pdf', exist_ok=True)
                open(yol, 'wb').write(b)
            return
        if not os.path.exists(yol):
            t, ter, no = i.split('.')
            b = getir(f'{MV}/anasayfa/MevzuatFihristDetayIframe?MevzuatNo={no}&MevzuatTur={t}&MevzuatTertip={ter}')
            if b:
                open(yol, 'wb').write(b)
    with ThreadPoolExecutor(5) as ex:
        list(ex.map(g, [i for i in secim.secim(d) if yalniz is None or i in yalniz]))
    print('metin', len(os.listdir(k + '/metin')))


# --- Bakanlık listeleri ---

def genelge(k, atla=()):
    """atla: metni zaten sitede olan PDF adresleri."""
    os.makedirs(k + '/sayfa', exist_ok=True)
    os.makedirs(k + '/pdf', exist_ok=True)
    yil = dt.date.today().year
    sayfa = {**{f'genelge-{y}': GENELGE + str(y) for y in range(2000, yil + 1)}, **{f'yazi-{y}': YAZI + str(y) for y in range(2025, yil + 1)}, 'serbest-bolge': SB,
             'sta-1': STA, 'sta-2': STA + '?s=2'}
    pdf = set()
    for ad, u in sayfa.items():
        b = getir(u)
        if not b or 'Sayfa Bulunamadı' in b.decode('utf-8', 'replace'):
            continue
        open(f'{k}/sayfa/{ad}.html', 'wb').write(b)
        pdf |= {a for a in re.findall(r'href="([^"]+\.pdf)', b.decode('utf-8', 'replace'), re.I) if '/data/' in a}

    pdf |= {y['pdf'] for y in json.load(open(GGM_YAZI))['yazilar']} | {x['u'] for x in rg_teblig.liste()}

    def g(u):
        yol = f'{k}/pdf/{dosya_adi(u)}'
        if not os.path.exists(yol):
            b = getir(adres(u))
            if b and b[:4] == b'%PDF':
                open(yol, 'wb').write(b)
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(g, sorted(x for x in pdf if adres(x) not in atla and KAPALI not in x)))
    print('pdf', len(os.listdir(k + '/pdf')))


def sozlesme(k):
    os.makedirs(k + '/sozlesme', exist_ok=True)
    for i, u in SOZLESME.items():
        yol = f'{k}/sozlesme/{i}{os.path.splitext(u)[1]}'
        if not os.path.exists(yol) and (b := getir(adres(u))):
            open(yol, 'wb').write(b)
            if not yol.endswith('.pdf'):
                subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', '--outdir', k + '/sozlesme', yol], capture_output=True)


# --- Resmî Gazete fihristi ---

class _Yonlenme(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):   # olmayan mükerrer, ana sayfaya yönlendirilir
        return None


def _fihrist(s):
    s = s[max(0, s.find('html-title') - 200):]
    out, bolum = [], ''
    for m in re.finditer(r'<div class="html-subtitle">(.*?)</div>|<a[^>]*href="([^"]+)"[^>]*>(.*?)</a>|class="[^"]*html-subtitle[^"]*"[^>]*>(.*?)<', s, re.S):
        duz = lambda x: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', x))).strip(' –—-')
        if m[1] or m[4]:
            bolum = duz(m[1] or m[4])
        elif m[2] and '/eskiler/' in m[2] and '/ilanlar/' not in m[2]:
            t = duz(m[3])
            if out and out[-1][1] == m[2]:
                out[-1][2] += ' ' + t
            elif t != 'PDF Görüntüle':
                out.append([bolum, m[2], t])
    return out


def rg(k, bitis='2000-06-27'):
    op = urllib.request.build_opener(_Yonlenme)
    yol = k + '/rg.jsonl'

    def bir(t, m):
        u = RG + 'fihrist?tarih=' + t + (f'&mukerrer={m}' if m else '')
        for _ in range(3):
            try:
                with op.open(urllib.request.Request(u, headers={'User-Agent': UA}), timeout=40) as r:
                    s = html.unescape(r.read().decode('utf-8', 'replace'))
                y = re.search(r'Tarihli ve (\d+) Sayılı', s)
                return (y[1] if y else None), _fihrist(s)
            except urllib.error.HTTPError as e:
                if e.code in (301, 302, 404):
                    return None, []
                time.sleep(2)
            except Exception:
                time.sleep(2)
        return None, None

    def gun(t):
        out = []
        for m in range(7):
            sayi, liste = bir(t, m)
            if liste is None:
                out.append([m, 'HATA', []])
                break
            if liste:
                out.append([m, sayi, liste])
            elif m:
                break
        return t, out
    var = {json.loads(s)[0] for s in open(yol)} if os.path.exists(yol) else set()
    d, gunler = dt.date.today(), []
    while d >= dt.date.fromisoformat(bitis):
        if d.isoformat() not in var:
            gunler.append(d.isoformat())
        d -= dt.timedelta(1)
    with ThreadPoolExecutor(7) as ex, open(yol, 'a') as f:
        for r in ex.map(gun, gunler):
            f.write(json.dumps(r, ensure_ascii=False) + '\n')
            f.flush()


def ocr(k):
    os.makedirs(k + '/ocr', exist_ok=True)

    def g(ad):
        yol, cikti = f'{k}/pdf/{ad}', f'{k}/ocr/{ad[:-4]}.txt'
        if os.path.exists(cikti) or okunur(subprocess.run(['pdftotext', '-layout', yol, '-'], capture_output=True, text=True).stdout):
            return
        with tempfile.TemporaryDirectory() as t:
            subprocess.run(['pdftoppm', '-r', '200', '-gray', '-l', '12', yol, t + '/s'], capture_output=True)
            metin = [subprocess.run(['tesseract', f'{t}/{s}', '-', '-l', 'tur', '--psm', '6'], capture_output=True, text=True,
                                    env={**os.environ, 'OMP_THREAD_LIMIT': '1'}).stdout for s in sorted(os.listdir(t))]
        open(cikti, 'w').write('\n'.join(metin))
    with ThreadPoolExecutor(3) as ex:
        list(ex.map(g, sorted(os.listdir(k + '/pdf'))))


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[2] not in ('kunye', 'metin', 'genelge', 'sozlesme', 'rg', 'ocr'):
        sys.exit(__doc__)
    globals()[sys.argv[2]](os.path.abspath(sys.argv[1]), *sys.argv[3:4])
