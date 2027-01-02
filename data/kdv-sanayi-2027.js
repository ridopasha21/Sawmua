// İthalatta KDV · 72–76 ve 78–85. fasıllar. Kaynak ve karşılaştırma: kaynak/2027/kdv-72-85.md.
// 2007/13033 m.1/1-a, (II) 5, 11, 14, 22, 28, 29 + KDV Kanunu m.17/4-g + GİB özelgeleri. Kurallar kdv-tekstil-2027.js ile aynıdır.
import { derle, on, ozelge, sor, yirmi } from './kdv-tekstil-2027.js';

// Otomatik genel oranın yanında görünür: oran kesin sonuç değil, standart ithalatın oranıdır.
const STANDART = ' · standart ithalat; özel koşullar hariç (belgeli tıbbi cihaz: (II) 22) · oran elle değiştirilebilir';
const DISI = 'm.1/1-a, s.1: (I) ve (II) sayılı listelerde yok' + STANDART;
const KIRALAMA = '; finansal kiralama teslimi ayrıdır, (I) B/17', MAKINE = DISI + KIRALAMA;
const L5 = '(II) 5, s.12', L14 = '(II) 14, s.12', L22 = '(II) 22, s.13', L28 = '(II) 28, s.13–16' + KIRALAMA, L29 = '(II) 29, s.16' + KIRALAMA;

// Hurdada indirimli oran değil, istisna vardır; oran seçeneği sunulmaz.
export const KANUN = 'https://www.mevzuat.gov.tr/mevzuatmetin/1.5.3065.pdf';
export const hurda = (kodlar, not, ek = '') => [kodlar, { dayanak: 'KDV Kanunu m.16/1-a, m.17/4-g · KDV Genel Uygulama Tebliği II/F-4.7.2' + ek, not, kaynak: KANUN }];
const HURDA = 'Metal hurda ve atığın ithali KDV’den istisnadır. Eşya hurda veya atık niteliğinde değilse ya da istisnadan vazgeçilmişse genel oran %20 uygulanır. KDV’yi elle girin.';

// Tıbbi cihazın da sınıflandırıldığı kodlar: cetvel tanımı ya da GİB özelgesi gösteriyor. Statü GTİP'ten varsayılmaz.
export const tibbi = kodlar => sor(kodlar, L22, 'Tıbbi cihaz veya vücut dışı (IVD) tanı cihazı yönetmeliği kapsamında olduğu belgelenen cihaz %10 KDV kapsamındadır. ÖTV’ye tabi mallar ve 85.17 pozisyonu 15.11.2024’ten beri bu indirimin dışındadır (9126 sayılı Karar). Belge yoksa genel oran %20 uygulanır.', 'Yönetmelik kapsamında olduğu belgelenen tıbbi cihaz');

