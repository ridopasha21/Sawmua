// Gümrük kıymeti: hesap araçları, yöntem seçimi ve atıflar. Saf fonksiyonlar; arayüz kiymet/app.js’te, metinler data/kiymet/’te.
// Dayanak: GK m.23–31, 211, 234; GY m.43–57, 587; Gümrük Genel Tebliği (Gümrük Kıymeti) Seri No: 2; 2012/29, 2018/23, 2025/6 sayılı Genelgeler.
// Bilinmeyen gider sıfır sayılmaz: gerekli bir alan boşsa sonuç verilmez, hangi bilginin eksik olduğu söylenir.
import { decimal, add, mul, divideBy, fixed } from './decimal.js';
import { GENELGELER } from '../data/kiymet/mevzuat.js';

const metin = v => String(v ?? '').trim();
/** “11.000,00” ve “11000.5” yazımlarını ondalığa çevirir. */
export const ondalik = v => { const s = metin(v).replace(/\s/g, ''); return /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(',', '.'); };
const oku = (v, ad, o) => decimal(ondalik(v), ad, o);
const cikar = ([an, ad], [bn, bd]) => [an * bd - bn * ad, ad * bd];
const yuzde = (r, y) => divideBy(mul(r, [BigInt(y), 1n]), 100);
const SIFIR = [0n, 1n];

// ---------- 1. Teslim şekline göre kıymet ----------
// Her teslim şeklinde faturadaki fiyatın içinde ne var? on: teslim yerinden çıkış limanına kadar taşıma ve yükleme, navlun: ana taşıma, sigorta.
// 'ekle': alıcı ödüyor, kıymete eklenecek; 'icinde': fiyatın içinde; 'sor': fiyatta görünmeyebilir, alıcı ödediyse eklenir.
export const TESLIM = Object.freeze([
  { id: 'EXW', ad: 'EXW · Satıcının iş yerinde teslim', on: 'ekle', navlun: 'ekle', sigorta: 'ekle', acik: 'Fiyat yalnız eşyanın bedelidir. Fabrikadan sınırımıza kadar bütün taşıma, yükleme ve sigorta alıcıdadır; hepsi eklenir.' },
  { id: 'FCA', ad: 'FCA · Taşıyıcıya teslim', on: 'ekle', navlun: 'ekle', sigorta: 'ekle', acik: 'Satıcı eşyayı taşıyıcıya teslim eder. Teslim yerinden sonraki taşıma, yükleme ve sigorta eklenir.' },
  { id: 'FAS', ad: 'FAS · Gemi yanında teslim', on: 'ekle', navlun: 'ekle', sigorta: 'ekle', acik: 'Eşya rıhtımda teslim edilir. Gemiye yükleme, navlun ve sigorta eklenir.' },
  { id: 'FOB', ad: 'FOB · Gemide teslim', on: 'icinde', navlun: 'ekle', sigorta: 'ekle', acik: 'Gemiye yüklemeye kadar olan giderler fiyattadır. Navlun ve sigorta eklenir.' },
  { id: 'CFR', ad: 'CFR · Mal bedeli ve navlun', on: 'icinde', navlun: 'icinde', sigorta: 'ekle', acik: 'Navlun fiyattadır. Sigorta eklenir.' },
  { id: 'CPT', ad: 'CPT · Taşıma ödenmiş', on: 'icinde', navlun: 'icinde', sigorta: 'ekle', acik: 'Belirlenen yere kadar taşıma fiyattadır. Sigorta eklenir; varış yeri yurt içindeyse giriş yerinden sonraki taşıma ayırt edilebiliyorsa düşülür.' },
  { id: 'CIF', ad: 'CIF · Mal bedeli, sigorta ve navlun', on: 'icinde', navlun: 'icinde', sigorta: 'icinde', acik: 'Navlun ve sigorta fiyattadır. Başka unsur yoksa fatura bedeli gümrük kıymetidir.' },
  { id: 'CIP', ad: 'CIP · Taşıma ve sigorta ödenmiş', on: 'icinde', navlun: 'icinde', sigorta: 'icinde', acik: 'Belirlenen yere kadar taşıma ve sigorta fiyattadır. Varış yeri yurt içindeyse giriş yerinden sonraki kısım ayırt edilebiliyorsa düşülür.' },
  { id: 'DAP', ad: 'DAP · Belirlenen yerde teslim', on: 'icinde', navlun: 'icinde', sigorta: 'sor', acik: 'Satıcı eşyayı varış yerine kadar getirir. Yurt içi taşıma ayırt edilebiliyorsa düşülür.' },
  { id: 'DPU', ad: 'DPU · Boşaltılmış olarak teslim', on: 'icinde', navlun: 'icinde', sigorta: 'sor', acik: 'Satıcı eşyayı varış yerinde boşaltarak teslim eder. Giriş yerinden sonraki giderler ayırt edilebiliyorsa düşülür.' },
  { id: 'DDP', ad: 'DDP · Vergileri ödenmiş teslim', on: 'icinde', navlun: 'icinde', sigorta: 'sor', acik: 'Fiyatta Türkiye’de ödenecek vergiler de vardır. Vergiler ve yurt içi taşıma ayırt edilebiliyorsa düşülür.' },
]);

