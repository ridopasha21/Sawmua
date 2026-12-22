// Ürün havuzundaki “Hazır eşya” listesi. Vergi saklamaz: her eşya, seçilen tarih ve kıymetle yeniden hesaplanır.
// Silinen eşyanın yalnız numarası bu tarayıcıda tutulur; liste dosyası değişmediği için her zaman geri getirilebilir.
import { HAZIR_ESYA } from '../data/hazir-esya.js';
import { bosGirdi, kalemHesapla, kemtSatiri } from './hesap-motoru.js';

const ANAHTAR = 'sawmua-hazir-esya-silinen-v1';
export const hazirGruplar = Object.freeze(Object.keys(HAZIR_ESYA));
export const hazirListe = Object.freeze(hazirGruplar.flatMap(grup => HAZIR_ESYA[grup].map(([no, ad, kod, birim, kiymet, hacim = '', derece = '', kontrol = 0]) =>
  Object.freeze({ no, ad, grup, gtip: kod.slice(0, 4) + '.' + kod.slice(4).match(/../g).join('.'), birim, kiymet: String(kiymet), hacim, derece, kontrol: kontrol === 1 }))));
const dizin = new Map(hazirListe.map(x => [x.no, x]));
export const hazirBul = no => dizin.get(no) ?? null;

const sade = v => String(v).toLocaleLowerCase('tr-TR').replaceAll('ı', 'i').normalize('NFD').replace(/\p{M}/gu, '');
/** Ad, grup veya GTİP ile arama. Büyük-küçük harf, Türkçe harf ve kelime sırası fark etmez; rakamlar GTİP başlangıcıdır. */
export function hazirAra(sorgu) {
  const q = sade(sorgu).trim(), kod = q.replace(/[.\s]/g, '');
  if (!q) return hazirListe;
  if (/^\d{4,12}$/.test(kod)) return hazirListe.filter(x => x.gtip.replaceAll('.', '').startsWith(kod));
  const kelimeler = q.split(/\s+/);
  const uyar = m => kelimeler.every(k => m.includes(k)), adla = hazirListe.filter(x => uyar(sade(x.ad)));
  // Adı uyan varsa yalnız onlar: “çanta” araması “Ayakkabı ve çanta” grubundaki ayakkabıları getirmez.
  return adla.length ? adla : hazirListe.filter(x => uyar(sade(x.ad + ' ' + x.grup)));
}

export function silinenler(depo = localStorage) {
  try { const v = JSON.parse(depo.getItem(ANAHTAR) ?? '[]'); return new Set(Array.isArray(v) ? v.filter(n => dizin.has(n)) : []); }
  catch { return new Set(); }
}
function yaz(kume, depo) {
  try { depo.setItem(ANAHTAR, JSON.stringify([...kume].sort((a, b) => a - b))); }
  catch { throw new Error('Tarayıcı bu değişikliği saklayamadı.'); }
}
export function hazirSil(no, depo = localStorage) { const s = silinenler(depo); s.add(no); yaz(s, depo); }
export function hazirGeriGetir(no = null, depo = localStorage) { const s = silinenler(depo); if (no === null) s.clear(); else s.delete(no); yaz(s, depo); }

/** Eşyayı verilen miktar, birim kıymet (CIF, TL) ve tarihle hesaplar. Eksik vergi sıfır sayılmaz; `eksik` listesinde döner. */
export function hazirHesap(esya, tarih, miktar = '1', kiymet = esya.kiymet) {
  return kalemHesapla({ ...bosGirdi(tarih), ad: esya.ad, gtip: esya.gtip, miktar: String(miktar), birim: esya.birim, giris: 'birim', kiymet: String(kiymet), hacim: esya.hacim, derece: esya.derece });
}
/** KEMT satırı. Hesabı tamamlanmayan eşya belgeye geçmez. */
export function hazirSatir(esya, tarih, miktar, kiymet) {
  const s = hazirHesap(esya, tarih, miktar, kiymet);
  if (!s.tamam) throw new Error(esya.ad + ': ' + (s.hatalar[0]?.metin ?? 'eksik vergi var (' + s.eksik.map(x => x.ad).join(', ') + ').') );
  return kemtSatiri(s);
}
/** Eksik vergili eşyayı Vergi Masası’nda açan bağlantı. */
export const masaBaglantisi = (esya, tarih, miktar = '1', kiymet = esya.kiymet) => '../hesap/?' + new URLSearchParams({ ad: esya.ad, gtip: esya.gtip.replaceAll('.', ''), date: tarih, miktar, birim: esya.birim, giris: 'birim', kiymet, ...(esya.hacim ? { hacim: esya.hacim, derece: esya.derece } : {}) });
