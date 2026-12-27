// Vergiye esas tarihe göre veri dönemi (data/donemler.js).
import { DONEMLER } from '../data/donemler.js';
import { gunlukUlkeVerisi, gvKodlari } from './gumruk-tablosu.js';
import { kodlariCoz } from './kod-paketi.js';

export const SON_DONEM = DONEMLER.at(-1);

/** Tarihin dönemi. Tarih yoksa en yeni dönem, ilk dönemden önceyse ilk dönem döner; kapsam dışı kalma ayrıca denetlenir. */
export function donemBul(tarih) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarih ?? '')) return SON_DONEM;
  return DONEMLER.findLast(d => d.baslangic <= tarih) ?? DONEMLER[0];
}

const kumeler = new Map();
/** Dönemin cetvelindeki 12 haneli kodlar. Eski yılda cetvel, GV tablosundaki kodlar ile tabloda oranı olmayan kodların (`ekKodlar`) toplamıdır. */
export function donemKodlari(donem) {
  if (!kumeler.has(donem)) kumeler.set(donem, new Set(donem.kodlar ? kodlariCoz(donem.kodlar)
    : [...gvKodlari(donem.gumruk), ...kodlariCoz(donem.ekKodlar)].filter(d => !Object.hasOwn(donem.degisiklik.kaldirilan, d))));
  return kumeler.get(donem);
}

/** Kod o tarihte cetvelde var mıydı? Yıl içinde eklenen kod önceki günde, kaldırılan kod sonraki günde geçersizdir. */
export function kodGecerli(d, tarih) {
  const donem = donemBul(tarih), g = donem.degisiklik, once = Boolean(g?.yururluk) && tarih < g.yururluk;
  return donemKodlari(donem).has(d) ? !(once && g.eklenen.includes(d)) : once && Object.hasOwn(g.kaldirilan, d);
}

const tablolar = new Map();
const oku = yol => fetch(new URL('../data/' + yol, import.meta.url)).then(r => { if (!r.ok) throw new Error(yol + ' ' + r.status); return r.json(); });
const birKez = yol => {
  if (!tablolar.has(yol)) tablolar.set(yol, oku(yol).catch(e => { tablolar.delete(yol); throw e; }));
  return tablolar.get(yol);
};
/** Ülke sütunları (GV ve EMY; İGV), tarihin döneminden ve o günkü oranlarla. Dönen tablo yalnız o gün için kullanılır. */
export const gvUlkeleriYukle = tarih => birKez(donemBul(tarih).ulkeler).then(v => gunlukUlkeVerisi(v, 'GV', tarih));
export const igvUlkeleriYukle = tarih => birKez(donemBul(tarih).igvUlkeler).then(v => gunlukUlkeVerisi(v, 'İGV', tarih));
