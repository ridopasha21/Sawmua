// (I), (II) ve (IV) sayılı listelerde tek oranla bulunmayan ÖTV: akaryakıt, taşıt, cep telefonu.
// sorular() o anda gereken alanları, hesapla() tutarı verir. Listede karşılığı kesin olmayan durumda tutar yerine sebep döner.
import { AKARYAKIT, AKARYAKIT_DOGRULANMADI, AKARYAKIT_HARIC, OTV_KAYNAK, TASIT_ASGARI, TASIT_DILIM, TELEFON } from '../data/otv-ozel-listeler.js';
import { decimal, divideBy, max, mul } from './decimal.js';

const rakam = s => String(s ?? '').replace(/\D/g, '');
export const trSayi = v => { const [a, b] = String(v).split('.'); return a.replace(/\B(?=(\d{3})+$)/g, '.') + (b ? ',' + b : ''); };
const kucukEsit = (a, b) => a[0] * b[1] <= b[0] * a[1];
const sayi = v => decimal(v, 'Sınır');
const poz = (v, ad, integer = false) => decimal(v, ad, { positive: true, integer });

const MATRAH = { key: 'matrah', ad: 'Bir taşıtın ÖTV matrahı (TL)', ornek: 'Örn. 900000' };
const CC = { key: 'cc', ad: 'Motor silindir hacmi (cm³)', ornek: 'Örn. 1598' };
const KW = { key: 'kw', ad: 'Elektrik motor gücü (kW)', ornek: 'Örn. 150' };
const secim = (key, ad, secenekler) => ({ key, ad, secenekler });

export function dilimBul(dilimler, matrah) {
  return dilimler.find(([ust]) => ust === null || kucukEsit(matrah, sayi(ust)));
}

// ---- Akaryakıt ----
function akaryakitSatirlari(d) {
  if (AKARYAKIT_HARIC.includes(d) || AKARYAKIT_DOGRULANMADI.includes(d)) return [];
  let boy = 0, uyan = [];
  for (const r of AKARYAKIT) for (const k of r.kodlar) if (d.startsWith(k)) {
    if (k.length > boy) { boy = k.length; uyan = [r]; } else if (k.length === boy) uyan.push(r);
  }
  return uyan;
}
const akaryakitMetni = r => r.tutar === '0' ? '0 TL (vergi tutarı sıfır belirlenmiş)' : trSayi(r.tutar) + ' TL/' + r.birim;

// ---- Taşıt ----
// Tarife kodunun kendisi motor türünü ve silindir hacmi aralığını söylüyorsa yeniden sorulmaz ya da girilen değer denetlenir.
const AMBULANS = /^8703(2[1-4]|3[1-3])\d{2}9011$/;
const KARAVAN = ['870322109012', '870322909012', '870323110000', '870332110000', '870333110000'];
const CC_ARALIK = { 870321: [0, 1000], 870322: [1000, 1500], 870323: [1500, 3000], 870324: [3000, null], 870331: [0, 1500], 870332: [1500, 2500], 870333: [2500, null],
  8703231911: [1500, 1600], 8703231912: [1600, 2000], 8703231913: [2000, 3000], 8703239011: [1500, 1600], 8703239012: [1600, 2000], 8703239013: [2000, 3000],
  8703321911: [1500, 1600], 8703321912: [1600, 2000], 8703321913: [2000, 2500], 8703329011: [1500, 1600], 8703329012: [1600, 2000], 8703329013: [2000, 2500] };
