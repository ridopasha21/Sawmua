"""Uluslararası sözleşme ve anlaşmaların künyesi ile Resmî Gazete başlıklarını bunlara bağlayan kurallar.

Künyeler Bakanlığın anlaşma sayfalarından ve Resmî Gazete'den tek tek alındı (23.12.2026). Doğrulanamayan alan None kalır.
Satır: (kimlik, ad, konu, RG tarihi, RG sayısı, mükerrer, adres, metindeki anılışı [düzenli ifade, küçük harf])
"""
import re

RG = 'https://www.resmigazete.gov.tr/'
TB = 'https://ticaret.gov.tr/'
STA = TB + 'dis-iliskiler/serbest-ticaret-anlasmalari/yururlukte-bulunan-stalar/'
TTA = TB + 'dis-iliskiler/tercihli-ticaret-anlasmalari'
AB = TB + 'data/5b87240b13b8761450e18eea/'
OT = TB + 'dis-iliskiler/cok-tarafli-ve-bolgesel-iliskiler/cok-tarafli-iliskiler/ortak-transit-sistemi'
T_, M_, I_, D_, G_ = ('Transit ve taşımacılık', 'Menşe ve ticaret anlaşmaları', 'İzin ve kontrole tabi eşya', 'Dış ticaret', 'Gümrük işlemleri')

