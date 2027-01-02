#!/usr/bin/env python3
"""Ticaret Bakanlığının yürürlükteki damping, sübvansiyon ve korunma önlemleri listelerinden
GTİP → önlem verisi üretir (data/gumruk/tpsa.json).

Kaynak: ticaret.gov.tr > İthalat > Ticaret Politikası Savunma Araçları
  - Damping ve Sübvansiyon > Yürürlükteki Önlemler (xlsx, "Kesin Önl- Definitive Measures" ve
    "Geçici Önl.-Prov. Measures" sayfaları; gizli eski çalışma sayfaları alınmaz)
  - Korunma Önlemleri > Yürürlükteki Önlemler (xlsx)
İndirilen dosyalar scripts/veri/tpsa/ altında anlık görüntü olarak durur.

Kullanım:
  python3 scripts/import-tpsa.py --kontrol 2026-12-19 \
    --damping scripts/veri/tpsa/damping-yururlukteki-2026-11-26.xlsx --damping-tarih 2026-11-26 \
    --korunma scripts/veri/tpsa/korunma-yururlukteki-2026-07-30.xlsx --korunma-tarih 2026-07-30

Kurallar:
- Oran, miktar ve ülke tabloda nasıl yazıyorsa öyle alınır; firma bazlı oranlar tahmin edilmez.
- GTİP metni serbest yazılmıştır. Kodlar ve "(… hariç)" kodları ayıklanır; ayıklanamayan veya
  çelişkili satırlar DUZELTME sözlüğünde, kaynağı belirtilerek elle düzeltilir.
"""
import argparse, datetime as dt, json, re
from pathlib import Path
import openpyxl

KOK = Path(__file__).resolve().parent.parent
CIKTI = KOK / 'data' / 'gumruk' / 'tpsa.json'
TB = 'https://ticaret.gov.tr/ithalat/ticaret-politikasi-savunma-araclari/'

# Tablodaki GTİP metni çelişkili veya eksik olan satırlar (dosya no → kapsam).
DUZELTME = {
    'NGS.239.01.2020': dict(kodlar=['7007'], haric=['700719800013', '700719800014'], metin='70.07 (7007.19.80.00.13 ve 7007.19.80.00.14 hariç)',
        not_='Tablonun GTİP hücresi çelişkili (aynı kodlar hem kapsamda hem hariç). Kapsam, aynı satırın açıklama sütunundaki ürün tanımından alındı: '
             '70.07 (7007.19.80.00.13 ve 7007.19.80.00.14 hariç); temperlenmiş veya lamine edilmiş emniyet camları.'),
}

# Bakanlık listesi henüz yenilenmemişken Resmî Gazete'de yayımlanan önlem kararları (dosya no → güncelleme).
# Kaynak metinler scripts/veri/tpsa/rg/ altında; liste yenilenince kayıt listeyle aynıysa buradan silinir.
RG_GUNCELLEME = {
    '252': dict(  # PET cips, ikinci uzatma: 12117 sayılı Cumhurbaşkanı Kararı (RG 11.12.2026/33457), Tebliğ 2026/7
        asama='II. UZATMA (2026-2029)', bitis='2029-12-12',
        tebligler=[{'tur': 'Soruşturma Kapanış', 'no': '2026/7', 'rgNo': '33457', 'rgTarih': '2026-12-11'},
                   {'tur': 'Önlem Karar', 'no': '12117', 'rgNo': '33457', 'rgTarih': '2026-12-11'}],
        donemler=[{'bas': '2026-12-13', 'bit': '2027-12-12', 'miktar': '0,048 ABD Doları/Kg'},
                  {'bas': '2027-12-13', 'bit': '2028-12-12', 'miktar': '0,046 ABD Doları/Kg'},
                  {'bas': '2028-12-13', 'bit': '2029-12-12', 'miktar': '0,044 ABD Doları/Kg'}],
        kontenjan=['Karar ekindeki ülkeler (gelişmekte olan ülkeler) için her dönemde toplam 10.926 ton tarife kontenjanı; bir ülke için en çok 3.642 ton (12117 m.4)']),
}

# Tablodaki ülke adı → sitedeki menşe ülke adı (modules/mense.js ULKELER).
ULKE_OZEL = {'Çin Halk Cumhuriyeti': 'Çin', 'Çek Cumhuriyeti': 'Çekya', 'Slovak Cumhuriyeti': 'Slovakya', 'Çin Tayvanı': 'Tayvan',
             'Bosna Hersek': 'Bosna-Hersek', 'Kuzey Makedonya Cumhuriyeti': 'Kuzey Makedonya', 'Rusya Federasyonu': 'Rusya Federasyonu'}
EKLER_ = (' Halk Cumhuriyeti', ' İslam Cumhuriyeti', ' Arap Cumhuriyeti', ' Büyük Dükalığı', ' Cumhuriyeti', ' Krallığı')

