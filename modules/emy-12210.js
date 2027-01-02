// RG 31.12.2026/33477, 3. mükerrer, s.2–3. Bkz. kaynak/2027/12210.md
import { validDate } from '../hesaplama.js';
import { tarimPayi } from './tarim-payi.js';
import { akctDurumu } from '../data/mense/akct.js';
import { tabloOrani } from './gumruk-tablosu.js';
import { satirCoz, ulkeBul } from './mense.js';

export const kaynak12210 = { ad: '12210 sayılı Karar m.1–5 · 30.01.2027', url: 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M3-8.pdf' };
const kambocyaHaric = ('610341 610343 610349 6105 6107 6109 611510 611521 611522 611529 611595 611596 611599 ' +
  '620341 620343 620349 6205 6207 621132 621133 621139 621142 621143 621149 6212 640319 640320 640340 640351 640359 640391 640399 6405 6406').split(' ');
const ortak = ['Bolivya', 'Cape Verde', 'Kırgızistan', 'Özbekistan'];
const formuller = { a: ['DÜ'], b: ['DÜ','GYÜ'], c: ['DÜ'], ç: ['DÜ'], d: ['DÜ','ÖTDÜ'], e: ['DÜ'], f: ['GYÜ','ÖTDÜ'], g: ['DÜ','ÖTDÜ'], ğ: ['DÜ','ÖTDÜ'] };

// m.2/2. GTİP ön ekleri yalnız II sayılı liste kontrolünden sonra kullanılır.
export function bent12210(kod, ad) {
  const f = Number(kod.slice(0, 2)), arada = (a,b) => f >= a && f <= b;
  switch (ad) {
    case 'Bangladeş': return arada(50,63) ? 'a' : null;
    case 'Hindistan': return [25,27,28,29,39,40,68,69,70,78,79].includes(f) || arada(50,60) || arada(71,76) || arada(81,89) ? null : 'b';
    case 'Kamboçya': return arada(61,64) && !kambocyaHaric.some(p => kod.startsWith(p)) ? 'c' : null;
    case 'Etiyopya': return kod.startsWith('520942') ? 'ç' : null;
    case 'Filipinler': return 'd';
    case 'Nepal': return /^(550921|550922|550951)/.test(kod) ? 'e' : null;
    case 'Pakistan': return arada(42,43) || arada(50,63) ? 'g' : 'f';
    case 'Sri Lanka': return arada(61,63) ? 'ğ' : 'f';
    default: return ortak.includes(ad) ? 'f' : null;
  }
}

export function kapsam12210(kod, tarih, ad) {
  if (!validDate(tarih) || tarih < '2027-01-30' || tarih > '2027-12-31' || !/^\d{12}$/.test(kod)) return null;
  const f = Number(kod.slice(0,2));
  if ([4,5,9,93].includes(f) || (f >= 13 && f <= 15) || (f >= 17 && f <= 22) || f === 24) return null;
  const akct = akctDurumu(kod);
  if (akct === 'kesin' || tarimPayi(kod, tarih)) return null;
  const gv = tabloOrani('GV', kod, tarih);
  if (gv && !gv.authority.includes(', II sayılı Liste') && !gv.gecis) return null;
  const bent = bent12210(kod, ad);
  if (!bent && ulkeBul(ad)) return null;
  const grup = formuller[bent];
  const sart = !bent ? 'M.2/2 kapsamındaki menşeyi seçin.' : 'M.2/2-' + bent + ' · ' + ad + ' · ' + grup.join(' − ') + ' GV oranı.';
  const eksik = akct ? 'AKÇT kapsamı doğrulanmadı.' : !gv || !gv.authority.includes(', II sayılı Liste') ? 'II sayılı liste doğrulanmadı.' : '';
  return { bent, grup, gv, eksik, metin: ['12210 · AB üzerinden geçerli A.TR ile ithalatta koşullu EMY.', sart, eksik].filter(Boolean).join(' ') };
}

function oranlar(veri, kod, grup) {
  const s = satirCoz(veri, kod);
  if (s?.sayfa.liste !== 'II sayılı Liste' || veri.sutunDipnot?.kodlar?.[kod]) return null;
  const v = grup.map(g => s.sutunlar.find(x => x.tur === 'GV' && x.gruplar.includes(g))?.oran);
  return v.every(x => /^\d+(\.\d+)?$/.test(x)) ? v.map(Number) : null;
}

/** II sayılı listenin o günkü sütunlarından EMY oranı; sütun, dipnot ya da Ocak geçişi doğrulanmıyorsa null. 2018/11799 da kullanır. */
export function sutunFarki(veri, kod, tarih, gv, grup) {
  const v = veri?.tarih === tarih && veri.meta?.sha256 === gv.sha256 && !gv.footnotes?.length && oranlar(veri, kod, grup);
  // Artış geçişinde eski sütunları doğrulamadan Ocak ayında yeni oranı kullanma.
  if (!v || (grup[0] === 'DÜ' && v[0] !== Number(gv.percent)) || v[0] < (v[1] ?? 0) ||
      (tarih <= '2027-01-31' && (veri.oncekiYil?.tarih !== '2026-12-31' || oranlar(veri.oncekiYil, kod, grup)?.join() !== v.join()))) return null;
  const oran = String(Number((v[0] - (v[1] ?? 0)).toFixed(8)));
  return { oran, metin: v.map(x => '%' + String(x).replace('.', ',')).join(' − ') + ' = %' + oran.replace('.', ',') + ' · ' + gv.authority };
}

export function emy12210(g, veri) {
  const kod = String(g.gtip).trim().replace(/\./g, ''), k = kapsam12210(kod, g.tarih, g.mense);
  if (!k) return null;
  const bekle = neden => ({ oran: null, metin: k.metin + ' ' + neden });
  if (!k.bent || k.eksik) return bekle('Kapsam doğrulanmadı.');
  if (g.atr !== true || g.abGelis === 'hayir') return bekle('AB üzerinden geliş ve A.TR birlikte aranır. Bu karardan tutar eklenmedi.');
  if (g.belgeOnay !== true || g.abGelis !== 'evet') return bekle('Belge ve AB üzerinden geliş teyidi bekleniyor.');
  const f = sutunFarki(veri, kod, g.tarih, k.gv, k.grup);
  return f ? { oran: f.oran, metin: k.metin + ' ' + f.metin, url: k.gv.source } : bekle('Tarihli GV sütunları veya dipnotlar doğrulanmadı.');
}