ANA = [
    ('soz-ankara', 'Ankara Anlaşması (Türkiye ile AET arasında ortaklık yaratan anlaşma, 1963)', M_, None, None, 0, TB + 'dis-iliskiler/avrupa-birligi/hukuki-metinler', r'ankara a[nr]?n?t?la[şs]ma'),
    ('soz-katma-protokol', 'Katma Protokol (Ankara Anlaşması)', M_, None, None, 0, TB + 'dis-iliskiler/avrupa-birligi/hukuki-metinler', r'katma protokol'),
    ('soz-okk-1-95', '1/95 sayılı Ortaklık Konseyi Kararı (Gümrük Birliği)', M_, None, None, 0, AB + '1_95 OKKtr.pdf', r'1/95 sayılı'),
    ('soz-okk-2-97', '2/97 sayılı Ortaklık Konseyi Kararı (teknik mevzuat listesi)', 'Ürün güvenliği ve denetimi', None, None, 0, AB + '2-97 Sayılı Ortaklık Konseyi Kararı.docx', r'2/97 sayılı'),
    ('soz-okk-1-98', '1/98 sayılı Ortaklık Konseyi Kararı (tarım ürünleri ticaret rejimi)', M_, None, None, 0, AB + 'JOL_1998_86__1_EN_0002.pdf', r'1/98 sayılı'),
    ('soz-okk-1-2006', '1/2006 sayılı Ortaklık Konseyi Kararı (1/95 sayılı Kararın 9. maddesinin uygulanması)', 'Ürün güvenliği ve denetimi', None, None, 0, AB + 'okk_1_2006.pdf', r'1/2006 sayılı'),
    ('soz-okk-2-2006', '2/2006 sayılı Ortaklık Konseyi Kararı (1/98 sayılı Kararın eklerinde değişiklik)', M_, None, None, 0, AB + '2_2006_OKK.pdf', r'2/2006 sayılı'),
    ('soz-okk-1-2007', '1/2007 sayılı Ortaklık Konseyi Kararı (işlenmiş tarım ürünleri)', M_, None, None, 0, AB + '1_2007_okk.pdf', r'1/2007 sayılı'),
    ('soz-akct', 'Türkiye ile Avrupa Kömür ve Çelik Topluluğu Serbest Ticaret Anlaşması', M_, '1996-08-01', '22714', 1, TB + 'data/5b8724ca13b8761450e18efa/Türkiye-AKÇT Serbest Ticaret Anlaşması.pdf', r'kömür ve çelik topluluğu|akçt'),
    ('soz-dto', 'Dünya Ticaret Örgütü Kuruluş Anlaşması ve ekleri (GATT 1994, Kıymet, Menşe, Anti-Damping, TRIPS)', D_, '1995-02-25', '22213', 1, RG + 'arsiv/22213_1.pdf', r'dünya ticaret örgütü(?:nü)? ?(?:kuruluş|kuran)|\bgatt\b|gümrük tarifeleri ve ticaret genel a|marakeş|dünya ticaret örgütü (?:tarım|sübvansiyonlar|anti|korunma)'),
    ('soz-gats', 'Hizmet Ticareti Genel Anlaşması (GATS)', D_, None, None, 0, TB + 'data/601bd5f013b87614d06b2121/2.1.1.5 GATS (Türkçe Metin).doc', r'hizmet ticareti genel a'),
    ('soz-tfa', 'DTÖ Ticaretin Kolaylaştırılması Anlaşması', G_, '2016-03-05', '29644', 0, RG + 'eskiler/2016/03/20160305-1.pdf', r'ticaretin kolaylaştırılması anlaşma'),
    ('soz-tir', 'TIR Sözleşmesi (TIR Karneleri Himayesinde Uluslararası Eşya Taşınmasına Dair Gümrük Sözleşmesi, 1975)', T_, '1985-03-31', '18711', 0, TB + 'gumruk-islemleri/mevzuat/uluslararasi-sozlesmeler', r't[iı]r sözleşme|t[iı]r karneleri(?:ni)? (?:himayesinde|vermek)'),
    ('soz-ortak-transit', 'Ortak Transit Rejimine İlişkin Sözleşme (1987)', T_, None, None, 0, OT, r'ortak transit rejimine|ortak transit sözleşme'),
    ('soz-tek-idari-belge', 'Eşya Ticaretinde İşlemlerin Basitleştirilmesine İlişkin Sözleşme (Tek İdari Belge, 1987)', T_, None, None, 0, OT, r'eşya ticaretinde(?:ki)? işlemlerin basitleştirilmesi'),
    ('soz-cmr', 'CMR (Eşyaların Karayolundan Uluslararası Nakliyatı İçin Mukavele Sözleşmesi)', T_, '1995-01-04', '22161', 0, RG + 'arsiv/22161.pdf', r'\bcmr\b.{0,20}sözleşme|mukavele sözleşmesi'),
    ('soz-konteyner', 'Konteynerlerle İlgili Gümrük Sözleşmesi (1972)', T_, '1994-06-02', '21948', 0, RG + 'arsiv/21948.pdf', r'konteyner(?:ler)?(?:le ilgili|e ilişkin|lere dair) gümrük sözleşme'),
    ('soz-gecici-ithalat', 'Geçici İthalat Sözleşmesi (İstanbul Sözleşmesi, 1990)', G_, '2004-10-21', '25620', 0, RG + 'eskiler/2004/10/20041021.htm', r'geçici ithalat sözleşme|istanbul sözleşme'),
    ('soz-sinir-kontrol', 'Eşyanın Sınırlardaki Kontrollerinin Uyumlaştırılmasına İlişkin Uluslararası Sözleşme (1982)', T_, '2005-12-15', None, 1, RG + 'eskiler/2005/12/20051215m1.htm', r'sınırlardaki kontrollerinin uyumlaştırılması'),
    ('soz-adr', 'ADR (Tehlikeli Malların Karayolu ile Uluslararası Taşımacılığına İlişkin Avrupa Anlaşması)', T_, '2009-10-30', '27391', 1, RG + 'fihrist?tarih=2009-10-30&mukerrer=1', r'\badr\b.{0,30}anlaşma|karayolu ile uluslararası taşımacılığına ilişkin avrupa'),
    ('soz-pem', 'Pan-Avrupa-Akdeniz Tercihli Menşe Kurallarına Dair Bölgesel Konvansiyon (PEM)', M_, '2017-10-20', '30216', 0, RG + 'fihrist?tarih=2017-10-20', r'pan[- ]avrupa[- ]akdeniz (?:tercihli )?menşe k'),
    ('soz-cites', 'CITES (Nesli Tehlike Altında Olan Yabani Hayvan ve Bitki Türlerinin Uluslararası Ticaretine İlişkin Sözleşme)', I_, '1996-06-20', '22672', 0, RG + 'arsiv/22672.pdf', r'cites sözleşme|bitki türlerinin uluslararası ticaretine ilişkin sözleşme'),
    ('soz-basel', 'Basel Sözleşmesi (Tehlikeli Atıkların Sınırlarötesi Taşınımının ve Bertarafının Kontrolü)', I_, '1994-05-15', '21935', 0, RG + 'arsiv/21935.pdf', r'basel sözleşme|atıkların sınırlar ?ötesi taşınımının'),
    ('soz-montreal', 'Viyana Sözleşmesi ve Ozon Tabakasını İncelten Maddelere Dair Montreal Protokolü', I_, '1990-09-08', '20629', 0, RG + 'arsiv/20629.pdf', r'montreal protokol|ozon tabakasını? inceltilmesine|ozon tabakasının korunmasına dair viyana'),
    ('soz-kimyasal-silah', 'Kimyasal Silahların Yasaklanması Sözleşmesi', I_, '1997-05-03', '22978', 0, RG + 'arsiv/22978.pdf', r'kimyasal silahların (?:geliştirilmesi|yasaklanması)'),
    ('soz-armonize', 'Armonize Mal Tanımı ve Kodlama Sistemi Hakkında Uluslararası Sözleşme', G_, '1988-11-22', '19997', 0, RG + 'arsiv/19997.pdf', r'armonize\)? mal tanımı'),
]
_S = 'Serbest Ticaret Anlaşması'
ULKE = [   # (kimlik, ad, RG tarihi, sayısı, mükerrer, adres, başlıkta aranan)
    ('efta', 'EFTA ülkeleri (İsviçre, Lihtenştayn, Norveç, İzlanda) ' + _S, '1992-04-18', '21203', 0, 'efta', r'\befta\b'),
    ('makedonya', 'Kuzey Makedonya ' + _S, '2000-07-25', '24120', 0, 'makedonya', 'makedonya'),
    ('bosna-hersek', 'Bosna ve Hersek ' + _S, '2003-05-05', '25099', 0, 'bosna-hersek', 'bosna'),
    ('fas', 'Fas ' + _S, '2004-12-28', '25684', 0, 'fas', r'\bfas\b'),
    ('filistin', 'Filistin ' + _S, '2005-04-18', '25790', 0, 'filistin', 'filistin'),
    ('tunus', 'Tunus ' + _S + ' (Ortaklık Anlaşması)', '2005-05-10', '25811', 0, 'tunus', 'tunus'),
    ('misir', 'Mısır ' + _S, '2007-01-30', '26419', 0, 'misir', 'mısır'),
    ('arnavutluk', 'Arnavutluk ' + _S, '2008-03-12', '26814', 1, 'arnavutluk', 'arnavutluk'),
    ('gurcistan', 'Gürcistan ' + _S, '2008-09-24', '27007', 1, 'gurcistan', 'gürcistan'),
    ('karadag', 'Karadağ ' + _S, '2010-01-14', '27462', 1, 'karadag', 'karadağ'),
    ('sirbistan', 'Sırbistan ' + _S, '2010-07-03', '27630', 1, 'sirbistan', 'sırbistan'),
    ('sili', 'Şili ' + _S, '2010-12-31', '27802', 4, 'sili', 'şili'),
    ('morityus', 'Morityus ' + _S, '2013-01-24', '28538', 0, 'morityus', 'morityus'),
    ('guney-kore', 'Güney Kore ' + _S + ' (Çerçeve Anlaşma ve Mal Ticareti Anlaşması)', None, None, 0, 'guney-kore', r'\bkore\b'),
    ('malezya', 'Malezya ' + _S, None, None, 0, 'malezya', 'malezya'),
    ('moldova', 'Moldova ' + _S, '2016-07-28', '29786', 0, 'moldova', 'moldova'),
    ('faroe', 'Faroe Adaları ' + _S, '2017-08-02', '30142', 1, 'faroe-adalari', 'faroe'),
    ('singapur', 'Singapur ' + _S, '2017-08-15', '30155', 0, 'singapur', 'singapur'),
    ('kosova', 'Kosova ' + _S, '2015-07-14', '29416', 1, 'kosova', 'kosova'),
    ('venezuela', 'Venezuela Ticaretin Geliştirilmesi Anlaşması', '2020-06-01', '31142', 1, 'venezuela', 'venezuela'),
    ('birlesik-krallik', 'Birleşik Krallık ' + _S, None, None, 0, 'birlesik-krallik', 'birleşik krallı'),
    ('bae', 'Birleşik Arap Emirlikleri Kapsamlı Ekonomik Ortaklık Anlaşması', '2023-04-27', '32173', 0, 'birlesik-arap-emirlikleri', 'arap emirlikleri'),
    ('katar', 'Katar Ticaret ve Ekonomik Ortaklık Anlaşması', '2024-05-13', '32545', 0, 'katar', 'katar'),
    ('ukrayna', 'Ukrayna ' + _S, '2024-10-04', '32682', 1, 'ukrayna', 'ukrayna'),
    ('iran', 'İran Tercihli Ticaret Anlaşması', None, None, 0, None, r'\biran\b'),
    ('azerbaycan', 'Azerbaycan Tercihli Ticaret Anlaşması', None, None, 0, None, 'azerbaycan'),
    ('pakistan', 'Pakistan Mal Ticareti Anlaşması', None, None, 0, None, 'pakistan'),
    ('ozbekistan', 'Özbekistan Tercihli Ticaret Anlaşması', None, None, 0, None, 'özbekistan'),
    ('maldivler', 'Maldivler Tercihli Ticaret Anlaşması', '2025-12-19', '33112', 0, None, 'maldivler'),
    ('d8', 'D-8 Tercihli Ticaret Anlaşması', None, None, 0, None, r'\bd-8\b|gelişen sekiz'),
    ('tps-oic', 'İslam İşbirliği Teşkilatı Tercihli Ticaret Sistemi (TPS-OIC)', None, None, 0, None, r'tps-oic|islam (?:konferansı|işbirliği) teşkilatı.{0,60}tercihli'),
]
ANLASMA = r'(?:serbest ticaret|tercihli ticaret|mal ticareti|ekonomik ortaklık|ticaretin geliştirilmesi|ortaklık anlaşma|çerçeve anlaşma|tercihler? sistemi|tps-oic)'
SOZLER = [(i, re.compile(d)) for i, *_, d in ANA]
ULKELER = [('sta-' + i, re.compile(f'(?:{d})[^.;“”]{{0,110}}?{ANLASMA}|{ANLASMA}[^.;“”]{{0,40}}(?:{d})')) for i, *_, d in ULKE]

