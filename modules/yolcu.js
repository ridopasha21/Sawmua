// Yolcu muayenesi karar motoru. Saf fonksiyonlar; arayüz yok.
// Dayanak: GK m.48/2, 167, 235/1-3; 5607 m.3, 6/4; 2009/15481 m.58–63, 112 ve Ek-9; GY m.169, 175–179; 2014/2 Genelge (EK-1, EK-2).
// Sonuçlar idari karar veya adli hüküm değildir; yetkili personelin değerlendirmesine sunulan hukuki olasılıklardır.
import { DUZENLEMELER, KATMANLAR, TERK } from '../data/yolcu/mevzuat.js';
import { EK9, GRUPLAR, SINIRLAR, TEK_MAKTU, YILLIK, AB } from '../data/yolcu/esya.js';
import { decimal, add, mul, divideBy, fixed } from './decimal.js';

const metin = v => String(v ?? '').trim();
// Miktarlarda tek nokta ya da virgül ondalık ayırıcıdır (örn. 0.75 L).
const miktarOndalik = v => {
  const s = metin(v);
  if (/^\d{1,3}(?:\.\d{3})+,\d+$/.test(s)) return s.replace(/\./g, '').replace(',', '.');
  if (/^\d{1,3}(?:\.\d{3}){2,}$/.test(s)) return s.replace(/\./g, '');
  return s.replace(',', '.');
};
const miktarKesir = v => {
  try { return decimal(miktarOndalik(v), 'Miktar'); } catch { return null; }
};
export const yolcuMiktar = v => {
  const r = miktarKesir(v);
  return r ? Number(r[0]) / Number(r[1]) : null;
};
const sayi = yolcuMiktar;
const ondalik = v => { const s = metin(v).replace(/\s/g, ''); return /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(',', '.'); };
const tl = r => fixed(r, 2);

export const SONUC = Object.freeze({
  kisisel: 'Kişisel veya hediyelik eşya kapsamında değerlendirilebilir',
  kuvvetli: 'Ticari mahiyet yönünden kuvvetli göstergeler bulunuyor',
  tereddut: 'Ticari mahiyet yönünden tereddüt var',
  yetersiz: 'Yeterli bilgi bulunmuyor',
});

// ---------- 1. Ek-9 ve muafiyet ----------
/**
 * Tek eşya satırı için Ek-9 değerlendirmesi.
 * e: { ek9: id | null, miktar (tek kalem) veya miktarlar (aynı türün kalemleri), yas, telefonHakkiKullanildi (bool|null) }
 */
export function ek9Degerlendir(e) {
  const satir = EK9.find(x => x.id === e.ek9);
  if (!satir) return null;
  if (e.ek9 === 'kucuk-ev' && e.miktarlar?.length > 1)
    return { durum: 'eksik', fazla: null, metin: 'Küçük ev aletlerinde her tür için bir adet sınırı ayrı değerlendirilir. Kalemlerin aynı tür olup olmadığını kontrol edin.', dayanak: ['karar:m.58', 'karar:m.60', 'ek9:' + satir.bolum] };
  const degerler = (e.miktarlar ?? [e.miktar]).map(miktarKesir);
  const toplam = degerler.length && degerler.every(Boolean) ? degerler.reduce(([n, d], [m, e]) =>
    d >= e ? [n + m * (d / e), d] : [n * (e / d) + m, e], [0n, 1n]) : null;
  const miktar = toplam ? Number(toplam[0]) / Number(toplam[1]) : null;
  const d = ['karar:m.58', 'karar:m.60', 'ek9:' + satir.bolum];
  if (satir.yas && (e.yas == null || !Number.isInteger(e.yas) || e.yas < 0))
    return { durum: 'eksik', fazla: null, metin: satir.ad + ': Tütün ve alkol muafiyetini değerlendirmek için yolcunun tamamladığı yaşı gir.', dayanak: d };
  if (satir.yas && e.yas < satir.yas)
    return { durum: 'disinda', fazla: miktar, metin: satir.ad + ': 18 yaşından küçük yolcuya tütün ve alkol muafiyeti uygulanmaz.', dayanak: d };
  if (satir.ozel === 'telefon' && e.telefonHakkiKullanildi === true)
    return { durum: 'disinda', fazla: miktar, metin: 'Cep telefonu muafiyeti üç takvim yılında bir adettir; yolcunun bu süre içinde hakkını kullandığı görülüyor.', dayanak: d };
  if (satir.ozel === 'telefon' && e.telefonHakkiKullanildi == null)
    return { durum: 'eksik', fazla: null, metin: 'Cep telefonu muafiyet hakkı sistemden (veya e-Devlet BTK sorgusundan) kontrol edilmeli.', dayanak: d };
  if (satir.sinir == null)
    return { durum: 'kosullu', fazla: null, metin: satir.ad + ': makul miktarda; ' + (satir.ozel === 'recete' ? 'rapor veya reçete ibrazı şartıyla (Bakanlık SSS 7).' : 'özel şartlarla.'), dayanak: d };
  if (miktar == null) return { durum: 'eksik', fazla: null, metin: satir.ad + ' için miktar gerekli (' + satir.birim + ').', dayanak: d };
  const fark = toplam[0] - BigInt(satir.sinir) * toplam[1];
  const fazla = fark > 0n ? Number(fark) / Number(toplam[1]) : 0;
  const fazlaMetni = fazla.toLocaleString('tr-TR', { maximumFractionDigits: 8, useGrouping: false });
  const ek = satir.ozel === 'veteriner' ? ' Veteriner sağlık raporu, orijin ve aşı belgesi ile veteriner kontrolü şartı vardır.' : '';
  return fazla
    ? { durum: 'asim', fazla, metin: satir.ad + ': Ek-9 sınırı ' + satir.sinir + ' ' + satir.birim + '; ' + fazlaMetni + ' ' + satir.birim + ' fazla.' + ek, dayanak: d }
    : { durum: 'icinde', fazla: 0, metin: satir.ad + ': Ek-9 sınırı içinde (' + satir.sinir + ' ' + satir.birim + ').' + ek, dayanak: d };
}

/**
 * Ek-9 dışı eşyada hediyelik eşya muafiyeti ve tek ve maktu vergi.
 * kalemler: [{ ad, kiymetTl, otv4: bool, abDogrudan: bool }]; yolcu: { yas, transit }; kur: 1 Avro kaç TL (kullanıcıdan).
 * Dönen: muaf tutar, tek ve maktu matrahı ve vergisi, ithalat vergilerine girecek kalemler.
 */
