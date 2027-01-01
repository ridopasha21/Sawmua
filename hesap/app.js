import { kontrol11799, kaynak11799 } from '../modules/emy-11799.js';
// Vergi Masası: tek ekranda girdi, canlı vergi dökümü ve kalem listesi. Hesap kuralları modules/hesap-motoru.js ve kemt/calculate.js içindedir.
import { kapsam12210, kaynak12210 } from '../modules/emy-12210.js';
import { ANA_VERGILER, AVRO_ON_HESAP, VERGI_ADI, avroKurMetni, bosGirdi, genelToplam, kalemHesapla, kemtSatiri, ozelDurum, rejimUygula } from '../modules/hesap-motoru.js?v=kultur-matrahi';
import { asTl, cents, LIMIT } from '../kemt/model.js?v=kdv-matrah-onayi';
import { AYAR_MILYEM } from '../kemt/birim.js';
import { readDraft, saveDraft } from '../kemt/draft.js';
import { ULKELER, ulkeBul } from '../modules/mense.js';
import { gvUlkeleriYukle, igvUlkeleriYukle } from '../modules/donem.js';
import { belgeIddiasi, belgeKurali, belgeMetni, belgeSecenekleri } from '../modules/mense-belgesi.js';
import { dampingSatiri, korunmaSatiri, tpsaYukle } from '../modules/tpsa.js';
import { treeSuggestions, gtipDisplay } from '../modules/gtip-picker.js';
import { ucuncuListeMetni } from '../modules/ucuncu-liste.js';
import { validDate } from '../hesaplama.js';
import { kapsamUyarisi } from '../modules/veri-kapsami.js';
import { TARIM_EKSIK, GECEN_YIL, gecenYilKaydi, gecenYilOranlari, gecenYilUyarisi } from '../modules/gecen-yil.js';
import { payMetni, tarimPayiSarti } from '../modules/tarim-payi.js';
import { kurAlani } from '../modules/kur.js';
import { toplamdanCif, cifGirdiDogrula } from '../modules/cif-onhesap.js?v=cetvel-oncelikli';
import { katmanlar, kuleCiz, pay, RENK } from './kule.js';

const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const dugme = (text, cls, fn, ad) => { const b = el('button', text, cls); b.type = 'button'; b.addEventListener('click', fn); if (ad) b.setAttribute('aria-label', ad); return b; };
const tl = n => n === null || n === undefined ? '—' : asTl(n) + ' TL';
const bugun = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
const ANAHTAR = 'sawmua-vergi-masasi-v1';
const form = $('kalem'), f = form.elements;
const rakam = v => String(v ?? '').replace(/\D/g, '');

let girdi = bosGirdi(bugun()), mod = 'genel', kalemler = [], duzenlenen = -1, sonuc = null, menseVeri = new Map(), menseIstek = new Set();

// ---------- Menşe verisi (yalnız ülke seçilince yüklenir) ----------
// Kalemlerin vergi tarihleri farklı olabilir: ülke tablosu yıl içinde de değiştiğinden her tarih için ayrı tutulur.
function menseYukle(tarih) {
  if (menseIstek.has(tarih)) return;
  menseIstek.add(tarih);
  Promise.all([gvUlkeleriYukle(tarih), igvUlkeleriYukle(tarih)])
    .then(([gv, igv]) => { menseVeri.set(tarih, { gv, igv }); ciz(); kalemCiz(); })
    .catch(() => { menseIstek.delete(tarih); bildir('Ülke oranları yüklenemedi. Bağlantını kontrol edip menşeyi yeniden seç.'); });
}
// ---------- Damping ve korunma: tutar hesaba katılmaz, yalnız haber verilir ----------
let tpsa = null, tpsaHata = false;
/** Kalemin GTİP’inde önlem var mı? { var, olasi, satirlar: [{ ad, ...satır }] } */
function onlemler(g) {
  if (!tpsa || rakam(g.gtip).length !== 12 || !validDate(g.tarih)) return { var: false, olasi: false, satirlar: [] };
  const ulke = g.mense ? ulkeBul(g.mense) : null;
  const satirlar = [['Damping veya telafi edici vergi', dampingSatiri], ['Korunma önlemi', korunmaSatiri]]
    .map(([ad, fn]) => ({ ad, ...fn(tpsa, g.gtip, g.tarih, ulke) })).filter(x => x.durum !== 'yok');
  return { var: satirlar.some(x => x.durum === 'var'), olasi: satirlar.length > 0, satirlar };
}
let onlemOnce = '';
function onlemCiz(o) {
  const kap = $('onlem'), anahtar = tpsaHata ? 'hata' : JSON.stringify(o.satirlar) + rakam(girdi.gtip);
  if (anahtar === onlemOnce) return;
  onlemOnce = anahtar;
  kap.hidden = !(tpsaHata || o.satirlar.length);
  if (tpsaHata) { kap.replaceChildren(el('p', 'Damping ve korunma listesi yüklenemedi; bu kodu Araştırma’da kontrol et.')); return; }
  kap.replaceChildren(...o.satirlar.map(x => {
    const d = el('details'), a = el('a', x.kaynak.ad);
    Object.assign(a, { href: x.kaynak.url, target: '_blank', rel: 'noopener noreferrer' });
    d.append(el('summary', x.ad + (x.durum === 'var' ? ' var; bu hesaba girmedi' : ' olabilir; kontrol et')), ...(x.liste ?? []).map(t => el('p', t)), el('p', x.metin), a);
    return d;
  }), el('p', 'Uygulanıyorsa tutar KDV matrahına da girer. Ayrıca hesaplayıp “KKDF ve diğer yükümlülük” alanına yaz.'));
}

// Belge ülkeye ve eşyaya bağlıdır: ülke ya da GTİP değişince eski seçim kalmaz.
const BELGESIZ = { abGelis: '', atr: false, belge: '', belgeOnay: false };
function belgeDegisti() { delete girdi.secim.gv; delete girdi.secim.rejim; delete girdi.secim.emy; }
function hesapla(g) {
  const mense = g.mense ? menseVeri.get(g.tarih) : null;
  if (g.mense && !mense) {
    menseYukle(g.tarih);
    const s = kalemHesapla({ ...g, mense: '' });
    // Ülke oranı gelmeden Diğer Ülkeler sonucu kesinmiş gibi gösterilmez.
    return { ...s, tamam: false, deger: null, toplam: null, ikiKat: null, eksik: [{ key: 'mense', ad: 'Menşe', neden: g.mense + ' oranları yükleniyor.' }, ...s.eksik] };
  }
  // Kullanıcı düğmeye bastıysa geçen yılın oranları, elle yazılmamış vergilere girer. Yeni yılın oranları gelince bu yol kendiliğinden kapanır.
  const gecen = gecenYil(g, mense), bk = mense ? belgeKurali(mense, g.gtip, g.tarih, g) : null, menseKural = bk?.mk ?? null, belgeNotu = bk?.not ?? '';
  if (!gecen || !g.gecenYil) return { ...kalemHesapla(g, { mense, menseKural }), gecen, belgeNotu };
  const alanlar = Object.fromEntries(Object.entries(gecen.alanlar).filter(([k]) => !g.elle[k] && !g.secim[k]));
  const s = kalemHesapla({ ...g, elle: { ...g.elle, ...alanlar }, secim: g.secim }, { mense, menseKural, tarimPayiElle: gecen.eksik.includes(TARIM_EKSIK) });
  for (const x of s.satirlar) if (alanlar[x.key] && x.kaynak === 'elle') Object.assign(x, { kaynak: 'gecen', dayanak: gecen.tarih.split('-').reverse().join('.') + ' tarihli oran; ' + g.tarih.slice(0, 4) + ' için doğrulanmadı' });
  s.notlar = s.notlar.filter(n => n !== kapsamUyarisi(g.tarih));
  return { ...s, gecen, gecenAlanlar: alanlar, belgeNotu: mense ? belgeKurali(mense, g.gtip, gecen.tarih, g).not : '' };
}
function gecenYil(g, mense) {
  const ulke = g.mense && mense ? rejimUygula(belgeKurali(mense, g.gtip, gecenYilOranlari(g.gtip, g.tarih)?.tarih ?? g.tarih, g).mk, g) : null;
  return gecenYilOranlari(g.gtip, g.tarih, { mense: ulke });
}

