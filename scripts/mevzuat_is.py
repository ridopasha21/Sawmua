#!/usr/bin/env python3
"""Mevzuat belgelerini yapılan işe göre başlıklara ayırır.

  python3 scripts/mevzuat_is.py            data/mevzuat/ üstünde çalışır, is.json yazar
  python3 scripts/mevzuat_is.py --eksik    sınıflanmayan belgeleri listeler

mevzuat-kur.py sonunda kendiliğinden çalışır; yeni belge aynı kurallarla sınıflanır. Bir belge birden çok başlıkta olabilir.
Sıra: belgenin adı ve konusu; olmazsa Gümrük Kanunu ve Yönetmeliği'nin hangi bölümüne atıf yaptığı; olmazsa değiştirdiği
ya da kaldırdığı belgenin sınıfı; olmazsa metninde sık geçen konu. Hiçbiri açık değilse belge sınıflanmaz ve sitede
“Sınıflanmadı” diye görünür; tahminle başlığa konmaz.
"""
import collections
import json
import os
import re
import sys

GK, GY = '1.5.4458', '7.5.13472'
# anahtar, ad, açıklama, [(anahtar, ad)]
BASLIKLAR = [
    ('ithalat', 'İthalat yapıyorum', 'Rejim, beyan, geçici ithalat, bedelsiz eşya', [
        ('rejim', 'İthalat rejimi ve serbest dolaşım'), ('beyan', 'Beyan, muayene ve tahlil'), ('gecici', 'Geçici ithalat'),
        ('dahilde', 'Dahilde işleme'), ('kargo', 'Posta ve hızlı kargo'), ('gerigelen', 'Geri gelen eşya')]),
    ('ihracat', 'İhracat yapıyorum', 'Kurallar, destekler, işleme izinleri, bedelin yurda gelişi', [
        ('kural', 'İhracat kuralları'), ('destek', 'Destekler'), ('dahilde', 'Dahilde işleme'), ('haricte', 'Hariçte işleme'), ('kambiyo', 'İhracat bedeli ve kambiyo')]),
    ('esyam', 'Eşyam transit ya da antrepoda', 'Transit, TIR, antrepo, serbest bölge', [
        ('transit', 'Transit ve TIR'), ('antrepo', 'Antrepo ve geçici depolama'), ('ozetbeyan', 'Özet beyan ve varış'), ('serbestbolge', 'Serbest bölge'), ('tasima', 'Taşımacılık kuralları')]),
    ('kod', 'Eşyanın kodu, kıymeti, menşei', 'Tarife, kıymet, menşe, ticaret anlaşmaları', [
        ('tarife', 'Tarife ve BTB'), ('kiymet', 'Gümrük kıymeti'), ('mense', 'Menşe ve A.TR'), ('anlasma', 'Ticaret anlaşmaları')]),
    ('vergi', 'Vergimi hesaplıyorum', 'Gümrük vergisi, KDV, ÖTV, KKDF, muafiyet', [
        ('gumruk', 'Gümrük vergisi ve ilave vergi'), ('kdv', 'KDV'), ('otv', 'ÖTV'), ('fon', 'KKDF, damga, harç ve fonlar'), ('muafiyet', 'Muafiyet ve istisna'), ('odeme', 'Ödeme, teminat ve geri verme')]),
    ('onlem', 'Ek önlem var mı', 'Damping, gözetim, kota, ek yükümlülük', [
        ('damping', 'Damping ve korunma'), ('gozetim', 'Gözetim'), ('kota', 'Kota ve tarife kontenjanı'), ('emy', 'Ek mali yükümlülük')]),
    ('izin', 'İzin gerekiyor mu', 'Ürün denetimi, tarım, sağlık, silah, marka', [
        ('urun', 'Ürün güvenliği ve denetimi'), ('tarim', 'Tarım, gıda ve hayvan'), ('saglik', 'Sağlık, ilaç ve tıbbi cihaz'), ('kimya', 'Kimyasal, atık ve radyoaktif'),
        ('silah', 'Silah, patlayıcı, çift kullanım'), ('tutun', 'Alkol, tütün ve akaryakıt'), ('kultur', 'Kültür varlığı ve korunan türler'), ('marka', 'Marka, patent ve telif'), ('tps', 'Tek Pencere belgeleri')]),
    ('yolcu', 'Yolcu ve taşıt', 'Yolcu eşyası, araç, sınır kapısı', [
        ('yolcu', 'Yolcu ve ev eşyası'), ('tasit', 'Kara taşıtları'), ('magaza', 'Gümrüksüz mağaza'), ('gemi', 'Gemi, uçak, yakıt ve kumanya'), ('diplomatik', 'Diplomatik ve NATO'), ('kapi', 'Sınır kapıları ve sınır ticareti')]),
    ('ceza', 'Ceza ve itiraz', 'Para cezası, itiraz, kaçakçılık, tasfiye', [
        ('ceza', 'Cezalar'), ('itiraz', 'İtiraz, uzlaşma ve dava'), ('kacak', 'Kaçakçılık'), ('tasfiye', 'Tasfiye'), ('yapilandirma', 'Borç yapılandırma')]),
    ('idare', 'Müşavir, YYS ve gümrük idaresi', 'İş takibi, statüler, sistemler, teşkilat', [
        ('musavir', 'Gümrük müşaviri ve YGM'), ('statu', 'YYS ve onaylanmış kişi'), ('sistem', 'Elektronik sistemler'), ('teskilat', 'İdare, personel ve mesai'), ('isbirligi', 'Gümrük iş birliği anlaşmaları'), ('ticaret', 'Dış ticaretin genel kuralları')]),
]

