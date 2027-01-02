// 2024–2026 KDV kayıtlarının ikinci düzeltme paketi (02.01.2027): kitap, kıymetli taş, araç, ilaç, LPG ve öteki eşya.
// Kaynak ve karşılaştırma: kaynak/2026/kdv-esya-2024-2026.md. Satır biçimi data/ithalat-otv-kdv.js ile aynıdır. 2027 kayıtları ayrı dosyalardadır.
const secim = (not, ...s) => Object.freeze({ secim: s.map(([oran, etiket]) => ({ oran, etiket })), not });
const ozel = mesaj => Object.freeze({ ozel: mesaj });
const GENEL = ['20', 'Genel oran (başka indirim veya istisna yoksa)'];
const ELLE = ' KDV’yi elle girin.';
const YIRMI = ' genel oran %20 uygulanır.' + ELLE;

const KITAP = 'KDV Kanunu m.16/1-a ve m.13/n · KDV Genel Uygulama Tebliği II/B-17.1', ISTISNA = 'KDV Kanunu m.16/1-a ve m.17/4-g';
const POSET = '1117 sayılı Kanuna göre poşetle satılanlarda';
const TAS = ozel('Yalnız Türkiye’de kurulu borsalarda işlem görmek üzere ithal edilen elmas, pırlanta, yakut, zümrüt, topaz, safir, zebercet ve inci KDV’den istisnadır. Başka amaçla ithalatta ve sayılmayan taşlarda' + YIRMI);

const ARAC = 'KDV Kanunu m.16/1-a ve m.13/a · KDV Genel Uygulama Tebliği II/B-1.1';
const ISLETME = 'Faaliyeti kısmen veya tamamen deniz, hava veya demiryolu taşıma araçlarının ya da yüzer tesis ve araçların kiralanması veya işletilmesi olan KDV mükellefinin bu amaçla yaptığı ithalat, vergi dairesinden alınan istisna belgesiyle (EK:6A) KDV’den istisnadır. ';
const arac = kapsam => secim(ISLETME + kapsam + ' Özel kullanımda ve belge yoksa genel oran %20 uygulanır.', ['20', 'Genel oran, m.13/a istisnası yoksa']);
const TARIH = ' Kapsam dışı araçlar Tebliğe 31.10.2024’te yazıldı; daha önceki işlemde o tarihteki metni kontrol edin.';
const KUCUK_YAT = '890311 890312 890319 890321 890322 890331 890332 890393 890399100011 890399990011';
const KAPSAM_DISI = '880220001000 880230001000 890510 ' + KUCUK_YAT;

const engelli = ad => ozel(ad + ' yalnız engellilerin eğitimi, mesleği veya günlük yaşamı için özel olarak üretilmişse ithali KDV’den istisnadır. Değilse tıbbi cihaz yönetmeliği kapsamında olduğu belgelenende %10, diğerlerinde genel oran %20 uygulanır.' + ELLE);
const ENGELLI = 'KDV Kanunu m.16/1-a ve m.17/4-s · (II) 22';
const tekstil = ad => secim('Mensucat, vatka veya keçeden mamul ' + ad + ' %10 KDV kapsamındadır. Deri, plastik ve kauçuk gibi başka maddeden mamul olanda genel oran %20 uygulanır. Eşyanın yapıldığı maddeyi doğrulayın.', ['10', 'Mensucat, vatka veya keçeden mamul'], ['20', 'Başka maddeden mamul']);

