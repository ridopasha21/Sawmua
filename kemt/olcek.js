// Tablodaki kalemin miktarı değişince kıymet ve miktara bağlı ölçüler aynı oranda değişir, vergiler aynı kuralla yeniden hesaplanır.
// Yalnız kesin (kuruşu tam bölünen) ölçekleme yapılır; olmazsa null döner ve kalem “yeniden hesapla” durumunda kalır.
import { calculateItem } from './calculate.js';
import { decimal, fixed, mul } from '../modules/decimal.js';
import { cents } from './model.js';
import { birimCarpimi } from './birim.js';

const dolu = v => String(v ?? '').trim() !== '';
const PARA = ['directValue', 'cif', 'unitFob', 'exciseRetail', 'ozelPsf'];
const OLCU = ['exciseCount', 'exciseLitres', 'ozelMiktar', 'ozelLitre', 'ozelMaktuAdet', 'kulceGram'];

/** row: kalem (miktar yeni değerinde), request: kayıtlı hesap girdisi, eski ve yeni miktar; dönen { fields, request } veya null. */
export function miktarlaOlcekle(row, request, eski, yeni, direction) {
  if (!request || typeof request !== 'object' || direction !== 'İthalat') return null;
  let o, n;
  try { o = decimal(eski, 'Eski miktar', { positive: true }); n = decimal(yeni, 'Yeni miktar', { positive: true }); } catch { return null; }
  // Navlun ve sigorta gibi miktardan bağımsız olabilecek tutarlar veya doğrudan girilmiş vergi tutarları varsa otomatik ölçekleme yapılmaz.
  if (dolu(request.freight) || dolu(request.insurance) || dolu(request.vatExtras) && cents(request.vatExtras) !== 0n || dolu(request.ozelMatrah) || dolu(request.exciseImportBase)) return null;
  if (!dolu(request.directValue) && !dolu(request.cif) && !(dolu(request.unitFob) && request.zeroCosts === true)) return null;
  for (const [k, t] of Object.entries(request.taxes ?? {})) if (dolu(t?.amount) && cents(t.amount) !== 0n || dolu(t?.base)) return null;
  const oran = [n[0] * o[1], n[1] * o[0]];
  const yeniReq = { ...request };
  // Birim kıymetli kalemde kıymet yeni miktar × birim kıymetle yeniden hesaplanır (kuruşa yuvarlanır).
  const birimAlan = dolu(request.unitValue) ? (dolu(request.cif) ? 'cif' : dolu(request.directValue) ? 'directValue' : null) : null;
  const birimli = birimAlan ? birimCarpimi(yeni, request.unitValue) : null;
  if (birimli) yeniReq[birimAlan] = birimli;
  for (const k of PARA) if (dolu(request[k]) && k !== 'unitFob' && !(birimli && k === birimAlan)) {
    const c = cents(request[k]); const v = mul([c, 1n], oran);
    if (v[0] % v[1] !== 0n) return null;
    const tam = v[0] / v[1]; yeniReq[k] = (tam / 100n) + '.' + String(tam % 100n).padStart(2, '0');
  }
  for (const k of OLCU) if (dolu(request[k])) {
    const v = mul(decimal(request[k], k), oran), s = fixed(v, 8).replace(/\.?0+$/, '');
    if (decimal(s, k)[0] * v[1] !== v[0] * decimal(s, k)[1]) return null;
    yeniReq[k] = s;
  }
  try { const r = calculateItem({ ...row, quantity: String(yeni) }, yeniReq, direction); return { fields: r.fields, request: yeniReq }; }
  catch { return null; }
}
