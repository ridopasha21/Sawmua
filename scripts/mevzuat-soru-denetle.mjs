// “Madde Madde” oyununun sorularını maddelerin güncel metniyle karşılaştırır.
//   node scripts/mevzuat-soru-denetle.mjs           yalnız rapor (düzeltilecek varsa çıkış kodu 1)
//   node scripts/mevzuat-soru-denetle.mjs --askiya  metni değişen maddenin sorusunu oyundan çeker, yeni maddeyi listeye yazar
// Askıdaki madde sorulmaz. Soru yeniden yazılınca bölümüne konur, "askida" listesinden silinir.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const BANKALAR = Object.freeze(['1.5.4458', '7.5.13472']);
const yol = y => new URL('../data/' + y, import.meta.url), oku = y => JSON.parse(readFileSync(yol(y), 'utf8'));
export const bankaOku = i => oku(`mevzuat-soru/${i}.json`);
export const metinOku = i => oku(`mevzuat/metin/${i}.json`);
/** Dipnot numarası, kesme işareti ve boşluk farkı sayılmaz. */
export const duz = s => s.replace(/\[\d+\]/g, '').replace(/[’‘´]/g, "'").replace(/\s+/g, ' ').trim();

/** bozuk: alıntısı artık maddede geçmeyen soru; eksik: ne sorusu ne gerekçesi olan madde; fazla: metinde bulunmayan madde. */
export function denetle(banka, metin) {
  const maddeler = new Map();
  for (const { n, t } of metin) if (n) maddeler.set(n, (maddeler.get(n) ?? '') + ' ' + duz(t ?? ''));
  const sorular = banka.bolumler.flatMap(b => b.sorular), bilinen = new Set([...sorular, ...banka.askida].map(q => q[0]).concat(Object.keys(banka.sorusuz)));
  return {
    bozuk: sorular.filter(([n, , , , alinti]) => !maddeler.get(n)?.includes(duz(alinti))).map(q => q[0]),
    eksik: [...maddeler.keys()].filter(n => !bilinen.has(n)),
    fazla: [...bilinen].filter(n => !maddeler.has(n)),
  };
}
/** Değişen maddenin sorusu oyundan çekilir ama silinmez; yeniden yazarken eldeki metin görünsün. */
export function askiyaAl(banka, { bozuk, eksik }) {
  const cek = new Set(bozuk);
  return { ...banka,
    askida: [...banka.askida, ...banka.bolumler.flatMap(b => b.sorular.filter(q => cek.has(q[0]))), ...eksik.map(n => [n])],
    bolumler: banka.bolumler.map(b => ({ ...b, sorular: b.sorular.filter(q => !cek.has(q[0])) })) };
}
const satirlar = (dizi, bosluk) => dizi.length ? '[\n' + dizi.map(x => bosluk + JSON.stringify(x)).join(',\n') + '\n' + bosluk.slice(1) + ']' : '[]';
/** Her soru tek satırda durur; fark okunur kalır. */
export const yazi = b => `{\n "belge": ${JSON.stringify(b.belge)},\n "bolumler": [\n${b.bolumler.map(x => `  {"ad": ${JSON.stringify(x.ad)}, "sorular": ${satirlar(x.sorular, '   ')}}`).join(',\n')}\n ],\n "askida": ${satirlar(b.askida, '  ')},\n "sorusuz": ${JSON.stringify(b.sorusuz)}\n}\n`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const askiya = process.argv.includes('--askiya'); let sorun = 0;
  for (const i of BANKALAR) {
    const banka = bankaOku(i), r = denetle(banka, metinOku(i)), n = r.bozuk.length + r.eksik.length;
    console.log(`${i}: ${banka.bolumler.reduce((a, b) => a + b.sorular.length, 0)} soru, ${banka.askida.length} askıda`);
    for (const [ad, liste] of [['Metni değişen', r.bozuk], ['Sorusu olmayan', r.eksik], ['Metinde bulunmayan', r.fazla]]) if (liste.length) console.log(`  ${ad}: ${liste.join(', ')}`);
    if (askiya && n) { writeFileSync(yol(`mevzuat-soru/${i}.json`), yazi(askiyaAl(banka, r))); console.log('  Askıya alındı.'); } else sorun += n;
  }
  process.exitCode = sorun ? 1 : 0;
}
