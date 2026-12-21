import test from 'node:test';
import assert from 'node:assert/strict';
import { birimCarpimi, hazirIbare } from '../kemt/birim.js';

test('birim kıymet × miktar: altın tespit varakasındaki satırlar', () => {
  assert.equal(birimCarpimi('163.6', '6150'), '1006140.00');
  assert.equal(birimCarpimi('163,6', '6.150,0000'), '1006140.00');
  assert.equal(birimCarpimi('174,3', '6150'), '1071945.00');
  assert.equal(birimCarpimi('157.1', '6150.0000'), '966165.00');
  assert.equal(birimCarpimi('163,6', '6.150'), '1006140.00');
  assert.equal(birimCarpimi('2', '6150.5'), '12301.00');
  assert.equal(birimCarpimi('1', '0,005'), '0.01');
  assert.equal(birimCarpimi('3', '0.0049'), '0.01');
  assert.equal(birimCarpimi('', '6150'), null);
  assert.equal(birimCarpimi('2', 'abc'), null);
});

test('hazır ibare: tarih, birim ve birim kıymet yerine konur, boş yerler düzenlenebilir kalır', () => {
  const m = hazirIbare('altin', { tarih: '2026-12-21', birim: 'gram', birimKiymet: '6.150,0000' });
  assert.match(m, /^21\.12\.2026 tarih ve …… sayılı tutanağa istinaden/);
  assert.match(m, /24 ayar altının 1 gram fiyatı 6\.150,0000 TL/);
  assert.match(hazirIbare('altin'), /^…\/…\/…… tarih/);
  assert.match(hazirIbare('birim', { birim: 'kg', birimKiymet: '12,50' }), /1 kg için 12,50 TL/);
});

test('miktar değişince birim kıymetli kalemin kıymeti yeniden çarpılır', async () => {
  const { miktarlaOlcekle } = await import('../kemt/olcek.js');
  const req = { directValue: '1006140.00', unitValue: '6150', taxes: {}, complete: false };
  const r = miktarlaOlcekle({ description: 'Altın', quantity: '163.7', unit: 'gram', gtip: '' }, req, '163.6', '163.7', 'İthalat');
  assert.ok(r); assert.equal(r.request.directValue, '1006755.00'); assert.equal(r.request.unitValue, '6150');
});