export const ILAVELER = Object.freeze([
  ['komisyon', 'Satış komisyonu ve tellaliye', 'Alıcının üstlendiği, satın alma komisyonu dışındaki komisyon', 'GK m.27/1-a'],
  ['kap', 'Kap maliyeti', 'Eşyayla birlikte tek eşya sayılan kaplar', 'GK m.27/1-a'],
  ['ambalaj', 'Ambalaj bedeli', 'İşçilik ve malzeme dahil', 'GK m.27/1-a'],
  ['yardim', 'Alıcının sağladığı mal ve hizmetlerin payı', 'Kalıp, parça, malzeme, yurt dışında yapılan tasarım ve mühendislik', 'GK m.27/1-b'],
  ['royalti', 'Royalti ve lisans ücreti', 'Eşyayla ilgili ve satış koşulu ise', 'GK m.27/1-c'],
  ['hasilat', 'Satıcıya dönen hasılat payı', 'Türkiye’deki satıştan satıcıya aktarılan bölüm', 'GK m.27/1-d'],
]);
export const INDIRIMLER = Object.freeze([
  ['yurtici', 'Giriş yerinden sonraki taşıma ve sigorta', 'Limandan ya da sınırdan sonraki kısım', 'GK m.28/a'],
  ['kurulum', 'Kurma, montaj, bakım, teknik yardım', 'İthalattan sonra yapılan', 'GK m.28/b'],
  ['faiz', 'Finansman faizi', 'Yazılı finansman anlaşması varsa', 'GK m.28/c'],
  ['cogaltma', 'Türkiye’de çoğaltma hakkı bedeli', '', 'GK m.28/d'],
  ['satinalma', 'Satın alma komisyonu', 'Alıcının kendi temsilcisine ödediği', 'GK m.28/e'],
  ['vergi', 'Türkiye’de ödenecek ithalat vergileri', 'DDP gibi vergili fiyatlarda', 'GK m.28/f'],
]);

/**
 * Satış bedeli yöntemiyle gümrük kıymeti.
 * g: { teslim, fiyat, kur, on, navlun, navlunKur, sigorta, sigortaKur, emsalsiz (belge yok: %10 ve %3), fob, komisyon…, yurtici… }
 * Kur boşsa sonuç fatura parasıyla verilir. Tutarlar fatura parasıyladır; navlun ve sigorta ayrı kurla girilebilir.
 */
