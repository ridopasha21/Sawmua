// İthalatta KDV · 86–97. fasıllar. Kaynak ve karşılaştırma: kaynak/2027/kdv-86-97.md.
// 2007/13033 m.1/1-a, m.1/5, (I) B/2-b ve B/9, (II) 5, 12, 14, 22, 28, 33, 37, 38 + KDV Kanunu m.13/a, m.17/4-g ve 4-s, m.23/e ve g + GİB özelgeleri. Kurallar kdv-tekstil-2027.js ile aynıdır.
import { derle, on, ozelge, sor, yirmi } from './kdv-tekstil-2027.js';
import { KANUN, tibbi } from './kdv-sanayi-2027.js';

const YOK = 'm.1/1-a, s.1: (I) ve (II) sayılı listelerde yok';
const SONU = ' · standart ithalat; özel koşullar hariç (belgeli tıbbi cihaz: (II) 22) · oran elle değiştirilebilir';
const gerekce = ek => YOK + ek + SONU, DISI = gerekce('');
const KIRALAMA = '; finansal kiralama teslimi ayrıdır, (I) B/17';
const S = ' · KDV Sirküleri/60 ';
const L5 = '(II) 5, s.12', L14 = '(II) 14, s.12', L22 = '(II) 22, s.13', L28 = '(II) 28, s.15', L33 = '(II) 33, s.17–18';
const MATRAH = '; altın içeren ziynette veya gümüş içeren eşyada özel matrahı ayrıca kontrol edin (KDV Genel Uygulama Tebliği III/A-4.2), külçe bedeli kendiliğinden düşülmez';
const SIKKE = 'KDV Kanunu m.23/e ve g · KDV Genel Uygulama Tebliği III/A-4.2';
const ENGELLI = 'KDV Kanunu m.16/1-a, m.17/4-s · KDV Genel Uygulama Tebliği II/E-1';

// Engellilerin özel araç gereci: ithali istisna olduğu için indirimli oran seçeneği öne çıkarılmaz.
const engelli = (kodlar, ad, ek = '') => [kodlar, { dayanak: ENGELLI + ek, kaynak: KANUN,
  not: ad + ' yalnız engellilerin kullanımı için özel olarak üretilmişse ithali KDV’den istisnadır. Değilse tıbbi cihaz yönetmeliği kapsamında olduğu belgelenende %10, diğerlerinde genel oran %20 uygulanır. KDV’yi elle girin.' }];
// Taşıma aracı: istisna alıcının faaliyetine bağlıdır. Koşul yoksa yalnız genel oran seçilir.
const arac = (kodlar, kapsam, ek = '') => [kodlar, { dayanak: 'KDV Kanunu m.13/a · KDV Genel Uygulama Tebliği II/B-1.1 · 2007/13033 m.1/1-a, s.1' + ek,
  not: 'Faaliyeti kısmen veya tamamen deniz, hava veya demiryolu taşıma araçlarının ya da yüzer tesislerin kiralanması veya işletilmesi olan KDV mükellefinin ticari amaçla yaptığı ithalat, vergi dairesinden alınan istisna belgesiyle KDV’den istisnadır; belge (EK:6A) gümrük idaresine ibraz edilir. ' + kapsam + ' Özel kullanımda ve belge yoksa genel oran %20 uygulanır.',
  secenekler: [{ percent: '20', label: 'Genel oran, m.13/a istisnası yoksa' }] }];

const ORTEZ = ' Yalnız engellilerin kullanımı için özel olarak üretilmiş ortez, protez ve benzeri araç gereç ayrıca KDV’den istisnadır (KDV Kanunu m.17/4-s).';
const tibbiEngelli = (kodlar, ek = '') => sor(kodlar, L22 + ' · KDV Kanunu m.16/1-a, m.17/4-s' + ek, 'Tıbbi cihaz yönetmeliği kapsamında olduğu belgelenen cihaz %10 KDV kapsamındadır. Belge yoksa genel oran %20 uygulanır.' + ORTEZ, 'Yönetmelik kapsamında olduğu belgelenen tıbbi cihaz');

