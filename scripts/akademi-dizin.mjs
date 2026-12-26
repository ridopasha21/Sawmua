// Akademi'nin ders dizinini yazar: data/akademi/dizin.json. Sayfa açılırken yalnız bu dosya iner, dersler açıldıkça gelir.
//   node scripts/akademi-dizin.mjs
// data/akademi/dersler/ ya da sorular/ içinde bir şey değişince çalıştırılır; unutulursa birim testi söyler. Dosya elle düzenlenmez.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DERSLER, dizinKur } from '../modules/akademi.js';

const yol = y => new URL('../data/akademi/' + y, import.meta.url), ham = (tur, id) => readFileSync(yol(`${tur}/${id}.json`), 'utf8');
/** Her ders kendi satırındadır: iki ayrı derste yapılan değişiklik birbiriyle çakışmaz. */
export function dizinMetni() {
  const hepsi = tur => DERSLER.map(id => JSON.parse(ham(tur, id)));
  const { dersler } = dizinKur(hepsi('dersler'), hepsi('sorular'), id => createHash('sha256').update(ham('dersler', id) + ham('sorular', id)).digest('hex').slice(0, 10));
  return '{"dersler":[\n' + dersler.map(r => JSON.stringify(r)).join(',\n') + '\n]}\n';
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const m = dizinMetni(); writeFileSync(yol('dizin.json'), m); console.log(`${DERSLER.length} dersin dizini yazıldı (${Math.round(m.length / 1024)} KB).`);
}