function ccAraligi(d) {
  // …9011 / …9019 ile biten “Diğerleri” satırları (ambulans dışı) silindir dilimi değildir; alt pozisyonun aralığı geçerlidir.
  // 2027'de bölünen binek satırlarında dilim ilk 10 hanede kalır (…1111 hafif hibrit, …1119 diğerleri).
  const uzun = d.endsWith('00') || /^87032319/.test(d) ? CC_ARALIK[d.slice(0, 10)] : null;
  return uzun ?? CC_ARALIK[d.slice(0, 6)] ?? null;
}
// 2027 cetvelindeki hafif hibrit (MHEV) binek kodları: elektrik motoru var, gücü listede satırı değiştirebilir.
const MHEV = /^8703(21101011|22101011|23191111|23191211|23191311|24101011)$/;
function motorTuru(d) {
  if (MHEV.test(d)) return 'hibrit';
  if (/^8703(2[1-4]|3[1-3])/.test(d)) return 'icten';
  if (/^8703[45]0/.test(d)) return 'hibrit';
  if (/^8703[67]0/.test(d)) return 'sarjli';
  if (/^(870380|870460)/.test(d)) return 'elektrik';
  if (/^8704[2-5]/.test(d)) return 'icten';
  return null;
}
const MOTOR_SORU = secim('motor', 'Motor', [['icten', 'Benzinli, dizel veya gazlı (elektrik motoru yok)'], ['hibrit', 'Hibrit, dışarıdan şarj edilmeyen'], ['sarjli', 'Hibrit, dışarıdan şarj edilebilen'], ['elektrik', 'Sadece elektrik motorlu']]);
const SINIF_SORU = secim('sinif', 'Araç sınıfı (tip onayı veya uygunluk belgesinde yazar)', [['diger', 'M, N veya diğer sınıf'], ['L', 'L sınıfı, elektrik motor gücü 4 kW ve üzeri'], ['yok', 'L sınıfı içten yanmalı, L sınıfı 4 kW altı elektrikli ya da T sınıfı']]);
const CC_VAR = m => m && m !== 'elektrik';

