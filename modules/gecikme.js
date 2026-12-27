// Gümrük vergisinde gecikme zammı oranında faiz ve gecikme zammı. Saf fonksiyonlar; arayüz hesap/gecikme.js’te, oranlar data/gecikme-zammi.js’te.
// Dayanak: GK m.193/3; 6183 sayılı Kanun m.51; Gümrük Genel Tebliği (Tahsilat İşlemleri) Seri No: 2 m.15 ve Ek-10.
// Faiz (Formül-1): tutar × (aylık oran × 12) × gün / 36.000. İlk gün sayılmaz, son gün sayılır (Ek-10: 31.01.2007–31.07.2007 = 181 gün).
// Zam (Formül-2 ve 3): tam aylar aylık oranla, ay kesri aylık oran/30 ile. Vade günü sayılmaz, ödeme günü sayılır.
// Oran değişirse: aylık esasta ay başındaki oran bütün aya, günlük esasta her güne kendi oranı (Tebliğ m.15/3; Tahsilat Genel Tebliği Seri A Sıra No 1).
import { decimal, mul, divideBy, fixed } from './decimal.js';
import { GECIKME_KONTROL, GECIKME_ORANLARI } from '../data/gecikme-zammi.js';

const GUN = 86400000;
const gunNo = iso => Date.parse(iso + 'T00:00:00Z') / GUN;
const iso = n => new Date(n * GUN).toISOString().slice(0, 10);
const tr = s => s.split('-').reverse().join('.');
const gecerli = s => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '') && Number.isFinite(gunNo(s)) && iso(gunNo(s)) === s;
const kurus = r => BigInt(fixed(r).replace('.', ''));
const ASGARI_ZAM = 100n;   // 6183 m.51: 1 TL’den az olamaz

/** O gün geçerli oran satırı; ilk karardan önceki gün için null. */
export const gecikmeOrani = gun => GECIKME_ORANLARI.findLast(o => o.bas <= gun) ?? null;

/** Vadeden n ay sonraki gün. Vade ayın son günüyse her ay son günde biter (31.07 → 31.08 → 30.09; 30.04 → 31.05). */
export function ayEkle(vade, n) {
  const [y, a, g] = vade.split('-').map(Number), son = (yil, ay) => new Date(Date.UTC(yil, ay, 0)).getUTCDate();
  const t = y * 12 + a - 1 + n, yil = Math.floor(t / 12), ay = t % 12 + 1, sonGun = son(yil, ay);
  return iso(Date.UTC(yil, ay - 1, g === son(y, a) ? sonGun : Math.min(g, sonGun)) / GUN);
}

/** bas (sayılmaz) ile son (sayılır) arasını oran dönemlerine böler. */
function gunParcalari(bas, son) {
  const out = [];
  for (let g = gunNo(bas) + 1; g <= gunNo(son);) {
    const o = gecikmeOrani(iso(g)), sonraki = GECIKME_ORANLARI.find(x => x.bas > iso(g));
    const bit = Math.min(gunNo(son), sonraki ? gunNo(sonraki.bas) - 1 : Infinity);
    out.push({ oran: o, bas: iso(g), son: iso(bit), gun: bit - g + 1 }); g = bit + 1;
  }
  return out;
}

const gunlukTutar = (tutar, p) => kurus(divideBy(mul(mul(tutar, decimal(p.oran.oran, 'Oran')), [BigInt(p.gun), 1n]), 3000));
const topla = satirlar => satirlar.reduce((a, s) => a + s.tutar, 0n);

/** Gecikme zammı oranında faiz: { gun, satirlar, toplam }. Tutarlar kuruş (BigInt). */
export function faizHesapla(tutar, bas, son) {
  const satirlar = gunParcalari(bas, son).map(p => ({ ...p, tur: 'gun', tutar: gunlukTutar(tutar, p) }));
  return { gun: Math.max(0, gunNo(son) - gunNo(bas)), satirlar, toplam: topla(satirlar) };
}

/** Gecikme zammı: { ay, gun, satirlar, toplam, asgari }. */
export function zamHesapla(tutar, vade, odeme) {
  const satirlar = []; let ay = 0, bas = vade;
  const ayYaz = son => {
    const ilk = iso(gunNo(bas) + 1), oran = gecikmeOrani(ilk), onceki = satirlar.at(-1);
    if (onceki?.oran === oran) Object.assign(onceki, { son, ay: onceki.ay + 1 }); else satirlar.push({ tur: 'ay', oran, bas: ilk, son, ay: 1 });
    ay++; bas = son;
  };
  while (ayEkle(vade, ay + 1) <= odeme) ayYaz(ayEkle(vade, ay + 1));
  let gun = Math.max(0, gunNo(odeme) - gunNo(bas));
  if (gun === 30) { ayYaz(odeme); gun = 0; }   // 30 günlük kesir tam ay sayılır
  for (const s of satirlar) s.tutar = kurus(divideBy(mul(mul(tutar, decimal(s.oran.oran, 'Oran')), [BigInt(s.ay), 1n]), 100));
  if (gun) satirlar.push(...gunParcalari(bas, odeme).map(p => ({ ...p, tur: 'gun', tutar: gunlukTutar(tutar, p) })));
  const ham = topla(satirlar), asgari = satirlar.length > 0 && ham < ASGARI_ZAM;
  return { ay, gun, satirlar, toplam: asgari ? ASGARI_ZAM : ham, asgari };
}

