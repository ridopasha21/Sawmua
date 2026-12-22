#!/usr/bin/env python3
"""2026 ithalat tebliğleri (izne, uygunluk yazısına veya belirli kurumlara bağlı eşya) → data/gumruk/ithalat-izin.json

Kaynak: Mevzuat Bilgi Sistemi (mevzuat.gov.tr) konsolide metinleri, MevzuatTur=9 (indirme 20.12.2026):
scripts/veri/ithalat-izin/<MevzuatNo>.html; 2026/17'nin ekleri Bakanlığın MBS'ye koyduğu xlsx dosyaları.

Kullanım: python3 scripts/import-ithalat-izin.py --kontrol 2026-12-20
          python3 scripts/import-ithalat-izin.py --indir   (kaynakları yeniden indirir; tarayıcı User-Agent'ı gerekir)

Kurallar:
- GTİP'ler tebliğin kendi tablosundan alınır (ilk sütun). Tanım sütunu olduğu gibi saklanır; “yalnız”, “hariç”
  gibi koşullar tanımdadır, eşleşme kesin kapsam demek değildir.
- Kapsamı GTİP listesiyle değil eşyanın niteliğiyle belirlenen tebliğler (IMEI 2026/7, kamu ithalatı 2026/15,
  çift kullanımlı 2026/12) kod satırı üretmez; yalnız “genel” bilgisi olarak yazılır.
- Tebliğ başka bir kurum, belge veya rejim hükmünü değiştirirse yeniden çalıştırılır; özetler betikte elle tutulur
  ve tebliğ metniyle karşılaştırılır (baslik doğrulaması).
"""
import argparse, html, json, re, subprocess, urllib.request
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
VERI = KOK / 'scripts' / 'veri' / 'ithalat-izin'
CIKTI = KOK / 'data' / 'gumruk' / 'ithalat-izin.json'
MEVZUAT = 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo={}&MevzuatTur=9&MevzuatTertip=5'
IFRAME = 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo={}&MevzuatTur=9&MevzuatTertip=5'
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
RG = '31.12.2025/33124 (3. Mük.)'