export function hediyelikHesap(kalemler, yolcu, kur) {
  const k = decimal(ondalik(kur), 'Avro kuru', { positive: true });
  const sinirAvro = yolcu?.yas != null && yolcu.yas < SINIRLAR.cocukYas ? SINIRLAR.hediyelikCocuk : SINIRLAR.hediyelik;
  const notlar = [], dayanak = ['karar:m.61', 'karar:m.62/4', 'karar:m.63'];
  if (yolcu?.transit) return { uygulanmaz: true, metin: 'Transit yolcuya hediyelik eşya muafiyeti uygulanmaz (Karar m.59/1).', dayanak: ['karar:m.59'] };
  const satirlar = kalemler.map(x => {
    const tlv = decimal(ondalik(x.kiymetTl), (x.ad || 'Eşya') + ' kıymeti', { positive: true });
    const avroD = [tlv[0] * k[1], tlv[1] * k[0]];
    return { ...x, tl: tlv, avro: avroD, tek1500: avroD[0] > BigInt(SINIRLAR.tekMaktuUst) * avroD[1] };
  });
  const ithalat = satirlar.filter(x => x.tek1500), tekMaktu = satirlar.filter(x => !x.tek1500);
  if (ithalat.length) notlar.push('Tek başına kıymeti 1500 Avro’yu aşan eşyaya yürürlükteki ithalat vergileri uygulanır (Karar m.63/2): ' + ithalat.map(x => x.ad).join(', ') + '.');
  const toplamTl = tekMaktu.reduce((s, x) => add(s, x.tl), [0n, 1n]);
  const sinirTl = mul([BigInt(sinirAvro), 1n], k);
  const asim = toplamTl[0] * sinirTl[1] > sinirTl[0] * toplamTl[1];
  let vergi = [0n, 1n], matrah = [0n, 1n], oranlar = [];
  if (asim) {
    // Muafiyet, en yüksek oranlı eşyadan başlayarak düşülür (yolcu lehine). Karar m.63/1 sıra belirtmez; bu varsayım ekranda yazılır.
    const oranli = tekMaktu.map(x => ({ ...x, oran: (x.abDogrudan ? TEK_MAKTU.ab : TEK_MAKTU.diger) + (x.otv4 ? TEK_MAKTU.otv4Ilave : 0) })).sort((a, b) => b.oran - a.oran);
    let kalanMuaf = sinirTl;
    for (const x of oranli) {
      const dus = x.tl[0] * kalanMuaf[1] <= kalanMuaf[0] * x.tl[1] ? x.tl : kalanMuaf;
      kalanMuaf = [kalanMuaf[0] * dus[1] - dus[0] * kalanMuaf[1], kalanMuaf[1] * dus[1]];
      const vergili = [x.tl[0] * dus[1] - dus[0] * x.tl[1], x.tl[1] * dus[1]];
      matrah = add(matrah, vergili);
      vergi = add(vergi, divideBy(mul(vergili, [BigInt(x.oran), 1n]), 100));
      oranlar.push({ ad: x.ad, oran: x.oran, matrah: tl(vergili) });
    }
    if (new Set(oranli.map(x => x.oran)).size > 1) notlar.push('Eşyalar farklı oranlara tabi: muafiyet, yolcu lehine en yüksek oranlı eşyadan başlanarak düşüldü. Karar m.63/1 sırayı belirtmediği için idarenin uygulamasıyla teyit et.');
  }
  const ithalatTl = ithalat.reduce((s, x) => add(s, x.tl), [0n, 1n]);
  const metin = !tekMaktu.length
    ? 'Eşyanın tamamı tek başına 1500 Avro’yu aşıyor: hediyelik eşya muafiyeti ve tek ve maktu vergi uygulanmaz; yürürlükteki ithalat vergileri uygulanır (Karar m.63/2).'
    : (ithalat.length ? '1500 Avro’yu aşan eşya dışındaki eşyanın toplamı ' : 'Toplam kıymet ') + sinirAvro + (asim ? ' Avro’yu aşıyor: aşan kısma tek ve maktu vergi.' : ' Avro sınırı içinde: muaf.');
  return { sinirAvro, toplamTl: tl(toplamTl), ithalatTl: tl(ithalatTl), girilenTl: tl(add(toplamTl, ithalatTl)), sinirTl: tl(sinirTl), asim, matrah: tl(matrah), vergi: tl(vergi), oranlar,
    ithalat: ithalat.map(x => x.ad), hepsiIthalat: !tekMaktu.length, notlar, dayanak, metin };
}

export const abUlkesiMi = ulke => AB.includes(ulke);

// ---------- 2. Ticari mahiyet ----------
/**
 * g: { grup, miktar, ayniModel, farkliModelBeden (bool), yeni (bool), orijinalAmbalaj (bool), etiketli (bool), toptanFatura (bool),
 *      satisBelirtisi (bool), yolcuAciklamasi: 'kisisel'|'hediye'|'satis'|'yok', aileKisi, sikSeyahatBenzer (bool), kullanilmis (bool),
 *      ek9Asim (bool), baskasininEsyasi (bool), bitkiselKg, bitkiselTur: 'meyve-sebze'|'diger' }
 * Sabit adet eşiği üretilmez: göstergeler gerekçeleriyle listelenir. Yüksek kıymet veya orijinal ambalaj tek başına ticari mahiyet kanıtı sayılmaz.
 */
