import { ek2aKapsam } from './ugd-atik-ek2a-2027.js';
import { ATIK_EK2B_2027 } from '../data/ugd-atik-ek2b-2027.js';
import { ATIK_EK1_2027, ATIK_URL } from '../data/ugd-atik-2027.js';

export const atikUyari = '2027/3 için Ek-1 ve Ek-2/B işlendi. '+ek2aKapsam+' Atık kodu ve eşya tanımı ayrıca kontrol edilmeli. Eşleşme olmaması izin veya muafiyet anlamına gelmez.';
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

function ek1Bul(kod) {
  const satir = tablo.get(kod) ?? tablo.get(kod.slice(0,4));
  if (!satir) return [];
  const poz = satir.kod.length===4 ? satir.kod.slice(0,2)+'.'+satir.kod.slice(2)+' pozisyonu · ' : '';
  return [{
    no: '2027/3',
    ad: 'Çevrenin Korunması Yönünden Kontrol Altında Tutulan Atıkların İthalat Denetimi Tebliği',
    url: ATIK_URL,
    kosul: 'Ek-1, sıra '+satir.sira+' · '+poz+satir.ad,
    detay: [
      'm.1–4 · Serbest bölgeler dahil Türkiye gümrük bölgesine Ek-2/A ve Ek-2/B atıklarının girişi yasaktır. Ek-1 atıkları patlayıcı madde, radyoaktivite, tehlikeli veya ithali yasak atıklar ya da tehlikeli maddeler içeremez ve bunlarla kontamine olamaz.',
      'm.5/1, Ek-4 · Genel kural, Çevre, Şehircilik ve İklim Değişikliği Bakanlığından '+belge+' alan geri kazanım tesislerine sahip sanayicilerin belgelerindeki faaliyet alanlarıyla sınırlı ithalatıdır. Bakanlık Ticaret Bakanlığının görüşlerini alarak usul ve esasları belirler. Özel belge hükümleri tek başına Uygunluk Yazısı muafiyeti sağlamaz.',
      ...ozelKosullar(satir.kod),
      'm.6 · İthalatçı veya temsilcisi, atığın Türkiye gümrük bölgesine gelmesinden en az 3 iş günü önce Çevre İthalat ve İhracat İzinleri Uygulaması üzerinden giriş sınır gümrüğünün bulunduğu ilin Çevre, Şehircilik ve İklim Değişikliği İl Müdürlüğüne Uygunluk Yazısı (Ek-4) için başvurur. Geç başvuru kabul edilmez. Ek-3 Bilgi Formunun örneği aynı gün sınır gümrüğüne de yazılı iletilir.',
      'Ek-3 · GTİP ve açık ad ile Avrupa Atık Kataloğu atık kodu ve açıklaması ayrı alanlardır. İthalatçı, belge, menşe, çıkış, sektör/proses, miktar, değer, amaç, giriş tarihi, gümrükler, tesis, atık cinsleri, taşıt ve taşıyıcı bilgileri girilir. Taşıt değişirse ad/plaka İl Müdürlüğüne ve sınır gümrüğüne bildirilir.',
      'Ek-3 ekleri · Bakanlık Kayıt Belgesi, taşıma belgesi (konşimento, CMR, TIR karnesi vb.), bilgi formu, m.5 uyarınca aranan belgenin örneği, fatura veya proforma fatura, ilgili GTİP için analiz ve diğer belgeler. Ek-3 ve Ek-4 belge dipnotları m.5/1(a–d), birleşik yapılı geri dönüştürülmüş 39.03 ve 39.07 granülleri ile m.5/3, 4 ve 7 şartlarına göre uygulanır.',
      'm.7, 11 · İl Müdürlüğü belgeleri ve eşyayı fiziken kontrol eder. Gerekirse numune alıp Bakanlığın yeterli gördüğü laboratuvarda analiz yaptırır. Ek-4 Uygunluk Yazısı veya Ek-5 Uygunsuzluk Yazısı sınır gümrüğüne ve ithalatçı veya temsilcisine bildirilir. Girişte Ek-4 aranır. Uygunluk yazısına tabi ithal eşya hiçbir suretle devredilemez.',
      'Uygunsuz atığın girişine izin verilmez. Ek-5 taşıma belgesine iliştirilir. İthalatçı atığı menşe veya yükleme ülkesine iade eder veya üçüncü ülkeye transit eder. Yasak atıkta cezai hükümler saklıdır, Bakanlık görüşü ve gözetimiyle işlem yapılır.',
      'm.11/7 · Giriş Ticaret Bakanlığının belirlediği sınır kapılarından yapılır. Bunların dışındaki özel liman veya iskele terminallerinde Ticaret Bakanlığı izni, Nükleer Düzenleme Kurumu uygun görüşü ve radyasyon kontrol altyapısı gerekir. Ulusal Radyasyon İzleme ve Radyasyon Kontrolü Hakkında Yönetmelik uygulanır.',
      ...ortakKosullar(),
    ],
  }];
}

