// Tarife saptırması riski: eşya bazında, aynı pozisyondaki kodlar arasında hangi beyanın yükümlülükten kaçırdığı.
// “Bu eşya şu kodda olmalıyken şu koda saptırılabilir” (aşağı) ve “Bu kod beyan edildiyse eşya aslında şu olabilir” (yukarı).
// Yalnız sitedeki resmî kaynaklı veriler kullanılır: GV, İGV, ÖTV, KDV, EMY, TRT bandrolü, gözetim, damping, korunma,
// ihtisas gümrüğü ve özel ÖTV (III sayılı liste). Kaydı olmayan vergi karşılaştırılmaz (sıfır sayılmaz).
import { payMetni, tarimPayi, tarimPayiVar } from './tarim-payi.js';
import { vergiOzeti } from './gtip-karti.js';
import { gozetimBul, gozetimBelirsiz, esikMetni } from './gozetim.js';
import { dampingBul, korunmaBul, korunmaDonemi, ulkeUyar } from './tpsa.js';
import { trtBandrolSatirlari } from './vergi-onlem.js';
import { requiresSpecialExcise } from './ithalat-otv-kdv.js';
import { gtipTaxes } from './gtip-tax.js';
import { ihtisasBul } from './ihtisas.js';
import { ugdOzeti } from './urun-guvenligi.js';
import { donemDisi, guncelListeUyarisi } from './liste-donemi.js';
import { izinBul } from './ithalat-izin.js';
import { kontenjanBul, sanayiBul, ekKontenjanBul, ekDurumu, kontenjanDonemi } from './kontenjan.js';
import { kullanilmisBul } from './kullanilmis.js';
import { emyDipnotlari, tabloOrani } from './gumruk-tablosu.js';
export { ihtisasBul, ihtisasYukle } from './ihtisas.js';

const rakam = g => String(g ?? '').replace(/\D/g, '');
const yuzde = v => '%' + String(Math.round(v * 100) / 100).replace('.', ',');
const nokta = d => d.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1.$2.$3.$4.$5');

/**
 * Bir kodun yükümlülük profili. veri: { gozetim, tpsa, ihtisas, ugd, izin, kontenjan, kullanilmis } (her biri yüklenemediyse null), ulke: mense.js kaydı ya da null.
 * izin, kontenjan ve kullanilmis yalnız verildiyse profile girer; verilmeyen ya da dönemi geçmiş liste null kalır (“yok” sayılmaz).
 * vergi: { GV, İGV, ÖTV, KDV } → sayı (yüzde) ya da null (kayıt yok / seçim / özel hesap: karşılaştırılmaz).
 * otvDurum: ÖTV kaydının durumu (oran, uygulanmaz, secim, ozel, yok); oranı null olan kodda nedenini gösterir.
 * yuk: 100 birim kıymete düşen GV + İGV + ÖTV + KDV (zincir); dördü de biliniyorsa.
 */