function sorular8703(d, c) {
  if (d.startsWith('870310')) return [SINIF_SORU, MATRAH];
  if (KARAVAN.includes(d)) return [SINIF_SORU, MATRAH];
  const s = [secim('tur', 'Taşıtın türü', [['binek', 'Binek otomobili, steyşın, arazi taşıtı veya diğer'], ['yuk', 'Yük taşımada kullanılan: azami ağırlığı 3,5 tonu aşmayan, yolcu kapasitesi istiap haddinin %50’sinin altında (binek, steyşın, arazi taşıtı ve dört çeker değil)'],
    ['dokuz', 'Sürücü dahil 9 kişilik'], ['atv', 'ATV veya UTV'], ['karavan', 'Motorlu karavan'], ['haric', 'Ambulans, cenaze, mahkûm taşıma, itfaiye öncü aracı gibi özel amaçlı']])];
  if (!c.tur || c.tur === 'haric') return s;
  if (c.tur === 'atv' || c.tur === 'karavan') return [...s, SINIF_SORU, MATRAH];
  const m = motorTuru(d) ?? c.motor;
  if (!motorTuru(d)) s.push(MOTOR_SORU);
  if (!m) return s;
  if (CC_VAR(m)) s.push(CC);
  if (c.tur === 'yuk' && CC_VAR(m)) s.push(secim('istiap', 'İstiap haddi', [['850', '850 kg’ı geçmeyen'], ['ust', '850 kg’ı geçen']]));
  if (m === 'elektrik' && c.tur === 'binek' || m === 'hibrit' || m === 'sarjli') s.push(KW);
  if (m === 'sarjli') s.push(secim('menzil', 'CO₂ emisyonu 25 gramın altında ve elektrikli menzili 70 km ve üzerinde mi?', [['evet', 'Evet, ikisi de sağlanıyor'], ['hayir', 'Hayır']]));
  return [...s, SINIF_SORU, MATRAH];
}
function oran8703(d, c, matrah) {
  if (d.startsWith('870310')) return { oran: '6.7', satir: '8703.10' };
  if (KARAVAN.includes(d) || c.tur === 'karavan') return { oran: '45', satir: 'Motorlu karavanlar' };
  if (c.tur === 'atv') return { oran: '25', satir: 'ATV ve UTV' };
  const m = motorTuru(d) ?? c.motor;
  if (m === 'elektrik') {
    if (c.tur !== 'binek') return { oran: '10', satir: 'Sadece elektrik motorlu' };
    const kucuk = kucukEsit(poz(c.kw, KW.ad), sayi('160'));
    const [ust, oran] = dilimBul(kucuk ? TASIT_DILIM.elektrik160 : TASIT_DILIM.elektrikUst, matrah);
    return { oran, ust, satir: 'Sadece elektrik motorlu, ' + (kucuk ? '160 kW’ı geçmeyen' : '160 kW’ı geçen') };
  }
  const cc = poz(c.cc, CC.ad), en = v => kucukEsit(cc, sayi(v)), aralik = ccAraligi(d);
  if (aralik && (aralik[0] && en(aralik[0]) || aralik[1] && !en(aralik[1])))
    throw new Error('Bu GTİP’in silindir hacmi aralığı ' + (aralik[1] ? (aralik[0] ? trSayi(aralik[0]) + ' cm³’ü geçen, ' : '') + trSayi(aralik[1]) + ' cm³’ü geçmeyen' : trSayi(aralik[0]) + ' cm³’ü geçen') + ' taşıtlardır. Silindir hacmini ya da GTİP’i kontrol et.');
  if (c.tur === 'yuk') {
    const sinir = c.istiap === '850' ? '2000' : '2800';
    if (!kucukEsit(sayi(sinir), cc)) return { oran: '15', satir: 'Yük taşımada kullanılan, ' + trSayi(sinir) + ' cm³’ün altında' };
  }
  if (c.tur === 'dokuz' && en('3200')) return { oran: '15', satir: '9 kişilik, 3.200 cm³’ü geçmeyen' };
  const kw = m === 'hibrit' || m === 'sarjli' ? poz(c.kw, KW.ad) : null, gecen = v => kw && !kucukEsit(kw, sayi(v));
  const sec = (ad, dilim) => { const [ust, oran] = dilimBul(dilim, matrah); return { oran, ust, satir: ad }; };
  if (m === 'sarjli' && c.menzil === 'evet') {
    if (en('1600')) return sec('Şarj edilebilir hibrit (CO₂ 25 g altı, menzil 70 km ve üzeri), 1.600 cm³’ü geçmeyen', TASIT_DILIM.sarjli1600);
    if (en('1800') && kucukEsit(matrah, sayi('1350000'))) {
      if (gecen('50')) throw new Error('Doğrulanmadı: bu taşıt listede hem %85’lik şarj edilebilir hibrit satırına hem de 50 kW’ı geçen hibrit satırına uyuyor. Hangisinin uygulanacağını vergi dairesine sor.');
      return { oran: '85', satir: 'Şarj edilebilir hibrit (CO₂ 25 g altı, menzil 70 km ve üzeri), 1.600–1.800 cm³, matrahı 1.350.000 TL’yi aşmayan' };
    }
  }
  if (en('1400')) return sec('1.400 cm³’ü geçmeyen', TASIT_DILIM.cc1400);
  if (en('1600')) return sec('1.400–1.600 cm³', TASIT_DILIM.cc1600);
  if (en('2000')) return gecen('50') && en('1800') ? sec('1.600–1.800 cm³, elektrik motoru 50 kW’ı geçen hibrit', TASIT_DILIM.hibrit1800) : sec('1.600–2.000 cm³', TASIT_DILIM.ust);
  if (gecen('100') && en('2500')) return sec('2.000–2.500 cm³, elektrik motoru 100 kW’ı geçen hibrit', TASIT_DILIM.ust);
  return { oran: '220', satir: '2.000 cm³’ü geçen' };
}

