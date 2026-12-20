#!/usr/bin/env python3
"""Ticaret Bakanlığının internet sitesinde yayımladığı, taşıtlarla ilgili tasarruflu yazılar → data/tasit/yazilar.js

Kaynak: ticaret.gov.tr > Gümrük İşlemleri > Mevzuat > Tasarruflu Yazılar (indirme 21.12.2026; sayfada yalnız 2025 yılı var,
11 yazı). Taşıtla ilgili olanlar aşağıdaki YAZILAR listesinde. PDF'ler scripts/veri/tasit/yazilar/ altında.
Bakanlığın yayımlamadığı yazılar kurum içi belgedir; kullanılmaz (CLAUDE.md, “Kurum içi veri kullanılmaz”).

Metin: PDF'in “DAĞITIM YERLERİNE” satırından “rica ederim.” cümlesine kadar olan gövdesi, olduğu gibi (resmî belge, FSEK m.31).
Kullanım: python3 scripts/tasit-yazilar.py --kontrol 2026-12-21
"""
import argparse, json, re, subprocess
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
VERI = KOK / 'scripts/veri/tasit/yazilar'
SAYFA = 'https://ticaret.gov.tr/gumruk-islemleri/mevzuat/tasarruflu-yazilar/2025'
D = 'https://ticaret.gov.tr/data/67bee9c413b87622acec821f/'

YAZILAR = [
    dict(dosya='tasit1-00106583170.pdf', sayi='E-72093537-225-00106583170', tarih='2025-02-25', konu='Taşıt-1 Programı Güncelleştirmeleri',
         birim='Gümrükler Genel Müdürlüğü', url=D + 'Taşıt-1 Programı Güncelleştirmeleri_Ustyazi.pdf', teblig=['27', '17'], ilgili=['teblig:m.27', 'karar:m.19/5'],
         ozet=['Taşıtsız çıkış taahhüdü gümrük müdürlüğünde alınırken Taşıt-1 ekranına aracın Türkiye’de park ettiği açık adres ve cep telefonu da eksiksiz girilir (Tebliğ m.27, Ek-7).',
               'Süre uzatımında gerekçe seçilir: yurt dışından emeklilik, hastalık, ikamet izni, tutukluluk, mücbir sebep veya beklenmeyen hal, diğer. “Diğer” seçilirse açıklama yazılır.',
               'Kişinin ülkesi ile taşıtın kayıtlı olduğu ülke farklıysa (Türkiye ve AB/EFTA durumları dışında) program uyarı verir; bu durumda kişinin taşıt ülkesinde ikamet ettiği titizlikle kontrol edilir.']),
    dict(dosya='ubak-00105045085.pdf', sayi='E-96603261-120.01.04.02-00105045085', tarih='2025-01-13', konu='UBAK İzin Belgelerinin Dijitalleşmesi Sürecinde Belge Kontrolleri',
         birim='Gümrükler Genel Müdürlüğü', url=D + 'UBAK İzin Belgelerinin Dijitalleşmesi Sürecinde Belge Kontrolleri.pdf', teblig=['14'], ilgili=[],
         durum='2025 yılı için yazıldı; yazıya göre 2026’dan itibaren UBAK izin belgeleri tamamen dijital düzenleniyor.',
         ozet=['UBAK (ECMT) izin belgeleri ECMT Digital System (EDS) üzerinden tanımlanıyor; 2019’dan beri kullanılan EDI sistemi 2025 itibarıyla sona erdi.',
               '2025’te fiziki belgeler kullanılmaya devam etti; fiziki belgenin geçerli olup olmadığı ve hangi ülkelerde geçersiz olduğu ITF’nin sitesinde (itf-oecd.org/country-licences, “Current Status of ECMT Licences”) kontrol edilir.']),
    dict(dosya='cin-00104958416.pdf', sayi='E-96603261-120.01.04.01-00104958416', tarih='2025-01-10', konu='Çin Halk Cumhuriyeti Geçiş Belgeleri',
         birim='Gümrükler Genel Müdürlüğü, Transit ve TIR Dairesi', url=D + 'Çin Halk Cumhuriyeti Geçiş Belgeleri.pdf', teblig=['14'], ilgili=[],
         durum='Süresi doldu: uzatma 31.03.2025’e kadardı. Tarihçe olarak tutuluyor.',
         ozet=['Türkiye ile Çin arasındaki karayolu taşımacılığında kalan 2024 yılı geçiş belgelerinin geçerliliği 31.03.2025’e kadar uzatıldı.']),
]


def govde(pdf):
    t = subprocess.run(['pdftotext', '-layout', str(pdf), '-'], capture_output=True, text=True).stdout
    t = t[t.index('DAĞITIM YERLERİNE') + len('DAĞITIM YERLERİNE'):]
    t = t[: t.index('rica ederim.') + len('rica ederim.')]
    # Paragraflar girintiyle başlar; satır kırılmaları birleştirilir.
    paragraflar, cur = [], []
    for s in t.split('\n'):
        if not s.strip():
            continue
        if re.match(r'^\s{6,}\S', s) and cur:
            paragraflar.append(' '.join(cur)); cur = []
        cur.append(s.strip())
    if cur:
        paragraflar.append(' '.join(cur))
    return [re.sub(r'\s+', ' ', p) for p in paragraflar]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--kontrol', required=True); a = ap.parse_args()
    out = []
    for y in YAZILAR:
        metin = govde(VERI / y['dosya'])
        if y['konu'].split()[0] not in subprocess.run(['pdftotext', str(VERI / y['dosya']), '-'], capture_output=True, text=True).stdout:
            raise SystemExit('Konu PDF’te yok: ' + y['dosya'])
        out.append({k: v for k, v in y.items() if k != 'dosya'} | {'metin': metin})
    js = ('// Üretildi: scripts/tasit-yazilar.py. Bakanlığın kendi sitesinde yayımladığı tasarruflu yazılar (resmî belge). Elle düzenlemeyin.\n'
          f'export const YAZI_SAYFASI = {json.dumps(SAYFA)};\nexport const YAZI_KONTROL = {json.dumps(a.kontrol)};\n'
          'export const YAZILAR = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
    (KOK / 'data/tasit/yazilar.js').write_text(js, encoding='utf-8')
    for y in out:
        print(y['konu'], len(y['metin']), 'paragraf')


if __name__ == '__main__':
    main()