# MevzuatNo → tebliğ özeti. 'baslik' tebliğ metninde aynen aranır.
TEBLIGLER = {
    42844: dict(no='2026/2', ad='Harp silahları ile bunların aksam ve parçaları', baslik='HARP SİLAHLARI İLE BUNLARIN AKSAM VE PARÇALARININ',
                kurum='Milli Savunma Bakanlığı ve tebliğde sayılan kamu kurumları',
                belge='İthalatı yalnız MSB, Gümrükler Muhafaza, MİT, Jandarma, Sahil Güvenlik ve Emniyet ya da bunların yetki verdiği kamu kurumları yapar; MSB’den izin alan firmalar da ithal edebilir (m.3).',
                tur='kurum'),
    42846: dict(no='2026/3', ad='Radyoaktif maddeler ve bunların kullanıldığı cihazlar', baslik='RADYOAKTİF MADDELER İLE BUNLARIN KULLANILDIĞI',
                kurum='Nükleer Düzenleme Kurumu', belge='İzin veya Uygunluk Yazısı (m.3)',
                rejim='Serbest dolaşım, transit, antrepo, dahilde ve hariçte işleme, gümrük kontrolü altında işleme ve geçici ithalat'),
    42848: dict(no='2026/4', ad='Yüksek yoğunluklu tatlandırıcılar', baslik='YÜKSEK YOĞUNLUKLU TATLANDIRICILARIN',
                kurum='Tarım ve Orman Bakanlığı', belge='Uygunluk Yazısı (m.3)', rejim='Serbest dolaşım, dahilde ve hariçte işleme'),
    42849: dict(no='2026/5', ad='Haritalar ve harita bilgisi içeren eşya', baslik='HARİTALAR VE HARİTA BİLGİSİ İÇEREN EŞYANIN',
                kurum='MSB Harita Genel Müdürlüğü (kara ve hava haritaları, atlas, küre); deniz haritalarında Seyir, Hidrografi ve Oşinografi Dairesi',
                belge='Uygunluk Belgesi (m.3)', rejim='Serbest dolaşım',
                not_='İçinde harita bilgisi bulunan diğer her türlü eşya da (kitap, dergi, yapboz, deniz topu, pano, tepsi, tişört gibi) GTİP’i ne olursa olsun kapsamdadır (m.3).'),
    42853: dict(no='2026/8', ad='Sivil hava taşıtları', baslik='SİVİL HAVA TAŞITLARININ',
                kurum='Ulaştırma ve Altyapı Bakanlığı Sivil Havacılık Genel Müdürlüğü', belge='Uygunluk Yazısı (m.3)', rejim='Serbest dolaşım ve geçici ithalat'),
    42856: dict(no='2026/10', ad='Banknot ve benzeri kıymetli evraka mahsus kâğıtlar', baslik='BANKNOT VE BENZERİ KIYMETLİ EVRAKA',
                kurum='Ticaret Bakanlığı İthalat Genel Müdürlüğü (SPK uygunluk yazısı varsa ayrıca aranmaz)',
                belge='İzin Belgesi (TPS-983) veya SPK Uygunluk Yazısı (m.4)', rejim='Serbest dolaşım, dahilde ve hariçte işleme, geçici ithalat',
                not_='TCMB ve bankaların ithalatında izin belgesi aranmaz. Banknot kâğıdını yalnız TCMB, çek kâğıdını yalnız bankalar ithal eder (m.7, m.8).'),
    42857: dict(no='2026/11', ad='Patlayıcı maddeler, ateşli silahlar, bıçaklar ve benzeri aletler', baslik='PATLAYICI MADDELER, ATEŞLİ SİLAHLAR, BIÇAKLAR',
                kurum='İçişleri Bakanlığı Emniyet Genel Müdürlüğü', belge='Uygunluk Yazısı (m.3)',
                rejim='Serbest dolaşım, transit, antrepo, dahilde ve hariçte işleme, gümrük kontrolü altında işleme ve geçici ithalat',
                ekler={'1': 'Ek-1 Patlayıcı maddeler', '2': 'Ek-2 Ateşli silahlar, bıçaklar ve benzeri aletler'},
                not_='Ek-1’de MSB veya yetki verdiği kurumların, Ek-2’de Muhafaza, Emniyet, Jandarma, Sahil Güvenlik, MİT ve MSB’nin ithalatında uygunluk yazısı aranmaz (m.3/2-3).'),
    42860: dict(no='2026/13', ad='İş sağlığı ve güvenliğini etkileyen bazı maddeler', baslik='İŞ SAĞLIĞI VE GÜVENLİĞİNİ ETKİLEYEN',
                kurum='Çalışma ve Sosyal Güvenlik Bakanlığı İSGÜM', belge='Kontrol Belgesi (m.3)',
                rejim='Serbest dolaşım, dahilde ve hariçte işleme, geçici ithalat, gümrük kontrolü altında işleme',
                dipnot={'1': 'Kontrol Belgesi, Bakanlıkça yapılan veya kamu laboratuvarlarında yaptırılan analiz sonucuna göre düzenlenir (laboratuvar referans standart malzemeleri hariç).'},
                not_='Özet beyan, TIR karnesi veya transit beyannamesindeki, bedelsiz faturalı 10 kg veya daha az numunelerde aranmaz (m.3/2).'),
    42861: dict(no='2026/14', ad='Mushaflar', baslik='MUSHAFLARIN', kurum='Diyanet İşleri Başkanlığı', belge='İzin Belgesi (m.3)', rejim='Serbest dolaşım'),
    42863: dict(no='2026/16', ad='Gübre', baslik='GÜBRE İTHALİNE', kurum='Tarım ve Orman Bakanlığı', belge='Uygunluk Yazısı (m.3)',
                rejim='Serbest dolaşım, dahilde işleme, gümrük kontrolü altında işleme ve geçici ithalat',
                ekler={'1': 'Ek-1', '2': 'Ek-2 (AB’de serbest dolaşımdaki eşya serbest)'},
                not_='Ek-2’deki eşya AB’de serbest dolaşımdaysa ithalatı serbesttir (m.3/2). Gübre olarak kullanılmayacaksa: m.4/1’de sayılan kodlarda uygunluk yazısı aranmaz, diğerlerinde Bakanlığın yerine geçen belgesiyle işlem yapılır.'),
    42862: dict(no='2026/17', ad='Kimyasal Silahlar Sözleşmesi ekindeki kimyasallar', baslik='KİMYASAL SİLAHLAR SÖZLEŞMESİ EKİNDE YER ALAN',
                kurum='Ticaret Bakanlığı İthalat Genel Müdürlüğü', belge='İzin Belgesi (TPS-0875) (m.4/4)',
                rejim='Serbest dolaşım, antrepo, dahilde ve hariçte işleme, gümrük kontrolü altında işleme ve geçici ithalat',
                ekler={'1': 'Ek-1 (ithali yasak; Sözleşmeye taraf ülkelerden yalnız araştırma, tıbbi, farmasötik veya koruyucu amaçla izin verilir)',
                       '2': 'Ek-2 (izne tabi; yalnız Sözleşmeye taraf ülkelerden)', '3': 'Ek-3 (izne tabi; bütün ülkelerden)'},
                not_='Kapsam CAS numarasına bağlıdır: GTİP listede olup CAS numarası farklıysa beyannamenin 44. kutusuna 25010099992354050813582 referansı yazılır; CAS yazılı değilse Kapsam Dışı Belgesi alınabilir (m.7).'),
}