KOD = re.compile(r'\d{4}(?:\.\d{2}){0,4}|\d{2}\.\d{2}(?:\.\d{2}){0,4}')


def temiz(x):
    return re.sub(r'\s+', ' ', str(x)).strip() if x not in (None, '') else ''


def tarih(x):
    if isinstance(x, dt.datetime):
        return x.date().isoformat()
    m = re.search(r'(\d{1,2})[./,](\d{1,2})[./,](\d{4})', str(x or ''))
    return dt.date(int(m[3]), int(m[2]), int(m[1])).isoformat() if m else None


def onek(k):
    """Kod → rakam öneki. Ulusal haneleri sıfır olan 12 haneli kod ("5503.20.00.00.00"), yazıldığı tarihte
    bölünmemiş alt pozisyonun tamamıdır (TRT bandrol listesindeki kuralın aynısı; modules/vergi-onlem.js trtOnek)."""
    d = k.replace('.', '')
    if len(d) == 12:
        d2 = re.sub(r'(00)+$', '', d)
        d = d2 if len(d2) >= 6 else d
    return d


def kodlar(metin):
    """Serbest GTİP metninden (kapsam, hariç) rakam önekleri."""
    hariç, kapsam = [], []
    for p in re.findall(r'\(([^)]*)\)', metin):
        if 'hariç' in p:
            hariç += [onek(k) for k in KOD.findall(p)]
    dis = re.sub(r'\([^)]*hariç[^)]*\)', ' ', metin)
    kapsam = [onek(k) for k in KOD.findall(dis)]
    tek = lambda l: list(dict.fromkeys(l))
    return tek(kapsam), tek(hariç)


def ulke_adi(ham):
    u = temiz(ham)
    if u.startswith('Güney Kore'):
        return 'Güney Kore'
    if u in ULKE_OZEL:
        return ULKE_OZEL[u]
    for e in EKLER_:
        if u.endswith(e):
            return u[: -len(e)]
    return u


def oran(x):
    if isinstance(x, (int, float)):
        return '%' + f'{x * 100:.4f}'.rstrip('0').rstrip('.').replace('.', ',')
    return temiz(x)


def damping(yol):
    wb = openpyxl.load_workbook(yol, data_only=True)
    satirlar = []
    for ad, gecici in (('Kesin Önl- Definitive Measures', False), ('Geçici Önl.-Prov. Measures', True)):
        ws = wb[ad]
        basla = False
        for r in ws.iter_rows(values_only=True):
            if not basla:
                basla = temiz(r[0]).upper().startswith('DOSYA NO') or temiz(r[0]).upper() == 'CASE NUMBER'
                continue
            dosya = temiz(r[0])
            if not re.match(r'^[A-ZÇĞİÖŞÜ]{3}\.\d', dosya):
                continue
            gtip = str(r[4] or '')
            kap, har = kodlar(gtip)
            d = DUZELTME.get(dosya)
            if d:
                kap, har = d['kodlar'], d['haric']
            if not kap:
                raise SystemExit(f'GTİP ayıklanamadı: {dosya} {gtip!r}')
            ulke = temiz(r[5])
            ab = bool(re.match(r'AB\b', ulke)) or ulke == 'Avrupa Birliği'  # “ABD” AB değildir
            aciklama = [temiz(c) for c in (r[33:37] if not gecici else []) if temiz(c)]
            satirlar.append({
                'dosya': dosya, 'madde': temiz(r[2]), 'gtipMetni': d['metin'] if d else temiz(gtip), 'kodlar': kap, 'haric': har,
                'ulke': ulke, 'menseAdi': None if ab else ulke_adi(ulke),
                **({'ab': True, 'abHaric': ['İspanya'] if 'İspanya hariç' in ulke else []} if ab else {}),
                'firma': 'firma' in ulke.lower() or 'Belirli Firmalar' in temiz(r[12 if not gecici else 11]),
                'teblig': temiz(r[7]), 'rgTarih': tarih(r[8]), 'rgNo': temiz(r[9]),
                'oran': oran(r[11] if not gecici else r[10]), 'tur': temiz(r[12] if not gecici else r[11]),
                'bitis': None if gecici else tarih(r[13]), 'gecici': gecici,
                'aciklama': ([d['not_']] if d else []) + aciklama,
            })
    return satirlar


DONEM = re.compile(r'\(?\s*(\d{1,2}[./]\d{1,2}[./]\d{4})\s*-\s*(\d{1,2}[./]\d{1,2}[./]\d{4})\s*\)?')


