// RG 31.12.2026/33477 4. mükerrer, Ek-1. Her grup aynı standart hücresini paylaşır.
// SHA-256 5bec9c235334431c209017adb0a8f21cd31c551ebeee983f64e370556e65f4a5
export const STANDART_URL='https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-27.pdf';
const gruplar=[];
function grup(sira,standart,...satirlar){
  gruplar.push(...satirlar.map(([kod,ad],i)=>[kod,sira+i,ad,standart]));
}
const d='Diğerleri';
// s.7–9
grup(1,'TS 2222 · Asetilen üretiminde kullanılan karpit',['284910000000','Kalsiyum karbür']);
grup(2,'TS 3778 EN 1783 · Kibritler, performans özellikleri, emniyet ve sınıflandırma',['360500000000','Kibritler (36.04 pozisyonundaki pirotekni eşyası hariç)']);
grup(3,'TS EN 615 · Yangın söndürücü tozlar (Sınıf D tozları hariç). Köpük konsantreleri için TS EN 1568-1 (suyla karışmayan sıvılar, orta genleşme), TS EN 1568-2 (suyla karışmayan, yüksek), TS EN 1568-3 (suyla karışmayan, düşük), TS EN 1568-4 (suyla karışabilen, düşük)',
  ['381300000013','Bromoklordiflormetan, bromotriflormetan veya dibromotetrafloretan içerenler'],
  ['381300000014','Metan, etan veya propan hidrobromoflorkarbonlar (HBFC’ler) içerenler'],
  ['381300000015','Metan, etan veya propan hidrokloroflorkarbonlar (HCFC’ler) içerenler'],
  ['381300000016','Bromoklormetan içerenler'],['381300000017',d]);
grup(8,'TS ISO 7375-1 (boyutlar), TS ISO 7375-2 (performans) · Çekici ile römork arasındaki havalı fren bağlantılarında kullanılan helezon hortum takımları',
  ['391733000000','Diğerleri (başka bir şekilde diğer maddelerle birleştirilmemiş veya takviye edilmemiş) (bağlantı elemanları olan)']);
grup(9,'TS 5914 · Tarımda kullanılan PVC filmler',['392030000000','Stiren polimerlerinden olanlar'],['392049100000','Kalınlığı 1 mm’yi geçmeyenler']);
grup(11,'TS 1846 · Sıvılaştırılmış petrol gazları ve havagazı için hortumlar',['400911000000','Bağlantı elemanları olmayanlar']);
grup(12,'TS EN ISO 6134 · Doygun buhar için lastik hortum ve hortum takımları',['400921009011','Alçak ve yüksek basınçlı buhar için hortumlar']);
grup(13,'TS EN ISO 2398 · Tekstil takviyeli basınçlı hava kauçuk hortumları. TS EN ISO 3821 · Gaz kaynak donanımları, kaynak yapma, kesme ve benzeri işler için lastik hortumlar',['400941009000',d]);
const kolon=(alt,ust,yiv)=>'Dış çevresi '+alt+' cm’yi geçen fakat '+ust+' cm’yi geçmeyen, kesiti trapez şeklinde (V-kolanlar), '+(yiv?'V-yivli olan':'V-yivli olanlar hariç')+' sonsuz transmisyon kolanları';
grup(14,'TS 198 · V kayışlar',
  ['401011000000','Sadece metalle takviye edilmiş olanlar'],['401012000000','Sadece dokumaya elverişli maddelerle takviye edilmiş olanlar'],['401019000000',d],
  ['401031000000',kolon(60,180,true)],['401032000000',kolon(60,180,false)],['401033000000',kolon(180,240,true)],['401034000000',kolon(180,240,false)],['401039000000',d]);
grup(22,'TS 11846 · Tekstil mamulleri, el örgü iplikleri',
  ['520710000000','Ağırlık itibariyle %85 veya daha fazla pamuk içerenler'],['520790000000',d],
  ['540600000000','Sentetik ve suni filament iplikleri (dikiş ipliği hariç) (perakende olarak satılacak hale getirilmiş)'],
  ['551110000000','Sentetik devamsız liflerden (ağırlık itibariyle %85 veya daha fazla sentetik devamsız lif içerenler)'],
  ['551120000000','Sentetik devamsız liflerden (ağırlık itibariyle %85’ten az sentetik devamsız lif içerenler)'],['551130000000','Suni devamsız liflerden']);
// s.9–13
const yay='TS 4696 · Yay yapımında kullanılan soğuk haddelenmiş çelik şeritler';
const soguk='TS EN 10130 · Soğuk şekillendirme için soğuk haddelenmiş düşük karbonlu çelik yassı mamuller, teknik teslim şartları';
const elektrik='TS EN 10341 · Yarı işlenmiş durumda teslim edilen alaşımsız ve alaşımlı elektrik çeliğinden soğuk haddelenmiş sac ve şerit';
grup(28,yay+'. '+soguk,['720915009000',d]);
grup(29,elektrik,['720917100019',d],['720918100019',d]);
grup(31,yay,['720925009000',d]);
const yuzey='Sadece yüzey işçiliğine tabi tutulmuş veya dikdörtgenden (kare dahil) başka şekillerde basitçe kesilmiş';
grup(32,'TS EN 10202 · Soğuk haddelenmiş teneke mamuller, elektrolitik kalay kaplı ve elektrolitik krom/krom oksit kaplı çelik',
  ['721012200011',yuzey],['721012200080',yuzey],['721050001011',yuzey],['721050009011',yuzey]);