export function ticariMahiyet(g = {}) {
  const lehe = [], aleyhe = [], kontrol = [], dayanak = ['karar:m.59', 'yonetmelik:m.169/1-a'];
  const grup = GRUPLAR.find(x => x.id === g.grup) ?? EK9.find(x => x.id === g.grup);
  if (!grup || sayi(g.miktar) == null) return paket('yetersiz', ['Eşyanın türü ve miktarı olmadan ticari mahiyet değerlendirilemez.'], lehe, aleyhe, ['Eşyanın cinsi, miktarı ve aynı modelden kaç adet olduğu'], dayanak, grup);
  const miktar = sayi(g.miktar), ayni = sayi(g.ayniModel) ?? null, aile = Math.max(1, sayi(g.aileKisi) ?? 1);
  if (g.satisBelirtisi) aleyhe.push({ guc: 2, m: 'Satış amacına ilişkin somut belirti var (fiyat etiketi, sipariş listesi, müşteri yazışması, satış ilanı).' });
  if (g.yolcuAciklamasi === 'satis') aleyhe.push({ guc: 2, m: 'Yolcu eşyayı satmak için getirdiğini söylüyor.' });
  if (ayni != null && ayni > 1 && ayni > aile) aleyhe.push({ guc: 1, m: 'Aynı modelden ' + ayni + ' adet var; yolcu ve ailesinin (' + aile + ' kişi) makul ihtiyacını aşıyor görünüyor.' });
  if (ayni != null && ayni > 1 && ayni <= aile) lehe.push('Aynı modelden ' + ayni + ' adet; aile sayısıyla (' + aile + ') uyumlu, hediye veya aile kullanımı açıklaması makul olabilir.');
  if (g.toptanFatura) aleyhe.push({ guc: 1, m: 'Toptan alım faturası veya çok adetli tek fatura var.' });
  if (g.etiketli && g.yeni && (ayni ?? miktar) > 1) aleyhe.push({ guc: 1, m: 'Birden çok ürün yeni ve satış etiketli.' });
  if (g.sikSeyahatBenzer) aleyhe.push({ guc: 1, m: 'Yolcunun sık seyahatinde benzer eşya getirdiğine ilişkin kayıt var.' });
  // Ek-9 aşımı muafiyetin ölçüsüdür; tek başına tereddüt doğurmaz, ancak başka göstergeyle birlikte ağırlık kazanır.
  if (g.ek9Asim) aleyhe.push({ guc: 0.5, m: 'Ek-9 miktar sınırı aşılıyor (tek başına ticari mahiyet değildir, ancak miktar göstergesidir).' });
  if (g.bitkiselKg != null && g.bitkiselKg !== '') {
    const kg = sayi(g.bitkiselKg), sinir = g.bitkiselTur === 'meyve-sebze' ? 3 : 1;
    if (kg != null && kg > sinir) aleyhe.push({ guc: 2, m: 'Bitkisel ürün ' + kg + ' kg; Bakanlık uygulamasında ' + sinir + ' kg üzeri ticari miktar ve mahiyette kabul edilir (SSS 13, açıklama 27.6.2026; bağlayıcı norm değil).' });
  }
  if (g.farkliModelBeden) lehe.push('Ürünler farklı model veya bedende; kişisel ve aile kullanımına uygun olabilir (bedenlerin aileye uyduğu kontrol edilmeli).');
  if (g.kullanilmis) lehe.push('Eşya kullanılmış; kişisel kullanım açıklamasını destekler.');
  if (g.yolcuAciklamasi === 'kisisel' || g.yolcuAciklamasi === 'hediye') lehe.push('Yolcu eşyayı ' + (g.yolcuAciklamasi === 'hediye' ? 'hediye için' : 'kişisel kullanım için') + ' getirdiğini söylüyor; açıklama diğer göstergelerle tutarlılık açısından değerlendirilmeli.');
  if (g.orijinalAmbalaj) kontrol.push('Orijinal ambalaj tek başına ticari mahiyet kanıtı değildir; diğer göstergelerle birlikte değerlendir.');
  if (g.yuksekKiymet) kontrol.push('Yüksek kıymet tek başına ticari mahiyet kanıtı değildir; kıymet vergilendirmeyi (1500 Avro) etkiler.');
  if (g.baskasininEsyasi) kontrol.push('Eşyanın başkasına ait olduğu anlaşılıyor: başkasına ait eşyayı kendi eşyası gibi göstermek 235/3 unsurudur; eşyanın sahibi ve ticari olup olmadığı ayrıca sorulmalı.');
  kontrol.push(grup.gosterge ?? 'Ek-9 sınırı ve eşyanın türüne göre değerlendir.');
  if (!g.yolcuAciklamasi || g.yolcuAciklamasi === 'yok') kontrol.push('Yolcunun açıklaması alınmadı; kullanım amacı sorulmalı ve tutanağa yazılmalı.');
  if (!g.faturaGoruldu) kontrol.push('Fatura, satış fişi veya ödeme belgesi istenmeli (kıymet Karar m.63/3).');
  const puan = aleyhe.reduce((s, x) => s + x.guc, 0);
  const sonuc = puan >= 3 || aleyhe.some(x => x.guc === 2) ? 'kuvvetli' : puan >= 1 ? 'tereddut' : 'kisisel';
  const gerekce = sonuc === 'kuvvetli' ? ['Satış amacına işaret eden somut göstergeler birlikte bulunuyor.']
    : sonuc === 'tereddut' ? ['Ticari mahiyete işaret eden göstergeler var, ancak tek başına yeterli değil; açıklama ve belgeyle netleştirilmeli.']
    : ['Ticari mahiyete işaret eden gösterge girilmedi; eşya türü ve miktarı kişisel ve aile kullanımıyla uyumlu görünüyor.'];
  return paket(sonuc, gerekce, lehe, aleyhe.map(x => x.m), kontrol, dayanak, grup);
}
function paket(sonuc, gerekce, lehe, aleyhe, kontrol, dayanak, grup) {
  const sonraki = { kisisel: 'Muafiyet ve sınır hesabına geç (Ek-9, 430/150 Avro, tek ve maktu vergi).',
    kuvvetli: 'Hat ve beyan durumuna göre işlem: yeşil hatta 5607 m.6/4 değerlendirmesi; kırmızı hatta doğru beyan ise ithalat rejimi, yanlış beyan ise ilgili kanuni bendin koşulları incelenir.',
    tereddut: 'Açıklama alın, belge isteyin, tutarlılığı tutanağa yazın; amire danışın. Tereddüt giderilmeden adli işlem önerilmez.',
    yetersiz: 'Eşyanın türünü, miktarını ve aynı modelden kaç adet olduğunu girin.' }[sonuc];
  return { sonuc, baslik: SONUC[sonuc], gerekce, lehe, aleyhe, kontrol, dayanak, sonraki, grup: grup?.ad ?? null };
}

// ---------- 3. İşlem karar ağacı (2014/2 Genelge EK-1, EK-2) ----------
export const ISLEMLER = Object.freeze({
  muafiyet: 'Muafiyet uygulanması', tekMaktu: 'Tek ve maktu vergi', ithalat: 'İthalat rejimi', g2353: 'Gümrük Kanunu 235/3', g2351: 'Gümrük Kanunu 235/1',
  k5607: '5607 kapsamında adli işlem değerlendirmesi', ambar: 'Yolcu beraberi eşya ambarına alma', iade: 'İade veya yeniden ihraç seçeneklerinin değerlendirilmesi',
  terkSayilma: 'Gümrüğe terk edilmiş sayılma', terkGonullu: 'Gönüllü terk (yolcunun isteğiyle)', ozel: 'Özel mevzuat kapsamında işlem', inceleme: 'Ek inceleme gerekli',
});
/**
 * g: { hat: 'yesil'|'kirmizi'|'hatsiz', beyanDogru: bool|null (kırmızı hat), kapsam: 'icinde'|'disinda'|null (muafiyet),
 *      ticari: 'kisisel'|'kuvvetli'|'tereddut'|'yetersiz', yasak: 'yok'|'kanun'|'idari'|'izin'|null, ek9Fazla: bool, kiymet1500: bool, kiymetAsim: bool,
 *      aldatici: bool|null (gizleme, sahte veya yanıltıcı belge), tutunAlkol: bool (5607 m.3/10 kapsamındaki eşya) }
 */