// 87.04 ve 87.05'te yalnız kayıt ve tescile tabi olanlar listededir; tescil durumu bilinmeden sonuç verilmez.
const TESCIL_SORU = secim('tescil', 'Taşıt Türkiye’de kayıt ve tescile tabi mi?', [['evet', 'Evet'], ['hayir', 'Hayır'], ['bilinmiyor', 'Bilmiyorum']]);
const tescilGerek = d => /^870[45]/.test(d);

// Brüt ağırlığı 5 tonu geçen kodlar 4.700 ve 3.500 kg sınırlı satırlara giremez.
const AGIR_8704 = /^8704(2[23]|32|4[23]|52)/;
function sorular8704(d, c) {
  const s = [secim('tur', 'Taşıtın türü', [['camliKapali', 'Azami yüklü kütlesi 4.700 kg’ı geçmeyen, sürücü sırasından başka oturma yeri ya da yan penceresi olan: kapalı kasalı'],
    ['camliAcik', 'Aynı özellikte ama kapalı kasalı olmayan (ör. çift kabinli kamyonet)'], ['kasa620', 'Kapalı kasalı, istiap haddi 620 kg’ın altında'], ['atv', 'ATV veya UTV'],
    ['arazi', 'Azami yüklü kütlesi 3.500 kg’ı geçmeyen arazi taşıtı (üstteki satırlara girmeyen)'], ['diger', 'Diğer (kamyon, kamyonet vb.)']].filter(([k]) => !AGIR_8704.test(d) || !/^(camli|arazi)/.test(k)))];
  if (!c.tur) return s;
  if (c.tur.startsWith('camli')) {
    const m = motorTuru(d) ?? c.motor;
    if (!motorTuru(d)) s.push(MOTOR_SORU);
    if (!m) return s;
    s.push(m === 'elektrik' ? KW : CC);
  }
  return [...s, MATRAH];
}
function oran8704(d, c) {
  if (c.tur === 'kasa620') return { oran: '10', satir: 'Kapalı kasalı, istiap haddi 620 kg’ın altında' };
  if (c.tur === 'atv') return { oran: '25', satir: 'ATV ve UTV' };
  if (c.tur === 'arazi') return { oran: '50', satir: 'Azami yüklü kütlesi 3.500 kg’ı geçmeyen arazi taşıtı' };
  if (c.tur === 'diger') return { oran: '4', satir: 'Diğerleri' };
  if ((motorTuru(d) ?? c.motor) === 'elektrik') {
    if (c.tur === 'camliAcik') throw new Error('Doğrulanmadı: kapalı kasalı olmayan taşıtta satır silindir hacmine göre ayrılıyor; elektrikli taşıtın hangi satıra girdiği listede açık değil.');
    const kw = poz(c.kw, KW.ad);
    return kucukEsit(kw, sayi('85')) ? { oran: '10', satir: '85 kW’ı geçmeyen elektrikli' } : kucukEsit(kw, sayi('120')) ? { oran: '52', satir: '85–120 kW elektrikli' } : { oran: '75', satir: '120 kW’ı geçen elektrikli' };
  }
  const cc = poz(c.cc, CC.ad);
  if (c.tur === 'camliAcik' && kucukEsit(cc, sayi('3200'))) throw new Error('Kapalı kasalı olmayan ve 3.200 cm³’ü geçmeyen taşıt bu satıra girmez. Türü “arazi taşıtı” ya da “diğer” olarak seç.');
  return kucukEsit(cc, sayi('3000')) ? { oran: '10', satir: '3.000 cm³’ü geçmeyen' } : kucukEsit(cc, sayi('4000')) ? { oran: '52', satir: '3.000–4.000 cm³' } : { oran: '75', satir: '4.000 cm³’ü geçen' };
}

