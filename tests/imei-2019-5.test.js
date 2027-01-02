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
  for (const k of aday) { const [r] = s(k); assert.equal(r.durum, 'dogrulanmadi'); assert.equal(ihracatOzeti([r]), 'BTK uygunluk yazısı olabilir'); assert.match(r.neden, /31\.12\.2019/); }
  assert.deepEqual(kodlar.filter(k => s(k).length).sort(), [...tel, ...aday].sort());
});

test('2019/5: cep telefonu araştırma istisnasının dışında; yürürlük 08.07.2019', () => {
  assert.match(s('851713000019')[0].not, /cep telefonunu kapsamaz/); assert.match(s('851762009019')[0].not, /yükümlülüğü kaldırmaz/);
  assert.deepEqual(s('851713000019', '2019-07-07'), []); assert.equal(s('851713000019', '2019-07-08').length, 1);
});
