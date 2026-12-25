// Gümrük kıymeti: dayanılan maddeler ve genelgeler. Özetler bu siteye aittir; hüküm için resmî metin esastır.
// Madde metinleri data/mevzuat-metin.js’te (scripts/mevzuat-metin.py --ek), genelge metinleri Mevzuat bölümündedir.
export const KONTROL = '2026-12-24';

const M = (ref, ad, ozet, muayene) => Object.freeze({ ref, ad, ozet, muayene });
export const MADDELER = Object.freeze([
  { grup: 'Gümrük Kanunu: kıymet maddeleri', maddeler: [
    M('GK:m.23', 'Gümrük kıymeti nedir?', 'Kıymet yalnız vergi için değil, kıymete bağlı tarife dışı düzenlemeler için de bu bölümdeki kurallarla belirlenir.', 'Kıymet esaslı gözetim gibi önlemlerde de aynı kıymet kuralları kullanılır.'),
    M('GK:m.24', 'Satış bedeli', 'Asıl yöntem. Türkiye’ye ihraç amaçlı satışta fiilen ödenen ya da ödenecek fiyat, eklemeler ve düşmeler yapıldıktan sonra kıymettir. Dört şartı vardır: kısıtlama, belirsiz koşul, hesaplanamayan hasılat payı ve fiyatı etkileyen ilişki bulunmamalı.', 'Önce faturaya değil, satışın gerçekten var olup olmadığına ve dört şarta bak.'),
    M('GK:m.25', 'Sonraki dört yöntem', 'Satış bedeli kullanılamazsa sırayla aynı eşya, benzer eşya, indirgeme ve hesaplanmış kıymet. Yalnız son ikisinin sırası, yazılı taleple ve idare uygun bulursa değişir.', 'Bir üst yöntemin neden uygulanamadığını yazmadan alttakine geçme.'),
    M('GK:m.26', 'Son yöntem ve yasaklar', 'Önceki yöntemler sonuç vermezse, aynı ilkelere uygun ve Türkiye’deki verilere dayanan makul bir yol izlenir. Yerli malın fiyatı, asgari kıymet, keyfî kıymet gibi yedi ölçü yasaktır.', 'Son yöntem serbest takdir değildir; yasak ölçülerden birine dayanıp dayanmadığını kontrol et.'),
    M('GK:m.27', 'Fiyata eklenenler', 'Satış komisyonu, kap, ambalaj, alıcının sağladığı mal ve hizmet, royalti, satıcıya dönen hasılat, giriş yerine kadar taşıma ve sigorta. Liste kapalıdır: burada sayılmayan bir gider eklenemez.', 'Eklenecek tutar nesnel ve ölçülebilir veriye dayanmalı.'),
    M('GK:m.28', 'Fiyata girmeyenler', 'Giriş yerinden sonraki taşıma, ithalattan sonraki kurulum, finansman faizi, çoğaltma hakkı, satın alma komisyonu ve Türkiye’de ödenecek vergiler, fiyattan ayırt edilebiliyorsa düşülür.', 'Ayrı gösterilmemiş gideri düşme; belgesini iste.'),
    M('GK:m.29', 'Veri taşıyıcıları', 'Bilgisayarda kullanılan, içinde veri ya da komut yüklü taşıyıcıların kıymeti yönetmeliğe bırakılmıştır.', 'Ayrıntı GY m.54’tedir.'),
    M('GK:m.30', 'Türk lirasına çevirme', 'Kıymet Türk lirası olarak beyan edilir. Kur, gümrük yükümlülüğünün başladığı tarihte geçerli Merkez Bankası döviz satış kurudur.', 'Fatura ya da ödeme tarihinin kuru kullanılmaz.'),
    M('GK:m.31', 'Saklı kurallar', 'Başka bir rejimden sonra serbest dolaşıma giren eşyanın özel kıymet kuralları saklıdır; konsinye gelen çabuk bozulan eşyada basitleştirilmiş usul istenebilir.', 'Dahilde işleme ürünlerinde GY m.375’e de bak.'),
  ] },
  { grup: 'Gümrük Kanunu: kontrol, geri verme, ceza', maddeler: [
    M('GK:m.65', 'Beyanın kontrolü', 'İdare beyannamenin doğruluğunu araştırmak için ek belge isteyebilir, eşyayı muayene edebilir ve numune alabilir.', 'Kıymet şüphesinde ek belge istemenin kanuni dayanağıdır.'),
    M('GK:m.181', 'Yükümlülüğün başladığı tarih', 'İthalatta yükümlülük, serbest dolaşıma giriş beyannamesinin tescil tarihinde başlar.', 'Kurun tarihi bu maddeyle belirlenir.'),
    M('GK:m.193', 'Vergi tutarı ve faiz', 'Hatalı beyan yüzünden eksik alınan vergilere, yükümlülüğün başladığı tarihten kesinleşmeye kadar gecikme zammı oranında faiz işler.', 'Ek tahakkukta vergi ve cezanın yanında faizi de hesapla.'),
    M('GK:m.197', 'Tebliğ ve üç yıl', 'Eksik alınan vergiler, yükümlülüğün doğduğu tarihten başlayarak üç yıl içinde tebliğ edilir.', 'Sonradan kontrolde önce bu süreyi kontrol et.'),
    M('GK:m.211', 'Geri verme', 'Ödenmemesi gerektiği hâlde ödenen vergiler üç yıl içinde istenirse geri verilir. Ticaret politikası önlemine tabi eşyanın kıymetini yükümlü kendi beyanıyla artırmışsa geri verme istenemez.', 'Gözetim kıymetine tamamlanan beyanlarda bu istisnayı hatırla.'),
    M('GK:m.234', 'Vergi kaybında ceza', 'Kıymet, GK m.23–31’e göre bulunandan düşük beyan edilmişse vergi farkı ve farkın üç katı para cezası alınır. Yükümlü idareden önce kendisi bildirirse ceza yüzde on oranında uygulanır.', 'Tarife ve ölçü farkındaki %5 eşiği kıymette aranmaz.'),
    M('GK:m.241', 'Usulsüzlük', 'Vergi kaybı doğurmasa da alıcı ile satıcı arasındaki ilişkinin beyan edilmemesi iki kat usulsüzlük cezası gerektirir.', 'Kıymet bildiriminde ilişki sorusuna verilen cevabı kontrol et.'),
    M('GK:m.242', 'İtiraz', 'Yükümlü, tebliğden başlayarak 15 gün içinde itiraz edebilir; itiraz 30 gün içinde karara bağlanır.', 'Ret kararında yargı yolunu da göster.'),
  ] },
  { grup: 'Gümrük Yönetmeliği', maddeler: [
    M('GY:m.43', 'Tanımlar', 'Aynı eşya, benzer eşya, aynı veya yakın tarih, giriş limanı veya yeri ve Türkiye’ye ihraç amaçlı satış burada tanımlanır.', 'Emsal eşya bu tanıma uymuyorsa kıymete esas alınamaz.'),
    M('GY:m.44', 'Sıra ve makul şüphe', 'Yöntemler sırayla uygulanır. Araştırmaya rağmen makul şüphe giderilemezse satış bedeli kullanılamaz.', 'Şüpheyi ve nedenini dosyada açıkça yaz.'),
    M('GY:m.45', 'Satış bedelinin ayrıntıları', 'Kısmi ithalat, hasar, kusurlu eşyada sonradan indirim, ardıl satışlar ve üçüncü ülkede kullanım burada düzenlenir.', 'Kusur indirimi için tescilden sonraki bir yıllık süreye bak.'),
    M('GY:m.46', 'Aynı eşya', 'Aynı ticari düzey ve yaklaşık aynı miktardaki satış esas alınır. Birden çok bedel varsa en düşüğü kullanılır.', 'Emsalin kıymeti daha önce satış bedeli yöntemiyle kabul edilmiş olmalı.'),
    M('GY:m.47', 'Benzer eşya', 'Aynı eşyadaki kurallar benzer eşya için de geçerlidir; yine en düşük bedel alınır.', 'Marka, kalite ve tanınırlık farkını değerlendir.'),
    M('GY:m.48', 'İndirgeme', 'Türkiye’deki satış fiyatından olağan kâr ve genel giderler, yurt içi taşıma ve sigorta ile vergiler düşülür.', 'Satıcıyla bağı olmayan alıcılara en çok sayıda satılan birim fiyatı bul.'),
    M('GY:m.49', 'Hesaplanmış kıymet', 'Malzeme ve imalat, olağan kâr ve genel gider, giriş yerine kadar taşıma ve sigorta toplanır.', 'Üretici ülke makamının belgesi olmadan uygulanmaz.'),
    M('GY:m.50', 'Son yöntem', 'GK m.26’daki esaslara gönderme yapar.'),
    M('GY:m.51', 'Eklemelerin hesabı', 'Bedava taşıma, posta ve kargo, mesafeye göre navlun paylaştırma ve belgesi olmayan navlun ile sigorta (%10 ve %3) burada düzenlenir.', '%10 ve %3 için dilekçe, talep ve vergi kaybı olmaması gerekir.'),
    M('GY:m.52', 'Düşmeler', 'Kanundaki listeye gönderme yapar; faiz kuralı satış bedeli dışındaki yöntemlerde de uygulanır.'),
    M('GY:m.53', 'İstisnai kıymetle beyan', 'Tutarı sonradan belli olacak unsurlarda önce eldeki belgeyle, sonra tamamlayıcı beyanla işlem yapılır.', 'Muhasebe kaydını izleyen ayın 26’sı kritik gündür.'),
    M('GY:m.54', 'Veri taşıyıcıları', 'Bilgisayarda kullanılacak veri yüklü taşıyıcıda yalnız taşıyıcının değeri alınır; verinin değeri ayırt edilebilmelidir.', 'Entegre devre, yarı iletken, ses ve video kayıtları bu kuralın dışındadır.'),
    M('GY:m.55', 'İlişki ne zaman vardır?', 'Sekiz hâl sayılmıştır. Tek distribütörlük, bunlara uymadıkça ilişki sayılmaz.', 'En az %5 ortak pay kuralını ve aile bağını sor.'),
    M('GY:m.56', 'Royalti ve lisans', 'Royalti, eşyayla ilgiliyse ve satış koşuluysa eklenir. Marka için ayrı şartlar vardır.', 'Lisans sözleşmesini satış sözleşmesiyle birlikte oku.'),
    M('GY:m.57', 'Kur', 'Konvertibl olmayan paralarda Merkez Bankasının bilgi amaçlı kur listesi kullanılır.'),
    M('GY:m.115', 'Fatura', 'Faturada bulunması gereken bilgiler: taraflar, ödeme ve teslim şartı, tanım, miktar, birim fiyat ve diğerleri.', 'Eksik bilgi, şüphe için ilk işaret olabilir.'),
    M('GY:m.120', 'Kıymet Bildirim Formu', 'Kıymeti oluşturan unsurların beyan edildiği, Yönetmeliğin 16 numaralı ekindeki formdur.', 'İlişki, royalti ve yardım satırlarını faturayla karşılaştır.'),
    M('GY:m.375', 'Dahilde işleme ürünü', 'Serbest dolaşıma girecek işlem görmüş ürünün kıymeti için dört yol vardır; seçim ilgilinindir.'),
    M('GY:m.403', 'Hariçte işleme ürünü', 'Dönüşteki taşıma, işleme maliyetine katılır; giriş yerinden sonraki taşıma katılmaz.'),
    M('GY:m.587', 'Eşyanın teminatla çekilmesi', 'Uyuşmazlık ya da kıymet araştırması sürerken vergi farkı teminata bağlanarak eşya çekilebilir.', 'Araştırma bir yılda bitmezse eldeki verilerle sonuçlandırılır.'),
  ] },
  { grup: 'Royalti tebliği (Gümrük Kıymeti, Seri No: 2)', maddeler: [
    M('KIYMET:m.5', 'İki şart', 'Royalti eşyayla ilgili olmalı ve satış koşulu olarak ödenmeli.'),
    M('KIYMET:m.6', 'Eşyayla ilgili olma', 'Patent, tasarım, marka ve telif için ayrı ölçüler verir.'),
    M('KIYMET:m.7', 'Satış koşulu olma', 'Beş işaretten biri bile varsa ödeme satış koşulu sayılır.', 'Temel soru: Alıcı, royaltiyi ödemeden bu eşyayı alabilir miydi?'),
    M('KIYMET:m.8', 'Marka', 'Marka royaltisi için üç şarttan birinin bulunması yeter.'),
    M('KIYMET:m.9', 'Çoğaltma hakkı', 'Türkiye’de çoğaltma hakkı bedeli eklenmez.'),
    M('KIYMET:m.11', 'Royaltinin beyanı', 'Tutar belliyse ithalatta, sonradan belli olacaksa istisnai kıymetle beyan edilir. Dönemsel beyan için izin gerekir.'),
  ] },
  { grup: 'Diğer kanunlar', maddeler: [
    M('KDV:m.21', 'İthalatta KDV matrahı', 'KDV, gümrük kıymetine ithalatta ödenen vergiler ve tescile kadar yapılan diğer giderler eklenerek hesaplanır.', 'Gümrük kıymetine girmeyen bir gider KDV matrahına girebilir.'),
    M('5607:m.3', 'Kaçakçılık suçları', 'Eşyayı aldatıcı işlem ve davranışlarla, vergilerini kısmen ya da tamamen ödemeden ülkeye sokmak suçtur.', 'Sahte ya da çifte faturada yalnız vergi farkıyla yetinilmez; adli yön ayrıca değerlendirilir.'),
  ] },
]);

