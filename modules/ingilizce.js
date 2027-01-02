// İngilizce bölümünün motoru: cevap karşılaştırma, aralıklı tekrar, beceri takibi, günlük plan, yazı denetimi, yedek. DOM ve ağ kullanmaz.
import { HAZIR, MESLEKI, SEVIYELER, UNITELER, uniteBul } from '../data/ingilizce/mufredat.js';

export const ANAHTAR = 'sawmua-ingilizce-v1', SURUM = 1;
/** Ünitenin kısa dersleri: [anahtar, ad, yaklaşık dakika, beceri]. Her biri tek başına bitirilebilir; vardiya arasında yarım kalan ders kaybolmaz. */
export const ADIMLAR = Object.freeze([['kelime', 'Kelimeler', 5, 'kelime'], ['dil', 'Dil bilgisi', 5, 'dil'], ['telaffuz', 'Telaffuz', 3, 'konus'], ['oku', 'Okuma', 5, 'oku'], ['dinle', 'Dinleme', 6, 'dinle'], ['konus', 'Konuşma', 6, 'konus'], ['yaz', 'Yazma', 6, 'yaz']]);
export const BECERILER = Object.freeze({ oku: 'Okuma', dinle: 'Dinleme', konus: 'Konuşma', yaz: 'Yazma' });
/** Konuşmada kişinin kendini değerlendirdiği başlıklar; telaffuz puanı üretilmez. */
export const OZ_BASLIK = Object.freeze({ telaffuz: 'Telaffuz', anlas: 'Anlaşılabilirlik', akici: 'Akıcılık', dil: 'Dil bilgisi', kelime: 'Kelime kullanımı' });
export const adimBul = a => ADIMLAR.find(x => x[0] === a);

