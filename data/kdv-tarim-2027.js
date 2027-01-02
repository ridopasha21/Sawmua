// İthalatta KDV · gıda ve tarımda kalan kodlar (01.06, 05, 06, 12–15, 22–24, 99 ve tek tük kodlar). Kaynak ve karşılaştırma: kaynak/2027/kdv-tarim.md.
// 2007/13033 m.1/1-a ve m.1/3, (I) A/1–4, 10, 11, 18, 19 ve B/2, 3, 5, 7, (II) 1, 18, 19 + KDV Kanunu m.13/ı ve m.16/1-b + GİB özelgeleri. Kurallar kdv-tekstil-2027.js ile aynıdır.
import { derle, ozelge, yirmi } from './kdv-tekstil-2027.js';
import { KANUN } from './kdv-sanayi-2027.js';

const YOK = 'm.1/1-a, s.1: (I) ve (II) sayılı listelerde yok', ELLE = ' · oran elle değiştirilebilir';
const SONU = ' · standart ithalat; özel koşullar hariç' + ELLE;
const BITKI_SONU = ' · standart ithalat; özel koşullar hariç (belgeli ilaç etkin maddesi: (II) 18–20; KDV Kanunu m.13/ı’da sayılan yem)' + ELLE;
const DISI = YOK + SONU, gerekce = ek => YOK + ek + SONU;
const A1 = '(I) A/1-a, s.4', A4 = '(I) A/4, s.4', A10 = '(I) A/10, s.4', A11 = '(I) A/11, s.4', A18 = '(I) A/18, s.4';
const B2A = '(I) B/2-a, s.4', B2B = '(I) B/2-b, s.4', B3 = '(I) B/3, s.5', B5 = '(I) B/5, s.5', B7 = '(I) B/7, s.5';

const bir = (kodlar, dayanak) => [kodlar, { oran: '1', dayanak }];
const on = (kodlar, dayanak) => [kodlar, { oran: '10', dayanak }];
const sec = (kodlar, dayanak, not, ...s) => [kodlar, { dayanak, not, secenekler: s.map(([percent, label]) => ({ percent, label })) }];
const GENEL = ['20', 'Genel oran (başka indirim veya istisna yoksa)'];
const sorBir = (kodlar, dayanak, not, etiket) => sec(kodlar, dayanak, not + ' Diğerlerinde genel oran %20 uygulanır.', ['1', etiket], GENEL);

// Kod 2027'de açıldı: bağlı olduğu listenin bütünü %1 olduğu için yalnız o oran sunulur, kendiliğinden gelmez.
const yeni = (kodlar, dayanak, not) => sec(kodlar, dayanak, 'Kod 2027’de açıldı veya tanımı değişti; oran bu yüzden kendiliğinden gelmez. ' + not, ['1', 'Listedeki gıda']);

