// İthalatta KDV · 39, 40, 44–49 ve 66–71. fasıllar. Kaynak ve karşılaştırma: kaynak/2027/kdv-39-71.md.
// 2007/13033 m.1/1-a, (II) 3–6, 8, 13, 14, 18, 22 + KDV Kanunu m.13/n, m.17/4-g, m.23/e ve g + GİB özelgeleri. Kurallar kdv-tekstil-2027.js ile aynıdır.
import { derle, on, ozelge, sor, yirmi } from './kdv-tekstil-2027.js';
import { KANUN, hurda, tibbi } from './kdv-sanayi-2027.js';

const S = ' · KDV Sirküleri/60 ';
const SONU = ' · standart ithalat; özel koşullar hariç (belgeli tıbbi cihaz: (II) 22';
const ELLE = ') · oran elle değiştirilebilir';
const YOK = 'm.1/1-a, s.1: (I) ve (II) sayılı listelerde yok';
const DISI = YOK + SONU + ELLE, PLASTIK = YOK + SONU + '; ilaç etkin maddesi: (II) 18' + ELLE;
const gerekce = ek => YOK + ek + SONU + ELLE;
const L4 = '(II) 4–5, s.12', L6 = '(II) 4 ve 6-a, s.12', L8 = '(II) 8, s.12' + S + '5.8.6', L14 = '(II) 14, s.12', L18 = '(II) 18, s.12–13';
const TABAKA = ozelge('22.02.2017', '37009108-130-15408');

// Oran yerine kanundaki istisna açıklanır; hangi durumda vergi çıktığı kullanıcıya bırakılır.
const istisna = (kodlar, dayanak, not) => [kodlar, { dayanak, not, kaynak: KANUN }];
const HURDA = tur => tur + ' hurda ve atığın ithali KDV’den istisnadır. Eşya hurda veya atık niteliğinde değilse ya da istisnadan vazgeçilmişse genel oran %20 uygulanır. KDV’yi elle girin.';
const etkin = kodlar => sor(kodlar, L18 + ozelge('08.09.2014', '39044742-KDV.28-2169'), 'Beşeri tıbbi ürünün etkin maddesi veya bunun hammaddesi olduğu Sağlık Bakanlığı yazısıyla belgelenen madde %10 KDV kapsamındadır. Belge yoksa genel oran %20 uygulanır.', 'Sağlık Bakanlığı yazısıyla belgelenen etkin madde veya hammaddesi');
const kaplama = (kodlar, ek = '') => sor(kodlar, L6 + TABAKA + ek, 'Mensucat, vatka veya keçe üzerine kaplanmış olanlar ile deri ve kösele taklidi levhalar %10 KDV kapsamındadır. Mensucat içermeyen plastik veya kauçuk tabakada ve cam ya da metal lifinden mensucatta genel oran %20 uygulanır.', 'Mensucat, vatka veya keçe mesnetli ya da deri, kösele taklidi');

const TAS = 'Türkiye’de kurulu borsalarda işlem görmek üzere ithal edilen elmas, pırlanta, yakut, zümrüt, topaz, safir, zebercet ve inci KDV’den istisnadır. Başka amaçla ithalatta ve sayılmayan taşlarda genel oran %20 uygulanır. KDV’yi elle girin.';
const KITAP = 'KDV Kanunu m.16/1-a, m.13/n', KITAP_TEBLIG = KITAP + ' · KDV Genel Uygulama Tebliği II/B-17.1';
const DUSUM = 'KDV Kanunu m.23/e ve g · KDV Genel Uygulama Tebliği III/A-4.2';
const ozelMatrah = (kodlar, not, ek = '') => [kodlar, { dayanak: 'm.1/1-a, s.1 · ' + DUSUM + ek,
  not: 'Genel oran %20’dir. ' + not + ' Oranı seçmek matrahı değiştirmez; düşülecek tutar varsa matrahı elle girin.',
  secenekler: [{ percent: '20', label: 'Genel oran (matrahı ayrıca kontrol edin)' }] }];

