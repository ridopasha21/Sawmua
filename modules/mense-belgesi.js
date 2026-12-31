// Vergi Masası’nda menşe ülke ile belge birlikte: hangi belge hangi sütunu açar? Oranlar modules/mense.js’ten gelir, burada yalnız belge kuralı vardır.
// A.TR serbest dolaşımı gösterir, menşei göstermez (2006/10895 sayılı Karar m.3/1-ğ, h). AB menşeli olmayan eşya A.TR ile gelirse GV ve işlenmiş tarım
// ürünündeki tarım payı AB sütunundan (1/95 sayılı OKK m.3, 4, 17-20), İGV Diğer Ülkeler sütunundan alınır; çapraz menşe kümülasyonundaki ülkenin tercihli menşei ispatlanırsa İGV alınmaz (3351 sayılı Karar m.2/2).
import { menseKurali } from './hesap-motoru.js';
import { ulkeBul } from './mense.js';
import { ulkeAnlasmalari } from './mense-rehber.js';
import { anlasmaBul } from '../data/mense/anlasmalar.js';
import { BELGE_ADI } from '../data/mense/belgeler.js';
import { akctDurumu } from '../data/mense/akct.js';

const rakam = v => String(v ?? '').replace(/\D/g, '');
const abMi = ad => Boolean(ulkeBul(ad)?.gruplar.includes('AB'));

/** Ülkeye göre seçilebilecek menşe ispat belgeleri: [{ deger: 'efta:eur1', ad }]. A.TR ayrı alandadır. */
export function belgeSecenekleri(ad, tarih) {
  const ulke = ulkeBul(ad);
  if (!ulke) return [];
  const yap = (id, belgeler) => belgeler.map(b => ({ deger: id + ':' + b, ad: BELGE_ADI[b] }));
  if (abMi(ad)) return yap('ab', ['eur1', 'beyan']);
  const anlasmalar = ulkeAnlasmalari(ad, tarih);
  const out = anlasmalar.flatMap(a => yap(a.id, a.belgeler));
  // Ocakta artışa tabi satırda eski GTS tercihini belgesiyle talep edebilmek gerekir.
  if (tarih >= '2027-01-01' && tarih <= '2027-01-31' && !anlasmalar.some(a => a.id === 'gts')
      && ulkeAnlasmalari(ad, '2026-12-31').some(a => a.id === 'gts')) {
    out.push(...yap('gts', anlasmaBul('gts').belgeler).map(x => ({ ...x, ad: x.ad + ' (12203/12204 geçici m.1)' })));
  }
  // Tabloda serbest ticaret sütunu olup anlaşma kaydı bulunmayan ülke
  return out.length || !ulke.gruplar.includes('S1') ? out : yap('sta', ['eur1', 'beyan']);
}
/** Kalem listesinde ve özet satırında görünen kısa ad. */
export const belgeMetni = g => !g.mense ? '' : [g.atr && 'A.TR', g.belge === 'sahadet' ? BELGE_ADI.sahadet : belgeSecenekleri(g.mense, g.tarih).find(x => x.deger === g.belge)?.ad, (g.atr || g.belge.includes(':')) && !g.belgeOnay && 'teyit edilmedi'].filter(Boolean).join(' · ');
/** İndirim iddiası var mı? (teyit kutusu yalnız o zaman sorulur) */
export const belgeIddiasi = g => Boolean(g.mense && (g.atr || g.belge.includes(':')));

/**
 * Menşe ve belgeye göre uygulanacak kural: { mk, not }.
 * mk: menseKurali biçiminde, kalemHesapla’ya `menseKural` olarak verilir. Belge yoksa ya da teyit edilmediyse Diğer Ülkeler sütunu.
 */
