// Ürün güvenliği ve denetimi (2026 tebliğleri): bir GTİP hangi tebliğin hangi ekinde geçiyor.
// Veri: data/gumruk/urun-guvenligi.json (scripts/import-urun-guvenligi.py; Mevzuat Bilgi Sistemi konsolide metinleri).
// GTİP eşleşmesi denetimin kesin olduğu anlamına gelmez: tanım, istisna, rejim ve muafiyet koşulları tebliğdedir.
import { TGTC_KODLARI } from '../data/tgtc-kodlari.js';

let soz = null;
export const ugdYukle = (url = new URL('../data/gumruk/urun-guvenligi.json', import.meta.url)) =>
  soz ??= fetch(url).then(r => { if (!r.ok) throw new Error(); return r.json(); }).catch(e => { soz = null; throw e; });

let tgtc = null;
const cetvelde = k => (tgtc ??= TGTC_KODLARI.split('|').flatMap(g => { const [b, s] = g.split(':'); return s.split(',').map(x => b + x); })).some(c => c.startsWith(k));
const rakam = g => String(g ?? '').replace(/\D/g, '');
const noktali = k => k.length === 12 ? k.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1.$2.$3.$4.$5') : k.length === 4 ? k.slice(0, 2) + '.' + k.slice(2) : k.replace(/^(\d{4})(\d+)$/, (m, a, b) => a + '.' + b.match(/.{1,2}/g).join('.'));

/** { kesin: [{ teblig, ek, kod, sira }], olasi: [...] } — olası: tebliğdeki kod 2026 cetvelinde yok, aynı 8 haneli alt pozisyonda. */
export function ugdBul(veri, gtip) {
  const d = rakam(gtip), kesin = [], olasi = [];
  if (d.length !== 12 || !veri) return { kesin, olasi };
  for (const t of veri.tebligler) for (const e of t.ekler) {
    if ((e.haric ?? []).some(h => d.startsWith(h))) continue;
    for (const [kod, sira, tanim] of e.satirlar) {
      if (d.startsWith(kod)) kesin.push({ teblig: t, ek: e, kod, sira, tanim });
      else if (kod.length > 8 && kod.slice(0, 8) === d.slice(0, 8) && !cetvelde(kod)) olasi.push({ teblig: t, ek: e, kod, sira, tanim });
    }
  }
  return { kesin, olasi };
}

const kucuk = m => m.toLocaleLowerCase('tr-TR');
const belgeler = t => [...new Set(t.belgeler.map(b => kucuk(b.split(': ').slice(1).join(': ')).replace(/[\s:(\d)]+$/, '')))];
const satirMetni = x => x.teblig.ad + ' (' + x.teblig.no + ') · ' + x.ek.ek + (x.sira ? ', sıra ' + x.sira : '') + ': ' + kucuk(x.ek.baslik) +
  ' · ' + noktali(x.kod) + (x.tanim ? ' “' + x.tanim + '”' : '') +
  (x.ek.tur === 'yasak' ? ' · ithali yasak (tanımdaki koşulla)' : x.ek.tur === 'bildirim' ? ' · bildirime tabi' : '') +
  (x.teblig.tareks ? ' · TAREKS' : '') + (belgeler(x.teblig).length ? ' · tebliğdeki belgeler: ' + belgeler(x.teblig).join(', ') : '');

// Konsolide listeler geçmişe aynen taşınmaz. Bir ek için doğrulanan başlangıç,
// tebliğin genel yürürlüğünden farklı olabilir (ör. değiştirilmiş oyuncak eki).
const tarihBicimi = /^\d{4}-\d{2}-\d{2}$/;
const tarihDurumu = ({ teblig, ek }, tarih, kontrol) => {
  if (!tarih) return 'gecerli'; // Tarihsiz katalog taraması.
  if (teblig.yururluk && tarih < teblig.yururluk) return 'baslamadi';
  if (ek.surumBaslangici && tarih < ek.surumBaslangici) return 'belirsiz';
  return (ek.surumBaslangici || teblig.yururluk || tarih >= kontrol) ? 'gecerli' : 'belirsiz';
};
const kapsamSarti = x => x.teblig.no === '2026/35'
  ? ' · Helal ibaresi varsa denetim; yoksa kapsam dışı beyan (m.4/g, 6/2 ve 9).'
  : '';