// ---------- Hızlı eşya seçimi ----------
const HIZLI = {
  alkol: { birim: 'şişe', liste: [['Bira', '2203'], ['Şarap', '2204.21'], ['Köpüklü şarap', '2204.10'], ['Viski', '2208.30'], ['Rom', '2208.40'], ['Cin', '2208.50'], ['Votka', '2208.60'], ['Likör', '2208.70'], ['Rakı ve diğerleri', '2208.90']] },
  tutun: { birim: 'paket', liste: [['Sigara', '2402.20'], ['Puro ve sigarillo', '2402.10', 'adet'], ['Nargile tütünü', '2403.11.00.00.00', 'gram'], ['Sarmalık ve pipo tütünü', '2403.19', 'gram'], ['Makaron ve sigara kâğıdı', '4813', 'adet'], ['Nikotinli ürün', '2404', 'gram']] },
  altin: { birim: 'gram', giris: 'birim', liste: [['Altın takı', '7113.19.00.00.11'], ['Pırlantalı altın takı', '7113.19.00.00.12'], ['Gümüş takı', '7113.11'], ['Sikke, ziynet altını', '7118'], ['Külçe ve işlenmemiş altın', '7108']] },
};
function modSec(yeni, { odak = false } = {}) {
  const onceki = mod;
  mod = HIZLI[yeni] || yeni === 'gk235' ? yeni : 'genel';
  for (const b of document.querySelectorAll('[data-mod]')) b.setAttribute('aria-pressed', String(b.dataset.mod === mod));
  const h = HIZLI[mod], kap = $('hizli');
  kap.hidden = !h;
  kap.replaceChildren(...(h?.liste ?? []).map(([ad, kod, birim]) => dugme(ad, '', () => {
    Object.assign(girdi, { ...BELGESIZ, ad: girdi.ad || ad, gecenYil: false, gtip: kod, birim: birim ?? h.birim, giris: h.giris ?? 'toplam', elle: {}, secim: {}, ozelSecim: '' });
    formaYaz(); ciz(); altKodlar(kod, true);
  })));
  if (mod === 'gk235') girdi.ikiKat = true;
  else if (onceki === 'gk235') girdi.ikiKat = false;
  if (location.hash.slice(1) !== mod && (location.hash || mod !== 'genel')) history.replaceState(null, '', '#' + mod);
  formaYaz(); ciz();
  if (odak) (kap.hidden ? f.ad : kap.firstElementChild)?.focus();
}

// ---------- GTİP: hane blokları, tanım, alt kod seçimi ----------
const agac = new Map();
const agacYukle = fasil => { if (!agac.has(fasil)) agac.set(fasil, fetch(new URL('../data/tarife/agac/' + fasil + '.json', import.meta.url)).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(x => x.satirlar).catch(() => { agac.delete(fasil); return []; })); return agac.get(fasil); };
const DUZEY = ['Pozisyon', 'Alt pozisyon', 'KN', 'Ulusal', 'İstatistik'];
let haneOnce = '';
function haneCiz() {
  const d = rakam(girdi.gtip).slice(0, 12);
  if (d === haneOnce && $('haneler').childElementCount) return;
  haneOnce = d;
  const parca = [d.slice(0, 4), ...[4, 6, 8, 10].map(i => d.slice(i, i + 2))], uzunluk = [4, 2, 2, 2, 2];
  $('haneler').replaceChildren(...parca.map((p, i) => { const b = el('span', '', 'hane' + (p.length === uzunluk[i] ? ' dolu' : '')); b.append(el('b', p.padEnd(uzunluk[i], '·')), el('small', DUZEY[i])); return b; }));
}
async function altKodlar(ham, zorla = false) {
  const d = rakam(ham), kap = $('alt-kodlar'), tanim = $('gtip-tanim');
  if (d.length < 4) { kap.hidden = true; tanim.textContent = ''; return; }
  const satirlar = await agacYukle(d.slice(0, 2));
  if (rakam(girdi.gtip) !== d) return;
  const bulunan = treeSuggestions(satirlar, d);
  if (d.length === 12) {
    kap.hidden = true;
    const x = bulunan[0];
    tanim.replaceChildren();
    if (x) tanim.append([...x[3].slice(-2).map(p => p.description), x[1]].join(' › '), ' ', Object.assign(el('a', 'Araştırma’da aç'), { href: '../kart/?gtip=' + d }));
    return;
  }
  tanim.textContent = bulunan.length ? '' : 'Bu kodla başlayan GTİP cetvelde yok.';
  if (!zorla || !bulunan.length) { kap.hidden = true; return; }
  kap.hidden = false;
  kap.replaceChildren(el('p', 'Eşyaya uyan alt kodu seç (' + bulunan.length + '):'), ...bulunan.slice(0, 40).map(([kod, ad, , ust]) => {
    const b = dugme('', '', () => { if (rakam(girdi.gtip) !== kod) Object.assign(girdi, BELGESIZ); girdi.gtip = gtipDisplay(kod); kap.hidden = true; formaYaz(); ciz(); altKodlar(girdi.gtip); f.kiymet.focus(); });
    b.append(el('b', gtipDisplay(kod)), el('span', [...ust.slice(1).map(p => p.description), ad].slice(-3).join(' › '))); return b;
  }));
}