export function islemKarari(g = {}) {
  const adimlar = [], secenekler = [], dikkat = [];
  const sec = (kod, neden, dayanak, sonraki) => secenekler.push({ kod, ad: ISLEMLER[kod], neden, dayanak, sonraki });
  const adim = (soru, cevap, dayanak) => adimlar.push({ soru, cevap, dayanak });
  const hat = g.hat === 'hatsiz' ? 'yesil' : g.hat;
  // Her sonuçta 5607'nin uygulanıp uygulanmadığı ve nedeni ayrıca yazılır (Genelge EK-1 karar ağacı).
  const k5607Adim = (sonuc, dayanak) => adim('5607 sayılı Kanun uygulanır mı?', sonuc, dayanak);
  const k5607Ek = () => {
    if (g.tutunAlkol) dikkat.push('Eşya tütün, tütün mamulü veya alkollü içki: 5607 kapsamında kalırsa cezalar yarısından iki katına kadar artırılır ve üç yıldan az olamaz (5607 m.3/10). Bildirimde belirtilmeli.');
    dikkat.push('5607 m.3 kapsamındaki bir fiilde teşebbüsün şartları oluşmuşsa m.3/22 uyarınca fiil tamamlanmış gibi cezalandırılır. Fiilin aşaması ve eşyanın değeri tutanakta ayrı ayrı belirtilmeli (m.3/23).');
  };
  if (!hat) { k5607Adim('Hat ve beyan durumu belirlenmeden 5607 yönünden sonuç verilemez.', ['k5607:m.6/4', 'k5607:m.3/2']); sec('inceleme', 'Yolcunun yeşil hattan mı geçtiği yoksa doğrudan beyanda mı bulunduğu belirlenmeli.', ['genelge:m.1', 'genelge:m.2']); return paketle(adimlar, secenekler, dikkat); }
  adim('Yolcu yeşil hattan mı geçti, doğrudan beyanda mı bulundu?', hat === 'yesil' ? (g.hat === 'hatsiz' ? 'Hat sisteminin çalışmadığı kapıdan beyan yapılmadan geçti: yeşil hat gibi “beyana tabi eşyam yok” beyanı sayılır (GY m.178).' : 'Yeşil hattan geçti: “gümrüğe tabi eşyam yoktur” beyanı.') : 'Kırmızı hatta doğrudan beyanda bulundu.', hat === 'yesil' ? ['yonetmelik:m.178', 'genelge:m.1'] : ['genelge:m.2']);

  // Kırmızı hatta beyanda bulunmak, beyanın doğru olduğu anlamına gelmez.
  if (hat === 'kirmizi') {
    if (g.beyanDogru == null) adim('Beyan doğru mu?', 'Belirlenmedi.', ['genelge:m.2']);
    else adim('Beyan doğru mu?', g.beyanDogru ? 'Evet, beyan edilen eşya ile bulunan eşya uyuşuyor.' : 'Hayır, beyan ile bulunan eşya farklı.', ['genelge:m.2']);
  }

  // Bir şüphe işareti, aldatmayı, vergi kaybını veya teşebbüsü ispatlamaz.
  // Önce bu olgular incelenir; yazılım muafiyet/teslim ya da adli işlem kararı vermez.
  if (g.aldatici === true && (hat === 'kirmizi' || g.kapsam === 'icinde' && g.yasak !== 'kanun' && g.yasak !== 'idari')) {
    const dayanak = ['k5607:m.3/2', 'k5607:m.3/22'];
    k5607Adim('Değerlendirme gerekli: Olası aldatıcı işlem veya davranış ve bunun ödenmesi gereken gümrük vergilerinin kısmen ya da tamamen ödenmemesiyle bağlantısı ayrı ayrı araştırılmalı. Beyan farkı veya şüphe işareti tek başına suçun oluştuğunu göstermez.', dayanak);
    sec('inceleme', 'Muafiyet veya teslim sonucuna geçmeden önce beyanı, bulunan eşyayı, belgeleri ve vergiye etkisini karşılaştırın. 5607 yönünden değerlendirme yetkili makamındır.', dayanak, 'Eşyanın özelliklerini, beyan farkını, belgeleri ve vergiye etkisini tutanakta ayrı ayrı belirtin.');
    if (g.yasak === 'kanun' || g.yasak === 'idari') dikkat.push('İthal yasağının dayanağı ve buna bağlı özel işlem ayrıca değerlendirilmelidir.');
    k5607Ek();
    return paketle(adimlar, secenekler, dikkat, true);
  }

  // Yasak ve izin ayrı değerlendirilir
  if (g.yasak === 'kanun') {
    adim('İthal yasağı var mı?', 'Eşyanın ithali kanunla yasak.', ['k5607:m.3/7']);
    if (hat === 'yesil') { k5607Adim('Evet: beyana aykırı ve ithali kanunla yasak eşya; 6/4 yollamasıyla 3. madde (m.3/7).', ['k5607:m.6/4', 'k5607:m.3/7']); k5607Ek(); sec('k5607', 'Yeşil hatta beyana aykırı ve ithali yasak eşya: 5607 m.6/4 yollamasıyla 3. madde değerlendirilir. Suçun unsurları yetkili personel ve Cumhuriyet savcılığınca değerlendirilir.', ['k5607:m.6/4', 'k5607:m.3/7', 'genelge:m.1']); }
    else if (k5607Adim('Beyan yapıldığı için 6/4 yollaması yok; özel kanunundaki işlem uygulanır. Aldatıcı işlem varsa 5607 m.3/2 ayrıca değerlendirilir.', ['k5607:m.6/4', 'k5607:m.3/2']) || true) sec('ozel', 'Kırmızı hatta beyan edilen, özel kanunla ithali yasaklanmış eşya: özel kanununda öngörülen şekilde işlem yapılır.', ['genelge:m.2']);
    dikkat.push('İthal yasağı ile izin veya belge eksikliği aynı şey değildir; yasağın dayanağı (kanun mu, genel düzenleyici işlem mi) tutanakta yazılmalı.');
    return paketle(adimlar, secenekler, dikkat);
  }
  if (g.yasak === 'idari') {
    adim('İthal yasağı var mı?', 'Eşyanın ithali genel düzenleyici idari işlemle yasak.', ['kanun:m.235/1']);
    k5607Adim(hat === 'yesil' ? 'Tereddütlü: Genelge 6/4’e yönlendirir, ancak 5607 m.3/7 “kanun gereği yasak” arar; idari yasakta unsurlar yetkili makamca değerlendirilir.' : 'Hayır: beyan yapıldığı için 6/4 yollaması yok; GK 235/1 uygulanır.', ['k5607:m.6/4', 'k5607:m.3/7']);
    if (hat === 'yesil') { sec('k5607', 'Yeşil hatta beyana aykırı ve ithali yasak eşya: 2014/2 Genelge 5607 m.6/4’e yönlendirir. Ancak 5607 m.3/7 “kanun gereği yasak” arar; idari işlemle getirilen yasakta suç unsurlarının oluşup oluşmadığı yetkili personel ve savcılıkça değerlendirilmeli.', ['k5607:m.6/4', 'genelge:m.1']); dikkat.push('İdari yasak ile kanuni yasak ayrımı tereddütlüdür; adli değerlendirme otomatik sonuç değildir.'); }
    else { sec('g2351', 'Kırmızı hatta beyan edilen, genel düzenleyici idari işlemle ithali yasak eşya: GK 235/1-a (gümrüklenmiş değerin dört katı idari para cezası).', ['kanun:m.235/1', 'genelge:m.2']); sec('iade', 'Yükümlü talebiyle otuz gün içinde mahrecine iade veya uygun görüşle üçüncü ülkeye transit; yapılmazsa tasfiye için terk (GK 235/4-a).', ['kanun:m.235/4']); }
    return paketle(adimlar, secenekler, dikkat);
  }
  if (g.yasak === 'izin') {
    adim('İthali izne veya uygunluk belgesine bağlı mı?', 'Evet, belge durumunu doğrulayın.', ['karar:m.112']);
    if (g.ticari === 'kuvvetli') dikkat.push('Ticari eşyada izin veya belge şartı ithalat rejiminde aranır; belge aranmıyor veya alınmış gibi gerçeğe aykırı beyan 235/1-c (gümrüklenmiş değerin iki katı) konusudur.');
    else dikkat.push('Ticari olmayan yolcu beraberi eşyada Karar m.112 uyarınca diğer mevzuattan kaynaklanan tahdidi ve takyidi hükümler dikkate alınmaz (235/3 eşyası dahil, Genelge m.4). Sağlık, veteriner ve bitki sağlığı kontrolleri gibi özel kanun hükümlerinin bu kapsamda olup olmadığı ayrıca değerlendirilmeli.');
  }

  // Muafiyet kapsamı
  if (g.kapsam === 'icinde') {
    adim('Eşya muafiyet kapsamında mı?', 'Evet (Ek-9 sınırı ve 430/150 Avro içinde).', ['karar:m.58', 'karar:m.61']);
    if (g.ticari === 'kisisel' && (hat === 'yesil' || g.beyanDogru === true)) {
      k5607Adim('Hayır: girilen bilgilere göre eşya muafiyet sınırları içinde, ticari değil ve beyanla uyumlu.', ['k5607:m.6/4']);
      sec('muafiyet', 'Ticari olmayan ve sınırlar içindeki eşyaya muafiyet uygulanır.', ['kanun:m.167/5-h', 'kanun:m.167/6-a', hat === 'yesil' ? 'genelge:m.1' : 'genelge:m.2']);
      return paketle(adimlar, secenekler, dikkat);
    }
  } else if (g.kapsam === 'disinda') adim('Eşya muafiyet kapsamında mı?', 'Hayır: Ek-9 sınırı veya 430/150 Avro aşılıyor ya da eşya hediyelik eşya statüsünde getirilemez.', ['karar:m.58', 'karar:m.61']);
  else adim('Eşya muafiyet kapsamında mı?', 'Belirlenmedi (muafiyet hesabını yapın).', ['karar:m.58', 'karar:m.61']);

  // Ticari mahiyet
  const ticari = g.ticari ?? 'yetersiz';
  adim('Eşya ticari miktar ve mahiyette mi?', SONUC[ticari], ['karar:m.59', 'yonetmelik:m.169/1-a']);
  if (ticari === 'yetersiz' || ticari === 'tereddut' && g.kapsam === 'icinde') {
    k5607Adim('Ticari mahiyet kesinleşmeden 5607 yönünden sonuç verilemez. Muafiyet sınırında olmak, eşyanın ticari olmadığını tek başına göstermez.', ['k5607:m.6/4']);
    sec('inceleme', 'Eşyanın türü, miktarı ve getirilme amacını doğrulayın. Ticari mahiyet netleşmeden muafiyet veya adli sonuç önerilmez.', ['karar:m.59']);
    return paketle(adimlar, secenekler, dikkat, true);
  }
  if (hat === 'kirmizi' && g.beyanDogru !== true) {
    k5607Adim(g.beyanDogru === false ? 'Beyan farkı kaydedildi. Fark tek başına 5607 m.3/2 sonucu doğurmaz; nedeni ve vergiye etkisi incelenmeli.' : 'Beyan doğruluğu belirlenmeden 5607 yönünden sonuç verilemez.', ['k5607:m.3/2', 'genelge:m.2']);
    if (ticari === 'kuvvetli' && g.beyanDogru === false) sec('inceleme', '2014/2 Genelge yönlendirmesi tek başına ceza için yeterli değildir. GK 235/1 için ilgili bendin tüm koşullarını doğrulayın. İdari ithal yasağını (a) ve zorunlu belge veya bilgi aranmıyor ya da alınmış gibi gerçeğe aykırı beyanı (c) ayrı inceleyin. Belge eksikliği tek başına yeterli değildir.', ['kanun:m.235/1', 'genelge:m.2']);
    else sec('inceleme', 'Muafiyet veya teslim işleminden önce kırmızı hat beyanıyla bulunan eşyayı ve varsa ödenmesi gereken vergileri karşılaştırın.', ['genelge:m.2']);
    return paketle(adimlar, secenekler, dikkat, true);
  }

  const ticariDal = () => {
    if (hat === 'yesil') sec('k5607', 'Yeşil hatta beyana aykırı ve ticari miktar ve mahiyetteki eşya: 5607 m.6/4 yollamasıyla 3. madde. Olay ve deliller tespit edilir, Cumhuriyet savcılığına bildirilir; hüküm ve el koyma kararı yetkili makamındır.', ['k5607:m.6/4', 'k5607:m.3/1', 'genelge:m.1'], 'Tespit tutanağı, eşyanın ayırıcı özellikleri, yolcu ifadesi, fatura ve görüntüler; el koyma ve muhafaza 5607 m.9/2, m.11.');
    else sec('ithalat', 'Kırmızı hatta doğru beyan edilen ticari eşya: ithalat rejimi hükümleri (beyanname, belgeler, ithalat vergileri).', ['genelge:m.2'], 'Yolcu ithalat işlemini yapmak istemezse eşyanın yurt dışı edilmesi veya ambar seçenekleri yolcuya açıklanır.');
  };
  const kisiselDal = () => {
    if (hat === 'yesil') {
      sec('g2353', 'Yeşil hatta beyana aykırı, muafiyet dışında, ticari olmayan eşya: gümrük vergileri iki kat alınır, eşya sahibine teslim edilir. Oranlar ithalat rejimindeki oranlardır, tek ve maktu vergi uygulanmaz (Genelge m.3).', ['kanun:m.235/3', 'genelge:m.1', 'genelge:m.3'], 'Vergiler ödenirse teslim; ödenmezse eşya gümrüğe terk edilmiş sayılır (ambar süresi uygulanmaz, Genelge m.5).');
      sec('terkSayilma', 'İki kat vergi ödenmezse eşya, yolcunun iradesi aranmadan kanun gereği gümrüğe terk edilmiş sayılır ve tasfiyeye gider (GK m.177/1-l). Ambar süresi uygulanmaz.', ['kanun:m.235/3', 'genelge:m.5', 'kanun:m.177']);
    } else {
      if (g.ek9Fazla) {
        sec('ithalat', 'Ek-9’daki eşyanın sınır fazlası, yolcunun talebine göre ithalat rejimi hükümleri çerçevesinde sonuçlandırılır.', ['genelge:m.2']);
        sec('ambar', 'Ya da yolcu talep ederse sınır fazlası yolcu beraberi eşya ambarına alınır; üç aylık süre (GK 48/2) içinde yurt dışına çıkarken yolcuya teslim edilebilir.', ['kanun:m.48/2', 'yonetmelik:m.80', 'genelge:m.2'], 'Alındı makbuzu verilir; süre dolarsa tasfiye.');
      }
      if (g.kiymetAsim) {
        if (g.kiymet1500) sec('ithalat', 'Tek başına kıymeti 1500 Avro’yu aşan eşyaya yürürlükteki ithalat vergileri uygulanır ve eşya sahibine teslim edilir (Karar m.63/2).', ['karar:m.63', 'genelge:m.2']);
        else sec('tekMaktu', '430/150 Avro’yu aşan ve 1500 Avro’yu geçmeyen ticari olmayan eşyanın aşan kısmına tek ve maktu vergi uygulanır ve eşya sahibine teslim edilir (Karar m.62/4, 63).', ['karar:m.62/4', 'karar:m.63', 'genelge:m.2']);
      }
      if (g.ek9Fazla || g.kiymetAsim) sec('terkGonullu', 'Yolcu vergiyi ödemek veya eşyayı ambara bırakmak istemezse, muafiyet dışı eşyayı kendi isteğiyle, Hazineye masraf getirmeyecek şekilde gümrüğe terk edebilir; yazılı ve imzalı beyan alınır.', ['kanun:m.164', 'yonetmelik:m.434', 'kanun:m.177'], 'Terk edilen eşya tasfiye edilir.');
      if (!g.ek9Fazla && !g.kiymetAsim) sec('inceleme', 'Kırmızı hatta beyan edilen ticari olmayan eşyada sınır aşımının türü (Ek-9 miktarı mı, kıymet mi) belirlenmeli.', ['genelge:m.2']);
    }
  };
  if (hat === 'yesil') {
    if (ticari === 'kuvvetli') { k5607Adim('Evet: yeşil hatta beyana aykırı ve ticari miktar ve mahiyetteki eşya; 6/4 yollamasıyla 3. madde (m.3/1). Adli değerlendirme yetkili makamındır.', ['k5607:m.6/4', 'k5607:m.3/1']); k5607Ek(); }
    else if (ticari === 'kisisel') k5607Adim('Hayır: 5607 m.6/4, beyana aykırı eşyada 3. maddeyi yalnız eşya ticari mahiyetteyse ya da ithali yasaksa uygular. Bu eşya ikisi de değil; GK 235/3 uygulanır (Genelge m.1).', ['k5607:m.6/4', 'kanun:m.235/3', 'genelge:m.1']);
    else { k5607Adim('Ticari mahiyete bağlı: ticari mahiyet kabul edilirse 6/4 yollamasıyla 3. madde, edilmezse GK 235/3.', ['k5607:m.6/4', 'kanun:m.235/3']); k5607Ek(); }
    if (g.aldatici) dikkat.push('Gizleme veya sahte ya da yanıltıcı belge var: ticari olmayan eşyada da 5607 m.3/2’nin (aldatıcı işlem ve davranışla vergiler ödenmeksizin sokma) unsurları yetkili makamca değerlendirilebilir. Gizleme yöntemi ve belgeler tutanakta ayrıntılı yazılmalı.');
  } else {
    k5607Adim(g.beyanDogru === false ? 'Yanlış beyan tek başına 5607 m.3/2 sonucu doğurmaz. Ek aldatma bulgusu ve vergiye etkisi varsa ayrıca incelenir.' : 'Hayır: yolcu kırmızı hatta doğru beyanda bulunmuş ve girilen bilgilerde bir aldatma bulgusu yok.', ['k5607:m.3/2', 'genelge:m.2']);
  }
  if (ticari === 'kuvvetli') ticariDal();
  else if (ticari === 'kisisel') kisiselDal();
  else { dikkat.push('Ticari mahiyet tereddütlü: aşağıda iki olasılık birlikte gösterildi. Karar memurun gerekçeli kanaatine ve amirin değerlendirmesine bağlıdır; tereddüt giderilmeden adli işlem önerilmez.'); kisiselDal(); ticariDal(); }
  if (g.yasak === 'izin' && ticari !== 'kuvvetli') dikkat.push('İzne tabi eşya: ticari olmadığı kabul edilirse Karar m.112 uyarınca belge aranmadan işlem yapılır.');
  return paketle(adimlar, secenekler, dikkat);
}
function paketle(adimlar, secenekler, dikkat, beklemede = false) {
  const tekil = []; for (const s of secenekler) if (!tekil.some(x => x.kod === s.kod && x.neden === s.neden)) tekil.push(s);
  const dayanaklar = [...new Set([...adimlar.flatMap(a => a.dayanak), ...tekil.flatMap(s => s.dayanak)])];
  return { adimlar, secenekler: tekil, dikkat, dayanaklar, beklemede, adli: tekil.some(s => s.kod === 'k5607') };
}