export function kiymetHesapla(g = {}) {
  const t = TESLIM.find(x => x.id === g.teslim); const eksik = [], satirlar = [], notlar = [];
  if (!t) eksik.push('Teslim şekli');
  if (!metin(g.fiyat)) eksik.push('Fatura bedeli');
  if (eksik.length) return { tamam: false, eksik };
  try {
    const kurVar = Boolean(metin(g.kur)); const kur = kurVar ? oku(g.kur, 'Kur', { positive: true }) : [1n, 1n];
    if (!kurVar && (metin(g.navlunKur) || metin(g.sigortaKur))) return { tamam: false, eksik: ['Fatura parasının kuru (navlun ya da sigorta için ayrı kur yazıldı)'] };
    const ozelKur = (v, ad) => metin(v) ? oku(v, ad, { positive: true }) : kur;
    const fiyat = oku(g.fiyat, 'Fatura bedeli', { positive: true });
    let toplam = mul(fiyat, kur);
    satirlar.push({ ad: `Fatura bedeli (${t.id})`, isaret: '', tutar: toplam, neden: t.acik, dayanak: 'GK m.24/1' });
    const ekle = (ad, r, neden, dayanak) => { if (r[0] === 0n) return; toplam = add(toplam, r); satirlar.push({ ad, isaret: '+', tutar: r, neden, dayanak }); };

    if (t.on === 'ekle') {
      if (!metin(g.on)) eksik.push('Teslim yerinden çıkış limanına ya da yerine kadar taşıma ve yükleme gideri (yoksa 0 yaz)');
      else ekle('Yurt dışındaki ön taşıma ve yükleme', mul(oku(g.on, 'Ön taşıma'), kur), 'Alıcı ödüyor, fiyatın içinde değil.', 'GK m.27/1-e');
    }
    // Belge yokken FOB’un %10’u navlun, %3’ü sigorta: GY m.51/9
    const oran = Boolean(g.emsalsiz); let fob = null;
    if (oran) {
      if (t.navlun === 'ekle') fob = toplam;
      else if (metin(g.fob)) fob = mul(oku(g.fob, 'FOB kıymeti'), kur);
    }
    let oranKullanildi = false;
    if (t.navlun === 'ekle') {
      if (metin(g.navlun)) ekle('Navlun', mul(oku(g.navlun, 'Navlun'), ozelKur(g.navlunKur, 'Navlun kuru')), 'Giriş liman veya yerine kadar olan taşıma.', 'GK m.27/1-e');
      else if (oran && !eksik.length) { ekle('Navlun (FOB’un %10’u)', yuzde(fob, 10), 'Belge yok; yükümlünün talebi var ve vergi kaybı yok.', 'GY m.51/9'); oranKullanildi = true; }
      else if (!oran) eksik.push('Navlun (alıcı ödüyor; bilinmeyen navlun sıfır sayılmaz)');
    }
    if (t.sigorta === 'ekle') {
      if (metin(g.sigorta)) ekle('Sigorta', mul(oku(g.sigorta, 'Sigorta'), ozelKur(g.sigortaKur, 'Sigorta kuru')), 'Giriş liman veya yerine kadar olan sigorta.', 'GK m.27/1-e');
      else if (oran && fob && !eksik.length) { ekle('Sigorta (FOB’un %3’ü)', yuzde(fob, 3), 'Belge yok; yükümlünün talebi var ve vergi kaybı yok.', 'GY m.51/9'); oranKullanildi = true; }
      else if (oran && !fob && t.navlun === 'icinde') eksik.push('FOB kıymeti (sigortanın %3’ü FOB üzerinden hesaplanır)');
      else if (!oran) eksik.push('Sigorta (alıcıya ait; bilinmeyen sigorta sıfır sayılmaz)');
    } else if (t.sigorta === 'sor' && metin(g.sigorta)) ekle('Alıcının ayrıca ödediği sigorta', mul(oku(g.sigorta, 'Sigorta'), ozelKur(g.sigortaKur, 'Sigorta kuru')), 'Fiyatın içinde olmadığı için eklendi.', 'GK m.27/1-e');
    if (eksik.length) return { tamam: false, eksik };

    for (const [id, ad, , d] of ILAVELER) if (metin(g[id])) ekle(ad, mul(oku(g[id], ad), kur), 'Fiyata dahil edilmemiş ve alıcı üstlenmiş.', d);
    for (const [id, ad, , d] of INDIRIMLER) if (metin(g[id])) {
      const r = mul(oku(g[id], ad), kur); if (r[0] === 0n) continue;
      toplam = cikar(toplam, r); satirlar.push({ ad, isaret: '−', tutar: r, neden: 'Fiyatın içinde ve ondan ayırt edilebiliyor.', dayanak: d });
    }
    if (toplam[0] <= 0n) return { tamam: false, eksik: [], hata: 'Düşülen giderler kıymeti aşıyor. Tutarları kontrol et.' };
    if (oranKullanildi) notlar.push('%10 navlun ve %3 sigorta kendiliğinden uygulanmaz: belgenin neden verilemediğini anlatan dilekçe, yükümlünün talebi ve vergi kaybı olmaması gerekir. Emsal navlun ya da sigorta biliniyorsa o eklenir (GY m.51/9). 71.08 pozisyonundaki altında bu oranlar yerine faturadaki teslim şekline bakılır.');
    if (metin(g.faiz)) notlar.push('Faiz ancak finansman anlaşması yazılıysa düşülür; istenirse beyan edilen fiyatın gerçek satış fiyatı olduğu ve faiz oranının o ülkede o tarihteki olağan düzeyi aşmadığı kanıtlanır (GK m.28).');
    if (metin(g.royalti)) notlar.push('Royalti eşyayla ilgiliyse ve satış koşuluysa eklenir; iki şart birlikte aranır (GY m.56/1).');
    return { tamam: true, teslim: t, para: kurVar ? 'TL' : 'fatura parası', satirlar: satirlar.map(s => ({ ...s, tutar: fixed(s.tutar, 2) })), kiymet: fixed(toplam, 2), notlar };
  } catch (e) { return { tamam: false, eksik: [], hata: e.message }; }
}

