// Bağlayıcı Tarife Bilgisi (BTB): Ticaret Bakanlığının geçerli BTB kayıtları (scripts/import-btb.py → data/btb/).
// Kayıtta BTB no, GTİP, geçerlilik başlama tarihi, eşyanın tanımı ve sınıflandırmanın gerekçesi var. Görseller kopyalanmaz;
// yalnız Bakanlığın kendi adresinden (resim2.aspx?btbno=…) açılır. BTB yalnız sahibi için bağlayıcıdır (GK m.8–11);
// başka eşyalar için emsal ve inceleme ipucudur.
import { kelimeler, uyum } from './avci.js';

const kok = new URL('../data/btb/', import.meta.url);
const rakam = g => String(g ?? '').replace(/\D/g, '');
let indexSoz = null; const fasilSoz = new Map();

export const btbIndexYukle = () => indexSoz ??= fetch(new URL('index.json', kok)).then(r => { if (!r.ok) throw new Error(); return r.json(); }).catch(e => { indexSoz = null; throw e; });
export const btbFasilYukle = f => {
  if (!fasilSoz.has(f)) fasilSoz.set(f, fetch(new URL(f + '.json', kok)).then(r => r.ok ? r.json() : []).catch(() => []));
  return fasilSoz.get(f);
};
/** Bütün kayıtlar (Avcı'daki benzer eşya araması için); yalnız gerektiğinde yüklenir. */
export async function btbHepsi() {
  const idx = await btbIndexYukle();
  const fasillar = [...new Set(Object.keys(idx.kodlar).map(k => k.slice(0, 2)))];
  return (await Promise.all(fasillar.map(btbFasilYukle))).flat();
}

const kayit = ([no, gtip, tarih, tanim, gerekce]) => ({ no, gtip, tarih, tanim, gerekce });
export const resimUrl = (idx, no) => (idx?.meta?.resim ?? 'https://uygulama.gtb.gov.tr/BTBBasvuru/resim2.aspx?btbno=') + encodeURIComponent(no);
export const noktali = d => d.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1.$2.$3.$4.$5');

/** Bu GTİP'e verilmiş BTB'ler ve aynı 6 haneli alt pozisyondaki diğer kodlara verilenler. */
export async function btbKod(gtip) {
  const d = rakam(gtip); if (d.length !== 12) return { tam: [], yakin: [] };
  const xs = (await btbFasilYukle(d.slice(0, 2))).map(kayit);
  return { tam: xs.filter(x => x.gtip === d), yakin: xs.filter(x => x.gtip !== d && x.gtip.slice(0, 6) === d.slice(0, 6)) };
}

/** Index'ten hızlı sayım (Sörf ve vergi-önlem satırı için). */
export const btbSayisi = (idx, gtip) => idx?.kodlar?.[rakam(gtip)] ?? 0;

/**
 * Eşya bilgisine benzeyen BTB'ler. Kök eşleşmesi: en az iki kök ve eşya bilgisindeki köklerin en az %60'ı tanımda geçmeli.
 * farkli=true olanlar beyan edilen koddan başka bir koda sınıflandırılmış benzer eşyalardır.
 */
export function btbBenzer(hepsi, metin, beyan, limit = 6) {
  const kokler = kelimeler(metin); if (kokler.length < 2) return [];
  const d = rakam(beyan), out = [];
  for (const r of hepsi) {
    const u = uyum(kokler, r[3]);
    if (u.eslesen.length >= 2 && u.oran >= 0.6) out.push({ ...kayit(r), uyum: u, farkli: d.length === 12 && r[1] !== d });
  }
  return out.sort((a, b) => b.uyum.oran - a.uyum.oran || b.uyum.eslesen.length - a.uyum.eslesen.length).slice(0, limit);
}

export function btbSatiri(idx, gtip) {
  const kaynak = { ad: 'Ticaret Bakanlığı · Bağlayıcı Tarife Bilgisi Geçerli Kayıtlar', url: idx?.meta?.url ?? 'https://uygulama.gtb.gov.tr/BTBBasvuru/Btbler' };
  if (!idx) return { durum: 'bilgi', kaynak, metin: 'BTB listesi yüklenemedi; Bakanlığın BTB aramasından bak.' };
  const n = btbSayisi(idx, gtip);
  return n ? { durum: 'var', kaynak, metin: `Bu GTİP için ${n} geçerli BTB var; tanım, gerekçe ve görsel bağlantısı “Bağlayıcı Tarife Bilgileri” bölümünde.` }
    : { durum: 'yok', kaynak, metin: 'Bu GTİP için geçerli BTB kaydı yok (aynı alt pozisyondaki kodlara verilenler bölümde listelenir).' };
}
