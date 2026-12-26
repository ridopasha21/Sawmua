// Pozisyon başlıkları ile bölüm ve fasıl notlarındaki pozisyon atıflarını tek küçük dosyada toplar (data/tarife/karistirma.json).
// Yeni bilgi üretmez: kaynak data/tarife/agac, data/tarife/fasil ve data/tarife/genel.json. Bunlar değişince yeniden çalıştırılır:
//   node scripts/karistirma-dizini.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const T = new URL('../data/tarife/', import.meta.url);
const J = p => JSON.parse(readFileSync(new URL(p, T), 'utf8'));
const POZ = /(?<![\d.])(\d{2})\.(\d{2})(?!\d)/g;

export function karistirmaDizini() {
  const basliklar = {};
  for (const f of readdirSync(new URL('agac/', T)).sort()) for (const [kod, tire, metin] of J('agac/' + f).satirlar) if (tire === 0) basliklar[kod.slice(0, 4)] = metin;
  const notlar = [], ekle = (tur, no, liste) => (liste ?? []).forEach((metin, i) => {
    const poz = [...new Set([...metin.matchAll(POZ)].map(m => m[1] + m[2]))].filter(p => basliklar[p]);
    if (poz.length) notlar.push([tur, no, i + 1, poz, metin]);
  });
  const genel = J('genel.json');
  for (const b of genel.bolumler) ekle('B', b.bolum, b.notlar);
  for (const f of readdirSync(new URL('fasil/', T)).sort()) { const d = J('fasil/' + f); ekle('F', d.fasil, d.notlar); }
  return { basliklar, bolum: Object.fromEntries(genel.bolumler.flatMap(b => b.fasillar.map(f => [f.no, b.bolum]))), notlar };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const d = karistirmaDizini();
  writeFileSync(new URL('karistirma.json', T), JSON.stringify(d) + '\n');
  console.log(Object.keys(d.basliklar).length + ' pozisyon başlığı, ' + d.notlar.length + ' not satırı');
}
