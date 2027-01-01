import { ekler, gazAdlari, otimAdlari } from '../data/ugd-kimyasal-2027.js';

const satirlar = new Map();
for (const [ek, kodlar] of Object.entries(ekler)) {
  if (ek === '4') continue;
  kodlar.forEach((kod, i) => satirlar.set(kod, { ek, n: i + 1 }));
}
const izin = 'Çevre, Şehircilik ve İklim Değişikliği Bakanlığı izni';
const form = 'Formda kimyasal ve varsa ticari adları ayrı yazın. Net miktar, firma ve vergi bilgileri, menşe, yükleme ve transfer ülkeleri, kullanım amacı ve giriş gümrüğünü belirtin. Belge 31.12.2027’ye kadar geçerli. Süre bitimini izleyen 30 gün içinde Çevre, Şehircilik ve İklim Değişikliği Bakanlığına ulaştırın.';
const halon = [
  'Ek-9 · Yalnız belirtilen amaç ve sistemler değerlendirilir. Aşağıdaki iki yıl sırasıyla halonlu cihazlarla tasarlanmış araç, gemi vb. üretiminin ve mevcut araç, gemi vb. içinde halon kullanımının yasaklandığı 31 Aralık tarihlerini gösterir. 2020 ve 2025 bitişleri geçmiştir.',
  'Askerî yer araçları · Motor sabit 1301/1211/2402 (2010–2035). Mürettebat sabit 1301/2402 (2011–2040), taşınabilir 1301/1211 (2011–2020).',
  'Askerî su üstü gemileri · Sabit sistemler 2010 başlangıçlıdır. İnsan bulunan makine dairesi 1301/2402 (2040), insansız motor alanı 1301/1211/2402 (2035). İnsansız elektrik bölümü 1301/1211, komuta ve yakıt pompası odaları 1301, yanıcı sıvı deposu 1301/1211/2402 (2030). Hangar ve bakım alanı taşınabilir 1301/1211 (2010–2020).',
  'Askerî denizaltılar · Makine dairesi, komuta, dizel jeneratör ve elektrik bölümlerinde sabit 1301 (2010–2040).',
  'Hava taşıtları · Sabit 1301/1211/2402 için insansız kargo (2018–2040), motor kaportası ve yardımcı güç (2014–2040), lavabo atığı (2011–2020), kuru alan (2011–2040). Yakıt tankı etkisizleştirme sabit 1301/2402 (2011–2040). Kabin ve mürettebat taşınabilir 1211/2402 (2014–2025).',
  'Yanıcı gaz veya sıvı salınabilen yerlerde sabit 1301/2402 · Petrol, gaz ve petrokimya tesisleri (2010–2020), ticari kargo gemilerinde insan bulunan alanların etkisizleştirilmesi (1994–2020).',
  'Ulusal güvenlik için karada komuta ve iletişim tesisleri · Depolama sabit 1301/2402 (2010–2025), taşınabilir 1211 (2010–2020), boş depolama sabit 1301/2402 (2010–2020).',
  'Hava meydanı ve havaalanında çarpışma kurtarma aracı, hangar ve bakım alanı taşınabilir 1211 (2010–2020). Nükleer enerji ve araştırmada radyoaktif yayılma riski bulunan alanlar sabit 1301 (2010–2020). Ek-9 dipnotlarında insan bulunan alan için çalışma süresinin tamamı veya çoğu, insansız alan için yalnız bakım gibi sınırlı bulunma esas alınır.',
];
const urun = ['Saç spreyleri','Yalnız tıraş jelleri','Yalnız tıraş köpükleri','Vücut ve ter kokusu deodorantları','Yalnız spreyler','Yalnız sprey boya ve cilalar','Yalnız sprey aerosoller','Diğerleri','Yalnız sprey silikon aerosoller','Yangın söndürme cihazları (boş veya dolu)'];
function otim(ek,n) {
  if (ek === '1/C') return [
    ['Soğutma kompresörleri','Klimalar (87.01–05 araçlarına monte olanlar dahil, 8415.90 hariç)','Soğutucu, dondurucu ve ısı pompaları (84.15 klimaları, 8418.91.00.00.00 ve 8418.99 hariç)'][n-1]+' · Ek-1/A maddesi ile çalışıyorsa ithalat yasaktır (m.4).',
  ];
  if (ek === '1/B') {
    const bilgi = [urun[n-1]+' · Ek-1/A maddesi içeriyorsa m.4 gereği ithalat yasaktır.'];
    if (n === 10) bilgi.push('m.5/2 · 2903.76.10.00.00 veya 2903.76.20.00.00 içeren cihazda yalnız Ek-9 kritik kullanımı için '+izin+' gerekir.',...halon);
    return bilgi;
  }
  const bilgi = [otimAdlari[n-1]+'. '+'m.4 · Ek-1/A tanımına giren ozon tabakasını incelten maddenin (OTİM) ithalatı yasaktır.'];
  if (![1,2,3,8,9,10,11,12,43].includes(n)) return bilgi;
  bilgi.push('m.5–8, 14 · İstisna için '+izin+' ve tescilde Ek-5 OTİM Kontrol Belgesi gerekir. Yalnız laboratuvar veya zorunlu kullanım (Ek-8) ya da kritik halon kullanımı (Ek-9) değerlendirilir.',
    'Ek-8 (s.21–22) hidrokloroflorokarbonları dışarıda tutar. Referans, kalibrasyon, araştırma ve alternatif yokluğu koşullarını kontrol edin. Temizlik veya makul alternatif bulunan analizler uygun değildir. Zorunlu kullanımda 3 litreden küçük yüksek basınçlı silindir veya 10 mm kalınlıkta cam ampul ve piyasaya arz öncesi “laboratuvar ve analitik amaç dışında kullanılamaz” ibaresi gerekir.',
    'İhracatçı ülkedeki çıkış işlemleri bitmeden Bakanlığa bir form, proforma fatura ve analiz belgesi asılları ile noter tasdikli çevirileri, orijinal yapışkan etiket (üretici, CAS, açık ad, Türkçe uyarılar) ve ödeme dekontu sunulur. Proformada tarih, numara, menşe, GTİP, kg ve toplam değer, analizde proforma tarih ve numarası gerekir. Kaşe, yetkili adı, ıslak imza, bileşim ve saflık bilgilerini m.7 ile karşılaştırın. Tescilden önce denetim istenebilir. Belge elektronik olabilir ve düzenlendiği yıl sonunda sona erer, süre değişmez.');
  bilgi.push('Ek-5 · İthalatçı kayıt belge numarası ile ihracatçı bilgilerini ekleyin. '+form);
  if ([8,9,10].includes(n)) bilgi.push(...halon);
  return bilgi;
}