// ---- Metin ve cevap
const duzTirnak = s => String(s ?? '').replace(/[’‘ʼ`´]/g, "'").replace(/[“”]/g, '"');
const SAYI = Object.fromEntries('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ').map((x, i) => [x, String(i)]));
const ACIK = [[/\b(don|doesn|isn|aren|can|won|didn|wasn)t\b/g, "$1't"], [/\bim\b/g, "i'm"], [/\b(what|where|that|she)s\b/g, "$1's"], [/\bcan't\b|\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/n't\b/g, ' not'], [/\bi'm\b/g, 'i am'], [/'re\b/g, ' are'], [/'ll\b/g, ' will'], [/'ve\b/g, ' have'], [/\b(i|you|he|she|we|they)'d like\b/g, '$1 would like'], [/\b(he|she|it|that|what|who|where|when|how|there|here)'s\b/g, '$1 is']];
/** Karşılaştırma biçimi: büyük harf, noktalama, kısaltma ve rakam farkı sonucu değiştirmez. */
export function sade(s) {
  let x = duzTirnak(s).replace(/İ/g, 'I').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  for (const [a, b] of ACIK) x = x.replace(a, b);
  return x.replace(/[^a-z0-9'£€$%.:/ -]/g, ' ').replace(/[.:](?!\d)/g, ' ').replace(/(^|\s)'|'(?=\s|$)/g, ' ').split(/\s+/).filter(x => x && x !== '-').map(w => SAYI[w] ?? w).join(' ');
}
/** Kabul edilen cevaplardan biriyle aynıysa doğru. Yalnız yazım ayrıntısı eksikse `not` döner; `harf` istenen alıştırmada büyük harf de aranır. */
export function cevapla(yazilan, kabul, { harf = false } = {}) {
  const y = duzTirnak(yazilan).trim().replace(/\s+/g, ' '); if (!y) return { dogru: false, not: '' };
  const es = kabul.find(k => sade(k) === sade(y)); if (es === undefined) return { dogru: false, not: '' };
  if (kabul.some(k => duzTirnak(k) === y)) return { dogru: true, not: '' };
  const k = duzTirnak(es), kucuk = [...k].some((c, i) => c !== y[i] && c.toLowerCase() === y[i]?.toLowerCase());
  if (harf && kucuk) return { dogru: false, not: 'Sözcükler doğru; büyük harfleri düzelt.' };
  const not = [];
  if (/^[A-Zİ]/.test(k) && /\s/.test(k) && /^[a-zı]/.test(y)) not.push('cümle büyük harfle başlar');
  if (/\bi\b/.test(y) && /\bI\b/.test(k)) not.push('“I” her zaman büyük yazılır');
  if (/\b(im|dont|doesnt|isnt|arent|cant|whats|wheres|thats|shes)\b/i.test(y)) not.push('kısaltmada kesme işareti kullanılır (I’m, don’t)');
  if (/[.?!]$/.test(k) && !/[.?!]$/.test(y)) not.push('cümlenin sonuna ' + (k.endsWith('?') ? 'soru işareti' : 'nokta') + ' konur');
  return { dogru: true, not: not.length ? 'Küçük düzeltme: ' + not.join(', ') + '.' : '' };
}
/** Sözcük sözcük karşılaştırma (dikte ve konuşma dökümü): [{ s, d: 'ayni' | 'eksik' | 'fazla' }]. */
export function farkBul(beklenen, yazilan) {
  const A = sade(beklenen).split(' ').filter(Boolean), B = sade(yazilan).split(' ').filter(Boolean), n = A.length, m = B.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), L = [];
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = A[i] === B[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  for (let i = 0, j = 0; i < n || j < m;) {
    if (i < n && j < m && A[i] === B[j]) { L.push({ s: A[i], d: 'ayni' }); i++; j++; } else if (j >= m || (i < n && T[i + 1][j] >= T[i][j + 1])) L.push({ s: A[i++], d: 'eksik' }); else L.push({ s: B[j++], d: 'fazla' });
  }
  return L;
}
export const sozcukler = s => duzTirnak(s).match(/[A-Za-zÀ-žİıŞşĞğ]+(?:'[a-z]+)?(?:-[A-Za-z]+)*/g) ?? [];
export const tohumla = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
/** Aynı tohum aynı sırayı verir: sayfa yenilenince şıklar yer değiştirmez. */
export function karistir(L, tohum) {
  const a = [...L]; let t = tohumla(tohum);
  for (let i = a.length - 1; i > 0; i--) { t = (Math.imul(t, 1103515245) + 12345) >>> 0; const j = Math.floor(t / 4294967296 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ---- Sözlük: önce ünitenin kendi kelimeleri (bağlamdaki anlam), sonra ortak sözlük
const govde = w => [w, ...w.endsWith("'s") ? [w.slice(0, -2)] : [], ...w.endsWith('ies') ? [w.slice(0, -3) + 'y'] : [], ...w.endsWith('es') ? [w.slice(0, -2)] : [], ...w.endsWith('s') ? [w.slice(0, -1)] : []];
export function anlamBul(soz, unite, sozluk) {
  const w = duzTirnak(soz).replace(/İ/g, 'i').toLowerCase(), ozel = unite?.oku?.sozluk ?? {};
  for (const g of govde(w)) {
    if (ozel[g]) return { soz: g, anlam: ozel[g][0], ornek: ozel[g][1] };
    const k = unite?.kelimeler?.find(x => duzTirnak(x[0]).toLowerCase() === g); if (k) return { soz: k[0], anlam: k[1], ornek: k[3], kart: k };
    if (Object.hasOwn(sozluk, g)) return { soz: g, anlam: sozluk[g][0], ornek: sozluk[g][1] };
  }
  return null;
}

// ---- Alıştırmalar: ünite verisinden tek biçimli liste. tur: sec (c[0] doğru), yaz, dikte, sirala
const soruCevir = (x, kimlik, beceri, ek = {}) => ({ kimlik, beceri, tur: x.c ? 'sec' : 'yaz', s: x.s, c: x.c, d: x.d, a: x.a, harf: !!x.harf, t: x.t, ...ek });
/** Türkçeden yazarken kelimenin yakın anlamlısı da doğrudur: merhaba → hello ya da hi. */
export const kabulEdilen = k => [k[0], ...(k[5]?.e ?? []).map(x => x.replace(/\s*\(.*\)/, ''))];
export function alistirmalar(u, bolum) {
  const k = (b, i) => `${u.id}/${b}/${i}`, ana = u.aksan === 'us' ? 'usk' : 'gbk';
  if (bolum === 'dil') return u.dil.alis.map((x, i) => soruCevir(x, k('dil', i), 'dil'));
  if (bolum === 'oku') return u.oku.soru.map((x, i) => soruCevir(x, k('oku', i), 'oku'));
  if (bolum === 'dinle') return u.dinle.soru.map((x, i) => soruCevir(x, k('dinle', i), 'dinle'));
  if (bolum === 'duyduklarin') return [
    ...(u.dinle.bosluk ?? []).map(([s, ...d], i) => { const tam = s.replace('___', d[0]), r = u.dinle.satir.find(x => x[1].toLowerCase().includes(tam.toLowerCase().replace(/[.?!]$/, ''))); return { kimlik: k('bosluk', i), beceri: 'dinle', tur: 'yaz', s, d, ses: r && [u.dinle.kisi[r[0]][1], r[1]], a: 'Cümlenin tamamı: ' + (r?.[1] ?? tam), bosluk: true }; }),
    ...u.dinle.dikte.map((m, i) => ({ kimlik: k('dikte', i), beceri: 'dinle', tur: 'dikte', s: 'Duyduğun cümleyi yaz.', d: [m], ses: [Object.values(u.dinle.kisi)[0][1], m], a: 'Doğrusu: ' + m }))];
  if (bolum === 'yaz') return [
    ...(u.yaz.sirala ?? []).map((m, i) => ({ kimlik: k('sirala', i), beceri: 'yaz', tur: 'sirala', s: 'Sözcükleri sıraya koy.', d: [m], a: 'Doğrusu: ' + m })),
    ...u.yaz.cumle.map((x, i) => ({ ...soruCevir(x, k('cumle', i), 'yaz'), ceviri: true }))];
  if (bolum === 'kulak') return (u.telaffuz?.cift ?? u.telaffuz?.harfCift ?? []).flatMap((c, i) => [0, 1].map(n => { const dogru = c[tohumla(u.id + i + n) % 2]; return { kimlik: k('kulak', i * 2 + n), beceri: 'dinle', tur: 'sec', s: 'Hangisini duydun?', c: [dogru, c[0] === dogru ? c[1] : c[0]], ses: [n ? 'usk' : 'gbk', dogru], a: u.telaffuz.cift ? `${c[0]} / ${c[1]}: ${c[2]}.` : `Harflerin okunuşu: ${c[2]}.`, ingilizce: true }; }));
  if (bolum === 'kelime') return u.kelimeler.flatMap((x, i) => i % 2 ? [{ kimlik: k('kelime', i), beceri: 'kelime', tur: 'yaz', s: x[1], d: kabulEdilen(x), a: `${x[3]} – ${x[4]}`, ceviri: true, kart: `${u.id}/${x[0]}` }] : [{ kimlik: k('kelime', i), beceri: 'kelime', tur: 'sec', s: x[0], c: [x[1], ...karistir(u.kelimeler.filter(y => y !== x).map(y => y[1]), u.id + i).slice(0, 2)], ses: [ana, x[0]], a: `${x[3]} – ${x[4]}`, kart: `${u.id}/${x[0]}` }]);
  return [];
}
const BOLUM = { dil: 'dil', oku: 'oku', dinle: 'dinle', bosluk: 'duyduklarin', dikte: 'duyduklarin', sirala: 'yaz', cumle: 'yaz', kulak: 'kulak', kelime: 'kelime' };
export const alistirmaBul = (u, kimlik) => alistirmalar(u, BOLUM[kimlik.split('/')[1]]).find(x => x.kimlik === kimlik) ?? null;

// ---- Gün hesabı
export const gunEkle = (g, n) => new Date(Date.parse(g + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const haftaBasi = g => gunEkle(g, -((new Date(g + 'T00:00:00Z').getUTCDay() + 6) % 7));

// ---- Aralıklı tekrar. Kart: { k: kutu, son: sıradaki gün, y: yanlış, n: bakılma }. Çok yanlış yapılan kelimenin aralığı kısalır.
export const ARALIK = Object.freeze([0, 1, 2, 4, 8, 16, 35, 75]);
export const yeniKart = gun => ({ k: 0, son: gun, y: 0, n: 0 });
export function kartIsle(kart, dogru, gun) {
  const k = dogru ? Math.min(kart.k + 1, ARALIK.length - 1) : 0, y = kart.y + (dogru ? 0 : 1);
  return { ...kart, k, y, n: kart.n + 1, son: gunEkle(gun, dogru ? Math.max(1, Math.round(ARALIK[k] * Math.max(.4, 1 - .12 * y))) : 0) };
}
/** Tekrar günü gelenler; en çok yanlış yapılan ve en çok geciken önce. */
export const gelenKartlar = (d, gun) => Object.entries(d.kart).filter(([, k]) => k.son <= gun).sort(([a, x], [b, y]) => y.y - x.y || x.son.localeCompare(y.son) || a.localeCompare(b)).map(([a]) => a);
/** Kutu ilerledikçe hatırlama zorlaşır: tanıma → dinleyip tanıma → boşluk doldurma → Türkçeden yazma. */
export const kartTuru = (kart, sesVar = true) => kart.k === 0 ? 'tani' : kart.k === 1 ? sesVar ? 'dinle' : 'tani' : kart.k % 2 ? 'yaz' : 'bosluk';
/** Örnek cümlede kelimenin yerini boş bırakır; cümlede aynen geçmiyorsa null. */
export function bosluga(kelime, ornek) {
  const i = duzTirnak(ornek).toLowerCase().search(new RegExp('\\b' + duzTirnak(kelime).toLowerCase().replace(/[^a-z ']/g, '.') + '\\b'));
  return i < 0 ? null : ornek.slice(0, i) + '_____' + ornek.slice(i + kelime.length);
}

// ---- Durum
export const bosDurum = () => ({ s: SURUM, seviye: null, hedef: { dk: 10, gun: 5 }, mesleki: true, tercih: { hiz: 1, aksan: 'karisik' }, test: null, ders: {}, beceri: {}, kart: {}, ozel: {}, yanlis: {}, yazi: {}, sure: {}, son: {}, oz: {} });
const GUN = /^\d{4}-\d\d-\d\d$/, nesne = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, say = (x, en = 1e6) => Number.isFinite(x) ? Math.min(Math.max(0, x), en) : 0, yazi = (x, n = 200) => typeof x === 'string' ? x.slice(0, n) : '';
const sec = (x, is) => Object.fromEntries(Object.entries(nesne(x)).slice(0, 5000).map(([k, v]) => [k, /^(__proto__|constructor|prototype)$/.test(k) || k.length > 80 ? undefined : is(v, k)]).filter(([, v]) => v !== undefined));
/** Bozuk ya da yabancı kaydı ayıklar; tanınmayan alan alınmaz. */
export function durumTemizle(x) {
  const b = bosDurum(); if (!x || typeof x !== 'object' || x.s !== SURUM) return b;
  const gunlu = (v, is) => GUN.test(v?.g) ? is(v) : undefined;
  return { ...b, seviye: SEVIYELER.some(s => s.id === x.seviye) ? x.seviye : null, mesleki: x.mesleki !== false,
    hedef: { dk: [10, 20, 30].includes(x.hedef?.dk) ? x.hedef.dk : 10, gun: Math.min(7, Math.max(1, Math.round(say(x.hedef?.gun)) || 5)) },
    tercih: { hiz: [.6, .8, 1, 1.2].includes(x.tercih?.hiz) ? x.tercih.hiz : 1, aksan: ['karisik', 'gb', 'us'].includes(x.tercih?.aksan) ? x.tercih.aksan : 'karisik' },
    test: gunlu(x.test, v => ({ g: v.g, baslangic: SEVIYELER.some(s => s.id === v.baslangic) ? v.baslangic : 'pa1', beceri: sec(v.beceri, (s, k) => k in BECERILER && (s === null || SEVIYELER.some(y => y.id === s)) ? s : undefined) })) ?? null,
    ders: sec(x.ders, (v, id) => uniteBul(id) || HAZIR.includes(id) ? sec(v, (a, k) => adimBul(k) && GUN.test(a?.g) ? { g: a.g, ...Number.isFinite(a.o) ? { o: Math.min(1, say(a.o)) } : {} } : undefined) : undefined),
    beceri: sec(x.beceri, v => ({ n: say(v?.n), d: say(v?.d), son: (Array.isArray(v?.son) ? v.son : []).filter(Number.isFinite).map(y => Math.min(1, say(y))).slice(-20) })),
    kart: sec(x.kart, v => GUN.test(v?.son) ? { k: Math.round(say(v.k, ARALIK.length - 1)), son: v.son, y: say(v.y), n: say(v.n) } : undefined),
    ozel: sec(x.ozel, v => yazi(v?.t) ? { t: yazi(v.t), o: yazi(v.o) } : undefined),
    yanlis: sec(x.yanlis, v => gunlu(v, y => ({ g: y.g, c: yazi(y.c), n: say(y.n) || 1, d: say(y.d, 1) }))),
    yazi: sec(x.yazi, v => gunlu(v, y => ({ g: y.g, ilk: yazi(y.ilk, 6000), son: yazi(y.son, 6000) }))),
    oz: sec(x.oz, (v, k) => k in OZ_BASLIK && Array.isArray(v) ? v.filter(Number.isFinite).map(y => Math.min(1, say(y))).slice(-10) : undefined),
    sure: sec(x.sure, (v, g) => GUN.test(g) ? say(v, 1440) : undefined),
    son: sec(x.son, (v, id) => SEVIYELER.some(s => s.id === id) ? gunlu(v, y => ({ g: y.g, gecti: y.gecti === true, oran: sec(y.oran, o => Math.min(1, say(o))) })) : undefined) };
}
export function durumOku(depo = globalThis.localStorage) { try { return durumTemizle(JSON.parse(depo.getItem(ANAHTAR) ?? 'null')); } catch { return bosDurum(); } }
export function durumYaz(d, depo = globalThis.localStorage) { try { depo.setItem(ANAHTAR, JSON.stringify(d)); return true; } catch { return false; } }
export const yedekYaz = (d, gun) => JSON.stringify({ tur: 'sawmua-ingilizce-yedek', gun, veri: d }, null, 1);
export function yedekOku(metin) {
  let x; try { x = JSON.parse(metin); } catch { throw new Error('Dosya okunamadı. İngilizce bölümünden indirdiğin .json yedeğini seç.'); }
  if (x?.tur !== 'sawmua-ingilizce-yedek' || x.veri?.s !== SURUM) throw new Error('Bu dosya İngilizce bölümünün yedeği değil ya da başka bir sürümden.');
  return durumTemizle(x.veri);
}

// ---- Kayıt işleme
/** Alıştırma sonucunu işler. `puan` 0–1; yanlış cevap defterde durur, iki ayrı doğru cevapla çıkar. */
export function sonucIsle(d, beceri, puan, { kimlik = null, cevap = '', gun } = {}) {
  const b = d.beceri[beceri] ??= { n: 0, d: 0, son: [] }; b.n++; if (puan >= 1) b.d++; b.son = [...b.son, puan].slice(-20);
  if (!kimlik) return d;
  const y = d.yanlis[kimlik];
  if (puan < 1) d.yanlis[kimlik] = { g: gun, c: String(cevap).slice(0, 200), n: (y?.n ?? 0) + 1, d: 0 };
  else if (y) { if (y.d >= 1) delete d.yanlis[kimlik]; else d.yanlis[kimlik] = { ...y, d: 1 }; }
  return d;
}
export const adimBitir = (d, id, adim, gun, oran) => { (d.ders[id] ??= {})[adim] = { g: gun, ...Number.isFinite(oran) ? { o: Math.round(oran * 100) / 100 } : {} }; return d; };
export const biten = (d, id) => ADIMLAR.filter(([a]) => d.ders[id]?.[a]).length;
export const uniteBitti = (d, id) => biten(d, id) === ADIMLAR.length;
export const sureEkle = (d, gun, dk) => { d.sure[gun] = Math.min(1440, Math.round(((d.sure[gun] ?? 0) + dk) * 10) / 10); return d; };
/** Haftalık hedef gün zincirine bağlı değildir: vardiyalı çalışan günleri dilediği gibi dağıtır. */
export function haftaDurumu(d, gun) {
  const bas = haftaBasi(gun), gunler = Array.from({ length: 7 }, (_, i) => gunEkle(bas, i)), dk = gunler.map(g => d.sure[g] ?? 0), toplam = Math.round(dk.reduce((a, b) => a + b, 0)), hedef = d.hedef.dk * d.hedef.gun;
  return { gunler, dk, toplam, hedef, oran: Math.min(1, toplam / hedef), calisilan: dk.filter(Boolean).length };
}

// ---- Yol ve plan
const SONLAR = SEVIYELER.map(s => s.id + '-son');
export const yol = () => SEVIYELER.flatMap(s => [...UNITELER.filter(u => u.seviye === s.id).map(u => u.id), s.id + '-son']).filter(id => HAZIR.includes(id));
/** Başlangıç seviyesinden sonra bitmemiş ilk hazır ünite; hazır ders kalmadıysa null. */
export function siradakiUnite(d) {
  const L = yol(), sira = SEVIYELER.findIndex(s => s.id === (d.seviye ?? 'pa1'));
  return L.find(id => SEVIYELER.findIndex(s => s.id === id.split('-')[0]) >= sira && (SONLAR.includes(id) ? !d.son[id.split('-')[0]]?.gecti : !uniteBitti(d, id))) ?? null;
}
export const seviyeDurumu = id => { const L = UNITELER.filter(u => u.seviye === id), h = L.filter(u => HAZIR.includes(u.id)).length; return { toplam: L.length, hazir: h, son: HAZIR.includes(id + '-son'), durum: h === L.length && HAZIR.includes(id + '-son') ? 'tamam' : h ? 'kismen' : 'yok' }; };
/** Dört becerinin ayrı görünümü. Konuşma ve serbest yazma kendi değerlendirmendir; ölçülmüş puan gibi sunulmaz. */
export function beceriOzeti(d) {
  return Object.keys(BECERILER).map(b => {
    const adimlar = ADIMLAR.filter(a => a[3] === b).map(a => a[0]), hazir = HAZIR.filter(id => !SONLAR.includes(id)), x = d.beceri[b], son = x?.son ?? [];
    return { b, ad: BECERILER[b], biten: hazir.reduce((n, id) => n + adimlar.filter(a => d.ders[id]?.[a]).length, 0), toplam: hazir.length * adimlar.length, n: x?.n ?? 0, oran: son.length >= 5 ? son.reduce((p, q) => p + q, 0) / son.length : null, olcum: b === 'konus' ? 'oz' : 'test', baslangic: d.test?.beceri?.[b] ?? null };
  });
}
/** En çok desteğe ihtiyacı olan beceri. Veri yetmiyorsa seviye testindeki fark, o da yoksa null. */
export function zayifBeceri(d) {
  const L = beceriOzeti(d), olculen = L.filter(x => x.oran !== null);
  if (olculen.length >= 2) { const s = [...olculen].sort((a, b) => a.oran - b.oran); if (s.at(-1).oran - s[0].oran >= .15) return s[0].b; }
  const no = s => s === null ? -1 : SEVIYELER.findIndex(x => x.id === s), t = L.filter(x => d.test && x.b in d.test.beceri).map(x => [x.b, no(d.test.beceri[x.b])]).sort((a, b) => a[1] - b[1]);
  return t.length >= 2 && t.at(-1)[1] > t[0][1] ? t[0][0] : null;
}
/** Günlük plan: süreye sığan işler [{ tur, ad, dk, yol, neden }]. Zayıf beceri varsa o adım öne alınır. */
export function gunlukPlan(d, dk, gun) {
  const P = []; let kalan = dk; const ekle = x => { P.push(x); kalan -= x.dk; };
  const gelen = gelenKartlar(d, gun).length, zayif = zayifBeceri(d), id = siradakiUnite(d);
  if (gelen) { const n = Math.min(gelen, Math.max(8, Math.round(dk * .8))); ekle({ tur: 'kart', ad: `${n} kelimeyi tekrar et`, dk: Math.max(2, Math.ceil(n / 5)), yol: '#/tekrar', neden: 'Tekrar günü geldi' }); }
  if (id && SONLAR.includes(id)) ekle({ tur: 'son', ad: SEVIYELER.find(s => s.id === id.split('-')[0]).ad + ' seviye sonu değerlendirmesi', dk: 20, yol: '#/son/' + id.split('-')[0], neden: 'Bu seviyenin dersleri bitti' });
  else if (id) {
    const acik = ADIMLAR.filter(([a]) => !d.ders[id]?.[a]), bas = acik.filter(a => a[0] === 'kelime'), on = zayif ? acik.filter(a => a[3] === zayif) : [];
    for (const a of [...new Set([...bas, ...on, ...acik])]) { if (kalan < a[2] - 1 && P.length) continue; ekle({ tur: 'ders', ad: `${uniteBul(id).ad}: ${a[1]}`, dk: a[2], yol: `#/ders/${id}/${a[0]}`, neden: a[3] === zayif ? BECERILER[zayif] + ' ağırlıklı çalışma' : 'Sıradaki ders' }); }
  }
  // Zayıf beceri için bitmiş ünitelerden ek çalışma
  if (zayif && kalan >= 5 && !P.some(x => x.neden.startsWith(BECERILER[zayif]))) { const eski = HAZIR.filter(x => !SONLAR.includes(x) && d.ders[x]?.[zayif]).sort((a, b) => d.ders[a][zayif].g.localeCompare(d.ders[b][zayif].g))[0]; if (eski) ekle({ tur: 'ek', ad: `${uniteBul(eski).ad}: ${BECERILER[zayif]} (yeniden)`, dk: 6, yol: `#/ders/${eski}/${zayif}`, neden: BECERILER[zayif] + ' ağırlıklı çalışma' }); }
  const m = d.mesleki && uniteBitti(d, 'a1-2') && MESLEKI.find(u => HAZIR.includes(u.id) && !uniteBitti(d, u.id));
  if (m && kalan >= 5) { const a = ADIMLAR.find(([x]) => !d.ders[m.id]?.[x]); ekle({ tur: 'mesleki', ad: `${m.ad}: ${a[1]}`, dk: a[2], yol: `#/ders/${m.id}/${a[0]}`, neden: 'Mesleki yol' }); }
  if (Object.keys(d.yanlis).length >= 3 && kalan >= 3) ekle({ tur: 'yanlis', ad: 'Yanlışlarından üçünü yeniden dene', dk: 3, yol: '#/yanlis', neden: 'Yanlış defteri' });
  return P;
}

