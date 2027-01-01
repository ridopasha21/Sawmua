#!/usr/bin/env python3
"""Taşıt ve Yolcu modüllerinde atıf yapılan maddelerin resmî metinlerini çıkarır → data/mevzuat-metin.js.

Kaynaklar (resmî metinler, FSEK m.31 uyarınca serbest): mevzuat.gov.tr konsolide metinleri (Anayasa 2709, 4458, 5607,
2009/15481 Karar, Gümrük Yönetmeliği, 32 sayılı Karar), Tebliğ Seri No:1 (scripts/veri/tasit/teblig-14931.txt),
2014/2 Genelge (Bakanlık PDF'i, OCR). Kullanım:
  python3 scripts/mevzuat-metin.py <indirme klasörü>   (anayasa.txt, kanun.txt, k5607.txt, karar.txt, yon.txt, k32.txt, g14-*.txt,
                                                         otv.txt, kdv.txt, trt.txt: mevzuat.gov.tr 4760, 3065, 3093 sayfalarının metni;
                                                         kdvk.txt: GİB “güncel KDV oranları” PDF’i (pdftotext -layout);
                                                         kkdf.txt: RG 13.10.2011 eki 20111013-1-1-1.doc’un metni)
  python3 scripts/mevzuat-metin.py --ek   (indirme gerektirmez: yalnız EK listesindeki maddeleri Mevzuat kitaplığındaki
                                           resmî metinden, data/mevzuat/metin/, dosyaya ekler)
"""
import json, re, sys
from pathlib import Path

KOK = Path(__file__).resolve().parents[1]
SRC = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/yk')
INDIRME = '2026-12-20'

# Mevzuat kitaplığından (data/mevzuat/metin) alınan ek maddeler: Yolcu açıklamalarında anılanlar.
EK = {'GK': ('1.5.4458', [61, 178, 179, 180]), '5607': ('1.5.5607', [15, 19]), 'GY': ('7.5.13472', [176, 177]), 'K32': ('20.5.8914391', [3, 4])}

# Hızlı Kargo sayfasında (kargo/) anılanlar. KARGO, IHRYON ve BITKI bu dosyada yalnız kitaplıktan gelir; adları EK_KAYNAK'tadır.
KARGO_EK = [
    ('GK', '1.5.4458', [5, 24, 27, 30, 46, 50, 57, 65, 66, 73, 168, 169, 174, 175, 225, 234, 237]),
    ('KARAR', '20.5.200915481', [45, 62, 69, 70, 71, 86, 91, 92, 100, 113, 126, 127, 128]),
    ('GY', '7.5.13472', [87, 129, 130, 153, 183, 459, 460, 462, 463, 465, 474, 475, 561]),
    ('KARGO', '9.5.39511', list(range(1, 21))),
    ('IHRYON', '7.5.10365', [9]),
    ('BITKI', '7.5.46235', [17]),
]
# Gümrük kıymeti bölümünde (kiymet/) anılanlar: kıymet maddeleri ve royalti tebliği.
KIYMET_EK = [
    ('GK', '1.5.4458', [*range(23, 32), 65, 181, 193, 197, 211, 234]),
    ('GY', '7.5.13472', [*range(43, 58), 115, 116, 120, 375, 403, 587]),
    ('KIYMET', '9.5.19831', list(range(1, 13))),
]
_MBS = 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTertip=5&'
EK_KAYNAK = {
    'KIYMET': {'ad': 'Gümrük Genel Tebliği (Gümrük Kıymeti) (Seri No: 2)', 'url': _MBS + 'MevzuatNo=19831&MevzuatTur=9'},
    'KARGO': {'ad': 'Posta ve Hızlı Kargo Yoluyla Taşınan Eşyanın Gümrük İşlemlerine İlişkin Tebliğ (Seri No: 1)', 'url': _MBS + 'MevzuatNo=39511&MevzuatTur=9'},
    'IHRYON': {'ad': 'İhracat Yönetmeliği', 'url': _MBS + 'MevzuatNo=10365&MevzuatTur=7'},
    'BITKI': {'ad': 'Bitki Karantinası Yönetmeliği', 'url': _MBS + 'MevzuatNo=46235&MevzuatTur=7'},
}