export function belgeKurali(veri, gtip, tarih, g) {
  const tum = menseKurali(veri, gtip, tarih, g.mense, {});
  if (!tum) return { mk: null, not: '' };
  const al = tur => menseKurali(veri, gtip, tarih, g.mense, { tur }), duz = al(''), DU = 'Diğer Ülkeler oranı uygulandı.';
  if (!tum.liste) return { mk: duz, not: 'Bu tarih ve kod için ülke tablosunda satır yok; oranı elle doğrula.' };
  if (!belgeIddiasi(g)) return { mk: duz, not: (g.belge === 'sahadet' ? BELGE_ADI.sahadet + ' indirim sağlamaz. ' : 'İndirim sağlayan belge seçilmedi. ') + DU };
  if (!g.belgeOnay) return { mk: duz, not: 'Belge teyit edilene kadar Diğer Ülkeler oranı uygulanır.' };
  const { liste } = tum, sanayi = liste === 'II sayılı Liste', islenmis = liste === 'III sayılı Liste', akct = sanayi ? akctDurumu(gtip) : '', [id] = g.belge.includes(':') ? g.belge.split(':') : [''];
  const AKCT_ATR = 'Eşya AKÇT (kömür, çelik) ürünü; A.TR bu ürünler için düzenlenmez (2006/10895 m.5/1). ';

  if (abMi(g.mense)) {
    if (!sanayi && !islenmis) return id ? { mk: tum, not: 'Menşe belgesiyle AB oranı uygulandı.' }
      : { mk: duz, not: 'Tarım ve balıkçılık ürününde indirimi A.TR değil, EUR.1 veya menşe beyanı sağlar. ' + DU };
    if (akct === 'kesin') return id ? { mk: tum, not: 'Eşya AKÇT (kömür, çelik) ürünü; menşe belgesiyle AB oranı uygulandı.' }
      : { mk: duz, not: AKCT_ATR + 'İndirim için EUR.1 veya menşe beyanı gerekir. ' + DU };
    if (akct && !(g.atr && id) && !ayniOran(tum, duz)) return supheli(duz, tum, 'Eşyanın AKÇT (kömür, çelik) ürünü olup olmadığı koddan anlaşılmıyor. AKÇT ürününde EUR.1 veya menşe beyanı, diğerinde A.TR geçer.');
    if (g.atr) return { mk: tum, not: 'A.TR ile AB oranı uygulandı.' + (tum.igv ? ' İGV oranı AB menşeli eşya içindir; A.TR menşei göstermez.' : '') };
    return { mk: duz, not: 'AB’den gelen bu eşyada indirimi menşe belgesi değil, A.TR sağlar. ' + DU };
  }

  const a = id ? anlasmaBul(id) : null, erken = Boolean(a?.indirimBasla && tarih < a.indirimBasla);
  const tur = ['d8', 'tps', 'gts'].includes(id) ? id : 'ikili';
  if (g.atr && (sanayi || islenmis) && akct !== 'kesin') {
    const ab = menseKurali(veri, gtip, tarih, 'Almanya', {}), pay = islenmis ? ab?.tarimPayi : null;
    if (!ab?.gv || ab.belirsiz || (islenmis && !pay)) return supheli(duz, { ...duz, gv: null }, 'AB menşeli olmayan bu eşyada A.TR ile uygulanacak oran kesinleşmedi.');
    const capraz = Boolean(a?.kural?.startsWith('pem') && !erken), dip = atrDipnotu(veri, gtip);
    const mk = { ...duz, ozgul: null, belirsiz: false, rejimler: [], tarimPayi: pay, notlar: [...duz.notlar, ...dip],
      gv: { ...ab.gv, mense: g.mense, column: 'AB (A.TR)', authority: 'A.TR ile serbest dolaşım (1/95 sayılı OKK) · ' + ab.gv.authority } };
    if (capraz) {
      if (duz.igv || duz.igvBelirsiz) mk.igv = { percent: '0', source: (duz.igv ?? ab.igv ?? ab.gv).source, authority: '3351 sayılı Karar m.2/2 · çapraz menşe kümülasyonu, tercihli menşe ispatlı' };
      Object.assign(mk, { igvBelirsiz: false, emy: null, emyElle: '', emyDto: '', asgari: null });
    }
    const atrsiz = id && !erken ? al(tur) : duz;
    if (akct && !ayniOran(mk, atrsiz)) return supheli(atrsiz, mk, 'Eşyanın AKÇT (kömür, çelik) ürünü olup olmadığı koddan anlaşılmıyor; AKÇT ürününde A.TR geçmez.');
    const alinan = islenmis ? 'GV ve tarım payı, AB sütunundan' : 'GV, AB oranından';
    return { mk, not: 'A.TR ile ' + alinan + ' alındı. ' + (capraz ? 'Çapraz kümülasyondaki ülkenin menşei ispatlandığı için İGV alınmaz (3351 m.2/2).'
      : 'Eşya AB menşeli olmadığı için İGV varsa Diğer Ülkeler oranıyla alınır (3351 m.2/2).') };
  }
  if (!id) return { mk: duz, not: (akct === 'kesin' ? AKCT_ATR : 'A.TR tarım ve balıkçılık ürününde indirim sağlamaz. ') + DU };
  if (erken) return { mk: duz, not: a.ad + ': vergi indirimi ' + a.indirimBasla.split('-').reverse().join('.') + ' tarihinde başlıyor. ' + DU };
  const mk = al(tur), ayni = ayniOran(mk, duz) && !mk.tarimPayi?.dipnotla && !mk.belirsiz && !mk.rejimler?.length;
  return { mk, not: ayni ? 'Bu belge için tabloda daha düşük oran yok. ' + DU + ' Anlaşmanın kendi listesinde indirim varsa oranı elle yaz.' : (g.atr && akct === 'kesin' ? AKCT_ATR : '') + 'Belgenin oranı uygulandı.' };
}
const ayniOran = (a, b) => ['gv', 'igv', 'emy'].every(k => (a[k]?.percent ?? a[k]) === (b[k]?.percent ?? b[k])) && a.ozgul?.ifade === b.ozgul?.ifade && a.tarimPayi?.gvGrup === b.tarimPayi?.gvGrup;
// İki kuraldan hangisinin geçerli olduğu bilinmiyorsa farklı çıkan oran yazılmaz, elle girilir.
function supheli(a, b, metin) {
  const fark = k => a[k]?.percent !== b[k]?.percent || Boolean(a[k + 'Belirsiz']) !== Boolean(b[k + 'Belirsiz']), mk = { ...a };
  const gv = fark('gv') || a.ozgul?.ifade !== b.ozgul?.ifade, igv = fark('igv');
  const not = 'Doğrulanmadı: ' + metin + ' ' + [gv && 'GV', igv && 'İGV'].filter(Boolean).join(' ve ') + ' oranını elle yaz.' + (!gv && a.gv ? ' GV iki durumda da %' + a.gv.percent.replace('.', ',') + '.' : '');
  if (gv) Object.assign(mk, { gv: null, ozgul: null, rejimler: [], belirsiz: true, dtoNotu: not });
  if (igv) Object.assign(mk, { igv: null, igvBelirsiz: true, igvDtoNotu: not });
  return { mk, not };
}
// Birinci sütundaki “A.TR … eşliğinde ithal edilen …” dipnotu; ek mali yükümlülük doğurabilir.
function atrDipnotu(veri, gtip) {
  const s = veri.gv?.sutunDipnot, kayit = s?.kodlar[rakam(gtip)];
  return !kayit ? [] : kayit.split(';').map(x => s.metinler[+x.split(':')[1]]).filter(m => /^A\.TR/.test(m)).map(m => 'GV dipnotu: ' + m);
}