// ---------- Form ↔ girdi ----------
// Döviz seçilince vergiye esas tarihte geçerli TCMB satış kuru gelir; elle yazılan kur ezilmez.
const kur = kurAlani({ alan: f.kur, not: $('kur-not'), birim: () => girdi.doviz, tarih: () => girdi.tarih, degisti: () => { girdi.kur = f.kur.value; ciz(); } });
// Avroyla alınan vergi (maktu GV, tarım payı): alan açılınca aynı kuralla TCMB kuru önerilir. Kıymet avroysa alan boş kalır, kıymetin kuru kullanılır.
// Gün: GK m.181 ve m.193. Satış kurunu bu vergiler için açıkça yazan metin bulunamadı (docs/ortak-calisma.md, 27.12.2026).
const avroKurlari = Object.fromEntries([['gvKur', 'gv-kur-not'], ['tpKur', 'tp-kur-not']].map(([ad, not]) => {
  const x = { gun: '' };
  x.alan = kurAlani({ alan: f[ad], not: $(not), birim: () => x.gun && 'EUR', tarih: () => x.gun, degisti: () => { girdi[ad] = f[ad].value; girdi[ad + 'Oneri'] = Boolean(f[ad].value); ciz(); }, ek: 'Doğrulanmadı: bu verginin hangi kurla çevrileceğini açıkça yazan metin bulunamadı; kıymetin kur kuralı uygulandı.' });
  return [ad, x];
}));
function avroKuru(ad, acik) {
  const x = avroKurlari[ad], gun = acik && (hedeftenHesap() || girdi.doviz !== 'EUR') ? girdi.tarih : '';
  if (x.gun === gun) return;
  x.gun = gun; x.alan.guncelle();
}
const TARIM_BILESIM = ['tpSart', 'tpYag', 'tpProtein', 'tpNisasta', 'tpSeker', 'tpKod'], TARIM_ALANLARI = ['tpKg', 'tpKur', ...TARIM_BILESIM];
const METIN = ['ad', 'gtip', 'kiymet', 'doviz', 'kur', 'miktar', 'birim', 'navlun', 'sigorta', 'paketAdet', 'kartonPaket', 'hacim', 'derece', 'vergiMiktar', 'psf', 'psfTuru', 'mense', 'tarih', 'ek', 'diger', 'gvOlcu', 'gvDerece', 'gvKur', ...TARIM_ALANLARI.filter(x => x !== 'tpSart')];
// Ülkenin belgeleri: GTS listesi yılbaşında ve ocak geçişinin sonunda değişebilir.
function belgeYaz() {
  const anahtar = girdi.mense + '|' + girdi.tarih?.slice(0, 7);
  if (f.belge.dataset.ulke !== anahtar) {
    f.belge.dataset.ulke = anahtar;
    f.belge.replaceChildren(new Option('Yok', ''), ...belgeSecenekleri(girdi.mense, girdi.tarih).map(x => new Option(x.ad, x.deger)), new Option('Menşe Şahadetnamesi (indirim sağlamaz)', 'sahadet'));
    if (girdi.belge && ![...f.belge.options].some(o => o.value === girdi.belge)) Object.assign(girdi, { belge: '', belgeOnay: false });
  }
  f.abGelis.value = girdi.abGelis || '';
  f.belge.value = girdi.belge; f.atr.value = girdi.atr ? 'var' : ''; f.belgeOnay.checked = girdi.belgeOnay;
  f.atr.disabled = f.belge.disabled = !girdi.mense;
  $('belge-onay').hidden = !belgeIddiasi(girdi);
}
function formaYaz() {
  belgeYaz();
  for (const n of METIN) if (f[n].value !== girdi[n]) f[n].value = girdi[n];
  for (const n of ['esas', 'giris']) f[n].value = girdi[n];
  f.masrafYok.checked = girdi.masrafYok;
  f.kulceMilyem.value = girdi.kulce.milyem; f.kulceFiyat.value = girdi.kulce.fiyat; f.kulceGram.value = girdi.kulce.gram;
  f.ayar.value = Object.entries(AYAR_MILYEM).find(([, m]) => m === girdi.kulce.milyem)?.[0] ?? '';
  $('iki-kat').checked = girdi.ikiKat;
  kur.guncelle();
  for (const x of Object.values(avroKurlari)) x.alan.guncelle(); // Başka kalem yüklenmiş olabilir.
}
form.addEventListener('input', e => {
  const n = e.target.name;
  if (n === 'gtip' && rakam(e.target.value) !== rakam(girdi.gtip)) Object.assign(girdi, { ...BELGESIZ, elle: {}, secim: {}, ozelSecim: '', kdvDusumsuz: false, gecenYil: false, tpKg: '', gvOlcu: '', gvDerece: '', ...Object.fromEntries(TARIM_BILESIM.map(k => [k, ''])) }); // Başka kodun oranı yeni koda taşınmaz.
  if (n === 'tarih' && e.target.value !== girdi.tarih) { girdi.secim = {}; girdi.gecenYil = false; girdi.belgeOnay = false; girdi.tarihElle = Boolean(e.target.value); } // Belge o tarih için teyit edilir; tarih değişince teyit yenilenir.
  if (n === 'mense' && e.target.value !== girdi.mense) { Object.assign(girdi, BELGESIZ); belgeDegisti(); } // Rejim seçimi ülkeye bağlıdır.
  if (n === 'atr' || n === 'belge') { girdi[n] = n === 'atr' ? e.target.value === 'var' : e.target.value; girdi.belgeOnay = false; belgeDegisti(); } // Başka belge yeniden teyit ister.
  if (['atr', 'tarih'].includes(n)) girdi.abGelis = '';
  if (n === 'abGelis') { girdi.abGelis = e.target.value; belgeDegisti(); }
  if (n === 'belgeOnay') { girdi.belgeOnay = e.target.checked; belgeDegisti(); }
  if (n === 'gvKur' || n === 'tpKur') girdi[n + 'Oneri'] = false;
  if (e.target === cifHedef) { ciz(); return; }
  if (METIN.includes(n) || n === 'tpSart') girdi[n] = e.target.value;
  else if (n === 'esas' || n === 'giris') girdi[n] = f[n].value;
  else if (n === 'masrafYok') girdi.masrafYok = e.target.checked;
  else if (n === 'ayar') { girdi.kulce.milyem = AYAR_MILYEM[e.target.value] ?? girdi.kulce.milyem; f.kulceMilyem.value = girdi.kulce.milyem; }
  else if (n === 'kulceMilyem' || n === 'kulceFiyat' || n === 'kulceGram') girdi.kulce[{ kulceMilyem: 'milyem', kulceFiyat: 'fiyat', kulceGram: 'gram' }[n]] = e.target.value;
  belgeYaz();
  if (n === 'doviz' || n === 'tarih') kur.guncelle(n === 'doviz');
  if (n === 'gtip') altKodlar(girdi.gtip, rakam(girdi.gtip).length >= 6 && !e.isTrusted);
  ciz();
});
// Para alanları terk edilince okunur biçime gelir (1250.5 → 1.250,50); değer değişmez.
form.addEventListener('focusout', e => {
  if (!['kiymet', 'navlun', 'sigorta', 'psf', 'ek', 'diger'].includes(e.target.name) || !e.target.value.trim()) return;
  if (e.target.name === 'kiymet' && (hedeftenHesap() || girdi.giris === 'birim')) return;
  try { girdi[e.target.name] = e.target.value = asTl(cents(e.target.value)); } catch {}
});
for (const b of document.querySelectorAll('[data-kulce]')) b.addEventListener('click', () => { girdi.kdvDusumsuz = b.dataset.kulce === 'dusumsuz'; ciz(); });
for (const b of document.querySelectorAll('[data-mod]')) b.addEventListener('click', () => modSec(b.dataset.mod));
$('iki-kat').addEventListener('change', e => { girdi.ikiKat = e.target.checked; ciz(); });

