// 474 vergi haddi, ödenecek vergi oranı değildir. Hesap motoruna girmez.
import { VERGI_HADDI_2026 } from '../data/vergi-haddi-2026.js';
import { VERGI_HADDI_2027 } from '../data/vergi-haddi-2027.js';
import { kodlariCoz } from './kod-paketi.js';
import { validDate } from '../hesaplama.js';

export const HAD_KANUN = 'https://www.mevzuat.gov.tr/MevzuatMetin/1.5.474.pdf';
export const HAD_TAVAN_DAYANAK = 'https://mevzuat.gov.tr/MevzuatMetin/20.5.3351.pdf#page=2';
const RG_DEGISIKLIK = 'https://resmigazete.gov.tr/eskiler/2026/07/20260711-8.pdf';
const YILLAR = new Map([[2026, VERGI_HADDI_2026], [2027, VERGI_HADDI_2027]]);
const dizin = new Map();
const degisiklik = new Map(VERGI_HADDI_2026.degisiklik.map(([k, had, sayfa]) => [k, { had, sayfa }]));
// 11507 m.1 ile tamamı yeniden düzenlenen pozisyon/alt pozisyonlar (s.2–16).
const DEG_KAPSAM = /^(285000|3215|382499|3901|3902|391732|391733|391739|392690|481029|481092|481190|830110|842430|848180|848190|85176200|851830|853650|870880|870893|950300)/;
const DEGISIM_TARIHI = '2026-07-11';
function ilkHadler(veri) {
  if (!dizin.has(veri)) dizin.set(veri, new Map(Object.entries(veri.hadler).flatMap(([had, p]) => kodlariCoz(p).map(k => [k, had]))));
  return dizin.get(veri);
}

export function vergiHaddi(gtip, tarih) {
  const k = String(gtip ?? '').replaceAll('.', '').trim();
  if (!/^\d{12}$/.test(k) || !validDate(tarih)) return { durum: 'eksik', metin: 'Doğrulanmadı' };
  const veri = YILLAR.get(Number(tarih.slice(0, 4)));
  if (!veri) return { durum: 'donem', metin: 'Doğrulanmadı: bu yılın haddi yok' };
  let had, kaynak = veri.meta.url, karar = veri.meta.karar, rg = veri.meta.rg;
  if (veri.meta.yil === 2026 && tarih >= DEGISIM_TARIHI && DEG_KAPSAM.test(k)) {
    const d = degisiklik.get(k);
    if (!d) return { durum: 'kalkti', metin: 'Bu tarihte ilgili cetvel satırı yok' };
    had = d.had; kaynak = RG_DEGISIKLIK + '#page=' + d.sayfa; karar = '11507'; rg = '11.07.2026/33307';
  } else {
    had = ilkHadler(veri).get(k);
    if (had === undefined) return { durum: 'eksik', metin: 'Doğrulanmadı: ilgili cetvelde sayısal had yok' };
  }
  return { durum: 'var', yil: veri.meta.yil, had, metin: '%' + had.replace('.', ','), kaynak, karar, rg };
}

// Yalnız 3351 m.2/3 kapsamının açıklaması. Rejim/menşe/maktu koşullarını
// tespit etmeksizin bu sayıya göre tahakkuk yapılmaz.
export function sartliHadTavani(gosterim) {
  if (gosterim.durum !== 'var' || gosterim.yil !== 2026) return null; // 2027 İGV kararının ilgili hükmü ayrıca doğrulanmalı.
  return new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 4 }).format(Number(gosterim.had) * 1.5);
}