/** Kapıdan kapıya navlunu mesafeye göre böler: giriş yerine kadar olan kısım kıymete girer (GY m.51/6). */
export function navlunBol({ navlun, disKm, icKm } = {}) {
  try {
    const n = oku(navlun, 'Navlun', { positive: true }), d = oku(disKm, 'Yurt dışı mesafe', { positive: true }), i = oku(icKm, 'Yurt içi mesafe');
    const top = add(d, i), dis = [n[0] * d[0] * top[1], n[1] * d[1] * top[0]];
    const disYaz = fixed(dis, 2);
    return { tamam: true, dis: disYaz, ic: fixed(cikar([n[0], n[1]], decimal(disYaz, 'Navlun')), 2) };
  } catch (e) { return { tamam: false, hata: e.message }; }
}

// ---------- 2. Hangi yöntem? ----------
export const YONTEMLER = Object.freeze({
  1: ['Satış bedeli yöntemi', 'GK m.24', 'GY m.45'], 2: ['Aynı eşyanın satış bedeli yöntemi', 'GK m.25/2-a', 'GY m.46'], 3: ['Benzer eşyanın satış bedeli yöntemi', 'GK m.25/2-b', 'GY m.47'],
  4: ['İndirgeme yöntemi', 'GK m.25/2-c', 'GY m.48'], 5: ['Hesaplanmış kıymet yöntemi', 'GK m.25/2-d', 'GY m.49'], 6: ['Son yöntem', 'GK m.26', 'GY m.50'],
});
// Sorular sırayla sorulur; kosul() doğruysa görünür. Cevaplanmayan ilk soruda durulur, tahmin edilmez.
export const YONTEM_SORULARI = Object.freeze([
  { id: 'satis', s: 'Eşya Türkiye’ye ihraç amacıyla satılmış mı?', y: 'Hediye, numune, kiralık ya da satılmak üzere emaneten (konsinye) gönderilen eşyada satış yoktur.' },
  { id: 'kisit', s: 'Alıcının eşyayı kullanması ya da satması, kıymeti önemli ölçüde etkileyen bir kısıtlamaya bağlı mı?', y: 'Mevzuatın koyduğu kısıtlama ve satış bölgesi sınırlaması engel değildir.', kosul: c => c.satis === '1' },
  { id: 'kosulVar', s: 'Fiyat, değeri belirlenemeyen bir koşula bağlı mı?', y: 'Örnek: “Şu makineyi de alırsan bu fiyat” denmiş ve bunun parasal karşılığı bilinmiyor.', kosul: c => c.satis === '1' && c.kisit === '0' },
  { id: 'hasilat', s: 'Satıcıya sonradan dönecek ve tutarı hesaplanamayan bir hasılat payı ya da royalti var mı?', y: 'Nesnel ve ölçülebilir veriyle hesaplanabiliyorsa “Hayır” seç; fiyata eklenir.', kosul: c => c.satis === '1' && c.kisit === '0' && c.kosulVar === '0' },
  { id: 'iliski', s: 'Alıcı ile satıcı arasındaki ilişki fiyatı etkilemiş mi?', y: 'İlişki yoksa ya da fiyatı etkilemediği anlaşıldıysa “Hayır” seç. İlişki tek başına ret nedeni değildir.', kosul: c => c.satis === '1' && c.kisit === '0' && c.kosulVar === '0' && c.hasilat === '0' },
  { id: 'suphe', s: 'Belge ve açıklama istendikten sonra kıymete ilişkin makul şüphe sürüyor mu?', y: 'Şüphe yoksa ya da giderildiyse “Hayır” seç.', kosul: c => c.satis === '1' && c.kisit === '0' && c.kosulVar === '0' && c.hasilat === '0' && c.iliski === '0' },
  { id: 'ayni', s: 'Aynı ülkede üretilmiş, aynı ya da yakın tarihte Türkiye’ye satılmış, kıymeti kabul edilmiş “aynı eşya” var mı?', y: 'Ticari düzey ve miktar farkı kesin delille düzeltilebiliyorsa “Evet” seç.', kosul: c => birinciDustu(c) },
  { id: 'benzer', s: 'Aynı şartlarda “benzer eşya” var mı?', y: 'Aynı işi gören ve ticarette birbirinin yerini tutabilen, aynı ülke üretimi eşya.', kosul: c => birinciDustu(c) && c.ayni === '0' },
  { id: 'sira', s: 'Beyan sahibi 4. ve 5. yöntemin yerini değiştirmeyi yazıyla istedi ve idare uygun buldu mu?', y: 'Sırası değişebilen yalnız bu iki yöntemdir.', kosul: c => birinciDustu(c) && c.ayni === '0' && c.benzer === '0' },
  { id: 'icsatis', s: 'Eşyanın ya da aynı/benzer ithal eşyanın Türkiye’de, satıcıyla bağı olmayan alıcılara satış fiyatı biliniyor mu?', y: 'Aynı ya da yakın tarihte; yoksa ithalattan sonraki 90 gün içindeki ilk satış.', kosul: c => birinciDustu(c) && c.ayni === '0' && c.benzer === '0' && (c.sira === '0' || (c.sira === '1' && c.maliyet === '0')) },
  { id: 'maliyet', s: 'İthalatçı, üreticinin maliyet bilgilerini verip doğruluğunu üretici ülke makamının belgesiyle destekleyebiliyor mu?', y: 'Malzeme, imalat, olağan kâr ve genel giderler, giriş yerine kadar taşıma ve sigorta.', kosul: c => birinciDustu(c) && c.ayni === '0' && c.benzer === '0' && (c.sira === '1' || (c.sira === '0' && c.icsatis === '0')) },
]);
const RET = { satis: ['0', 'Ortada Türkiye’ye ihraç amaçlı bir satış yok.', 'GK m.24/1'], kisit: ['1', 'Alıcının tasarrufu, kıymeti önemli ölçüde etkileyen bir kısıtlamaya bağlı.', 'GK m.24/1-a'], kosulVar: ['1', 'Fiyat, değeri belirlenemeyen bir koşula ya da edime bağlı.', 'GK m.24/1-b'],
  hasilat: ['1', 'Eklenmesi gereken unsur nesnel ve ölçülebilir veriyle hesaplanamıyor.', 'GK m.27/2'], iliski: ['1', 'Alıcı ile satıcı arasındaki ilişki fiyatı etkilemiş.', 'GK m.24/2'], suphe: ['1', 'Makul şüphe giderilemedi.', 'GY m.44/5'] };