// ---------- Vergi satırları (oran ve tutar yerinde düzenlenir) ----------
const KAYNAK = { oto: 'Otomatik', mense: 'Menşe', yok: 'Yok', elle: 'Elle', gecen: String(GECEN_YIL), secim: 'Seçim', eksik: 'Eksik' };
const renkAnahtari = key => ['gv', 'igv', 'otvTotal', 'kdv'].includes(key) ? key : 'diger';
const satirlar = new Map();
function vergiSatiri(key) {
  if (satirlar.has(key)) return satirlar.get(key);
  const kap = el('div', '', 'vergi'), ust = el('div', '', 'vergi-ust'), ad = el('span', VERGI_ADI[key], 'vergi-ad');
  kap.style.setProperty('--renk', RENK[renkAnahtari(key)]);
  const alan = (tur, etiket) => {
    const i = el('input'); i.inputMode = 'decimal'; i.maxLength = 20; i.autocomplete = 'off'; i.setAttribute('aria-label', VERGI_ADI[key] + ' ' + etiket);
    i.addEventListener('input', () => {
      const e = girdi.elle[key] ??= {};
      e[tur] = i.value;
      if (tur === 'tutar' && i.value.trim()) { e.oran = ''; e.matrah = ''; }
      if (tur !== 'tutar' && i.value.trim()) e.tutar = '';
      if (!['oran', 'tutar', 'matrah'].some(t => e[t]?.trim())) delete girdi.elle[key];
      delete girdi.secim[key]; ciz();
    });
    i.addEventListener('focus', () => i.select());
    i.addEventListener('blur', () => ciz());
    return i;
  };
  const oran = alan('oran', 'oranı (%)'), tutar = alan('tutar', 'tutarı (TL)'), matrah = alan('matrah', 'matrahı (TL)');
  const oranKap = el('label', '', 'oran-kap'); oranKap.append('%', oran);
  const kaynak = dugme('', 'kaynak', () => { const a = ayrinti.hidden; ayrinti.hidden = !a; kaynak.setAttribute('aria-expanded', String(a)); });
  kaynak.setAttribute('aria-expanded', 'false');
  const ayrinti = el('div', '', 'vergi-ayrinti'), uyari = el('div', '', 'vergi-uyari'); ayrinti.hidden = true;
  const matrahKap = el('label', 'Matrah (TL)'), metin = el('p'), geri = dugme('Otomatik değere dön', '', () => { delete girdi.elle[key]; delete girdi.secim[key]; ciz(); });
  matrahKap.append(matrah); ayrinti.append(matrahKap, metin, geri);
  tutar.className = 'tutar'; ust.append(ad, oranKap, tutar, kaynak); kap.append(ust, uyari, ayrinti);
  const x = { kap, ad, oran, oranKap, tutar, matrah, kaynak, ayrinti, metin, geri, uyari };
  satirlar.set(key, x); return x;
}
const yaz = (i, v) => { if (document.activeElement !== i && i.value !== v) i.value = v; };
function vergiCiz() {
  const s = sonuc, goster = s.satirlar.filter(x => ANA_VERGILER.includes(x.key) || x.tutar !== null || s.eksik.some(e => e.key === x.key));
  const dugumler = goster.map(x => {
    const v = vergiSatiri(x.key), e = girdi.elle[x.key] ?? {}, eksikMi = x.tutar === null && Boolean(s.kiymet.tl);
    if (v.ad.textContent !== x.ad) {   // EMY satırı işlenmiş tarım ürününde “Tarım payı” olur
      const eski = v.ad.textContent; v.ad.textContent = x.ad;
      for (const i of [v.oran, v.tutar, v.matrah]) i.setAttribute('aria-label', i.getAttribute('aria-label').replace(eski, x.ad));
    }
    v.kap.className = 'vergi k-' + (x.tutar === null ? (eksikMi ? 'eksik' : 'bekliyor') : x.kaynak);
    yaz(v.oran, e.oran ?? (e.tutar ? '' : /^[\d.,]+$/.test(x.oran) && x.kaynak !== 'yok' ? x.oran.replace('.', ',') : x.tutar === null && /^%[\d,]+$/.test(x.oranMetni) ? x.oranMetni.slice(1) : ''));
    v.oranKap.classList.toggle('bos', !v.oran.value && document.activeElement !== v.oran);
    yaz(v.tutar, e.tutar?.trim() ? e.tutar : x.tutar === null ? '' : asTl(x.tutar));
    v.tutar.placeholder = eksikMi ? 'tutar yaz' : '—';
    yaz(v.matrah, e.matrah ?? ''); v.matrah.placeholder = /^[\d.,]+$/.test(x.matrah) ? asTl(cents(x.matrah)) : 'otomatik';
    v.kaynak.textContent = KAYNAK[x.tutar === null && !eksikMi ? (x.oranMetni ? 'oto' : 'eksik') : x.kaynak];
    if (x.tutar === null && !eksikMi && !x.oranMetni) v.kaynak.textContent = '…';
    v.kaynak.setAttribute('aria-label', x.ad + ' dayanağı: ' + v.kaynak.textContent);
    v.metin.replaceChildren(...[x.oranMetni && 'Oran: ' + x.oranMetni, x.matrah && 'Matrah: ' + matrahYaz(x.matrah), x.not, x.donem].filter(Boolean).map(t => el('span', t)));
    if (x.dayanak) { const a = el(x.url ? 'a' : 'span', x.dayanak); if (x.url) { a.href = x.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; } v.metin.append(a); }
    if (x.kaynak === 'elle') v.metin.append(el('span', 'Kullanıcı girişi; dayanağı site doğrulamaz.'));
    v.geri.hidden = !girdi.elle[x.key] && !girdi.secim[x.key];
    const anahtar = JSON.stringify([x.kurOneri, eksikMi && x.neden, x.secenekler, girdi.secim[x.key], x.key === 'gv' && girdi.secim.rejim]);
    if (v.uyari.dataset.anahtar !== anahtar) {
      v.uyari.dataset.anahtar = anahtar; v.uyari.replaceChildren();
      if (eksikMi) v.uyari.append(el('p', x.neden));
      if (x.kurOneri) v.uyari.append(el('p', avroKurMetni(x.kurOneri)));
      if (eksikMi || x.kaynak === 'secim') for (const c of x.secenekler) {
        const b = dugme(c.metin ?? c.label + ' · %' + String(c.percent).replace('.', ','), '', () => { girdi.secim[x.key] = c.percent; if (x.key === 'gv') girdi.secim.rejim = c.id ?? ''; delete girdi.elle[x.key]; ciz(); });
        b.setAttribute('aria-pressed', String(girdi.secim[x.key] === c.percent && (!c.id || !girdi.secim.rejim || girdi.secim.rejim === c.id))); v.uyari.append(b);
      }
      if (eksikMi && !/^Özel ÖTV için gir|Hesap için gir|için önce diğer/.test(x.neden)) v.uyari.append(dugme('Uygulanmıyor: 0 TL', '', () => { girdi.elle[x.key] = { tutar: '0' }; ciz(); }, x.ad + ' uygulanmıyor, 0 TL yaz'));
    }
    v.uyari.hidden = !v.uyari.childElementCount;
    return v.kap;
  });
  const kap = $('vergiler');
  if (dugumler.length !== kap.childElementCount || dugumler.some((n, i) => kap.children[i] !== n)) kap.replaceChildren(...dugumler);
}

// ---------- Geçen yılın oranları (yalnız yeni yılın verisi yokken) ----------
function gecenCiz() {
  const g = sonuc.gecen, acik = Boolean(g && girdi.gecenYil);
  $('gecen-yil').hidden = !g;
  $('gecen-yil-dugme').textContent = acik ? GECEN_YIL + ' oranlarını kaldır' : GECEN_YIL + ' oranlarıyla doldur';
  $('gecen-yil-not').textContent = acik ? gecenYilUyarisi(girdi.tarih) + (g.eksik.length ? ' Elle yaz: ' + g.eksik.join(', ') + '.' : '') : '';
}
$('gecen-yil-dugme').addEventListener('click', () => { girdi.gecenYil = !girdi.gecenYil; ciz(); });