function ortakKosullar(ek1 = true) {
  return [
      'm.8/1, 3 · MARPOL 73/78 kapsamındaki yabancı bayraklı gemilerin sefer sırasında normal operasyon atıkları, atık alma gemisine veya doğrudan kabul tesisine boşaltılınca veya teslim edilince serbest dolaşıma girer ve gemi atıkları yönetmeliğine tabidir. Gümrük Yönetmeliği 446/1(a–c) uyarınca geri gelen ihraç atıklarında sınır gümrüğünce Bakanlık uygun görüşü alınması ve m.11/7 uyarınca belirlenmiş sınır kapısından veya gerekli izin, uygun görüş ve radyasyon kontrol altyapısına sahip özel liman veya iskele terminalinden giriş şartıyla Tebliğ uygulanmaz.',
      'm.9/1, 11/3 · '+(ek1?'Belgeli tesislerin Ek-1 numuneleri ve ':'')+'üniversitelerin bilimsel projelerindeki tehlikesiz atıklar için yıllık 1 tonu aşmama ve Bakanlık uygun görüşü şartları aranır. İl Müdürlüğü Ek-6 Kapsam Dışı Yazısını sınır gümrüğüne iletir, giriş bu yazıyla yapılır.',
      'm.9/2 · Ekonomik etkili rejimde işçilik, işleme, kullanım veya beklemeyle kısmen ya da tamamen listedeki atığa dönüşen eşyanın serbest dolaşıma girişinde çevre katkı payı ödenmesi ve belgeli tesise verilmesi ya da Atık Yönetimi Yönetmeliği 5/1(h) kapsamında geri kazanım şartıyla Tebliğ uygulanmaz.',
      'm.9/3, 11/5 · Transit geçiş ithalattan ayrıdır. Transit Tebliğ dışındadır ancak Ek-2/A ve Ek-2/B için Basel Sözleşmesi kapsamında Çevre, Şehircilik ve İklim Değişikliği Bakanlığı İzin Yazısı sınır giriş gümrüğüne ibraz edilir. Transit izni ithalat izni sağlamaz.',
      'm.10 · Serbest bölgede oluşan atık için bölgede yönetim veya geri dönüşüm tesisi yoksa veya üretici atığı bu tesise vermiyorsa üretici veya ilgili atık firması Atık Komisyonuna başvurur. Bölgede üretim/tüketimden doğduğunu gösteren belge, faaliyet, atık türü ve miktarı, Geçici Faaliyet Belgesi, Çevre İzin ve Lisans Belgesi veya Yan Ürün/Alternatif Hammadde Onay Yazısından uygun olanı ve belgeli tesise gönderim sözleşmesi gerekir.',
      'Komisyon uygun görüşü ve İl Müdürlüğü onayıyla bölgeden çıkarılıp belgeli tesise gönderilen bu atıklarda ayrıca Uygunluk Yazısı aranmaz. Serbest Bölge Müdürlüğü kayıtları saklar. Bu işlem dışarıdan serbest bölgeye girişten ayrıdır.',
      'm.12–14 · Aykırılıklar çevre, dış ticaret ve gümrük yaptırımlarına, yasa dışı trafik 2872 sayılı Kanun m.20 cezalarına tabidir. m.12/3’ün ilk cümlesi yalnız Ek-1 atıklarına uygulanır. Gümrük işlemleri sırasında bu atıkların girişte uygunluk denetiminden geçmediği tespit edilirse cezai hükümler saklı tutularak Bakanlığın gözetim ve denetiminde işlem yapılır. Tasfiye için İl Müdürlüğü uygunluk denetimi gerekir. m.9/2 teslim veya geri kazanım ihlalinde çevre yaptırımları uygulanır. Denetim verileri Ocak, Temmuz ve Aralıkta Ticaret Bakanlığına iletilir. Uygulamada Ürün Güvenliği ve Denetimi Genel Müdürlüğü yetkilidir.',
      'm.15–17, Geçici m.1 · Yürürlük 01.01.2027. Daha önce çıkış ülkesinde ihraç amacıyla taşıma belgesi düzenlenmiş veya gümrüğe sunulmuş atıklar yürürlükten itibaren 45 gün süreyle kaldırılan 2026/3 hükümlerine tabidir. 2027/3’ün lehteki hükümleri uygulanır.',
  ];
}

