// Maddenin eski hâli: verilen günde yürürlükte olan metin.
// Veri: data/mevzuat-gecmis/<belge>.json, Resmî Gazete'den elle hazırlanır; günlük Mevzuat güncellemesi bu klasöre dokunmaz.

/**
 * Geçmişi hazırlanan belgeler; yeni belge dosyasıyla birlikte buraya yazılır.
 * `kismi: true`: ilk metinden değil, maddenin son değişikliğinden başlar; daha eski dönem için yürürlük günü söylenmez.
 */
export const GECMISI_OLAN = ['1.5.4458', '7.5.13472', '20.5.200915481', '9.5.21333'];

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

// Değişiklik notu, dipnot numarası, “(…)” işareti, boş kalan bent harfi, sonraki maddenin yapışan başlığı ve mahkeme kararı notu
// metinden sayılmaz; kararın içine aldığı hüküm kalır. Ayraçlar ve harf büyüklüğü de karşılaştırmaya girmez.
// Not yalnız tarih taşıyorsa nottur: “(Ek-35)” hükmün parçasıdır. Fıkra numarası ve “(2) numaralı bent” gibi atıflar da kalır.
const NOT = /\((?:Değişik|Ek|Mülga|İptal|Yeniden|Bu fıkra|[Bb]aşlığı|Madde başlığı)(?=[^()]*\d\/\d)[^()]*(?:\([^()]*\)[^()]*)*\)(?:[ \t]*\(\d{1,2}\)|\d{1,2}(?=[\s(]|$))*/g;
const yalin = t => (t ?? '').replace(/\n\(Değişik[^()\n]*başlı[^()\n]*\)[^\n]*$/, '').replace(NOT, '')
  .replace(/\(Danıştay [^()]*?(?:iptal|durdurulan) (?:madde|fıkra|bent|cümle|ibare)\s*[;:]/g, '')
  .replace(/\[\d+\]|\((?:…|\.[\s.]*)\)|…/g, '').replace(/\.(?:\s*\.)+/g, '.')
  // Dipnot numarası: fıkra numarasına, sözcüğe ya da cümle sonuna yapışık “(8)” ve madde başındaki “(5) –”.
  .replace(/^([ \t]*(?:\(\d{1,2}\)|[a-zçğıöşü]\)))(?:[ \t]*\(\d{1,2}\))+/gm, '$1').replace(/^\s*(?:\(\d{1,2}\))+\s*–/, '').replace(/(?<=[a-zçğıöşü.;,”)])(?:\(\d{1,2}\))+/g, '')
  .replace(/([a-zçğıöşü][.;,])\d+(?=\s|$)/g, '$1').replace(/^\s*(?:–\s*|(?:[a-zçğıöşü]\)|\d{1,2}[.)]|\(\d{1,2}\))\s*$)/gm, '')
  .replace(/[\s()]+/g, '').replace(/["“”]/g, '"').replace(/['’‘]/g, '’').toLocaleLowerCase('tr');
/**
 * Son kayıt kitaplıktaki güncel metinle aynı mı? Değilse madde sonradan değişmiştir, geçmişi eksiktir.
 * `fark` [Resmî Gazete'deki, birleştirilmiş metindeki, açıklama]: iki resmî metin arasında bilinen ayrılık; değişiklik sayılmaz.
 */
export function guncelMi(surumler, metin) {
  const { t, fark } = surumler.at(-1);
  return yalin(fark ? t.replace(fark[0], () => fark[1]) : t) === yalin(metin);
}