// ---------- 4. 5607 ayrımları (A–F) ----------
export const SENARYOLAR = Object.freeze([
  { id: 'A', ad: 'Yolcu doğru beyanda bulunmuş ve eşya ticari mahiyette', hukum: 'İthalat rejimi (2014/2 Genelge m.2, EK-2)', adli: false,
    aciklama: 'Doğru beyan kaçakçılık kastını dışlar; 5607 uygulanmaz. Eşya ticari olduğu için yolcu muafiyeti ve tek ve maktu vergi de uygulanmaz; beyanname ve ithalat belgeleriyle işlem yapılır.', dayanak: ['genelge:m.2'] },
  { id: 'B', ad: 'Yolcu yanlış beyanda bulunmuş ve eşya ticari mahiyette', hukum: 'GK 235/1 koşullarının incelenmesi (2014/2 Genelge m.2, EK-2)', adli: false,
    aciklama: 'Kırmızı hatta beyan yapılmış ama beyan gerçeğe aykırı: Genelge 235/1’e yönlendirir. Beyan farkı tek başına yeterli değildir. İlgili bendin tüm koşulları belirlenmelidir. Aldatıcı davranış gibi ek unsurlar varsa ayrıca değerlendirilir; otomatik adli işlem yoktur.', dayanak: ['kanun:m.235/1', 'genelge:m.2'] },
  { id: 'C', ad: 'Yeşil hattan geçen yolcunun beyanına aykırı gayriticari eşyası', hukum: 'GK 235/3', adli: false,
    aciklama: 'Gümrük vergileri iki kat alınır ve eşya teslim edilir; ödenmezse eşya gümrüğe terk edilmiş sayılır. 5607 uygulanmaz.', dayanak: ['kanun:m.235/3', 'genelge:m.1'] },
  { id: 'D', ad: 'Yeşil hattan geçen yolcunun beyanına aykırı ticari eşyası', hukum: '5607 m.6/4 → m.3', adli: true,
    aciklama: 'Ticari miktar ve mahiyet ile beyana aykırılık birlikte bulunduğunda 3. madde hükümleri uygulanır. Memur suç hükmü vermez: olayı, eşyayı ve delilleri tespit eder, el koyar ve Cumhuriyet savcılığına bildirir.', dayanak: ['k5607:m.6/4', 'k5607:m.3/1', 'genelge:m.1'] },
  { id: 'E', ad: 'İthali yasak eşya tespit edilmiş', hukum: 'Yeşil hatta 5607 m.6/4; kırmızı hatta özel kanun veya 235/1-a', adli: 'kosullu',
    aciklama: 'Yasağın dayanağı belirleyicidir: kanunla yasak eşyada 5607 m.3/7; genel düzenleyici idari işlemle yasak eşya kırmızı hatta beyan edildiyse 235/1-a. Yeşil hatta idari yasaklı eşyada suçun unsurları ayrıca değerlendirilir.', dayanak: ['k5607:m.3/7', 'k5607:m.6/4', 'kanun:m.235/1', 'genelge:m.2'] },
  { id: 'F', ad: 'İthali izne veya uygunluk belgesine tabi eşya', hukum: 'Yasak değil, kısıtlama: ticari değilse Karar m.112; ticari ise ithalat rejiminde belge veya 235/1-c', adli: false,
    aciklama: 'Belge eksikliği ithal yasağı değildir. Ticari olmayan yolcu eşyasında diğer mevzuattaki tahdidi ve takyidi hükümler dikkate alınmaz (Karar m.112, Genelge m.4). Ticari eşyada belge aranmıyor veya alınmış gibi gerçeğe aykırı beyan 235/1-c konusudur.', dayanak: ['karar:m.112', 'genelge:m.4', 'kanun:m.235/1'] },
]);