const ek2b = new Map(ATIK_EK2B_2027.map(([kod, ad, iso], i) => [kod, { ad, iso, sira: i + 1 }]));

function yasakKosullari({sira, iso}, ortak) {
  const detay = [
    'm.4/1 · Ek-2/B tanımına giren atıkların serbest bölgeler dahil Türkiye gümrük bölgesine girişi yasaktır. GTİP tek başına yasak veya muafiyet kararı verdirmez. Malzeme niteliğini, istisnaları ve dayanak belgeleri kontrol edin.',
  ];
  if (ortak) {
    detay.push(sira === 10
      ? 'Ek-1’deki çinko alt sınırları ile Ek-2/B’deki “hariç” ifadesi birbirini otomatik olarak tamamlamaz. Çinko oranı ilgili dros eşiğine tam eşitse veya nitelikler örtüşüyor ya da çelişiyorsa kapsam doğrulanmadı. İzin veya yasak kararı için analiz ve yetkili idare incelemesi gereklidir.'
      : 'Ek-1 yalnız baskı devre kartlarını kapsar. Bu Ek-2/B satırında baskı devre kartları hariçtir. Diğer bileşenler için satırdaki nitelikler ayrıca aranır.');
  }
  if (iso) {
    detay.push('m.9/4 · '+iso+' için ithalatçı veya temsilcisi ithalattan önce giriş sınır gümrüğünün bulunduğu ilin Çevre, Şehircilik ve İklim Değişikliği İl Müdürlüğüne uygunluk raporlarının aslı ve onaylı tercümesiyle başvurur.',
      'Raporu Türkiye’de yerleşik TÜRKAK akreditasyonlu veya eşdeğerlik incelemesi olumlu tamamlanmış AB üyesi ülke ulusal akreditasyon kuruluşunca akredite edilmiş uygunluk değerlendirme kuruluşu düzenler. Bu şartlarda kuruluş bulunmazsa Bakanlığın uygun gördüğü kuruluşun raporu aranır.');
    if (sira === 21) detay.push('m.9/5 · CAS numarası belirtilen maddelerde ISO raporu sürecinden ayrı inceleme yapılır. İthalatçı veya temsilcisi ithalattan önce aynı İl Müdürlüğüne başvurur. İlgili CAS numarasının İl Müdürlüğünce tespiti gerekir. Kömür cürufu griti için m.9/4 uygulanır.');
    detay.push('m.11/6 · '+(sira===21?'İlgili maddeye göre ISO uygunluğu veya CAS numarası':'ISO uygunluğu')+' tespit edilirse İl Müdürlüğü kapsam dışı yazısını sınır gümrüğüne iletir. Gümrük bu yazı üzerine girişe izin verir. Beyan tek başına yeterli değildir.');
  }
  return detay;
}

export function atikBul(kod) {
  const ek1 = ek1Bul(kod);
  const b = ek2b.get(kod);
  if (!b) return ek1;
  const tanim = 'Ek-2/B, sıra '+b.sira+' · '+b.ad+(b.iso==='ISO-11126-5'?' ('+b.iso+' standardına uygun olanlar hariç)':'');
  const detay = yasakKosullari(b, ek1.length > 0);
  if (ek1.length) {
    const [kayit] = ek1;
    return [{...kayit, detay:[tanim, ...detay, 'Aşağıdaki Ek-1 işlemleri yalnız Ek-1 tanımına giren atıklar içindir.', ...kayit.detay]}];
  }
  return [{
    no: '2027/3',
    ad: 'Çevrenin Korunması Yönünden Kontrol Altında Tutulan Atıkların İthalat Denetimi Tebliği',
    url: ATIK_URL,
    kosul: tanim,
    detay: [
      ...detay,
      'm.7/4 · Yasak atık tespitinde cezai hükümler saklıdır. Çevre, Şehircilik ve İklim Değişikliği Bakanlığının görüşü alınarak gözetim ve denetiminde işlem yapılır.',
      ...ortakKosullar(false),
    ],
  }];
}