// Hedef girilince aynı formda CIF ve vergiler görünür. Ön hesap, elle girilen
// kıymeti ve teslim şeklini ezmez; normal kalem kayıtlarına da aktarılmaz.
const cifHedef = $('cif-hedef'), cifDurum = $('cif-onhesap-durum');
const hedeftenHesap = () => Boolean(cifHedef.value.trim());
function cifGirdi(kiymet = '') {
  return { ...girdi, kiymet, doviz: 'TL', kur: '', esas: 'CIF', giris: 'toplam', navlun: '', sigorta: '', masrafYok: false };
}
function cifHesapCiz(aktif, onlem) {
  cifDurum.hidden = !aktif;
  form.classList.toggle('hedeften-hesap', aktif);
  f.kiymet.readOnly = aktif;
  f.doviz.disabled = aktif;
  for (const n of ['esas', 'giris']) for (const radio of f[n]) radio.disabled = aktif;
  const tur = aktif ? cifGirdi() : girdi;
  f.doviz.value = tur.doviz; f.esas.value = tur.esas; f.giris.value = tur.giris;
  $('kiymet-etiket').textContent = aktif ? 'CIF ön hesabı' : 'Kıymet';
  if (!aktif) {
    if (document.activeElement !== f.kiymet) f.kiymet.value = girdi.kiymet;
    return { sonuc: hesapla(girdi) };
  }
  let s, mesaj = '';
  try {
    cifGirdiDogrula(girdi);
    if (onlem.olasi) throw new Error('Bu GTİP’te ek ticaret önlemi olabilir. Önlem netleşmeden CIF hesaplanmaz.');
    if (tpsaHata || !tpsa) throw new Error(tpsaHata ? 'Ticaret önlemleri kontrol edilemedi. CIF hesaplanmadı.' : 'Ticaret önlemleri yükleniyor.');
    s = toplamdanCif(girdi, cifHedef.value.trim(), hesapla);
    mesaj = s.fark === 0n ? 'Girilen toplamla eşleşti.' :
      'En yakın toplam: ' + tl(s.gerceklesen) + '. Yuvarlama farkı: ' + tl(s.fark < 0n ? -s.fark : s.fark) + '.';
  } catch (e) { mesaj = e.message; }
  const kiymet = s ? asTl(s.cif) : '';
  if (f.kiymet.value !== kiymet) f.kiymet.value = kiymet;
  if (cifDurum.textContent !== mesaj) cifDurum.textContent = mesaj;
  return { sonuc: hesapla(cifGirdi(kiymet)), bulundu: Boolean(s) };
}

// ---------- Canlı çizim ----------
let kuleOnce = '';
function ciz() {
  const aktif = hedeftenHesap(), onlem = onlemler(girdi);
  const { sonuc: s, bulundu } = cifHesapCiz(aktif, onlem);
  sonuc = s;
  const oz = s.ozel, doviz = aktif ? 'TL' : girdi.doviz;
  onlemCiz(onlem);
  haneCiz();
  $('kur-alani').hidden = doviz === 'TL'; $('kur-ad').textContent = doviz;
  $('fob-alan').hidden = aktif || girdi.esas !== 'FOB';
  f.navlun.disabled = f.sigorta.disabled = girdi.masrafYok;
  const kiymetHata = s.hatalar.find(h => h.alan === 'kiymet' || h.alan === 'kur');
  $('kiymet-not').textContent = kiymetHata ? kiymetHata.metin : s.kiymet.aciklama ? s.kiymet.aciklama + ' = ' + asTl(cents(s.kiymet.tl)) + ' TL' : '';
  $('kiymet-not').classList.toggle('hata', Boolean(kiymetHata));
  f.kiymet.setAttribute('aria-invalid', String(kiymetHata?.alan === 'kiymet'));

  // Özel ÖTV alanları yalnız GTİP gerektiriyorsa
  const sig = oz.tur === 'sigara', icki = ['bira', 'alkol'].includes(oz.tur), tutun = oz.tur === 'tutun', b = oz.satir?.birim;
  $('ozel-alan').hidden = !(sig || icki || tutun);
  $('ozel-baslik').textContent = sig ? 'Sigara: ÖTV ölçüleri' : icki ? 'Alkollü içki: ÖTV ölçüleri' : 'Tütün mamulü: ÖTV ölçüleri';
  const olculer = { paket: (sig && girdi.birim !== 'adet') || (sig && girdi.psfTuru === 'paket'), karton: sig && girdi.birim === 'karton', hacim: icki && girdi.birim !== 'litre', derece: icki && b !== 'litre',
    miktar: (sig && !['adet', 'paket', 'karton'].includes(girdi.birim)) || (tutun && b && !(b === girdi.birim || (b === 'gram' && girdi.birim === 'kg'))), psf: sig || (tutun && Number(oz.satir?.oran) > 0) };
  for (const x of document.querySelectorAll('[data-ozel]')) x.hidden = !olculer[x.dataset.ozel];
  $('vergi-miktar-ad').textContent = sig ? 'Toplam sigara adedi' : b === 'adet' ? 'Toplam adet' : 'Net gram';
  f.psfTuru.hidden = !sig;
  const cok = oz.satirlar?.length > 1;
  $('ozel-secim').replaceChildren(...(cok ? oz.satirlar : []).map(x => { const d = dugme(x.ad.replace('Tütün yerine geçen maddelerden yapılmış ', ''), '', () => { girdi.ozelSecim = x.secim; ciz(); }); d.setAttribute('aria-pressed', String(girdi.ozelSecim === x.secim)); return d; }));
  $('ozel-not').textContent = oz.satir ? 'III sayılı liste ' + oz.satir.gtip + ': ' + ucuncuListeMetni(oz.satir) : '';
  // Maktu ya da bileşik gümrük vergisinin ölçüleri. Alkol derecesi özel ÖTV alanında soruluyorsa ikinci kez sorulmaz.
  const og = s.ozgul;
  $('ozgul-alan').hidden = !og;
  if (og) {
    $('ozgul-olcu-ad').textContent = og.olcuAdi; f.gvOlcu.placeholder = og.olcuHazir.replace('.', ',');
    $('ozgul-derece').hidden = !og.derece || (olculer.derece && !girdi.gvDerece);
    f.gvKur.placeholder = doviz === 'EUR' && girdi.kur ? 'kıymetin kuru' : '';
    $('ozgul-not').textContent = 'Gümrük vergisi ' + og.metin + '.';
  }
  // Tarım payı alanları yalnız işlenmiş tarım ürününde ve pay alınıyorsa
  const tp = s.tarim, pay = tp?.pay, tpAcik = Boolean(pay && !pay.sifir && !['elle', 'secim'].includes(s.satirlar.find(x => x.key === 'emy')?.kaynak));
  $('tarim-alan').hidden = !tpAcik;
  if (tpAcik) {
    const eurKur = doviz === 'EUR' && girdi.kur;
    f.tpKur.placeholder = eurKur ? 'kıymetin kuru' : '';
    const sart = tarimPayiSarti(tp), anahtar = JSON.stringify(sart);
    $('tarim-sart').hidden = !sart;
    if (f.tpSart.dataset.anahtar !== anahtar) {
      f.tpSart.dataset.anahtar = anahtar;
      f.tpSart.replaceChildren(new Option('Seç', ''), ...(sart?.secenekler ?? []).map(x => new Option(x.ad, x.deger)));
    }
    f.tpSart.value = sart?.secenekler.some(x => x.deger === girdi.tpSart) ? girdi.tpSart : '';
    for (const x of document.querySelectorAll('[data-tarim="bilesim"]')) x.hidden = !pay.tablo;
    $('tarim-not').textContent = 'Tarım payı ' + payMetni(pay) + (tp.kod ? ' · bileşim kodu ' + tp.kod : '') + '.' + (pay.tablo ? ' Oranlar ağırlıkça %; tahlil raporundan. Kod biliniyorsa oran gerekmez.' : '');
  }
  avroKuru('gvKur', Boolean(og)); avroKuru('tpKur', tpAcik);
  if (sonuc !== s) return; // Kur alanı değişti, ekran yeni sonuçla çizildi.
  $('altin-alan').hidden = oz.tur !== 'altin';
  $('kulce-alan').hidden = girdi.kdvDusumsuz;
  for (const x of document.querySelectorAll('[data-kulce]')) x.setAttribute('aria-pressed', String((x.dataset.kulce === 'dusumsuz') === girdi.kdvDusumsuz));
  const ek = kapsam12210(rakam(girdi.gtip), girdi.tarih, girdi.mense);
  const eski = kontrol11799(rakam(girdi.gtip), girdi.tarih, girdi.mense);
  $('ab-gelis').hidden = !(ek || eski) || !girdi.atr;
  $('ab-karar').textContent = eski ? '2018/11799' : '12210';
  $('kaynak-11799').hidden = !eski;
  $('kaynak-11799').href = kaynak11799.url;
  $('kaynak-12210').hidden = !ek;
  $('kaynak-12210').href = kaynak12210.url;
  $('belge-not').textContent = !girdi.mense ? 'Belge, menşe ülke seçilince seçilir.' : s.belgeNotu || '';
  $('ek-ozet').textContent = [girdi.mense || 'Diğer Ülkeler', belgeMetni(girdi), girdi.tarih ? girdi.tarih.split('-').reverse().join('.') : 'tarih yok'].filter(Boolean).join(' · ');

  gecenCiz();
  vergiCiz();
  const ek2 = girdi.ikiKat;
  $('deger').textContent = s.tamam ? tl(s.deger) : '—';
  $('vergi-toplam').textContent = 'Vergi toplamı: ' + tl(aktif ? bulundu ? s.toplam : null : s.ikiKat ? s.ikiKat.toplam / 2n : null);
  const d = $('durum'), hata = s.hatalar.find(h => !['kiymet', 'kur'].includes(h.alan));
  d.className = 'durum ' + (s.tamam ? (onlem.var || s.gecenAlanlar || s.kurOnHesap ? 'd-eksik' : 'd-tamam') : s.kiymet.tl || hata ? 'd-eksik' : 'd-bekle');
  const durumMetni = aktif ? (bulundu ? 'Gümrüklenmiş değerden ön hesap' : 'CIF ön hesabı bekliyor') : hata ? hata.metin : s.tamam ? (onlem.var ? (s.kurOnHesap ? AVRO_ON_HESAP + '; ek önlem hesaba girmedi' : 'Vergiler belirli; ek önlem hesaba girmedi') : s.kurOnHesap ? AVRO_ON_HESAP + (s.gecenAlanlar ? '; ' + GECEN_YIL + ' oranları kullanıldı' : '') : s.gecenAlanlar ? GECEN_YIL + ' oranlarıyla hesaplandı' : 'Bütün vergiler belirli') : !s.kiymet.tl ? 'GTİP ve kıymet girince hesaplanır' : 'Eksik: ' + s.eksik.map(e => e.ad).join(', ');
  if (d.textContent !== durumMetni) d.textContent = durumMetni;
  $('cubuk-ad').textContent = s.tamam ? (aktif ? 'Gümrüklenmiş değer · ön hesap' : s.kurOnHesap ? 'Ön hesap · avro kuru doğrulanmadı' : 'Gümrüklenmiş değer') : s.bilinen !== null ? 'Eksik var · bulunan vergi' : 'Gümrüklenmiş değer';
  $('cubuk-deger').textContent = s.tamam ? tl(s.deger) : s.bilinen !== null ? tl(s.bilinen) : '—';

  const ik = $('iki-kat-sonuc'); ik.hidden = !ek2;
  if (ek2) {
    ik.replaceChildren();
    if (!s.ikiKat) ik.append(el('p', (s.satirlar.find(x => x.key === 'culture')?.tutar ?? 0n) > 0n
      ? 'Kültür kesintisi içeren normal ithalat hesabından GK 235/3 sonucu çıkarılmaz. İşleme özgü vergi tutarlarını ayrı değerlendir.'
      : 'İki kat tutar, bütün vergiler belirlenince görünür.'));
    else {
      ik.append(el('span', '235/3 toplamı (GV, İGV, ÖTV, KDV × 2)'), el('strong', tl(s.ikiKat.toplam)), el('small', 'Yalnız GV + İGV’nin iki katı: ' + tl(s.ikiKat.yalnizGvIgv) + '. KDV ve ÖTV’nin dahil olup olmadığı doktrinde tartışmalı; uygulamada hepsi iki kat alınır.'));
      if (s.ikiKat.disarida.length) ik.append(el('small', s.ikiKat.disarida.join(', ') + ' bu toplama girmedi; ayrıca değerlendir.'));
      const a = el('a', '235/3 koşullarını kontrol et'); a.href = '../yolcu/#g2353'; ik.append(a);
    }
  }
  $('notlar').replaceChildren(...s.notlar.map(n => el('li', n)));
  const kl = s.kiymet.tl ? katmanlar(s) : [], imza = kl.map(k => k.key + k.tutar).join();
  if (imza !== kuleOnce || !$('kule').firstChild) { kuleOnce = imza; kuleCiz($('kule'), kl); }
  $('kule').disabled = !kl.length;
  $('ekle').disabled = $('mobil-ekle').disabled = aktif;
  $('ekle').textContent = duzenlenen >= 0 ? 'Değişikliği kaydet' : 'Kalemi ekle';
  $('vazgec').hidden = duzenlenen < 0;
  sakla();
}