// Tek sorulu taşıt kodları: [önek, soru, {cevap: [oran | null, satır]}]
const tek = (ad, ...s) => ({ soru: secim('tur', ad, s.map(([k, a]) => [k, a])), sonuc: Object.fromEntries(s.map(([k, a, oran]) => [k, { oran, satir: a }])) });
const TASIT_TEK = [
  ['87012', { sabit: { oran: '4', satir: 'Yarı römorkler için çekiciler' } }],
  ['8701', tek('Taşıtın türü', ['atv', 'ATV veya UTV', '25'], ['haric', 'Traktör veya diğer', null])],
  ['8702', tek('Taşıtın türü', ['otobus', 'Otobüs', '1'], ['midibus', 'Midibüs', '4'], ['minibus', 'Minibüs', '9'])],
  ['870530', { haric: 'İtfaiye taşıtları (II) sayılı listenin dışında; ÖTV uygulanmaz.' }],
  ['8705', { sabit: { oran: '4', satir: 'Özel amaçlı motorlu taşıtlar' } }],
  ['8709', { sabit: { oran: '4', satir: '87.09' } }],
  ['871160100000', { sabit: { oran: '3', satir: '250 watt’ı geçmeyen yardımcı elektrik motorlu, pedal yardımlı taşıt' } }],
  ['871160900011', { sabit: { oran: '37', satir: 'Elektrikli, motor gücü 20 kW’ı geçen' } }], ['871160900012', { sabit: { oran: '3', satir: 'Elektrikli, motor gücü 20 kW’ı geçmeyen' } }],
  ['871190', tek('Eşyanın türü', ['250', 'Motosiklet, silindir hacmi 250 cm³’ü geçmeyen', '8'], ['ust', 'Motosiklet, silindir hacmi 250 cm³’ü geçen', '37'], ['haric', 'Sepet (yan araba)', null])],
  ['87111', { sabit: { oran: '8', satir: 'Motor silindir hacmi 250 cm³’ü geçmeyen' } }], ['87112', { sabit: { oran: '8', satir: 'Motor silindir hacmi 250 cm³’ü geçmeyen' } }],
  ...['87113', '87114', '87115'].map(k => [k, { sabit: { oran: '37', satir: 'Motor silindir hacmi 250 cm³’ü geçen' } }]),
  ['880260', { haric: '88.02’de yalnız helikopter ve uçaklar ÖTV’ye tabi; uzay araçlarında ÖTV uygulanmaz.' }],
  ['8802', tek('Taşıtın türü', ['sivil', 'Helikopter veya uçak', '0.5'], ['haric', 'Askerî, zirai ya da yangınla mücadelede kullanılan özel yapıda, veya helikopter ve uçak dışında', null])],
  ['890110100011', { sabit: { oran: '8', satir: '18 gros tonilatoyu geçmeyen gezinti gemileri' } }], ['890110900011', { sabit: { oran: '8', satir: 'Yolcu ve gezinti gemileri (denizde seyretmeye mahsus olmayan)' } }],
  ['8903', tek('Teknenin türü', ['yat', 'Yat, kotra, tekne veya gezinti gemisi', '8'], ['haric', 'Şişirilebilir, birim ağırlığı 100 kg’ı geçmeyen, kürekli kayık veya kano', null])],
];
// Tarifedeki adı listedeki istisnanın kendisi olan kodlar: tür sorulmaz, ÖTV uygulanmaz.
const KOD_HARIC = [
  [/^8701(10|30)|^87019\d1/, 'Traktörler (II) sayılı listenin dışında (87.01’de çekiciler dışında yalnız ATV ve UTV var); ÖTV uygulanmaz.'],
  [/^8802[23]0001000/, 'Zirai mücadelede kullanılan özel yapıdaki uçaklar (II) sayılı listenin dışında; ÖTV uygulanmaz.'],
  [/^89031/, 'Şişirilebilir tekneler (II) sayılı listenin dışında; ÖTV uygulanmaz.'],
  [/^890399(10|99)0011/, 'Kürekli kayık ve kanolar (II) sayılı listenin dışında; ÖTV uygulanmaz.'],
  [/^890393100000|^890399100019/, 'Birim ağırlığı 100 kg’ı geçmeyen tekneler (II) sayılı listenin dışında; ÖTV uygulanmaz.'],
];
// 8702 kodlarının çoğunda tür kodun kendisinde yazar (…11 otobüs, …12 midibüs, …13 minibüs).
const tur8702 = d => /^8702[19]0/.test(d) ? { 11: 'otobus', 12: 'midibus', 13: 'minibus' }[d.slice(8, 10)] : undefined;
const HARIC_METNI = 'Bu eşya (II) sayılı listenin dışında; ÖTV uygulanmaz.';

