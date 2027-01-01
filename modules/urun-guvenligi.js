// Ürün güvenliği ve denetimi (2026 tebliğleri): bir GTİP hangi tebliğin hangi ekinde geçiyor.
// Veri: data/gumruk/urun-guvenligi.json (scripts/import-urun-guvenligi.py; Mevzuat Bilgi Sistemi konsolide metinleri).
// GTİP eşleşmesi denetimin kesin olduğu anlamına gelmez: tanım, istisna, rejim ve muafiyet koşulları tebliğdedir.
import { TGTC_KODLARI } from '../data/arsiv/2026/tgtc-kodlari.js';

let soz = null;
export const ugdYukle = (url = new URL('../data/gumruk/urun-guvenligi.json', import.meta.url)) =>
  soz ??= fetch(url).then(r => { if (!r.ok) throw new Error(); return r.json(); }).catch(e => { soz = null; throw e; });

let tgtc = null;
const cetvelde = k => {   // bütün kod önekleri bir kez kümeye alınır
  if (!tgtc) { tgtc = new Set(); for (const g of TGTC_KODLARI.split('|')) { const [b, s] = g.split(':'); for (const x of s.split(',')) { const c = b + x; for (let i = 1; i <= c.length; i++) tgtc.add(c.slice(0, i)); } } }
  return tgtc.has(k);
};
const rakam = g => String(g ?? '').replace(/\D/g, '');
const noktali = k => k.length === 12 ? k.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1.$2.$3.$4.$5') : k.length === 4 ? k.slice(0, 2) + '.' + k.slice(2) : k.replace(/^(\d{4})(\d+)$/, (m, a, b) => a + '.' + b.match(/.{1,2}/g).join('.'));

/**
 * { kesin: [{ teblig, ek, kod, sira }], olasi, baslamadi, eskiEk } — olası: tebliğdeki kod 2026 cetvelinde yok, aynı 8 haneli alt pozisyonda.
 * Tarih verilirse o gün yürürlükte olmayan tebliğler baslamadi’ya, sonradan değiştirilmiş ekler eskiEk’e ayrılır; ikisi de kesin sayılmaz.
 */
export function ugdBul(veri, gtip, tarih) {
  const d = rakam(gtip), kesin = [], olasi = [], baslamadi = [], eskiEk = [];
  if (d.length !== 12 || !veri) return { kesin, olasi, baslamadi, eskiEk };
  for (const t of veri.tebligler) for (const e of t.ekler) {
    const kosulluHaric = (e.kosulluHaric ?? []).some(h => d.startsWith(h));
    if (!kosulluHaric && (e.haric ?? []).some(h => d.startsWith(h))) continue;
    for (const [kod, sira, tanim] of e.satirlar) {
      const tam = d.startsWith(kod);
      if (!tam && !(kod.length > 8 && kod.slice(0, 8) === d.slice(0, 8) && !cetvelde(kod))) continue;
      const baslangic = e.yururluk ?? t.yururluk;
      const kume = tarih && baslangic > tarih ? baslamadi : tarih && e.surumBaslangici > tarih ? eskiEk : tam && !kosulluHaric ? kesin : olasi;
      kume.push({ teblig: t, ek: e, kod, sira, tanim, ...(kosulluHaric ? { kosulluHaric: true } : {}) });
    }
  }
  return { kesin, olasi, baslamadi, eskiEk };
}

const kucuk = m => m.toLocaleLowerCase('tr-TR');
const belgeler = t => [...new Set(t.belgeler.map(b => kucuk(b.split(': ').slice(1).join(': ')).replace(/[\s:(\d)]+$/, '')))];
const satirMetni = x => x.teblig.ad + ' (' + x.teblig.no + ') · ' + x.ek.ek + (x.sira ? ', sıra ' + x.sira : '') + ': ' + kucuk(x.ek.baslik) +
  ' · ' + noktali(x.kod) + (x.tanim ? ' “' + x.tanim + '”' : '') +
  (x.ek.tur === 'yasak' ? ' · ithali yasak (tanımdaki koşulla)' : x.ek.tur === 'bildirim' ? ' · bildirime tabi' : '') +
  (x.ek.kosul ? ' · ' + x.ek.kosul : '') +
  (x.teblig.tareks ? ' · TAREKS' : '') + (belgeler(x.teblig).length ? ' · tebliğdeki belgeler: ' + belgeler(x.teblig).join(', ') : '');

