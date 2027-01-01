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
export const STANDART_2027=gruplar;
