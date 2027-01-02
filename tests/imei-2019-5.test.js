import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ihracatBul, ihracatOzeti } from '../modules/ihracat-kontrol.js';

const agac = new URL('../data/tarife/agac/', import.meta.url);
const kodlar = readdirSync(agac).flatMap(f => JSON.parse(readFileSync(new URL(f, agac))).satirlar).map(r => r[0]).filter(k => k.length === 12);
const s = (g, t) => ihracatBul(g, t).filter(r => r.tur === 'imei');

test('2019/5: telefon kodları şartlı, geçici maddedeki kodlar doğrulanmadı, başka kodda satır yok', () => {
  const tel = kodlar.filter(k => /^85171[34]/.test(k)), aday = ['851762001000', '851762009011', '851762009019', '852691800019', '852859000000', '903289000000'];
  assert.equal(tel.length, 4);
  for (const k of tel) { const [r] = s(k); assert.equal(r.durum, 'listede'); assert.equal(ihracatOzeti([r]), 'şartlı BTK uygunluk yazısı'); assert.match(r.neden, /^Tebliğ kod yazmıyor/); assert.ok(r.kodYazmaz); }
  for (const k of aday) { const [r] = s(k); assert.equal(r.durum, 'dogrulanmadi'); assert.equal(ihracatOzeti([r]), 'BTK uygunluk yazısı olabilir'); assert.match(r.neden, /yükümlü sertifikası hem araç tip onay/); }
  assert.deepEqual(kodlar.filter(k => s(k).length).sort(), [...tel, ...aday].sort());
});

test('2019/5: cep telefonu araştırma istisnasının dışında; yürürlük 08.07.2019', () => {
  assert.match(s('851713000019')[0].not, /gerçekten cep telefonuysa bu kural uygulanmaz/); assert.match(s('851762009019')[0].not, /yükümlülüğü kaldırmaz/);
  assert.deepEqual(s('851713000019', '2019-07-07'), []); assert.equal(s('851713000019', '2019-07-08').length, 1);
});

test('2019/5: geçici muafiyet yalnız 12.07–31.12.2019; 2022’den önceki telefon kodu doğrulanmadı', () => {
  const x = (g, t) => s(g, t)[0];
  for (const t of ['2019-07-12', '2019-12-31']) for (const k of ['851713000019', '852859000000']) { assert.equal(x(k, t).durum, 'dogrulanmadi'); assert.match(x(k, t).neden, /yetkilendirilmiş yükümlü sertifikası hem araç tip onay belgesi/); }
  for (const t of ['2019-07-11', '2020-01-01']) { assert.doesNotMatch(x('852859000000', t).neden, /Seçilen tarihte muafiyet/); assert.doesNotMatch(x('851713000019', t).neden, /geçici m\.1/); }
  assert.equal(x('851713000019', '2021-12-31').durum, 'dogrulanmadi'); assert.equal(x('851713000019', '2022-01-01').durum, 'listede');
  assert.match(x('851713000011').not, /GSMA.*kayıt yönetmeliği/);
});