const birinciDustu = c => Object.entries(RET).some(([k, [v]]) => c[k] === v);

/** Görünmesi gereken soru sırası: cevaplanan sorular ve ilk cevapsız soru. */
export function yontemSec(c = {}) {
  const sorulan = [], gerekce = [];
  // 5. yöntem öne alındıysa maliyet sorusu satıştan önce gelir.
  const sira = c.sira === '1' ? [...YONTEM_SORULARI.filter(q => q.id !== 'icsatis'), YONTEM_SORULARI.find(q => q.id === 'icsatis')] : YONTEM_SORULARI;
  const bitir = no => ({ tamam: true, no, ad: YONTEMLER[no][0], dayanak: YONTEMLER[no].slice(1), sorulan, gerekce });
  for (const q of sira) {
    if (q.kosul && !q.kosul(c)) continue;
    sorulan.push(q.id); const v = c[q.id];
    if (v !== '0' && v !== '1') return { tamam: false, soru: q.id, sorulan, gerekce };
    if (RET[q.id]?.[0] === v) gerekce.push({ no: 1, neden: RET[q.id][1], dayanak: RET[q.id][2] });
    if (q.id === 'suphe' && v === '0') return bitir(1);
    if (q.id === 'ayni') { if (v === '1') return bitir(2); gerekce.push({ no: 2, neden: 'Şartları taşıyan aynı eşya bulunamadı.', dayanak: 'GY m.46' }); }
    if (q.id === 'benzer') { if (v === '1') return bitir(3); gerekce.push({ no: 3, neden: 'Şartları taşıyan benzer eşya bulunamadı.', dayanak: 'GY m.47' }); }
    if (q.id === 'icsatis') { if (v === '1') return bitir(4); gerekce.push({ no: 4, neden: 'Yurt içinde esas alınabilecek satış yok.', dayanak: 'GY m.48' }); }
    if (q.id === 'maliyet') { if (v === '1') return bitir(5); gerekce.push({ no: 5, neden: 'Üretim maliyeti belgelenemiyor.', dayanak: 'GY m.49/1' }); }
  }
  return bitir(6);
}

