// 2018/11799 ekini (kaynak/2027/11799-ek.txt) 2018–2027 cetvelleriyle karşılaştırır, data/emy-11799-ek.js dosyasını yazar.
// Kod bütün yıllarda varsa, geçiş dosyalarında açılan, kaldırılan ya da metni değişen kod olarak geçmiyorsa ve bağlı olduğu
// "Diğerleri" satırlarının kardeş başlıkları da değişmemişse "değişmemiş" sayılır. Kalanı için eşleşme tahmin edilmez.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { imza, kalintiMi } from '../modules/korelasyon.js';
import { satirCoz } from '../modules/mense.js';

const kok = fileURLToPath(new URL('../', import.meta.url)), oku = yol => JSON.parse(readFileSync(kok + 'data/' + yol, 'utf8'));
export const ek = readFileSync(kok + 'kaynak/2027/11799-ek.txt', 'utf8').split('\n').filter(s => /^\d{4}:/.test(s))
  .flatMap(s => s.slice(6).split(' ').map(x => s.slice(0, 4) + x));

// kod → tanım yolu ve "Diğerleri" düzeylerinin kardeş başlıkları
function izler(satirlar, out) {
  const ust = [], cocuk = new Map(), yollar = [];
  satirlar.forEach(([kod, tire, metin], i) => {
    while (ust.length && ust.at(-1).tire >= tire) ust.pop();
    const p = ust.at(-1)?.i ?? -1;
    cocuk.set(p, [...(cocuk.get(p) ?? []), metin]);
    ust.push({ i, tire, metin, p });
    if (kod.length === 12) yollar.push([kod, [...ust]]);
  });
  for (const [kod, yol] of yollar) out.set(kod, yol.map(u => imza(u.p >= 0 && kalintiMi(u.metin) ? cocuk.get(u.p) : [u.metin])).join('»'));
}

export function uret() {
  const { yillar, gecisler } = oku('tarife/yillar.json');
  const agaclar = yillar.map(y => {
    const m = new Map();
    for (const f of readdirSync(kok + 'data/' + y.agac)) if (/^\d\d\.json$/.test(f)) izler(oku(y.agac + f).satirlar, m);
    return m;
  });
  const degisen = new Set(gecisler.flatMap(g => { const d = oku(g.dosya); return [...Object.keys(d.kalkan), ...Object.keys(d.eklenen), ...d.degisen.flatMap(x => x.k)]; }));
  const sabit = k => !degisen.has(k) && agaclar.every(a => a.has(k) && a.get(k) === agaclar[0].get(k));
  const ekte = new Set(ek), gv = oku('gumruk/ulkeler.json');
  const gyu = k => satirCoz(gv, k)?.sutunlar.find(s => s.tur === 'GV' && s.gruplar.includes('GYÜ'))?.oran;
  // Ekte basılan ama 2018 cetvelinde bulunmayan kodun (4104.11.90.00.00) alt kodları "ek dışı" sayılmaz.
  const bosta = ek.filter(k => !agaclar[0].has(k)).map(k => k.slice(0, 8));
  return {
    ekte: ek.filter(k => agaclar.at(-1).has(k) && sabit(k)),
    // GYÜ sütunu 0 olan kodda sonuç zaten 0 olduğundan yalnız oranı bulunanlar yazılır.
    disi: [...agaclar.at(-1).keys()].filter(k => !ekte.has(k) && Number(gyu(k)) > 0 && !bosta.includes(k.slice(0, 8)) && sabit(k)).sort(),
  };
}

export function metin({ ekte, disi }) {
  const yaz = l => { const d = {}; for (const k of l) (d[k.slice(0, 4)] ??= []).push(k.slice(4)); return Object.entries(d).map(([p, x]) => `  '${p}': '${x.join(' ')}',`).join('\n'); };
  return `// Üretilen dosya: scripts/emy-11799-ek.mjs. Kaynak: 2018/11799 eki, RG 22.06.2018/30456 s.4–21; ayrıntı kaynak/2027/11799.md.
// Yalnız 2018–2027 cetvellerinde değişmeden kalan GTİP'ler. İki listede de olmayan kodun ekle eşleşmesi doğrulanmadı.
const EKTE = {
${yaz(ekte)}
};
// Ekte yer almayan, 2027 GYÜ oranı sıfırdan büyük kodlar
const EK_DISI = {
${yaz(disi)}
};
const var_ = (l, k) => Boolean(l[k.slice(0, 4)]?.split(' ').includes(k.slice(4)));
/** 'ekte', 'disi' ya da '' (doğrulanmadı) */
export const ekDurumu = k => var_(EKTE, k) ? 'ekte' : var_(EK_DISI, k) ? 'disi' : '';
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const v = uret();
  writeFileSync(kok + 'data/emy-11799-ek.js', metin(v));
  console.log('ek', ek.length, '· değişmeyen', v.ekte.length, '· ek dışı', v.disi.length);
}
