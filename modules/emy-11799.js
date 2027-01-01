// RG 22.06.2018 s.2–3. İlk metinden inceleme işareti üretir, tahakkuk üretmez.
// Değişiklik, GTS/STA ve 2018 eki korelasyon sınırları: kaynak/2027/11799.md.
import { validDate } from '../hesaplama.js';
import { akctDurumu } from '../data/mense/akct.js';
import { tarimPayi } from './tarim-payi.js';
import { tabloOrani } from './gumruk-tablosu.js';
import { ulkeBul } from './mense.js';

export const kaynak11799 = { ad:'2018/11799 · ilk metin ve ek', url:'https://www.resmigazete.gov.tr/eskiler/2018/06/20180622-12.pdf' };
const ekUlkeler = ['Bolivya','Cape Verde','Moğolistan','Paraguay','Pakistan'];

function inceleme(kod, f, ad) {
  const tekstil = f >= 50 && f <= 63;
  const fark = 'DÜ − GYÜ';
  switch (ad) {
    case 'Endonezya': return 'a · ' + fark;
    case 'Hindistan': return [25,27,28,78,79].includes(f) || (tekstil && f <= 60) || (f >= 71 && f <= 76) ||
      (f >= 81 && f <= 83) || (f >= 87 && f <= 89) ? null : 'b · ' + fark;
    case 'Ukrayna': return 'c · ' + fark + '. 01.01.2027 STA tavizlerini ve menşe ispatını ayrıca kontrol edin';
    case 'Vietnam': return 'c · ' + fark;
    case 'Sri Lanka': return f >= 61 && f <= 63 ? 'ç · ' + fark : null;
    case 'Bangladeş': return tekstil ? 'd · DÜ' : null;
    case 'Kamboçya': return f >= 61 && f <= 63 ? 'e · DÜ' : null;
    case 'Etiyopya': return kod.startsWith('520942') ? 'f · m.2/1 listesinde yer almıyor, uygulama teyidi gerekli' : null;
    case 'Nepal': return /^(550921|550922|550951)/.test(kod) ? 'g · m.2/1 listesinde yer almıyor, uygulama teyidi gerekli' : null;
    case 'Pakistan': if (tekstil || f === 42 || f === 43) return 'h · DÜ';
  }
  return ekUlkeler.includes(ad) ? 'ğ · yalnız karar eki listede yer alan eşya. Eski GTİP eşleşmesi doğrulanmadı' : null;
}

export function kontrol11799(kod, tarih, ad) {
  if (!validDate(tarih) || tarih < '2027-01-01' || tarih > '2027-01-29' || !/^\d{12}$/.test(kod)) return null;
  const f = Number(kod.slice(0,2));
  if ([5,9,13,14,15,17,18,19,20,21,22,24,44,45,46,93].includes(f) || tarimPayi(kod,tarih)) return null;
  const akct = akctDurumu(kod);
  if (akct === 'kesin') return null;
  const gv = tabloOrani('GV',kod,tarih);
  if (gv && !gv.authority.includes(', II sayılı Liste') && !gv.gecis) return null;
  const bent = inceleme(kod,f,ad);
  if (!bent && ulkeBul(ad)) return null;
  const not = bent ? ad + ' · ilk metin m.2/2-' + bent + '.' : 'Menşeyi m.2 ile karşılaştırın. Paraguay dahil ek liste ülkelerinde eski GTİP eşleşmesini kontrol edin.';
  const eksik = akct ? ' AKÇT kapsamı belirsiz.' : !gv ? ' II sayılı liste teyidi gerekli.' : '';
  return { oran:null, metin:'2018/11799 · Doğrulanmadı, elle kontrol gerekli. AB üzerinden geçerli A.TR ile geliş ve menşe birlikte aranır. ' +
    not + eksik + ' Güncel karar metnini, GTS/STA durumunu ve 3350 II sayılı listenin Ocak geçişini doğrulayın. Otomatik EMY eklenmedi.' };
}
