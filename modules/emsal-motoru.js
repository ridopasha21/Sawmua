// Emsal motoru: eşya metnini ve pozisyonları sitedeki resmî metinlerle karşılaştırır (Tarife Karşılaştırma için).
// Kaynaklar: cetvel tanımları, geçerli Türk BTB'leri, bölüm ve fasıl notlarındaki pozisyon atıfları, hazır eşya listesi (öneri),
// ABD CROSS seçkisi (karşılaştırma). AB EBTI arşivindeki karar sayısı yalnız bilgi olarak verilir: ölçümde sıralamayı iyileştirmedi. Kelimeler bütün olarak karşılaştırılır: “drone”, “rhododendron”un
// parçası diye eşleşmez. Hiçbir kaynak desteklemiyorsa aday üretilmez. Sonuç sınıflandırma kararı değildir.
import { ESANLAM } from './gtip-ad-arama.js';
import { validDate } from '../hesaplama.js';

const rakam = g => String(g ?? '').replace(/\D/g, '');
const ASCII = { ç: 'c', ş: 's', ğ: 'g', ı: 'i', ö: 'o', ü: 'u', â: 'a', î: 'i', û: 'u' };
// Cetvel metninde küçük “l” yerine yazılmış büyük “I” (ör. “kuIIanıIan”) yalnız karşılaştırmada düzeltilir; veri değişmez.
export const sade = s => String(s ?? '').normalize('NFC').replace(/(?<=[a-zçğıöşü]I*)I/g, 'l').toLocaleLowerCase('tr-TR').replace(/[çşğıöüâîû]/g, c => ASCII[c]).normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/makine/g, 'makina').replace(/\btiras/g, 'tras');

// Sınıflandırmayı ayırt etmeyen kelimeler (kök hâliyle değil, sade yazımla)
const DOLGU = new Set(('icin diger digerleri yalniz su olmasin haric dahil turde ve veya ile olan olanlar olsun bir bu de da gibi mahsus turden tipi tip model modeli marka markali adet cm mm kg gr ' +
  'olarak cok daha en her ait urun urunu urunler urunun urunde esya esyasi esyanin cihaz cihazi alet aleti kullanilan kullanilmak kullanilir kullanilmaktadir uzere kendi ozellikli ozelligi ozellikleri ozellikte ' +
  'olup olarak oldugu olmak olmasi olmayan bulunan bulunmaktadir bulunur sahip sahiptir uygun ayrica arasinda gore kadar sonra once ise ya ki ne hem mm2 yaklasik toplam baska herhangi benzeri benzerleri ' +
  'soz konusu ticari tanimi tanimlanan belirtilen yer alan almaktadir edilen edilmis eden etmek saglayan saglar saglamak yapilan yapilmis yapan sekilde sekilli halinde seklinde the and for with of in').split(' '));
const EK = ['larinin', 'lerinin', 'larini', 'lerini', 'larina', 'lerine', 'larin', 'lerin', 'lari', 'leri', 'lar', 'ler', 'nin', 'nun', 'dan', 'den', 'tan', 'ten', 'dir', 'dur', 'tir', 'tur', 'si', 'su', 'in', 'un', 'li', 'lu', 'i', 'u', 'a', 'e'];
// Ek atıldıktan sonra kalması gereken en az harf: “monte” “mont” olmasın, “matı” “mat” olsun.
const enAz = e => e === 'a' || e === 'e' ? 5 : e === 'i' || e === 'u' || e.length > 2 ? 3 : 4;
/** Kelimenin karşılaştırma kökü: en çok iki ek atılır, uzun köklerin ilk yedi harfi alınır (kurutma ~ kurutucu gibi yakın türevler için). */
export function kok(w) {
  for (let tur = 0; tur < 2; tur++) { const e = EK.find(x => w.endsWith(x) && w.length - x.length >= enAz(x)); if (!e) break; w = w.slice(0, -e.length); }
  return w.replace(/g$/, 'k').replace(/b$/, 'p').slice(0, KOK_UZUNLUK); // lastiği ~ lastik, dolabı ~ dolap
}
const KOK_UZUNLUK = 7;
export const kokler = s => sade(s).split(' ').filter(w => w.length > 2 && !DOLGU.has(w) && !/^\d+$/.test(w)).map(kok);

