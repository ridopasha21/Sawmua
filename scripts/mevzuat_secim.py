"""Mevzuat kütüphanesine girecek belgelerin seçimi ve konulara ayrılması.

Kapsam ada göre belirlenir: gümrük ve dış ticaret, bunlarla birlikte uygulanan vergi, izin, taşıma ve usul mevzuatı.
"""
import re


def _f(s):
    return s.replace('İ', 'i').replace('I', 'ı').lower().replace('â', 'a').replace('î', 'i')


KONULAR = [
    ('Damping, sübvansiyon ve korunma', r'haksız rekabet|damping|sübvansiyon|korunma önlem|telafi edici'),
    ('Gözetim', r'gözetim uygulan|ithalatta gözetim'),
    ('Kota ve tarife kontenjanı', r'tarife kontenjan|kota |askıya alma sistemi'),
    ('Dahilde ve hariçte işleme', r'dahilde işleme|hariçte işleme'),
    ('Serbest bölgeler', r'serbest bölge'),
    ('Kaçakçılık ve tasfiye', r'kaçakçılı|kaçak |tasfiye (yönet|işlet|tebl)|tasfiyelik'),
    ('Menşe ve ticaret anlaşmaları', r'menşe|serbest ticaret anlaşma|tercihli ticaret|genelleştirilmiş tercih|gümrük birliği|akdeniz tercihli|kümülasyon'),
    ('Transit ve taşımacılık', r'transit|karayolu taşıma|\btır\b|konteyner|uluslararası eşya|kombine taşıma|tehlikeli mal'),
    ('Vergi ve mali yük', r'özel tüketim vergisi|katma değer vergisi|kaynak kullanım|bandrol|ek mali yükümlülük|tütün fonu|ilave gümrük vergisi|damga vergisi kanunu|harçlar kanunu|vergi usul kanunu$|amme alacak|toplu konut fonu|ihracat.*istisna'),
    ('Kambiyo', r'parasının kıymet|kambiyo|ihracat bedel|kıymetli maden|kıymetli taş'),
    ('Ürün güvenliği ve denetimi', r'ürün güvenliği|ithalat denetim|ithalatta denetim|teknik düzenleme|dış ticarette standard|ihracat.*denetim|ticari kalite|dış ticarette risk|uygunluk değerlendirme kuruluş|ce işaret|tareks'),
    ('Gümrük işlemleri', r'gümrük|yolcu beraber|antrepo|yetkilendirilmiş yükümlü|geçici ithal|hızlı kargo|tek pencere|elektronik ticaret gümrük'),
    ('İhracat ve devlet destekleri', r'ihraca|dış ticaret sermaye|sektörel dış ticaret|ofset|offset|turquality|döviz kazandırıcı|markalaş'),
    ('İthalat', r'ithal'),
    ('Dış ticaret', r'dış ticaret|ticaretin kolaylaştır|dünya ticaret örgütü|sınır ticaret|ticari hak|çifte kullanım|çift kullanım|ticaret bakanlığı|yurt ?dışı müteahhitlik|serbest dolaşım'),
    ('Fikri ve sınai haklar', r'sınai mülkiyet kanun|fikir ve sanat eserleri kanun|sınai mülkiyet kanununun uygul'),
    ('İzin ve kontrole tabi eşya', r'nesli tehlike|ozon tabaka|florlu sera|kimyasal silah|uyuşturucu maddelerin mürak|uyuşturucu maddeler|psikotrop|prekürsör|kültür ve tabiat|kültür varlık|bitki karantina|veteriner|bitki sağlığı|ateşli silah|patlayıcı madde|tekel dışı|radyoaktif (madde|atık)|atık.*sınır ötesi|atıkların|etil alkol|tütün mamul|tütün, tütün|alkollü içki|petrol piyasası kanun|akaryakıt|nükleer.*(kontrol|ihrac)|beşeri tıbbi.*ruhsat|tıbbi cihaz (yönet|tebl)|kozmetik|helal'),
    ('Usul ve ceza', r'^kabahatler kan|^idari yargılama usul|^tebligat kan|^türk ceza kan|^ceza muhakemesi kan|^türk ticaret kan|elektronik imza kanunu|bilgi edinme hakkı kanunu'),
]
HARIC = r'üniversite|merkezi yönetmeliği|belediye|lisansüstü|personel(i|in)? (görevde|atama)|görevde yükselme|imar plan|kamulaştır|sulama|orman |maden sahas|öğrenci|enstitü|kalkınma ajans|futbol|işçi|sendika|mera|elektrik (piyas|enerj)|doğal ?gaz|ihalel|sınav|disiplin|vakıf|vakf'
KAPSAM_DISI = (r'^(vakıf|korunması gerekli)|restorasyon|sit alan|tescil|kontrolörler tüzü|uzmanlığı|bütçe|görev ve çalışma|genel kurul|'
               r'vatandaşlarının.*(seyahat|yapacakları)|vize muafiyet|deprem|su forumu|taşınmaz mal|tarihi eser|temsilc|kooperatif|müdafi|tercüman|gelibolu|alınacak bedel|^ceza muhakemesi kanunu ile')
