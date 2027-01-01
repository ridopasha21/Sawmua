// İthalatta KDV · 41–43 ve 65. fasıllar, 63.05–63.10 ve 64.06. Kaynak ve karşılaştırma: kaynak/2027/kdv-41-65.md.
// 2007/13033 (II) 2, 4–8 (s.11–12) + KDV Sirküleri/60 bölüm 5.8 + GİB özelgeleri. Kurallar kdv-tekstil-2027.js ile aynıdır.
import { derle, on, ozelge, sor, yirmi } from './kdv-tekstil-2027.js';

const S = ' · KDV Sirküleri/60 ', DISI = 'm.1/1-a, s.1: (I) ve (II) sayılı listelerde yer almıyor';
const L2 = '(II) 2, s.11–12', DERI = '(II) 6-a, s.12' + S + '5.8.4', KURK = '(II) 6, s.12' + S + '5.8.4';
const CANTA = '(II) 8, s.12' + S + '5.8.6', HAZIR = '(II) 5, s.12' + S + '5.8.3', AKSAM = '(II) 7, s.12' + S + '5.8.5';
const MALZEME = 'Mensucat, vatka veya keçeden olan eşya %10 KDV kapsamındadır. Başka maddeden olanda genel oran %20 uygulanır.';

export const KDV_DERI_SATIR = derle([
  // 41 · ham post, deri ve kösele
  on('4101', L2),
  sor('4102', L2, 'Koyun ve kuzu ham derisi %10 KDV kapsamındadır. Astragan, karakul, persaniye, breitschwanz ve benzerleri ile Hint, Çin, Moğolistan ve Tibet kuzuları hariçtir.', 'Hariç tutulmayan koyun veya kuzu derisi'),
  yirmi('410320 410330', DISI),
  sor('410390', L2, 'Keçi ve oğlak ham derisi %10 KDV kapsamındadır. Yemen, Moğolistan ve Tibet keçi ve oğlakları ile diğer hayvanların ham derileri hariçtir.', 'Hariç tutulmayan keçi veya oğlak derisi'),
  on('4104 4105 4106 4107 4112 4113 4114 4115', DERI),
  // 42 · deri eşya, çanta
  yirmi('4201', DISI + ozelge('12.07.2011', '11-515-19-26')),
  on('420221 420222 420229', CANTA),
  sor('4202', CANTA, 'Bavul, valiz ve çantalar %10 KDV kapsamındadır. Cüzdan, gözlük kılıfı, silah kılıfı, müzik aleti mahfazası ve benzeri mahfazalarda genel oran %20 uygulanır.', 'Bavul, valiz veya çanta'),
  yirmi('420231 420232 420239 420292150000', 'm.1/1-a, s.1' + S + '5.8.6: cüzdan, kılıf ve mahfazalar hariç'),
  on('420292110000', CANTA),
  on('4203', DERI),
  yirmi('42050011 42050019 4206', DISI),
  sor('42050090', DERI + ozelge('31.03.2014', '39044742-KDV.28-672'), 'GİB deriden etiketi %10 KDV kapsamında saydı. Giyim eşyası ve benzerleri dışındaki deri eşyanın kapsamını doğrulayın.', 'Deri etiket, giyim eşyası veya benzeri'),
  // 43 · kürk
  yirmi('4301 4302 4303', 'm.1/1-a, s.1' + S + '5.8.4: kürkler ve kürkten eşya hariç'),
  sor('430219800000', KURK + ozelge('22.07.2011', 'KDV 28-1085'), 'GİB, tüyü üzerinde işlenmiş koyun ve kuzu postunu %10 KDV kapsamında saydı. Astragan, karakul ve benzerleri ile diğer hayvanların kürkleri hariçtir.', 'Tüyü üzerinde işlenmiş koyun veya kuzu postu'),
  sor('430219990019', '(II) 6-b, s.12' + S + '5.8.4', 'Karar yalnız sığırların (bufalo dahil) dabaklanmış ve aprelenmiş kürklerini sayar, eski kod 4302.19.95.00.19’dur. Diğer kürklerde genel oran %20 uygulanır.', 'Sığır veya bufalo kürkü'),
  sor('430220 430230100000 430230990019', KURK, 'İşlenmiş postun parçası, kırpıntısı ve döküntüsü %10, kürkün parçası %20 KDV kapsamındadır. Hangi hayvanın postu veya kürkü olduğunu doğrulayın.', 'İşlenmiş post parçası veya kırpıntısı'),
  sor('430310900016', KURK, 'İşlenmiş posttan giyim eşyası %10, kürkten giyim eşyası %20 KDV kapsamındadır. Kuzu kürkünden giysinin niteliğini doğrulayın.', 'İşlenmiş posttan giyim eşyası'),
  sor('4304', KURK + ' · (II) 4–5', 'Taklit kürk deri taklidi veya mensucat niteliğindeyse %10 KDV kapsamında olabilir. Eşyanın yapısını doğrulayın.', 'Mensucat veya deri taklidi'),
  // 63.05–63.10 · diğer hazır eşya
  yirmi('6305', 'm.1/1-a, s.1' + S + '5.8.3: çuval, torba ve benzerleri hariç' + ozelge('10.01.2024', 'E-84974990-130-19646')),
  sor('630612 630619', HAZIR, 'Örtüler %10 KDV kapsamındadır. GİB brandadan dikilmiş tenteyi 02.06.2010 tarihli özelgede genel orana tabi tuttu.', 'Örtü'),
  yirmi('630622 630629', DISI + ozelge('02.06.2010', 'KDV 28-154')),
  yirmi('630630', DISI + ozelge('23.02.2007', '54/5428-2334')),
  yirmi('630640', 'm.1/1-a, s.1 · (II) 5: yataklar hariç'),
  sor('630690', HAZIR, 'Kamp eşyası listede ayrıca sayılmaz. Örtü, kılıf veya ev tekstili niteliğini doğrulayın.', 'Örtü, kılıf veya ev tekstili'),
  on('630710', HAZIR),
  sor('630720', '(II) 5, s.12' + ozelge('01.12.2020', 'E.356143'), MALZEME, 'Mensucat, vatka veya keçeden'),
  sor('630790', HAZIR + ' · (II) 22, s.12', 'Mensucattan giyim aksesuarı, kılıf, örtü ve ev tekstili ile tıbbi cihaz sayılan maske ve örtüler %10 KDV kapsamındadır. GİB bisiklet örtüsü ve hortum kılıfında genel oranı uyguladı.', 'Kapsamdaki giyim aksesuarı, ev tekstili veya tıbbi cihaz'),
  sor('6308', HAZIR, 'Mensucat ve iplikten oluşan takım listede ayrıca sayılmaz. Takımın niteliğini doğrulayın.', 'Mensucat, iplik veya ev tekstili takımı'),
  sor('6309', HAZIR, 'Kullanılmış giyim eşyası %10 KDV kapsamındadır. Aynı koddaki diğer kullanılmış eşyayı ayrıca doğrulayın.', 'Kullanılmış giyim eşyası'),
  sor('6310', '(II) 3–4, s.12' + S + '5.8.1–5.8.2', 'Kapsamdaki mensucat ve ipliklerin döküntü ve kırpıntıları %10 KDV kapsamındadır. Hurda ve konfeksiyon kırpıntısında KDV Kanunu m.17/4-g istisnasını ayrıca kontrol edin.', 'Mensucat veya iplik döküntüsü'),
  // 64.06 · 2027’de tanımı değişen kodlar
  sor('6406', AKSAM, 'Sirküler, mensucat ve işlenmiş deri dışındaki ayakkabı aksamını hariç tutar. GİB 03.09.2014 tarihli özelgede taban çeliğini indirimli saydı. Malzemeyi ve kapsamı doğrulayın.', 'Mensucat veya işlenmiş deriden aksam'),
  // 65 · başlıklar
  on('6501 6505 650699100000', HAZIR),
  sor('650500903000 650500904000', HAZIR, 'Saç filesi her maddeden olabilir. ' + MALZEME, 'Mensucattan saç filesi'),
  sor('6502 6504', HAZIR + ozelge('28.04.2015', '64597866-130-11427'), 'Mensucattan şapka ve taslağı %10 KDV kapsamındadır. Kâğıt ipliği ve hasır gibi başka maddeden olanda genel oran %20 uygulanır.', 'Mensucattan şapka veya taslak'),
  sor('6506', HAZIR + ' · (II) 6-a', 'Mensucat, keçe veya işlenmiş deriden başlık, koruyucu olsa da %10 KDV kapsamındadır. Metal, plastik, kauçuk veya kürkten olanın kapsamını doğrulayın.', 'Mensucat, keçe veya işlenmiş deriden başlık'),
  sor('6507', HAZIR + ozelge('08.02.2016', '28-2015-2338'), 'Mensucattan şerit, astar, kılıf, siperlik ve çene altı kayışı %10 KDV kapsamındadır. Başka maddeden olanın kapsamını doğrulayın.', 'Mensucattan başlık aksamı'),
]);

export const deriKdv2027 = d => KDV_DERI_SATIR.find(([onek]) => d.startsWith(onek))?.[1] ?? null;