// ---- Seviye tespit ve seviye sonu
export const GECER = .7;
/** Basamaklı test: basamakta 6 sorudan 4’ü doğruysa bir üsttekine geçilir. `basamak`: [{ seviye, oku: [0|1], dinle: [...], dil: [...] }]. */
export const basamakGecti = b => { const L = [...b.oku, ...b.dinle, ...b.dil]; return L.length > 0 && L.reduce((a, x) => a + x, 0) / L.length >= 2 / 3; };
export function yerlestir(basamaklar, oz = {}) {
  let n = 0; while (n < basamaklar.length && basamakGecti(basamaklar[n])) n++;
  const duzey = b => { let s = null; for (const x of basamaklar) { if (x[b].reduce((p, q) => p + q, 0) / x[b].length < .5) break; s = x.seviye; } return s; };
  return { baslangic: SEVIYELER[Math.min(n, SEVIYELER.length - 1)].id, hepsi: n >= SEVIYELER.length, beceri: { oku: duzey('oku'), dinle: duzey('dinle'), konus: oz.konus ?? null, yaz: oz.yaz ?? null } };
}
/** Kesin cevaplı dört bölümün her biri yüzde 70 olmalı; konuşma ve serbest yazma puanlanmaz, yapılmış olması aranır. */
export function seviyeSonucu(oran, { konus, serbest }) {
  const eksik = Object.entries(oran).filter(([, o]) => o < GECER).map(([k]) => k);
  return { gecti: !eksik.length && konus && serbest, eksik, yapilmayan: [!konus && 'konus', !serbest && 'serbest'].filter(Boolean) };
}