def bolum_basligi_at(t):
    """Kitaplıkta maddenin sonuna yapışan sonraki kısım, bölüm ya da ayırım başlığını atar."""
    return re.split(r'\n[A-ZÇĞİÖŞÜ]+ (?:KISIM|BÖLÜM|AYIRIM|AYRIM)\b', t)[0]

def ek_maddeler():
    out = {}
    for k, dosya, nolar in [(k, d, n) for k, (d, n) in EK.items()] + KARGO_EK + KIYMET_EK:
        maddeler = {x['n']: x['t'] for x in json.loads((KOK / f'data/mevzuat/metin/{dosya}.json').read_text(encoding='utf-8')) if x.get('n')}
        for n in nolar:
            m = bolum_basligi_at(maddeler[str(n)])
            m = re.sub(r'(?<=[a-zçğıöşü]),27(?=\s)', ',', re.sub(r'\s*\(\d{1,3}\)(?=\s*$|\s*\n)', '', re.sub(r'^\s*\[\d+\]\s*–\s*', '', m)))      # dipnot işaretleri
            m = re.sub(r'(?<=[a-zçğıöşü]\.)\d{1,4}\s*$', '', m)   # cümle sonuna yapışan dipnot numarası
            out[f'{k}:{n}'] = f'MADDE {n} – ' + duz(re.sub(r'\[\d+\]', '', m))
    return out

def yaz(kaynaklar, veri):
    ek = ek_maddeler(); veri = {**veri, **ek}; kaynaklar = {**kaynaklar, **EK_KAYNAK}
    ek_gun = json.loads((KOK / 'data/mevzuat/dizin.json').read_text(encoding='utf-8'))['kontrol']
    js = ('// Üretildi: scripts/mevzuat-metin.py. Resmî metinler (FSEK m.31), indirme ' + INDIRME + '. Elle düzenlemeyin.\n'
          '// Genelge metni taranmış PDF’ten OCR ile okunmuştur; harf hatası olabilir, asıl için PDF’e bakın.\n'
          f'export const INDIRME = {json.dumps(INDIRME)};\n'
          '// Mevzuat kitaplığından eklenen maddeler ve kitaplığın metin günü.\n'
          f'export const EK_INDIRME = {json.dumps({k: ek_gun for k in ek}, ensure_ascii=False)};\n'
          f'export const KAYNAKLAR = {json.dumps(kaynaklar, ensure_ascii=False, indent=1)};\n'
          f'export const METIN = {json.dumps(veri, ensure_ascii=False, indent=1)};\n')
    (KOK / 'data/mevzuat-metin.js').write_text(js, encoding='utf-8')
    print(len(veri), 'madde;', round(len(js) / 1024), 'KB')

def duz(t):
    return re.sub(r'\s+', ' ', t.replace('\xa0', ' ')).strip()