export function kodProfili(gtip, tarih, veri = {}, ulke = null) {
  const d = rakam(gtip), ozet = vergiOzeti(d, tarih);
  if (!ozet) return null;
  const vergi = Object.fromEntries(['GV', 'İGV', 'ÖTV', 'KDV'].map(t => {
    const v = ozet[t];
    return [t, v?.durum === 'uygulanmaz' ? 0 : v?.durum === 'oran' && /^\d+(\.\d+)?$/.test(String(v.oran)) ? Number(v.oran) : null];
  }));
  // Yalnız güncel hâli tutulan listeler geçmiş yılda karşılaştırılmaz (null: “yok” sayılmaz).
  if (guncelListeUyarisi(tarih)) veri = { ...veri, gozetim: null, tpsa: null, ihtisas: null, kontenjan: null };
  const { GV: g, 'İGV': i, 'ÖTV': o, KDV: k } = vergi;
  const yuk = [g, i, o, k].every(x => x !== null) ? g + i + o * (100 + g + i) / 100 + k * (100 + g + i + o * (100 + g + i) / 100) / 100 : null;
  const gv = gtipTaxes(nokta(d), tarih).find(r => r.kind === 'GV');
  const gzSonuc = veri.gozetim ? gozetimBul(veri.gozetim, d, tarih) : null, gz = gzSonuc && !gozetimBelirsiz(gzSonuc) ? gzSonuc.kesin : null;
  const dmp = veri.tpsa ? dampingBul(veri.tpsa, d, tarih).kesin.filter(r => ulkeUyar(r, ulke)) : null;
  const krn = veri.tpsa && tarih < '2027-01-01' ? korunmaBul(veri.tpsa, d).kesin.filter(r => ulkeUyar(r, ulke) && korunmaDonemi(r, tarih)) : null;
  return {
    kod: d, vergi, yuk, otvDurum: ozet['ÖTV'].durum,
    emy: gv?.emy && Number(gv.emy) > 0 ? Number(gv.emy) : 0,
    emyDipnot: emyDipnotlari(gv?.footnotes ?? tabloOrani('GV', d, tarih)?.footnotes).diger.map(n => n.metin).concat(tarimPayiVar(d, tarih) ? ['Tarım payı ' + payMetni(tarimPayi(d, tarih).pay)] : []),
    trt: trtBandrolSatirlari(d).length > 0,
    ozelOtv: requiresSpecialExcise(d, tarih),
    gozetim: gz && gz.map(k => esikMetni(k) || 'gözetim belgesi / kayıt'),
    damping: dmp && [...new Set(dmp.map(r => r.ulke + ' ' + r.oran))],
    korunma: krn && krn.map(r => r.madde + ': ' + korunmaDonemi(r, tarih).miktar),
    ihtisas: veri.ihtisas ? ihtisasBul(veri.ihtisas, d).map(k => k.ad + (k.kosul ? ' (' + k.kosul + ')' : '')) : null,
    ugd: veri.ugd && !donemDisi(veri.ugd, tarih) ? ugdOzeti(veri.ugd, d, tarih) : null,
    izin: veri.izin && !donemDisi(veri.izin, tarih) ? [...new Set(izinBul(veri.izin, d).map(k => k.teblig.ad + ' (İthalat: ' + k.teblig.no + ')'))] : null,
    kontenjan: veri.kontenjan ? kontenjanOzeti(veri.kontenjan, d, tarih, ulke) : null,
    kullanilmis: veri.kullanilmis && !donemDisi(veri.kullanilmis, tarih) ? kullanilmisOzeti(kullanilmisBul(veri.kullanilmis, d)) : null,
  };
}

// Kontenjan bir yükümlülük değil, belgeyle kullanılan vergi indirimidir; miktarı ve şartları Araştırma'daki kontenjan satırındadır.
function kontenjanOzeti(veri, d, tarih, ulke) {
  const tarim = [...new Set(kontenjanBul(veri, d, ulke).filter(r => kontenjanDonemi(r, tarih) !== 'disinda').map(r => r.karar.ulkeler.map(u => u === '@AB' ? 'Avrupa Birliği' : u).join(' / ')))];
  const sanayi = [...new Set(sanayiBul(d, tarih).map(r => r.karar.ad))];
  const ek = [...new Set(ekKontenjanBul(d, ulke, tarih).filter(r => ekDurumu(r, ulke, tarih) !== 'disinda').map(r => r.karar.ad + (r.karar.ulke ? ', ' + r.karar.ulke : '')))];
  return [...tarim.map(u => 'Tarım: ' + u), ...sanayi.map(k => 'Sanayi: ' + k), ...ek];
}
// Kullanılmış eşya her kodda izne tabidir; fark, kodun Ek-1 listesinde olup olmadığı ve kıymet ile yaş şartıdır.
function kullanilmisOzeti(x) {
  if (!x) return { listede: false, metin: 'Ek-1 dışında: 0962 izin belgesi' };
  const sart = [x.kiymet ? 'en az ' + x.kiymet + ' ABD doları/' + String(x.birim).toLocaleLowerCase('tr-TR') : '', x.yas ? 'en çok ' + x.yas + ' yaş' : ''].filter(Boolean);
  return { listede: true, metin: 'Ek-1 listesinde: 0970 izin belgesi' + (sart.length ? ' (' + sart.join(', ') + ')' : '') };
}

/**
 * Doğru kod yerine saptırılan kod beyan edilirse elde edilen avantajlar.
 * Dönüş: { puan, maddeler: [metin], vergiFarki } — puan sıralama içindir, hukuki değer taşımaz.
 */
