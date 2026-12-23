// Oyunlarda geçen fasılların bütün dört haneli pozisyon metinlerini tarife ağacından çıkarır: node scripts/oyun-verisi.mjs
// Bütün pozisyonlar yazılır, çünkü yanıltıcı seçenekler doğru cevabın komşularından seçilir.
import { readFileSync, writeFileSync } from 'node:fs';
import { hazirListe } from '../modules/hazir-esya.js';
import { AYRIM } from '../data/oyun-ayrim.js';
import { ARENA } from '../data/oyun-arena.js';
const kok = new URL('../data/', import.meta.url);
const kodlar = [...new Set([...hazirListe.map(x => x.gtip.slice(0, 4)), ...AYRIM.flatMap(x => [x.dogru, x.yanlis]), ...ARENA.flatMap(x => [x.dogru, ...x.yanlis]).filter(x => /^\d{4}$/.test(x))])];
const cikti = {};
for (const f of [...new Set(kodlar.map(k => k.slice(0, 2)))].sort()) {
  const { satirlar } = JSON.parse(readFileSync(new URL('tarife/agac/' + f + '.json', kok), 'utf8'));
  for (const [kod, duzey, metin] of satirlar) if (duzey === 0 && kod.length >= 4) cikti[kod.slice(0, 4)] ??= metin;
}
for (const k of kodlar) if (!cikti[k]) throw new Error(k + ' ağaçta yok');
writeFileSync(new URL('tarife/oyun-pozisyon.json', kok), '{\n' + Object.keys(cikti).sort().map(k => JSON.stringify(k) + ':' + JSON.stringify(cikti[k])).join(',\n') + '\n}\n');
