// İthalatta KDV · 50–56 ve 58–60. fasıllar. Kaynak ve karşılaştırma: kaynak/2027/kdv-50-60.md.
// 2007/13033 (II) 1, 3, 4, 9 (s.11–12) + KDV Sirküleri/60 bölüm 5.8 + GİB özelgeleri.
// Yalnız standart ithalat. Bir satırda en uzun önek geçerlidir; `not` taşıyan satırda oran otomatik gelmez.
const S = ' · KDV Sirküleri/60 ';
export const ozelge = (tarih, sayi) => ' · GİB özelgesi ' + tarih + ', ' + sayi;
const L1 = '(II) 1, s.11', L3 = '(II) 3, s.12', L4 = '(II) 4, s.12', L9 = '(II) 9, s.12';
const IPLIK = L3 + S + '5.8.1', MENSUCAT = L4 + S + '5.8.2', KAPLAMA = L9 + S + '5.8.7';

export const on = (kodlar, dayanak) => [kodlar, { oran: '10', dayanak }];
export const yirmi = (kodlar, dayanak) => [kodlar, { oran: '20', dayanak }];
export const sor = (kodlar, dayanak, not, etiket, genel = 'Genel oran (başka indirim veya istisna yoksa)') => [kodlar, { dayanak, not, secenekler: [
  { percent: '10', label: etiket }, { percent: '20', label: genel }] }];

const HAM_LIF = 'İplik imali için hazırlanmış lifler %10 KDV kapsamındadır. Ham lif, döküntü ve ditilmiş döküntünün bu kapsamda olduğunu doğrulayın.';
const TEKNIK = 'Dokumaya elverişli mensucat ve keçe niteliğindeki eşya %10 KDV kapsamındadır. Mensucattan mamul teknik eşya listede ayrıca sayılmaz.';

// Satırları öneke göre açar, uzun önek önce gelir.
export const derle = satirlar => Object.freeze(satirlar.flatMap(([kodlar, sonuc]) => kodlar.split(' ').map(onek => [onek, Object.freeze(sonuc)])).sort((a, b) => b[0].length - a[0].length));

