// Vergi Masası’nda menşe ülke ile belge birlikte: hangi belge hangi sütunu açar? Oranlar modules/mense.js’ten gelir, burada yalnız belge kuralı vardır.
// A.TR serbest dolaşımı gösterir, menşei göstermez (2006/10895 sayılı Karar). AB menşeli olmayan eşya A.TR ile gelirse GV AB sütunundan, İGV Diğer
// Ülkeler sütunundan alınır; çapraz menşe kümülasyonundaki ülkenin tercihli menşei ispatlanırsa İGV alınmaz (3351 sayılı Karar m.2/2).
import { menseKurali } from './hesap-motoru.js';
import { ulkeBul } from './mense.js';
import { ulkeAnlasmalari } from './mense-rehber.js';
import { anlasmaBul } from '../data/mense/anlasmalar.js';
import { BELGE_ADI } from '../data/mense/belgeler.js';

const rakam = v => String(v ?? '').replace(/\D/g, '');
const abMi = ad => Boolean(ulkeBul(ad)?.gruplar.includes('AB'));
// Türkiye-AKÇT Anlaşması Ek 1’de (RG 01.08.1996/22714 mükerrer) kodu geçen pozisyonlar. Pozisyonun tamamı AKÇT ürünü olmayabilir; bu yüzden yalnız uyarı üretir.
const AKCT = new Set(['2601', '2602', '2701', '2702', '2704', '7201', '7202', '7203', '7204', '7206', '7207', '7208', '7209', '7210', '7211', '7212', '7213', '7214', '7215', '7216',
  '7218', '7219', '7220', '7221', '7222', '7224', '7225', '7226', '7227', '7228', '7301', '7302']);