# Belge adında aranan. Ad küçük harfe çevrilmiş ve şapkasızdır.
AD = [
    ('ithalat/rejim', r'ithalat rejimi|serbest dolaşıma gir|serbest dolaşım[ae]? ?giriş|nihai kullanım|bedelsiz ithal|ithalat tebliğleri|kullanılmış veya yenileştirilmiş|kamu kurum.*ithalat|finansal kiralama kapsamı ithalat|yerinde gümrükleme|izinli alıcı|kati ithal|yatırım teşvik'),
    ('ithalat/beyan', r'gümrük beyan(name|ı\b)|beyannamen?i?n?i?n?( 31| iptal| kullan)|eksik belgeyle beyan|basitleştirilmiş usul|tahlil|^(?!.*(veteriner|bitki)).*(laboratuvar|numune)|31 no|24 no|draft survey|fatura(?! (düzenle|beyan))|beyannamelerde düzeltme|ikinci muayene|konsolosluk onayı|ticari ve idari belge|beyannamede düzeltme|muayene (?!eldiven)|ihtisas gümrü'),
    ('ithalat/gecici', r'geçici ithal|\bata\b|e-ata'),
    ('ithalat/dahilde ihracat/dahilde', r'dahilde işleme|\bdiib\b|\bdir\b|gümrük kontrolü altında işleme|ikincil işlem görmüş'),
    ('ithalat/kargo', r'\bposta|hızlı kargo|\betgb\b|kurye'),
    ('ithalat/gerigelen', r'geri gelen'),
    ('ihracat/kural', r'ihracat (rejimi|yönetmeli)|\bihrac?[ıi]\b|ihracında|kayda bağlı|ihracat sayılan|ihraç (edil|izin)|izinli gönderici|gümrük genel tebliği ?\(ihracat|ihracatta|ihracat listesi|ihracatı'),
    ('ihracat/haricte', r'hariçte işleme'),
    ('ihracat/destek', r'ihracat.*(destek|yardım|teşvik|iadesi|kredi)|devlet yardım|turqual|markalaş|döviz kazandırıcı|ihracatçı(lar|ları)? birli|sektörel dış ticaret|dış ticaret sermaye|yurt ?dışı(nda)? (fuar|birim|ofis|mağaza)|pazar(a giriş| araştırma)|tasarım desteğ|ur-ge|hizmet ihracat|uluslararası.*rekabetçiliğ|sektörel destekleme'),
    ('ihracat/kambiyo', r'parasının kıymet|kambiyo|ihracat bedel|kıymetli maden|kıymetli taş'),
    ('esyam/transit', r'transit(?! ticaret)|\btır\b|\bncts\b|\bt[12]\b|gümrük mühür'),
    ('esyam/antrepo', r'antrepo|geçici depolama|elleçleme|standart depo|an9\b|naklihane|yıllık faaliyet raporu'),
    ('esyam/ozetbeyan', r'özet beyan|varış (öncesi|bildirim)|konşimento|konişmento|aktarma işlem|\bhgbs\b|havayolu ile gelen|denizyolunda varış|liman ücret|ardiye|deniz limanlarında gümrük|demuraj|statü değişikliği'),
    ('esyam/serbestbolge', r'serbest bölge'),
    ('esyam/tasima', r'(kara|demir) ?yolu.*(taşı(ma|n)|nakl|ulaş)|taşımacılı|konteyner|kombine taşıma|tehlikeli (mal|eşya)|\bubak\b|taşıma yönetmeli|uluslararası eşya taşı|geçiş belge|sivil havacılık kanun|kabotaj|uluslararası (nakliyat|demiryolu)'),
    ('kod/tarife', r'tarife (cetvel|pozisyon|sınıf|istatistik|tespit)|tarife-sınıf|\(tarife\)|^(?!.*ihracat).*sınıflandır|sınfılandır|bağlayıcı tarife|\bbtb\b|izahname|armonize|gtip|gümrük tarifesini|tarifedeki|tarife belirle|set halindeki eşya|pulverizatör|muayene eldiven|ormancılık traktör|bikomponent|alüminyumdan yaprak|mısır çerezi|kamara çeliği|işlenmemiş altın'),
    ('kod/kiymet', r'gümrük kıymet|(?<!para )(?<!parası )(?<!parasının )kıymetin(?!i koruma)|kıymete|\(gümrük kıymeti\)|royalti|navlun|iskonto|kıymet(ler)?in?i?n? (tespit|belirlen|hesaplan)|istisnai kıymet|filmlerinin kıymeti|eşyanın kıymeti'),
    ('kod/mense', r'menşe|mense |a\.tr|\batr\b|kümülasyon|dolaşım belge|özel fatura'),
    ('kod/anlasma', r'serbest ticaret (alanı|anlaşma)|tercihli ticaret|ticaret tercih|genelleştirilmiş tercih|gümrük birliği(?!.*konsey)|ortaklık (konsey|anlaşma)|ekonomik ortaklık|ortak komite|karma komite|mal ticareti anlaşma|dünya ticaret örgüt|\bdtö\b|tarım (protokol|ürünlerinde (taviz|ticaret))|ankara anlaşma|katma protokol|ticaretin geliştirilmesi|\(uluslararası anlaşmalar\)'),
    ('vergi/gumruk', r'ithalat rejimi karar|ilave gümrük vergisi|gümrük giriş tarife|telafi edici vergi|gümrük vergileri?(ne|nin)? (oran|tahakkuk)|diplomatik indirim oran'),
    ('vergi/kdv', r'katma değer verg|\bkdv\b'),
    ('vergi/otv', r'özel tüketim verg|\bötv\b'),
    ('vergi/fon', r'kaynak kullanım|\bk\.?k\.?d\.?f\b|damga verg|harçlar kanun|harç|bandrol|tütün fonu|toplu konut fonu|radyo ?- ?televizyon|motorlu taşıtlar verg|kullanım (izin )?harc'),
    ('vergi/muafiyet', r'muafiyet|\bipa\b|ahıska türk|istisna belge|gümrük vergisinden muaf|kriz hal|insani yardım|hibe işlem|madde 167|muaf |yatırım teşvik|harç istisna|vergi, resim ve harç'),
    ('vergi/odeme', r'teminat|garanti mektup|geri veril|geri verme|gümrük alaca|amme alaca|tahsil|tahakkuk|tecil|gecikme (zamm|faiz)|vergi usul kanunu|gümrük vergilerinin'),
    ('onlem/damping', r'haksız rekabet|damping|sübvansiyon|korunma önlem|ticaret politikası önlem'),
    ('onlem/gozetim', r'gözetim uygula|ithalatta gözetim'),
    ('onlem/kota', r'tarife kontenjan|\bkota |askıya alma sistemi'),
    ('onlem/emy', r'ek mali yükümlülük'),
    ('izin/urun', r'ürün güvenliği|ithalat denetim|ithalatta denetim|teknik düzenleme|dış ticarette standard|standardizasyon tebliğ|ticari kalite|risk esaslı|uygunluk (değerlend|belge)|ce işaret|“ce”|\btareks\b|onaylanmış kuruluş|piyasa gözetim|standartlara uygunluk|\btse\b|türk standart|helal (akred|uygun)|gözetim (kuruluş|şirket)|çevreye duyarlı tasarım|ürünlere ilişkin teknik mevzuat|pamuklar|tip onay|yapı malzeme'),
    ('izin/tarim', r'bitki|veteriner|hayvan|tarım ve orman|gıda|\bgthb\b|\bg thb\b|\byem\b|gübre|sığır|yumuşakça|\bbalı\b|şeker kurumu|zeytinyağ|tohum'),
    ('izin/saglik', r'sağlık bakanlı|tıbbi|\btitck\b|ilaç|uyuşturucu|psikotrop|kozmetik|takviye edici'),
    ('izin/kimya', r'kimyasal|atık|radyoaktif|nükleer|\btaek\b|ozon|florlu|hidroflorokarbon|\bbasel\b|montreal|çevre kanunu|çevre ve şehircilik|iş sağlığı ve güvenliğini etkileyen|prekürsör|asit veya baz|pestisit|hurda'),
    ('izin/silah', r'silah|patlayıcı|çifte? kullanım|harp |kitle imha|ses ve gaz fişe|av malzeme|emniyet genel müdürlüğü e-başvuru'),
    ('izin/tutun', r'tütün(?! fonu)|sigar|alkol|içki|akaryakıt|petrol|\btapdk\b|\bepdk\b|makaron|nargile|metanol'),
    ('izin/kultur', r'kültür(el)? (ve|varlı)|c[iı]tes|nesli tehlike|antika eşya|etnograf|ham elmas|kültür ve turizm|mushaf'),
    ('izin/marka', r'fikri|sınai mülkiyet|fikir ve sanat|sahte.korsan|marka hakk'),
    ('izin/tps', r'tek pencere|\btps\b'),
    ('yolcu/yolcu', r'yolcu|ahıska türk|ev eşyası|zati eşya|bedelsiz ithal|vatandaşlarının geri dönüş'),
    ('yolcu/tasit', r'kara taşıt|araç ithal|araçlar(a|ın)? .*navlun|plakalı|taşıt-1|antika araç|araç kıymet|kara nakil vasıta|otomobil|taşıma araçlarının geçici|ikinci el taşıt|yabancılara.*taşıt|noterler birliği|ilişik kesme|hasar gören taşıt|beyan vermeden giren taşıt|taşıtların geçici'),
    ('yolcu/magaza', r'gümrüksüz satış|\bgsm\b|mağazalardan'),
    ('yolcu/gemi', r'\bgemi|deniz ve hava(?!yol)|(?<!kullanılmış )\byakıt|kumanya|ihraki|\byat\b|deniz taşıt|hava(cılık| taşıt| ulaştırma)|deniz balıkçı|donatım ve işletme|dış sefer|uçak'),
    ('yolcu/diplomatik', r'diplomat|\bnato\b|sofa|idari/teknik personel'),
    ('yolcu/kapi', r'sınır (kapı|ticaret)|sınırlardan (önce|çabuk)|kara gümrük geçiş|gümrük geçiş nokta|sarp|suriye (ile|arap cumhuriyeti ile) ticaret'),
    ('ceza/ceza', r'ceza(?!evi)|kabahat|yaptırım|usulsüzlük|(kanun|\bmd).{0,8}\b23[4-9]\b|kanun.{0,8}\b24[01] ?(inci|nci) madde|56 ve 57 nci'),
    ('ceza/itiraz', r'itiraz|uzlaşma|idari yargı|uyuşmazlık|temyiz|açılan dava|242 nci|tebligat|ikinci tahlil'),
    ('ceza/kacak', r'kaçakçı|kaçak |mülkiyetin kamuya|el konul|yasadışı ticaret'),
    ('ceza/tasfiye', r'tasfiye'),
    ('ceza/yapilandirma', r'yapılandır(?!ılması ve)(?=.*alaca)|alaca.*yeniden yapılandır'),
    ('idare/musavir', r'gümrük müşavir|\bygm\b|iş takibi|vekalet|stajyer|adli sicil'),
    ('idare/statu', r'yetkilendirilmiş yükümlü|\byys\b|onaylanmış kişi|\beor[ıi]\b|işlemlerinin kolaylaştırılması yönet|yükümlü kayıt'),
    ('idare/sistem', r'\bbilge\b|bilgisayarlı gümrük|e-imza|elektronik imza|elektronik gümrük işlem|teknik arıza|mobil gümrük|banka tahsilat|programı|e-devlet|\bncts\b|sorgulama sistem|kayıt sistemi'),
    ('idare/teskilat', r'ticaret bakanlığı.*(teşkilat|yönetmeliği)|taşra teşkilat|fazla (mesai|çalışma)|yolluk|gümrük personel|personeline ödenecek|soruşturmacı|muhakkik|gümrük idareleri(?=$| liste)|ismi değişen|ilk defa yapılacak atama|gümrük ve ticaret konsey|döner sermaye|teftiş|firma dosya|dilekçe|yetkili gümrük idare'),
    ('idare/isbirligi', r'gümrük (konularında|alanında|mevzuatının doğru)|karşılıklı (idari )?yardım|gümrük işbirliği konsey|basitleştirilmiş gümrük hat|ortak gümrük konsey|gümrükler 2020|gümrük (servisi|idareleri) arasında|gümrük.*bilgi paylaşım|karşılıklı tanı'),
    ('idare/ticaret', r'dış ticaretin düzenlenmesi hakkında kanun|ticaret(,)? ?(ve)? ?ekonomik|ekonomik(,)? (ve )?ticaret|ticaret işbirliği|ticaretin kolaylaştır|elektronik ticaretin düzen|doğrudan yabancı yatırım|ticari hak|ticaret komitesi|dijital (ticaret|ekonomi)|dış ticaret (organizasyon|istatistik)|türk ticaret kan|ticaret ve kalkınma bank|işlemlerin basitleştirilmesine|hizmet ticareti'),
]
AD = [(k.split(), re.compile(r)) for k, r in AD]
# Konusu tek başına bir sınıfı gösteren belgeler
KONU = {'Damping, sübvansiyon ve korunma': 'onlem/damping', 'Gözetim': 'onlem/gozetim', 'Kota ve tarife kontenjanı': 'onlem/kota', 'Serbest bölgeler': 'esyam/serbestbolge',
        'Kambiyo': 'ihracat/kambiyo', 'Ürün güvenliği ve denetimi': 'izin/urun', 'Fikri ve sınai haklar': 'izin/marka'}