// ---- Ortak giriş ----
/** Kodun hesap tanımı; yoksa null, resmî karşılığı kesin değilse { yok: sebep }. */
export function ozelListeBul(gtip, tarih) {
  const d = rakam(gtip);
  if (d.length !== 12) return null;
  const tur = /^(27|29|34|38)/.test(d) ? 'akaryakit' : /^(87|88|89)/.test(d) ? 'tasit' : ['851713000011', '851713000019', '851714000019'].includes(d) ? 'telefon' : null;
  if (!tur) return null;
  const k = OTV_KAYNAK[tur];
  if (tarih < k.baslangic || tarih > k.bitis) return { yok: 'Bu tarih için doğrulanmış tutar sitede yok.' };
  const yil = tarih.slice(0, 4), ortak = { tur, kod: d, ...k };
  if (tur === 'tasit') ortak.asgari = TASIT_ASGARI[yil];
  if (tur === 'akaryakit') {
    if (AKARYAKIT_DOGRULANMADI.includes(d)) return { yok: 'Doğrulanmadı: bu yeni kod (I) sayılı listede yazmıyor; hangi satıra girdiğini söyleyen resmî kaynak bulunamadı.' };
    const satirlar = akaryakitSatirlari(d);
    return satirlar.length ? { ...ortak, satirlar } : { yok: '(I) sayılı listede bu kod için satır yok.' };
  }
  if (tur === 'telefon') return { ...ortak, asgari: TELEFON.asgari[yil] };
  if (d === '870380100021') return { yok: 'Doğrulanmadı: menzil artırıcı motorlu taşıtın “sadece elektrik motorlu” satırına girip girmediği listede açık değil.' };
  if (AMBULANS.test(d)) return { yok: 'Ambulanslar (II) sayılı listenin dışında; ÖTV uygulanmaz.' };
  const haric = KOD_HARIC.find(([k]) => k.test(d))?.[1];
  if (haric) return { yok: haric };
  if (d.startsWith('870990')) return { ...ortak, tekil: { sabit: { oran: '4', satir: '87.09 aksam ve parçalar' } } };
  if (/^870[34]/.test(d)) return ortak;
  const t = TASIT_TEK.find(([on]) => d.startsWith(on))?.[1];
  return !t ? null : t.haric ? { yok: t.haric } : { ...ortak, tekil: t };
}

export function sorular(h, c = {}) {
  if (h.tur === 'akaryakit') {
    const s = h.satirlar.length > 1 ? [secim('satir', 'Eşyanın türü', h.satirlar.map((r, i) => [String(i), r.ad]))] : [];
    const r = h.satirlar[h.satirlar.length > 1 ? c.satir : 0];
    if (r && r.tutar !== '0') s.push({ key: 'miktar', ad: 'Toplam miktar (' + r.birim + ')', ornek: 'Örn. 1000' });
    return s;
  }
  if (h.tur === 'telefon') {
    const s = h.kod === '851714000019' ? [secim('cihaz', 'Cihazın türü', [['cep', 'Cep telefonu (portatif, hücresel)'], ['mobil', '100 miliwattan küçük mobil telsiz telefon'], ['haric', 'Diğer kablosuz telefon']])] : [];
    if (s.length && (!c.cihaz || c.cihaz === 'haric')) return s;
    return [...s, { key: 'matrah', ad: 'Bir cihazın ÖTV matrahı (TL)', ornek: 'Örn. 8000' }, { key: 'adet', ad: 'Adet', ornek: 'Örn. 1' }];
  }
  if (h.kod.startsWith('8703')) return sorular8703(h.kod, c);
  if (tescilGerek(h.kod)) return c.tescil !== 'evet' ? [TESCIL_SORU] : [TESCIL_SORU, ...(h.kod.startsWith('8704') ? sorular8704(h.kod, c) : [MATRAH])];
  if (h.tekil.sabit || tur8702(h.kod)) return [MATRAH];
  return c.tur === 'haric' || !c.tur ? [h.tekil.soru] : [h.tekil.soru, MATRAH];
}