function gaz(n) {
  const bolum = n<=19?1:n<=26?2:n===27?3:n<=61?4:5;
  const bilgi = ['Ek-2 bölüm '+bolum+' · '+gazAdlari[n-1]+'. '+'m.9 · Tek kullanımlık kapta ithalat yasaktır. Yalnız laboratuvar ve zorunlu kullanım istisnasını kontrol edin.'];
  bilgi.push('m.3 · Yeniden kullanılamayan veya doldurulmak üzere piyasaya sunulamayan, kullanımdan sonra atık sayılan kapları kontrol edin. Bölüm 5 karışımında en az bir bölüm 1 maddesi bulunup bulunmadığını doğrulayın.');
  if (n===104) bilgi.push('m.10/4 · 3827.69.00.00.12 için Kontrol Belgesi aranmaz. Bu istisna kap yasağını kaldırmaz.');
  else bilgi.push('m.10/3 · Tek kullanımlık kapta laboratuvar ve zorunlu kullanım için FARAVET’e giriş yapılmaz. Bakanlığa iki Ek-6, proforma fatura ve analiz sertifikasının asılları, noter tasdikli çevirileri, fotokopileri ve banka dekontuyla başvurun. Proformada menşe, GTİP, kg ve ihracatçı kaşesini, analizde proforma tarih ve numarası ile üretici kaşesini, her ikisinde yetkili ıslak imzasını kontrol edin.');
  if (n!==104) bilgi.push('Ek-6 · Ton CO₂ eşdeğerini de belirtin. '+form);
  if (bolum===1 || bolum===5) {
    bilgi.push('m.10/5 · Tek kullanımlık kapta laboratuvar ve zorunlu kullanım hariç Bakanlığın yıllık ülke kotası uygulanır.');
    if (n!==104) bilgi.push(
      'm.10–11, 14 · Dökme halde kapta saf, kullanılmış, geri dönüştürülmüş veya ıslah edilmiş ürün için FARAVET başvurusu ve Tek Pencere üzerinden elektronik Hidroflorokarbon Kontrol Belgesi gerekir. Tescilde aranır. Faturaya bağlı, devredilemez ve yıl sonuna kadar tek beyanname için geçerlidir. Aynı beyannamede birden çok kimyasal olabilir. Sistem sorununda Bakanlığın yöntemi uygulanır.',
      'Dahilde İşleme Rejimi kapsamında ihraç kaydıyla bu dökme ithalatta 44. haneye 25260780062185900123261 girilir. Hidroflorokarbon Kontrol Belgesi aranmaz, FARAVET kaydı zorunludur.');
  }
  return bilgi;
}

