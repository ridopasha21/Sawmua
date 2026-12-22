#!/usr/bin/env python3
"""Resmî Gazete dışında güncellenen resmî listeleri izler (Ticaret Bakanlığı sayfaları).

Kullanım: python3 scripts/kaynak-takip.py [--json] [--izleri-yaz]
- Damping ve korunma: Bakanlığın “yürürlükteki önlemler” Excel'inin adındaki tarih, depodaki liste tarihiyle karşılaştırılır.
- İhtisas gümrükleri, tarım kontenjanları ve diğer izlenen sayfalar: sayfadaki belge bağlantılarının (pdf, xls, xlsx, zip) parmak izi
  `data/gumruk/kaynak-izleri.json`'daki kayıtla karşılaştırılır. Değişiklik bir ipucudur; liste okunmadan veri değiştirilmez.
- Depodaki kontrol tarihleri 45 günden eskiyse ve doğrulama aralığının bitmesine 14 günden az kaldıysa bunu da yazar.
- Ocak ve Temmuz'un ilk on gününde GİB III sayılı liste (Yİ-ÜFE güncellemesi) hatırlatılır.
--izleri-yaz: güncel parmak izlerini dosyaya yazar (veri yenilendikten sonra, PR içinde).
Çıkış kodu: bulgu varsa 1, yoksa 0. Sunucudan yalnız tarayıcı User-Agent'ıyla açılır.
"""
import argparse, datetime as dt, hashlib, html, json, re, sys, urllib.parse, urllib.request
from pathlib import Path

KOK = Path(__file__).resolve().parents[1]
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
IZ_DOSYASI = KOK / 'data/gumruk/kaynak-izleri.json'

# İzlenen sayfalar: ad, adres, etkilenen dosyalar ve betik
SAYFALAR = {
    'ihtisas': ('İhtisas gümrükleri', 'https://ticaret.gov.tr/gumruk-islemleri/gumruk-idareleri/ihtisas-gumrukleri-uygulamasi/ihtisas-gumrukleri', 'data/gumruk/ihtisas.json, scripts/import-ihtisas.py'),
    'kontenjan': ('Tarım ürünlerinde tarife kontenjanları', 'https://ticaret.gov.tr/ithalat/askiya-alma-ve-tarife-kontenjani/tarim-urunlerinde-acilan-tarife-kontenjanlari', 'data/gumruk/kontenjan.json, scripts/import-kontenjan.py'),
    'damping-sayfa': ('Damping ve sübvansiyon sayfası', 'https://ticaret.gov.tr/ithalat/ticaret-politikasi-savunma-araclari/damping-ve-subvansiyon', 'data/gumruk/tpsa.json, scripts/import-tpsa.py'),
    'tasarruflu-2025': ('Tasarruflu yazılar (2025)', 'https://ticaret.gov.tr/gumruk-islemleri/mevzuat/tasarruflu-yazilar/2025', 'data/tasit/yazilar.js, scripts/tasit-yazilar.py'),
    'tasarruflu-2026': ('Tasarruflu yazılar (2026)', 'https://ticaret.gov.tr/gumruk-islemleri/mevzuat/tasarruflu-yazilar/2026', 'data/tasit/yazilar.js, scripts/tasit-yazilar.py'),
    'korunma-sayfa': ('Korunma önlemleri (yürürlükteki)', 'https://ticaret.gov.tr/ithalat/ticaret-politikasi-savunma-araclari/korunma-onlemleri/yururlukteki-onlemler', 'data/gumruk/tpsa.json, scripts/import-tpsa.py'),
}
ESKI_GUN = 45


def al(url):
    istek = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(istek, timeout=40) as r:
        return r.read().decode('utf-8', 'replace')


def belgeler(sayfa):
    """Sayfadaki belge bağlantıları (site genelindeki ortak bağlantılar hariç), sıralı."""
    out = set()
    for href in re.findall(r'href="([^"]+\.(?:pdf|xlsx?|zip|docx?))"', sayfa, re.I):
        h = html.unescape(href)
        ad = urllib.parse.unquote(h)
        if any(x in ad for x in ('İLETİŞİM', 'Ekonomik Görünüm', 'Çerez Politikası', 'KVKK', 'Aydınlatma')):   # sitenin her sayfasındaki ortak belgeler
            continue
        out.add(h)
    return sorted(out)