const hayvan = (kodlar, adlar, etiket) => sorBir(kodlar, A1 + ozelge('29.03.2017', '18008620-130[2016-701-53]-15520'), 'A/1-a bu alt pozisyondan yalnız şunları sayar: ' + adlar + '.', etiket);
const sperma = (kodlar, ek) => sorBir(kodlar, B7 + ozelge('10.02.2012', 'B.07.1.GİB.4.06.17.01-130[2011-4-28-48]-196'), 'Suni döllenme için dondurulmuş hayvan sperması %1 KDV kapsamındadır.' + ek, 'Suni döllenme için dondurulmuş sperma');
const fidan = (kodlar, ek = ozelge('15.07.2011', 'B.07.1.GİB.4.33.15.01-2010-701-35-36')) => sorBir(kodlar, B5 + ek, 'Tarım ve Orman Bakanlığınca sertifikalandırılan tohumluk ve fidan %1 KDV kapsamındadır. GİB, sertifikasız süs bitkisi ve lavanta fidesinde genel oranı uyguladı.', 'Sertifikalı tohumluk veya fidan');
const tohum = (kodlar, ek = '') => sorBir(kodlar, B5 + ' · ' + A10 + ozelge('17.08.2010', 'B.07.1.GİB.4.34.17.01-KDV 28-301') + ek, 'Tarım ve Orman Bakanlığınca sertifikalandırılan tohumluk %1 KDV kapsamındadır. Sebze ve meyve tohumu dışındaki sertifikasız tohum listede ayrıca sayılmaz.', 'Sertifikalı tohumluk');
const BITKI = '12. fasılda yalnız A/10’da sayılanlar %1’dir: sebze ve meyveler, bunların tohum, çekirdek ve sporları, nane, şeker kamışı, pamuk tohumu ve çiğiti, yağlı tohum ve meyvelerin un ve kaba unları. Ürünün gıda olarak kullanılabilmesi tek başına yetmez. Sertifikalı tohumluk (I) B/5’te %1’dir.';
const bitki = (kodlar, ek = '', not = '') => sorBir(kodlar, A10 + ' · ' + B5 + ek, BITKI + not, 'A/10’da sayılan ürün veya sertifikalı tohumluk');
const YAG = 'İnsan gıdası olarak kullanılmaya elverişli yağ ile bunun üretiminde kullanılmaya elverişli ham yağ %1 KDV kapsamındadır. Ölçü yağın niteliğidir; kullanım beyanı tek başına yetmez. Gıdaya elverişli olmayan yağ bu kapsamda değildir.';
const yag = (kodlar, ek = '', not = '') => sorBir(kodlar, A11 + ek, YAG + not, 'İnsan gıdasına elverişli yağ veya ham yağı');
const SINAI = gerekce('; A/11 yalnız insan gıdasına elverişli yağı ve ham yağını sayar, kodun tanımı gıda imalini dışarıda bırakır' + ozelge('02.06.2014', '39044742-010-1534'));

const GUT = 'KDV Kanunu m.13/ı · KDV Genel Uygulama Tebliği II/B-11.3 · 2007/13033 m.1/1-a, s.1';
const yem = (kodlar, not, ek = '') => sec(kodlar, GUT + ek, not + ' İstisna dışında kalanda genel oran %20 uygulanır.', ['20', 'Genel oran, m.13/ı yem istisnası yoksa']);
const KUSPE = 'Hayvan yemi olarak kullanılan küspe, kepek, razmol ve benzerlerinin ithali KDV’den istisnadır.';
const KARMA = 'Hayvanın ağızdan beslenmesi için tam veya tamamlayıcı yem olarak kullanılan fenni karma yemin ithali KDV’den istisnadır. Premiks ve flake 01.02.2026’dan beri istisna dışındadır; GİB 2026’da nişasta, protein ve katkı ürünlerinde de genel oranı uyguladı.';
const PREMIKS = ozelge('24.07.2026', 'E-84974990-130[KDV5/İ/13-2026/9]-422747');

const soya = (kod, liste, ad) => sec(kod, liste + ' · KDV Kanunu m.13/ı', ad + ' %1 KDV kapsamındadır. Yalnız Kanunda adıyla sayılan tam yağlı soya (fullfat) yem olarak KDV’den istisnadır; her yem kullanımı istisna değildir, ürünün fullfat niteliğini doğrulayın.', ['1', ad + ', m.13/ı fullfat istisnası yoksa']);
const ISLEM = 'Bu kod malın kendisini değil işlemi gösterir. ', KENDI = ' Başka bir istisna yoksa oran malın kendi GTİP’ine göre belirlenir; KDV’yi o oranla elle girin.';
const ozelAmac = (kodlar, dayanak, not) => [kodlar, { dayanak, kaynak: KANUN, not: ISLEM + not + KENDI }];