export function avantaj(dogru, saptirilan) {
  const maddeler = [];
  let puan = 0;
  for (const t of ['GV', 'İGV', 'ÖTV', 'KDV']) {
    const a = dogru.vergi[t], b = saptirilan.vergi[t];
    if (a !== null && b !== null && b < a) maddeler.push(t + ' ' + yuzde(a) + ' → ' + yuzde(b));
  }
  let vergiFarki = null;
  if (dogru.yuk !== null && saptirilan.yuk !== null) {
    vergiFarki = dogru.yuk - saptirilan.yuk;
    if (vergiFarki > 0.005) { puan += vergiFarki; maddeler.push('100 TL kıymette yaklaşık ' + String(Math.round(vergiFarki * 100) / 100).replace('.', ',') + ' TL daha az vergi'); }
  } else puan += maddeler.length * 2;
  if (dogru.emy > saptirilan.emy) { puan += dogru.emy - saptirilan.emy; maddeler.push('Ek Mali Yükümlülük ' + yuzde(dogru.emy) + ' → ' + yuzde(saptirilan.emy)); }
  const kacis = (ad, a, b, ek = 15) => { if (a?.length && b && !b.length) { puan += ek; maddeler.push(ad + ': ' + a.join('; ')); } };
  if (!saptirilan.emy) kacis('Dipnottaki Ek Mali Yükümlülükten kaçar', dogru.emyDipnot, saptirilan.emyDipnot ?? [], 20);
  kacis('Gözetimden kaçar', dogru.gozetim, saptirilan.gozetim);
  kacis('Damping/telafi edici vergiden kaçar', dogru.damping, saptirilan.damping, 25);
  kacis('Korunma önleminden kaçar', dogru.korunma, saptirilan.korunma, 20);
  kacis('İhtisas gümrüğünden kaçar', dogru.ihtisas, saptirilan.ihtisas, 10);
  kacis('Uygunluk denetiminden kaçar', dogru.ugd?.denetim, saptirilan.ugd?.denetim, 15);
  kacis('İthal yasağından kaçar', dogru.ugd?.yasak, saptirilan.ugd?.yasak, 40);
  kacis('İthalat izninden kaçar', dogru.izin, saptirilan.izin, 30);
  if (dogru.trt && !saptirilan.trt) { puan += 5; maddeler.push('TRT bandrolü listesinden çıkar'); }
  if (dogru.ozelOtv && !saptirilan.ozelOtv) { puan += 30; maddeler.push('Özel ÖTV’den (III sayılı liste: alkol, tütün) çıkar'); }
  if (saptirilan.kontenjan?.length && dogru.kontenjan && !dogru.kontenjan.length) maddeler.push('Tarife kontenjanı olanağı yalnız beyan edilen kodda: ' + saptirilan.kontenjan.join('; '));
  return { puan, maddeler, vergiFarki };
}

/**
 * Seçili kod için iki yönlü saptırma listesi. kodlar: 2026 cetvelindeki 12 haneli kodlar (sıralı).
 * Karşılaştırma aynı pozisyondaki (4 hane) kodlarla yapılır; aynı alt pozisyondakiler işaretlenir.
 */
export function saptirmaRiski(gtip, tarih, kodlar, veri = {}, { ulke = null, limit = 8 } = {}) {
  const d = rakam(gtip), ben = kodProfili(d, tarih, veri, ulke);
  if (!ben) return { asagi: [], yukari: [] };
  const asagi = [], yukari = [];
  for (const c of kodlar) {
    if (c === d || !c.startsWith(d.slice(0, 4))) continue;
    const o = kodProfili(c, tarih, veri, ulke);
    if (!o) continue;
    const ayniAlt = c.slice(0, 6) === d.slice(0, 6);
    const a = avantaj(ben, o), y = avantaj(o, ben);
    if (a.maddeler.length) asagi.push({ kod: c, ayniAlt, ...a });
    if (y.maddeler.length) yukari.push({ kod: c, ayniAlt, ...y });
  }
  const sirala = l => l.sort((x, y) => y.puan - x.puan || (y.ayniAlt - x.ayniAlt) || x.kod.localeCompare(y.kod)).slice(0, limit);
  return { profil: ben, asagi: sirala(asagi), yukari: sirala(yukari) };
}
