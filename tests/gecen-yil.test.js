import test from 'node:test';
import assert from 'node:assert/strict';
import { gecenYilKaydi, gecenYilOku, gecenYilOranlari, GECEN_YIL } from '../modules/gecen-yil.js';
import { KAPSAM } from '../modules/veri-kapsami.js';
import { gtipTaxes } from '../modules/gtip-tax.js';

const yeni = (GECEN_YIL + 1) + '-01-03';
const oranlar = g => { const x = gecenYilOranlari(g, yeni); return x && Object.fromEntries(Object.entries(x.alanlar).map(([k, v]) => [k, v.oran ?? v.tutar + ' TL'])); };

test('geçen yılın oranları son doğrulanmış günün kayıtlarıyla aynıdır', () => {
  const g = '8516.32.00.00.19', x = gecenYilOranlari(g, yeni), r = k => gtipTaxes(g, KAPSAM.bitis).find(y => y.kind === k).percent;
  assert.deepEqual(oranlar(g), { gv: r('GV'), igv: r('İGV'), otvTotal: r('ÖTV'), kdv: r('KDV'), trt: '0 TL' });
  assert.deepEqual(x.eksik, ['Kültür kesintisi']);
});
test('yalnız verisi olmayan bir sonraki yılda sunulur; doğrulanmış tarihte ve daha ileri yılda sunulmaz', () => {
  for (const t of [KAPSAM.bitis, (GECEN_YIL + 2) + '-01-01', '2020-01-01', '', 'x']) assert.equal(gecenYilOranlari('8516.32.00.00.19', t), null, t);
  assert.equal(gecenYilOranlari('8516.32.00.00.55', yeni), null);   // cetvelde olmayan kod
  assert.equal(gecenYilOranlari('8516.32', yeni), null);
});
test('maktu ÖTV (sigara, içki) doldurulmaz, eksik olarak söylenir; EMY varsa gelir', () => {
  for (const g of ['2402.20.90.00.12', '2208.30.11.00.00']) { const x = gecenYilOranlari(g, yeni); if (!x) continue; assert.equal(x.alanlar.otvTotal, undefined, g); assert.ok(x.eksik.includes('ÖTV'), g); }
  assert.ok(gecenYilOranlari('2402.20.90.00.12', yeni));
  assert.equal(oranlar('0301.11.00.00.00').emy, '35');
});
test('KEMT kaydı: alan adları yazılır ve okunur, bozuk kayıt alan döndürmez', () => {
  const k = gecenYilKaydi('8516.32.00.00.19', yeni, { gv: { oran: '2.7' }, trt: { tutar: '0' } });
  assert.deepEqual(gecenYilOku(k), { gtip: '851632000019', tarih: yeni, alanlar: ['gv-rate', 'trt-amount'] });
  assert.deepEqual(gecenYilOku('a|b|description,<x>').alanlar, []); assert.deepEqual(gecenYilOku(undefined).alanlar, []);
});