def korunma(yol):
    ws = openpyxl.load_workbook(yol, data_only=True).worksheets[0]
    olcum, cur = [], None
    for r in ws.iter_rows(min_row=10, values_only=True):
        if temiz(r[1]).isdigit():
            gtip = temiz(r[4])
            kap = [onek(k) for k in KOD.findall(gtip)]
            ulke = temiz(str(r[5]).split('/')[0])
            cur = {'dosya': temiz(r[2]), 'madde': temiz(str(r[3]).split('/')[0]), 'gtipMetni': gtip, 'kodlar': kap,
                   'ulke': ulke, 'menseAdi': None if ulke.startswith('Tüm') else ulke_adi(ulke), 'tumUlkeler': ulke.startswith('Tüm'),
                   'asama': temiz(r[12]), 'baslangic': tarih(r[13]), 'bitis': tarih(r[14]),
                   'tebligler': [], 'donemler': [], 'kontenjan': []}
            olcum.append(cur)
        if not cur or not temiz(r[6]) and not temiz(r[15]):
            continue
        if temiz(r[6]) and temiz(r[7]):
            cur['tebligler'].append({'tur': temiz(str(r[6]).split('/')[0]), 'no': temiz(r[7]), 'rgNo': temiz(r[8]), 'rgTarih': tarih(r[9])})
        m = temiz(r[15])
        if not m or m == '-':
            continue
        if 'Kont' in m:
            cur['kontenjan'].append(m)
            continue
        d = DONEM.search(m)
        if not d:
            raise SystemExit(f'Dönem okunamadı: {cur["dosya"]} {m!r}')
        cur['donemler'].append({'bas': tarih(d[1]), 'bit': tarih(d[2]), 'miktar': temiz(m[: d.start()] + m[d.end():]).rstrip(' /')})
    for o in olcum:
        if not o['kodlar'] or not o['donemler']:
            raise SystemExit(f'Eksik korunma kaydı: {o["dosya"]}')
    return olcum


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--kontrol', required=True)
    ap.add_argument('--damping', required=True); ap.add_argument('--damping-tarih', required=True)
    ap.add_argument('--korunma', required=True); ap.add_argument('--korunma-tarih', required=True)
    a = ap.parse_args()
    veri = {
        'meta': {
            'kontrol': a.kontrol,
            'damping': {'ad': 'Ticaret Bakanlığı · Yürürlükteki damping ve sübvansiyon önlemleri (' + '.'.join(reversed(a.damping_tarih.split('-'))) + ')',
                        'url': TB + 'damping-ve-subvansiyon', 'listeTarihi': a.damping_tarih, 'dosya': Path(a.damping).name},
            'korunma': {'ad': 'Ticaret Bakanlığı · Yürürlükteki korunma önlemleri (' + '.'.join(reversed(a.korunma_tarih.split('-'))) + ')',
                        'url': TB + 'korunma-onlemleri/yururlukteki-onlemler', 'listeTarihi': a.korunma_tarih, 'dosya': Path(a.korunma).name},
        },
        'damping': damping(a.damping),
        'korunma': korunma(a.korunma),
    }
    for o in veri['korunma']:
        g = RG_GUNCELLEME.get(o['dosya'])
        if g:
            o.update(asama=g['asama'], bitis=g['bitis'], kontenjan=g['kontenjan'], rgGuncelleme=True)
            o['tebligler'] = o['tebligler'] + g['tebligler']
            o['donemler'] = o['donemler'] + g['donemler']
        # RG 11509 m.2,4,6 ve 12117 m.4. Geçici kota yalnız kendi döneminde.
        if o['dosya'] in ('252', '257'):
            cips = o['dosya'] == '252'
            o['kodlar'] = ['390769000000' if cips else '390761000000']
            o['tebligler'].append(dict(tur='Kontenjan Dağıtım GYÜ',
                no='2026/11' if cips else '2026/10', rgNo='33475' if cips else '33320',
                rgTarih='2026-12-29' if cips else '2026-07-25',
                gecerlilik='2026-12-13' if cips else '2026-07-25',
                lisansTon=20 if cips else 150,
                url='https://www.resmigazete.gov.tr/eskiler/2026/' +
                    ('12/20261229-6.htm' if cips else '07/20260725-3.htm')))
            for d in o['donemler']:
                if not cips and d['bas'] == '2025-12-31':
                    d['geciciKontenjan'] = o['kontenjan']
                if d['bas'] < ('2026-12-13' if cips else '2026-07-19'):
                    continue
                if not cips and d['bas'] == '2027-12-31':
                    d['bit'] = '2028-12-30'
                toplam, tavan = (10926, 3642) if cips else (
                    (12041, 4014) if d['bas'] == '2026-07-19' else (24081, 8027))
                d['kontenjan'] = dict(toplamTon=toplam, ulkeTon=tavan)
            o['kontenjan'] = []
    if missing := set(RG_GUNCELLEME) - {o['dosya'] for o in veri['korunma']}:
        raise SystemExit(f'RG güncellemesi listede yok: {missing}')
    CIKTI.write_text(json.dumps(veri, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(f'{CIKTI.relative_to(KOK)}: {len(veri["damping"])} damping/sübvansiyon satırı, {len(veri["korunma"])} korunma önlemi, '
          f'{CIKTI.stat().st_size // 1024} KB')


if __name__ == '__main__':
    main()