// Günlük ad → cetvelin kendi kelimeleri. sawmua'nın kısa sözlüğüdür; yalnız aramaya yön verir, kod içermez, sınıflandırma kararı değildir.
export const GUNLUK = Object.freeze([
  ['dron', 'drone insansız hava taşıtları'], ['drone', 'insansız hava taşıtları'], ['insansız hava aracı', 'insansız hava taşıtları'], ['hoverboard', 'yardımcı motoru bulunan tekerlekli taşıtlar'],
  ['selfie çubuğu', 'monopod tripod'], ['epilatör', 'epilasyon cihazları'], ['playstation', 'video oyun konsolları'], ['xbox', 'video oyun konsolları'], ['nintendo', 'video oyun konsolları'],
  ['lego', 'oyuncaklar'], ['webcam', 'dijital kameralar'], ['mont', 'kaban mont anorak rüzgarlık'], ['nargile', 'pipolar ağızlık'], ['dambıl', 'jimnastik atletizm kültür fizik'], ['halter', 'jimnastik atletizm kültür fizik'],
  ['trambolin', 'jimnastik atletizm kültür fizik'], ['jeneratör', 'elektrojen grupları'], ['ateş ölçer', 'termometreler'], ['tekerlekli sandalye', 'engelliler için taşıyıcılar'], ['3d yazıcı', 'katmanlı üretim'], ['3 boyutlu yazıcı', 'katmanlı üretim'],
  ['ukulele', 'telli müzik aletleri gitar'], ['hidrofor', 'sıvılar için pompalar'], ['kombi', 'merkezi ısıtma kazanları'], ['güneş paneli', 'fotovoltaik hücreler modül'], ['solar panel', 'fotovoltaik hücreler modül'],
  ['cam sileceği', 'cam siliciler'], ['tavla', 'masa oyunları'], ['waffle makina', 'ekmek kızartma tost makinası'], ['kartuş', 'baskı makinaları aksam mürekkep'], ['toner', 'baskı makinaları aksam kopyalama'],
].map(([a, t]) => Object.freeze({ anahtar: Object.freeze([a]), terim: t })));

// Bir BTB'nin gerekçesinde birlikte anılan başka pozisyonlar (“4412 ve 4418 tarife pozisyonu açıklama notları”).
const POZ_DIZISI = /((?:\d{2}\.?\d{2}(?!\d)(?:\.\d{2})*\s*(?:,|ve|ile|veya|ila|\/|-)?\s*)+)(?:no.?lu |numaralı |sayılı )?(?:tarife |alt )*poz/gi;
export function gerekcePozisyonlari(gerekce, kendi, varMi) {
  const out = new Set();
  for (const m of String(gerekce ?? '').matchAll(POZ_DIZISI)) for (const [, a, b] of m[1].matchAll(/(\d{2})\.?(\d{2})(?:\.\d{2})*/g)) if (a + b !== kendi && varMi(a + b)) out.add(a + b);
  return [...out];
}

/**
 * Dizini kurar (bir kez). girdi: { satirlar: cetvel satırları [kod, tanım, üst], karistirma, btb, hazir: [{ad, gtip, kontrol}], cross: [kararlar], ebti: {hs6} }
 * Belge türleri: poz (pozisyonun bütün tanımları), btb, hazir, cross.
 */
export function dizinKur({ satirlar, karistirma, btb = [], hazir = [], cross = [], ebti = null }) {
  const basliklar = karistirma?.basliklar ?? {}, belgeler = [];
  const pozMetin = new Map(Object.entries(basliklar).map(([p, t]) => [p, [t, t]]));
  for (const r of satirlar) if (/^\d{12}$/.test(r[0])) { const p = r[0].slice(0, 4); if (!pozMetin.has(p)) pozMetin.set(p, []); const l = pozMetin.get(p); l.push(r[1]); }
  const ustler = new Map();
  for (const r of satirlar) { const p = r[0].slice(0, 4); if (!ustler.has(p)) ustler.set(p, new Set()); for (const u of String(r[2] ?? '').split(' › ')) ustler.get(p).add(u); }
  const ekle = (tur, poz, metin, kaynak) => {
    const tf = new Map(); for (const k of kokler(metin)) tf.set(k, (tf.get(k) ?? 0) + 1);
    if (!tf.size) return; belgeler.push({ tur, poz, kaynak, tf, uz: [...tf.values()].reduce((a, b) => a + b, 0) });
  };
  for (const [p, l] of pozMetin) ekle('poz', p, l.concat([...(ustler.get(p) ?? [])]).join(' '), { poz: p });
  for (const [p, t] of Object.entries(basliklar)) ekle('baslik', p, t, { poz: p });
  const varMi = p => pozMetin.has(p), ciftler = [];
  for (const [no, gtip, tarih, tanim, gerekce] of btb) {
    const p = gtip.slice(0, 4), kayit = { no, gtip, tarih, tanim, gerekce, birlikte: gerekcePozisyonlari(gerekce, p, varMi) };
    ekle('btb', p, tanim, kayit); if (kayit.birlikte.length) ciftler.push(kayit);
  }
  for (const h of hazir) ekle('hazir', rakam(h.gtip).slice(0, 4), h.ad, h);
  for (const c of cross) ekle('cross', rakam(c.htsus).slice(0, 4), c.tanim, c);
  const ort = belgeler.filter(b => b.tur === 'poz').reduce((t, b, _, l) => t + b.uz / l.length, 0);
  return { ...dizinAgirliklari(belgeler), ort, basliklar, bolum: karistirma?.bolum ?? {}, notlar: karistirma?.notlar ?? [], ciftler, ebti: ebti?.hs6 ?? null, varMi };
}

