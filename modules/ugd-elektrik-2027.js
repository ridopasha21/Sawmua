import { CE_2027 } from '../data/ugd-ce-2027.js';
import { TELSIZ_2027 } from '../data/ugd-telsiz-2027.js';

const ce = new Map(CE_2027.map(row => [row[0], row]));
const telsiz = new Map(TELSIZ_2027);
const pdf = 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-';

// 2027/9 Ek-1. Ek-2 sütununda belirtilmeyen teknik düzenlemeleri GTİP'ten çıkarsama.
// Ek-1 ayrıca makineler için 2016/1628/AB (emisyon) ve 2000/14/AT
// (çevresel gürültü) içerir. Ek-2 hiçbir satıra bu düzenlemeleri atamıyor.
const mevzuat = {
  LVD: 'Belirli Gerilim Sınırları İçin Tasarlanan Elektrikli Ekipman (2014/35/AB)',
  EMC: 'Elektromanyetik alan yaratan veya bu alandan etkilenen ürünlerde elektromanyetik uyumluluk (2014/30/AB)',
  Asansör: 'Asansör güvenlik aksamları (2014/33/AB)',
  'Basınçlı Ekipmanlar': '2014/68/AB',
  'Basit Basınçlı Kaplar': '2014/29/AB',
  'Gaz Yakan Cihazlar': '2016/426/AB',
  'Sıcak Su Kazanları': 'Sıvı ve gaz yakıtlı yeni sıcak su kazanlarının verimlilik gerekleri (92/42/AT)',
  ATEX: 'Muhtemel patlayıcı ortamda kullanılan teçhizat ve koruyucu sistemler (2014/34/AB)',
  'Eko-Tasarım': 'Enerji ile ilgili ürünlerin çevreye duyarlı tasarımı (aspiratör ve davlumbazlar, fırınlar, elektrik motorları, ışık kaynakları, klimalar, vantilatörler, elektrikli süpürgeler, su ve devirdaim pompaları, bulaşık, çamaşır, kurutmalı çamaşır, çamaşır kurutma ve kaynak makineleri, elektronik ekranlar, buzdolabı ve derin dondurucular)',
  'Enerji Etiketlemesi': 'Enerji Etiketlemesi Çerçeve Yönetmeliği (aspiratör ve davlumbazlar, fırınlar, ışık kaynakları, klimalar, vantilatörler, bulaşık, çamaşır, kurutmalı çamaşır ve çamaşır kurutma makineleri, elektronik ekranlar, buzdolabı ve derin dondurucular)',
  'Piroteknik Maddeler': '2013/29/AB',
  'Patlayıcı Maddeler': 'Sivil kullanım amaçlı patlayıcı maddeler (2014/28/AB)',
  'Gezi Tekneleri': 'Şişme botlar',
  RoHS: 'Elektrikli ve elektronik eşyalarda bazı zararlı maddelerin kullanımının kısıtlanması',
};

export function elektrikBul(kod) {
  const sonuc = [];
  if (ce.has(kod)) {
    const [, sira, ad, teknik] = ce.get(kod);
    const yetkili = teknik.includes('Gezi Tekneleri') ? 'Ulaştırma ve Altyapı' : 'Sanayi ve Teknoloji';
    const detay = Object.entries(mevzuat).filter(([isim]) => teknik.includes(isim))
      .map(([isim, aciklama]) => isim + ' · ' + aciklama);
    sonuc.push({
      no:'2027/9', ad:'“CE” İşareti Taşıması Gereken Bazı Ürünlerin İthalat Denetimi Tebliği',
      url:pdf+'35.pdf', kosul:'Ek-2, sıra '+sira+' · '+ad+' · '+teknik,
      detay:['Ek-1 · '+yetkili+' Bakanlığı · '+detay.join(' / '), ...belgeler(true)],
    });
  }
  if (telsiz.has(kod)) sonuc.push({
    no:'2027/8', ad:'Telsiz Ekipmanlarının İthalat Denetimi Tebliği',
    url:pdf+'34.pdf', kosul:'Ek-1 · '+telsiz.get(kod)+' · Telsiz Ekipmanları Yönetmeliği (2014/53/AB)',
    detay:[
      'm.5/4 · Kodlu veya kriptolu haberleşme yönetmeliği kapsamında TAREKS’te kriptolu olduğu beyan edilen tüm ürünler için BTK’dan alınan kurum onayının elektronik ortamda TAREKS’e yüklenmesi zorunludur.',
      'm.9/3 · Fiili denetimde ürünün bu tebliğ dışında farklı bir teknik düzenlemeye tabi olduğu tespit edilirse o düzenleme kapsamında da denetim yapılabilir.',
      'm.12 · SMS hizmeti olan cihazlarda Kısa Mesaj Hizmetlerinde Türkçe Karakter Kullanımına Dair Yönetmeliğe uyum zorunludur. Elektronik kimlikli cihazların IMEI bilgilerini ve gümrük beyannamesini ithalatı izleyen 15 gün içinde elektronik ortamda BTK’ya sunun.',
      ...belgeler(false),
    ],
  });
  return sonuc;
}

