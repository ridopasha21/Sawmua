// Bavul Röntgeni oyun kuralları: serbest metin cevabı, seçenekler, puan, sonuç raporu ve eğitim kartı (DOM’suz).
import { ESYA, GENEL, KATEGORI } from '../data/xray/esyalar.js';
import { EK9, GRUPLAR } from '../data/yolcu/esya.js';
import { esya, SEVIYE } from './xray-bavul.js';

// ——— Cevap denetimi
export const sade = m => m.toLocaleLowerCase('tr').replace(/[’']\S*/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('ı', 'i').replace(/[^a-z0-9]+/g, ' ').trim();
const DOLGU = new Set(['bu', 'bir', 'bence', 'sanirim', 'galiba', 'olabilir', 'gibi', 'sey', 'var', 'burada', 'tane', 'adet', 'herhalde', 'belki', 'sanki']);
const kelimeler = m => sade(m).split(' ').filter(k => k && !DOLGU.has(k));
const cogulsuz = k => k.length > 5 ? k.replace(/(lar|ler)(i|in)?$/, '') : k;
const ADLAR = new Map(); for (const e of ESYA) for (const a of [e.ad, e.ad.replace(/\(.*?\)/g, ''), ...e.kabul]) { const k = kelimeler(a).join(' '); if (!k) continue; if (!ADLAR.has(k)) ADLAR.set(k, new Set()); ADLAR.get(k).add(e.id); }
const GENELLER = new Map(Object.entries(GENEL).map(([k, v]) => [kelimeler(k).join(' '), v]));
/** Harf ekleme, silme, değiştirme ve yer değiştirme sayısı */
function uzaklik(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; }
/** Yazılan ad hangi eşyaları anlatıyor? Tam ad, sonunda ad geçen tamlama (“siyah cep telefonu”) ya da küçük yazım yanlışı. */
export function adCoz(metin) {
  const k = kelimeler(metin), tam = k.join(' '); if (!tam) return new Set(); if (ADLAR.has(tam)) return ADLAR.get(tam);
  const yalin = [...k.slice(0, -1), cogulsuz(k.at(-1))].join(' '); if (ADLAR.has(yalin)) return ADLAR.get(yalin);
  for (let i = 1; i < k.length; i++) { const son = k.slice(i).join(' '), s2 = yalin.split(' ').slice(i).join(' '); if (ADLAR.has(son)) return ADLAR.get(son); if (ADLAR.has(s2)) return ADLAR.get(s2); }
  let en = tam.length >= 9 ? 2 : tam.length >= 4 ? 1 : 0, bulunan = new Set(); if (!en || GENELLER.has(tam)) return bulunan;
  let iyi = en + 1; for (const [ad, ids] of ADLAR) { if (Math.abs(ad.length - tam.length) > en || ad.length < 4) continue; const u = uzaklik(tam, ad); if (u < iyi) { iyi = u; bulunan = new Set(ids); } else if (u === iyi && u <= en) for (const i of ids) bulunan.add(i); } return iyi <= en ? bulunan : new Set();
}
/** ids: dokunulan noktadaki eşyalar. durum: dogru, genel (doğru yolda ama belirsiz), yanlis, bos */
export function cevapla(metin, ids) {
  const k = kelimeler(metin).join(' '); if (!k) return { durum: 'bos' }; const c = adCoz(metin), id = ids.find(i => c.has(i)); if (id) return { durum: 'dogru', id };
  const g = GENELLER.get(k); if (g && ids.some(i => esya[i].kat === g)) return { durum: 'genel' }; return { durum: 'yanlis' };
}
/** Doğru ad ve ona benzeyenler. haric: aynı noktadaki öbür eşyalar yanıltıcı seçenek olmasın. */
export function secenekler(id, adet = 5, r = Math.random, haric = []) {
  const e = esya[id], yasak = new Set([id, ...haric]), kar = d => d.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const havuz = [...kar(e.benzer), ...kar(ESYA.filter(x => x.kat === e.kat).map(x => x.id)), ...kar(ESYA.map(x => x.id))].filter(i => !yasak.has(i) && yasak.add(i)); return kar([id, ...havuz.slice(0, adet - 1)]);
}

// ——— Puan
const TABAN = { kolay: 100, orta: 160, zor: 260 };
/** Bir eşyanın puanı: her yanlış %20, ipucu %30, seçenekle bilmek %35 düşürür; en az %20 kalır. */
export const esyaPuani = (seviye, { bildi, yanlis = 0, ipucu = 0, secenekli = false }) => bildi ? Math.round(TABAN[seviye] * Math.max(.2, 1 - yanlis * .2 - ipucu * .3 - (secenekli ? .35 : 0))) : 0;
/** Muafiyet kararının puanı. Kapsam dışı eşyayı bulmak oyunun asıl işidir, en çok onu kazandırır. */
export const kararPuani = (seviye, { karar, disinda }) => karar === undefined || karar !== disinda ? 0 : Math.round(TABAN[seviye] * (disinda ? 1.5 : .3));
export const UNVAN = Object.freeze([{ en: .95, ad: 'X-RAY USTASI', kod: 'ustad', simge: '👑' }, { en: .8, ad: 'KARTAL GÖZ', kod: 'bas', simge: '🦅' }, { en: .6, ad: 'KESKİN GÖZ', kod: 'uzman', simge: '🔎' }, { en: .35, ad: 'DİKKATLİ GÖZ', kod: 'stajyer', simge: '📘' }, { en: 0, ad: 'ACEMİ GÖZ', kod: 'yeni', simge: '🐣' }]);
/** kayit: her eşya için { id, bildi, yanlis, ipucu, secenekli, bakildi, sure, sorulur, disinda, karar }. karar: oyuncu kapsam dışı dediyse true. sure: toplam saniye, sinir: süreli oyunda toplam süre */
export function rapor(seviye, kayit, { sure = 0, sinir = 0 } = {}) {
  const dogru = kayit.filter(k => k.bildi), yanlis = kayit.filter(k => !k.bildi && k.yanlis), bos = kayit.filter(k => !k.bildi && !k.yanlis), sorulan = kayit.filter(k => k.sorulur), dis = sorulan.filter(k => k.disinda), yakalanan = dis.filter(k => k.karar === true).length, bosuna = sorulan.filter(k => !k.disinda && k.karar === true).length, dogruKarar = sorulan.filter(k => k.karar === k.disinda).length, oran = kayit.length ? (dogru.length + dogruKarar) / (kayit.length + sorulan.length) : 0, bakilan = kayit.filter(k => k.bakildi || k.bildi || k.yanlis).length;
  const esyaToplam = kayit.reduce((t, k) => t + esyaPuani(seviye, k) + kararPuani(seviye, k), 0), hiz = sinir ? Math.round(esyaToplam * .25 * Math.max(0, 1 - sure / sinir)) : 0, inceleme = bakilan * 5, tanima = dogru.filter(k => k.sure > 0), kat = {};
  for (const k of kayit) { const q = kat[esya[k.id].kat] ??= { kat: esya[k.id].kat, toplam: 0, dogru: 0, yanlis: 0 }; q.toplam++; q.dogru += k.bildi ? 1 : 0; q.yanlis += k.yanlis; }
  const zor = Object.values(kat).filter(q => q.yanlis || q.dogru < q.toplam).sort((a, b) => (b.toplam - b.dogru) / b.toplam - (a.toplam - a.dogru) / a.toplam || b.yanlis - a.yanlis);
  return { toplam: kayit.length, dogru: dogru.length, yanlis: yanlis.length, bos: bos.length, tahmin: kayit.reduce((t, k) => t + k.yanlis, 0), ipucu: kayit.reduce((t, k) => t + k.ipucu, 0), bakilan, dis: dis.length, yakalanan, bosuna, oran, yuzde: Math.round(oran * 100), ortalama: tanima.length ? tanima.reduce((t, k) => t + k.sure, 0) / tanima.length : null, sure, puan: esyaToplam + hiz + inceleme, hiz, inceleme, kategoriler: Object.values(kat).sort((a, b) => b.toplam - a.toplam), zorlanilan: zor.slice(0, 3), unvan: UNVAN.find(u => oran >= u.en) };
}
export const sureSiniri = (seviye, bavul = SEVIYE[seviye].bavul) => SEVIYE[seviye].sure * bavul;

// ——— Eğitim kartı
/** Kartın metinleri. Görüntüden anlaşılmayan şey kesinmiş gibi yazılmaz; muafiyet bilgisi Yolcu Muayenesi verisinden okunur. */
export function kartBilgisi(id, pozisyonlar = {}) {
  const e = esya[id], ek9 = EK9.find(x => x.id === e.ek9), grup = GRUPLAR.find(x => x.id === e.grup), gumruk = [];
  if (ek9) gumruk.push('Yolcu muafiyeti (Ek-9): ' + ek9.ad + (ek9.sinir ? ', en çok ' + ek9.sinir.toLocaleString('tr-TR') + ' ' + ek9.birim.replace('gr', 'gram').replace('kg', 'kilo') : ', ' + ek9.birim) + (ek9.yas ? '; ' + ek9.yas + ' yaşını doldurmuş yolcu için' : '') + '.'); if (e.ek9Not) gumruk.push(e.ek9Not); if (grup) gumruk.push(grup.gosterge); if (e.not) gumruk.push(e.not);
  const tarife = e.poz ? 'Olası pozisyon: ' + e.poz.slice(0, 2) + '.' + e.poz.slice(2) + (pozisyonlar[e.poz] ? ' (' + pozisyonlar[e.poz] + ')' : '') + '. ' + (e.pozEk ? e.pozEk + ' ' : '') + 'Röntgen görüntüsüyle tarife tespiti yapılmaz.' : e.pozNot;
  return { id, ad: e.ad, kategori: KATEGORI[e.kat].ad, gorsel: e.gorsel ?? '', ozellik: e.ozellik, kullanim: e.kullanim, fark: e.fark, belirsiz: KATEGORI[e.kat].belirsiz, gumruk, tarife, poz: e.poz ?? '' };
}