function dizinAgirliklari(belgeler) {
  const gecis = new Map();
  belgeler.forEach((belge, no) => {
    for (const [k, n] of belge.tf) { if (!gecis.has(k)) gecis.set(k, []); gecis.get(k).push([no, n]); }
  });
  const N = belgeler.length, idf = new Map([...gecis].map(([k, l]) => [k, Math.log(1 + N / l.length)]));
  return {
    belgeler: belgeler.map(b => ({ ...b, boy: Math.sqrt([...b.tf].reduce((t, [k, n]) => t + (agirlik(n) * idf.get(k)) ** 2, 0)) })),
    gecis, idf,
  };
}

const tarihliDizinler = new WeakMap();
/** Anlık taramadan yalnız işlem tarihinde başlamış, tarihi bilinen BTB’leri al; geçmişte geçerlilik tespiti yapmaz. */
export function btbTarihDizini(dizin, tarih) {
  const onceki = tarihliDizinler.get(dizin);
  if (onceki && onceki.tarih === tarih) return onceki.sonuc;
  const tarihVar = validDate(tarih), kullan = b => tarihVar && validDate(b.tarih) && b.tarih <= tarih;
  const belgeler = dizin.belgeler.filter(b => b.tur !== 'btb' || kullan(b.kaynak)), ciftler = dizin.ciftler.filter(kullan);
  // Gelecekteki kararlar ortak kelimelerin ağırlığını ve aday sırasını da etkilemesin.
  const sonuc = belgeler.length === dizin.belgeler.length && ciftler.length === dizin.ciftler.length
    ? dizin : { ...dizin, ...dizinAgirliklari(belgeler), ciftler };
  tarihliDizinler.set(dizin, { tarih, sonuc });
  return sonuc;
}

const agirlik = n => 1 + Math.log(n);
/** AB EBTI arşivinde bu kodun HS6 alt pozisyonundaki karar sayısı; arşiv yüklenmediyse null. */
export const abKararSayisi = (dizin, gtip) => dizin.ebti ? (Object.hasOwn(dizin.ebti, rakam(gtip).slice(0, 6)) ? dizin.ebti[rakam(gtip).slice(0, 6)] : 0) : null;

/** Metnin bütün belgelere benzerliği: [{ belge, skor, ortak }]. haric: sınamada dışarıda bırakılan BTB numaraları. */
export function benzer(dizin, kelimeler, haric = null) {
  const q = new Map(); for (const k of kelimeler) q.set(k, (q.get(k) ?? 0) + 1);
  const bilinmeyenIdf = Math.log(1 + dizin.belgeler.length), top = new Map(); let qBoy = 0, qTop = 0;
  for (const [k, n] of q) {
    const i = dizin.idf.get(k) ?? bilinmeyenIdf, w = agirlik(n) * i; qBoy += w * w; qTop += i;
    for (const [no, m] of dizin.gecis.get(k) ?? []) {
      const b = dizin.belgeler[no]; if (haric && b.tur === 'btb' && haric.has(b.kaynak.no)) continue;
      let e = top.get(no); if (!e) top.set(no, e = { belge: b, nokta: 0, bm: 0, ortak: [] });
      e.nokta += w * agirlik(m) * i; e.ortak.push(k);
      if (b.tur === 'poz') e.bm += i * m * 2.2 / (m + 1.2 * (0.25 + 0.75 * b.uz / dizin.ort)) / 2.2;
    }
  }
  qBoy = Math.sqrt(qBoy) || 1;
  return [...top.values()].map(e => ({ belge: e.belge, ortak: e.ortak, skor: e.belge.tur === 'poz' ? e.bm / qTop : e.nokta / (qBoy * e.belge.boy) }));
}

