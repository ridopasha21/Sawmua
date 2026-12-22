// Vergiye esas tarihe göre veri dönemi (data/donemler.js).
import { DONEMLER } from '../data/donemler.js';

export const SON_DONEM = DONEMLER.at(-1);

/** Tarihin dönemi. Tarih yoksa en yeni dönem, ilk dönemden önceyse ilk dönem döner; kapsam dışı kalma ayrıca denetlenir. */
export function donemBul(tarih) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarih ?? '')) return SON_DONEM;
  return DONEMLER.findLast(d => d.baslangic <= tarih) ?? DONEMLER[0];
}

const kumeler = new Map();
/** Dönemin cetvelindeki 12 haneli kodlar. */
export function donemKodlari(donem) {
  if (!kumeler.has(donem)) kumeler.set(donem, new Set(donem.kodlar.split('|').flatMap(g => { const [b, s] = g.split(':'); return s.split(',').map(x => b + x); })));
  return kumeler.get(donem);
}

const tablolar = new Map();
const oku = yol => fetch(new URL('../data/' + yol, import.meta.url)).then(r => { if (!r.ok) throw new Error(yol + ' ' + r.status); return r.json(); });
const birKez = yol => {
  if (!tablolar.has(yol)) tablolar.set(yol, oku(yol).catch(e => { tablolar.delete(yol); throw e; }));
  return tablolar.get(yol);
};
/** Ülke sütunları (GV ve EMY; İGV), tarihin döneminden. */
export const gvUlkeleriYukle = tarih => birKez(donemBul(tarih).ulkeler);
export const igvUlkeleriYukle = tarih => birKez(donemBul(tarih).igvUlkeler);