/** Ülkeye göre seçilebilecek menşe ispat belgeleri: [{ deger: 'efta:eur1', ad }]. A.TR ayrı alandadır. */
export function belgeSecenekleri(ad) {
  const ulke = ulkeBul(ad);
  if (!ulke) return [];
  const yap = (id, belgeler) => belgeler.map(b => ({ deger: id + ':' + b, ad: BELGE_ADI[b] }));
  if (abMi(ad)) return yap('ab', ['eur1', 'beyan']);
  const out = ulkeAnlasmalari(ad).flatMap(a => yap(a.id, a.belgeler));
  // Tabloda serbest ticaret sütunu olup anlaşma kaydı bulunmayan ülke
  return out.length || !ulke.gruplar.includes('S1') ? out : yap('sta', ['eur1', 'beyan']);
}
/** Kalem listesinde ve özet satırında görünen kısa ad. */
export const belgeMetni = g => !g.mense ? '' : [g.atr && 'A.TR', g.belge === 'sahadet' ? BELGE_ADI.sahadet : belgeSecenekleri(g.mense).find(x => x.deger === g.belge)?.ad, (g.atr || g.belge.includes(':')) && !g.belgeOnay && 'teyit edilmedi'].filter(Boolean).join(' · ');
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
  const { liste } = tum, sanayi = liste === 'II sayılı Liste', islenmis = liste === 'III sayılı Liste', akct = AKCT.has(rakam(gtip).slice(0, 4)), [id] = g.belge.includes(':') ? g.belge.split(':') : [''];

  const akctNotu = akct ? ' Eşya AKÇT (kömür, çelik) ürünüyse A.TR geçmez; EUR.1 veya menşe beyanı gerekir.' : '';
  if (abMi(g.mense)) {
    if (g.atr && (sanayi || islenmis)) return { mk: tum, not: 'A.TR ile AB oranı uygulandı.' + (tum.igv ? ' İGV oranı AB menşeli eşya içindir; A.TR menşei göstermez.' : '') + akctNotu };
    if (id && !(sanayi || islenmis)) return { mk: tum, not: 'Menşe belgesiyle AB oranı uygulandı.' };
    if (id && akct) return { mk: tum, not: 'Menşe belgesiyle AB oranı uygulandı. Eşya AKÇT (kömür, çelik) ürünü değilse A.TR gerekir.' };
    return { mk: duz, not: (g.atr ? 'Tarım ve balıkçılık ürününde indirimi A.TR değil, EUR.1 veya menşe beyanı sağlar. ' : 'AB’den gelen bu eşyada indirimi menşe belgesi değil, A.TR sağlar. ') + DU };
  }

  const a = id ? anlasmaBul(id) : null, erken = Boolean(a?.indirimBasla && tarih < a.indirimBasla);
  const tur = ['d8', 'tps', 'gts'].includes(id) ? id : 'ikili';
  if (g.atr && (sanayi || islenmis)) {
    const ab = menseKurali(veri, gtip, tarih, 'Almanya', {});
    if (islenmis || !ab?.gv || ab.belirsiz) {
      const neden = 'Doğrulanmadı: AB menşeli olmayan bu eşyada A.TR ile uygulanacak oran kesinleşmedi. Oranı elle yaz.';
      return { mk: { ...duz, gv: null, ozgul: null, belirsiz: true, dtoNotu: neden }, not: neden };
    }
    const capraz = Boolean(a?.kural?.startsWith('pem') && !erken), dip = atrDipnotu(veri, gtip);
    const mk = { ...duz, ozgul: null, belirsiz: false, rejimler: [], notlar: [...duz.notlar, ...dip],
      gv: { ...ab.gv, mense: g.mense, column: 'AB (A.TR)', authority: 'A.TR ile serbest dolaşım (1/95 sayılı OKK) · ' + ab.gv.authority } };
    if (capraz) {
      if (duz.igv || duz.igvBelirsiz) mk.igv = { percent: '0', source: (duz.igv ?? ab.igv ?? ab.gv).source, authority: '3351 sayılı Karar m.2/2 · çapraz menşe kümülasyonu, tercihli menşe ispatlı' };
      Object.assign(mk, { igvBelirsiz: false, emy: null, emyElle: '', emyDto: '' });
    }
    return { mk, not: (capraz ? 'A.TR ile GV, AB oranından alındı. Çapraz kümülasyondaki ülkenin menşei ispatlandığı için İGV alınmaz (3351 m.2/2).'
      : 'A.TR ile GV, AB oranından alındı. Eşya AB menşeli olmadığı için İGV varsa Diğer Ülkeler oranıyla alınır (3351 m.2/2).') + (akct ? ' AKÇT (kömür, çelik) ürününde A.TR geçmez; oranı elle doğrula.' : '') };
  }
  if (!id) return { mk: duz, not: 'A.TR tarım ve balıkçılık ürününde indirim sağlamaz. ' + DU };
  if (erken) return { mk: duz, not: a.ad + ': vergi indirimi ' + a.indirimBasla.split('-').reverse().join('.') + ' tarihinde başlıyor. ' + DU };
  const mk = al(tur), ayni = ['gv', 'igv', 'emy'].every(k => (mk[k]?.percent ?? mk[k]) === (duz[k]?.percent ?? duz[k])) && mk.ozgul?.ifade === duz.ozgul?.ifade && mk.tarimPayi?.gvGrup === duz.tarimPayi?.gvGrup && !mk.tarimPayi?.dipnotla && !mk.belirsiz && !mk.rejimler?.length;
  return { mk, not: ayni ? 'Bu belge için tabloda daha düşük oran yok. ' + DU + ' Anlaşmanın kendi listesinde indirim varsa oranı elle yaz.' : 'Belgenin oranı uygulandı.' };
}
// Birinci sütundaki “A.TR … eşliğinde ithal edilen …” dipnotu; ek mali yükümlülük doğurabilir.
function atrDipnotu(veri, gtip) {
  const s = veri.gv?.sutunDipnot, kayit = s?.kodlar[rakam(gtip)];
  return !kayit ? [] : kayit.split(';').map(x => s.metinler[+x.split(':')[1]]).filter(m => /^A\.TR/.test(m)).map(m => 'GV dipnotu: ' + m);
}