# Adı konuyu göstermese de belgenin konusu kesin olanlar: ad kuralı tutmazsa
KONU_YEDEK = {'İthalat': 'ithalat/rejim', 'İhracat ve devlet destekleri': 'ihracat/kural', 'Usul ve ceza': 'ceza/ceza'}
# Adı da atfı da konusunu göstermeyen ana metinler, içeriğine bakılarak
ELLE = {
    '20.5.200915481': ['vergi/muafiyet', 'yolcu/yolcu', 'ithalat/gecici', 'ithalat/gerigelen'],
    '20.5.10664': ['vergi/muafiyet'],
    '9.5.16538': ['ithalat/rejim', 'izin/tarim'], '9.5.17061': ['ithalat/rejim', 'izin/urun'], '9.5.17158': ['ithalat/rejim'], '9.5.16719': ['ithalat/rejim', 'izin/tutun'],
    'gnl-2007-4': ['esyam/tasima'], 'gnl-2009-112': ['kod/mense'], 'gnl-2009-11': ['kod/kiymet'],
    '1.5.5549': ['ceza/kacak'], '21.5.200713012': ['ceza/kacak'],
    '1.5.2918': ['yolcu/tasit', 'esyam/tasima'], '1.3.618': ['esyam/tasima'], '1.3.984': ['izin/kimya'], 'soz-sinir-kontrol': ['yolcu/kapi', 'esyam/tasima'],
}
KALDIRMA = r'yürürlükten kal'
# Bütün işlerin dayandığı ana metinler, her başlıkta
HER = {GK, GY}
# Kanun ve Yönetmelik bölümleri: (belge, ilk, son) → sınıf
MADDE = [
    (GK, 5, 5, 'idare/musavir'), (GY, 22, 27, 'idare/statu'), (GY, 28, 28, 'kod/tarife'), (GY, 29, 29, 'kod/mense'),
    (GK, 15, 16, 'kod/tarife'), (GY, 36, 37, 'kod/tarife'), (GK, 17, 22, 'kod/mense'), (GY, 32, 35, 'kod/mense'), (GY, 38, 42, 'kod/mense'),
    (GK, 23, 31, 'kod/kiymet'), (GY, 43, 57, 'kod/kiymet'), (GK, 33, 45, 'esyam/ozetbeyan'), (GY, 60, 71, 'esyam/ozetbeyan'),
    (GK, 46, 50, 'esyam/antrepo'), (GY, 72, 99, 'esyam/antrepo'), (GK, 57, 57, 'izin/marka'), (GY, 100, 111, 'izin/marka'), (GK, 58, 73, 'ithalat/beyan'), (GY, 112, 203, 'ithalat/beyan'),
    (GK, 74, 78, 'ithalat/rejim'), (GY, 204, 211, 'ithalat/rejim'), (GK, 84, 92, 'esyam/transit'), (GY, 212, 278, 'esyam/transit'),
    (GK, 93, 107, 'esyam/antrepo'), (GY, 328, 348, 'esyam/antrepo'), (GY, 512, 550, 'esyam/antrepo'),
    (GK, 108, 127, 'ithalat/dahilde'), (GK, 108, 122, 'ihracat/dahilde'), (GY, 349, 375, 'ithalat/dahilde'), (GY, 349, 369, 'ihracat/dahilde'),
    (GK, 128, 134, 'ithalat/gecici'), (GY, 376, 394, 'ithalat/gecici'), (GK, 135, 149, 'ihracat/haricte'), (GY, 395, 414, 'ihracat/haricte'),
    (GK, 150, 151, 'ihracat/kural'), (GY, 415, 418, 'ihracat/kural'), (GK, 152, 162, 'esyam/serbestbolge'), (GY, 419, 432, 'esyam/serbestbolge'),
    (GK, 167, 167, 'vergi/muafiyet'), (GY, 438, 442, 'yolcu/diplomatik'), (GK, 168, 170, 'ithalat/gerigelen'), (GY, 446, 453, 'ithalat/gerigelen'),
    (GK, 171, 171, 'yolcu/gemi'), (GK, 172, 172, 'yolcu/kapi'), (GK, 173, 175, 'ithalat/kargo'), (GY, 455, 475, 'ithalat/kargo'), (GK, 176, 176, 'yolcu/gemi'), (GY, 476, 482, 'yolcu/gemi'),
    (GK, 177, 180, 'ceza/tasfiye'), (GK, 181, 217, 'vergi/odeme'), (GY, 483, 511, 'vergi/odeme'), (GK, 220, 224, 'idare/teskilat'), (GY, 559, 560, 'idare/teskilat'),
    (GK, 225, 230, 'idare/musavir'), (GY, 561, 578, 'idare/musavir'), (GK, 231, 241, 'ceza/ceza'), (GY, 579, 584, 'ceza/ceza'), (GK, 242, 245, 'ceza/itiraz'), (GY, 585, 590, 'ceza/itiraz'),
]
METIN_EN_AZ, ATIF_EN_COK = 3, 2


