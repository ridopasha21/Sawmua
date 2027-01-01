// Yeni yılın oranları işlenene kadar: son dönemin oranlarını, yalnız kullanıcı düğmeye basınca verir (proje sahibinin kararı, 22.12.2026).
// Hiçbir oran kendiliğinden taşınmaz. Yeni yılın dönemi data/donemler.js'e eklenince null döner ve düğme kaybolur.
import { validDate } from '../hesaplama.js';
import { SON_DONEM, donemKodlari, kodGecerli } from './donem.js';
import { KAPSAM } from './veri-kapsami.js';
import { gtipTaxes } from './gtip-tax.js';
import { emyDipnotlari, menseyeBagli, tabloOrani } from './gumruk-tablosu.js';
import { tarimPayi } from './tarim-payi.js';
import { trtBandrolSatirlari, trtOlasi } from './vergi-onlem.js';
import { kulturUygulanmaz } from './kultur-kesintisi.js?v=kemt-kultur';

export const TARIM_EKSIK = 'Tarım payı (EMY)';
export const GECEN_YIL = SON_DONEM.yil;
const rakam = v => String(v ?? '').replace(/\D/g, '');
export const gecenYilUyarisi = tarih => GECEN_YIL + ' oranları kullanıldı. ' + String(tarih).slice(0, 4) + '’de değişmiş olabilir; TARA’dan kontrol et.';

/**
 * Dönüş: { tarih, alanlar: { gv: { oran } | { tutar } … }, eksik: ['ÖTV', …] } ya da null (tarih doğrulanmış aralıkta, kod son cetvelde yok).
 * mense: modules/hesap-motoru.js menseKurali() sonucu (yalnız Vergi Masası'nda ülke seçiliyse).
 */
export function gecenYilOranlari(gtip, tarih, { mense = null } = {}) {
  const d = rakam(gtip), gun = KAPSAM.bitis;
  if (d.length !== 12 || !validDate(tarih) || tarih <= gun || Number(tarih.slice(0, 4)) !== GECEN_YIL + 1 || !kodGecerli(d, tarih) || !donemKodlari(SON_DONEM).has(d)) return null;
  const kayit = gtipTaxes(d, gun), al = kind => kayit.find(r => r.kind === kind), alanlar = {}, eksik = [];
  const oran = (key, ad, r) => { if (r && r.percent !== undefined && r.percent !== null && !menseyeBagli(r, gun)) alanlar[key] = { oran: String(r.percent) }; else eksik.push(ad); };
  oran('gv', 'GV', mense ? mense.gv : al('GV'));
  oran('igv', 'İGV', mense ? mense.igv ?? al('İGV') : al('İGV'));
  // Maktu veya bileşik ÖTV (alkol, tütün) yılbaşında değişir ve tek oranla yazılamaz.
  const otv = al('ÖTV'); oran('otvTotal', 'ÖTV', otv?.method === 'nispi' ? otv : null);
  oran('kdv', 'KDV', al('KDV'));
  const emy = mense?.gv ? mense.emy : al('GV')?.emy ?? null;
  // Tarım payı kiloya, kura ve bileşime bağlıdır; tutar taşınmaz.
  const pay = mense?.gv ? mense.tarimPayi : tarimPayi(d, gun);
  if (pay) { if (pay.pay?.sifir) alanlar.emy = { tutar: '0' }; else eksik.push(TARIM_EKSIK); }
  else if (mense?.rejimBekliyor) { if (mense.emyVar) eksik.push('EMY'); }
  else if (emy && Number(emy) > 0) alanlar.emy = { oran: String(emy) };
  else if (emyDipnotlari(tabloOrani('GV', d, gun)?.footnotes).diger.length) eksik.push('EMY');
  const trt = [...new Set(trtBandrolSatirlari(d).map(x => String(x.oran).replace(',', '.')))];
  if (trt.length === 1) alanlar.trt = { oran: trt[0] };
  else if (!trt.length && !trtOlasi(d).length) alanlar.trt = { tutar: '0' };
  else eksik.push('TRT bandrolü');
  if (kulturUygulanmaz(d, gun)) alanlar.culture = { tutar: '0' }; else eksik.push('Kültür kesintisi');
  return { tarih: gun, alanlar, eksik };
}

// KEMT kaleminde hangi alanların geçen yıldan dolduğu: “GTİP|tarih|gv-rate,trt-amount”. Kod veya tarih değişirse kayıt geçersizdir.
const alanAdi = (key, x) => key + (x.oran !== undefined ? '-rate' : '-amount');
export const gecenYilKaydi = (gtip, tarih, alanlar) => rakam(gtip) + '|' + tarih + '|' + (Array.isArray(alanlar) ? alanlar : Object.entries(alanlar).map(([k, x]) => alanAdi(k, x))).join(',');
export function gecenYilOku(kayit) {
  const [gtip = '', tarih = '', alanlar = ''] = String(kayit ?? '').split('|');
  return { gtip, tarih, alanlar: alanlar.split(',').filter(x => /^[a-zA-Z]+-(rate|amount)$/.test(x)) };
}
