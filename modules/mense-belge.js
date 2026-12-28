// Araştırma kartı: seçilen menşenin indirimli oranı hangi belgeyle uygulanır, A.TR neyi gösterir?
// Belge adları ve anlaşmalar data/mense/ içindedir (menşe rehberiyle aynı kayıt). Rejim belli değilse belge adı yazılmaz.
import { ulkeBul, ulkeGruplari } from './mense.js';
import { ANLASMALAR, anlasmaBul } from '../data/mense/anlasmalar.js';
import { BELGE_ADI } from '../data/mense/belgeler.js';

const COK_TARAFLI = { EAGÜ: 'gts', ÖTDÜ: 'gts', GYÜ: 'gts', 'TPS-OIC': 'tps', 'D-8': 'd8' };
const GENEL = 'Belge: ilgili anlaşmanın kabul ettiği menşe ispatını kontrol et.';
const abMi = ulke => ulke.gruplar.includes('AB');
export const atrListesi = liste => /^III? sayılı/.test(liste ?? '');

/** Oranın alındığı sütun grupları → anlaşma kayıtları. Dipnotla gelen oranda (grup yok) ya da kayıt yoksa boş döner. */
export function rejimAnlasmalari(ulke, sutunGruplari, tarih, veri = null) {
  const g = (sutunGruplari ?? []).filter(x => x !== 'DÜ' && ulkeGruplari(veri, ulke).includes(x));
  const out = g.flatMap(x => COK_TARAFLI[x] ? [anlasmaBul(COK_TARAFLI[x])] : ANLASMALAR.filter(a => a.ulkeler.includes(ulke.ad)));
  return [...new Set(out)].filter(a => a && !(a.indirimBasla && tarih < a.indirimBasla));
}

const belgeleri = as => as.map(a => a.belgeler.map(b => BELGE_ADI[b]).join(' veya ') + ' (' + a.ad + ')').join('; ');

/** Tercihli GV’nin belgesi. liste: “II sayılı Liste” gibi; AB’de belge eşyanın listesine göre değişir. */
export function gvBelgeMetni({ ulke, gruplar, liste, tarih, veri }) {
  if (abMi(ulke) && gruplar?.length) return atrListesi(liste)
    ? 'Belge: ' + BELGE_ADI.atr + '. A.TR serbest dolaşımı gösterir, menşeyi göstermez. AKÇT (kömür, çelik) ürününde A.TR geçmez; EUR.1 veya menşe beyanı gerekir.'
    : 'Belge: ' + BELGE_ADI.eur1 + ' veya menşe beyanı. Bu listedeki eşyada A.TR geçmez.';
  const as = rejimAnlasmalari(ulke, gruplar, tarih, veri);
  return as.length ? 'Belge: ' + belgeleri(as) + '.' : GENEL;
}

const ATR_KURALI = 'A.TR ile gelen eşya AB ya da Türk menşeli değilse Diğer Ülkeler oranı alınır; Türkiye’nin serbest ticaret anlaşmalarındaki çapraz kümülasyon sistemine dahil ülke menşeli eşyada, tercihli menşe tevsik edilirse alınmaz (3351 m.2/2).';
/** Tercihli İGV’nin belgesi ve 3351 m.2/2. */
export function igvBelgeMetni({ ulke, gruplar, tarih, veri }) {
  if (abMi(ulke)) return 'Bu oran AB menşeli eşya içindir. A.TR menşeyi göstermediği için tek başına yetmez. ' + ATR_KURALI;
  const as = rejimAnlasmalari(ulke, gruplar, tarih, veri);
  return (as.length ? 'Belge: ' + belgeleri(as) + '.' : GENEL) + ' A.TR bu menşeyi göstermez. ' + ATR_KURALI;
}

/** İndirimi olmayan menşede eşya AB’den A.TR ile gelirse: GV ile İGV ayrı sonuç verir. Uygulanmıyorsa null. */
export function atrSenaryosu({ ulke, liste, tercihli, abGv, igvVar }) {
  if (tercihli || abMi(ulke) || !/^II sayılı/.test(liste ?? '') || abGv == null) return null;
  return 'Bu oranlar ' + ulke.ad + ' sütunundandır. Eşya AB’den geçerli A.TR ile gelirse GV, AB sütunundaki orandan (%' + abGv.replace('.', ',') + ') alınabilir (1/95 sayılı Ortaklık Konseyi Kararı m.2-4); AKÇT ürünleri bunun dışındadır.' +
    (igvVar ? ' İGV için: ' + ATR_KURALI : '') + ' Varsa ek mali yükümlülük ayrıca kontrol edilir.';
}
export const AB_ORNEK = ulkeBul('Almanya');
