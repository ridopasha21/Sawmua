// İthalatta KDV · 25–38. fasıllar. Kaynak ve karşılaştırma: kaynak/2027/kdv-25-38.md.
// 2007/13033 m.1/1-a, (I) A/20 ve B/10, (II) 14, 17–20, 22, 31, 34, 37 + KDV Kanunu m.13/ı ve m.17/4-g + GİB özelgeleri. Kurallar kdv-tekstil-2027.js ile aynıdır.
import { derle, on, ozelge, sor, yirmi } from './kdv-tekstil-2027.js';
import { KDV_DUZELTME } from './kdv-duzeltme-2024-2026.js';
import { KANUN, tibbi } from './kdv-sanayi-2027.js';

const ORAN = 'm.1/1-a, s.1: ', YOK = ORAN + '(I) ve (II) sayılı listelerde yok';
const ELLE = ' · oran elle değiştirilebilir', SONU = ' · standart ithalat; özel koşullar hariç (belgeli tıbbi cihaz: (II) 22)' + ELLE;
// Kimyasalda oran maddenin kullanımına göre düşebilir; bu hâller dayanak satırında sayılır.
const KIMYA_SONU = ' · standart ithalat; özel koşullar hariç (ruhsatlı veya ithaline izin verilen ilaç ile ruhsatlı veteriner ve bitki koruma ürününün belgeli etkin maddesi ve hammaddesi: (II) 18–20; gübre üreticisinin istisna belgeli hammaddesi: KDV Kanunu m.13/ı)' + ELLE;
const DISI = YOK + SONU, KIMYA = YOK + KIMYA_SONU;
const gerekce = ek => YOK + ek + SONU, kimya = ek => YOK + ek + KIMYA_SONU;
const L14 = '(II) 14, s.12', L17 = '(II) 17, s.12', L18 = '(II) 18, s.13', L22 = '(II) 22, s.13', L37 = '(II) 37, s.18';
const GENEL = ' Belge yoksa genel oran %20 uygulanır.';
const TEMIZLIK = '; sabun, şampuan, deterjan, dezenfektan ve ıslak mendil 10.07.2023’ten beri (II) 37’de sayılmaz (7346 sayılı Karar)';
const GAZ = ozelge('26.04.2012', 'B.07.1.GİB.4.34.17.01-KDV 28-1464');

const etkin = (kodlar, ek = ozelge('08.09.2014', '39044742-KDV.28-2169')) => sor(kodlar, '(II) 18–20, s.13' + ek, 'Sağlık Bakanlığınca ruhsatlandırılan veya ithaline izin verilen beşeri tıbbi ürünün ya da Tarım ve Orman Bakanlığınca ruhsatlandırılan veteriner tıbbi ürününün etkin maddesi veya bunun hammaddesi olduğu belgelenen madde %10 KDV kapsamındadır. Ruhsatlı bitki koruma ürününün aktif maddesi ve hammaddesi de bu orandadır. Veteriner kozmetiği kapsam dışıdır. Gıda, yem, kozmetik ve sanayi kullanımında genel oran %20 uygulanır.', 'Ruhsatlı veya ithaline izin verilen ürünün belgeli etkin maddesi ya da hammaddesi');
const ilac = (kodlar, ek) => sor(kodlar, '(II) 18 ve 20, s.13' + ek, 'Sağlık Bakanlığınca ruhsatlandırılan veya ithaline izin verilen beşeri tıbbi ürün ile Tarım ve Orman Bakanlığınca ruhsatlandırılan veteriner tıbbi ürün %10 KDV kapsamındadır. Veteriner kozmetiği kapsam dışıdır. Özel tıbbi amaçlı gıda da (II) 18’dedir ve gıda listesindeki orandan önce gelir. GTİP bu belgenin yerine geçmez.' + GENEL, 'Ruhsatlı veya ithaline izin verilen ilaç');
const saglik = (kodlar, ek = '') => sor(kodlar, '(II) 18 ve 22, s.13' + ek, 'Sağlık Bakanlığınca ruhsatlandırılan veya ithaline izin verilen beşeri tıbbi ürün ile tıbbi cihaz yönetmeliği kapsamında olduğu belgelenen eşya %10 KDV kapsamındadır. Tıbbi cihaz indirimi ÖTV’ye tabi malları ve 85.17 pozisyonunu kapsamaz (9126 sayılı Karar).' + GENEL, 'Belgeli ilaç veya tıbbi cihaz');