const trTarih = t => t.split('-').reverse().join('.');
/** Seçilen tarihe özgü notlar: başlamamış tebliğ, sonradan değişen ek ve listenin kontrol günü. */
function tarihNotlari(veri, { baslamadi, eskiEk }, tarih) {
  const tek = (liste, metin) => [...new Set(liste.map(metin))];
  return [
    ...tek(baslamadi, x => (x.ek.ilkTeblig ?? (x.teblig.no + ' ' + x.teblig.ad)) + ' seçilen tarihte yürürlükte değildi; ' + trTarih(x.ek.yururluk ?? x.teblig.yururluk) + ' günü başladı.'),
    ...tek(eskiEk, x => x.ek.surumNotu ?? (x.teblig.no + ' ' + x.ek.ek + ' ' + trTarih(x.ek.surumBaslangici) + ' günü değiştirildi. Bu kod yeni ekte var; seçilen tarihteki eki Resmî Gazete’den kontrol et.')),
    ...(tarih && tarih < veri.meta.kontrol ? ['Liste ' + trTarih(veri.meta.kontrol) + ' günkü metinlerden alındı; seçilen tarihteki ekler farklı olabilir.'] : []),
  ].join(' ');
}

export function ugdSatiri(veri, gtip, tarih) {
  const kaynak = veri ? { ad: veri.meta.kaynak, url: 'https://www.mevzuat.gov.tr/' } : { ad: 'Ticaret Bakanlığı · TAREKS', url: 'https://ticaret.gov.tr/urun-guvenligi/tareks' };
  if (!veri) return { durum: 'bilgi', metin: 'Ürün güvenliği listesi yüklenemedi; resmî kaynaktan kontrol et.', kaynak };
  const bulunan = ugdBul(veri, gtip, tarih), { kesin, olasi, eskiEk } = bulunan;
  const notlar = tarihNotlari(veri, bulunan, tarih), ek = notlar ? ' ' + notlar : '';
  const eksik = veri.dogrulanmadi.filter(x => !x.neden.startsWith('GTİP listesi yok'));
  const dogrulanmadi = eksik.length ? 'Şu tebliğler GTİP ile eşleştirilmedi: ' + eksik.map(x => x.no + ' ' + x.ad + ' (' + x.neden.replace(/\.$/, '') + ')').join('; ') + '.' : '';
  const kosullu = olasi.filter(x => x.kosulluHaric);
  if (kesin.length) return { durum: 'var', kaynak, liste: [...kesin.map(satirMetni), ...kosullu.map(x => 'Koşullu eşleşme: ' + satirMetni(x))],
    metin: 'Bu GTİP aşağıdaki tebliğ eklerinde geçiyor. Ürün ve rejim şartı kontrol edilmeli: eşyanın tanımı, istisnalar, muafiyetler ve kapsam dışı hâller tebliğde yazar; GTİP eşleşmesi denetimin kesin olduğu anlamına gelmez.' +
      (kesin.some(x => x.ek.tur === 'yasak') ? ' Eklerden biri ithali yasak ürünler listesidir.' : '') + ek };
  if (kosullu.length) return { durum: 'bilgi', kaynak, liste: olasi.map(satirMetni),
    metin: 'Kodda tanıma bağlı kapsam dışı hâl var. Eşyanın teknik niteliği, kullanım amacı ve ilgili tebliğ kontrol edilmeli; GTİP tek başına muafiyet sağlamaz.' + ek };
  if (olasi.length) return { durum: 'bilgi', kaynak, liste: olasi.map(satirMetni),
    metin: 'Tebliğde bu alt pozisyondan kodlar var, ama ulusal haneler 2026 cetvelinden farklı yazılmış. Eşya tanımına göre hangi satıra girdiğini tebliğden kontrol et.' + ek };
  // Geçmiş tarihte güncel listede bulunmamak “yok” sayılmaz.
  if (notlar) return { durum: 'bilgi', donemDisi: eskiEk.length ? 'olasi' : 'kontrol', kaynak, metin: (eskiEk.length ? '' : 'Güncel eklerde bu tarihte uygulanan bir satır bulunamadı. ') + notlar };
  return { durum: 'yok', kaynak, metin: (veri.tebligler.length + ' tebliğin eklerinde bu GTİP yok. ' + dogrulanmadi).trim() };
}

/** Saptırma karşılaştırması için: kodun girdiği tebliğler (denetim) ve yasak ekleri. Veri yoksa null. */
export function ugdOzeti(veri, gtip, tarih) {
  if (!veri) return null;
  const { kesin } = ugdBul(veri, gtip, tarih);
  return {
    denetim: [...new Set(kesin.filter(x => x.ek.tur !== 'yasak').map(x => x.teblig.no + ' ' + x.teblig.ad))],
    yasak: [...new Set(kesin.filter(x => x.ek.tur === 'yasak').map(x => x.teblig.no + ' ' + x.ek.ek + (x.tanim ? ' “' + x.tanim.slice(0, 80) + '”' : '')))],
  };
}