function kks(tarih) {
  if (tarih<'2027-07-01') return ['Ek-4 · 28 ve 29. fasıllarda m.13 ve 14/1-ç henüz yürürlükte değil. KKS Kayıt Belgesi kontrolü 1 Temmuz 2027’de başlar. KKDİK kayıt yükümlülükleri saklıdır.'];
  return ['Ek-4 · 28 ve 29. fasıllarda 1 Temmuz 2027’den itibaren tescilde Kimyasal Kayıt Sisteminden (KKS) Kayıt Belgesi aranır (m.13, 14/1-ç). KKDİK kayıt yükümlülükleri saklıdır.',
    'Belge yalnız uygun koşulda ithalatçı veya temsilcisi ilgili referansı 44. haneye yazarsa aranmaz. Beyandan ithalatçı sorumludur.',
    'KKDİK m.4’e göre yılda 1 tonun altı → 27336589000007766800120. Geçici m.2/1-b veya c → 27081269000007717586300. m.2 veya 16 uyarınca genel kayıt muafiyeti → 27283011605289568710631.'];
}

export function kimyasalBul(kod,tarih) {
  const fasil = ekler[4].includes(kod.slice(0,2));
  const haric = /^(841590|841891000000|841899)/.test(kod);
  const eslesen = haric ? [] : [4,6,12].map(u=>satirlar.get(kod.slice(0,u))).filter(Boolean);
  if (!eslesen.length && !fasil) return [];
  const detay = ['m.1 · Serbest dolaşıma giriş, dahilde işleme, gümrük kontrolü altında işleme ve geçici ithalat rejimlerinde ürün tanımını, bileşimi ve varsa CAS numarasını resmî satırla karşılaştırın. GTİP tek başına karar verdirmez.'];
  if (tarih<'2027-02-15' && eslesen.length) detay.unshift('Geçici m.1 · 1 Ocak 2027’den önce çıkış ülkesinde Türkiye’ye sevk için taşıma belgesi düzenlenmiş veya gümrüğe sunulmuş eşyaya ilk 45 gün 2026/6 uygulanır. Önce bu koşulu kontrol edin.');
  const baslik = ({ek,n}) => 'Ek-'+ek+', sıra '+n;
  for (const satir of eslesen) {
    const {ek,n} = satir;
    if (eslesen.length>1) detay.push(baslik(satir));
    detay.push(...(ek==='2'?gaz(n):ek.startsWith('3')?diger(ek,n):otim(ek,n)));
  }
  if (fasil) detay.push(...kks(tarih));
  detay.push('m.15–16 · Uygulamada Ticaret Bakanlığı Ürün Güvenliği ve Denetimi Genel Müdürlüğü yetkilidir. Aykırılık, yanıltıcı beyan, sahte veya tahrif edilmiş belgede gümrük, çevre ve teknik düzenleme yaptırımları uygulanabilir.');
  return [{no:'2027/6',ad:'Çevrenin Korunması Yönünden Kontrol Altında Tutulan Kimyasalların İthalat Denetimi Tebliği',
    kosul:eslesen.length?eslesen.map(baslik).join(' / '):'Ek-4 · Fasıl '+kod.slice(0,2),
    detay,url:'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-32.pdf'}];
}