def bol(metin, etiket=r'(?:MADDE|Madde)'):
    """Metni madde numaralarına böler. Başlıkta bölünmüş satırları ('Madde\\n235 –') da yakalar."""
    t = duz(metin)
    # Geçici maddeler ayrı numaralanır; asıl maddeyle karışmasın.
    parca = [m for m in re.finditer(etiket + r'\s+(\d+)\s*[–-]', t) if not re.search(r'(?:GEÇİCİ|Geçici|EK|Ek)\s*$', t[max(0, m.start() - 12):m.start()])]
    out = {}
    for i, m in enumerate(parca):
        n = int(m.group(1))
        son = parca[i + 1].start() if i + 1 < len(parca) else len(t)
        govde = t[m.start():son].strip()
        # Sonraki maddenin başlığı (ör. “Kapsam”) bu maddenin sonuna yapışır: son nokta veya iki noktadan sonraki kısa kuyruğu at.
        govde = re.sub(r'\s+(?:MADDE|Madde)\s+\d+/[A-Z]\s*[–-].*$', '', govde)                # “Madde 16/A” ayrı maddedir
        govde = re.sub(r'\s*\[\d+\]', '', govde)                                           # dipnot işaretleri
        bas = re.search(r'\.\s+[^.]{1,120}:$', govde)                                          # sonraki maddenin “… matrah:” başlığı
        if bas and '(' not in bas.group(0): govde = govde[:bas.start() + 1]
        govde = re.sub(r'(?<=[.)])\s+[A-ZÇĞİÖŞÜ][a-zçğıöşü ]{3,60}$', '', govde)              # noktalamasız kısa kuyruk: sonraki başlık
        k = max(govde.rfind('.'), govde.rfind(':'), govde.rfind(';'))
        if k > 0 and len(govde) - k < 200 and not re.search(r'\(\d+\)\s', govde[k + 1:]):
            govde = govde[:k + 1]
        govde = re.sub(r'\s+(?:[A-ZÇĞİÖŞÜ]+\s+)?(?:KISIM|BÖLÜM|AYIRIM)\b.*$', '', govde)   # sonraki kısım veya bölüm başlığı
        govde = re.sub(r'\s*\((?:Değişik|Ek|Mülga)[^()]*:$', '', govde)                       # sonraki maddenin başlık notu
        govde = re.sub(r'\s*\[\d+\]$', '', govde)                                            # dipnot işareti
        govde = re.sub(r'\s+[A-ZÇĞİÖŞÜ]{1,3}\.$', '', govde)                               # Anayasa'daki “E.” gibi bölüm harfi
        if n not in out or len(govde) > len(out[n]):   # ilk geçen içindekiler satırı değil, asıl metin
            out[n] = govde
    return out

if '--ek' in sys.argv:
    mevcut = (KOK / 'data/mevzuat-metin.js').read_text(encoding='utf-8')
    al = lambda ad: json.loads(re.search(r'export const ' + ad + r' = (\{.*?\n\});', mevcut, re.S).group(1))
    yaz(al('KAYNAKLAR'), al('METIN')); sys.exit()

def oku(ad):
    p = SRC / ad
    return p.read_text(encoding='utf-8', errors='replace') if p.exists() else ''