export const KDV_SANAYI_SATIR = derle([
  // 72–76, 78–81 · metaller
  yirmi('72 73 74 75 76 78 79 80 81', DISI),
  hurda('7204 7404 7503 7602 7802 7902 8002 810197 810297 810330 810420 810530 810610100012 810610100013 810690100012 810690100013 810830 810931 810939 811020 811100190000 811213 811222 811231000012 811241100000 811252 811261 811292210000 811300400000', HURDA),
  hurda('810430', 'Metal hurda ve atığın ithali KDV’den istisnadır. Kalibrelenmiş torna döküntüsü ve granülün hurda niteliğini doğrulayın; hurda değilse genel oran %20 uygulanır. KDV’yi elle girin.'),
  yirmi('720450', 'm.1/1-a, s.1 · KDV Genel Uygulama Tebliği II/F-4.7.2: hurda metalden elde edilen külçenin ithali istisna değildir' + STANDART),
  sor('761610000011', L5 + ozelge('18.05.2017', '39044742-130-135820'), 'GİB, yalnız kot pantolon ve benzeri giysi için üretilen alüminyum çivi ve vidayı, tekstil sektöründe kullanılmak şartıyla %10 KDV kapsamında saydı. Diğer vida, somun, perçin ve rondelalarda genel oran %20 uygulanır.', 'Yalnız giysi için üretilmiş çivi veya vida'),
  tibbi('761699909019'),
  // 82, 83 · aletler ve adi metalden eşya
  yirmi('82 83', DISI),
  on('821410000012', L14 + ozelge('18.03.2021', '39044742-130-242650')),
  on('830810000011', L5 + ozelge('19.04.2017', '39044742-130-109262')),
  sor('830810000012 830820 830890', L5 + ozelge('11.04.2017', '39044742-130-99602') + ozelge('31.03.2017', '39044742-130-89911'), 'Fermuar, çıtçıt, düğme, kopça, boncuk ve benzerleri %10 KDV kapsamındadır. GİB giyimde kullanılan perçin ve kuşgözünü bu kapsamda saydı, çanta sapındaki ayar aksesuarını saymadı. Eşyanın niteliğini doğrulayın.', 'Giyim için perçin, kuşgözü, boncuk veya benzeri'),
  // 84 · makineler
  yirmi('84', MAKINE),
  sor('841869009919', L28, 'Yalnız süt soğutma tankları %10 KDV kapsamındadır.', 'Süt soğutma tankı'),
  sor('841920', L22, 'Tıbbi cihaz yönetmelikleri kapsamındaki sterilizatör %10 KDV kapsamındadır. Laboratuvar veya veterinerlik için olup yönetmelik dışında kalanda genel oran %20 uygulanır.', 'Tıbbi cihaz yönetmelikleri kapsamındaki sterilizatör'),
  sor('842129800011', L22, 'Tıbbi cihaz yönetmelikleri kapsamındaki diyalizör %10 KDV kapsamındadır. Ürünün belgesini doğrulayın.', 'Tıbbi cihaz yönetmelikleri kapsamındaki diyalizör'),
  tibbi('841410899011 841989989019 842119209000 842240000019 842310900011 842310900019 847982000000 848130990011 848130990019 848180810021'),
  on('842441 842449 842482', L28 + ' · eski kod 8424.81, dipnot 52 (s.23)' + ozelge('14.01.2019', 'E.5526')),
  sor('842820209000 842820809000', L28, 'Yalnız tarımda kullanılmak üzere özel olarak imal edilmiş pnömatik elevatör ve konveyörler %10 KDV kapsamındadır.', 'Tarım için özel imal edilmiş elevatör veya konveyör'),
  on('842890710000', L28),
  sor('842890909000', L28 + ozelge('18.07.2012', 'B.07.4.DEF.0.15.10.00-005-14'), 'Yalnız zirai traktörler için hidrolik kaldırıcılar %10 KDV kapsamındadır. Tarım dışında kullanılmak üzere imal edilende genel oran %20 uygulanır.', 'Zirai traktör için hidrolik kaldırıcı'),
  on('842952100000 842952900011 842959001011', L29),
  on('843210 843221 843229 843231 843239 843241 843242 843320 843330 843340 843351 843352 843353 843359 843360 843390 8434 843610', L28),
  yirmi('843280', MAKINE + ozelge('26.05.2010', 'KDV-2010/107-1270/-14')),
  sor('843680900000', L28 + ozelge('09.10.2017', '43456486-130[28]-7'), 'Yalnız otomatik yalak, arıcılık makineleri ve mekanik hayvan kırkma makinesi %10 KDV kapsamındadır. GİB hayvan kaşıma makinesine ve gübre makinesine genel oranı uyguladı.', 'Otomatik yalak, arıcılık makinesi veya hayvan kırkma makinesi'),
  on('8447 845210 845221 845229 8458 8459', L29),
  sor('847050', '(II) 11, s.12', 'Yalnız 3100 sayılı Kanun kapsamındaki ödeme kaydedici cihazlar %10 KDV kapsamındadır.', '3100 sayılı Kanun kapsamında ödeme kaydedici cihaz'),
  sor('847290809011', L14, 'Kalemtıraş %10 KDV kapsamındadır. Büro tipi kalem açma cihazının kalemtıraş sayıldığını doğrulayın.', 'Kalemtıraş'),
  // 85 · elektrikli makine ve cihazlar
  yirmi('85', MAKINE),
  sor('850980000018', '(II) 37, s.18', 'Diş fırçası, elektrikli olsa da %10 KDV kapsamında olabilir. Diğer ev cihazlarında genel oran %20 uygulanır.', 'Elektrikli diş fırçası'),
  tibbi('851310009000 853669900018'),
  on('851020000012', L28),
  hurda('8549', 'Metal hurda ve atığın ithali KDV’den istisnadır. GİB, altın, gümüş, paladyum ve bakır içeren ve bu maddeleri ayrıştırılamayan hurda baskı devre kartını istisna dışında saydı. Eşyanın niteliğini doğrulayın; istisna yoksa genel oran %20 uygulanır. KDV’yi elle girin.', ozelge('30.04.2026', 'E-84974990-130-262001')),
]);

export const sanayiKdv2027 = d => KDV_SANAYI_SATIR.find(([onek]) => d.startsWith(onek))?.[1] ?? null;