export const KDV_TARIM_SATIR = derle([
  // 01.06 · diğer canlı hayvanlar
  yirmi('0106', gerekce(ozelge('29.03.2017', '18008620-130[2016-701-53]-15520') + ': papağan, muhabbet kuşu, kanarya')),
  sorBir('010613000000', B3 + ozelge('21.03.2017', '39044742-130[KDV-28]-79673'), 'Küçük ve büyükbaş hayvan %1 KDV kapsamındadır; GİB alpakayı bu sırada saydı.', 'Büyükbaş veya küçükbaş hayvan (ör. alpaka)'),
  bir('010614', A1 + ': tavşanlar'),
  hayvan('010619009000', 'geyik ve dağ keçisi', 'Geyik veya dağ keçisi'),
  hayvan('010633', 'devekuşu (emu sayılmaz)', 'Devekuşu'),
  hayvan('010639801000 010639809000', 'keklik, bıldırcın, çulluk, yabani ördek ve kaz, sülün, beç tavuğu', 'Listede sayılan kuş'),
  bir('010641', B3 + ': arılar dahil'),
  on('010649000011 010690009012', '(II) 19, s.13 · dipnot 52: biyolojik mücadelede kullanılan parazit ve predatör'),
  yirmi('010690009019', gerekce(ozelge('31.07.2017', '85373914-130[53.01.193]-84000') + ': solucan')),
  // 02, 03, 04, 09 · tek tük kodlar
  yeni('020130', B3, '2. fasıldaki büyükbaş eti %1 KDV kapsamındadır.'),
  yirmi('030111 030119', gerekce('; süs balığı A/1-c’de hariç tutulur' + ozelge('29.03.2017', '18008620-130[2016-701-53]-15520'))),
  yeni('030289310000 030389310000 030489210000', '(I) A/1-c, s.4', '3. fasılda süs balığı dışındaki bütün mallar %1 KDV kapsamındadır.'),
  yirmi('040811200000 040819200000 040891200000 040899200000', gerekce('; insan gıdasına elverişli olmayan yumurta ürünü A/2’de hariç tutulur')),
  yeni('090961', '(I) A/7, s.4', '9. fasıldaki bütün mallar %1 KDV kapsamındadır.'),
  // 05 · hayvansal ürünler (05.04 ayrı satırdadır)
  yirmi('0501 0502 0505 050610 050710 0510', DISI),
  yirmi('0508', gerekce(ozelge('03.04.2014', '21152195-35-02-167') + ': istiridye kabuğu tozu')),
  yirmi('0511', gerekce(ozelge('06.04.2015', '21152195-130-170') + ': tüy unu')),
  yem('050690 050790', 'Hayvan yemi olarak kullanılan kemik unu istisnadır; GİB boynuz ve kemik posası ununu da kemik unu saydı.', ozelge('06.04.2015', '21152195-130-170')),
  sperma('051110000000', ''), sperma('051191900019 051199390000 051199859018', ' Bu kodda başka ürünler de vardır; GİB tüy ununda genel oranı uyguladı.'),
  yirmi('051191900011', gerekce(ozelge('22.08.2022', 'E-36062021-130[2022-KDV-ÖZE/17]-72308') + ': alabalık yumurtası')),
  yem('051199859011 051199859013', 'Hayvan yemi olarak kullanılan kan unu ile et unu istisnadır. İşlenmemiş kan ve sakatat Kanunda adıyla sayılmaz; istisnayı ayrıca doğrulayın.', ozelge('06.04.2015', '21152195-130-170')),
  // 06 · canlı bitkiler
  fidan('0601 0602', ozelge('15.07.2011', 'B.07.1.GİB.4.33.15.01-2010-701-35-36') + ozelge('15.06.2020', '43456486-130-E.5084') + ozelge('03.05.2011', 'B.07.1.GİB.4.41.15.01-KDV-2010/17-44')),
  bir('060120100011 060120100012 060210 060220 060290100000 060290200000 060290300000', A4),
  yirmi('0603 0604', gerekce(ozelge('13.01.2012', 'B.07.1.GİB.4.42.16.02-KDV-2-2904-3'))),
  // 12 · yağlı tohum, tohumluk, sanayi ve tıp bitkileri, yem bitkileri
  bir('1201', B3 + ': soya'),
  soya('120190', B3, 'Soya'),
  bitki('1202', ozelge('16.04.2014', '39044742-KDV.28-977'), ' Yer fıstığı A/10’da adıyla sayılmaz. 14.02.2022’ye kadar (I) 1’de sayılıyordu; GİB’in 2014 görüşü o metne dayanır, bugün %1 için tek başına yetmez.'),
  bitki('1203 1204 120710 120730'),
  bir('1205', B2A + ': kanola (kolza)'),
  bitki('1206', ozelge('17.08.2010', 'B.07.1.GİB.4.34.17.01-KDV 28-301'), ' Ayçiçeği çekirdeği A/10’da adıyla sayılmaz, çerezlik olması da yetmez. 14.02.2022’ye kadar (I) 1’de sayılıyordu; o sıra kaldırıldı.'),
  bir('120721 120729', A10 + ': pamuk tohumu ve çiğiti' + ozelge('18.07.2011', 'B.07.1.GİB.4.33.15.01-2010-701-45-38')),
  bir('120740', B2B + ': susam'),
  bir('120750', A10 + ozelge('08.07.2011', 'B.07.1.GİB.4.35.17.01-35-02-300') + ': “tohumluk olan ve tohumluk olmayan her nevi hardal tohumu”'),
  bir('120760000000', A10 + ozelge('15.03.2017', '39044742-KDV 28-74446') + ': aspir tohumu'),
  bir('120770000000', A10 + ': meyve tohumu (kavun, karpuz)'),
  bir('120791', B2B + ': haşhaş tohumu'),
  bir('120799910000', B2A + ': kendir tohumu'),
  bitki('120799', ozelge('02.09.2015', '39044742-KDV.21-78339') + ozelge('15.12.2014', '39044742-KDV.28-2660'), ' GİB chia ile üzüm çekirdeğini kapsamda, gıda sayılmayan ketencik (kamelina) tohumunu genel oranda saydı.'),
  bir('1208', A10 + ': yağlı tohum ve meyvelerin un ve kaba unları'),
  soya('120810', A10, 'Soya unu ve kaba unu'),
  tohum('1209'),
  bir('120910000000', A10 + ' ve ' + B5 + ozelge('17.08.2010', 'B.07.1.GİB.4.34.17.01-KDV 28-301') + ': şeker pancarı tohumu'),
  bir('120991', A10 + ': sebze tohumları'), bir('120999991000', A10 + ': meyve tohumları'),
  bitki('1210'),
  bitki('1211', ozelge('31.12.2021', 'E-39044742-130[Özelge]-1189478') + ozelge('22.04.2020', '39044742-130[Özelge]-E.340877'), ' GİB bitki çayı ve hibiskusu kapsamda, gıda sayılmayan göl soğanı yaprağını genel oranda saydı.'),
  yirmi('121130000000', YOK + '; koka yaprağı gıda değildir' + BITKI_SONU),
  bitki('121140000000', ozelge('08.07.2011', 'B.07.4.DEF.0.03.10.00-KDV.MUK.806-21'), ' GİB, tohumu alınmış haşhaş kellesi kırığında genel oranı uyguladı.'),
  bir('121190860016', A10 + ozelge('07.04.2014', '39044742-KDV.28-759') + ': yabani güveyotu (keklik otu)'),
  bir('121190860018', B2B + ': meyan kökü'),
  bir('121190860022 121190860023', A10 + ': nane'), bir('121190860024 121190860025', B2B + ': ıhlamur'), bir('121190860026 121190860027', B2B + ': adaçayı'),
  bitki('121221 121294 121299', ozelge('14.02.2025', 'E-39044742-130[Özelge]-225790'), ' GİB, insan gıdası olarak tüketilen kurutulmuş yosunu kapsamda saydı.'),
  yirmi('121229', YOK + '; insan tüketimine elverişli olmayan yosun' + BITKI_SONU),
  bir('121291', B2B + ': şeker pancarı'), bir('121292000000', B2B + ': harnup'), bir('121293000000', A10 + ': şeker kamışı'),
  bir('121299410000 121299490000', B2B + ': harnup çekirdeği'),
  yirmi('121299950011 121299950012', YOK + ozelge('03.05.2011', 'B.07.1.GİB.4.35.17.01-35-02-121') + ': polen' + BITKI_SONU),
  bir('121299950014', B2B + ': kayısı çekirdeği · ' + A10 + ': meyve çekirdekleri'),
  yem('1213', 'Hayvan yemi olarak kullanılan samanın ithali KDV’den istisnadır. GİB, sanayide veya altlık olarak kullanılan çeltik kabuğunda genel oranı uyguladı.', ozelge('20.07.2016', '76464994-130[KDV.2016.106]-100309') + ozelge('10.08.2016', '64597866-130[28-2016]-14433')),
  yem('1214', 'Hayvan yemi olarak kullanılan kuru ot, yonca, fiğ, korunga, üçgül, yem şalgamı, hayvan pancarı, yemlik lahana ve benzerlerinin ithali KDV’den istisnadır.', ozelge('07.05.2024', 'E-27575268-105[242-2024-26]-246936')),
  // 13 · zamk, reçine, bitkisel özsu
  yirmi('1301 1302', YOK + BITKI_SONU),
  sorBir('130190003100 130190003900 130190009100 130190009900', B2A, 'Kitre %1 KDV kapsamındadır.', 'Kitre'),
  bir('130212000000', B2B + ': meyan balı ve meyan hülasası'),
  sec('130211001000 130219701000', '(II) 18–20, s.13', 'Sağlık Bakanlığınca ruhsatlandırılan veya ithaline izin verilen beşeri tıbbi ürünün ya da Tarım ve Orman Bakanlığınca ruhsatlandırılan veteriner tıbbi ürününün etkin maddesi ya da bunun hammaddesi olduğu belgelenen ürün %10 KDV kapsamındadır. Belge yoksa genel oran %20 uygulanır.', ['10', 'Ruhsatlı veya ithaline izin verilen ürünün belgeli etkin maddesi veya hammaddesi'], GENEL),
  yirmi('130219709990', YOK + ozelge('22.05.2023', 'E-39044742-130[Özelge]-562937') + ': çöven suyu' + BITKI_SONU),
  // 14 · örülmeye elverişli ve diğer bitkisel ürünler
  yirmi('14', DISI),
  on('140420000000', '(II) 1, s.11: linter pamuk'),
  sorBir('140490003000', B2B, 'Süpürge teli %1 KDV kapsamındadır.', 'Süpürge teli'),
  bir('140490009212 140490009214', B2A + ': mazı, palamut'),
  sorBir('140490009213', B2B, 'Sumak yaprağı %1 KDV kapsamındadır.', 'Sumak yaprağı'),
  sorBir('140490009215', B2A, 'Palamut %1 KDV kapsamındadır; tırnağının bu sıraya girdiğini doğrulayın.', 'Palamut sayılan ürün'),
  bir('140490009911', B2B + ': çöven'),
  // 15 · yağlar
  yag('15'),
  yag('1502', ozelge('13.08.2012', 'B.07.1.GİB.4.21.15.01-KDV/2012-221-19')),
  yag('1504', ozelge('21.07.2011', 'B.07.1.GİB.4.34.17.01-KDV 28-1046') + ozelge('31.03.2023', 'E-39044742-130[Özelge]-387297'), ' GİB gıda takviyesi balık yağını kapsamda, mama hammaddesi balık yağını genel oranda saydı.'),
  yag('1507', ozelge('19.04.2021', '39044742-130[Özelge]-353013'), ' GİB, genetiği değiştirilmiş soyadan elde edilen ham yağı gıdaya elverişli saymadı.'),
  yag('1511', ozelge('26.10.2011', 'B.07.1.GİB.4.35.17.01-35-02-577')),
  yag('1515', ozelge('05.02.2016', '18008620-130[2015-701-36]-11') + ozelge('25.02.2015', '35672403-010[130-22-03-2014-1]-9')),
  yag('151211910011 151211910019', '', ' Kod 2027’de açıldı.'),
  yag('151620', ozelge('02.06.2014', '39044742-010-1534')),
  bir('1509', B3 + ': zeytinyağı' + ozelge('18.10.2022', 'E-64597866-130-19144')),
  bir('151710 151790100000 151790910000 151790990000', A11 + ': margarin ve yenilen yağ karışımları'),
  yirmi(['150110100000 150120100000 150210100000 150290100000 150300111000 150300112000 150300300000 150710100000 150790100000 150810100000 150890100000 151110100000 151190110011 151190190011 151190910000',
    '151211100000 151219100000 151221100000 151229100000 151311100000 151319300000 151329300000 151411100000 151419100000 151491100000 151499100000 151511001000 151519100000 151521100000 151529100000 151530100000',
    '151550110000 151550910000 151560110000 151560600000 151590210000 151590310000 151590400000 151590600000 15162095 151800310000 151800390000'].join(' '), SINAI),
  yirmi('1505 151610901000 151800100000 151800951000 1520 1521 1522', gerekce('; A/11 yalnız insan gıdasına elverişli yağı ve ham yağını sayar')),
  // 22 · içecekler
  bir('2201', A18 + ozelge('08.07.2011', 'B.07.4.DEF.0.32.10.00-08-2')),
  on('220210000011 220210000012 220210000013 220291', A18 + ' · m.1/3 ve m.1/1-c: ÖTV’ye tabi (III) A içeceği'),
  sec('220210000019 220299', A18 + ' · m.1/3 · (II) 17–18, s.12–13', 'ÖTV’ye tabi olan içecekte KDV %10’dur. ÖTV dışında kalan içecek, (II) 17–18 kapsamında değilse %1’dir. ÖTV, ambalajlanmış veya toptan teslime konu edilen içecekte doğar; doğal mineralli doğal maden suyu ile üretilmiş tatlandırılmış, aromalandırılmış meyveli gazlı içecek, şalgam suyu, çeşnili ve aromalı içme sütü, bebek ve devam sütü ÖTV dışındadır. Mama (II) 17, Sağlık Bakanlığınca ruhsatlandırılan veya ithaline izin verilen özel tıbbi amaçlı gıda (II) 18 kapsamındadır; ikisinde de gıda listesine bakılmadan %10 uygulanır.', ['10', 'ÖTV’ye tabi içecek, mama veya belgeli özel tıbbi amaçlı gıda'], ['1', 'ÖTV ve (II) 17–18 dışında kalan içecek (ör. şalgam suyu, doğal maden suyuyla üretilmiş meyveli gazlı içecek)']),
  yirmi('2203 2204 2205 2206 2207 2208', gerekce('; 22. fasıldan yalnız A/18’de sayılanlar indirimlidir')),
  bir('220430', A18 + '-a: 2204.30 üzüm şırası'),
  yirmi('220900110000 220900190000', gerekce(ozelge('15.07.2011', 'B.07.1.GİB.4.33.15.01-2010-701-60-34') + ': şarap sirkesi')),
  bir('220900910000 220900990000', A18 + '-a' + ozelge('15.07.2011', 'B.07.1.GİB.4.33.15.01-2010-701-60-34') + ': şarap sirkesi dışındaki sirke'),
  // 23 · yem ve gıda sanayii artıkları
  yem('2301', 'Hayvan yemi olarak kullanılan et unu, balık unu, kemik unu ve kan ununun ithali KDV’den istisnadır. GİB karides ununu da istisnada saydı.', ozelge('06.04.2015', '21152195-130-170') + ozelge('09.06.2021', 'E-93996897-130-54848')),
  yem('2302', KUSPE, ozelge('23.05.2016', '39044742-KDV.28-63950') + ozelge('20.12.2016', '46480499-130[2016/1611]-112')),
  yirmi('230310 230330', gerekce('; KDV Kanunu m.13/ı bu kodu yem istisnasından adıyla çıkarır' + ozelge('29.03.2017', '84412373-130[KDV 13/ı Md.]-30'))),
  yem('230320', KUSPE + ' Tebliğ şeker pancarının yem olarak kullanılan posasını da sayar.'),
  yem('2304 2305 2306', KUSPE, ozelge('11.08.2016', '39044742-KDV.13-114827')),
  sec('230690110000 230690190000', '(I) A/19, s.4 · dipnot 51 · ' + GUT.split(' · 2007')[0], 'Zeytin küspesi (I) A/19’da %1 KDV kapsamındadır. Hayvan yemi olarak ithal edilen küspe ise KDV’den istisnadır.', ['1', 'Zeytin küspesi, m.13/ı yem istisnası yoksa']),
  yirmi('2307', gerekce('; şarap tortusu ve ham tartar m.13/ı’da adıyla sayılmaz')),
  yem('2308', KUSPE + ' GİB ayçiçeği kabuğu, fındık zarı küspesi ve patates artığını küspe saydı.', ozelge('11.08.2016', '39044742-KDV.13-114827') + ozelge('21.06.2017', '25953680-045.02-12')),
  yirmi('230910', gerekce('; kedi-köpek maması KDV Kanunu m.13/ı’da hariç tutulur' + ozelge('20.12.2016', '50426076-130[28-2016/20-1281]-178'))),
  yem('230990', KARMA, PREMIKS + ozelge('24.07.2026', 'E-21152195-130[13-2026/9932]-535325') + ozelge('10.08.2026', 'E-39044742-130[Özelge]-1052971')),
  yem('230990910000', KUSPE + ' Tebliğ şeker pancarının yem olarak kullanılan posasını da sayar.'),
  yirmi('230990969013', gerekce('; taşıyıcılı aktif madde karışımı (premiks) 01.02.2026’dan beri yem istisnası dışında, Tebliğ II/B-11.3' + PREMIKS)),
  yem('230990969019', KARMA + ' Bu kodda betain melası ile mama aroması da genel oranda sayıldı.', ozelge('30.04.2026', 'E-39044742-130[Özelge]-601662') + ozelge('23.01.2024', 'E-21152195-130[28-2023.6123]-45484')),
  // 24 · tütün
  yirmi('24', DISI),
  // 99 · özel amaçlı istatistik pozisyonları
  ozelAmac('9905 9919', 'KDV Kanunu m.16/1-b · KDV Genel Uygulama Tebliği II/D-2.1', 'Gümrük Kanunu m.167 kapsamında muaf veya müstesna eşyanın ithali KDV’den istisnadır (m.167/1’in 3, 5/a, 7 ve 12/a bentleri hariç).'),
  ozelAmac('9930', 'KDV Kanunu m.11/1-a ve m.12 · KDV Genel Uygulama Tebliği II/A-1.1.1', 'Gümrük Kanunu m.167 muafiyeti değildir. Türkiye içinde taşıma hakkı bulunmayan yabancı bayraklı gemi ve uçaklar ile uluslararası taşımacılık yapan yerli gemi ve uçaklara verilen akaryakıt, kumanya, teknik ve diğer malzeme ihracat teslimi sayılır; gümrük çıkış beyannamesiyle belgelenir.'),
  ozelAmac('9931', 'KDV Kanunu m.1, m.11 ve m.12', 'Gümrük Kanunu m.167 muafiyeti değildir. Açık denizdeki yapıya verilen eşyada teslimin yeri ve gümrük rejimi ayrıca incelenir; istisna kendiliğinden doğmaz.'),
]);

export const tarimKdv2027 = d => KDV_TARIM_SATIR.find(([onek]) => d.startsWith(onek))?.[1] ?? null;