// ---------- Kalemler ----------
function bildir(metin, eylem, fn) {
  const b = $('bildirim'); clearTimeout(bildir.t);
  b.replaceChildren(el('span', metin)); if (eylem) b.append(dugme(eylem, '', () => { b.hidden = true; fn(); }));
  b.hidden = false; bildir.t = setTimeout(() => { b.hidden = true; }, 6000);
}
form.addEventListener('submit', e => {
  e.preventDefault();
  if (hedeftenHesap()) return;
  if (sonuc.hatalar.length) { bildir(sonuc.hatalar[0].metin); f[sonuc.hatalar[0].alan]?.focus?.(); return; }
  if (!sonuc.kiymet.tl) { bildir('Kalemi eklemek için kıymeti yaz.'); f.kiymet.focus(); return; }
  if (duzenlenen < 0 && kalemler.length >= LIMIT) { bildir('En fazla ' + LIMIT + ' kalem eklenebilir.'); return; }
  const g = structuredClone(girdi), yeni = duzenlenen < 0, i = yeni ? kalemler.push(g) - 1 : duzenlenen;
  if (!yeni) kalemler[i] = g;
  bildir((i + 1) + '. kalem ' + (yeni ? 'eklendi' : 'güncellendi') + (sonuc.tamam ? ': ' + tl(sonuc.deger) : '. Eksik: ' + sonuc.eksik.map(x => x.ad).join(', ')));
  yeniGirdi(); kalemCiz(i); f.ad.focus({ preventScroll: true });
});
function yeniGirdi() {
  cifHedef.value = '';
  // Tarih, menşe ve mod sonraki kalemde aynı kalır; yeniden yazmak gerekmez.
  const { tarih, tarihElle, mense, birim, giris, esas, doviz, kur } = girdi;
  duzenlenen = -1; girdi = { ...bosGirdi(tarihElle ? tarih : bugun()), tarihElle, mense, birim, giris, esas, doviz, kur, ikiKat: mod === 'gk235' };
  $('alt-kodlar').hidden = true; $('gtip-tanim').textContent = '';
  formaYaz(); ciz();
}
$('sifirla').addEventListener('click', () => { yeniGirdi(); f.ad.focus(); });
$('vazgec').addEventListener('click', () => { yeniGirdi(); kalemCiz(); });
function duzenle(i) {
  cifHedef.value = '';
  duzenlenen = i; girdi = structuredClone(kalemler[i]);
  if (girdi.mense) $('ek-alan').open = true;
  formaYaz(); ciz(); kalemCiz(); altKodlar(girdi.gtip); form.scrollIntoView({ block: 'start' }); f.kiymet.focus({ preventScroll: true });
}
function sil(i) {
  const [x] = kalemler.splice(i, 1);
  if (duzenlenen === i) yeniGirdi(); else if (duzenlenen > i) duzenlenen--;
  kalemCiz(); bildir((i + 1) + '. kalem silindi.', 'Geri al', () => { kalemler.splice(i, 0, x); if (duzenlenen >= i) duzenlenen++; kalemCiz(); });
}
const matrahYaz = m => /^\d+[.,]\d{2}$/.test(m) ? asTl(cents(m)) + ' TL' : m;
const hucre = (metin, etiket, cls = 'sayi') => { const td = el('td', metin, cls); td.dataset.ad = etiket; return td; };
function kalemCiz(yeni = -1) {
  const govde = $('kalem-tablo').tBodies[0], sonuclar = kalemler.map(hesapla), t = genelToplam(sonuclar);
  $('kalem-tablo').hidden = !kalemler.length; $('kalem-bos').hidden = Boolean(kalemler.length);
  $('kalemler-baslik').textContent = kalemler.length ? 'Kalemler (' + kalemler.length + ')' : 'Kalemler';
  for (const id of ['kemt-aktar', 'yazdir', 'hepsini-sil']) $(id).disabled = !kalemler.length;
  govde.replaceChildren(...sonuclar.map((s, i) => {
    const g = kalemler[i], tr = el('tr'), n = key => { const x = s.satirlar.find(y => y.key === key); return !x || x.tutar === null ? (ANA_VERGILER.includes(key) ? '?' : '') : x.tutar === 0n ? '-' : asTl(x.tutar); };
    tr.className = [s.tamam ? '' : 'eksik', i === yeni ? 'yeni' : '', i === duzenlenen ? 'duzenleniyor' : ''].filter(Boolean).join(' ');
    const esya = el('td', '', 'esya'); esya.append(el('strong', g.ad || 'Adsız eşya'), el('small', [g.gtip || 'GTİP yok', g.miktar + ' ' + g.birim, g.mense, belgeMetni(g)].filter(Boolean).join(' · ')));
    if (!s.tamam) esya.append(el('small', 'Eksik: ' + s.eksik.map(x => x.ad).join(', '), 'eksik-not'));
    if (s.gecenAlanlar) esya.append(el('small', gecenYilUyarisi(g.tarih), 'eksik-not'));
    if (s.kurOnHesap) esya.append(el('small', AVRO_ON_HESAP, 'eksik-not'));
    if (onlemler(g).var) esya.append(el('small', 'Damping veya korunma önlemi var; hesaba girmedi', 'eksik-not'));
    const digerKeys = ['emy', 'trt', 'culture', 'otherTax'], dg = digerKeys.map(k => s.satirlar.find(x => x.key === k)).filter(Boolean), dgT = dg.reduce((a, x) => a + (x.tutar ?? 0n), 0n);
    const deger = hucre(s.tamam ? asTl(s.deger) : '—', 'Gümrüklenmiş değer', 'sayi gd'); if (g.ikiKat && s.ikiKat) deger.append(el('small', '235/3: ' + asTl(s.ikiKat.toplam)));
    const is = el('td', '', 'islem no-print');
    is.append(dugme('Düzenle', '', () => duzenle(i), (i + 1) + '. kalemi düzenle'), dugme('Çoğalt', '', () => { kalemler.splice(i + 1, 0, structuredClone(g)); kalemCiz(i + 1); }, (i + 1) + '. kalemi çoğalt'), dugme('Sil', '', () => sil(i), (i + 1) + '. kalemi sil'));
    tr.append(el('td', String(i + 1), 'no'), esya, hucre(s.kiymet.tl ? asTl(s.cif ?? cents(s.kiymet.tl)) : '—', s.cif === null ? 'Kıymet (ön hesap)' : 'CIF kıymet'), hucre(n('gv'), 'GV'), hucre(n('igv'), 'İGV'), hucre(n('otvTotal'), 'ÖTV'), hucre(n('kdv') + (s.onHesap ? ' *' : ''), 'KDV'),
      hucre(dg.some(x => x.tutar === null) ? '?' : dgT ? asTl(dgT) : '-', 'Diğer'), hucre(s.bilinen === null ? '—' : asTl(s.bilinen), s.tamam ? 'Toplam vergi' : 'Bulunan vergi'), deger, is);
    return tr;
  }));
  const ayak = $('kalem-tablo').tFoot; ayak.replaceChildren();
  if (kalemler.length) {
    const tr = el('tr'), v = t.vergiler, y = n => n ? asTl(n) : '-';
    const bas = el('th', 'Genel toplam'); bas.colSpan = 2; bas.scope = 'row';
    const gd = hucre(t.kesin ? asTl(t.deger) : '—', 'Gümrüklenmiş değer', 'sayi gd'); if (t.kesin && sonuclar.every((s, i) => kalemler[i].ikiKat && s.ikiKat)) gd.append(el('small', '235/3: ' + asTl(t.ikiKat)));
    tr.append(bas, hucre(y(t.cif), 'CIF kıymet'), hucre(y(v.gv), 'GV'), hucre(y(v.igv), 'İGV'), hucre(y(v.otvTotal), 'ÖTV'), hucre(y(v.kdv), 'KDV'), hucre(y(v.emy + v.trt + v.culture + v.otherTax), 'Diğer'), hucre(y(t.vergi), t.kesin ? 'Toplam vergi' : 'Bulunan vergi'), gd, el('td', '', 'no-print bos-hucre'));
    ayak.append(tr);
  }
  const kurlu = sonuclar.filter(s => s.kurOnHesap).length;
  $('genel-not').textContent = (!kalemler.length || t.kesin ? '' : t.eksik + ' kalemde bilgi eksik. Genel gümrüklenmiş değer, eksikler tamamlanınca yazılır; “?” sıfır değildir.' + (sonuclar.some(s => s.onHesap) ? ' * KDV külçe düşümü yapılmadan ön hesaplandı.' : '')) + (kurlu ? ' ' + kurlu + ' kalemde ön hesap var: avro kuru doğrulanmadı, genel toplam kesin değildir.' : '');
  baskiCiz(sonuclar); sakla();
}
function baskiCiz(sonuclar) {
  $('baski-tarih').textContent = 'Hesap tarihi: ' + bugun().split('-').reverse().join('.') + ' · Tutarlar TL';
  $('baski-ayrinti').replaceChildren(el('h2', 'Matrah, oran ve dayanak dökümü'), ...sonuclar.map((s, i) => {
    const a = el('article'), g = kalemler[i]; a.append(el('h3', (i + 1) + '. ' + (g.ad || 'Eşya') + (g.gtip ? ' · ' + g.gtip : '') + ' · vergiye esas tarih ' + g.tarih.split('-').reverse().join('.') + (g.mense ? ' · menşe ' + [g.mense, belgeMetni(g) || 'belge yok'].join(' · ') : '')));
    const ul = el('ul'); for (const x of s.satirlar) ul.append(el('li', x.ad + ': ' + (x.tutar === null ? 'belirlenmedi' : asTl(x.tutar) + ' TL') + [x.oranMetni, x.matrah && 'matrah ' + matrahYaz(x.matrah), x.tutar === null ? x.neden : x.dayanak || KAYNAK[x.kaynak], x.not, x.kurOneri && avroKurMetni(x.kurOneri)].filter(Boolean).map(v => ' · ' + v).join('')));
    for (const x of onlemler(g).satirlar) ul.append(el('li', x.ad + (x.durum === 'var' ? ' var; bu hesaba girmedi.' : ' olabilir; kontrol edilmeli.')));
    a.append(ul); return a;
  }));
}
$('yazdir').addEventListener('click', () => window.print());
$('hepsini-sil').addEventListener('click', () => { const eski = kalemler; kalemler = []; if (duzenlenen >= 0) yeniGirdi(); kalemCiz(); bildir('Liste temizlendi.', 'Geri al', () => { kalemler = eski; kalemCiz(); }); });
// KEMT’te menşe yok: ülke seçilmiş kalemler Diğer Ülkeler oranıyla yeniden hesaplanıp geçer. Tutar değişeceği için önce haber verilir.
$('kemt-aktar').addEventListener('click', () => {
  const ulkeli = kalemler.filter(k => k.mense).length;
  if (ulkeli) bildir(ulkeli + ' kalemde menşe seçili. KEMT’e Diğer Ülkeler oranıyla geçecek; tutar değişebilir.', 'Aktar', () => kemteAktar());
  else kemteAktar();
});
const satirAnahtari = r => JSON.stringify([r.description, rakam(r.gtip), r.quantity, r.unit, r.cif, r.tax]);
function kemteAktar(tekrarOnayli = false) {
  const sonuclar = kalemler.map(g => hesapla({ ...g, mense: '' })), i = sonuclar.findIndex((s, n) => !s.tamam || !kalemler[n].ad.trim());
  if (i >= 0) { bildir((i + 1) + '. kalem aktarılamaz: ' + (sonuclar[i].tamam ? 'eşya adı eksik.' : 'eksik ' + sonuclar[i].eksik.map(x => x.ad).join(', ') + '.'), 'Kalemi aç', () => duzenle(i)); return; }
  try {
    const t = readDraft() ?? { rows: [], direction: 'İthalat', bankOpen: false, noteOpen: false, fields: {}, dialog: null, cart: null };
    if (t.direction === 'İhracat' && t.rows.length) throw new Error('KEMT belgesi ihracat yönünde; önce o belgeyi tamamla veya temizle.');
    if (t.rows.length + kalemler.length > LIMIT) throw new Error('KEMT belgesinde en fazla ' + LIMIT + ' kalem olabilir.');
    const yeni = sonuclar.map((s, n) => { const r = kemtSatiri(s); if (s.gecenAlanlar) r._savedCalc.gecenYil = gecenYilKaydi(kalemler[n].gtip, kalemler[n].tarih, s.gecenAlanlar); return r; }), var_ = new Set(t.rows.map(satirAnahtari)), ayni = yeni.filter(r => var_.has(satirAnahtari(r))).length;
    if (ayni && !tekrarOnayli) { bildir(ayni + ' kalem KEMT belgesinde zaten var. Aktarırsan ikinci kez eklenir.', 'Yine de aktar', () => kemteAktar(true)); return; }
    saveDraft({ ...t, direction: 'İthalat', dialog: null, rows: [...t.rows, ...yeni] });
    location.href = '../kemt/';
  } catch (e) { bildir(e.message); }
}