// ---------- 3. Küçük hesaplar ----------
/** İndirgeme: yurt içi satış fiyatından geriye doğru (GY m.48/2). Vergi oranları bileşik olduğundan vergiler tutar olarak girilir. */
export function indirge({ fiyat, kar, icGider, vergi } = {}) {
  const eksik = [[fiyat, 'Yurt içi birim satış fiyatı'], [kar, 'Olağan kâr ve genel giderler ya da komisyon'], [icGider, 'Yurt içi taşıma ve sigorta'], [vergi, 'Türkiye’de ödenen vergiler']].filter(([v]) => !metin(v)).map(x => x[1]);
  if (eksik.length) return { tamam: false, eksik };
  try {
    let r = oku(fiyat, 'Satış fiyatı', { positive: true });
    for (const [v, ad] of [[kar, 'Kâr ve genel gider'], [icGider, 'Yurt içi gider'], [vergi, 'Vergiler']]) r = cikar(r, oku(v, ad));
    return r[0] > 0n ? { tamam: true, kiymet: fixed(r, 2) } : { tamam: false, eksik: [], hata: 'İndirimler satış fiyatını aşıyor.' };
  } catch (e) { return { tamam: false, eksik: [], hata: e.message }; }
}

/** GK m.167 kapsamındaki taşıt ve eşyada amortisman (2025/6 sayılı Genelge m.1/f, 2, 5). navlun: 'yakin' %2, 'diger' %5, '' bilinen tutar ayrıca eklenir. */
export function amortisman({ kiymet, model, fatura, tescil, navlun = '' } = {}) {
  const yil = (v, ad) => { const n = Number(metin(v)); if (!/^\d{4}$/.test(metin(v)) || n < 1950 || n > 2100) throw new Error(ad + ' dört haneli yazılmalı.'); return n; };
  try {
    const k = oku(kiymet, 'Kıymet', { positive: true }), m = yil(model, 'Model yılı'), t = yil(tescil, 'Beyanname tescil yılı');
    if (m > t) return { tamam: false, hata: 'Model yılı, beyannamenin tescil yılından sonra olamaz.' };
    const f = metin(fatura) ? yil(fatura, 'Fatura yılı') : null;
    if (f && f > t) return { tamam: false, hata: 'Fatura yılı, tescil yılından sonra olamaz.' };
    const faturaDuzeni = f !== null && f - m > 1; const adimlar = []; let oran;
    if (faturaDuzeni) {
      const n = t - f; if (n > 6) return { tamam: false, hata: 'Genelge, faturadan sonra 6 yıldan fazla geçen hâli ayrıca düzenlemiyor. Üst birime sorulmalı.' };
      for (let y = f + 1; y <= t; y++) adimlar.push([y, 10]);
      oran = 100 - 10 * n;
    } else {
      const n = t - m;
      if (n > 6) { oran = 20; adimlar.push(['6 yaşından eski', 80]); }
      else { for (let y = m + 1; y <= t; y++) adimlar.push([y, y === m + 1 ? 20 : 10]); oran = n ? 100 - 20 - 10 * (n - 1) : 100; }
    }
    const kalan = yuzde(k, oran), nav = navlun === 'yakin' ? yuzde(kalan, 2) : navlun === 'diger' ? yuzde(kalan, 5) : SIFIR;
    return { tamam: true, yas: t - m, faturaDuzeni, adimlar, oran, kalan: fixed(kalan, 2), navlun: fixed(nav, 2), toplam: fixed(add(kalan, nav), 2) };
  } catch (e) { return { tamam: false, hata: e.message }; }
}

