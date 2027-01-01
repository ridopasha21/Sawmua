import { ATIK_EK1_2027, ATIK_URL } from '../data/ugd-atik-2027.js';

export const atikUyari = '2027/3 için yalnız Ek-1 işlendi. Ek-2/A ve Ek-2/B yasak listeleri doğrulanmadı. Atık kodu ve eşya tanımı ayrıca kontrol edilmeli. Eşleşme olmaması izin veya muafiyet anlamına gelmez.';
const tablo = new Map(ATIK_EK1_2027.map(([kod, ad], i) => [kod, { kod, ad, sira: i + 1 }]));
const dir = 'Dahilde İşleme İzin Belgesi veya Dahilde İşleme İzni kapsamında ihraç kaydıyla';
const belge = 'Geçici Faaliyet Belgesi veya Çevre İzin ve Lisans Belgesi';
const merci = 'menşe veya çıkış ülkesinin yetkili merciinden veya akredite kuruluşlarından';

function ozelKosullar(kod) {
  const detay = [];
  const poz = kod.slice(0,4);
  const plastik = ['3901','3902','3904','3905','3906','3907','3908','3912'].includes(poz);
  if (poz === '3901') detay.push(
    'm.5/1(a), 2 · Granülü münhasıran '+dir+' ithal eden veya yalnız ihraç edilecek ürünlerin serbest bölgedeki üretiminde girdi olarak kullanan sanayiciler ithal edebilir. Bu halde '+belge+' aranmaz.',
    'm.6/5 · Bu bentte serbest bölgeye getirilecek Ek-1 maddesi için önceden Serbest Bölge Müdürlüğünden izin alınır. Ek-1 tanımı dışındaysa Müdürlüğe Ek-7 Üretici Belgesi ve üretici analiz sertifikası ile başvurulur.');
  if (['3902','3904','3905','3906','3908','3912'].includes(poz)) detay.push(
    'm.5/1(b), 2 · Granülü münhasıran '+dir+' ithal eden sanayiciler için '+belge+' aranmaz.');
  if (poz === '3902') detay.push('m.5/1(ç) · Birleşik yapılı granül formundaki geri dönüştürülmüş maddeleri üretiminde kullanan sanayiciler ithal edebilir.');
  if (poz === '3908') detay.push('m.5/1(c) · Türkiye’den temin edilen veya serbest bölge faaliyetlerinden çıkan Ek-1 kapsamındaki 39.15 atıklarından serbest bölgede yerleşik tesislerde üretilen birleşik yapılı geri dönüştürülmüş granülleri üretiminde kullanan sanayiciler ithal edebilir.');
  if (['3902','3903','3907','3908'].includes(poz)) detay.push(
    'm.5/2 · '+({'3902':'m.5/1(ç) şartlarında','3908':'m.5/1(c) şartlarında'}[poz] || 'Birleşik yapılı geri dönüştürülmüş granül ithalatında')+' '+belge+' aranmaz. Çevre İzin Belgesi veya Çevre İzin Belgesi muafiyet yazısı gerekir.');
  if (plastik || poz === '6310') {
    const form = plastik ? 'Döküntü, kalıntı, hurda, toz, pul ve çapak'+(poz==='3907'?' ile granül':'')+' formundaki maddelerin' : 'Bu satırdaki maddelerin';
    detay.push('m.5/7 · '+form+' '+dir+' ithalatında '+belge+' aranmaz.');
  }
  if (plastik) detay.push(
    'm.11/4, 7/5 · Ek-1 tanımında olmayan maddede serbest dolaşıma giriş gümrüğüne Ek-7 Üretici Belgesi ve üreticinin analiz sertifikasıyla başvuru üzerine doğrudan izin verilir. Belge geçerliliği ve doğruluğundan ithalatçı sorumludur. Çevresel kontroller Bakanlıkça yapılır. Diğer gümrük rejimlerinde gümrük bu iki belgeyi aramaz.',
    'Ek-7 · Üretici, maddenin ilk şekillere dönüştürülmüş plastik atıklardan olmadığını imza ve kaşeyle beyan eder. Üretici iletişim bilgileri, ürünün ticari ve kimyasal adı, GTİP ve miktar belirtilir. Analiz sertifikası ve tercümesi eklenir.');
  if (poz === '3903') detay.push('m.8/2 · İthalatçının atık olmayan yeni ürün beyanında gümrük bu Tebliğ kapsamında belge aramaz. Sonraki kontrolde beyan ispatlanamazsa m.12 yaptırımları uygulanır.');
  if (['391510100000','391510200000','391590200000','391590700016'].includes(kod)) detay.push(
    'm.5/6 · Ek-2/A’daki 19 12 04 (Plastik ve lastik) kodlu atığın bu GTİP’te, kaynağında ayrı toplanmış ve mekanik ayırmayla vasfına göre ayrıştırılmış 15 01 02 (Plastik ambalaj) kodlu ambalaj malzemesi atığı olduğu belgelenirse m.5/1 uygulanır. GTİP bu koşulu tek başına kanıtlamaz.');
  if (kod === '262011000000') detay.push('m.6/2(c) · Ek-1 dros değerlerini karşıladığına dair '+merci+' alınan analiz belgesinin aslı ve tercümesi gerekir.');
  if (poz === '4004') detay.push(
    'm.5/3–4, 6/2(e–f) · Ürün özellikleri veya vulkanize edilmemiş kauçuk hamuru olduğu çıkış ülkesinden alınan analiz belgesinin aslı ve tercümesiyle belgelenirse '+belge+' aranmaz. Belgelenen vulkanize edilmemiş kauçuk hamuru nihai ürün kabul edilir. Her iki halde hava emisyonu konulu Çevre İzin Belgesi veya hava emisyonu konulu Çevre İzni muafiyet yazısı gerekir.');
  if (kod === '400400000019') detay.push('m.5/5 · Enerji geri kazanımı için ithalat, Bakanlığın enerji geri kazanımı yapan beraber yakma tesislerine belirleyeceği tahsisat miktarı ve esasları kapsamında m.6’ya göre yapılır.');
  if (kod === '401220009000') detay.push('m.5/1(d), 2 ve 6/2(ç) · Münhasıran '+dir+' ithalat yapan ve Çevre, Şehircilik ve İklim Değişikliği Bakanlığından uygun görüş alan sanayiciler ithal edebilir. Bu halde '+belge+' aranmaz. Ürünün karkas olduğuna dair '+merci+' alınan belge ve tercümesi gerekir.');
  if (kod === '854911100000') detay.push('m.6/2(d) · Ürünün ağırlıkça %3’ten fazla asit içermediğine dair '+merci+' alınan belge ve tercümesi gerekir.');
  return detay;
}
