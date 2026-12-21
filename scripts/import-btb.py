#!/usr/bin/env python3
"""Ticaret Bakanlığı Bağlayıcı Tarife Bilgisi (BTB) geçerli kayıtları → data/btb/<fasıl>.json ve data/btb/index.json

Kaynak: https://uygulama.gtb.gov.tr/BTBBasvuru/Btbler (Bakanlığın herkese açık “Bağlayıcı Tarife Bilgisi Geçerli Kayıtlar” listesi).
Alınan alanlar: BTB numarası, 12 haneli GTİP, geçerlilik başlama tarihi, eşyanın tanımı ve sınıflandırmanın gerekçesi
(resmî idari karar metni). Görseller KOPYALANMAZ: sitede yalnız Bakanlığın kendi adresi (resim2.aspx?btbno=…) açılır.

Kullanım:
  python3 scripts/import-btb.py --kontrol 2026-12-21            # bütün sayfalar; detayı olmayanların detayını alır
  python3 scripts/import-btb.py --kontrol 2026-12-21 --yeni     # yalnız yeni kayıtlar (ilk sayfalardan, bilinen kayda gelince durur)
Sunucuyu yormamak için istekler arasında bekler (--bekle, varsayılan 1 sn). Ara sonuçlar scripts/veri/btb/onbellek.json'a yazılır;
yarıda kalırsa kaldığı yerden sürer.
"""
import argparse, datetime as dt, html, json, re, subprocess, time, urllib.parse
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
CIKTI = KOK / 'data' / 'btb'
ONBELLEK = KOK / 'scripts' / 'veri' / 'btb' / 'onbellek.json'
B = 'https://uygulama.gtb.gov.tr/BTBBasvuru/'
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
CJ = '/tmp/btb-cerez'
GRID = 'ctl00$ContentPlaceHolder1$GridView1'


def istek(yol, form=None, deneme=3):
    arg = ['curl', '-s', '-m', '90', '-c', CJ, '-b', CJ, '-A', UA]
    if form is not None:
        arg += ['-e', B + yol, '-H', 'Content-Type: application/x-www-form-urlencoded', '--data-binary', '@-']
    for i in range(deneme):
        r = subprocess.run(arg + [B + yol], input=urllib.parse.urlencode(form).encode() if form else None, capture_output=True)
        t = r.stdout.decode('utf-8', 'ignore')
        if r.returncode == 0 and 'GridView1' in t:
            return t
        time.sleep(5 * (i + 1))
    raise SystemExit(f'İstek başarısız: {yol}')


def gizli(t):
    return {m.group(1): html.unescape(m.group(2)) for m in re.finditer(r'<input type="hidden" name="([^"]+)" id="[^"]*" value="([^"]*)"', t)}


def duz(t):
    t = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', t, flags=re.S)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<br\s*/?>', ' ', re.sub('<[^>]+>', ' ', t)))).strip()


def satirlar(t):
    """Liste sayfasındaki kayıtlar: (satır düğmesi, BTB no, GTİP, tarih)."""
    out = []
    for m in re.finditer(r'<tr[^>]*>(.*?)</tr>', t, flags=re.S):
        tr = m.group(1)
        b = re.search(r"__doPostBack\(&#39;(" + re.escape(GRID) + r"\$ctl\d+\$btn)&#39;", tr)
        tds = [duz(x) for x in re.findall(r'<td[^>]*>(.*?)</td>', tr, flags=re.S)]
        no = next((x for x in tds if re.fullmatch(r'TR\d{12}', x)), None)
        gtip = next((x for x in tds if re.fullmatch(r'\d{12}', x)), None)
        tarih = next((x for x in tds if re.fullmatch(r'\d{2}/\d{2}/\d{4}', x)), None)
        if b and no:
            out.append((b.group(1), no, gtip, tarih))
    return out