def _f(s):
    return re.sub(r'\s+', ' ', s.replace('İ', 'i').replace('I', 'ı').lower().replace('â', 'a').replace('î', 'i').replace('û', 'u'))


def addan(b, konu):
    ad = _f(b['a'])
    if b['i'] in ELLE:
        return set(ELLE[b['i']])
    r = {k for ks, x in AD if x.search(ad) for k in ks}
    if konu in KONU:
        r.add(KONU[konu])
    if re.search(r'(limited|anonim) şirket|ltd\. şti|a\.ş\.', ad) and konu in ('Ürün güvenliği ve denetimi', 'İzin ve kontrole tabi eşya', 'Dış ticaret'):   # şirket adındaki sözcük konu değildir
        return {'izin/urun'}
    if 'izin/kultur' in r:   # “kültür varlığının yasadışı transiti”
        r -= {'esyam/transit'}
    if b['t'] == 'sozlesme':   # “yolcu ve eşya taşımacılığı” ve TPS-OIC (İslam ülkeleri tercih sistemi)
        r -= {'yolcu/yolcu', 'izin/tps'}
    if b['t'] == 'sozlesme' and 'izin/tarim' in r and 'kod/anlasma' in r:
        r.discard('izin/tarim')
    if konu == 'İzin ve kontrole tabi eşya':   # “belgelendirme kuruluşu” gibi izin konuları yalnız kendi başlığında
        r = {k for k in r if k.startswith('izin/')} or r
    if not r and konu in KONU_YEDEK:
        r.add(KONU_YEDEK[konu])
    return r