const karbon='Ağırlık itibariyle %0,6 veya daha fazla karbon içerenler';
grup(36,elektrik+'. '+yay,['721123201000','Şeritler'],['721123202000','Yassı çubuklar'],
  ['721129001011','Ağırlık itibariyle %0,25 veya daha fazla fakat %0,6’dan az karbon içerenler'],['721129001012',karbon]);
const kesit='Enine kesitinin en geniş yeri 0,8 mm veya 1,5 mm (1,5 dahil) ye kadar olanlar';
grup(40,'TS EN 50189 · Hava hattı iletkenleri için çinko kaplanmış çelik teller. TS EN IEC 63248 · Havai hatlar için eşmerkezli örgülü iletkenlerde kullanılan kaplanmış veya kılıflı metal teller',
  ['721720300011',kesit],['721720300013','Enine kesitinin en geniş yeri 6 mm’den fazla olanlar'],
  ['721720500012',kesit],['721720500013','Enine kesitinin en geniş yeri 1,5–6 mm (6 dahil) ye kadar olanlar'],['721720900000',karbon]);
const dokum='Haddelenmiş veya sürekli döküm suretiyle elde edilmiş';
const dovme='Dövülmüş';
grup(45,'TS EN 10213+A1 · Basınç amaçlı çelik dökümler. TS EN ISO 683-5 · Isıl işlem görebilen çelikler, alaşımlı çelikler ve otomat çelikleri, nitrürleme çelikleri',
  ['721810000000','Külçe veya diğer ilk şekillerde'],['721891100011',dokum],['721891100012',dovme],
  ['721891800011',dokum],['721891800012',dovme],['721899110000',dokum],['721899190000',dovme],['721899200000',dokum],['721899800000',dovme]);
const takim='Takım çeliğinden olanlar';
const haddeli='Sadece haddelenmiş, sadece yüzey işçiliğine tabi tutulmuş (plakaj dahil) veya dikdörtgenden (kare dahil) başka şekillerde basitçe kesilmiş';
const dar='Genişliği 500 mm’yi geçmeyenler';
const genis='Genişliği 500 mm’yi geçenler';
const ince='Kalınlığı 4,75 mm’den az olanlar';
const cap='Çapı 80 mm veya daha fazla olanlar';
const plakaj='Sıcak haddelenmiş ve çekilmiş (sadece plakaj yapılmış)';
const krom='Ağırlık itibariyle en az %0,9 en fazla %1,15 karbon, en az %0,5 en fazla %2 krom ve eğer varsa en fazla %0,5 molibden içerenler';
grup(54,'TS EN ISO 4957 · Takım çelikleri. '+soguk,
  ['722410100000',takim],['722410900000',d],
  ['722490020011','Enine kesiti dikdörtgen (kare dahil) şeklinde olanlar veya sıcak haddelenmiş veya sürekli döküm suretiyle elde edilmiş ve dövülmemiş olanlar'],
  ['722490020019',d],['722490030000','Yüksek hız çeliğinden olanlar'],
  ['722490050000','Ağırlık itibariyle %0,7 veya daha az karbon ve %0,5 veya daha fazla fakat %1,2 veya daha az manganez ve %0,6 veya daha fazla fakat %2,3 veya daha az silisyum içerenler, ağırlık itibariyle %0,0008 veya daha fazla bor ile bu faslın 1 (f) notunda belirtilen minimum miktarlardan az oranda herhangi bir elementi içerenler'],
  ['722490070000',d],['722490140000',d],['722490180000',dovme],['722490310000',krom],['722490380000',d],['722490900000',dovme],
  ['722530100000',takim],['722530300011',haddeli],['722530300019',d],['722530900011','Asitlenmiş olanlar'],['722530900019',d],
  ['722540120000',takim],['722540150011',haddeli],['722540150019',d],['722540400000','Kalınlığı 10 mm’yi geçenler'],
  ['722540600000','Kalınlığı 4,75 mm veya daha fazla fakat 10 mm’yi geçmeyenler'],['722540900000',ince],
  ['722550200021',haddeli],['722550200029',d],['722550200031',haddeli],['722550200039',d],
  ['722550800011','Kalınlığı 3 mm veya daha fazla olanlar'],['722550800012','Kalınlığı 3 mm’den az olanlar'],
  ['722619100011','Vat kaybı itibariyle 0,75 vat ve daha az vat kaybı olanlar'],['722619100019',d],
  ['722619800011',genis],['722619800012',dar],['722620000011','Sadece sıcak haddelenmiş'],
  ['722620000012','Sıcak haddelenmiş, sadece plakaj ameliyesine tabi tutulmuş olup, genişliği 500 mm’yi geçmeyenler'],
  ['722620000013','Sadece soğuk haddelenmiş veya sadece yüzey işçiliğine tabi tutulmuş (plakaj dahil) olup genişliği 500 mm’yi geçenler'],
  ['722620000021',d],['722691200000',takim],['722691910000','Kalınlığı 4,75 mm veya daha fazla olanlar'],['722691990000',ince],
  ['722692000011',genis],['722692000012',dar],['722790950000',d],['722830410000','Çapı 80 mm veya daha fazla, enine kesiti daire şeklinde olanlar'],
  ['722830490000',d],['722830610000',cap],['722830700000','Enine kesiti dikdörtgen şeklinde olanlar (kare hariç), dört yüzeyi de sıcak haddelenmiş olanlar'],
  ['722830890000',d],['722840900000',d],['722850400000',krom],['722850610000',cap],['722850690011','Çapı 15 mm veya daha az olanlar'],
  ['722850690019',d],['722850800000',d],['722860200011',plakaj],['722860200019',d],['722860800011',plakaj],['722860800019',d]);
export const STANDART_2027=gruplar;
