import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bent12210, kapsam12210, emy12210 } from '../modules/emy-12210.js';
import { gunlukUlkeVerisi } from '../modules/gumruk-tablosu.js';

const tarih = '2027-01-30';
const oku = (yol, gun) => gunlukUlkeVerisi(JSON.parse(readFileSync(new URL('../data/' + yol + '/ulkeler.json', import.meta.url))), 'GV', gun);
const veri = { ...oku('gumruk', tarih), oncekiYil: oku('arsiv/2026', '2026-12-31') };
const g = { tarih, atr: true, abGelis: 'evet', belgeOnay: true, mense: 'Hindistan', gtip: '610910000000' };
for (const [bent, ad, evet, hayir] of [
  ['a','Bangladeş','50','64'], ['b','Hindistan','61','60'], ['c','Kamboçya','640312','640319'],
  ['ç','Etiyopya','520942','520943'], ['d','Filipinler','61','93'], ['e','Nepal','550951','550952'],
  ['f','Pakistan','64','63'], ['g','Pakistan','42','44'], ['ğ','Sri Lanka','61','60'],
]) test('m.2/2-' + bent, () => {
  assert.equal(bent12210(evet, ad), bent);
  if (bent === 'd') assert.equal(kapsam12210(hayir.padEnd(12,'0'), tarih, ad), null);
  else assert.notEqual(bent12210(hayir, ad), bent);
});

test('II liste H/I/J · 10.000 TL için bağımsız hesaplar', () => {
  for (const [mense, gtip, tl] of [
    ['Hindistan','610910000000',240], ['Bolivya','610910000000',960], ['Filipinler','610910000000',1200],
    ['Etiyopya','520942000000',800], ['Nepal','550921000000',400], ['Kamboçya','640312000000',800],
  ]) {
    const r = emy12210({ ...g, mense, gtip }, veri);
    assert.equal(Number(r.oran) * 100, tl, r.metin);
  }
});

test('dönem, tarım, AKÇT ve eksik beyan', () => {
  for (const gun of ['2026-12-31','2027-01-29','2028-01-01','2027-02-29']) assert.equal(emy12210({ ...g, tarih: gun }, veri), null);
  for (const kod of ['040000000000','150000000000','240000000000','260111000000']) assert.equal(kapsam12210(kod, tarih, 'Filipinler'), null);
  assert.equal(emy12210({ ...g, mense: 'Filipinler', gtip: '720890201011' }, veri).oran, null);
  assert.equal(emy12210({ ...g, mense: 'Almanya' }, veri), null);
  for (const x of [{ atr: false },{ atr: undefined },{ abGelis: '' },{ abGelis: 'hayir' },{ belgeOnay: false },{ mense: '' }]) assert.equal(emy12210({ ...g, ...x }, veri).oran, null);
  for (const v of [null, { ...veri, oncekiYil: null }, { ...veri, tarih: '2027-01-31' }]) assert.equal(emy12210(g, v).oran, null);
});

import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';
import { belgeKurali } from '../modules/mense-belgesi.js';
test('Vergi Masası · tek tahakkuk, teyitsiz işlem ve elle giriş', () => {
  const mense = { gv: veri };
  function hesap(x) {
    const gir = { ...bosGirdi(tarih), ...g, kiymet: '10000', ...x };
    return kalemHesapla(gir, { mense, menseKural: belgeKurali(mense, g.gtip, tarih, gir).mk });
  }
  const emy = x => hesap(x).satirlar.filter(s => s.key === 'emy').map(s => s.tutar);
  assert.deepEqual(emy({}), [24000n]);
  assert.deepEqual(emy({ elle: { emy: { tutar: '250' } } }), [25000n]);
  assert.ok(hesap({ abGelis: '' }).eksik.some(x => x.key === 'emy12210'));
  assert.deepEqual(emy({ abGelis: 'hayir' }), []);
});