const TEKSTIL = ad => 'Mensucat, vatka, keçe, dantela, kordela, kordon ve işlemeden mamul ' + ad + ' %10 KDV kapsamındadır; emdirilmiş, kaplanmış veya lamine mensucat da buna girer. Mensucat içermeyen deri, plastik ve kauçuk gibi başka maddeden mamul olanda genel oran %20 uygulanır. Eşyanın yapıldığı maddeyi doğrulayın.';

export const KDV_TASIT_SATIR = derle([
  // 86 · demiryolu
  yirmi('86', DISI), arac('8601 8602 8603 8605 8606', 'Kapsamda yük veya yolcu taşımaya elverişli tren, lokomotif, vagon ve bunların ana motoru sayılır.'),
  yirmi('8604', gerekce('; bakım ve servis taşıtı yük veya yolcu taşıma aracı değildir, KDV Kanunu m.13/a istisnası yük veya yolcu taşımaya elverişli aracı kapsar (KDV Genel Uygulama Tebliği II/B-1.1)')),
  // 87 · kara taşıtları
  yirmi('87', gerekce(KIRALAMA)),
  on('870110000000', L28 + ': motokültör'),
  ['870191100000 870192100000 870193100000 870194100000 870195100000', { dayanak: '(II) 28, s.15 · (I) B/9, s.5 ve m.1/5, s.1 · dipnot 50 ve 52, s.20–25' + ozelge('22.04.2010', 'B.07.4.DEF.0.40.10.00-010-2'),
    not: 'Yeni zirai ve orman traktörü %10, kullanılmış olanı %1 KDV kapsamındadır. Traktörün yeni mi kullanılmış mı olduğunu seçin.',
    secenekler: [{ percent: '10', label: 'Yeni traktör' }, { percent: '1', label: 'Kullanılmış traktör' }] }],
  yirmi('8703', gerekce('; (I) B/9’daki %1 yalnız ÖTV’ye tabi olmayan kullanılmış taşıt içindir (m.1/5), Türkiye’de tescilsiz taşıtın ithali ise ÖTV Kanunu m.2’ye göre ilk iktisaptır' + KIRALAMA)),
  yirmi('870590809018', gerekce(ozelge('12.02.2013', '39044742-ÖTV 01.MADDE GENEL-182') + KIRALAMA)),
  engelli('8713', 'Taşıyıcı', ozelge('30.05.2025', 'E-16432732-130[17-2024-294]-50311')),
  sor('871420000000', L22 + ozelge('05.02.2019', '39044742-130-110840'), 'GİB, engelli araç gerecinin aksam ve parçasını m.17/4-s istisnası dışında saydı. Tıbbi cihaz yönetmeliği kapsamında olduğu belgelenen aksesuar %10 KDV kapsamındadır. Belge yoksa genel oran %20 uygulanır.', 'Yönetmelik kapsamında olduğu belgelenen aksesuar'),
  on('871620000000', L28 + ozelge('06.03.2017', '84974990-130[28-2016/12/İ/KDV-1]-69845')),
  yirmi('871680009012', gerekce(ozelge('13.08.2018', '84974990-130[KDV-1/28/İ/2018/23]-E.332220'))),
  tibbi('871680009018'),
  // 88, 89 · hava ve deniz taşıtları
  yirmi('88 89', DISI),
  yirmi('8801 880220001000 880230001000', gerekce('; balon, planör ve ilaçlama uçağı KDV Kanunu m.13/a istisnası dışındadır (KDV Genel Uygulama Tebliği II/B-1.1)')),
  yirmi('880260', gerekce('; uydu, uzay aracı ve fırlatıcı, KDV Kanunu m.13/a istisnasının saydığı yük veya yolcu taşımaya elverişli hava taşıma aracı değildir (KDV Genel Uygulama Tebliği II/B-1.1)')),
  arac('8802', 'Yolcu veya yük taşıyan uçak ve helikopter kapsamdadır. Eğitim, ilaçlama ve yangın söndürme aracı ile kokpit dışında yolcu kapasitesi olmayan araç kapsam dışıdır.'),
  arac('8901 8902 8904 890520 890590 8906 8907', 'Yük ve yolcu gemisi, balıkçı gemisi, yüzer tesis ve araç kapsamdadır. Tarak, yangın söndürme ve petrol toplama gemisi, kılavuz ve palamar botu gibi hizmet araçları ile gövde boyu 24 metreye kadar özel tekne ve yat kapsam dışıdır.'),
  yirmi('890510', gerekce('; tarak gemisi KDV Kanunu m.13/a istisnası dışındadır (KDV Genel Uygulama Tebliği II/B-1.1)')),
  yirmi('890311 890312 890319 890321 890322', gerekce('; şişme bot ve yelkenli tekne KDV Kanunu m.13/a istisnası dışındadır (KDV Genel Uygulama Tebliği II/B-1.1)' + ozelge('18.05.2017', '39044742-130[Özelge]-135821'))),
  arac('8903', 'Gezi, eğlence, spor ve amatör balıkçılıkta kullanılan özel tekne ve özel yat, gövde boyu 24 metreye kadarsa kapsam dışıdır; 24 metreyi aşanda istisna yalnız kiralama veya işletme faaliyeti içindir. Sürat motoru, yelkenli tekne ve şişme bot kapsam dışıdır. Boy tek başına yetmez; teknenin niteliğini ve kullanımını doğrulayın.'),
  ['890800', { dayanak: 'KDV Kanunu m.16/1-a, m.17/4-g · KDV Genel Uygulama Tebliği I/C-2.1.3.3.3.2 ve II/F-4.7.2', kaynak: KANUN, not: 'Metal hurda ve atığın ithali KDV’den istisnadır. Bu kod tek başına istisna sağlamaz: hurda, aynen veya onarılarak üretim amacına uygun kullanılamayacak haldeki maldır. Aracın bu niteliğini doğrulayın; söküm sonrası çıkan parçalar ayrı değerlendirilir. Geminin bütün olarak hurda sayıldığına dair GİB görüşü bulunamadı; istisna yoksa genel oran %20 uygulanır. KDV’yi elle girin.' }],
  // 90 · aletler
  yirmi('90', DISI),
  tibbi('900130000000 900190001800 900290001800 9003 900410100000 900580009019 900590009000 900630000000 901050000000 9011 901380800000'), yirmi('901120100000', DISI),
  sor('900140 900150 900490', L22 + ozelge('10.07.2013', '39044742-KDV.28-1013') + ozelge('05.02.2015', '76464994-130[KDV.2014.140]-36'), 'Tıbbi cihaz yönetmeliği kapsamında olduğu belgelenen gözlük veya cam %10 KDV kapsamındadır. GİB’in 3D ve yüzücü gözlüğünü indirimli sayan görüşleri, 01.04.2022’de kalkan kod listesine dayanıyordu. Belge yoksa genel oran %20 uygulanır.', 'Yönetmelik kapsamında olduğu belgelenen tıbbi cihaz'),
  sor('901720100000 901720390000 901780101000 901780109029 901780901000 901780909000', L14 + ozelge('25.07.2018', '39044742-130[Özelge]-682152'), 'Okulda kullanılan cetvel, pergel, gönye ve iletki %10 KDV kapsamındadır. GİB, mühendis ve inşaat işi için profesyonel gönyede genel oranı uyguladı.', 'Okul tipi cetvel, pergel, gönye veya iletki'),
  yirmi('901710', gerekce(ozelge('11.06.2020', '37009108-130[150608]-E.45257'))),
  tibbi('9018 9019 902000900000 9022 902511200000 902511800011 902511800019 902519001900 9027'), yirmi('902219 902229', DISI),
  tibbiEngelli('9021', ozelge('17.06.2011', 'B.07.1.GİB.4.06.17.01-KDV-2:2010-14017-58-441') + ozelge('05.02.2019', '39044742-130-110840')),
  engelli('902140000000 902190900014', 'Cihaz', ozelge('21.07.2011', 'B.07.1.GİB.4.34.17.01-KDV.17.4-1060')),
  sor('902190100000', L22 + ozelge('21.07.2011', 'B.07.1.GİB.4.34.17.01-KDV.17.4-1060'), 'GİB, işitme cihazının aksam, parça ve kulak kalıbını m.17/4-s istisnası dışında saydı. Tıbbi cihaz yönetmeliği kapsamında olduğu belgelenen aksesuar %10 KDV kapsamındadır. Belge yoksa genel oran %20 uygulanır.', 'Yönetmelik kapsamında olduğu belgelenen aksesuar'),
  sor('902920311000 902920319000 902920381000 902920389000 902920901000 902920909000', '(II) 12, s.12' + ozelge('19.03.2021', 'E-97726449-130[7220460329]-32064'), 'Otobüs, kamyon ve çekicide bulundurulması zorunlu takograf cihazı %10 KDV kapsamındadır. Diğer hız göstergeleri ile takografın anakartında genel oran %20 uygulanır.', 'Kullanılması zorunlu takograf cihazı'),
  // 91–93 · saatler, müzik aletleri, silahlar
  yirmi('91 92 93', DISI),
  yirmi('9101 911110000000 911310', gerekce(MATRAH)),
  sor('911390001000', '(II) 6-a, s.12' + ozelge('20.09.2024', 'E-39044742-130[Özelge]-1284078'), 'Karar deriden giyim eşyasını sayar, saat kayışı ayrıca sayılmaz. GİB plastik saat kayışında genel oranı uyguladı. Deri kayış için görüş bulunamadı.', 'Deri giyim eşyası sayıldığı doğrulanan kayış'),
  sor('911390002000', L5, 'Karar mensucattan giyim eşyasını sayar, saat kayışı ayrıca sayılmaz. Mensucat kayış için görüş bulunamadı.', 'Mensucattan giyim eşyası sayıldığı doğrulanan kayış'),
  yirmi('911390004000', gerekce(ozelge('20.09.2024', 'E-39044742-130[Özelge]-1284078'))),
  // 94 · mobilya, yatak, aydınlatma
  yirmi('94', DISI),
  yirmi('940191 940199 940391 940399', gerekce(ozelge('18.04.2017', '50426076-130[28-2017/20-1342]-14138') + ': mobilya aksam ve parçası')),
  on('940131 940139 940141 940149 940152 940153 940159 940161 940169 940171 940179 940180 940210000019 940310 940320 940330 940340 940350 940360 940370 940382 940383 940389 940410 940421 940429', L33),
  tibbi('940210000011 940210000021 940290'),
  sor('940430000000', L5 + S + '5.8.3' + ozelge('24.06.2010', 'B.07.1.GİB.4.42.16.02-KDV-2/144-15'), TEKSTIL('uyku tulumu'), 'Mensucat (kaplamalı ve lamine dahil), vatka, keçe, dantela, kordela, kordon veya işlemeden mamul uyku tulumu'),
  sor('940440 940490', L5 + S + '5.8.3' + ozelge('12.07.2012', 'B.07.1.GİB.4.38.15.01-KDV-20-966-103') + ozelge('19.09.2018', '39044742-130[Özelge]-E.837436'), TEKSTIL('yorgan, yatak örtüsü, yastık, minder ve puf'), 'Mensucat (kaplamalı ve lamine dahil), vatka, keçe, dantela, kordela, kordon veya işlemeden mamul ev tekstili'),
  tibbi('940541390000 940542390000 940549900000'),
  // 95 · oyuncak, spor
  yirmi('95', DISI), tibbi('950691'),
  // 96 · çeşitli eşya
  yirmi('96', DISI),
  yirmi('960200009018', gerekce(ozelge('18.05.2023', 'E-16432732-130[17-2022-35]-25871'))),
  ['960310000000', { dayanak: '(I) B/2-b, s.5', not: 'Süpürge telinden mamul süpürge %1 KDV kapsamındadır. Çalı ve diğer bitkisel maddelerden süpürgede genel oran %20 uygulanır.',
    secenekler: [{ percent: '1', label: 'Süpürge telinden süpürge' }, { percent: '20', label: 'Diğer bitkisel süpürge' }] }],
  on('960321', '(II) 37, s.18'),
  sor('960321000012', '(II) 37, s.18', 'Karar diş fırçasını sayar, elektrikli fırça başlığını ayrıca saymaz. Başlık için görüş bulunamadı.', 'Diş fırçası sayıldığı doğrulanan başlık'),
  yirmi('960330', gerekce(ozelge('14.10.2015', '39044742-KDV.28-86507'))),
  on('9606', L5 + ': kıymetli taş ve maden hariç' + ozelge('11.04.2017', '39044742-130[KDV.28]-99602')),
  sor('960629000000', L5, 'Kıymetli taş ve madenden olmayan düğme %10 KDV kapsamındadır. Kıymetli taş veya madenden düğmede genel oran %20 uygulanır.', 'Kıymetli taş veya madenden olmayan düğme'),
  on('9607', L5 + ': kıymetli taş ve maden hariç' + ozelge('17.05.2017', '39044742-130[Özelge]-135427')),
  sor('960820', L14, 'Boya kalemi %10 KDV kapsamındadır. Keçe uçlu yazı ve işaret kaleminde genel oran %20 uygulanır.', 'Boya kalemi'),
  yirmi('960840', gerekce(ozelge('18.07.2011', 'B.07.1.GİB.4.35.17.01-35-02-335') + ': versatil kalem')),
  on('960910', L14),
  sor('960990100000', L14, 'Pastel boya ve boya kalemi %10 KDV kapsamındadır. Kömür kalemin boya kalemi niteliğini doğrulayın.', 'Pastel boya veya boya kalemi'),
  sor('960990900000', L14 + ozelge('13.03.2015', '39044742-KDV. 28-439'), 'Boya kalemi ve mum boya %10 KDV kapsamındadır. Tebeşir ve diğerlerinde genel oran %20 uygulanır.', 'Boya kalemi veya mum boya'),
  on('9619', '(II) 38, s.18: 9619.00 pozisyonu'),
  // 97 · sanat eseri, koleksiyon, antika
  yirmi('97', DISI),
  ['970400000000', { dayanak: 'KDV Kanunu m.16/1-a, m.17/4-g', kaynak: KANUN, not: 'Hukuken damga pulu niteliğindeki pul KDV’den istisnadır. Eski, kullanılmış veya koleksiyonluk damga pulu kendiliğinden istisna sayılmaz; niteliğini doğrulayın. Kanun posta pulunu ayrıca saymaz; posta pulu ve diğer koleksiyon eşyasında genel oran %20 uygulanır. KDV’yi elle girin.' }],
  ['970531000000 970539000000', { dayanak: 'm.1/1-a, s.1 · ' + SIKKE + ozelge('05.03.2012', 'B.07.1.GİB.4.34.17.01-KDV.17.4-834'),
    not: 'Genel oran %20’dir. Tedavülden kalkmış antika para istisna kapsamında değildir. Altın veya gümüş sikkede külçe bedeli KDV matrahına girmez; diğer metallerde matrah genel kurala göre bulunur. Oranı seçmek matrahı değiştirmez; düşülecek tutar varsa matrahı elle girin.',
    secenekler: [{ percent: '20', label: 'Genel oran (matrahı ayrıca kontrol edin)' }] }],
]);

export const tasitKdv2027 = d => KDV_TASIT_SATIR.find(([onek]) => d.startsWith(onek))?.[1] ?? null;