// Üç yılda da geçerli satırlar.
export const KDV_ESYA = Object.freeze([
  ['271119000011', '20', 'm.1/1-a · (II) 31 yalnız lisanslı dağıtıcının ve ondan alanların teslimini sayar; LPG’nin ithali genel orandadır · GİB özelgesi 11.04.2018, 64597866-130[28]-8878'],
  ['3002', secim('İnsan ve hayvan sağlığı için kullanılan antiserum, immunglobulin, kan, kan ürünü ve aşı ile ruhsatlı ilaç ve belgeli tanı cihazı %10 KDV kapsamındadır. Toksin, mikroorganizma kültürü ve benzerleri ile araştırma ve sanayi gibi sağlık dışı kullanımda genel oran %20 uygulanır.', ['10', 'Sağlık için kullanılan kan ürünü, immunglobulin, ruhsatlı ilaç veya belgeli tanı cihazı'], GENEL), '(II) 17, 18, 20 ve 22 · GİB özelgesi 30.01.2012, B.07.1.GİB.4.34.17.01-KDV 28-336'],
  ['300212000011 300212000013 300241 300242 300290100000', '10', '(II) 17: antiserum, immunglobulin, kan ve aşı · GİB özelgesi 25.10.2011, B.07.1.GİB.4.34.17.01-KDV. 28-1867'],
  // Dayanak “(II) 20” ile başlar: 2024 dosyası “(II) 18” ile başlayan satırları elle girişe çevirir. 18. sıranın önceki metni (dipnot 105) burada hesaba katıldı.
  ['3003 3004', secim('Sağlık Bakanlığınca ruhsatlandırılan veya ithaline izin verilen beşeri tıbbi ürün ile Tarım ve Orman Bakanlığınca ruhsatlandırılan veteriner tıbbi ürün %10 KDV kapsamındadır. Veteriner kozmetiği kapsam dışıdır. Özel tıbbi amaçlı gıda (II) 18’e 15.11.2024’te eklendi. GTİP ruhsat veya izin belgesinin yerine geçmez; belge yoksa genel oran %20 uygulanır.', ['10', 'Ruhsatlı veya ithaline izin verilen ilaç'], ['20', 'Ruhsat veya izin belgesi yok']), '(II) 20 ve 18 · GİB özelgesi 07.07.2011, B.07.1.GİB.4.99.16.02-KDV-28-59'],
  ['330610', secim('Diş macunu %10 KDV kapsamındadır. Karar diş tozunu ayrıca saymaz; tozda genel oran %20 uygulanır.', ['10', 'Diş macunu'], GENEL), '(II) 37'],
  ['400700', secim('Vulkanize kauçuktan iplik %10 KDV kapsamındadır. Aynı kodda ip de yer alır; GİB görüşü yalnız çıplak kauçuk iplik içindir. İp niteliğindeki eşyada genel oran %20 uygulanır.', ['10', 'Vulkanize kauçuktan iplik'], GENEL), '(II) 3 · KDV Sirküleri/60 5.8.1 · GİB özelgesi 16.07.2012, KDV 28-2122'],
  ['4901 490520', ozel('Basılı kitabın ithali KDV’den istisnadır; boyama ve etkinlik kitabında ISBN aranır. ' + POSET + ' ve kitap sayılmayan broşür, katalog ve benzerlerinde' + YIRMI), KITAP + ' · GİB özelgesi 16.04.2021, 39044742-130-346116'],
  ['4902', ozel('Basılı süreli yayının ithali KDV’den istisnadır. ' + POSET + YIRMI), KITAP],
  ['4903', ozel('Yalnız basılı kitap niteliği doğrulanan eşyanın ithali KDV’den istisnadır. Boyama ve etkinlik kitabında ISBN bulunmalıdır. Kitap niteliği taşımayan albümde ve ' + POSET + YIRMI), KITAP],
  ['4904', ozel('Basılı kitap niteliğindeki notanın ithali KDV’den istisnadır. GİB, istisnadan önce kitap veya dergi biçimindeki notayı “kitap ve benzeri yayın” saydı. Diğer notada' + YIRMI), KITAP + ' · (II) 14 · GİB özelgesi 02.04.2012, 130[2011-3-28-19]-441'],
  ['4907', ozel('Damga pulu, tedavüldeki para, 210 sayılı Kanundaki değerli kâğıt, hisse senedi ve tahvil KDV’den istisnadır. Diğerlerinde' + YIRMI), ISTISNA + ' · KDV Genel Uygulama Tebliği II/F-4.7.1'],
  ['9704', ozel('Damga pulu KDV’den istisnadır. Posta pulu ve pozisyondaki diğer eşya istisnada ayrıca sayılmaz; bunlarda' + YIRMI), ISTISNA],
  ['7101 7102 710310 710391 710399000019', TAS, ISTISNA + ' · KDV Genel Uygulama Tebliği II/F-4.7.3'],
  ['8601 8602 8603 8605 8606', arac('Kapsamda yük veya yolcu taşımaya elverişli tren, lokomotif, vagon ve bunların ana motoru sayılır.'), ARAC],
  ['870191100000 870192100000 870193100000 870194100000 870195100000', secim('Yeni zirai ve orman traktörü %10, kullanılmış olanı %1 KDV kapsamındadır. Traktörün yeni mi kullanılmış mı olduğunu seçin.', ['10', 'Yeni traktör'], ['1', 'Kullanılmış traktör']), '(II) 28 · (I) B/9 ve m.1/5 · dipnot 50 ve 52 · GİB özelgesi 22.04.2010, B.07.4.DEF.0.40.10.00-010-2'],
  ['8713', engelli('Taşıyıcı'), ENGELLI + ' · yorum için GİB özelgesi 30.05.2025, E-16432732-130[17-2024-294]-50311'],
  ['902140 902190900014', engelli('Cihaz'), ENGELLI + ' · GİB özelgesi 21.07.2011, B.07.1.GİB.4.34.17.01-KDV.17.4-1060'],
  ['8802', arac('Yük veya yolcu taşıyan uçak ve helikopter kapsamdadır. Eğitim, ilaçlama ve yangın söndürme aracı ile kokpit dışında yolcu kapasitesi olmayan araç kapsam dışıdır.' + TARIH), ARAC],
  ['8901 8902 8904 890520 890590 8906 8907', arac('Yük ve yolcu gemisi, balıkçı gemisi, yüzer tesis ve araç kapsamdadır. Tarak, yangın söndürme ve petrol toplama gemisi, kılavuz ve palamar botu gibi hizmet araçları ile gövde boyu 24 metreye kadar özel tekne ve yat kapsam dışıdır.' + TARIH), ARAC],
  ['8903', arac('Gövde boyu 24 metreyi aşan yatta istisna yalnız kiralama veya işletme faaliyeti içindir. 24 metreye kadar özel tekne ve yat, sürat motoru, yelkenli tekne ve şişme bot kapsam dışıdır.' + TARIH), ARAC],
  ['890800', ozel('Metal hurda ve atığın ithali KDV’den istisnadır. Sökülmek üzere ithal edilen geminin bütün olarak hurda sayıldığına dair GİB görüşü bulunamadı; istisna yoksa' + YIRMI), ISTISNA + ' · KDV Genel Uygulama Tebliği II/F-4.7.2'],
  ['940430', tekstil('uyku tulumu'), '(II) 5 · KDV Sirküleri/60 5.8.3 · GİB özelgesi 24.06.2010, B.07.1.GİB.4.42.16.02-KDV-2/144-15'],
  ['940440 940490', tekstil('yorgan, yatak örtüsü, yastık, minder ve puf'), '(II) 5 · KDV Sirküleri/60 5.8.3 · GİB özelgeleri 12.07.2012, B.07.1.GİB.4.38.15.01-KDV-20-966-103 ve 19.09.2018, 39044742-130[Özelge]-E.837436'],
  ['960629', secim('Kıymetli taş ve madenden olmayan düğme %10 KDV kapsamındadır. Kıymetli taş veya madenden düğmede genel oran %20 uygulanır.', ['10', 'Kıymetli taş veya madenden olmayan düğme'], ['20', 'Kıymetli taş veya madenden düğme']), '(II) 5'],
]);