export const AGIRLIK = { poz: 1, baslik: 0.3, btb: 0.7, hazir: 0.5, cross: 0.3, k: 5 };
// Günlük ad metinde bütün kelime olarak geçmeli; son kelimesi ek alabilir (epilatörü, jeneratörler)
const gecer = (metin, ad) => new RegExp('(^| )' + ad + '(l[ae]r)?([iu]|s[iu])?( |$)').test(metin);

/** Eşya metnine göre pozisyonlar, en güçlü kanıt önce: [{ poz, skor, kapsam, tanim, btb: [...], hazir: [...], cross: [...] }] */
export function pozisyonSirala(dizin, metin, { haric = null, a = AGIRLIK } = {}) {
  const f = sade(metin), es = [...ESANLAM.filter(e => e.anahtar.some(x => (' ' + f).includes(' ' + sade(x)))), ...GUNLUK.filter(e => gecer(f, sade(e.anahtar[0])))].map(e => e.terim).join(' ');
  const q = kokler(metin + ' ' + es); if (!q.length) return [];
  // Kısa adda (en çok üç kök) adın ne kadarının tanındığı ölçülür: “araç lastiği”nin yalnız “araç”ı eşleştiyse aday zayıftır
  const adKok = [...new Set(kokler(metin))], kisa = adKok.length <= 3 && !es, idf = k => dizin.idf.get(k) ?? Math.log(1 + dizin.belgeler.length), adTop = adKok.reduce((t, k) => t + idf(k), 0);
  const kapsam = x => { const o = new Set(x.ortak); return adKok.reduce((t, k) => t + (o.has(k) ? idf(k) : 0), 0) / adTop; };
  const p = new Map();
  for (const x of benzer(dizin, q, haric)) {
    const { poz, tur } = x.belge; if (!p.has(poz)) p.set(poz, { poz, skor: 0, tanim: null, pBaslik: 0, btb: [], hazir: [], cross: [] });
    const e = p.get(poz); if (tur === 'poz') e.tanim = x; else if (tur === 'baslik') e.pBaslik = x.skor; else e[tur].push(x);
  }
  for (const e of p.values()) {
    e.kapsam = kisa && adTop ? Math.max(...[e.tanim, ...e.btb, ...e.hazir].filter(Boolean).map(kapsam), 0) : 1;
    for (const t of ['btb', 'hazir', 'cross']) e[t].sort((x, y) => y.skor - x.skor);
    e.pTanim = e.tanim?.skor ?? 0;
    e.pBtb = Math.sqrt(e.btb.slice(0, a.k).reduce((t, x) => t + x.skor ** 2, 0));
    e.pHazir = e.hazir[0]?.skor ?? 0; e.pCross = e.cross[0]?.skor ?? 0;
    e.skor = a.poz * e.pTanim + a.baslik * e.pBaslik + a.btb * e.pBtb + a.hazir * e.pHazir + a.cross * e.pCross;
  }
  return [...p.values()].sort((x, y) => y.skor - x.skor || x.poz.localeCompare(y.poz));
}

export const KARISMA = { cift: 1, btb: 3, metin: 0.6, not: 0.6, notAcik: 0.6, notYan: 0.1, baslik: 1 };
const BASLIK_ESIK = 0.35, NOT_ESIK = 0.3;
/**
 * Yalnız koddan, sık karıştırılan pozisyonlar. Kanıt türleri: aynı BTB gerekçesinde birlikte incelenmiş olmak, bu pozisyondaki
 * BTB'lere benzeyen eşyanın başka pozisyonda sınıflandırılmış olması, bölüm ve fasıl notlarındaki atıflar, tanım benzerliği.
 * yalnizBaglar: yalnız BTB gerekçesi ve not bağları (eşya bilgisi varken nedenleri yazmaya yeter).
 * Dönüş: [{ poz, skor, ciftler: [btb], benzerler: [{ kendi, oteki, skor }], notlar: [{ kaynak, satir, metin }], baslikSkor }]
 */