// ---------- Vergi dağılımı penceresi ----------
$('kule').addEventListener('click', () => {
  const kl = katmanlar(sonuc), t = kl.reduce((a, k) => a + k.tutar, 0n), cizim = el('div', '', 'buyuk-kule'), tablo = el('table'), g = el('tbody');
  kuleCiz(cizim, kl, { genislik: 132, yukseklik: 260 });
  for (const k of [...kl].reverse()) { const tr = el('tr'), th = el('th', k.ad); th.scope = 'row'; th.style.setProperty('--renk', RENK[k.key]); const cubuk = el('td', '', 'cubuk'); const c = el('i'); c.style.cssText = `--renk:${RENK[k.key]};width:${Math.max(1, pay(k.tutar, t))}%`; cubuk.append(c); tr.append(th, cubuk, el('td', '%' + pay(k.tutar, t).toLocaleString('tr-TR', { maximumFractionDigits: 1 })), el('td', tl(k.tutar))); g.append(tr); }
  tablo.append(g);
  $('dagilim-govde').replaceChildren(cizim, tablo, el('p', (sonuc.tamam ? 'Gümrüklenmiş değer: ' : 'Eksik vergi var. Kıymet ve bulunan vergiler: ') + tl(t), 'dagilim-toplam'), ...(sonuc.kurOnHesap ? [el('p', AVRO_ON_HESAP + '.')] : []), el('p', 'Katmanlar alttan üste matrah sırasıyla dizilir: her vergi, altındaki tutarların üzerine kurulur.', 'muted'));
  $('dagilim').showModal();
});
$('dagilim-kapat').addEventListener('click', () => $('dagilim').close());
$('dagilim').addEventListener('click', e => { if (e.target === $('dagilim')) $('dagilim').close(); });

