// Gümrük vergisi yüzde olmayan kodlar: maktu (10,9 €/hl), bileşik (0,9 €/%vol/hl + 6,4 €/hl) ve en az / en çok sınırlı oranlar (%4,5; en az 0,3 €/adet).
// Kaynak: 3350 sayılı Karar, II sayılı liste (data/ozgul-gv-YYYY.js). Tutar için gereken ölçü ya da avro kuru yoksa vergi sıfır sayılmaz.
import { DONEMLER } from '../data/donemler.js';
import { add, decimal, divideBy, fixed, max, mul } from './decimal.js';

const rakam = v => String(v ?? '').replace(/\D/g, '');
const tr = v => String(v).replace('.', ',');
export const duzOran = v => /^\d+(\.\d+)?$/.test(v ?? '');
// ad: ekranda yazılan birim; alan: istenen ölçü; bolen: ölçünün birime çevrilmesi
const BIRIM = {
  vol: { ad: '€/%vol/hl', alan: 'litre', bolen: 100 }, hl: { ad: '€/hl', alan: 'litre', bolen: 100 }, ton: { ad: '€/1000 kg net', alan: 'net', bolen: 1000 },
  brut: { ad: '€/100 kg brüt', alan: 'brut', bolen: 100 }, metre: { ad: '€/100 m', alan: 'metre', bolen: 100 }, m2: { ad: '€/m²', alan: 'm2', bolen: 1 }, adet: { ad: '€/adet', alan: 'adet', bolen: 1 },
};
export const OLCU_ADI = Object.freeze({ litre: 'Toplam litre', net: 'Net ağırlık (kg)', brut: 'Brüt ağırlık (kg)', metre: 'Uzunluk (metre)', m2: 'Alan (m²)', adet: 'Adet' });

/** Kodun o günkü satırı; yüzde olmayan oranı yoksa null. oranlar ulkeler.json’daki sütunlarla aynı sıradadır. */
export function ozgulSatir(gtip, tarih) {
  const d = rakam(gtip), veri = DONEMLER.map(x => x.gumruk).find(x => x.ozgulGv && tarih >= (x.onceki?.ilkGun ?? x.META.gv.baslangic) && tarih <= x.META.gv.bitis)?.ozgulGv;
  if (!veri || !Object.hasOwn(veri.satirlar, d)) return null;
  const [sira, satir, oranlar, dip] = veri.satirlar[d].split('|'), sayfa = veri.sayfalar[+sira], v = oranlar.split(',');
  sayfa.sutunlar.forEach((g, i) => { const x = veri.gecis.find(k => tarih <= k.bitis && g.includes(k.sutun) && d.startsWith(k.onek)); if (x) v[i] = x.oran; });
  return { satir, sayfa: sayfa.sayfa, sutunlar: sayfa.sutunlar, oranlar: v, diger: v.at(-1), notlar: (dip ? dip.split('.') : []).map(no => ({ no, metin: veri.dipnotlar[sira][no] })),
    karar: veri.meta.karar, liste: veri.meta.liste, url: veri.meta.url, kontrol: veri.meta.kontrol };
}

const parcala = ifade => {
  const [, temel, enAz, enCok] = /^([^<>]+)(?:>([^<>]+))?(?:<([^<>]+))?$/.exec(ifade);
  const terim = t => t.endsWith('%') ? { oran: t.slice(0, -1) } : { tutar: t.split('/')[0], birim: t.split('/')[1] };
  return { temel: temel.split('+').map(terim), enAz: enAz && terim(enAz), enCok: enCok && terim(enCok) };
};
const terimMetni = t => t.oran ? '%' + tr(t.oran) : tr(t.tutar) + ' ' + BIRIM[t.birim].ad;
/** “%4,5 (en az 0,3 €/adet, en çok 0,8 €/adet)” */
export function ozgulMetni(ifade) {
  if (duzOran(ifade)) return '%' + tr(ifade);
  const { temel, enAz, enCok } = parcala(ifade), sinir = [enAz && 'en az ' + terimMetni(enAz), enCok && 'en çok ' + terimMetni(enCok)].filter(Boolean);
  return temel.map(terimMetni).join(' + ') + (sinir.length ? ' (' + sinir.join(', ') + ')' : '');
}

/** Hesap için gerekenler: { olcu: 'litre'|'net'|…, derece: bool, kiymet: bool }. Bir kodda tek ölçü türü vardır. */
export function ozgulGereken(ifade) {
  const { temel, enAz, enCok } = parcala(ifade), t = [...temel, enAz, enCok].filter(Boolean);
  return { olcu: BIRIM[t.find(x => x.birim).birim].alan, derece: t.some(x => x.birim === 'vol'), kiymet: t.some(x => x.oran) };
}

/** TL tutarı (kuruşa yuvarlanır). kiymet: gümrük kıymeti (CIF, TL); olcu: ozgulGereken’deki ölçü; derece: % alkol; kur: 1 avronun TL karşılığı. */
export function ozgulTutar(ifade, { kiymet, olcu, derece, kur }) {
  const { temel, enAz, enCok } = parcala(ifade), g = ozgulGereken(ifade);
  const q = decimal(olcu, OLCU_ADI[g.olcu], { positive: true }), k = decimal(kur, 'Avro kuru', { positive: true }), a = g.derece ? decimal(derece, 'Alkol derecesi', { positive: true }) : null;
  if (a && a[0] > 100n * a[1]) throw new Error('Alkol derecesi %100’ü aşamaz.');
  const hesapla = t => {
    if (t.oran) return divideBy(mul(decimal(kiymet, 'Gümrük kıymeti', { positive: true }), decimal(t.oran, 'Oran')), 100);
    const x = divideBy(mul(mul(decimal(t.tutar, 'Vergi'), q), k), BIRIM[t.birim].bolen);
    return t.birim === 'vol' ? mul(x, a) : x;
  };
  let v = temel.map(hesapla).reduce(add);
  if (enAz) v = max(v, hesapla(enAz));
  if (enCok) { const u = hesapla(enCok); if (max(v, u) === v) v = u; }
  return fixed(v);
}
