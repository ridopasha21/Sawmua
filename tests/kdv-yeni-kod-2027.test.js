import test from 'node:test';
import assert from 'node:assert/strict';
import { reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { KDV_2027_ADIYLA, KDV_2027_AYNI_ESYA, KDV_2027_YENI_KOD } from '../data/kdv-yeni-kod-2027.js';
import { TANIM_DEGISEN_2027 } from '../data/2027-kdv-otv-kismi.js';

const gun = '2027-01-02', eskiGun = '2026-12-15';
const yeni = donemKodlari(donemBul(gun)), eski = donemKodlari(donemBul(eskiGun));
const kdv = (d, t = gun) => reviewedImportRate('KDV', d, t)?.percent;

test('açılan her kod 2027 cetvelinde ve gerçekten yeni ya da tanımı değişmiş', () => {
  const hepsi = [...KDV_2027_AYNI_ESYA.flatMap(x => x[1]), ...KDV_2027_ADIYLA];
  assert.equal(hepsi.length, KDV_2027_YENI_KOD.size); assert.equal(hepsi.length, 129);
  for (const d of hepsi) { assert.ok(yeni.has(d), d); assert.ok(!eski.has(d) || TANIM_DEGISEN_2027.includes(d), d); }
});
test('önekin bütün 2026 kodlarında oran tek ve 2027 koduyla aynı', () => {
  for (const [onek, kodlar] of KDV_2027_AYNI_ESYA) {
    const oranlar = new Set([...eski].filter(d => d.startsWith(onek)).map(d => kdv(d, eskiGun)));
    assert.equal(oranlar.size, 1, onek); const [oran] = oranlar; assert.ok(oran, onek);
    for (const d of kodlar) assert.equal(kdv(d), oran, d);
  }
});
test('adı koşulun dışında kalan kodda genel oran, belgeye bağlı olanda seçim', () => {
  for (const d of KDV_2027_ADIYLA) assert.equal(kdv(d), '20', d);
  for (const d of ['392690979026','401490000013','401490000015','848180810021']) {
    assert.equal(kdv(d), undefined, d); assert.deepEqual(vatGuidance(d, gun).choices.map(c => c.percent), ['10','20'], d);
  }
  for (const d of ['020130100000','030289310000']) assert.equal(kdv(d), undefined, d); // listede olmayan yeni kod açılmaz
});
test('süre dışında ve eski cetvel tarihinde yeni kod oran vermez', () => {
  for (const d of ['850760900040','870321101011','200899990011']) { assert.equal(kdv(d, '2028-01-01'), undefined, d); assert.equal(kdv(d, eskiGun), undefined, d); }
});