/** Adli işlem değerlendirme ekranı: kesin hüküm değil, yetkili personelin değerlendireceği başlıklar. */
export function adliDegerlendirme(id, g = {}) {
  const s = SENARYOLAR.find(x => x.id === id); if (!s) return null;
  const deliller = ['Eşyanın cinsi, miktarı, markası, modeli, seri veya IMEI numaraları ve görüntüleri', 'Bulunduğu yer (üzerinde, valizinde, taşıtta) ve nasıl bulunduğu', 'Yolcunun hat tercihi ve beyanı (yeşil hat geçişi, beyan formu)', 'Fatura, satış fişi, yazışma ve sipariş kayıtları', 'Yolcunun ifadesi ve açıklamaları'];
  const eksik = []; if (!g.ifade) eksik.push('Yolcunun ifadesi veya açıklaması'); if (!g.fatura) eksik.push('Kıymet belgesi'); if (!g.seriNo) eksik.push('Ayırıcı özellikler (seri no, IMEI, ayar)');
  return { ...s,
    fiil: s.ad, unsurlar: s.adli === true ? ['Eşyanın ticari miktar ve mahiyette olduğu gerekçeleriyle', 'Beyana aykırılık (yeşil hat geçişi)', 'Eşyanın gümrük işlemine tabi tutulmadan sokulmaya çalışılması; teşebbüs tamamlanmış gibi cezalandırılır (5607 m.3/22)']
      : s.adli === 'kosullu' ? ['Yasağın dayanağı (kanun mu, idari işlem mi)', 'Beyana aykırılık', 'Kast; değerlendirme yetkili makamındır'] : ['Bu senaryoda 5607’ye göre adli işlem gerektiren bir yollama yok; idari işlem uygulanır.'],
    deliller, eksik, korunacak: ['Eşyanın kendisi ve ambalajı', 'Kamera kayıtları (gümrüklü saha kayıtları GY m.72/S)', 'Belgelerin asılları veya onaylı örnekleri'],
    bildirim: s.adli ? 'Cumhuriyet savcılığına bildirim; mahallin en büyük mülki amirine bilgi (5607 m.19/2, operasyon gerektiren olaylarda).' : 'Adli bildirim gerekmez; idari işlem tutanağı.',
    usul: s.adli ? 'Gümrük salonunda arama ve el koyma 5607 m.9/2; kişilerin üzerinde adli arama ve el koyma CMK hükümlerine göre (m.9/1). El konulan eşya ayırıcı özelliklerini gösteren tutanakla gümrük idaresine teslim (m.11/1); sahibine iade edilemez (m.16/1).' : 'El koyma yok. Eşya ya teslim edilir (vergiler ödenince), ya ambara alınır (GK 48/2) ya da gümrüğe terk edilmiş sayılır (235/3).',
    tutanaklar: s.adli ? ['Kaçak eşya tespit ve el koyma tutanağı (5607 m.20 unsurları)', 'Teslim tutanağı (gümrük idaresine)'] : ['Tespit tutanağı', 'Vergi tahakkuk belgesi', 'Ambar alındı makbuzu (GY m.80) veya terk tutanağı'],
    makam: s.adli ? 'Cumhuriyet savcılığı; el koyma ve tasfiye kararları hâkim veya mahkemenindir (5607 m.16/1).' : 'Gümrük idaresi.',
    ayrimlar: ['El koyma: suç şüphesiyle, CMK ve 5607’ye göre; eşya iade edilemez.', 'Muhafaza altına alma: el konulan eşyanın gümrük idaresinde saklanması (5607 m.11).', 'Gümrük ambarına alma: ticari olmayan yolcu eşyası için yolcunun talebiyle, üç ay (GK 48/2).', 'Gönüllü terk: yolcunun yazılı isteğiyle, serbest dolaşımda olmayan eşya için (GK 164).', 'Terk edilmiş sayılma: 235/3’te vergiler ödenmeyince kanun gereği; eşya tasfiyeye gider (GK 177).'] };
}

