// Oyunlarda geçen dört haneli pozisyonların metinlerini tarife ağacından çıkarır: node scripts/oyun-verisi.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { hazirListe } from '../modules/hazir-esya.js';
import { AYRIM } from '../data/oyun-ayrim.js';
const kok = new URL('../data/', import.meta.url);
const kodlar = [...new Set([...hazirListe.map(x => x.gtip.slice(0, 4)), ...AYRIM.flatMap(x => [x.dogru, x.yanlis])])].sort();
const cikti = {};
for (const k of kodlar) {
  const { satirlar } = JSON.parse(readFileSync(new URL('tarife/agac/' + k.slice(0, 2) + '.json', kok), 'utf8'));
  const s = satirlar.find(([kod, duzey]) => duzey === 0 && kod.startsWith(k));
  if (!s) throw new Error(k + ' ağaçta yok');
  cikti[k] = s[2];
}
writeFileSync(new URL('tarife/oyun-pozisyon.json', kok), JSON.stringify(cikti, null, 0).replaceAll('","', '",\n"') + '\n');