const GUBRE = 'KDV Kanunu m.13/ı ve m.16/1-a · KDV Genel Uygulama Tebliği II/B-11';
const gubre = (kodlar, ek = '') => [kodlar, { dayanak: GUBRE + ek, kaynak: KANUN,
  not: 'Tarım ve Orman Bakanlığınca tescil edilen gübrenin ithali KDV’den istisnadır; tescil belgesi gümrük idaresine ibraz edilir. Tescil tek başına yetmez: tarım dışı amaçla (sanayi gibi) yapılan ithalatta ve tescilsiz üründe genel oran %20 uygulanır. KDV’yi elle girin.' }];
const hammadde = (kodlar, ek = '', on = '') => [kodlar, { dayanak: GUBRE + '.2 · 2007/13033 m.1/1-a, s.1' + ek,
  not: on + 'Tescilli gübrenin içeriğindeki hammaddeyi ithal eden gübre üreticisi KDV’den istisnadır. Üretici KDV mükellefi ve lisanslı olmalı, tesisi faal bulunmalıdır. Tarım ve Orman Bakanlığınca onaylı listeyle (Ek 23A) vergi dairesinden istisna belgesi (Ek 23B) alır, belgeyi ve eki listeyi gümrüğe ibraz eder. Belge altı aylık üretim dönemi ve önceki iki aylık tedarik süresi için geçerlidir; üretim kapasitesini aşamaz ve yalnız eki listede yazılı hammadde ile miktarı kapsar. Belge yoksa genel oran %20 uygulanır.',
  secenekler: [{ percent: '20', label: 'Genel oran, m.13/ı istisna belgesi yoksa' }] }];

// Metal cürufu, külü ve tufali: metinler 2024–2026 kayıtlarıyla ortaktır, tek yerden okunur.
const CURUF = KDV_DUZELTME.filter(([k]) => /^26(18|19|20)/.test(k)).map(([k, sonuc, dayanak]) => [k, { dayanak, not: sonuc.ozel, kaynak: KANUN }]);