const G = (no, ad, ozet) => Object.freeze({ no, ad, ozet });
export const GENELGELER = Object.freeze([
  G('2012/29', 'Gümrük kıymetinin belirlenmesi ve araştırılması', 'Satış bedelinin ne zaman bırakılacağını, 45 günlük cevap süresini ve yurt dışı araştırmasını anlatır. Kıymet şüphesinde ana genelgedir.'),
  G('2021/27', 'Kıymet tespitinde gerekçe', 'Hangi yöntemin neden kullanıldığının nasıl yazılacağını Danıştay kararlarıyla gösterir.'),
  G('2001/38', 'İskontolar', 'Peşin ödeme ve miktar iskontosunun hangi şartlarla kabul edileceği.'),
  G('2002/36', 'Komisyonlar', 'Satın alma, satış ve banka teyit komisyonlarının ayrımı.'),
  G('2011/48', 'Kıymet unsurları ve KDV', 'Gümrüğe beyan edilmeyen royaltinin KDV’si vergi dairesine ödenmişse ne yapılacağı.'),
  G('2015/17', 'Doğrudan satış', 'Katlı satış sistemlerinde yurt dışına giden “bonus” ödemelerinin kıymete eklenmesi.'),
  G('2009/73', 'Sinema ve televizyon filmleri', 'Gösterim için gelen dolu filmlerde royaltinin kıymete girmemesi.'),
  G('2023/8', 'İstisnai kıymet başvurusu', 'Başvurunun Tek Pencere üzerinden 1093 kodlu formla yapılması.'),
  G('2014/11', 'İstisnai kıymet sözleşmesinde damga vergisi', 'Belli para içermeyen sözleşmenin damga vergisine tabi olmaması.'),
  G('2008/13', 'Kıymet esaslı gözetimde peşin royalti', 'Gözetim kıymetine ulaşmak için peşin royalti beyan edilmesine dikkat çeker.'),
  G('2019/1', 'Kıymet esaslı gözetim', 'Kıymetin yurt dışı gider beyanıyla gözetim kıymetine tamamlanması.'),
  G('2021/13', 'Kıymet esaslı gözetim: dava sonrası', '2019/1 sayılı Genelgenin 3. maddesini değiştirir.'),
  G('2025/6', 'Muafiyet kapsamındaki eşya ve taşıtlar', 'GK m.167 kapsamında gelen taşıt ve eşyanın kıymeti, amortisman ve %2, %5 navlun.'),
  G('2022/12', 'Distribütör dışındaki araç ithalatı', 'Aranacak belgeler, distribütörden bilgi alma ve donanım kontrolü.'),
  G('2017/11', 'İkincil işlem görmüş ürünler', 'Dahilde işlemede ikincil ürünün kıymeti.'),
  G('2009/5', 'İcradan satılan eşya', 'Vergiye icradaki ihale bedeli değil, kanuna göre bulunan kıymet esas alınır.'),
  G('2009/9', 'Kısmi muafiyetli geçici ithalat', 'Aylık %3 verginin kıymeti serbest dolaşımdaki usulle bulunur.'),
  G('2018/23', 'İhracatta kıymet araştırması', 'Son 12 ayın ortalamasının %20 altı ve üstü arasında araştırma yapılmaz.'),
]);