// ---------- Saklama ve açılış ----------
function sakla() { try { sessionStorage.setItem(ANAHTAR, JSON.stringify({ v: 1, girdi, mod, kalemler, duzenlenen })); } catch {} }
for (const u of ULKELER) f.mense.append(new Option(u.ad, u.ad));
try {
  const k = JSON.parse(sessionStorage.getItem(ANAHTAR) ?? 'null');
  if (k?.v === 1 && Array.isArray(k.kalemler) && k.kalemler.length <= LIMIT) {
    const tam = g => ({ ...bosGirdi(bugun()), ...g, elle: g.elle ?? {}, secim: g.secim ?? {}, kulce: { gram: '', milyem: '', fiyat: '', ...g.kulce } });
    kalemler = k.kalemler.map(tam); girdi = tam(k.girdi); mod = k.mod ?? 'genel'; duzenlenen = Number.isInteger(k.duzenlenen) && k.duzenlenen < kalemler.length ? k.duzenlenen : -1;
  }
} catch {}
// Elle yazılmamış tarih eski günde kalmaz: sayfa açılınca ve sekmeye dönülünce bugüne gelir. Listedeki kalemlerin tarihi değişmez.
function tarihTazele() {
  if (girdi.tarihElle || duzenlenen >= 0 || girdi.tarih === bugun()) return false;
  girdi.tarih = bugun(); girdi.secim = {}; girdi.belgeOnay = false; return true;
}
tarihTazele();
const q = new URLSearchParams(location.search);
if (q.has('gtip') || q.has('kiymet') || q.has('ad')) {
  const d = rakam(q.get('gtip')).slice(0, 12);
  Object.assign(girdi, { ...bosGirdi(validDate(q.get('date')) ? q.get('date') : bugun()), tarihElle: validDate(q.get('date')), ad: (q.get('ad') ?? '').slice(0, 300), gtip: d.length >= 4 ? gtipDisplay(d) : '', kiymet: (q.get('kiymet') ?? '').slice(0, 24),
    ...Object.fromEntries(['miktar', 'birim', 'hacim', 'derece'].filter(k => q.get(k)).map(k => [k, q.get(k).slice(0, 24)])), ...(q.get('giris') === 'birim' ? { giris: 'birim' } : {}) }); duzenlenen = -1;
  history.replaceState(null, '', location.pathname + location.hash);
}
modSec(location.hash.slice(1) || mod);
kalemCiz();
if (girdi.gtip) altKodlar(girdi.gtip, true);
if (girdi.ad && !girdi.gtip) f.ad.dispatchEvent(new Event('input', { bubbles: true }));
tpsaYukle().then(v => { tpsa = v; }, () => { tpsaHata = true; }).then(() => { ciz(); kalemCiz(); });
for (const olay of ['visibilitychange', 'pageshow']) (olay === 'pageshow' ? window : document).addEventListener(olay, () => { if (!document.hidden && tarihTazele()) { formaYaz(); ciz(); } });
window.addEventListener('hashchange', () => modSec(location.hash.slice(1)));