def bolum(kimlik, madde):
    m = re.match(r'\d+', madde or '')
    return {k for b, a, z, k in MADDE if m and b == kimlik and a <= int(m[0]) <= z}


def sinifla(dizin, iliski, metin, eski=None):
    """→ {kimlik: [sınıf, …]}; metin(kimlik) → maddeler. eski: metni sitede tutulmayan genelgelerin önceki sınıfı."""
    B, eski = dizin['belgeler'], eski or {}
    hepsi = [f'{b[0]}/{a}' for b in BASLIKLAR for a, _ in b[3]]
    sinif = [addan(b, dizin['konular'][b['k']]) for b in B]
    atif, hedef = collections.defaultdict(collections.Counter), collections.defaultdict(set)
    for a, t, _, h, hm in iliski:
        for k in bolum(B[h]['i'], hm):
            atif[a][k] += 1
        if t in 'gk' and B[h]['i'] not in HER and a != h:
            hedef[a].add(h)
    # “2022/9 sayılı Genelgede Değişiklik”: numarası adında yazan genelgenin yerindedir
    no = {b['n']: i for i, b in enumerate(B) if b['t'] == 'genelge' and b.get('n')}
    degisen = [re.search(r'değişi|yürürlükten kal|ilave|sayılı genelge.* hk$|genelge.nin \d+', _f(b['a'])) and b['t'] == 'genelge' for b in B]
    for i, b in enumerate(B):
        if degisen[i]:
            hedef[i] |= {no[k] for k in (f'{y}/{int(n)}' for y, n in re.findall(r'\b((?:19|20)\d\d)/(\d{1,3})\b', b['a'])) if k in no and no[k] != i}
    for i, b in enumerate(B):
        if b['i'] in HER:
            sinif[i] = {'*'}
        elif not sinif[i] and not (degisen[i] and hedef[i]) and 0 < len(atif[i]) <= ATIF_EN_COK:   # çok bölüme atıf yapan belgenin konusu atıftan anlaşılmaz
            sinif[i] = set(atif[i])
    # Değişiklik belgesi, değiştirdiği belgenin yerindedir; zincir en çok üç adım izlenir.
    for _ in range(3):
        for i in range(len(B)):
            if not sinif[i] and hedef[i]:
                s = [sinif[h] - {'*'} for h in hedef[i]]
                if all(s) and len(set.union(*s)) <= 4:
                    sinif[i] = set.union(*s)
    for i, b in enumerate(B):
        if sinif[i]:
            continue
        if b.get('o'):
            sinif[i] = {k for k in eski.get(b['i'], ()) if k in hepsi}
        elif b.get('x') and b['t'] in ('genelge', 'yazi', 'teblig') and not re.search(KALDIRMA, _f(b['a'])):   # toplu kaldırma genelgesinin tek konusu yoktur
            t = _f(' '.join(x.get('t', '') for x in metin(b['i'])))
            say = collections.Counter({k: len(x.findall(t)) for ks, x in AD for k in ks})
            en = say.most_common(1)[0][1] if say else 0
            if en >= METIN_EN_AZ:
                ust = [k for k, n in say.items() if n >= en * .6 and n >= METIN_EN_AZ]
                if len(ust) <= 2:   # metinde öne çıkan konu yoksa sınıflanmaz
                    sinif[i] = set(ust)
    return {b['i']: sorted(s, key=lambda k: hepsi.index(k) if k in hepsi else -1) for b, s in zip(B, sinif) if s}