// ---- Yazı denetimi: kural tabanlıdır, puan vermez. Kesin bilinen kalıpları gösterir; bulmadığı hata olmadığı anlamına gelmez.
const FIIL = 'have go work live speak start finish like want get need know eat drink sleep come say make play study'.split(' ');
const TEKIL = 'key book room bag phone box day week bottle brother sister year shirt hotel bank pen watch street suitcase umbrella'.split(' ');
const SAYILMAZ = { informations: 'information', luggages: 'luggage', baggages: 'baggage', breads: 'bread', furnitures: 'furniture', advices: 'advice', moneys: 'money', homeworks: 'homework', equipments: 'equipment' };
const KELIME = [[/\b(i|we|they|you) very (like|love|want)\b/i, '“I very like” denmez: I like … very much.'], [/\b(know|knows) (english|turkish|german|french)\b/i, 'Dil bilmek “speak” ile anlatılır: I speak English.'], [/\bgo(es)? to home\b/i, '“Home” önüne “to” almaz: go home.'], [/\blisten(s)? (music|radio)\b/i, '“Listen” ardından “to” ister: listen to music.'], [/\bmarried with\b/i, '“Evli” için “married to” kullanılır.'], [/\b(make|do|eat)s? breakfast\b/i, 'Kahvaltı etmek: have breakfast. (“Make breakfast” hazırlamaktır.)'], [/\b(open|close)s? the (light|tv|television|computer)\b/i, 'Işık ve cihaz için: turn on / turn off.'], [/\bsay me\b/i, '“Bana söyle”: tell me.'], [/\bnear to the\b/i, '“Near” ardından “to” almaz: near the station.'], [/\b(i|we) want (a|an|some|the)\b/i, 'İstek bildirirken “I’d like …” daha kibardır.']];
const YANLIS_YAZIM = { becouse: 'because', becuse: 'because', tomorow: 'tomorrow', tommorow: 'tomorrow', adress: 'address', wich: 'which', recieve: 'receive', realy: 'really', beatiful: 'beautiful', freind: 'friend', frend: 'friend', collegue: 'colleague', colleage: 'colleague', restourant: 'restaurant', fourty: 'forty', ninty: 'ninety', wensday: 'Wednesday', saterday: 'Saturday', engeneer: 'engineer', hosbital: 'hospital', buisness: 'business', wellcome: 'welcome', brekfast: 'breakfast', kichen: 'kitchen', langauge: 'language', lugage: 'luggage', recept: 'receipt', reciept: 'receipt', untill: 'until', dont: 'don’t', doesnt: 'doesn’t', isnt: 'isn’t', cant: 'can’t', im: 'I’m' };
const BUYUK = 'monday tuesday wednesday thursday friday saturday sunday january february april june july august september october november december english turkish german french spanish italian arabic russian türkiye turkey germany france spain italy england canada'.split(' ');
export function yaziDenetle(metin, gorev = {}) {
  const t = duzTirnak(metin).trim(), R = { dil: [], kelime: [], yazim: [], akicilik: [], gorev: [] }, kucuk = t.toLowerCase(), W = sozcukler(t), w = W.map(x => x.toLowerCase());
  const cumle = t.replace(/([.!?])\s+/g, '$1\n').split(/\n+/).map(x => x.trim()).filter(x => /[a-z]/i.test(x)), ek = (k, m) => { if (!R[k].includes(m)) R[k].push(m); };
  const YARDIMCI = new Set('does did can could will would should must may might let lets make makes help see do to not'.split(' '));
  w.forEach((x, i) => {
    const s = w[i + 1], o = w[i - 1];
    if (x === 'i' && s === 'am' && FIIL.includes(w[i + 2])) ek('dil', `“I am ${w[i + 2]}” olmaz: “I ${w[i + 2]} …”. “Am” ile yalın fiil yan yana gelmez.`);
    if (['he', 'she', 'it'].includes(x) && (FIIL.includes(s) || s === 'do') && !YARDIMCI.has(o) && !/n't$/.test(o ?? '')) ek('dil', `“${x} ${s}”: he, she, it ile fiile -s gelir (${s === 'have' ? 'has' : s === 'go' || s === 'do' || s === 'finish' ? s + 'es' : s === 'study' ? 'studies' : s + 's'}).`);
    if (['he', 'she', 'it'].includes(x) && s === "don't") ek('dil', `“${x} don’t” yerine “${x} doesn’t”.`);
    if (['i', 'you', 'we', 'they'].includes(x) && ['has', 'is', 'goes', 'works'].includes(s) && !(x === 'i' && o === 'and')) ek('dil', `“${x === 'i' ? 'I' : x} ${s}” uyumsuz: I am / have, you, we, they are / have.`);
    if (/n't$/.test(x) && s === 'never') ek('dil', 'Çift olumsuz: “never” varken “don’t / doesn’t” kullanılmaz.');
    if (['have', 'has'].includes(x) && (/^\d+$/.test(s ?? '') || s in SAYI) && /^years?$/.test(w[i + 2] ?? '')) ek('dil', 'Yaş “have” ile değil “be” ile söylenir: He is ten (years old).');
    if (['is', 'am', 'are', "i'm", "he's", "she's"].includes(x) && /^(teacher|driver|engineer|officer|doctor|student|nurse)$/.test(s ?? '')) ek('dil', `Meslekten önce a / an gelir: ${/^[eao]/.test(s) ? 'an' : 'a'} ${s}.`);
    if (x === 'a' && /^[aeiou]/.test(s ?? '') && !/^(uni|use|usu|eu|one\b|uk\b)/.test(s)) ek('dil', `Ünlü sesten önce “an”: an ${s}.`);
    if (x === 'an' && /^[^aeiou]/.test(s ?? '') && !/^(hour|honest|x-ray|mp)/.test(s)) ek('dil', `“${s}” ünsüz sesle başlıyor: a ${s}.`);
    if ((x in SAYI && !['zero', 'one'].includes(x)) && TEKIL.includes(s)) ek('dil', `Birden büyük sayıdan sonra çoğul: ${x} ${s === 'box' || s === 'watch' ? s + 'es' : s + 's'}.`);
    if (x === 'this' && ['shoes', 'trousers', 'bags', 'books', 'keys', 'people'].includes(s)) ek('dil', `Çoğul adla “these”: these ${s}.`);
    if (x in SAYILMAZ) ek('dil', `“${x}” kullanılmaz; sayılmayan ad -s almaz: ${SAYILMAZ[x]}.`);
    if (x in YANLIS_YAZIM) ek('yazim', `“${W[i]}” → “${YANLIS_YAZIM[x]}”.`);
    if (BUYUK.includes(x) && /^[a-zü]/.test(W[i])) ek('yazim', `“${W[i]}” büyük harfle başlar: gün, ay, ülke ve dil adları.`);
    if (W[i] === 'i') ek('yazim', '“I” (ben) her zaman büyük yazılır.');
  });
  [...t.matchAll(/\b(\d+) ([a-z]+)\b/gi)].forEach(m => { if (+m[1] > 1 && TEKIL.includes(m[2].toLowerCase())) ek('dil', `Birden büyük sayıdan sonra çoğul: ${m[1]} ${/box|watch/i.test(m[2]) ? m[2] + 'es' : m[2] + 's'}.`); });
  for (const [r, m] of KELIME) if (r.test(kucuk)) ek('kelime', m);
  if (cumle.some(c => /^[a-zçğıöşü]/.test(c))) ek('yazim', 'Her cümle büyük harfle başlar.');
  if (cumle.length && !/[.!?:,)]$/.test(t) && !/\b(wishes|love|regards|thanks|thank you),?\s+[A-ZÇĞİÖŞÜ]\S*(\s[A-ZÇĞİÖŞÜ]\S*)?$/.test(t) && !/[.!?,]\s+[A-ZÇĞİÖŞÜ]\S*(\s[A-ZÇĞİÖŞÜ]\S*)?$/.test(t)) ek('yazim', 'Son cümlenin noktası eksik.');
  if (/\s[,.!?]/.test(t)) ek('yazim', 'Noktalama işaretinden önce boşluk bırakılmaz.');
  if (/[a-z],[a-z]/i.test(t)) ek('yazim', 'Virgülden sonra boşluk bırakılır.');
  const ilk = cumle.map(c => sozcukler(c)[0]?.toLowerCase()).filter(Boolean);
  if (ilk.some((x, i) => i >= 2 && x === ilk[i - 1] && x === ilk[i - 2])) ek('akicilik', `Art arda üç cümle “${W[w.indexOf(ilk.find((x, i) => i >= 2 && x === ilk[i - 1] && x === ilk[i - 2]))]}” ile başlıyor. Birini zaman ya da yer sözüyle başlatmayı dene.`);
  if ((gorev.enaz ?? 0) >= 25 && cumle.filter(c => !c.endsWith('?')).length >= 4 && !/\b(and|but|so|because|then|also|too|or)\b/i.test(t)) ek('akicilik', 'Cümleler birbirine bağlı değil. En az bir yerde and, but ya da then kullan.');
  if (gorev.enaz && W.length < gorev.enaz) ek('gorev', `${W.length} sözcük yazdın; bu görev için en az ${gorev.enaz} bekleniyor.`);
  for (const [ad, r] of gorev.gerek ?? []) if (!r.test(t) && !r.test(metin)) ek('gorev', `Şunu bulamadım: ${ad}.`);
  return { sozcuk: W.length, cumle: cumle.length, bulgu: R, toplam: Object.values(R).reduce((a, x) => a + x.length, 0) };
}

// ---- Ses ölçümü: yalnız süre ve duraklama. Telaffuz puanı değildir.
export function sesOlc(x, hz) {
  const p = Math.round(hz * .02), E = []; for (let i = 0; i + p <= x.length; i += p) { let t = 0; for (let j = i; j < i + p; j++) t += x[j] * x[j]; E.push(Math.sqrt(t / p)); }
  const enb = Math.max(...E, 0); if (enb < .008) return { sure: x.length / hz, konusma: 0, duraklama: 0, sessiz: true };
  const esik = Math.max(.006, enb * .08), dolu = E.map(e => e > esik), a = dolu.indexOf(true), b = dolu.lastIndexOf(true); let bos = 0, n = 0;
  for (let i = a; i <= b; i++) { if (!dolu[i]) { bos++; continue; } if (bos * .02 >= .4) n++; bos = 0; }
  return { sure: x.length / hz, konusma: (b - a + 1) * .02, duraklama: n, sessiz: false };
}
