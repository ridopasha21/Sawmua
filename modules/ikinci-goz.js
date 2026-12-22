// İmza öncesi ikinci göz: KEMT belgesi yazdırılmadan önce dikkat çekici durumları arar. Hata olduğunu söylemez, sorar.
// Yalnız belgedeki satırlar, kullanıcının kendi kararları ve hazır eşya listesinin tahmini kıymetleri karşılaştırılır.
import { fold } from './gtip-ad-arama.js';
import { celisenKararlar } from './kararlar.js';
import { noktali } from './avci.js';

const rakam = g => String(g ?? '').replace(/\D/g, '');
const KAT = 8; // Bu kattan büyük kıymet farkı sorulur (bir fazla sıfır = 10 kat; yuvarlama payı bırakıldı).
const birimAdi = b => { const s = fold(b).replace(/\./g, '').trim(); return /^(gr|g|gram)$/.test(s) ? 'gram' : /^(kg|kilo|kilogram)$/.test(s) ? 'kg' : /^(ad|adet)$/.test(s) ? 'adet' : /^(lt|l|litre)$/.test(s) ? 'litre' : s; };
const sayi = v => { const n = Number(String(v ?? '').trim().replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : null; };
const tl = n => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
const kodYaz = d => d.length === 12 ? noktali(d) : d;

/**
 * items: kemt/model.js validate() kalemleri (cif, fob, directValue kuruş BigInt ya da null).
 * Dönüş: [{ tur, kalemler: [satır no], metin }] — önem sırasıyla. imza(): aynı belgede aynı uyarı ikinci kez durdurmasın diye.
 */
export function tuhafliklar(items, { kararlar = [], hazir = [] } = {}) {
  const l = items.map(r => {
    const q = sayi(r.quantity), k = r.cif ?? r.directValue ?? r.fob ?? null;
    return { no: r.num, ad: r.description, anahtar: fold(r.description + ' ' + (r.model ?? '')).trim(), sade: fold(r.description).trim(), gtip: rakam(r.gtip), q, birim: birimAdi(r.unit), birimYazi: r.unit, toplam: k, birimKiymet: q && k !== null && k > 0n ? Number(k) / 100 / q : null };
  });
  const out = [], grupla = f => { const m = new Map(); for (const x of l) { const a = f(x); if (a) m.set(a, [...(m.get(a) ?? []), x]); } return [...m.values()].filter(g => g.length > 1); };
  // 1. Aynı eşya, farklı GTİP
  for (const g of grupla(x => x.gtip && x.anahtar)) {
    const kodlar = [...new Set(g.map(x => x.gtip))];
    if (kodlar.some(a => kodlar.some(b => !a.startsWith(b) && !b.startsWith(a)))) out.push({ tur: 'gtip', kalemler: g.map(x => x.no), metin: '“' + g[0].ad + '” için iki farklı GTİP var: ' + kodlar.map(kodYaz).join(' ve ') + '.' });
  }
  // 2. Aynı eşya, kat kat farklı birim kıymet
  const kiymetli = new Set();
  for (const g of grupla(x => x.birimKiymet && x.anahtar && x.anahtar + '|' + x.birim)) {
    const s = [...g].sort((a, b) => a.birimKiymet - b.birimKiymet), a = s[0], b = s.at(-1);
    if (b.birimKiymet / a.birimKiymet >= KAT) { kiymetli.add(a.no).add(b.no); out.push({ tur: 'kiymet', kalemler: [a.no, b.no], metin: '“' + a.ad + '” birim kıymeti ' + a.no + '. kalemde ' + tl(a.birimKiymet) + ', ' + b.no + '. kalemde ' + tl(b.birimKiymet) + '. Fazladan sıfır veya kayan virgül olabilir.' }); }
  }
  // 3. Gram yerine kilogram (kıymetli maden, takı)
  const agirlikSor = new Set();
  for (const x of l) if (x.birim === 'kg' && /^71(0[68]|1[0-8])/.test(x.gtip)) { agirlikSor.add(x.no); out.push({ tur: 'birim', kalemler: [x.no], metin: x.no + '. kalem “' + x.ad + '” kilogram yazılmış (' + String(x.q).replace('.', ',') + ' kg). Kıymetli maden ve takıda birim çoğunlukla gramdır; gram olabilir mi?' }); }
  // 4. Hazır eşya listesindeki tahmini kıymetle kat farkı (yalnız ad birebir aynıysa)
  for (const x of l) {
    if (!x.birimKiymet || kiymetli.has(x.no) || agirlikSor.has(x.no)) continue;
    const h = hazir.find(y => fold(y.ad).trim() === x.sade); if (!h) continue;
    const hb = birimAdi(h.birim), oran = x.birimKiymet / Number(h.kiymet), agirlik = { gram: 1, kg: 1000 };
    if (hb !== x.birim) {
      if (!agirlik[hb] || !agirlik[x.birim]) continue;
      const beklenen = Number(h.kiymet) * agirlik[x.birim] / agirlik[hb], kat = x.birimKiymet / beklenen;
      if (kat >= KAT || kat <= 1 / KAT) out.push({ tur: 'birim', kalemler: [x.no], metin: x.no + '. kalem “' + x.ad + '” birimi ' + x.birimYazi + ', birim kıymeti ' + tl(x.birimKiymet) + '. Hazır eşya listesindeki tahmin ' + hb + ' başına ' + tl(Number(h.kiymet)) + '. Gram ve kilogram karışmış olabilir.' });
    } else if (oran >= KAT || oran <= 1 / KAT) out.push({ tur: 'kiymet', kalemler: [x.no], metin: x.no + '. kalem “' + x.ad + '” birim kıymeti ' + tl(x.birimKiymet) + '; hazır eşya listesindeki tahmin ' + tl(Number(h.kiymet)) + '. Sıfır sayısını kontrol et.' });
  }
  // 5. Adet küsuratlı
  for (const x of l) if (['adet', 'cift', 'çift'].includes(x.birim) && x.q && !Number.isInteger(x.q)) out.push({ tur: 'miktar', kalemler: [x.no], metin: x.no + '. kalem “' + x.ad + '” ' + String(x.q).replace('.', ',') + ' ' + x.birimYazi + ' yazılmış. Miktar veya birim yanlış olabilir.' });
  // 6. Birebir aynı satır
  for (const g of grupla(x => x.toplam !== null && x.q && [x.anahtar, x.gtip, x.q, x.birim, x.toplam].join('|'))) out.push({ tur: 'cift', kalemler: g.map(x => x.no), metin: '“' + g[0].ad + '” aynı miktar ve kıymetle ' + g.length + ' kez yazılmış. Çift giriş olabilir.' });
  // 7. Kendi kararıyla çelişen GTİP
  for (const x of l) if (x.gtip.length === 12) {
    const c = celisenKararlar(x.ad, x.gtip, kararlar)[0];
    if (c) out.push({ tur: 'karar', kalemler: [x.no], metin: x.no + '. kalem “' + x.ad + '” ' + kodYaz(x.gtip) + ' yazılmış; ' + c.tarih.split('-').reverse().join('.') + ' tarihli kararında “' + c.ad + '” için ' + kodYaz(c.gtip) + ' demiştin.' });
  }
  return out;
}
export const tuhaflikImzasi = l => l.map(x => x.metin).join('\n');