def calistir(klasor):
    oku = lambda y: json.load(open(os.path.join(klasor, y)))  # noqa: E731
    d, yol = oku('dizin.json'), os.path.join(klasor, 'is.json')
    eski = json.load(open(yol))['belgeler'] if os.path.exists(yol) else {}
    r = sinifla(d, oku('iliski.json'), lambda i: oku(f'metin/{i}.json'), eski)
    out = {'basliklar': [{'k': k, 'ad': a, 'aciklama': c, 'alt': [{'k': x, 'ad': y} for x, y in alt]} for k, a, c, alt in BASLIKLAR], 'belgeler': r}
    with open(yol, 'w') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    return d, r


if __name__ == '__main__':
    d, r = calistir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'mevzuat'))
    say = collections.Counter(k for v in r.values() for k in v)
    for k, a, _, alt in BASLIKLAR:
        print(f'{a}: {sum(any(x.startswith(k + "/") for x in v) for v in r.values())}', '|', ', '.join(f'{y} {say[k + "/" + x]}' for x, y in alt))
    eksik = [b for b in d['belgeler'] if b['i'] not in r]
    print('Sınıflanmadı:', len(eksik), collections.Counter(d['konular'][b['k']] for b in eksik))
    if '--eksik' in sys.argv:
        for b in eksik:
            print(b['i'], '|', d['konular'][b['k']][:14], '|', b['a'][:140])