# GTİP listesi olmayan, eşyanın niteliğine veya ithalatçıya bağlı tebliğler.
GENEL = [
    dict(no='2026/7', mevzuatNo=42852, ad='IMEI numaralı eşya', kurum='Bilgi Teknolojileri ve İletişim Kurumu',
         belge='IMEI Numarası Kontrol Yazısı (m.4)', onek=['8517'],
         metin='IMEI numarası olan eşyanın serbest dolaşıma girişi veya geçici ithalatında BTK’nin IMEI Numarası Kontrol Yazısı elektronik olarak aranır. IMEI beyan edilmemişse gümrük idaresi ayrıca araştırma yapmaz; sorumluluk ithalatçınındır (m.4/1).'),
    dict(no='2026/15', mevzuatNo=42864, ad='Kamu kurumlarının ithalatı', kurum='Ticaret Bakanlığı İthalat Genel Müdürlüğü', belge='İzin Belgesi (TPS-340)',
         metin='İthalatçı 4734 sayılı Kanun m.2’deki bir kamu kurumuysa serbest dolaşıma girişte izin belgesi aranır; m.5’te sayılan haller (27.10, 27.11, 27.16, 30.02, 30.04–30.06 ve diğerleri) hariç.'),
]


def indir():
    for n in list(TEBLIGLER) + [g['mevzuatNo'] for g in GENEL]:
        istek = urllib.request.Request(IFRAME.format(n), headers={'User-Agent': UA})
        (VERI / f'{n}.html').write_bytes(urllib.request.urlopen(istek, timeout=60).read())


def metin(h):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h))).strip()


KOD = re.compile(r'^(\d{2}\.\d{2}(?:\.\d{2}(?:\.\d{2}){0,3})?|\d{4}(?:\.\d{2}){1,4})(?:\s+(\d))?$')


def kodlar(hucre):
    """'39.01;39.02; … ve 39.13' gibi çoklu hücreler dahil kod önekleri ve dipnot işareti."""
    h = hucre.replace(' ve ', ';').replace(',', ';')
    parcalar = [p.strip() for p in h.split(';') if p.strip()]
    out = []
    for p in parcalar:
        m = KOD.match(p)
        if not m:
            return [], None
        out.append(re.sub(r'\D', '', m.group(1)))
        dip = m.group(2)
    return out, (dip if len(out) == 1 else None)


def tablo_satirlari(h):
    h = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', h, flags=re.S)
    ek, pos, out = None, 0, []
    for m in re.finditer(r'<tr[^>]*>(.*?)</tr>', h, flags=re.S | re.I):
        once = metin(h[pos:m.start()]); pos = m.end()
        bulunan = re.findall(r'\bEk\s*-\s*(\d)\b', once)
        if bulunan:
            ek = bulunan[-1]
        tds = [metin(c) for c in re.findall(r'<td[^>]*>(.*?)</td>', m.group(1), flags=re.S | re.I)]
        if len(tds) < 2:
            continue
        k, dip = kodlar(tds[0])
        if not k:
            continue
        out.append((ek, k, tds[1], dip))
    return out


def kss_ekleri():
    import openpyxl
    out = []
    for e in '123':
        wb = openpyxl.load_workbook(VERI / f'42862-ek{e}.xlsx', data_only=True)
        for r in wb.active.iter_rows(values_only=True):
            if r and r[0] and re.match(r'^\d{4}\.\d{2}', str(r[0]).strip()):
                out.append((e, [re.sub(r'\D', '', str(r[0]))], str(r[1] or '').strip(), None, str(r[2] or '').strip()))
    return out