/** Noksan kıymette para cezası (GK m.234). tur: 'kiymet' üç kat, 'hesap' yarısı, 'sartli' (dahilde işleme, gümrük kontrolü altında işleme, tam muafiyetli geçici ithalat) yarısı. */
export function noksanCeza({ fark, tur = 'kiymet', kendi = false } = {}) {
  try {
    const f = oku(fark, 'Vergi farkı', { positive: true });
    let c = tur === 'kiymet' ? mul(f, [3n, 1n]) : divideBy(f, 2); if (kendi) c = divideBy(c, 10);
    return { tamam: true, vergi: fixed(f, 2), ceza: fixed(c, 2), toplam: fixed(add(f, c), 2), dayanak: tur === 'kiymet' ? 'GK m.234/1-b' : tur === 'hesap' ? 'GK m.234/1-c' : 'GK m.234/2' };
  } catch (e) { return { tamam: false, hata: e.message }; }
}

/** İhracatta kıymet: aynı veya benzer eşyanın son 12 aylık ortalamasının ±%20’si içindeyse araştırmaya gidilmez (2018/23 sayılı Genelge). */
export function ihracatAraligi({ beyan, ortalama } = {}) {
  try {
    const b = oku(beyan, 'Beyan edilen birim kıymet', { positive: true }), o = oku(ortalama, 'Ortalama', { positive: true });
    const alt = yuzde(o, 80), ust = yuzde(o, 120), kucuk = (x, y) => x[0] * y[1] < y[0] * x[1];
    return { tamam: true, alt: fixed(alt, 2), ust: fixed(ust, 2), icinde: !kucuk(b, alt) && !kucuk(ust, b), yon: kucuk(b, alt) ? 'altında' : kucuk(ust, b) ? 'üstünde' : 'içinde' };
  } catch (e) { return { tamam: false, hata: e.message }; }
}