export function ugdSatiri(veri, gtip, tarih) {
  const kaynak = veri ? { ad: veri.meta.kaynak, url: 'https://www.mevzuat.gov.tr/' } : { ad: 'Ticaret Bakanlığı · TAREKS', url: 'https://ticaret.gov.tr/urun-guvenligi/tareks' };
  if (!veri) return { durum: 'bilgi', metin: 'Ürün güvenliği listesi yüklenemedi; resmî kaynaktan kontrol et.', kaynak };
  const kontrol = veri.meta.kontrol;
  const tarihNotu = 'Seçilen tarih için tüm ek sürümleri doğrulanmadı; o tarihteki Resmî Gazete eklerini kontrol et.';
  if (tarih && (!tarihBicimi.test(tarih) || tarih.slice(0, 4) !== kontrol?.slice(0, 4)))
    return { durum: 'bilgi', kaynak, metin: tarihNotu };
  const bulunan = ugdBul(veri, gtip);
  const kullan = x => tarihDurumu(x, tarih, kontrol) === 'gecerli';
  const kesin = bulunan.kesin.filter(kullan), olasi = bulunan.olasi.filter(kullan);
  const gecmis = Boolean(tarih && tarih < kontrol);
  const tarihUyarisi = gecmis ? ' ' + tarihNotu : '';
  const eksik = veri.dogrulanmadi.filter(x => !x.neden.startsWith('GTİP listesi yok'));
  const dogrulanmadi = eksik.length ? 'Şu tebliğler GTİP ile eşleştirilmedi: ' + eksik.map(x => x.no + ' ' + x.ad + ' (' + x.neden.replace(/\.$/, '') + ')').join('; ') + '.' : '';
  if (kesin.length) return { durum: 'var', kaynak, liste: kesin.map(x => satirMetni(x) + kapsamSarti(x)),
    metin: 'Bu GTİP aşağıdaki tebliğ eklerinde geçiyor. Ürün ve rejim şartı kontrol edilmeli: eşyanın tanımı, istisnalar, muafiyetler ve kapsam dışı hâller tebliğde yazar; GTİP eşleşmesi denetimin kesin olduğu anlamına gelmez.' +
      (kesin.some(x => x.ek.tur === 'yasak') ? ' Eklerden biri ithali yasak ürünler listesidir.' : '') + tarihUyarisi };
  if (olasi.length) return { durum: 'bilgi', kaynak, liste: olasi.map(satirMetni),
    metin: 'Tebliğde bu alt pozisyondan kodlar var, ama ulusal haneler 2026 cetvelinden farklı yazılmış. Eşya tanımına göre hangi satıra girdiğini tebliğden kontrol et.' + tarihUyarisi };
  if (gecmis) return { durum: 'bilgi', kaynak, metin: tarihNotu };
  return { durum: 'yok', kaynak, metin: (veri.tebligler.length + ' tebliğin eklerinde bu GTİP yok. ' + dogrulanmadi).trim() };
}

/** Saptırma karşılaştırması için: kodun girdiği tebliğler (denetim) ve yasak ekleri. Veri yoksa null. */
export function ugdOzeti(veri, gtip) {
  if (!veri) return null;
  const { kesin } = ugdBul(veri, gtip);
  return {
    denetim: [...new Set(kesin.filter(x => x.ek.tur !== 'yasak').map(x => x.teblig.no + ' ' + x.teblig.ad))],
    yasak: [...new Set(kesin.filter(x => x.ek.tur === 'yasak').map(x => x.teblig.no + ' ' + x.ek.ek + (x.tanim ? ' “' + x.tanim.slice(0, 80) + '”' : '')))],
  };
}