function belgeler(isCE) {
  const ek = isCE ? 'Ek-3' : 'Ek-2';
  const onceki = isCE ? '2026/9' : '2026/8';
  return [
    'm.1, 4–5 · Serbest Dolaşıma Giriş Rejimi. Hariçte İşleme Rejimi uyarınca ihraç edilip geri gelen eşya kapsam dışıdır. 2025/28 uyarınca TAREKS’te firma tanımı ve en az bir yetkili kullanıcı gerekir.',
    ek+' (1–2) · Tescil öncesinde TAREKS’e parti bilgilerini, fatura veya proforma faturayı ve duruma uygun gümrük belgelerini yükleyin. Geçici depolama veya tam beyanlı yaygın basitleştirilmiş usulde özet beyan, TIR karnesi, transit refakat veya taşıma belgesi (konşimento, CMR, CIM). Serbest bölgede işlem formu veya ön statü belgesi. Varsa önceki rejim beyannamesi, m.11/3 kapsamında gerekirse gümrük beyannamesi.',
    'Fiili denetim · '+ek+(isCE
      ? ' (3) AB Uygunluk Beyanı ve Türkçe tercümesinin onaylı örneği.'
      : ' (3–6) AB Uygunluk Beyanı (başka dildeyse onaylı Türkçe çeviriyle), gümrüklü sahada çekilmiş ürün görselleri ve Türkçe tanıtım ve kullanım kılavuzu. Gemi Teçhizatı Yönetmeliği kapsamındaki ürünlerde Ek-2/6 beyanı yalnız A.TR’siz üçüncü ülke menşeli ürünler için, başka dildeyse onaylı Türkçe çeviriyle.'),
    'm.9 · Fiili denetim belgelerini başvuru günü dahil 20 iş günü içinde TAREKS’e yükleyin. Sistemde talep üzerine ek süre verilir. İlave bilgi ve belge istenebilir. Talep edilirse yıldızlı belgelerin asılları veya onaylı örnekleri gerekir. Süre aşımı, mevzuata aykırılık veya ilgilisince düzenlenmemiş belge olumsuz sonuç doğurur.',
    'm.6–8 · A.TR beyanı, '+(isCE?'sanayicinin veya adına ithal eden tedarikçinin üretim girdisi için Sanayi ve Teknoloji Bakanlığı ya da yetkilendirdiği kuruluşun muafiyet yazısını TAREKS’e yüklemesi, ':'')+'kendi ihtiyacı için ithalat yapan sanayicinin TAREKS’te tanımlı '+(isCE?'AQAP veya GMP':'AQAP')+' belgesi doğrudan referans sağlayabilir. AQAP'+(isCE?' veya GMP':'')+' sahibi sanayici aynı ürün için bu referansı yıl sonuna kadar kullanır. Risk analiziyle bu hallerde de fiili denetim mümkündür. Fiili denetime seçilmeyen ürüne doğrudan referans verilir. Kapsam dışı beyanı başvuruda denetim birimine yapılır.',
    ...(isCE ? ['Üretim girdisi muafiyetinde usulsüz belge veya kullanım tespitinde mevcut yazı iptal edilir ve Bakanlığın belirlediği süre boyunca yeni yazı düzenlenmez.'] : []),
    'm.11–12 · TAREKS referansı beyannamenin 44. hanesine yazılır. Genel geçerlilik süresi 1 yıldır. GY 446/1(a–c) geri gelen eşya ve 2009/15481 sayılı Karar’ın beşinci kısmında başvuru yapılmaz, 44. hanede sırasıyla m.11/5 ('+(isCE?'24090099909722693429626':'24080099908250780421812')+') ve m.11/4 ('+(isCE?'18090099109115014436576':'18080099108115014436576')+') referansları aranır. GTİP değişikliğiyle kapsama giren gözetim altındaki eşya denetime yönlendirilirse yeniden m.5 uygulanır. Referans uygunluk kanıtı değildir. Güvenlik ve belgelerden ithalatçı sorumludur.',
    'Yürürlük 01.01.2027 · Geçici m.1 · Bu tarihten önce çıkış ülkesinde Türkiye’ye ihracat için taşıma belgesi düzenlenmiş veya gümrüğe sunulmuş ürünlerde, 28.02.2027 dahil TAREKS başvurusu ve ithalatçının talebiyle '+onceki+' uygulanır.',
  ];
}