/** { satir, oran?, kalemler: [[ad, tutar]], toplam } ya da { uygulanmaz: metin }. Eksik cevapta hata verir. */
export function ozelListeHesapla(h, c = {}) {
  for (const s of sorular(h, c)) if (s.secenekler && !s.secenekler.some(([k]) => k === c[s.key])) throw new Error(s.ad.replace(/\?$/, '') + ': seçim yap.');
  if (h.tur === 'akaryakit') {
    const r = h.satirlar[h.satirlar.length > 1 ? Number(c.satir) : 0];
    if (r.tutar === '0') return { satir: akaryakitMetni(r), kalemler: [], toplam: decimal('0') };
    return { satir: akaryakitMetni(r), kalemler: [], toplam: mul(poz(c.miktar, 'Toplam miktar'), decimal(r.tutar)) };
  }
  if (h.tur === 'telefon') {
    if (c.cihaz === 'haric') return { uygulanmaz: '(IV) sayılı listede 8517.12’den yalnız cep telefonları, mobil araç telefonları ve 100 miliwattan küçük mobil telsiz telefonlar var; bu cihazda ÖTV uygulanmaz.' };
    const matrah = poz(c.matrah, 'ÖTV matrahı'), adet = poz(c.adet, 'Adet', true);
    if (c.cihaz === 'mobil') return { satir: '%' + TELEFON.digerOran, kalemler: [], toplam: mul(divideBy(mul(matrah, decimal(TELEFON.digerOran)), 100), adet) };
    const [ust, oran] = dilimBul(TELEFON.dilim, matrah), nispi = divideBy(mul(matrah, decimal(oran)), 100), asgari = decimal(h.asgari);
    return { satir: '%' + oran + (ust ? ' · matrahı ' + trSayi(ust) + ' TL’yi aşmayan' : ' · matrahı ' + trSayi(TELEFON.dilim.at(-2)[0]) + ' TL’yi aşan'), oran,
      kalemler: [['Bir cihaz, orana göre', nispi], ['Bir cihaz için en az', asgari]], toplam: mul(max(nispi, asgari), adet) };
  }
  if (c.tescil === 'bilinmiyor') throw new Error('Tescil durumu bilinmeden sonuç verilmez: listede yalnız kayıt ve tescile tabi taşıtlar var.');
  if (c.tescil === 'hayir') return { uygulanmaz: 'Kayıt ve tescile tabi olmayan taşıt (II) sayılı listenin bu satırına girmez; bu satırdan ÖTV hesaplanmaz.' };
  if (c.tur === 'haric') return { uygulanmaz: HARIC_METNI };
  const matrah = poz(c.matrah, 'ÖTV matrahı'), d = h.kod;
  const o = d.startsWith('8703') ? oran8703(d, c, matrah) : d.startsWith('8704') ? oran8704(d, c) : h.tekil.sabit ?? h.tekil.sonuc[tur8702(d) ?? c.tur];
  const nispi = divideBy(mul(matrah, decimal(o.oran)), 100);
  const asgari = d.startsWith('8703') && h.asgari[c.sinif] ? decimal(h.asgari[c.sinif]) : null;
  return { satir: '%' + trSayi(o.oran) + ' · ' + o.satir + (o.ust ? ', matrahı ' + trSayi(o.ust) + ' TL’yi aşmayan' : ''), oran: o.oran,
    kalemler: asgari ? [['Orana göre', nispi], ['En az (asgari maktu)', asgari]] : [], toplam: asgari ? max(nispi, asgari) : nispi };
}