// ---------- 5. Vergi hesapları ----------
/** Tek ve maktu vergi oranı (Karar m.62/1). */
export const tekMaktuOrani = ({ abDogrudan, otv4 }) => (abDogrudan ? TEK_MAKTU.ab : TEK_MAKTU.diger) + (otv4 ? TEK_MAKTU.otv4Ilave : 0);

/**
 * Normal ithalat vergileri (standart zincir): GV ve İGV CIF üzerinden; ÖTV (nispi) CIF+GV+İGV üzerinden; KDV CIF+GV+İGV+ÖTV üzerinden.
 * oranlar: { GV, İGV, ÖTV, KDV } yüzde metinleri; herhangi biri bilinmiyorsa (null) hesap yapılmaz (bilinmeyen oran sıfır sayılmaz).
 */
export function ithalatVergileri(cifTl, oranlar) {
  const eksik = ['GV', 'İGV', 'ÖTV', 'KDV'].filter(k => oranlar?.[k] == null || oranlar[k] === '');
  if (eksik.length) return { tamam: false, eksik, metin: 'Oranı doğrulanmayan vergi: ' + eksik.join(', ') + '. Bilinmeyen oran sıfır sayılmaz; KEMT’te özel hesapla veya oranı gir.' };
  const cif = decimal(ondalik(cifTl), 'Kıymet (CIF, TL)', { positive: true });
  const o = k => decimal(String(oranlar[k]).replace(',', '.'), k + ' oranı');
  const yuzde = (m, k) => divideBy(mul(m, o(k)), 100);
  const gv = yuzde(cif, 'GV'), igv = yuzde(cif, 'İGV');
  const otvM = add(add(cif, gv), igv), otv = yuzde(otvM, 'ÖTV');
  const kdvM = add(otvM, otv), kdv = yuzde(kdvM, 'KDV');
  const toplam = add(add(add(gv, igv), otv), kdv);
  return { tamam: true, cif: tl(cif), gv: tl(gv), igv: tl(igv), otv: tl(otv), kdv: tl(kdv), toplam: tl(toplam), otvMatrah: tl(otvM), kdvMatrah: tl(kdvM) };
}

/** 235/3: gümrük vergileri iki kat. Normal ithalat vergileri (Genelge m.3: İthalat Rejimi Kararı oranları) ikiyle çarpılır. */
export function ikiKat(v) {
  if (!v?.tamam) return { tamam: false, metin: v?.metin ?? 'Önce normal ithalat vergilerini hesapla.' };
  const iki = x => fixed(mul(decimal(x, 'Vergi'), [2n, 1n]), 2);
  const gvIgv = fixed(add(decimal(v.gv, 'GV'), decimal(v.igv, 'İGV')), 2);
  return { tamam: true, gv: iki(v.gv), igv: iki(v.igv), otv: iki(v.otv), kdv: iki(v.kdv), toplam: iki(v.toplam), yalnizGvIgv: iki(gvIgv),
    not: 'Uygulamada GV, İGV, ÖTV ve KDV’nin hepsi iki kat alınır (GK m.3/8: “gümrük vergileri” ithalat vergilerinin tümü; proje sahibinin uygulama bilgisi, 20.12.2026). Toplam bunu gösterir. Doktrinde KDV ve ÖTV’nin dahil olup olmadığı tartışıldığından yalnız GV + İGV’nin iki katı da bilgi için ayrıca yazılır.',
    dayanak: ['kanun:m.235/3', 'kanun:m.3/8-9', 'genelge:m.3'] };
}

/** Yıllık tutar: yalnız doğrulanan yıl için. */
export function yillikTutar(ad, yil) {
  const k = YILLIK[ad]?.[yil];
  return k ? { tutar: k.tutar, kaynak: yil + ' · ' + k.kaynak } : { tutar: null, kaynak: yil + ' yılı tutarı bu sitede doğrulanmadı; ilan edilen güncel tutara bak.' };
}