export const KDV_TEKSTIL_SATIR = derle([
  // 50 · ipek
  sor('5001 5002 5003', L3, 'Koza, ham ipek ve ipek döküntüsünün iplik imali için hazırlanmış lif veya filament sayıldığını doğrulayın.', 'İplik imali için hazırlanmış lif veya filament'),
  on('5004 5005 5006', IPLIK), on('5007', MENSUCAT),
  // 51 · yün ve hayvan kılı
  on('5101', L1),
  sor('5102', L1 + ' · (II) 3, s.12', 'Ham hayvan kıllarından yalnız tiftik (Ankara keçisi kılı) açıkça sayılır. Diğer kılların iplik imali için hazırlandığını doğrulayın.', 'Tiftik veya iplik imali için hazırlanmış kıl'),
  sor('5103 5104', IPLIK, 'Listede sayılan iplik ve liflerin döküntüleri %10 KDV kapsamındadır. Döküntünün hangi liften geldiğini doğrulayın.', 'Kapsamdaki iplik veya lifin döküntüsü'),
  on('510320000010', IPLIK + ' (iplik döküntüsü)'),
  on('5105', L1 + ' ve (II) 3, s.12'),
  on('510539000019', L1 + ozelge('24.09.2018', 'E.848837')),
  on('5106 5107 5108 5109 5110', IPLIK), on('5111 5112 5113', MENSUCAT),
  // 52 · pamuk
  on('5201 5203', L1), on('5202', L1 + S + '5.8.1 (döküntüler)'),
  on('5204 5205 5206 5207', IPLIK), on('5208 5209 5210 5211 5212', MENSUCAT),
  // 53 · diğer bitkisel lifler
  sor('5301 5302 5303 5305', IPLIK, HAM_LIF, 'İplik imali için hazırlanmış lif'),
  sor('530129000000', IPLIK + ozelge('20.05.2014', '39044742-KDV.28-1392'), 'İplik imali için hazırlanmış keten lifi %10 KDV kapsamındadır. GİB bu koddaki keten lifini, tesisatta kullanılsa da %10 kapsamında saydı.', 'İplik imali için hazırlanmış keten lifi'),
  on('5306 5307 5308', IPLIK),
  sor('530890500000', L3, 'Kâğıt ipliği Sirkülerde ayrıca sayılmaz. Dokumaya elverişli maddeden iplik sayıldığını doğrulayın.', 'Dokumaya elverişli maddeden iplik'),
  on('5309 5310 531100100000', MENSUCAT),
  sor('531100', MENSUCAT, 'Bu satır bitkisel lif ve kâğıt ipliği mensucatını birlikte kapsar. Bitkisel lif mensucatı %10 KDV kapsamındadır, kâğıt ipliğinden olanı ayrıca doğrulayın.', 'Bitkisel liften mensucat'),
  // 54 · filamentler
  on('5401 5402 5403 5404 5405 5406', IPLIK), on('5407 5408', MENSUCAT),
  sor('540412000011', IPLIK, 'GİB, 5503.40 altındaki inşaatta kullanılan lifi 30.05.2022 tarihli özelgede genel orana tabi tuttu. İnşaatta kullanılan monofilament için ayrı bir görüş bulunamadı.', 'İplik imaline elverişli monofilament'),
  sor('540490 540500000019', L3 + ozelge('30.09.2014', '39044742-KDV.28-2310'), 'GİB, 5404.90.90 altındaki metalize edilmemiş şerit ipliği %10 KDV kapsamında saydı. Şerit ve benzerleri Sirkülerde ayrıca sayılmaz. İplik niteliğini doğrulayın.', 'İplik niteliğinde şerit'),
  // 55 · devamsız lifler
  on('5501 5502 5503 5504 5505 5506 5507 5508 5509 5510 5511', IPLIK), on('5512 5513 5514 5515 5516', MENSUCAT),
  on('550190000000', L3 + ozelge('31.01.2013', '39044742-KDV.28-120')),
  on('550320', L3 + ozelge('13.07.2011', '2011-KDV-ÖZE-01-314')),
  yirmi('550340000011', 'm.1/1-a, s.1' + ozelge('30.05.2022', 'E-39044742-130-584658')),
  // 56 · vatka, keçe, ip
  sor('5601', MENSUCAT, 'Vatka %10 KDV kapsamındadır. Vatkadan mamul sigara filtresi, kulak çubuğu ve benzeri eşya listede ayrıca sayılmaz.', 'Vatka'),
  sor('560130', IPLIK, 'Kapsamdaki iplik ve liflerin kırpıntı, toz ve tarazları %10 KDV kapsamındadır. Maddenin türünü doğrulayın.', 'Kapsamdaki lifin kırpıntı, toz veya tarazı'),
  on('560130000011', IPLIK), on('5602 5603', MENSUCAT),
  sor('5604', L3, 'Emdirilmiş veya kaplanmış iplik %10 KDV kapsamındadır. Kauçuk ip, halat, şerit ve diğer eşyanın iplik niteliğini doğrulayın.', 'İplik'),
  on('560490101100 560490101200 560490102100 560490102200 560490901000 560490902000 560490903000 560490909011 560490909012 560490909014', IPLIK),
  sor('5605', IPLIK + ozelge('19.02.2015', '39044742-KDV.28-299'), 'Gerçek metalize iplikte ve metalize maddenin püskürtülmesiyle elde edilen iplikte genel oran %20 uygulanır. Boya veya sentetik maddeyle yalnız metalize görünümü verilmiş iplikte oran %10’dur.', 'Metalize görünümlü taklit iplik'),
  on('5606', IPLIK),
  // Özelgeler tek ürün içindir (gemi halatı; eski 5607.49.90.90.00 altında balya ipi), pozisyona yayılmaz.
  sor('5607', L3 + ' · (II) 4, s.12' + ozelge('22.07.2011', 'KDV 28-1090') + ozelge('12.08.2020', 'E.59358'), 'GİB, 5607.49 altındaki gemi halatı, balya ipi ve ambalaj ipini %10 KDV kapsamında saydı. Diğer sicim, ip ve halatların niteliğini doğrulayın.', 'İplik niteliğinde ip veya kordon'),
  sor('5608', L4 + ozelge('05.07.2013', '63611781-130-23'), 'Mensucat niteliğindeki ağ ve fileler %10 KDV kapsamındadır. Aksesuarlı veya belli ölçüde kullanıma hazır ağlar bu görüşün dışındadır.', 'Mensucat niteliğinde ağ veya file'),
  sor('5609', L3 + ozelge('27.02.2017', '57132'), 'GİB etiket ipini ve polyester sapanı %10 KDV kapsamında saydı. Diğer eşyanın niteliğini doğrulayın.', 'Etiket ipi, sapan veya kapsamı doğrulanan eşya'),
  // 58 · özel mensucat
  on('5801 5802 5803 5804 5806 5807 5808 5810 5811', MENSUCAT), on('5805', KAPLAMA + ' (duvar halısı)'),
  sor('5809', L4, 'Metal iplikten ve gerçek metalize iplikten mensucat Sirkülerde ayrıca sayılmaz. Dokumaya elverişli mensucat sayıldığını doğrulayın.', 'Dokumaya elverişli mensucat'),
  // 59 · kaplanmış mensucat, teknik eşya
  on('5901 5903 5906 5907', MENSUCAT),
  sor('590210100000 590220100000', L4 + ozelge('01.03.2017', '39044742-130-59466'), 'GİB, otomobil lastiğinde kullanılan, kauçuk lateksi emdirilmiş kord bezini bu kodda (II) 4 kapsamında saymadı ve genel orana tabi tuttu (%20). %10 yalnız (II) 4 şartlarını karşıladığı ayrıca doğrulanan başka mensucat içindir.', '(II) 4 kapsamı doğrulanmış, özelgedeki ürün dışındaki mensucat', 'Kauçuk emdirilmiş otomobil lastiği kord bezi veya genel oran'),
  sor('5902', L4 + ozelge('01.03.2017', '39044742-130-59466'), 'GİB, 5902.10.10 ve 5902.20.10 altındaki kauçuk emdirilmiş kord bezini genel orana tabi tuttu (%20). Bu koddaki kord bezi için görüş bulunamadı.', '(II) 4 kapsamı doğrulanmış mensucat'),
  sor('590410', KAPLAMA + ozelge('22.07.2014', '39044742-130-1920'), 'Mensucat, vatka veya keçe içeren linoleum %10 KDV kapsamındadır. Dokumaya elverişli mesnedi olmayanda genel oran %20 uygulanır.', 'Dokumaya elverişli mesnetli'),
  on('590490', KAPLAMA),
  sor('5905', L4, 'Listede yer kaplamaları sayılır, duvar kaplamaları ayrıca sayılmaz. Eşyanın mensucat niteliğini doğrulayın.', 'Kaplanmış mensucat'),
  sor('590699100000', MENSUCAT, 'Kauçukla birleştirilmiş paralel ipliklerden oluşur. Benzer kord bezinde GİB genel oranı uyguladı, kapsamı doğrulayın.', 'Kauçuklu mensucat'),
  sor('5908 5909 5910 5911', L4, TEKNIK, 'Mensucat veya keçe'),
  // 60 · örme mensucat
  on('60', MENSUCAT),
]);

export const tekstilKdv2027 = d => KDV_TEKSTIL_SATIR.find(([onek]) => d.startsWith(onek))?.[1] ?? null;
