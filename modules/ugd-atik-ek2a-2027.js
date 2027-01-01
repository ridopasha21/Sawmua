import { ATIK_EK2A_2027 } from '../data/ugd-atik-ek2a-2027.js';

const basliklar = new Map();
const kodlar = new Map();
for (const [etiket, ad, sayfa] of ATIK_EK2A_2027) {
  const kod = etiket.replace(/[ *]/g, '');
  if (kod.length < 6) basliklar.set(kod, etiket + ' · ' + ad);
  else kodlar.set(kod, { etiket, ad, sayfa, tehlikeli: etiket.endsWith('*') });
}

export const ek2aKapsam = 'Ek-2/A’da 01–20 bölümleri işlendi. Eşleşmeme izin veya muafiyet sağlamaz.';
export const ek2aDonemi = tarih => /^2027-\d\d-\d\d$/.test(tarih) && tarih >= '2027-01-01' && tarih <= '2027-12-31';

const ambalaj = 'm.5/6 (s.2) · 19 12 04 (Plastik ve lastik) kodlu atığın 15 01 02 (Plastik ambalaj) kodlu, kaynağında ayrı toplanmış ve mekanik ayırma yoluyla vasfına göre ayrıştırılmış 3915.10.10.00.00, 3915.10.20.00.00, 3915.90.20.00.00 veya 3915.90.70.00.16 GTİP’li ambalaj malzemesi atığı olduğu belgelenirse ithalat işlemleri m.5/1 çerçevesinde yapılır. Geri kazanım tesisine sahip sanayici, Geçici Faaliyet Belgesi veya Çevre İzin ve Lisans Belgesi ve Bakanlığın belirlediği usul ve esaslar kontrol edilir. Kod tek başına izin sağlamaz.';

// Bu arama GTİP, GTİP ön eki veya ürün tanımı kabul etmez.
export function atikKoduAra(girdi, tarih) {
  if (!ek2aDonemi(tarih)) return { uyari: 'Doğrulanmadı. Bu liste yalnız 2027 dönemi içindir.' };
  const metin = String(girdi ?? '').trim();
  if (!/^(?:\d{6}|\d{2} +\d{2} +\d{2}) *\*?$/.test(metin)) {
    return { uyari: 'Altı haneli Avrupa Atık Kataloğu kodunu girin. GTİP ve grup başlıklarıyla arama yapılmaz.' };
  }
  const kod = metin.replace(/[ *]/g, '');
  const satir = kodlar.get(kod);
  if (kod === '150102') return { uyari: 'Doğrulanmadı. 15 01 02, Ek-2/A s.31’de ayrı bir satır değildir. Eşleşmeme izin veya muafiyet sağlamaz. ' + ambalaj };
  if (!satir) return { uyari: 'Doğrulanmadı. İşlenen kayıtlarda tam eşleşme bulunamadı. Bu sonuç izin veya muafiyet sağlamaz.' };
  return {
    ...satir,
    bolum: basliklar.get(kod.slice(0,2)),
    grup: basliklar.get(kod.slice(0,4)),
    yildizFarki: metin.endsWith('*') && !satir.tehlikeli,
  };
}

export function ek2aKosullari(tehlikeli, etiket) {
  return [
    'm.4/1 · Ek-2/A tanımındaki atıkların serbest bölgeler dahil Türkiye gümrük bölgesine girişi yasaktır. Kaynak faaliyet, atık tanımı ve belgeler doğrulanmalıdır. Kod tek başına işlem kararı vermez.',
    ...(etiket === '19 12 04' ? [
      'Ek-2/A s.40 · Satırdaki altı GTİP hariçtir. Bu istisna tek başına izin sağlamaz. 4004.00.00.00.13 ve 4004.00.00.00.19 için m.5/6 uygulanmaz.',
      ambalaj,
    ] : []),
    'm.8 · MARPOL 73/78 kapsamındaki yabancı bayraklı gemilerin normal sefer atıkları atık alma gemisine veya kabul tesisine boşaltılınca ya da teslim edilince gemi atıkları mevzuatına tabidir. Daha önce ihraç edilip Gümrük Yönetmeliği 446/1(a–c) kapsamında geri gelen atıkta sınır gümrüğünün Çevre, Şehircilik ve İklim Değişikliği Bakanlığından uygun görüş alması ve m.11/7 giriş kapısı veya radyasyon kontrol altyapılı yetkili terminal şartı gerekir.',
    'm.9/1 ve 11/3 · Tesis numunesi hükmü yalnız Ek-1 içindir. '+(tehlikeli
      ? 'Yıldızlı atığa tehlikesiz atıklar için öngörülen üniversite araştırması hükmü uygulanmaz.'
      : 'Üniversitelerin bilimsel araştırma projelerinde tehlikesiz atık için yılda en fazla 1 ton, Bakanlık uygun görüşü ve İl Müdürlüğünün sınır gümrüğüne ilettiği Ek-6 Kapsam Dışı Yazısı gerekir.'),
    'm.9/2 · Ekonomik etkili gümrük rejiminde işçilik, işleme, kullanım veya bekleme sonucu kısmen ya da tamamen atığa dönüşen eşyanın serbest dolaşıma girişinde çevre katkı payı ödenmesi ve Geçici Faaliyet Belgesi veya Çevre İzin ve Lisans Belgesi sahibi tesise verilmesi ya da Atık Yönetimi Yönetmeliği 5/1(h) kapsamında geri kazanım şartıyla Tebliğ uygulanmaz.',
    'm.9/3 ve 11/5 · Transit geçişte Basel Sözleşmesi kapsamında Bakanlık İzin Yazısı sınır giriş gümrüğüne ibraz edilir. Transit izni ithalat izni sağlamaz. m.9/4–5 ISO ve CAS hükümleri yalnız Ek-2/B içindir.',
    'm.10 · Serbest bölgede oluşan atığın bölgede yönetim veya geri dönüşüm tesisi bulunmadığı ya da üreticinin atığı bu tesise vermediği durumda çıkarılması için Atık Komisyonuna oluşum belgesi, faaliyet türü, atık türü ve miktarı, uygun tesis belgesi veya onay yazısı ve teslim sözleşmesi sunulur. Komisyon uygun görüşü ve İl Müdürlüğü onayıyla belgeli tesise gönderimde ayrıca Uygunluk Yazısı aranmaz. Bu hüküm dışarıdan serbest bölgeye girişi kapsamaz.',
    'Geçici m.1 · 01.01.2027 öncesinde çıkış ülkesinde ihraç amacıyla taşıma belgesi düzenlenmiş veya gümrük idaresine sunulmuş atıklara yürürlükten itibaren 45 gün boyunca 2026/3 uygulanır. 2027/3’ün lehteki hükümleri saklıdır.',
  ];
}