KAYNAK = {
    'ANAYASA': ('Türkiye Cumhuriyeti Anayasası', 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=2709&MevzuatTur=1&MevzuatTertip=5', bol(oku('anayasa.txt'))),
    'GK': ('4458 sayılı Gümrük Kanunu', 'https://www.mevzuat.gov.tr/MevzuatMetin/1.5.4458.htm', bol(oku('kanun.txt'))),
    '5607': ('5607 sayılı Kaçakçılıkla Mücadele Kanunu', 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=5607&MevzuatTertip=5&MevzuatTur=1', bol(oku('k5607.txt'))),
    'KARAR': ('2009/15481 sayılı Karar', 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=200915481&MevzuatTur=20&MevzuatTertip=5', bol(oku('karar.txt'))),
    'GY': ('Gümrük Yönetmeliği', 'https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.13472.htm', bol(oku('yon.txt'))),
    'K32': ('32 Sayılı Karar', 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=8914391&MevzuatTur=20&MevzuatTertip=5', bol(oku('k32.txt'))),
    'TEBLIG1': ('Gümrük Genel Tebliği (Geçici İthal Edilen Kara Taşıtları) Seri No: 1', 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=14931&MevzuatTertip=5&MevzuatTur=9',
                bol((KOK / 'scripts/veri/tasit/teblig-14931.txt').read_text(encoding='utf-8'))),
    'OTV': ('4760 sayılı Özel Tüketim Vergisi Kanunu', 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=4760&MevzuatTur=1&MevzuatTertip=5', bol(oku('otv.txt'))),
    'KDV': ('3065 sayılı Katma Değer Vergisi Kanunu', 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=3065&MevzuatTur=1&MevzuatTertip=5', bol(oku('kdv.txt'))),
    'TRT': ('3093 sayılı Türkiye Radyo-Televizyon Kurumu Gelirleri Kanunu', 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=3093&MevzuatTur=1&MevzuatTertip=5', bol(oku('trt.txt'))),
    # GİB derlemesindeki dipnot numaraları “(102)” iki-üç haneli; fıkra numaraları tek haneli olduğu için yalnız onlar silinir.
    'KDVK': ('2007/13033 sayılı KDV Oranları Kararı (GİB güncel metni)', 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkdv-oranlari.pdf',
             {n: re.sub(r'\s*\(\d{2,3}\)', '', v) for n, v in bol(oku('kdvk.txt').split('GEÇİCİ MADDE 1')[0]).items()}),
    'KKDF': ('2011/2304 sayılı Bakanlar Kurulu Kararı (KKDF)', 'https://www.resmigazete.gov.tr/eskiler/2011/10/20111013-1-1.htm', bol(oku('kkdf.txt'))),
}
# 2014/2 Genelge: numaralı paragraflar “1- … 5-”.
g = duz(' '.join(oku(f'g14-{i}.txt') for i in (1, 2, 3)))
g = re.sub(r'(?:\S{1,4} ){0,3}GÜMRÜK VE T[İi]CARET BAKANLIĞI Gümrükler Genel Müdürlüğü Sayı ?:\S+ Konu ?: Gümrük Kanunu Md\.235/3 \d\d/\d\d/\d{4}', ' ', g)
g = re.sub(r'Sayı ?:\S+ Konu ?: Gümrük Kanunu Md\.235/3 \d\d/\d\d/\d{4}', ' ', g)
genelge = {}
for m in re.finditer(r'(?<![\d/])([1-5])- (.*?)(?=(?<![\d/])[1-5]- [A-ZÇĞİÖŞÜ0-9]|Bilgilerinizi|Bilgi ve gereğini|$)', g):
    genelge.setdefault(int(m.group(1)), re.sub(r'\s*(?:Dumlupınar Bulvarı|Ayrıntılı bilgi için:).*$', '', (m.group(1) + '- ' + m.group(2)).strip()))
KAYNAK['GENELGE'] = ('2014/2 sayılı Genelge (Gümrük Kanunu Md.235/3)', 'https://ticaret.gov.tr/data/5d483f0813b8762b40ceaee6/2c428d3d5685629d13d31bd63163f3b0.pdf', genelge)

# Modüllerdeki atıflar → kaynak ve madde
GEREKEN = {
    'ANAYASA': [90], 'GK': [3, 48, 128, 129, 130, 131, 164, 167, 177, 235, 238, 241, 242], '5607': [2, 3, 5, 6, 9, 11, 13, 16, 20],
    'KARAR': [3, 16, 17, 18, 19, 20, 58, 59, 60, 61, 62, 63, 64, 112], 'GY': [79, 80, 169, 175, 178, 179, 376, 380, 381, 434],
    'K32': [7], 'OTV': [11, 12], 'KDV': [13, 16, 21], 'TRT': [4], 'KDVK': [1], 'KKDF': [4], 'TEBLIG1': [2, 4, 5, 6, 7, 19, 20, 21, 23, 24, 26, 27, 28, 29, 30, 31, 32], 'GENELGE': [1, 2, 3, 4, 5],
}
veri, eksik = {}, []
for k, nolar in GEREKEN.items():
    ad, url, maddeler = KAYNAK[k]
    for n in nolar:
        if n in maddeler and len(maddeler[n]) > 40:
            veri[f'{k}:{n}'] = maddeler[n]
        else:
            eksik.append(f'{k}:{n}')
if eksik:
    print('Bulunamayan:', ', '.join(eksik), file=sys.stderr)
kaynaklar = {k: {'ad': v[0], 'url': v[1]} for k, v in KAYNAK.items()}
yaz(kaynaklar, veri)
