// Yükümlü ekranını, eski memur ekranını ve güncel işlem usulünü birbirinden ayır.
const kaynak = (id,title,url,provision,scope) => ({ id,title,url,provision,scope,checked:'2026-12-25' });
export const NCTS_KAYNAK = [
  kaynak('n5-yuk','NCTS Faz-5 Yükümlü Kullanım Kılavuzu · Kasım 2024 v1.0',
    'https://ggm.ticaret.gov.tr/data/672e1d7c13b8766d50ed5455/Y%C3%BCk%C3%BCml%C3%BC%20kk%20NCTS%20Faz%205%20Y%C3%BCk%C3%BCml%C3%BC%20Kullan%C4%B1m%20K%C4%B1lavuzu.pdf',
    'Bölüm 3, 4, 5 ve 6 · s.12–56','Kamuya açık Faz-5 yükümlü ekranlarını gösterir. Kurum içi muayene memuru profilini veya Faz-6 iş akışını doğrulamaz.'),
  kaynak('ncts-memur-2013','NCTS Memur İşlemleri Kılavuzu · BİLGEv2, 12.12.2013',
    'https://ticaret.gov.tr/data/5d5bf04f13b8763bd0540a6b/ncts%20memur%20i%C5%9Flemleri%20k%C4%B1lavuzu.pdf',
    's.26, 28–31 · varış ve uyuşmazlık kaydı','Eski ekranlara ilişkin örnektir. Menü, düğme, profil ve statü adlarını güncel Faz-5/Faz-6 kurum ekranında geçerli kabul etme.'),
  kaynak('gy-kap','Gümrük Yönetmeliği · ulusal ve ortak transit farkları',
    'https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.13472.htm',
    'm.239/1–2, m.240/1–3 ve m.241','Serbest dolaşımda olmayan eşyanın bu hükümler kapsamındaki işlemlerini düzenler. Orijinal mühür, cins, işlem aşaması, tespit ve sevk kayıtları ayrıdır.'),
];
const doc = (name,status,reason) => ({ name,status,reason });
export const NCTS_DERS = [
  {
    id:'bilge-ncts',title:'BİLGE / NCTS: kılavuzlara göre işlem adımları',refs:['n5-yuk','ncts-memur-2013','n5','ct'],
    intro:'Kılavuzlar iki ayrı kullanıcıya hitap eder. 2024 Faz-5 kılavuzu yükümlünün E-Portal işlemlerini gösterir. Kamuya açık memur kılavuzu 2013 BİLGEv2 sürümüne aittir. Aşağıdaki menü örneklerini bu ayrımı gözeterek oku.',
    steps:[
      'Yükümlü, yetkili firma hesabından E-Portal’da NCTS’ye girer. Hareket tarafında beyanı oluşturur; idare, teminat, sevkiyat, taşıma ekipmanı, kalem ve kap bilgilerini kontrol eder. Yetkisine göre normal ya da basitleştirilmiş usulde gönderim yapar (Faz-5 kılavuzu bölüm 1–3).',
      'Yetkili yükümlü, Varış Bildirme İşlemleri menüsünde transit beyanını MRN ile arar. Yeni Varış Bildirimi ekranında beyannameyi, işlem türünü, fiilî varış idaresini ve boşaltma yerini karşılaştırır; gönderim kaydını kontrol eder (bölüm 5, s.50–54).',
      'Boşaltma yetkisi ve izni doğrulandıktan sonra yetkili yükümlü Boşaltma İşlemleri bölümünden beyanı açar, yeri seçer ve tespit ettiği farkı Boşaltma Bulguları alanına girer. Kılavuzdaki bu bildirim IE044’tür; idarenin kontrol sonucu veya ibra mesajı değildir (bölüm 6, s.54–56).',
      'Muayene görevlisi kalem, kap, miktar ve mühür kontrollerinin sonucunu yetkili profili üzerinden kaydeder. 2013 ekran örneğinde “Kontrol Et” üzerinden beyan açılır. Kaleme ilişkin tespit “Uyuşmazlık Bildir” ile, beyannamenin geneline ilişkin tespit varış genel kontrolünde ayrı yer alır. Kontrol sonucu, tespitler kaydedildikten sonra işlenir. Kullanılacak güncel menüyü ve yetkili profili işlem idaresinin talimatından doğrula (2013 kılavuzu s.26, 28–31).',
      'Varış bildiriminin, yükümlü boşaltma bulgusunun, idarenin kontrol sonucunun ve hareket idaresindeki ibra durumunun ayrı kayıtlar olduğunu doğrula. Bir kaydın bulunması, diğer işlemlerin tamamlandığı anlamına gelmez.',
    ],
    expert:'Faz-5 kılavuzundaki düğmeler yalnız kılavuzda anlatılan yükümlü profillerini gösterir. 2013 memur kılavuzundaki statü ve uyuşmazlık ekranları güncel üretim ekranı olarak doğrulanmadı. Faz-6 ve emniyet-güvenlik/ENS için güzergâhı ve güncel resmî duyuruyu ayrı ayrı kontrol et.',
    docs:[doc('Transit beyanı ve hareket/varış kayıtları','required','İşlem ve bildirim kayıtlarını yetkili sistemde ayrı göster.'),doc('İzinli alıcı / yerinde gümrükleme / antrepo yetkisi','conditional','Yükümlü kılavuzundaki ilgili ekranlar rol ve tesise bağlıdır.'),doc('2013 ekran çıktısı','irrelevant','Bugünkü kurum ekranındaki işlemi veya yetkiyi kanıtlamaz.')],
    roles:'Yükümlü, yetkisi kapsamındaki bildirimleri gönderir. Muayene görevlisi fiilî farkı tespit eder. Varış ve hareket idareleri kendi kontrol, araştırma ve ibra kayıtlarını tamamlar.',
    next:'Güncel memur profilindeki menü/alanları işlem idaresinin talimatıyla doğrula; hangi bildirimin kim tarafından ve hangi aşamada gönderildiğini dosyada belirt.',
    mistakes:['Yükümlü IE044 mesajını memurun kontrol sonucu saymak.','2013 düğmesini bugünkü canlı ekrana aynen uygulamak.','Varış bildirimi gönderildi diye boşaltma izni veya ibra varmış gibi hareket etmek.'],
  },
  {
    id:'kap-farki',title:'Kap eksiği ve fazlası: varışta ne yaparım?',refs:['gy-kap','gk-y','ct','n5-yuk','ncts-memur-2013'],
    intro:'Beyanda 100 kap yazıyor, varışta 98 kap sayılıyor. Önce farkı ve ilgili kalemi tutanağa geçir. İki kap farkı, olgular doğrulanmadan tek başına ceza, fire veya kaçakçılık tespiti için yeterli değildir.',
    steps:[
      'Önce bu tespitin hangi aşamaya ait olduğunu ayır: sevk öncesi giriş/özet beyan kontrolü, sevkten sonraki transit kontrolü veya varış muayenesi. Ulusal transit, ortak transit ve TIR usullerini ayır; eşyanın gümrük statüsünü belirle.',
      'Beyan edilen ve fiilen bulunan kapları, ambalaj türünü, işaret ve numaraları kalem/alt sevkiyat bazında karşılaştır. Fiş, tartım, taşıma belgesi ve yükleme/boşaltma kayıtlarını birlikte incele. Beyan edilen 100 kabı ve fiilen sayılan 98 kabı ayrı ayrı yaz.',
      'Orijinal mühür ile fiilî mührün numarasını ve durumunu tutanağa ekle. Mühür fekki veya yeniden mühürleme kaydı varsa yetkili açmanın yerini, zamanını ve dayanağını kontrol et. Hasarlı veya kayıtsız açılmış mühürde neden ve fiilî bulgu ayrı kaydedilir. Kap farkını ağırlık farkı veya eşyanın tabiatından doğan kayıpla karıştırma.',
      'NCTS’de yükümlü boşaltmada fark bildirmişse bu bildirim memurun tespiti değildir. Varış idaresince yapılan kontrolün kalem ve genel sonucunda uyuşmazlığı ve dayanak belgelerini, kendi yetkili yetkili sistemde kaydet ve ilgili birime bildir.',
      'Ulusal transit: GY m.239/1-a kapsamındaki aynı cins eksikliğinde varış, hareket idaresine miktar üzerinden uyuşmazlık bildirir. Rejim hak sahibi mahreçte eksik yükleme/yanlış beyanı uyuşmazlık bildiriminden itibaren 28 gün içinde hareket idaresine ispat eder. Yazılı başvuruyla 28 gün daha uzatılabilir. İspat ve varsa vergi veya yaptırım işlemlerinden sonra ibrayı hareket idaresi değerlendirir.',
      'Ortak transit: GY m.240/1 koşullarına giren aynı cins eksikliğinde orijinal mühür sağlamsa varış, eksik miktarı esas alarak işlemi sonlandırır ve hareket idaresine çözümü beklemediğini belirten uyuşmazlık bildirimi gönderir. Mühür sağlam değilse veya TGB’de boşaltma/değiştirme yönünden kanaat varsa m.240/1-b ve kanuni şartlar yetkili birimle ayrıca incelenir.',
      'Fazla kaptaki eşyanın beyan edilen eşyayla aynı cinsten olup olmadığını belirle. İlgili varış senaryosunda aynı cins ulusal fazlalıkta m.239/2, ortak fazlalıkta m.240/2 üzerinden m.239/2 incelenir. Fazlanın ayrılması, rejim beyanı ve varsa tasfiye kendi şartlarına tabidir.',
    ],
    expert:'GY m.239/1-b, sistemde kontrol sonucu girilmeden önce yükümlünün belirli ödemeyi istemesi ve varış bildirimi sonrasında üç gün içinde yapması halinde özel bir akış öngörür. Ortak transitin transit idaresindeki özel durum için m.240/3 ayrıca okunur. GY m.241 ve Ek-11 yalnız eşyanın niteliği ve tolerans şartına uygunsa kullanılır; ambalajlı iki eksik kap otomatik fire değildir. Kanuni kapsam ve istisnalar doğrulanırsa GK m.235/5-c eksik eşyanın vergisiyle birlikte gümrük vergilerinin iki katı cezayı, (d) şartları varsa fazla eşyanın gümrük vergisi tutarında cezayı ve ilgili tasfiye yolunu düzenler.',
    docs:[doc('Transit beyanı, transit refakat/taşıma belgesi ve fiilî sayım tutanağı','required','Beyan edilen miktar, tespit edilen miktar ve aradaki fark izlenebilir olmalı.'),doc('Mühür, yeniden mühürleme, kaza, yükleme veya boşaltma belgeleri','conditional','Olayın niteliğine ve ispat edilen nedene göre istenir.'),doc('Tartım ve tolerans verisi','conditional','Ağırlık farkı veya eşyanın niteliğinden kaynaklanan kayıp iddiasında ayrıca karşılaştırılır.')],
    roles:'Muayene görevlisi tespit ve kayıtları düzenler. Varış idaresi kontrol sonucu/uyuşmazlık bildiriminden, ulusal m.239/1-a yolunda hareket idaresi ispatın değerlendirilmesi ve ibradan sorumludur. Vergi, ceza ve adli işlemler ilgili yetkili birim tarafından kendi dayanağına göre ele alınır.',
    next:'İlgili rejimin varış/araştırma akışını başlat. Fiilen mevcut eşyanın teslimi veya sonraki rejimi ayrı kayıttan doğrula. Uyuşmazlık çözümü ile ibrayı aynı işlem sayma.',
    mistakes:['Mühür sağlamken kap farkını yok saymak.','Ulusal 28 günlük ispat yolunu her ortak transit veya TIR olayına taşımak.','Kap farkından otomatik fire veya kaçakçılık sonucu çıkarmak.','Varış kaydını ibra ile karıştırmak.'],
  },
];
const mc = (lesson,title,story,options,answer,explanation,refs) => ({lesson,title,story,options,answer,explanation,refs});
export const NCTS_VAKA = [
  mc('kap-farki','Ulusal transitte 100 kap yerine 98 kap',
    'Serbest dolaşımda olmayan, aynı cins eşya ulusal transit kapsamında varışta iki kap eksik. Yükümlü, ödeme öngören özel usulün uygulanmasını istemiyor. İlk aşamada ne yapılır?',
    ['İki kabı fire say ve kapat','Fiilî farkı tutanakla tespit et ve hareket idaresine uyuşmazlık bildir','Transit beyanındaki kap sayısını açıklamasız 98 yap','Varış bildiriminin varlığına dayanarak ibra et','Orijinal mühür sağlamsa farkı sil'],1,
    'GY m.239/1-a yolunda varış uyuşmazlığı hareket idaresine bildirir. Rejim hak sahibinin ispat süresi bildirime bağlıdır; hareket idaresi ibra sürecini yürütür.', ['gy-kap','gk-y']),
  mc('kap-farki','Ortak transitte mühür sağlam, bir kap eksik',
    'GY m.240/1 kapsamındaki ortak transit eşyası aynı cins, orijinal mühür sağlam, bir kap eksik. Türkiye’de boşaltmaya ilişkin başka tespit yok. Varışta ne yapılır?',
    ['Ulusal transit için öngörülen 28 günü aynen uygula','Mühür sağlam olduğundan kap farkı yok sayılır','İbrayı varış idaresi tamamlar','Eksik miktar üzerinden sonlandır, çözüm beklenmediğini belirterek hareket idaresine uyuşmazlığı bildir','Doğrudan kaçakçılık işlemi başlat'],3,
    'GY m.240/1-a, koşulları içinde sonlandırma ve uyuşmazlık bildirimini düzenler. Mühür sağlamlığı farkın kayda geçmesini engellemez ve varışta sonlandırma ibra değildir.', ['gy-kap','ct']),
  mc('kap-farki','Fazla kap aynı türden çıktı',
    'Ulusal transit varışında aynı cins eşyanın bir kap fazlası bulundu. Fazlalığın nedenini henüz hiçbir belge açıklamıyor. Doğru yaklaşım nedir?',
    ['Fazlayı ayır, geçici depolama/antrepo ve ispat sürecini GY m.239/2 üzerinden değerlendir','Kap etiketleri benzerse tamamını teslim et','Tüm sevkiyatı otomatik tasfiye et','Fazlayı eksiklik olarak bildir','Belge aramadan 235/5-d tahakkuk ettir'],0,
    'Aynı cins fazlalık için ayrı muhafaza ve açıklama/ispat akışı vardır. Beyana konu diğer eşyanın işlemi talep ve usule göre ayrıca değerlendirilir.', ['gy-kap','gk-y']),
  mc('bilge-ncts','Boşaltma bulgusu ile memurun kontrolü',
    'Yetkili yükümlü boşaltırken eksik kap tespit edip Faz-5 E-Portal’da IE044 boşaltma bulgusu gönderdi. Bu mesaj neyi gösterir?',
    ['Hareket idaresinin ibrasını','Tüm eşyaya teslim onayını','Varış memurunun fiilî kontrol sonucunu','Teminatın kapatıldığını','Yükümlünün boşaltma bulgusunu; idarenin kontrolü ve ibra ayrı'],4,
    'Faz-5 Yükümlü Kılavuzu bölüm 6.2 boşaltma bulgusunun gönderimini anlatır. Kamuya açık bu ekran memurun kontrol kaydı yerine geçmez.', ['n5-yuk','ct']),
  mc('bilge-ncts','2013 kılavuzundaki düğme görünmüyor',
    'Kurum ekranında eski NCTS Memur İşlemleri Kılavuzu’ndaki düğme adı yok. Kontrol kaydını güçlendirecek doğru yaklaşım nedir?',
    ['Başka birinin profiline geç','Eski statü kodunu aynen yaz','Güncel görevli profilini ve idare talimatını teyit et; fiilî tespiti ve kayıt türünü ayır','Yükümlü ekranıyla memur kontrolünü tamamla','Hiç tespit kaydı oluşturma'],2,
    '2013 memur kılavuzu eski ekranları gösterir. Faz-5 kamuya açık 2024 kılavuzu yükümlü ekranına aittir. İkisi de güncel kurum profilinin yetkisini tek başına kanıtlamaz.', ['n5-yuk','ncts-memur-2013','n5']),
];
export const NCTS_SSS = [
  {q:'BİLGE’de hangi adımlar gerçekten kılavuzda var?',a:'Kasım 2024 tarihli Faz-5 yükümlü kılavuzu beyan, varış ve boşaltma ekranlarını gösterir. Kamuya açık 2013 memur kılavuzu yalnız eski ekranlara örnek verir. Rehber ikisini ayrı başlıkla gösterir.',refs:['n5-yuk','ncts-memur-2013']},
  {q:'Varışta kap eksiğinde 28 gün ne zaman başlar?',a:'GY m.239/1-a kapsamındaki ulusal transit eksikliğinde süre uyuşmazlık bildiriminden başlar. İspat hareket idaresine yapılır. Bu süre, GY m.240 kapsamındaki ortak transit işlemlerine veya TIR işlemlerine kendiliğinden uygulanmaz.',refs:['gy-kap','tir']},
  {q:'Kap eksiğinde mühür sağlamsa işlem yapmaz mıyım?',a:'Hayır. Farkı tutanağa geçir. GY m.240/1-a koşulları varsa ortak transitte varış idaresi eksik miktar üzerinden sonlandırır ve hareket idaresine uyuşmazlığı bildirir. Bu, hareket idaresinin ibrası değildir.',refs:['gy-kap','ct']},
];