def detay(t):
    s = duz(t)
    i = s.find('DETAY BİLGİSİ')
    if i < 0:
        return None
    s = s[i:]
    al = lambda bas, son: (re.search(re.escape(bas) + r'\s*(.*?)\s*(?:' + son + ')', s) or [None, None])[1]
    return {'gerekce': al('Sınıflandırmanın Gerekçesi:', 'Eşyanın Tanımı:'),
            'tanim': al('Eşyanın Tanımı:', r'Sayfa En iyi|$')}


def tarih_iso(t):
    return '-'.join(reversed(t.split('/'))) if t else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--kontrol', required=True)
    ap.add_argument('--yeni', action='store_true')
    ap.add_argument('--bekle', type=float, default=1.0)
    ap.add_argument('--en-cok-sayfa', type=int, default=10000)
    a = ap.parse_args()
    ONBELLEK.parent.mkdir(parents=True, exist_ok=True)
    kayit = json.loads(ONBELLEK.read_text()) if ONBELLEK.exists() else {}
    gorulen = set()
    t = istek('Btbler')
    sayfa = 1
    while True:
        rows = satirlar(t)
        if not rows:
            break
        yeni_yok = True
        for btn, no, gtip, tarih in rows:
            gorulen.add(no)
            k = kayit.get(no)
            if k and k.get('tanim') and k.get('gtip') == gtip:
                continue
            yeni_yok = False
            time.sleep(a.bekle)
            d = detay(istek('Btbler', {**gizli(t), '__EVENTTARGET': btn, '__EVENTARGUMENT': ''}))
            kayit[no] = {'no': no, 'gtip': gtip, 'tarih': tarih_iso(tarih), **(d or {})}
        print(f'sayfa {sayfa}: {len(rows)} kayıt, toplam {len(kayit)}', flush=True)
        ONBELLEK.write_text(json.dumps(kayit, ensure_ascii=False))
        if a.yeni and yeni_yok:
            break
        sayfa += 1
        # Sayfa düğmeleri onar onar görünür; “...” düğmesi de bir sonraki sayfanın numarasını taşır.
        if sayfa > a.en_cok_sayfa or f'Page${sayfa}' not in html.unescape(t):
            break
        time.sleep(a.bekle)
        t = istek('Btbler', {**gizli(t), '__EVENTTARGET': GRID, '__EVENTARGUMENT': f'Page${sayfa}'})
    tam = not a.yeni and sayfa <= a.en_cok_sayfa  # son sayfaya kadar inildi
    if tam:  # listede artık görünmeyen (süresi biten veya iptal edilen) kayıtlar çıkarılır
        for no in set(kayit) - gorulen:
            del kayit[no]
        ONBELLEK.write_text(json.dumps(kayit, ensure_ascii=False))
    yaz(kayit, a.kontrol, tam)


def yaz(kayit, kontrol, tam):
    CIKTI.mkdir(parents=True, exist_ok=True)
    fasil = {}
    for k in sorted(kayit.values(), key=lambda x: (x['gtip'] or '', x['no'])):
        if not k.get('gtip'):
            continue
        fasil.setdefault(k['gtip'][:2], []).append([k['no'], k['gtip'], k['tarih'], k.get('tanim') or '', k.get('gerekce') or ''])
    for f in CIKTI.glob('[0-9][0-9].json'):
        if f.stem not in fasil:
            f.unlink()
    for f, xs in fasil.items():
        (CIKTI / f'{f}.json').write_text(json.dumps(xs, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    index = {'meta': {'kaynak': 'Ticaret Bakanlığı · Bağlayıcı Tarife Bilgisi Geçerli Kayıtlar', 'url': B + 'Btbler', 'resim': B + 'resim2.aspx?btbno=',
                      'kontrol': kontrol, 'tamTarama': tam, 'sutunlar': ['no', 'gtip', 'tarih', 'tanim', 'gerekce'], 'toplam': sum(len(x) for x in fasil.values())},
             'kodlar': {}}
    for xs in fasil.values():
        for r in xs:
            index['kodlar'][r[1]] = index['kodlar'].get(r[1], 0) + 1
    (CIKTI / 'index.json').write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(index['meta']['toplam'], 'BTB,', len(index['kodlar']), 'GTİP,', len(fasil), 'fasıl')


if __name__ == '__main__':
    main()