/**
 * g: { tutar, baslangic, kesinlesme, vade, odeme, erken }. tutar ondalık metin, günler YYYY-AA-GG; tutar ve ödeme zorunlu.
 * erken: vergi kesinleşmeden ödeniyor (GK m.193/3); faiz ödeme gününe kadar işler. İşaretlenmeden kesinleşme günü boş bırakılamaz.
 * Sonuç: { tamam, eksik, faiz, zam, vergi, toplam, onHesap, notlar }. Eksik ya da çakışan bilgi varken toplam null kalır.
 * onHesap: sonuç bir varsayıma dayanıyor (faiz sürerken oran değişti ya da tarih oran kontrol gününden sonra).
 */
export function gecikmeHesapla({ tutar = '', baslangic = '', kesinlesme = '', vade = '', odeme = '', erken = false } = {}) {
  const eksik = [], notlar = [], bos = { tamam: false, eksik, faiz: null, zam: null, vergi: null, toplam: null, onHesap: false, notlar };
  if (!String(tutar).trim()) eksik.push('Vergi tutarı');
  if (!odeme) eksik.push('Ödeme günü');
  if (!baslangic && !vade) eksik.push('Yükümlülüğün başladığı gün ya da vadenin son günü');
  if (eksik.length) return bos;
  let t;
  try { t = decimal(tutar, 'Vergi tutarı', { positive: true }); } catch (e) { eksik.push(e.message); return bos; }
  const vergi = kurus(t), hata = m => { eksik.push(m); return { ...bos, vergi }; };
  for (const [ad, g] of [['Yükümlülüğün başladığı gün', baslangic], ['Kesinleşme günü', kesinlesme], ['Vadenin son günü', vade], ['Ödeme günü', odeme]]) if (g && !gecerli(g)) return hata(ad + ' geçerli değil.');
  if (baslangic && baslangic > odeme) return hata('Ödeme günü, yükümlülüğün başladığı günden önce olamaz.');
  if (baslangic && kesinlesme && kesinlesme < baslangic) return hata('Kesinleşme günü, yükümlülüğün başladığı günden önce olamaz.');
  if (baslangic && vade && vade < baslangic) return hata('Vade, yükümlülüğün başladığı günden önce olamaz.');
  const ilk = [baslangic, vade].filter(Boolean).sort()[0], ilkOran = GECIKME_ORANLARI[0].bas;
  if (iso(gunNo(ilk) + 1) < ilkOran) return hata(tr(ilkOran) + ' öncesinin oranı işlenmedi; bu tarihler için hesap yapılmaz.');

  const faizSon = kesinlesme && kesinlesme < odeme ? kesinlesme : odeme;
  if (erken && !baslangic) return hata('Vergi kesinleşmeden ödeniyorsa faiz için yükümlülüğün başladığı günü yaz; değilse işareti kaldır.');
  if (baslangic && erken && kesinlesme && kesinlesme < odeme) return hata('Kesinleşme günü ödemeden önce: “kesinleşmeden ödeniyor” işaretini kaldır ya da tarihi düzelt.');
  if (baslangic && erken && vade && vade < odeme) return hata('Vade geçmişken vergi kesinleşmeden ödeniyor görünüyor; tarihleri ve işareti kontrol et.');
  if (baslangic && !kesinlesme && !erken) return hata('Kesinleşme gününü yaz; vergi kesinleşmeden ödeniyorsa kutuyu işaretle.');
  // Aynı gün hem faize hem zamma girmez: çakışmada toplam verilmez.
  if (baslangic && vade && vade < odeme && faizSon > vade) return hata('Kesinleşme günü vadeden sonra: aradaki günler hem faize hem zamma girer. Tarihleri ve işlemin türünü doğrula.');
  if (baslangic && kesinlesme && kesinlesme < odeme && !vade) return hata('Vergi ödemeden önce kesinleşmiş: gecikme zammı için vadenin son gününü yaz.');
  const faiz = baslangic ? faizHesapla(t, baslangic, faizSon) : null, zam = vade ? zamHesapla(t, vade, odeme) : null;

  if (!baslangic) notlar.push('Yükümlülüğün başladığı gün yazılmadı; faiz hesaplanmadı, toplamda yok.');
  const oranDegisti = faiz?.satirlar.length > 1, kontrolSonrasi = odeme > GECIKME_KONTROL;
  if (oranDegisti) notlar.push('Bu sürede oran değişti. Gümrük tebliği faizde bunun nasıl hesaplanacağını ayrıca yazmıyor; her güne o gün geçerli oran uygulandı. Sonuç ön hesaptır.');
  if (zam?.asgari) notlar.push('Gecikme zammı 1 TL’den az olamaz (6183 m.51); 1 TL yazıldı.');
  if (kontrolSonrasi) notlar.push('Oranlar ' + tr(GECIKME_KONTROL) + ' gününe kadar kontrol edildi. Sonrası için yeni karar çıkmadığı varsayıldı; sonuç ön hesaptır.');
  return { tamam: true, eksik, faiz, zam, vergi, toplam: vergi + (faiz?.toplam ?? 0n) + (zam?.toplam ?? 0n), onHesap: Boolean(oranDegisti || kontrolSonrasi), notlar };
}