# Adı konuyu ele vermeyen ama muayenede başvurulan belgeler: tür.tertip.no
ELLE = {
    '1.5.7262': 'Usul ve ceza',
    '1.5.5718': 'Usul ve ceza',
    '1.5.5086': 'Gümrük işlemleri',
    '1.5.4207': 'İzin ve kontrole tabi eşya',
    '1.5.5729': 'İzin ve kontrole tabi eşya',
    '1.5.2872': 'İzin ve kontrole tabi eşya',
    '1.5.6475': 'Transit ve taşımacılık',
    '1.5.2920': 'Transit ve taşımacılık',
    '1.3.815': 'Transit ve taşımacılık',
    '1.5.6563': 'Dış ticaret',
    '1.3.618': 'Transit ve taşımacılık',
    '1.5.197': 'Vergi ve mali yük',
    '21.5.4269': 'Ürün güvenliği ve denetimi',
    '21.5.5187': 'Ürün güvenliği ve denetimi',
    '1.5.4490': 'Transit ve taşımacılık',
    '1.5.4875': 'Dış ticaret',
    '21.5.7023': 'İhracat ve devlet destekleri',
    '3.5.51806': 'Transit ve taşımacılık',
    '21.5.979707': 'Gümrük işlemleri',
    '3.5.717694': 'Gümrük işlemleri',
    '1.3.984': 'İzin ve kontrole tabi eşya',
    '1.5.1173': 'Menşe ve ticaret anlaşmaları',
    '4.5.637': 'Dış ticaret',
    '1.5.5237': 'Usul ve ceza',
    '1.5.5271': 'Usul ve ceza',
    '1.5.6102': 'Usul ve ceza',
    '1.5.5070': 'Usul ve ceza',
    '1.5.5549': 'Kaçakçılık ve tasfiye',
    '21.5.200713012': 'Kaçakçılık ve tasfiye',
    '1.5.2863': 'İzin ve kontrole tabi eşya',
    '1.3.4250': 'İzin ve kontrole tabi eşya',
    '1.5.2918': 'Transit ve taşımacılık',
    '1.5.3093': 'Vergi ve mali yük',
    '20.5.8914391': 'Kambiyo',
}
# Sayısı çok ve kısa ömürlü olan bu belgelerin yalnız künyesi ve resmî bağlantısı verilir (tebliğ ve kararlar).
YALNIZ_KUNYE = {'Damping, sübvansiyon ve korunma', 'Gözetim', 'Kota ve tarife kontenjanı'}
# Metni yine de tutulan yıllık tebliğler (elle): kimlik → yürürlük maddesinden okunan başlangıç günü. Madde ve sayfa kaydı: kaynak/2027/mevzuat-ithalat-kota.md.
# 2027: askıya alma 2027/18 (m.10), kota 2027/1 (m.14), 2027/2 (m.12), 2027/3 (m.14), Ukrayna sanayi (m.11) ve tarım (m.14).
YILLIK_KOTA = {i: '2027-01-01' for i in ('9.5.47491', '9.5.47493', '9.5.47494', '9.5.47495', '9.5.47496', '9.5.47497')}


def konu(ad):
    a = _f(ad)
    return next((k for k, r in KONULAR if re.search(r, a)), None)


def secim(kunye):
    """kunye: {kimlik: {'ad', 't', …}} → {kimlik: konu}"""
    out = {}
    for i, v in kunye.items():
        a = _f(v['ad'])
        k = ELLE.get(i) or konu(v['ad'])
        if not k:
            continue
        if i not in ELLE:
            if re.search(HARIC, a) and not re.search(r'tarım ve orman bakanlığı.*(gümrük|ithalat denet)', a):
                continue
            if re.search(KAPSAM_DISI, a) and (v['t'] != 1 or a.startswith('ceza muhakemesi')):
                continue
        out[i] = k
    return out


def metni_var(kunye, i, k):
    return i in YILLIK_KOTA or not (k in YALNIZ_KUNYE and kunye[i]['t'] in (9, 20))