// ---------- 6. Arama ve atıflar ----------
const fold = s => String(s ?? '').toLocaleLowerCase('tr-TR').replace(/[’'`]/g, ' ').replace(/[^\p{L}\p{N}./ ]+/gu, ' ').replace(/\s+/g, ' ').trim();
const ESANLAM = [['yeşil hat', 'beyana aykırı', '235/3'], ['kırmızı hat', 'beyan', 'doğrudan beyan'], ['ticari', 'ticari mahiyet', 'ticari miktar'], ['kaçak', '5607', 'kaçakçılık', 'adli'],
  ['ambar', 'yolcu beraberi eşya ambarı', '48/2'], ['terk', 'gümrüğe terk', 'tasfiye'], ['telefon', 'cep telefonu', 'imei'], ['altın', 'ziynet', 'külçe', 'kıymetli maden'],
  ['sigara', 'tütün', 'alkol', 'ek-9'], ['430', 'hediyelik', '150 avro'], ['tek ve maktu', '1500', 'maktu vergi'], ['iki kat', '235/3']];

export function maddeBul(ref) {
  const [did, mno] = String(ref).split(':');
  const d = DUZENLEMELER.find(x => x.id === did); if (!d) return null;
  return { duzenleme: d, madde: mno ? d.maddeler.find(x => x.no === mno) ?? null : null, katman: KATMANLAR.find(k => k.id === d.katman) };
}

// Açıklama metinlerindeki atıflar: “GK m.235/3”, “235/3”, “5607 m.11, 20”, “Karar m.62–63”, “Genelge m.1”, “Ek-9 (B)” …
// Belge adı yazılmayan “m.178/3”, aynı metinde kendisinden önce anılan belgeye bağlanır; önünde belge yoksa çağıranın verdiği belgeye bağlanır ya da bağlanmaz.
const ATIF_NO = '\\d{1,3}(?:\\/\\d{1,2}(?:-[a-zçğıöşü])?|\\/[a-zçğıöşü])?(?![\\d/\\p{L}])';
const ATIF_BELGE = [['k32', '32 (?:sayılı|s\\.) Karar(?:ın)? m\\.\\s?'], ['kanun', '(?:GK|Gümrük Kanunu)\\s(?:m\\.\\s?)?'], ['k5607', '5607 (?:sayılı Kanun )?m\\.\\s?'], ['yonetmelik', 'GY m\\.\\s?'],
  ['karar', '(?:2009\\/15481 sayılı )?Karar m\\.\\s?'], ['genelge', 'Genelge m\\.\\s?'], [null, '(?<![\\p{L}\\d])m\\.\\s?'], ['kanun', '(?<![\\d/.,])(?=235\\/[1-5])']];
const ATIF_DESEN = new RegExp('(?:' + ATIF_BELGE.map(([, k]) => '(' + k + ')').join('|') + ')(' + ATIF_NO + ')((?:(?:, |[–-])(?:m\\.\\s?)?' + ATIF_NO + ')*)|Ek-9(?: \\(([AB])\\))?', 'gu');

/** Açıklama metnini parçalara ayırır: [{ metin }, { metin, ref }]. ref, madde metnini açan düğmenin adresidir (“kanun:m.235/3”). */
export function atifParcala(metin, belge = null) {
  metin = String(metin ?? ''); const out = []; let son = 0;
  const duz = t => { if (t) out.push({ metin: t }); };
  for (const m of metin.matchAll(ATIF_DESEN)) {
    const n = ATIF_BELGE.length;
    if (m[0].startsWith('Ek-9')) { duz(metin.slice(son, m.index)); out.push({ metin: m[0], ref: m[n + 3] ? 'ek9:' + m[n + 3] : 'ek9' }); son = m.index + m[0].length; continue; }
    const i = ATIF_BELGE.findIndex((_, j) => m[1 + j] !== undefined), b = ATIF_BELGE[i][0] ?? belge;
    if (!b) continue;
    belge = b; duz(metin.slice(son, m.index));
    out.push({ metin: m[1 + i] + m[n + 1], ref: b + ':m.' + m[n + 1] });
    for (const e of (m[n + 2] ?? '').matchAll(new RegExp('(, |[–-])((?:m\\.\\s?)?)(' + ATIF_NO + ')', 'gu'))) { duz(e[1]); out.push({ metin: e[2] + e[3], ref: b + ':m.' + e[3] }); }
    son = m.index + m[0].length;
  }
  duz(metin.slice(son)); return out;
}

/** Atfın kaydı: tam madde yoksa aynı maddenin üst kaydı (“m.178/2” → “m.178”). tam: özet doğrudan bu atfa mı ait? */
export function atifKaydi(ref) {
  const b = maddeBul(ref); if (!b || b.madde || !ref.includes(':')) return b && { ...b, tam: Boolean(b.madde) };
  for (let no = ref.split(':')[1]; /[/-]/.test(no);) { no = no.replace(/[/-][^/-]*$/, ''); const x = maddeBul(ref.split(':')[0] + ':' + no); if (x?.madde) return { ...x, tam: false }; }
  return { ...b, tam: false };
}

export function ara(q, sorular = []) {
  const f = fold(q); if (f.length < 2) return { maddeler: [], sorular: [] };
  let terimler = f.split(' ').filter(w => w.length > 1 && !['ve', 'ile', 'mi', 'mı', 'nedir', 'nasıl'].includes(w));
  for (const g of ESANLAM) if (g.some(x => f.includes(fold(x)))) terimler = [...new Set([...terimler, ...g.map(fold)])];
  const no = f.match(/(\d{1,3}(?:\/\d+)?)\s*\.?\s*(madde|md|m)?/);
  const puanla = s => { const m = fold(s); return terimler.reduce((p, w) => p + (m.includes(w) ? (w.length > 4 ? 2 : 1) : 0), 0); };
  const maddeler = [];
  for (const d of DUZENLEMELER) for (const m of d.maddeler) {
    let p = puanla(d.ad + ' ' + m.no + ' ' + m.ozet + ' ' + (m.muayene ?? ''));
    if (no && ('m.' + no[1] === m.no || m.no.startsWith('m.' + no[1] + '/') || m.no.startsWith('m.' + no[1] + '-'))) p += 10;
    if (p > 0) maddeler.push({ ref: d.id + ':' + m.no, duzenleme: d, madde: m, puan: p });
  }
  maddeler.sort((a, b) => b.puan - a.puan);
  const ss = sorular.map(s => ({ s, p: puanla(s.s) * 2 + puanla(s.c) + (fold(s.s).includes(f) ? 8 : 0) })).filter(x => x.p > 1).sort((a, b) => b.p - a.p).map(x => x.s);
  return { maddeler: maddeler.slice(0, 12), sorular: ss.slice(0, 10) };
}

export function kaynakDenetimi(sorular = [], olaylar = []) {
  const eksik = [];
  for (const d of DUZENLEMELER) for (const m of d.maddeler) for (const r of [...(m.ust ?? []), ...(m.alt ?? [])]) if (!maddeBul(r)?.madde) eksik.push(d.id + ' ' + m.no + ' → ' + r);
  for (const s of sorular) for (const r of s.d ?? []) if (!maddeBul(r)?.madde) eksik.push('soru ' + s.id + ' → ' + r);
  for (const o of olaylar) for (const r of o.dayanak ?? []) if (!maddeBul(r)?.madde) eksik.push('olay ' + o.id + ' → ' + r);
  return { eksik };
}

// ---------- 7. Gümrüğe terk ve terk edilmiş sayılma ----------
/** Durum: { ticari, hat, el koyuldu, vergiOdendi, yolcuTalebi: 'terk'|'ambar'|'ode'|null, ambarSuresiDoldu } → hangi işlem ve neden. */
export function terkRehberi(g = {}) {
  const sonuc = [];
  const ekle = (id, neden) => { const t = TERK.islemler.find(x => x.id === id); sonuc.push({ ...t, neden }); };
  if (g.elKoyuldu || (g.hat === 'yesil' && g.ticari === 'kuvvetli')) { ekle('elkoyma', 'Kaçak şüphesiyle el konulan veya yeşil hatta ticari mahiyette bulunan eşya: terk veya ambar seçeneği yoktur.'); return sonuc; }
  if (g.hat === 'yesil' && g.ticari === 'kisisel') {
    if (g.vergiOdendi === false) ekle('sayilma', '235/3: iki kat gümrük vergileri ödenmedi.');
    else if (g.vergiOdendi == null) ekle('sayilma', '235/3: vergiler ödenmezse eşya terk edilmiş sayılır (ödenirse teslim edilir).');
    return sonuc;
  }
  if (g.ambarSuresiDoldu) { sonuc.push({ id: 'tasfiye', ad: 'Ambar süresi doldu: tasfiyelik eşya', nitelik: 'Terk değil; GK m.177/1-a uyarınca tasfiye.', dayanak: ['kanun:m.177', 'kanun:m.48/2'] }); return sonuc; }
  if (g.hat === 'kirmizi' && g.ticari !== 'kuvvetli') {
    if (g.yolcuTalebi === 'terk') ekle('gonullu', 'Yolcu muafiyet dışı eşyasını kendi isteğiyle gümrüğe bırakmak istiyor.');
    else if (g.yolcuTalebi === 'ambar') ekle('ambar', 'Yolcu eşyayı çıkışta almak üzere ambara bırakmak istiyor.');
    else { ekle('ambar', 'Yolcunun talebiyle seçeneklerden biri.'); ekle('gonullu', 'Yolcunun talebiyle seçeneklerden biri.'); }
  }
  return sonuc;
}