export const KDV_KIMYA_SATIR = derle([
  // 25 · tuz, kükürt, taş, çimento
  yirmi('25', KIMYA),
  ['250100910000', { oran: '1', dayanak: '(I) A/20, s.5: insan tüketimine mahsus tuz · dipnot 51' }],
  tibbi('252020001000 252020009011'),
  hammadde('253090700000', ozelge('19.07.2019', '21152195-130[28.2017/746]-274349'), 'Bu kod farklı mineralleri kapsar. Gübre olarak tescil edilmiş ürünün tarımsal amaçla ithali KDV’den istisnadır. GİB, organik toprak düzenleyicisi olarak tescilli leonarditi gübre saymadı ve istisna dışında bıraktı. '),
  // 26 · cevher, cüruf, kül
  yirmi('26', DISI),
  ...CURUF,
  // 27 · yakıt, petrol, elektrik
  yirmi('27', DISI),
  yirmi('270300', gerekce(ozelge('03.05.2011', 'B.07.1.GİB.4.41.15.01-KDV-2010/17-44') + ': torf')),
  hammadde('271111 271121', '', 'Doğalgaz yalnız tescilli gübrenin ana hammaddesiyse istisnaya girer; ısınma ve enerji için kullanılan doğalgaz girmez. '),
  yirmi('271119000011', ORAN + '(II) 31 yalnız lisanslı dağıtıcının ve ondan alanların otogaz dışı LPG teslimini sayar; LPG’nin ithali, otogaz dahil, genel orandadır' + ozelge('11.04.2018', '64597866-130[28]-8878') + SONU),
  ['271320000011', { oran: '1', dayanak: '(I) B/10, s.5: penetrasyon asfalt (cut-back asfalt hariç)' + ozelge('19.09.2018', '36062021-130[28-2018/ÖZE-28]-E.62059') + ': ithali de %1' }],
  ['271600000000', { dayanak: 'm.1/1-a, s.1 · (II) 34, s.18', not: 'İndirimli oran yalnız mesken ve tarımsal sulama abonelerine yapılan elektrik teslimini sayar. Abone teslimi olmayan ithalatta genel oran %20 uygulanır.', secenekler: [{ percent: '20', label: 'Genel oran, abone teslimi değilse' }] }],
  // 28, 29 · kimyasallar
  yirmi('28 29', KIMYA),
  saglik('280440000000', GAZ), yirmi('280430000000 280410 280421 280429 281121', kimya(GAZ)),
  hammadde('2808 2814', ozelge('06.09.2016', '39044742-KDV 28-134045')),
  yirmi('280920000016 280920000017 283525 283526', kimya(ozelge('26.08.2016', '39044742-KDV.28-127550') + ': yem katkı maddesi')),
  yirmi('281129300011', kimya(GAZ)), yirmi('281129300019', kimya(ozelge('04.02.2016', '39044742-KDV 28-9223'))),
  etkin('283329800019', ozelge('10.07.2013', '39044742-KDV.28-1011')),
  etkin('283522', ozelge('16.10.2017', '39044742-130[KDV-28]-363503')),
  yirmi('283630000000', kimya(ozelge('07.09.2015', '85373914-130[53.01.135]-97'))),
  etkin('283699173000', ozelge('24.02.2012', 'B.07.1.GİB.4.16.16.02-300-11-115-88')),
  yirmi('284310900011', kimya(ozelge('07.11.2025', 'E-39044742-130[Özelge]-1449619'))),
  yirmi('284330000000', kimya(ozelge('30.12.2025', 'E-39044742-130[Özelge]-1740036'))),
  saglik('28444320'),
  yirmi('285390100000', kimya(ozelge('28.07.2017', '39044742-130[Özelge]-226233'))),
  yirmi('293371000000', kimya(ozelge('09.03.2017', '39044742-130[Özelge]-68333'))),
  // Cetvelde uluslararası ilaç adıyla (INN) anılan maddeler ile vitamin, hormon, alkaloid ve antibiyotikler
  etkin('290551 291462 291822 292146 292149000022 292149000023 292214 292219000024 292229009013 292231 292239000012 292239000013 292244 292411 292424 29242910 292429700011 292512 292630 29314930 293299009015 293311 29331910 29332910 293333 29333910 293339990027 293339990028 293341 29334930 293353 293354000012 293354000013 293354000014 293355 293359950031 293359950033 293359950034 293372 293379000013 293391 29339920 293399809027 293399809033 293399809034 29343010 293491 29349960 2936 2937 2939 2941 294200000029'),
  etkin('293623', ozelge('04.02.2015', '39044742-KDV 28-194') + ': lens solüsyonu genel oranda'),
  // 30 · eczacılık
  yirmi('300692000000', gerekce('; eczacılık ürünleri döküntüsü ilaç sayılmaz')),
  saglik('3001', ozelge('18.04.2025', 'E-39044742-130[Özelge]-505312') + ': belgesi olmayan insan menşeli üründe %20'),
  on('300212000011 300212000013 300241 300242 300290100000', L17 + ': insan ve hayvan sağlığı için kullanılan antiserum, immunglobulin, kan ve aşı' + ozelge('25.10.2011', 'B.07.1.GİB.4.34.17.01-KDV. 28-1867')),
  sor('3002', '(II) 17, s.12 ve (II) 18, 20, 22, s.13' + ozelge('30.01.2012', 'B.07.1.GİB.4.34.17.01-KDV 28-336'), 'İnsan ve hayvan sağlığı için kullanılan antiserum, immunglobulin, kan, kan ürünü ve aşı ile ruhsatlı ilaç ve belgeli tanı cihazı %10 KDV kapsamındadır. Toksin, mikroorganizma kültürü ve benzerleri ile araştırma ve sanayi gibi sağlık dışı kullanımda genel oran %20 uygulanır.', 'Sağlık için kullanılan kan ürünü, immunglobulin, ruhsatlı ilaç veya belgeli tanı cihazı'),
  ilac('3003 3004', ozelge('07.07.2011', 'B.07.1.GİB.4.99.16.02-KDV-28-59') + ozelge('23.05.2016', '39044742-KDV.28-64142')),
  saglik('3005 3006'),
  ilac('300660000000', ''),
  // 31 · gübre
  gubre('31', ozelge('22.06.2016', '39044742-KDV 28-85172')),
  // 32 · boya, macun
  yirmi('32', DISI), yirmi('320720900019', gerekce(ozelge('02.06.2016', '39044742-130-71712'))),
  sor('3213', L14 + ozelge('19.01.2012', 'B.07.1.GİB.4.34.17.01-KDV 28-193'), 'Sulu boya ve pastel boya %10 KDV kapsamındadır. GİB parmak boyasını da sulu boya saydı. Yağlı boya, akrilik ve diğerlerinde genel oran %20 uygulanır.', 'Sulu boya, parmak boyası veya pastel boya'),
  // 33 · parfümeri, kozmetik, ağız bakımı
  yirmi('33', DISI), yirmi('3301 3302', KIMYA),
  yirmi('330510 340111 340119 3401 3402', gerekce(TEMIZLIK)),
  sor('330610000000', L37, 'Diş macunu %10 KDV kapsamındadır. Karar diş tozunu ayrıca saymaz; tozda genel oran %20 uygulanır.', 'Diş macunu'),
  on('330620000000', L37 + ': diş ipliği'),
  sor('330690000000', L22 + ozelge('08.12.2022', 'E-64597866-130-25932'), 'Tıbbi cihaz yönetmeliği kapsamında olduğu belgelenen ürün %10 KDV kapsamındadır. GİB, tıbbi cihaz kaydı olmayan ağız bakım suyunda genel oranı uyguladı.' + GENEL, 'Yönetmelik kapsamında olduğu belgelenen ürün'),
  yirmi('330790009011', YOK + '; (II) 22 tıbbi cihaz indirimi ÖTV’ye tabi malları kapsamaz (9126 sayılı Karar; 33.07, ÖTV (IV)) · standart ithalat; özel koşullar hariç (ruhsatlı ilaç: (II) 18)' + ELLE),
  ilac('330790009019', ozelge('08.07.2011', 'B.07.1.GİB.4.10.15.01-KDV-2010/107-1261-A/-66') + ozelge('18.02.2013', '39044742-KDV 28-199')),
  // 34–37 · sabun, mum, protein, barut, film
  yirmi('34 36 37', DISI), yirmi('35', KIMYA),
  sor('3504', '(II) 17, s.12 ve (II) 18–20, s.13' + ozelge('16.09.2010', 'B.07.1.GİB.04.99.16.-35'), 'İnsan gıdası olarak kullanılan mama, insan ve hayvan sağlığı için kullanılan kan ürünü ve ruhsatlı veya ithaline izin verilen ilacın belgeli etkin maddesi %10 KDV kapsamındadır. Diğer pepton, protein ve deri tozunda genel oran %20 uygulanır.', 'Mama, sağlık için kan ürünü veya belgeli ilaç etkin maddesi'),
  tibbi('340700001000 340700009011 340700009013 340700009014'),
  yirmi('340700009012', gerekce(ozelge('26.05.2012', 'B.07.1.GİB.4.34.17.01-KDV. 28-1728') + ': oyun hamuru')),
  yirmi('3502', kimya(ozelge('05.08.2014', '39044742-KDV.28-2028') + ozelge('24.09.2018', '21152195-130[28-2018/1196]-E.368418'))),
  tibbi('370110000000 370210000000'),
  // 38 · çeşitli kimyasallar
  yirmi('38', KIMYA),
  sor('3808', '(II) 19, s.13' + ozelge('07.09.2015', '85373914-130[53.01.138]-98'), 'Tarım ve Orman Bakanlığınca zirai mücadele için ruhsatlandırılan bitki koruma ürünü %10 KDV kapsamındadır. Ev ve halk sağlığında kullanılan haşere ilacı ve diğer biyosidal üründe genel oran %20 uygulanır.', 'Ruhsatlı bitki koruma ürünü'),
  sor('380894', '(II) 18–20 ve 22, s.13' + ozelge('26.12.2016', '45404237-130[I-16-64]-304') + ozelge('12.06.2020', '39044742-130[Özelge]-E.412402'), 'Ruhsatlı ilaç veya bitki koruma ürünü ile tıbbi cihaz yönetmeliği kapsamında olduğu belgelenen dezenfektan %10 KDV kapsamındadır. Tıbbi cihaz indirimi ÖTV’ye tabi malları kapsamaz. Biyosidal dezenfektanda genel oran %20 uygulanır.', 'Belgeli ilaç, bitki koruma ürünü veya tıbbi cihaz'),
  tibbi('3821 3822'), yirmi('382219000011', gerekce('; su analizi kiti tıbbi tanı cihazı değildir')),
  etkin('382499610000 382499620000', ''),
  saglik('382499640000', ozelge('07.04.2014', '39044742-KDV.28-761')),
]);

export const kimyaKdv2027 = d => KDV_KIMYA_SATIR.find(([onek]) => d.startsWith(onek))?.[1] ?? null;