export const KDV_MALZEME_SATIR = derle([
  // 39 · plastikler
  yirmi('39', PLASTIK),
  etkin('39059990 391390001000 391390009000'),
  hurda('3915', HURDA('Plastik'), ozelge('26.12.2013', '45404237-130[I.13.168]-338')),
  yirmi('3917', DISI + ozelge('01.10.2014', '16700543-130-38')),
  sor('391810100011 391810100012 391890000000', '(II) 4 ve 9, s.12' + ozelge('11.04.2014', '93767041-130[28-2013/142]-44'), 'Mensucat, vatka veya keçe üzerine kaplanmış yer kaplaması %10 KDV kapsamındadır. Böyle bir mesnedi olmayan plastik kaplamada genel oran %20 uygulanır.', 'Mensucat, vatka veya keçe mesnetli yer kaplaması'),
  kaplama('3921'),
  yirmi('392310 392321 392329', gerekce(ozelge('27.07.2016', '50426076-130[28-2015/20-1248]-124') + '; aseptik dolum torbası 01.04.2022’den beri listede sayılmaz')),
  tibbi('392329900019 392490000019 392690979010 392690979012'),
  sor('392610000000', L14, 'Cetvel, gönye, iletki, pergel, silgi ve kalemtıraş %10 KDV kapsamındadır. Diğer okul ve büro malzemesinde genel oran %20 uygulanır.', 'Cetvel, gönye, iletki, pergel, silgi veya kalemtıraş'),
  sor('392620000012', '(II) 5 ve 22, s.12–13', 'Mensucat üzerine plastik kaplanmış eldiven ile tıbbi cihaz yönetmeliği kapsamında olduğu belgelenen eldiven %10 KDV kapsamındadır. Diğer plastik eldivende genel oran %20 uygulanır.', 'Mensucat esaslı veya belgeli tıbbi eldiven'),
  sor('392620000019', L4 + ozelge('23.07.2012', 'KDV. 28-2222'), 'Plastik emdirilmiş, sıvanmış veya kaplanmış mensucattan giyim eşyası %10 KDV kapsamındadır. Mensucat içermeyen plastikten olanda genel oran %20 uygulanır.', 'Mensucat esaslı giyim eşyası'),
  sor('392690979024', L4 + ozelge('20.06.2016', '39044742-KDV 28-83369'), 'Mensucattan veya mensucat üzerine plastik kaplanmış kılıf %10 KDV kapsamındadır. Yalnız plastikten kılıfta genel oran %20 uygulanır.', 'Mensucat esaslı kılıf'),
  sor('392690979029', '(II) 5 ve 22, s.12–13' + ozelge('23.01.2017', '39044742-130-21171') + ozelge('20.06.2016', '39044742-KDV 28-83369'), 'Plastik boncuk, mensucat esaslı kılıf ve benzeri eşya ile tıbbi cihaz yönetmeliği kapsamında olduğu belgelenen cihaz %10 KDV kapsamındadır. GİB suluk, biberon ve burun sallıkta genel oranı uyguladı.', 'Boncuk, mensucat esaslı kılıf veya belgeli tıbbi cihaz'),
  // 40 · kauçuk
  yirmi('40', DISI),
  hurda('400400000019', HURDA('Lastik ve kauçuk')),
  hurda('400400000013', 'Lastik ve kauçuk hurda ve atığının ithali KDV’den istisnadır. İşlem sonucunda hurda niteliğini kaybedip mamul niteliğinde hammaddeye dönüşmüş toz ve granülde ya da istisnadan vazgeçilmişse genel oran %20 uygulanır. Hurdanın yalnız boyutunun küçültülmesi istisnayı kaldırmaz. KDV’yi elle girin.', ' ve I/C-2.1.3.3.4'),
  hurda('401700001012', HURDA('Lastik ve kauçuk')),
  hurda('401220', 'Hurda niteliğindeki lastiğin ithali KDV’den istisnadır. Kullanılmaya elverişli lastikte genel oran %20 uygulanır. KDV’yi elle girin.'),
  sor('400700000000', '(II) 3, s.12' + S + '5.8.1' + ozelge('16.07.2012', 'KDV 28-2122'), 'Vulkanize kauçuktan iplik %10 KDV kapsamındadır. Aynı kodda ip de yer alır; GİB görüşü yalnız çıplak kauçuk iplik içindir. İp niteliğindeki eşyada genel oran %20 uygulanır.', 'Vulkanize kauçuktan iplik'),
  sor('400690004000', '(II) 3, s.12' + S + '5.8.1', 'Sirküler vulkanize edilmiş kauçuktan ipliği %10 KDV kapsamında sayar. Bu kod vulkanize edilmemiş kauçuktandır. İplik niteliğini doğrulayın.', 'Kapsamı doğrulanan kauçuk iplik'),
  kaplama('400811 400819 400829009000', ozelge('29.09.2011', 'KDV. 28-1665')),
  sor('400821900000', '(II) 4, 6-a ve 7, s.12' + ozelge('02.06.2010', 'KDV 28-155') + ozelge('10.11.2010', 'KDV-28-45'), 'Ayakkabı aksamı imalinde kullanılan suni kösele ve mensucat mesnetli levha %10 KDV kapsamındadır. Diğer kauçuk levhada genel oran %20 uygulanır.', 'Ayakkabı için suni kösele veya mensucat mesnetli levha'),
  tibbi('392690979026 401410000000 401490000013 401490000014 401490000015 401490000019 401519000019 401700009911'),
  sor('401512', '(II) 22, s.13', 'Bu alt pozisyon tıp, cerrahi, dişçilik ve veterinerlik eldivenlerini kapsar. Tıbbi cihaz yönetmeliği kapsamında olduğu belgelenen eldiven %10 KDV kapsamındadır. Yalnız veterinerlik için olan ve yönetmelik dışında kalan eldivende genel oran %20 uygulanır.', 'Yönetmelik kapsamında olduğu belgelenen tıbbi eldiven'),
  sor('401590000000', L4, 'Mensucat esaslı giyim eşyası %10 KDV kapsamındadır. Yalnız kauçuktan olanda genel oran %20 uygulanır.', 'Mensucat esaslı giyim eşyası'),
  on('401692000000', L14 + ': silgi'),
  // 44–47 · ağaç, mantar, hasır, kâğıt hamuru
  yirmi('44 45 46 47', DISI),
  yirmi('442110000000', gerekce(ozelge('21.11.2025', 'E-16432732-130[28-2025-258]-112504'))),
  tibbi('442191000011 442199990011'),
  sor('460211009000 460212009000 460219909000 460290009000', L8, 'Her maddeden el çantası ve benzeri çanta %10 KDV kapsamındadır. Sepet ve diğer örme eşyada genel oran %20 uygulanır.', 'Çanta'),
  hurda('4707', HURDA('Kâğıt'), ozelge('21.11.2011', 'B.07.1.GİB.4.33.15.01-2010-701-53-95')),
  // 48 · kâğıt
  yirmi('48', DISI),
  on('4801', '(II) 13, s.12'),
  sor('4802', '(II) 13, s.12' + ozelge('01.10.2018', 'E.873308'), '48.02 pozisyonunda yalnız baskı ve yazı kâğıtları %10 KDV kapsamındadır. GİB cetvelde “Diğerleri” satırında kalan kâğıda genel oranı uyguladı.', 'Baskı veya yazı kâğıdı'),
  on('480255151000 480255251000 480255301000 480255901000 480256801000 480257001000 480258101000 480258901000', '(II) 13, s.12: cetvelde “Baskı ve yazı kağıtları”' + ozelge('26.05.2015', '39044742-KDV.28-56622')),
  yirmi('481190001000', gerekce(ozelge('20.05.2014', '39044742-KDV.28-1393'))),
  tibbi('481890100000'),
  on('482010900011', L14 + ': okul defteri'),
  sor('482020000000', L14, 'Okul defteri %10 KDV kapsamındadır. Müsvedde defterinin okul defteri niteliğini doğrulayın.', 'Okul defteri'),
  // 49 · basılı yayınlar
  yirmi('49', DISI),
  istisna('4901 490520000000', KITAP_TEBLIG + ' · 2007/13033 (II) 14, s.12' + ozelge('16.04.2021', '39044742-130-346116'), 'Basılı kitabın ithali KDV’den istisnadır; boyama ve etkinlik kitabında ISBN aranır. Yaprak test, katalog ve broşür gibi yayın kitap sayılmaz. İstisna dışındaki eşya “kitap ve benzeri yayın” niteliğindeyse (II) 14 gereği %10, değilse %20 uygulanır. 1117 sayılı Kanuna göre poşetle satılanlarda genel oran %20 uygulanır. KDV’yi elle girin.'),
  istisna('490300', KITAP_TEBLIG + ' · 2007/13033 (II) 14, s.12', 'Yalnız basılı kitap niteliği doğrulanan eşyanın ithali KDV’den istisnadır. Boyama ve etkinlik kitabında Uluslararası Standart Kitap Numarası (ISBN) bulunmalıdır. İstisna dışındaki eşya “kitap ve benzeri yayın” niteliğindeyse (II) 14 gereği %10, değilse %20 uygulanır. 1117 sayılı Kanuna göre poşetle satılanlarda genel oran %20 uygulanır. KDV’yi elle girin.'),
  istisna('4902', KITAP, 'Basılı süreli yayının ithali KDV’den istisnadır. Süreli yayın sayılmayan eşyada oranı niteliğine göre belirleyin. 1117 sayılı Kanuna göre poşetle satılanlarda genel oran %20 uygulanır. KDV’yi elle girin.'),
  istisna('490400000000', KITAP + ' · 2007/13033 (II) 14, s.12' + ozelge('02.04.2012', '130[2011-3-28-19]-441'), 'Basılı kitap niteliğindeki nota KDV’den istisnadır. GİB, istisnadan önce kitap veya dergi biçimindeki notayı “kitap ve benzeri yayın” saydı. İstisna dışındaki eşya “kitap ve benzeri yayın” niteliğindeyse (II) 14 gereği %10, değilse %20 uygulanır. 1117 sayılı Kanuna göre poşetle satılanlarda genel oran %20 uygulanır. KDV’yi elle girin.'),
  istisna('4907', 'KDV Kanunu m.16/1-a, m.17/4-g · KDV Genel Uygulama Tebliği II/F-4.7.1', 'Damga pulu, tedavüldeki para, 210 sayılı Kanundaki değerli kâğıt, hisse senedi ve tahvil KDV’den istisnadır. Diğerlerinde genel oran %20 uygulanır. KDV’yi elle girin.'),
  sor('49119900', L14, 'Kitap benzeri basılı yayın %10 KDV kapsamındadır, basılı kitap ise KDV Kanunu m.13/n ile istisnadır. Diğer matbu eşyada genel oran %20 uygulanır.', 'Kitap benzeri yayın'),
  // 66–69 · şemsiye, tüy, taş, seramik
  yirmi('66 67 68 69', DISI),
  tibbi('660200000000 680423000019 681519000000 690911000011 690919000011'),
  sor('681512000000', '(II) 4, s.12', 'Karar dokumaya elverişli maddelerden mensucatı sayar, karbon elyaf ayrıca sayılmaz. GİB metal ve cam lifinden mensucatı kapsam dışında bıraktı. Karbon elyaf için görüş bulunamadı.', 'Kapsamı doğrulanan mensucat'),
  // 70 · cam
  yirmi('70', DISI),
  hurda('700100100000', HURDA('Cam'), ozelge('23.09.2024', 'E-36062021-130[2024-KDV-ÖZE/34]-107581')),
  hurda('701962100000', HURDA('Cam')),
  tibbi('701510000000 7017'),
  on('701810110000 701810190000', '(II) 5, s.12: boncuk' + ozelge('14.02.2017', '39044742-130-45280')),
  sor('701810', '(II) 5, s.12', 'Boncuk ve benzerleri %10 KDV kapsamındadır. Taklit inci ve taşın boncuk niteliğini doğrulayın.', 'Boncuk'),
  yirmi('701890100011 701890100012', gerekce(ozelge('10.04.2017', '39044742-130-98026'))),
  yirmi('7019', gerekce('; cam lifinden mensucat (II) 4 kapsamı dışında' + TABAKA)),
  // 71 · kıymetli taş ve metaller
  yirmi('71', DISI),
  istisna('7101 7102 710310 710391 710399000019', 'KDV Kanunu m.16/1-a, m.17/4-g', TAS),
  istisna('7106 7108', 'KDV Kanunu m.16/1-a, m.17/4-g · KDV Genel Uygulama Tebliği II/F-4.7.1; özel matrah için III/A-4.2', 'Külçe altın ve külçe gümüşün ithali KDV’den istisnadır. Külçe sayılmayan pudra, tel, levha ve benzerlerinde genel oran %20 uygulanır. Oran ile matrah ayrıdır: külçe bedeli kendiliğinden düşülmez, gümüş içeren eşyada özel matrahı ayrıca kontrol edin. KDV’yi elle girin.'),
  hurda('7112', 'Metal hurda ve atığın ithali KDV’den istisnadır. GİB, içindeki değerli metal ayrıştırılamayan devre kartı ve maden atığını istisna dışında saydı; kül ve karışık atıkta eşyanın niteliğini doğrulayın. İstisna yoksa ya da istisnadan vazgeçilmişse genel oran %20 uygulanır. Oran ile matrah ayrıdır: külçe bedeli kendiliğinden düşülmez; ziynet, sikke veya gümüş eşya için özel matrah koşullarını kontrol edin. KDV’yi elle girin.', '; özel matrah için m.23/e ve III/A-4.2' + ozelge('30.04.2026', 'E-84974990-130-262001')),
  // Oran tektir, matrah ayrıca incelenir. Oranı seçmek matrahı düşürmez.
  ozelMatrah('711319000011 711319000012', 'Altın ziynette külçe altın bedeli KDV matrahına girmez (m.23/e).'),
  ozelMatrah('711419000011 711590000021', 'Altın eşya ziynet niteliğindeyse külçe altın bedeli KDV matrahına girmez (m.23/e). Ziynet olmayan altın eşyada matrah genel kurala göre bulunur.'),
  ozelMatrah('711311 711411 711590000022', 'Gümüşten mamul veya gümüş içeren eşyada külçe gümüş bedeli KDV matrahına girmez (m.23/g, Tebliğ III/A-4.2.2).'),
  ozelMatrah('711810', 'Bu alt pozisyon altın parayı kapsamaz. Gümüş sikkede külçe gümüş bedeli KDV matrahına girmez (m.23/g, Tebliğ III/A-4.2.2); diğer metallerde matrah genel kurala göre bulunur.', ozelge('05.03.2012', 'KDV.17.4-834')),
  ozelMatrah('711319000019 711419000019 711590000029', 'Platin ve diğer kıymetli metallerde matrah genel kurala göre bulunur. Eşya altın içeren ziynetse veya gümüş içeriyorsa özel matrah koşulunu ayrıca doğrulayın (m.23/e ve g).'),
  yirmi('711320000000 711420000000', gerekce('; altın içeren ziynette veya gümüş içeren eşyada özel matrahı ayrıca kontrol edin (KDV Genel Uygulama Tebliği III/A-4.2), külçe bedeli kendiliğinden düşülmez')),
  istisna('711890000000', 'KDV Kanunu m.16/1-a, m.17/4-g, m.23/e ve g · KDV Genel Uygulama Tebliği II/F-4.7.1, III/A-4.2', 'Tedavüldeki para KDV’den istisnadır. Sikke altın ve gümüşte genel oran %20 uygulanır; külçe bedeli matraha girmez, ama kendiliğinden düşülmez, matrahı da siz düzeltin. KDV’yi elle girin.'),
  yirmi('7116', gerekce('; kıymetli taş bedeli ithalatta matrahtan düşülmez, III/A-4.8’deki özel matrah yalnız borsa üyeleri arasındaki teslim içindir')),
  yirmi('7117', gerekce(ozelge('10.04.2017', '39044742-130-98096') + ozelge('19.04.2017', '39044742-130-108915') + ozelge('27.02.2017', '39044742-130-56737'))),
]);

export const malzemeKdv2027 = d => KDV_MALZEME_SATIR.find(([onek]) => d.startsWith(onek))?.[1] ?? null;
