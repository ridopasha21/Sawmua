// Maddenin eski hâli: verilen günde yürürlükte olan metin.
// Veri: data/mevzuat-gecmis/<belge>.json, Resmî Gazete'den elle hazırlanır; günlük Mevzuat güncellemesi bu klasöre dokunmaz.

/** Geçmişi hazırlanan belgeler; yeni belge dosyasıyla birlikte buraya yazılır. */
export const GECMISI_OLAN = ['1.5.4458'];

export const gunGecerli = g => /^\d{4}-\d\d-\d\d$/.test(g ?? '') && !Number.isNaN(Date.parse(g + 'T00:00:00Z')) && new Date(g + 'T00:00:00Z').toISOString().startsWith(g);

/** Bir önceki gün: yeni metnin başladığı günden eski metnin son gününü bulur. */
export function oncekiGun(g) { const d = new Date(g + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); }

/** O gün yürürlükte olan metin. İlk kayıttan önceki gün için null döner; tahmin edilmez. */
export function metinBul(surumler, gun) {
  if (!gunGecerli(gun)) return null;
  const n = surumler.findLastIndex(s => s.bas <= gun); if (n < 0) return null;
  return { ...surumler[n], sira: n, son: n === surumler.length - 1, bit: surumler[n + 1] ? oncekiGun(surumler[n + 1].bas) : null };
}

/**
 * Ekranda söylenecek sonuç. kod: bos | gelecek | once | dogrulanmadi | yok | bugunku | eski.
 * Son kayıt güncel metinle ayrışıyorsa (guncel: false) son dönem için kesin yürürlük söylenmez.
 */
export function tarihSonucu(surumler, gun, { bugun, guncel }) {
  if (!gunGecerli(gun)) return { kod: 'bos' };
  if (gun > bugun) return { kod: 'gelecek' };
  const s = metinBul(surumler, gun); if (!s) return { kod: 'once' };
  return { ...s, kod: s.son && !guncel ? 'dogrulanmadi' : s.t === null ? 'yok' : s.son ? 'bugunku' : 'eski' };
}

// Değişiklik notu, dipnot numarası (köşeli ya da cümle sonuna yapışık), “(…)” işareti ve boş kalan bent harfi metinden sayılmaz.
const yalin = t => (t ?? '').replace(/\((?:Değişik|Ek|Mülga|İptal|Yeniden|Bu fıkra)[^()]*(?:\([^()]*\)[^()]*)*\)|\[\d+\]|\(…\)/g, '')
  .replace(/([a-zçğıöşü][.;,])\d+(?=\s|$)/g, '$1').replace(/^\s*(?:–\s*|(?:[a-z]\)|\d\.)\s*$)/gm, '').replace(/\s+/g, '');
/** Son kayıt kitaplıktaki güncel metinle aynı mı? Değilse madde sonradan değişmiştir, geçmişi eksiktir. */
export const guncelMi = (surumler, metin) => yalin(surumler.at(-1).t) === yalin(metin);
