import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ek, metin, uret } from '../scripts/emy-11799-ek.mjs';
import { bent11799, emy11799, kontrol11799 } from '../modules/emy-11799.js';
import { emy12210, kapsam12210 } from '../modules/emy-12210.js';
import { ekDurumu } from '../data/emy-11799-ek.js';
import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';
import { belgeKurali } from '../modules/mense-belgesi.js';
import { gunlukUlkeVerisi } from '../modules/gumruk-tablosu.js';

const gun = '2027-01-29', kod = '610910000000';
const oku = (yol, t) => gunlukUlkeVerisi(JSON.parse(readFileSync(new URL('../data/' + yol + '/ulkeler.json', import.meta.url))), 'GV', t);
const veriler = {}, veri = t => veriler[t] ??= { ...oku('gumruk', t), oncekiYil: oku('arsiv/2026', '2026-12-31') };
const g = { tarih: gun, atr: true, abGelis: 'evet', belgeOnay: true, mense: 'Endonezya', gtip: kod };
const hesap = x => {
  const gir = { ...bosGirdi(g.tarih), ...g, kiymet: '10000', ...x }, mense = { gv: veri(gir.tarih) };
  return kalemHesapla(gir, { mense, menseKural: belgeKurali(mense, gir.gtip, gir.tarih, gir).mk });
};
const emy = x => hesap(x).satirlar.filter(s => s.key === 'emy').map(s => s.tutar);

test('2018/11799 · yalnız 1–29 Ocak 2027', () => {
  for (const t of ['2026-12-31', '2027-01-00', '2027-01-30', '2027-01-31', '2027-02-01']) assert.equal(kontrol11799(kod, t), null);
  for (const t of ['2027-01-01', gun]) { assert.ok(kontrol11799(kod, t)); assert.equal(kapsam12210(kod, t), null); }
  assert.equal(kontrol11799(kod, gun, 'Filipinler'), null);
  assert.equal(kapsam12210(kod, '2027-01-30', 'Endonezya'), null);
  for (const f of ['05','09','13','14','15','17','18','19','20','21','22','24','44','45','46','93']) assert.equal(kontrol11799(f.padEnd(12, '0'), gun), null);
  assert.equal(kontrol11799('720810001000', gun, 'Endonezya'), null);
});

test('M.2/2 bentleri ve fasıl sınırları', () => {
  for (const [ad, d, b] of [['Endonezya',kod,'a'],['Hindistan','851632000019','b'],['Ukrayna',kod,'c'],['Vietnam',kod,'c'],['Sri Lanka',kod,'ç'],['Bangladeş',kod,'d'],
    ['Kamboçya',kod,'e'],['Etiyopya','520942000000','f'],['Nepal','550921000000','g'],['Pakistan','851632000019','ğ'],['Paraguay',kod,'ğ'],['Pakistan',kod,'h']]) assert.equal(bent11799(d, ad).bent, b, ad);
  for (const [ad, d] of [['Hindistan','520942000000'],['Hindistan','870000000000'],['Sri Lanka','600000000000'],['Bangladeş','640000000000'],['Kamboçya','640312000000'],['Nepal','550952000000']]) assert.equal(bent11799(d, ad), null, ad);
});

test('Ek · 3.749 kod, üretilen dosya güncel, belirsiz kod belirsiz kalır', () => {
  assert.equal(new Set(ek).size, 3749);
  assert.equal(readFileSync(new URL('../data/emy-11799-ek.js', import.meta.url), 'utf8'), metin(uret()));
  for (const [k, d] of [['281410000000','ekte'],[kod,'ekte'],['611790000000',''],['590310101000','disi'],['851632000019',''],['410411900011','']]) assert.equal(ekDurumu(k), d, k);
});

// Resmî II sayılı liste (gv-2027.zip) I ve J sütunları: 6109.10 %9,6/%12 · 5209.42 %6,4/%8 · 6403.12 %4,5/%8 · 4202.12.11 DÜ %9,7 · 2834.10.00.40.11 GYÜ %1,9 · 2903.12 GYÜ %2
test('Eski ve yeni sonuç · 10.000 TL', () => {
  for (const [mense, gtip, tl] of [['Endonezya',kod,240],['Vietnam','520942000000',160],['Vietnam','640312000000',350],['Sri Lanka',kod,240],['Bangladeş',kod,1200],['Kamboçya',kod,1200],
    ['Pakistan','420212110000',970],['Bolivya',kod,960],['Paraguay','283410004011',190],['Moğolistan','290312000000',200]]) for (const tarih of ['2027-01-01', gun]) {
    const x = { mense, gtip, tarih };
    // Eski davranış: otomatik tutar yok, sonuç eksik. Ülke tablosu yokken bugün de öyle.
    const eski = kalemHesapla({ ...bosGirdi(tarih), ...g, ...x, kiymet: '10000' });
    assert.equal(eski.tamam, false); assert.equal(eski.satirlar.find(r => r.key === 'emy').tutar, null);
    assert.deepEqual(emy(x), [BigInt(tl * 100)], mense + ' ' + gtip);
    assert.ok(!hesap(x).eksik.some(e => /^emy/.test(e.key)));
  }
  // 30 Ocak: Endonezya yeni kararda yok, Bangladeş sürüyor.
  assert.deepEqual(emy({ tarih: '2027-01-30' }), []);
  assert.equal(emy12210({ ...g, tarih: '2027-01-30', mense: 'Bangladeş' }, veri('2027-01-30')).oran, '12');
});

test('Ek dışı ve GYÜ 0 olan kodda EMY doğmaz, hesap beklemez', () => {
  for (const gtip of ['590310101000', '851632000019']) {
    assert.equal(emy11799({ ...g, mense: 'Bolivya', gtip }, veri(gun)).oran, '0');
    assert.ok(!hesap({ mense: 'Bolivya', gtip }).eksik.some(e => /^emy/.test(e.key)), gtip);
  }
});

test('Kesinleşmeyen haller elle kalır', () => {
  for (const x of [{ mense: 'Ukrayna' },{ mense: 'Etiyopya', gtip: '520942000000' },{ mense: 'Nepal', gtip: '550921000000' },{ mense: '' },{ mense: 'Bolivya', gtip: '590390991000' },
    { mense: 'Bolivya', gtip: '410411900011' },{ mense: 'Pakistan', gtip: '281410000000' },{ belgeOnay: false },{ abGelis: '' }]) {
    assert.equal(emy11799({ ...g, ...x }, veri(gun)).oran, null);
    const s = hesap(x);
    assert.equal(s.tamam, false); assert.ok(s.eksik.some(e => /^emy/.test(e.key)), JSON.stringify(x));
  }
  for (const v of [null, { ...veri(gun), oncekiYil: null }, { ...veri(gun), tarih: '2027-01-28' }]) assert.equal(emy11799(g, v).oran, null);
  for (const x of [{ atr: false }, { abGelis: 'hayir' }]) assert.deepEqual(emy(x), []);
  assert.deepEqual(emy({ elle: { emy: { tutar: '250' } } }), [25000n]);
});

test('9079 ile çakışan Vietnam menşeli otomobilde tek toplam elle girilir', () => {
  const s = hesap({ mense: 'Vietnam', gtip: '870321101000' });
  assert.equal(s.satirlar.find(r => r.key === 'emy').tutar, null);
  assert.ok(s.eksik.some(e => /^emy/.test(e.key)));
});