/** Panelin başındaki tarife satırı. */
export function tarifeMetni(h) {
  if (h.tur === 'akaryakit') return h.satirlar.map(r => (r.ad ? r.ad + ': ' : '') + akaryakitMetni(r)).join(' · ');
  if (h.tur === 'telefon') return 'Matrahı 4.500 TL’ye kadar %25, 9.000 TL’ye kadar %40, üzeri %50; cihaz başına en az ' + h.asgari + ' TL';
  return h.tekil?.sabit ? '%' + trSayi(h.tekil.sabit.oran) + ' · ' + h.tekil.sabit.satir : 'Oran taşıtın özelliklerine göre bulunur.';
}
/** Verginin ne zaman ve kimden alındığı (Kanun m.1, 3, 14 ve 16). */
export function neZaman(h) {
  if (h.tur === 'akaryakit') return 'Bu ÖTV gümrükte ödenmez. İthalatta teminat alınır (Kanun m.16/4); vergi, ithalatçı malı teslim edince doğar ve ithalatçı vergi dairesine beyan eder (m.1, m.14).';
  if (h.tur === 'telefon') return 'Bu ÖTV ithalatta gümrükte, ithalat vergileriyle birlikte ödenir (Kanun m.14/3).';
  return 'Kayıt ve tescile tabi taşıtta ÖTV gümrükte ödenmez: ilk iktisapta doğar, tescilden önce vergi dairesine beyan edilip aynı gün ödenir (Kanun m.14/2). Satmak için ithal edende vergi araç satılınca, kendi kullanımı için ithal edende ithalatçının kendisinden alınır. ' +
    (tescilGerek(h.kod) ? '87.04 ve 87.05’te yalnız kayıt ve tescile tabi olanlar listededir.' : 'Tescile tabi olmayan taşıtta gümrükte ödenir (m.14/3).');
}
/** Kodun listedeki eski karşılığı (varsa). Bağ eşya tanımına dayanır; resmî metinden çıkıyorsa (`bag`) dayanağı yazılır. */
export function eskiKod(h) {
  const not = ' Kod eşleşmesi: Doğrulanmadı. Eşya tanımı karşılaştırılarak bulundu; resmî bir eşleştirme açıklaması yok.';
  if (h.kod === '851713000011') return 'Listede eski kod ' + TELEFON.liste + ' yazıyor. ' + TELEFON.saatBag;
  if (h.tur === 'telefon') return 'Listede eski kodlar yazıyor: cep telefonu ' + TELEFON.liste +
    (h.kod === '851714000019' ? ', 100 miliwattan küçük mobil telsiz telefon ' + TELEFON.digerListe : '') + '.' + not;
  if (h.kod.startsWith('87012')) return 'Listede eski kod 8701.20 (yarı römorkler için çekiciler) yazıyor.' + not;
  const l = [...new Set((h.satirlar ?? []).map(r => r.liste).filter(Boolean))];
  return l.length ? 'Listede eski kod ' + l.join(' ve ') + ' yazıyor.' + (h.satirlar.every(r => r.bag) ? ' ' + h.satirlar[0].bag : not) : '';
}
/** Sonuç satırının adı: kod bağı resmen doğrulanmamışsa tutar kesin hesap gibi adlandırılmaz. */
export const sonucAdi = h => eskiKod(h).includes('Doğrulanmadı') ? 'Ön hesap ÖTV (kod eşleşmesi doğrulanmadı)' : 'Hesaplanan ÖTV';
