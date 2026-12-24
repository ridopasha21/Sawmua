// Akademi sorularının ve kartlarının cevabındaki sayı, dayandığı maddede geçiyor mu? Yalnız rapor verir.
//   node scripts/akademi-sayi.mjs
// Liste hata listesi değildir: tarih hesabı, kesir ve sayılarak bulunan cevaplar da çıkar. Her satır maddeden okunur.
import { icerikOku, maddeleriOku } from './akademi-denetle.mjs';

const BIR = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9 };
const ON = { on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90 };
const DEGER = { ...BIR, ...ON };
const kume = o => Object.keys(o).join('|');
// Bitişik ya da ayrı yazılmış sayı: “yediyüzotuz”, “yirmi beş”, “beşincisi”. “Yüzde” oran sözüdür, yüz sayılmaz.
const YAZI = new RegExp(`(?<![a-zçğıöşü])(?:yüzde |binde )?((?:${kume(BIR)})? ?(?:yüz|bin)(?!de))? ?(${kume(ON)})? ?(${kume(BIR)})?`, 'g');

/** Metindeki sayılar; rakamla ya da yazıyla. */
export function sayilar(metin) {
  const t = String(metin ?? '').toLocaleLowerCase('tr').replace(/(\d)\.(\d{3})(?!\d)/g, '$1$2').replace(/(\d+)\.? ?(?:madde|fıkra)/g, ' '), s = new Set();
  for (const m of t.matchAll(/\d+/g)) s.add(+m[0]);
  for (const [, buyuk, on, bir] of t.matchAll(YAZI)) {
    let n = 0;
    if (buyuk) { const kat = buyuk.replace(/ ?(yüz|bin)$/, ''); n += (DEGER[kat] ?? 1) * (buyuk.endsWith('bin') ? 1000 : 100); }
    if (on) n += ON[on];
    if (bir) n += BIR[bir];
    if (n) s.add(n);
  }
  return s;
}

const icerik = icerikOku(), metin = maddeleriOku(), satir = [];
const eksik = (cevap, belge, madde) => { const var_ = sayilar(metin[belge]?.get(madde)); return [...sayilar(cevap)].filter(x => x > 1 && !var_.has(x)); };
for (const s of icerik.sorular) {
  if (s.tur === 'hesap') continue;
  const cevap = s.secenekler[s.dogru], e = eksik(cevap, s.dayanak.belge, s.dayanak.madde);
  if (e.length) satir.push(`${s.id} (${e}): ${s.kok} → ${cevap}`);
}
for (const d of icerik.dersler) for (const k of d.konular) for (const c of k.kartlar) {
  const e = c.m ? eksik(c.arka, k.belge ?? d.belge, c.m) : [];
  if (e.length) satir.push(`${c.id} (${e}), m.${c.m}: ${c.on} → ${c.arka}`);
}
console.log(satir.join('\n'));
console.log(`${satir.length} satır maddeden okunmalı.`);