def tarih_bul(metin):
    m = re.search(r'(\d{2})[._-](\d{2})[._-](\d{4})', metin)
    return f'{m.group(3)}-{m.group(2)}-{m.group(1)}' if m else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--json', action='store_true')
    ap.add_argument('--izleri-yaz', action='store_true')
    ap.add_argument('--bugun')
    a = ap.parse_args()
    bugun = dt.date.fromisoformat(a.bugun) if a.bugun else dt.datetime.now(dt.timezone(dt.timedelta(hours=3))).date()
    bulgular, izler = [], {}
    eski_izler = json.loads(IZ_DOSYASI.read_text(encoding='utf-8')) if IZ_DOSYASI.exists() else {}
    tpsa = json.loads((KOK / 'data/gumruk/tpsa.json').read_text(encoding='utf-8'))['meta']

    sayfa_metni = {}
    for kimlik, (ad, url, dosyalar) in SAYFALAR.items():
        try:
            sayfa_metni[kimlik] = s = al(url)
        except Exception as e:
            bulgular.append({'tur': 'erisim', 'kaynak': ad, 'url': url, 'not': f'Sayfa açılamadı ({e.__class__.__name__}); elle kontrol et.'})
            continue
        b = belgeler(s)
        iz = hashlib.sha256('\n'.join(b).encode()).hexdigest()[:16]
        izler[kimlik] = {'iz': iz, 'belgeler': b}
        onceki = eski_izler.get(kimlik)
        if onceki and onceki.get('iz') != iz:
            yeni = sorted(set(b) - set(onceki.get('belgeler', [])))
            kalkan = sorted(set(onceki.get('belgeler', [])) - set(b))
            bulgular.append({'tur': 'sayfa-degisti', 'kaynak': ad, 'url': url, 'dosyalar': dosyalar, 'yeni': yeni, 'kalkan': kalkan})

    # Damping ve korunma: Excel adındaki liste tarihi
    for kimlik, anahtar in (('damping-sayfa', 'damping'), ('korunma-sayfa', 'korunma')):
        s = sayfa_metni.get(kimlik)
        if not s:
            continue
        adaylar = [x for x in belgeler(s) if re.search(r'xlsx?$', x, re.I) and re.search(r'Y[üu]r[üu]rl[üu]kteki', x, re.I)]
        tarihler = sorted(filter(None, (tarih_bul(x) for x in adaylar)))
        depoda = tpsa[anahtar]['listeTarihi']
        if tarihler and tarihler[-1] > depoda:
            bulgular.append({'tur': 'yeni-liste', 'kaynak': tpsa[anahtar]['ad'], 'url': SAYFALAR[kimlik][1], 'dosyalar': SAYFALAR[kimlik][2],
                             'not': f'Bakanlık listesi {tarihler[-1]} tarihli; depoda {depoda}. `scripts/import-tpsa.py` ile yenile.'})

    # Kontrol tarihleri ve doğrulama aralığı
    for f in sorted((KOK / 'data/gumruk').glob('*.json')):
        if f.name == IZ_DOSYASI.name:
            continue
        try:
            meta = json.loads(f.read_text(encoding='utf-8')).get('meta', {})
        except Exception:
            continue
        k = meta.get('kontrol') if isinstance(meta, dict) else None
        if k and (bugun - dt.date.fromisoformat(k)).days > ESKI_GUN:
            bulgular.append({'tur': 'eski', 'kaynak': f.name, 'not': f'Son kontrol {k} ({(bugun - dt.date.fromisoformat(k)).days} gün önce).'})
    # En yeni yılın dosyası (data/gumruk-YYYY.js)
    kapsam = max((KOK / 'data').glob('gumruk-20*.js')).read_text(encoding='utf-8')
    bitisler = re.findall(r'bitis["\']?\s*:\s*["\'](\d{4}-\d{2}-\d{2})', kapsam)
    if bitisler:
        bitis = dt.date.fromisoformat(min(bitisler))
        if (bitis - bugun).days < 14:
            bulgular.append({'tur': 'kapsam', 'kaynak': 'Doğrulama aralığı (modules/veri-kapsami.js)', 'not': f'Otomatik oranlar {bitis} tarihine kadar doğrulandı; {(bitis - bugun).days} gün kaldı. docs/yillik-guncelleme.md sırasını izle.'})

    if bugun.month in (1, 7) and bugun.day <= 10:
        bulgular.append({'tur': 'takvim', 'kaynak': 'GİB III sayılı liste (alkol, tütün)', 'url': 'https://www.gib.gov.tr/',
                         'dosyalar': 'data/ucuncu-liste.js', 'not': 'Ocak ve Temmuz’da Yİ-ÜFE ile güncellenir (4760 m.12/3). GİB’in yeni listesi yayımlandıysa tutarları işle.'})

    if a.izleri_yaz:
        IZ_DOSYASI.write_text(json.dumps({**eski_izler, **izler, '_kontrol': bugun.isoformat()}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    if a.json:
        print(json.dumps(bulgular, ensure_ascii=False, indent=1))
    else:
        for b in bulgular:
            print(f"- [{b['tur']}] {b['kaynak']}: {b.get('not', '')}")
            if b.get('url'): print('  ', b['url'])
            if b.get('dosyalar'): print('   etkilenen:', b['dosyalar'])
            for x in b.get('yeni', []): print('   + yeni belge:', x)
            for x in b.get('kalkan', []): print('   - kalkan belge:', x)
        if not bulgular:
            print('Bulgu yok.')
    sys.exit(1 if bulgular else 0)


if __name__ == '__main__':
    main()