// Tebliğ bu araçları 31.10.2024’te (52 seri no.lu Tebliğ m.4) açıkça kapsam dışı saydı: 2025 ve 2026’da %20 kendiliğinden gelir.
export const KDV_ARAC_2025 = Object.freeze([
  [KAPSAM_DISI, '20', 'm.1/1-a · ilaçlama uçağı, tarak gemisi, 24 metreye kadar özel tekne ve yat, sürat motoru ve şişme bot KDV Kanunu m.13/a istisnası dışındadır (KDV Genel Uygulama Tebliği II/B-1.1)'],
  ['880260', '20', 'm.1/1-a · uydu, uzay aracı ve fırlatıcı, KDV Kanunu m.13/a istisnasının saydığı yük veya yolcu taşımaya elverişli hava taşıma aracı değildir (KDV Genel Uygulama Tebliği II/B-1.1)'],
]);
// 2024 içinde kural değiştiği için oran kendiliğinden gelmez, sınır tarihi yazılır.
export const KDV_ARAC_2024 = Object.freeze([
  [KAPSAM_DISI, ozel('31.10.2024’ten itibaren bu araç KDV Kanunu m.13/a istisnası dışında sayılır, genel oran %20 uygulanır. Daha önceki ithalatta Tebliğde bu ayrım yazılı değildi: araç kiralayan veya işleten mükellefin istisna belgesi yoksa oran yine %20’dir, belge varsa o tarihteki metni kontrol edin.' + ELLE), ARAC + ' · 52 seri no.lu Tebliğ m.4 (RG 31.10.2024)'],
  ['880260', ozel('Tebliğ 31.10.2024’te istisnayı yük veya yolcu taşımaya elverişli hava taşıma aracıyla sınırladı; uydu, uzay aracı ve fırlatıcı bu tanıma girmez, genel oran %20 uygulanır. Daha önceki ithalatta istisna belgesi yoksa oran yine %20’dir, belge varsa o tarihteki metni kontrol edin.' + ELLE), ARAC + ' · 52 seri no.lu Tebliğ m.4 (RG 31.10.2024)'],
]);
