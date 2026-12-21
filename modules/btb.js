// Bağlayıcı Tarife Bilgisi (BTB): Ticaret Bakanlığının geçerli BTB kayıtları (scripts/import-btb.py → data/btb/).
// Kayıtta BTB no, GTİP, geçerlilik başlama tarihi, eşyanın tanımı ve sınıflandırmanın gerekçesi var. Görseller kopyalanmaz;
// yalnız Bakanlığın kendi adresinden (resim2.aspx?btbno=…) açılır. BTB yalnız sahibi için bağlayıcıdır (GK m.8–11);
// başka eşyalar için emsal ve inceleme ipucudur.
import { validDate } from '../hesaplama.js';
import { kelimeler, uyum } from './avci.js';

const kok = new URL('../data/btb/', import.meta.url);
const rakam = g => String(g ?? '').replace(/\D/g, '');
let indexSoz = null; const fasilSoz = new Map();

export const btbIndexYukle = () => indexSoz ??= fetch(new URL('index.json', kok)).then(r => { if (!r.ok) throw new Error(); return r.json(); }).catch(e => { indexSoz = null; throw e; });
export const btbFasilYukle = f => {
  if (!fasilSoz.has(f)) fasilSoz.set(f, fetch(new URL(f + '.json', kok)).then(r => { if (!r.ok) throw new Error('BTB faslı yüklenemedi'); return r.json(); }).catch(e => { fasilSoz.delete(f); throw e; }));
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

export function btbKodKayitlari(satirlar, gtip, tarih) {
  const d = rakam(gtip);
  if (d.length !== 12) return { tam: [], yakin: [] };
  const xs = satirlar.map(kayit).filter(x => tarih === undefined || (validDate(tarih) && validDate(x.tarih) && x.tarih <= tarih));
  return { tam: xs.filter(x => x.gtip === d), yakin: xs.filter(x => x.gtip !== d && x.gtip.slice(0, 6) === d.slice(0, 6)) };
}

/** Anlık listedeki, seçilen tarihte başlamış tam ve yakın eşleşmeler. */
export async function btbKod(gtip, tarih) {
  const d = rakam(gtip);
  if (d.length !== 12) return { tam: [], yakin: [] };
  const idx = await btbIndexYukle();
  const f = d.slice(0, 2);
  const rows = Object.keys(idx.kodlar).some(k => k.startsWith(f)) ? await btbFasilYukle(f) : [];
  return btbKodKayitlari(rows, d, tarih);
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

const trTarih = s => String(s).split('-').reverse().join('.');
export function btbTaramaNotu(idx, tarih) {
  const kontrol = idx?.meta?.kontrol;
  return (validDate(kontrol) ? trTarih(kontrol) + ' tarihli Bakanlık geçerli kayıt taraması.' : 'Bakanlık geçerli kayıt taramasının tarihi bilinmiyor.') +
    (kontrol === tarih ? '' : ' Bu anlık liste, seçilen tarihin tam BTB arşivi değildir.');
}

export function btbSatiri(idx, gtip, tarih, tarihliKayitlar) {
  const kaynak = { ad: 'Ticaret Bakanlığı · Bağlayıcı Tarife Bilgisi Geçerli Kayıtlar', url: idx?.meta?.url ?? 'https://uygulama.gtb.gov.tr/BTBBasvuru/Btbler' };
  if (!idx) return { durum: 'bilgi', kaynak, metin: 'BTB listesi yüklenemedi; Bakanlığın BTB aramasından bak.' };
  const ayniGun = validDate(tarih) && tarih === idx.meta?.kontrol;
  const n = tarihliKayitlar ? tarihliKayitlar.tam.length : ayniGun ? btbSayisi(idx, gtip) : null;
  const not = btbTaramaNotu(idx, tarih);
  if (n > 0) return { durum: ayniGun ? 'var' : 'bilgi', kaynak, metin: ayniGun ? `${not} Bu GTİP için ${n} kayıt var.` : `${not} Bu GTİP için seçilen tarihe kadar başlamış ${n} emsal kayıt bulundu.` };
  if (n === 0 && ayniGun && idx.meta?.tamTarama === true)
    return { durum: 'yok', kaynak, metin: not + ' Bu GTİP için taramada eşleşme bulunmadı.' };
  return { durum: 'bilgi', kaynak, metin: not + (n === 0 ? ' Taranan listede seçilen tarihe kadar başlamış eşleşme bulunmadı.' : ' Seçilen tarihteki durum bu özetten doğrulanamaz.') };
}
