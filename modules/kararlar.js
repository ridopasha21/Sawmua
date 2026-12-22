// Mesleki hafıza: “Bu eşyaya geçen sefer ne demiştim?” Kararlar yalnız bu tarayıcıda tutulur, hiçbir yere gönderilmez.
// Kişi veya dosya bilgisi yazılmaz: kimlik, pasaport, beyanname, telefon ve e-posta biçimleri kaydedilirken geri çevrilir.
import { fold } from './gtip-ad-arama.js';
import { kelimeler, uyum } from './avci.js';

const ANAHTAR = 'sawmua-kararlar-v1';
export const EN_COK = 500;
const rakam = g => String(g ?? '').replace(/\D/g, '');
const gecerli = k => k && typeof k === 'object' && typeof k.id === 'string' && typeof k.ad === 'string' && k.ad && /^\d{12}$/.test(k.gtip) && /^\d{4}-\d{2}-\d{2}$/.test(k.tarih) && typeof k.neden === 'string';

export function kararlar(depo = globalThis.localStorage) {
  try { const v = JSON.parse(depo.getItem(ANAHTAR) ?? '[]'); return Array.isArray(v) ? v.filter(gecerli) : []; } catch { return []; }
}
const yaz = (l, depo) => { try { depo.setItem(ANAHTAR, JSON.stringify(l)); } catch { throw new Error('Tarayıcı kararı saklayamadı.'); } };

/** Metinde kişi veya dosya bilgisi izi varsa ne olduğunu döndürür. */
export function kisiBilgisi(metin) {
  const s = String(metin ?? '');
  if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(s)) return 'e-posta adresi';
  if (/\b\d{8}[A-Z]{2}\d{4,}\b/i.test(s)) return 'beyanname numarası';
  if (/(?:^|\D)(?:\+?90|0)?[\s-]?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}(?!\d)/.test(s)) return 'telefon numarası';
  if (/(?:^|\D)[1-9]\d{10}(?!\d)/.test(s)) return 'kimlik numarası';
  if (/\b[A-Z]\d{8}\b/.test(s)) return 'pasaport numarası';
  return '';
}

const ayniAd = (a, b) => fold(a).trim() === fold(b).trim();
/** Aynı ad ya da iki yönde de köklerin en az dörtte üçü ortak. Tek kelimelik adlarda yalnız aynı ad sayılır. */
export function benzerAd(a, b) {
  if (ayniAd(a, b)) return true;
  const x = kelimeler(a), y = kelimeler(b);
  if (x.length < 2 || y.length < 2) return false;
  const u = uyum(x, b), v = uyum(y, a);
  return u.eslesen.length >= 2 && u.oran >= 0.75 && v.oran >= 0.75;
}
export const benzerKararlar = (ad, liste) => String(ad ?? '').trim() ? liste.filter(k => benzerAd(ad, k.ad)) : [];
/** Aynı eşyaya başka kod verilmiş kararlar. */
export const celisenKararlar = (ad, gtip, liste) => benzerKararlar(ad, liste).filter(k => k.gtip !== rakam(gtip));
/** Arama kutusu için: yazılan kelimelerin hepsi karardaki eşya adında geçmeli. */
export function karardaAra(sorgu, liste, limit = 3) {
  const q = fold(sorgu).split(' ').filter(w => w.length > 1);
  return q.length ? liste.filter(k => { const w = fold(k.ad).split(' '); return q.every(x => w.some(y => y.startsWith(x))); }).slice(0, limit) : [];
}

export function kararEkle({ ad, gtip, neden = '', tarih }, depo = globalThis.localStorage) {
  const k = { id: tarih + '-' + Math.random().toString(36).slice(2, 10), ad: String(ad ?? '').trim().slice(0, 200), gtip: rakam(gtip), neden: String(neden).trim().slice(0, 1000), tarih };
  if (!k.ad) throw new Error('Eşyayı yaz.');
  if (k.gtip.length !== 12) throw new Error('12 haneli GTİP yaz.');
  if (!gecerli(k)) throw new Error('Karar kaydedilemedi; tarihi kontrol et.');
  const kisi = kisiBilgisi(k.ad) || kisiBilgisi(k.neden);
  if (kisi) throw new Error('Metinde ' + kisi + ' gibi görünen bir bilgi var. Kişi ve dosya bilgisi saklanmaz; çıkarıp yeniden dene.');
  const eski = kararlar(depo).filter(x => !(x.gtip === k.gtip && ayniAd(x.ad, k.ad)));
  if (eski.length >= EN_COK) throw new Error('En çok ' + EN_COK + ' karar saklanır. Eskilerden birini sil.');
  yaz([k, ...eski], depo);
  return k;
}
export const kararSil = (id, depo = globalThis.localStorage) => yaz(kararlar(depo).filter(k => k.id !== id), depo);