# Resmî Gazete başlığı konumuza giriyor mu?
KONU = re.compile(r'gümrük|ticaret(?!.{0,12}(?:sicil|mahkeme))|menşe|transit|\bt[iı]r\b|kaçakçı|karayolu.{0,25}taşı|taşımacılı|konteyner|nesli tehlike|katma protokol|ortaklık konsey|ortaklık anlaşma|ozon|montreal protokol|basel sözleş|armonize|sınırlardaki kontrol|kimyasal silah')
SOZ = re.compile(r'a[nr]dla[sş]ma|anla[sş]ma|antla[sş]ma|s[oö]zle[sş]me|protokol|mutabakat|konvansiyon|ortak komite|konseyi karar')
HARIC = re.compile(r'çifte vergi|hibe|kredi|finansman|toplu iş|güvenlik konseyi karar|askeri|savunma sanayi|sosyal güvenlik|tebliğ|taşımacılık işletme|bütçe|ihale|mahkeme|iş sözleşme|teşvik|satış sözleşme|mesafeli|abonelik|kamulaştır|yönerge|genelge|ilân|doğal ?gaz|boru hat|demiryolları taşımacılık|sınav|yönetmeli|hava taşıma|hava ulaş')


def sozlesme_basligi(kucuk_ad):
    return bool(SOZ.search(kucuk_ad) and KONU.search(kucuk_ad) and not HARIC.search(kucuk_ad))


def bagli(kucuk_metin, yalniz_ilk=False):
    """Metinde anılan sözleşmeler: [(başlangıç, bitiş, kimlik)]"""
    out = []
    for i, d in SOZLER + ULKELER:
        for m in d.finditer(kucuk_metin):
            out.append((m.start(), m.end(), i))
            if yalniz_ilk:
                break
    return sorted(out)


def belgeler():
    out = []
    for i, ad, konu, g, s, m, u, _ in ANA:
        out.append({'i': i, 't': 'sozlesme', 'n': '', 'a': ad, 'k': konu, 'g': g, 's': s, 'm': m, 'u': u})
    for i, ad, g, s, m, u, _ in ULKE:
        out.append({'i': 'sta-' + i, 't': 'sozlesme', 'n': '', 'a': ad, 'k': M_, 'g': g, 's': s, 'm': m, 'u': STA + u if u else TTA})
    return out