export function karisanPozisyonlar(dizin, gtip, { yol = '', haric = null, a = KARISMA, yalnizBaglar = false } = {}) {
  const d = rakam(gtip), h = d.slice(0, 4), fasil = d.slice(0, 2), p = new Map();
  const al = x => { if (!p.has(x)) p.set(x, { poz: x, skor: 0, ciftler: [], benzerler: [], notlar: [], metin: 0, baslikSkor: 0, notSkor: 0, btbSkor: 0 }); return p.get(x); };
  for (const k of dizin.ciftler) {
    if (haric?.has(k.no)) continue;
    const kendi = k.gtip.slice(0, 4);
    if (kendi === h) for (const x of k.birlikte) al(x).ciftler.push(k);
    else if (k.birlikte.includes(h)) al(kendi).ciftler.push(k);
  }
  // Bu pozisyondaki BTB'ler: önce aynı kod ve alt pozisyon
  const kendiler = yalnizBaglar ? [] : dizin.belgeler.filter(b => b.tur === 'btb' && b.poz === h && !haric?.has(b.kaynak.no))
    .sort((x, y) => ortakOnek(y.kaynak.gtip, d) - ortakOnek(x.kaynak.gtip, d) || y.kaynak.tarih.localeCompare(x.kaynak.tarih)).slice(0, 15);
  for (const b of kendiler) {
    const eniyi = new Map();
    for (const x of benzer(dizin, [...b.tf.keys()], haric)) if (x.belge.tur === 'btb' && x.belge.poz !== h && x.ortak.length >= 2 && x.skor > (eniyi.get(x.belge.poz)?.skor ?? 0)) eniyi.set(x.belge.poz, x);
    for (const [q, x] of eniyi) { const e = al(q); e.btbSkor += x.skor / kendiler.length; if (x.skor >= 0.2) e.benzerler.push({ kendi: b.kaynak, oteki: x.belge.kaynak, skor: x.skor }); }
  }
  const baslik = dizin.basliklar[h] ?? '', q = kokler(baslik + ' ' + yol), qSet = new Set(q);
  if (!yalnizBaglar) for (const x of pozisyonSirala(dizin, baslik.slice(0, 400) + ' ' + yol, { haric })) if (x.poz !== h) al(x.poz).metin = x.pTanim;
  // Başlıkları birbirine çok benzeyen pozisyonlar (ör. 64.02, 64.03, 64.04): ayıran, çoğu zaman tek bir malzeme ya da özelliktir
  for (const x of benzer(dizin, kokler(baslik), haric)) if (x.belge.tur === 'baslik' && x.belge.poz !== h && x.skor >= BASLIK_ESIK) al(x.belge.poz).baslikSkor = x.skor;
  const bolum = dizin.bolum[fasil];
  for (const [tur, no, satir, pozlar, metin] of dizin.notlar) {
    const bizim = tur === 'F' ? no === fasil : no === bolum, acik = pozlar.includes(h);
    if (!bizim && !acik) continue;
    const mk = new Set(kokler(metin)); let ortak = 0, top = 0, n = 0; for (const k of mk) { const i = dizin.idf.get(k) ?? 5; top += i; if (qSet.has(k)) { ortak += i; if (i > 3) n++; } }
    const oran = n >= 2 && top ? ortak / top : 0, kelimeIlgisi = a.not * oran;
    for (const x of pozlar) if (x !== h && dizin.varMi(x)) {
      // Notun konusu olan pozisyon (ilk yazılan) ile öbürleri doğrudan ilişkilidir; yalnız aynı listede sayılmak zayıf bağdır
      const dogrudan = acik && (x === pozlar[0] || h === pozlar[0]), ilgi = Math.max(kelimeIlgisi, dogrudan ? a.notAcik : acik ? a.notYan : 0);
      const e = al(x); if (ilgi > e.notSkor) e.notSkor = ilgi; if (dogrudan || oran >= NOT_ESIK) e.notlar.push({ kaynak: (tur === 'F' ? 'Fasıl ' : 'Bölüm ') + no + ' notları', satir, metin, ilgi }); }
  }
  for (const e of p.values()) {
    e.skor = (e.ciftler.length ? a.cift * (1 + Math.log(e.ciftler.length)) : 0) + a.btb * e.btbSkor + a.metin * e.metin + a.baslik * e.baslikSkor + e.notSkor;
    e.benzerler.sort((x, y) => y.skor - x.skor); e.notlar.sort((x, y) => y.ilgi - x.ilgi); e.ciftler.sort((x, y) => y.tarih.localeCompare(x.tarih));
  }
  return [...p.values()].filter(e => e.skor > 0).sort((x, y) => y.skor - x.skor || x.poz.localeCompare(y.poz));
}
const ortakOnek = (a, b) => { let i = 0; while (i < 12 && a[i] === b[i]) i++; return i; };