/** Emsale göre düşüklük: aynı veya benzer eşyanın kıymeti beyandan en az %10 yüksek mi? (2012/29 sayılı Genelge C-2.1) */
export function emsalFarki({ beyan, emsal } = {}) {
  try {
    const b = oku(beyan, 'Beyan edilen birim kıymet', { positive: true }), e = oku(emsal, 'Emsal birim kıymet', { positive: true });
    const fark = cikar(e, b); if (fark[0] <= 0n) return { tamam: true, yuzde: '0.00', esik: false };
    const y = [fark[0] * b[1] * 100n, fark[1] * b[0]];
    return { tamam: true, yuzde: fixed(y, 2), esik: y[0] >= 10n * y[1] };
  } catch (e) { return { tamam: false, hata: e.message }; }
}

/** Tescilden sonra öğrenilen kıymet unsurunun son beyan ve ödeme günü: muhasebe kaydını izleyen ayın 26’sı (GY m.53/5). */
export function tamamlayiciGun(tarih) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(metin(tarih)); if (!m || +m[2] < 1 || +m[2] > 12) return null;
  const y = +m[2] === 12 ? +m[1] + 1 : +m[1], a = +m[2] === 12 ? 1 : +m[2] + 1;
  return `${y}-${String(a).padStart(2, '0')}-26`;
}

// ---------- 4. Atıflar ----------
// “GK m.27/1-e”, “GY m.51/9”, “Tebliğ m.7”, “KDV Kanunu m.21”, “5607 m.3/2”; belgesi yazılmayan “m.28/a” aynı metinde önce anılan belgeye bağlanır.
const NO = '\\d{1,3}(?:\\/\\d{1,2}(?:-[a-zçğıöşü])?|\\/[a-zçğıöşü])?(?![\\d/\\p{L}])';
const BELGE = [['GK', 'GK m\\.\\s?'], ['GY', 'GY m\\.\\s?'], ['KIYMET', 'Tebliğ m\\.\\s?'], ['KDV', 'KDV Kanunu m\\.\\s?'], ['5607', '5607 m\\.\\s?'], [null, '(?<![\\p{L}\\d])m\\.\\s?']];
const DESEN = new RegExp('(?:' + BELGE.map(([, k]) => '(' + k + ')').join('|') + ')(' + NO + ')((?:(?:, |[–-]| ve )(?:m\\.\\s?)?' + NO + ')*)|(\\d{4}\\/\\d{1,3})(?= sayılı Genelge)', 'gu');

/** Metni parçalar: { metin }, { metin, ref } (maddeyi açar) ya da { metin, genelge } (Mevzuat sayfasında açılır). */
export function atifParcala(yazi) {
  yazi = String(yazi ?? ''); const out = []; let son = 0, belge = null; const n = BELGE.length;
  const duz = t => { if (t) out.push({ metin: t }); };
  for (const m of yazi.matchAll(DESEN)) {
    if (m[n + 3]) { if (!GENELGELER.some(g => g.no === m[n + 3])) continue; duz(yazi.slice(son, m.index)); out.push({ metin: m[0], genelge: 'gnl-' + m[n + 3].replace('/', '-') }); son = m.index + m[0].length; continue; }
    const i = BELGE.findIndex((_, j) => m[1 + j] !== undefined), b = BELGE[i][0] ?? belge; if (!b) continue;
    belge = b; duz(yazi.slice(son, m.index)); out.push({ metin: m[1 + i] + m[n + 1], ref: b + ':m.' + m[n + 1] });
    for (const e of (m[n + 2] ?? '').matchAll(new RegExp('(, |[–-]| ve )((?:m\\.\\s?)?)(' + NO + ')', 'gu'))) { duz(e[1]); out.push({ metin: e[2] + e[3], ref: b + ':m.' + e[3] }); }
    son = m.index + m[0].length;
  }
  duz(yazi.slice(son)); return out;
}

export const katla = s => String(s ?? '').toLocaleLowerCase('tr-TR').replace(/[’'`]/g, '').replace(/\s+/g, ' ').trim();