def tgtc_kodlari():
    js = "import {TGTC_KODLARI} from './data/tgtc-kodlari.js'; import {TGTC_DEGISIKLIK} from './data/tgtc-degisiklik.js';" \
         "console.log(JSON.stringify({k: TGTC_KODLARI.split('|').flatMap(g => { const [b, s] = g.split(':'); return s.split(',').map(x => b + x); }), d: TGTC_DEGISIKLIK.kaldirilan}))"
    o = json.loads(subprocess.run(['node', '--input-type=module', '-e', js], cwd=KOK, capture_output=True, text=True, check=True).stdout)
    return o['k'], o['d']


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--kontrol', default=None)
    ap.add_argument('--indir', action='store_true')
    a = ap.parse_args()
    if a.indir:
        indir()
    cetvel, kaldirilan = tgtc_kodlari()
    tebligler, satirlar, uyari = [], [], []
    for i, (n, t) in enumerate(TEBLIGLER.items()):
        h = (VERI / f'{n}.html').read_text(encoding='utf-8', errors='ignore')
        if t['baslik'] not in metin(h):
            raise SystemExit(f'{n}: başlık bulunamadı ({t["baslik"]})')
        tebligler.append({'no': t['no'], 'ad': t['ad'], 'kurum': t['kurum'], 'belge': t['belge'], 'rejim': t.get('rejim'),
                          'tur': t.get('tur', 'belge'), 'not': t.get('not_'), 'ekler': t.get('ekler'), 'dipnot': t.get('dipnot'),
                          'url': MEVZUAT.format(n)})
        if n == 42862:
            sat = kss_ekleri()
        elif n == 42856:
            m4 = re.search(r'MADDE 4\s*-\s*\(\s*1\)(.*?)ithalatı Genel Müdürlüğün iznine tabidir', metin(h)).group(1)
            sat = [(None, [re.sub(r'\D', '', k)], 'Banknot ve benzeri kıymetli evraka mahsus kâğıtlar (m.4/1)', None)
                   for k in re.findall(r'\d{4}\.\d{2}\.\d{2}\.\d{2}\.\d{2}', m4)]
            sat.append((None, ['490700'], 'Yalnız halka arz ve satış için yurt dışında bastırılan sermaye piyasası araçları: SPK Uygunluk Yazısı (m.6)', None))
        else:
            sat = tablo_satirlari(h)
        if not sat:
            raise SystemExit(f'{n}: GTİP satırı yok')
        for s in sat:
            ek, kl, tanim, dip = s[:4]
            cas = s[4] if len(s) > 4 else None
            for k in kl:
                eski = None
                if len(k) == 12 and k not in cetvel:
                    if k in kaldirilan:
                        eski = k  # 11507 sayılı Kararla bölünen kod; modül yeni kodları bu eskiye bağlar
                    else:
                        uyari.append(f'{t["no"]} {k} 2026 cetvelinde yok')
                elif not any(c.startswith(k) for c in cetvel):
                    uyari.append(f'{t["no"]} {k} önekiyle cetvelde kod yok')
                satirlar.append([k, i, ek, tanim, dip, cas, eski])
    yil = next(iter(TEBLIGLER.values()))['no'][:4]   # yıllık tebliğler: dönem dışındaki tarihte site kesin sonuç vermez
    out = {
        'meta': {'donem': {'baslangic': yil + '-01-01', 'bitis': yil + '-12-31'}, 'kaynak': 'İthalat tebliğleri (' + yil + ' serisi), Resmî Gazete ' + RG + '; Mevzuat Bilgi Sistemi konsolide metinleri',
                 'kontrol': a.kontrol, 'indirme': '2026-12-20',
                 'sutunlar': ['gtip', 'teblig', 'ek', 'tanim', 'dipnot', 'cas', 'eski'],
                 'kapsamDisi': 'GTİP listesi olmayan tebliğler (2026/1 fuar, 2026/6 GTS, 2026/9 kullanılmış eşya ayrı satırda, 2026/12 çift kullanımlı belge onayı, 2026/18 askıya alma, 2026/19 yetkilendirme) kod satırı üretmez.'},
        'tebligler': tebligler,
        'genel': [{**g, 'url': MEVZUAT.format(g['mevzuatNo'])} for g in GENEL],
        'satirlar': satirlar,
    }
    CIKTI.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(len(tebligler), 'tebliğ,', len(satirlar), 'satır')
    for u in uyari:
        print('Uyarı:', u)


if __name__ == '__main__':
    main()