const kapsamA = [
  'Krosidolit','Amozit','Antofillit','Aktinolit','Tremolit','Krizotil (beyaz asbest)','Diğer asbestler',
  'Fenilcıva asetat','Fenilcıva propiyonat','Fenilcıva 2-etilhekzanoat','Fenilcıva oktanoat','Fenilcıva neodekanoat',
  'Yalnız hekzaklorobütadin','Lindan','Gama izomeri %99’dan az HCH','Aldrin, klordan veya heptaklor','Mirex','DDT',
  'Hekzaklorbenzen','Pentaklorbenzen','Hekzabromobifeniller','DBBT','Ugilec 121 veya 21','Ugilec 141',
  'Poliklorlu terfeniller','Poliklorlu bifeniller','4-nitrobifenil','Pentaklorofenol','Pentaklorofenol tuz ve bileşikleri',
  'Yalnız difenileter oktabromo türevleri (C12H2Br8O), madde olarak veya bileşen ve karışımlarda ağırlıkça %0,1’den fazla. Eşya veya alev geciktirici bölümünde bu sınır aşılırsa piyasaya arz edilemez',
  'Dieldrin','Endrin','Klordekon','Endosülfan','2-naftilamin','2-naftilamin tuzları','Yalnız 4-aminobifenil ve tuzları','Benzidin ve tuzları',
  'DBB (CAS 75113-37-0), madde olarak veya karışımda ağırlıkça %0,1 ve üzeri',
  'Net 300 gramı aşmayan ambalajda DDT','Klorlanmış hidrokarbon esaslı dikofol içeren haşarat öldürücüler',
  'Yalnız PCB ve %0,005’ten yüksek konsantrasyonda PCT (CAS 61788-33-8) içerenler',
  'Aldrin, toksafen, klordan, klordekon, DDT, dieldrin, endosülfan, endrin, heptaklor veya mirex içerenler',
  'Lindan dahil HCH içerenler','Pentaklorbenzen veya hekzaklorbenzen içerenler','PFOS, tuzları, perflorooktan sülfonamidler veya perflorooktan sülfonil florür içeren karışım ve müstahzarlar',
  'Poliklorlu naftalenler','Amyant içerenler','İşlenmiş lifler ve karışımlar','İplikler','Dokunmuş veya örme mensucat','Diğerleri','Giyim eşyası, aksesuar, ayakkabı ve başlık','İşlenmiş amyant ve karışımlar','Diğerleri','Fren balataları','Diğerleri','Diğerleri',
];
const kapsamB = [
  'HBCD','Perflorooktan sülfonik asit','Amonyum perflorooktan sülfonat','Lityum perflorooktan sülfonat','Potasyum perflorooktan sülfonat',
  'Perflorooktan sülfonik asidin diğer tuzları','Yalnız PFHxS, tuzları ve ilgili bileşikler','Yalnız pentabromdifenil eter',
  'Dekabromodifenil eter','Tetrabromodifenil eter','Hexabromodifenil eter','Heptabromodifenil eter','Perflorooktanoik asitler ve tuzları',
  'Tetra, penta, hexa, hepta veya octabromodiphenyl eter içerenler','Kısa zincirli klorlu parafin (C10–C13) içerenler',
];
function diger(ek,n) {
  const a = ek==='3/A';
  const esik = n>=35 && n<=38 ? ' · Madde olarak veya karışım içinde ağırlıkça %0,1’den yüksek konsantrasyonda' : '';
  return [(a?kapsamA:kapsamB)[n-1]+esik+'. m.12 · Kapsamdaki madde, karışım ve eşyanın ithalatı yasaktır.',
    a?'Tek istisna laboratuvarda referans standart olarak kullanımdır.':'İstisna için Kalıcı Organik Kirleticiler Hakkında Yönetmelik Ek-2 muafiyetleri, bilimsel araştırma ve geliştirme veya laboratuvarda referans standart kullanımı koşullarından biri gerekir.',
    'm.12/2, 14 · İstisnada Çevre, Şehircilik ve İklim Değişikliği Bakanlığına başvurun. Tescilde Ek-7 Muafiyet Beyanı Kabul Yazısı aranır. İthalatçı ve irtibat kişisi, madde adı, CAS, GTİP, ton/yıl, amaç, içerik, eşya türü, konsantrasyon, muafiyet konusu, dayanağı, gerekçesi ve ilgili gümrüğü belirtin.'];
}
