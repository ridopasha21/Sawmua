// 2018/11799, RG 22.06.2018/30456 s.2–3 m.1–2 ve s.4–21 eki. 30.01.2027'de 12210 ile kalktı; burada yalnız 1–29 Ocak 2027.
// Kaynak, ek okuması ve elle kalan haller: kaynak/2027/11799.md.
import { validDate } from '../hesaplama.js';
import { akctDurumu } from '../data/mense/akct.js';
import { ekDurumu } from '../data/emy-11799-ek.js';
import { sutunFarki } from './emy-12210.js';
import { tarimPayi } from './tarim-payi.js';
import { tabloOrani } from './gumruk-tablosu.js';
import { ulkeBul } from './mense.js';

export const kaynak11799 = { ad: '2018/11799 sayılı Karar ve eki', url: 'https://www.resmigazete.gov.tr/eskiler/2018/06/20180622-12.pdf' };
const ekUlkeler = ['Bolivya', 'Cape Verde', 'Moğolistan', 'Paraguay', 'Pakistan'];
const listede = 'M.2/1’deki ülke listesinde yok.';

/** M.2/2 bendi: { bent, grup, teyit? }. teyit varsa oran kendiliğinden yazılmaz. */
export function bent11799(kod, ad) {
  const f = Number(kod.slice(0, 2)), arada = (a, b) => f >= a && f <= b, fark = ['DÜ', 'GYÜ'];
  switch (ad) {
    case 'Endonezya': return { bent: 'a', grup: fark };
    case 'Hindistan': return [25, 27, 28, 78, 79].includes(f) || arada(50, 60) || arada(71, 76) || arada(81, 83) || arada(87, 89) ? null : { bent: 'b', grup: fark };
    case 'Ukrayna': return { bent: 'c', grup: fark, teyit: 'Serbest ticaret anlaşmasının etkisi doğrulanmadı.' };
    case 'Vietnam': return { bent: 'c', grup: fark };
    case 'Sri Lanka': return arada(61, 63) ? { bent: 'ç', grup: fark } : null;
    case 'Bangladeş': return arada(50, 63) ? { bent: 'd', grup: ['DÜ'] } : null;
    case 'Kamboçya': return arada(61, 63) ? { bent: 'e', grup: ['DÜ'] } : null;
    case 'Etiyopya': return kod.startsWith('520942') ? { bent: 'f', grup: ['DÜ'], teyit: listede } : null;
    case 'Nepal': return /^(550921|550922|550951)/.test(kod) ? { bent: 'g', grup: ['DÜ'], teyit: listede } : null;
    case 'Pakistan': if (arada(42, 43) || arada(50, 63)) return { bent: 'h', grup: ['DÜ'] };
  }
  return ekUlkeler.includes(ad) ? { bent: 'ğ', grup: ['GYÜ'], ek: ekDurumu(kod) } : null;
}

/** Karar o gün bu kod ve menşe için incelenecekse { bent, grup, gv, eksik, metin }, yoksa null. Oran üretmez. */
export function kontrol11799(kod, tarih, ad) {
  if (!validDate(tarih) || tarih < '2027-01-01' || tarih > '2027-01-29' || !/^\d{12}$/.test(kod)) return null;
  const f = Number(kod.slice(0, 2));
  if ([5, 9, 13, 14, 15, 17, 18, 19, 20, 21, 22, 24, 44, 45, 46, 93].includes(f) || tarimPayi(kod, tarih)) return null;
  const akct = akctDurumu(kod);
  if (akct === 'kesin') return null;
  const gv = tabloOrani('GV', kod, tarih);
  if (gv && !gv.authority.includes(', II sayılı Liste') && !gv.gecis) return null;
  const b = bent11799(kod, ad);
  if (!b && ulkeBul(ad)) return null;
  // Ekte olmayan kodda bu karardan EMY doğmaz; AKÇT ve liste belirsizliği sonucu değiştirmez.
  const eksik = b?.ek === 'disi' ? '' : [!b && 'Menşe seçilmedi.', b?.teyit, akct && 'AKÇT kapsamı doğrulanmadı.',
    (!gv || !gv.authority.includes(', II sayılı Liste')) && 'II sayılı liste doğrulanmadı.'].filter(Boolean).join(' ');
  const sart = !b ? 'Menşeyi m.2 ile karşılaştırın.' : 'M.2/2-' + b.bent + ' · ' + ad + ' · ' + b.grup.join(' − ') + ' GV oranı.' +
    (b.bent !== 'ğ' ? '' : b.ek === 'ekte' ? ' Kod karar ekinde var.' : b.ek === 'disi' ? ' Kod karar ekinde yok, bu karardan EMY doğmaz.' : ' Kodun 2018 tarihli ekle eşleşmesi doğrulanmadı.');
  return { ...b, gv, eksik, metin: ['2018/11799 · AB üzerinden geçerli A.TR ile ithalatta koşullu EMY.', sart, eksik].filter(Boolean).join(' ') };
}

/** Hesap: { oran, metin }. oran null ise tutar elle girilir; '0' ise bu karardan EMY doğmaz. */
export function emy11799(g, veri) {
  const kod = String(g.gtip).trim().replace(/\./g, ''), k = kontrol11799(kod, g.tarih, g.mense);
  if (!k) return null;
  const bekle = neden => ({ oran: null, metin: k.metin + ' ' + neden });
  if (k.eksik) return bekle('Doğrulanmadı, elle kontrol gerekli.');
  if (k.ek === 'disi') return { oran: '0', metin: k.metin };
  if (g.atr !== true || g.abGelis === 'hayir') return bekle('AB üzerinden geliş ve A.TR birlikte aranır. Bu karardan tutar eklenmedi.');
  if (g.belgeOnay !== true || g.abGelis !== 'evet') return bekle('Belge ve AB üzerinden geliş teyidi bekleniyor.');
  const f = sutunFarki(veri, kod, g.tarih, k.gv, k.grup);
  if (!f) return bekle('Tarihli GV sütunları veya dipnotlar doğrulanmadı.');
  // GYÜ oranı 0 ise kod ekte olsa da olmasa da sonuç değişmez.
  if (k.bent === 'ğ' && !k.ek && f.oran !== '0') return bekle('Doğrulanmadı, elle kontrol gerekli.');
  return { oran: f.oran, metin: k.metin + ' ' + f.metin + (k.bent === 'ğ' && !k.ek ? ' GYÜ oranı 0 olduğundan ek listesi sonucu değiştirmez.' : '') };
}
