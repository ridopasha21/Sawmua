import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TAGYIR_ETIL_ALKOL } from '../data/ucuncu-liste.js';
import { ucuncuListeBul, ucuncuListeMetni, maktuTabani, tagyirNedeni } from '../modules/ucuncu-liste.js';
import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';
import { vergiOzeti } from '../modules/gtip-karti.js';

const bir = (g, t = '2026-12-19') => ucuncuListeBul(g, t);

test('alkol: en özel satır, birim Kanunun 12/2 maddesine göre', () => {
  assert.equal(bir('220890480011')[0].asgari, '1980.3822');          // rakı
  assert.equal(bir('220890480019')[0].asgari, '2227.9277');          // 2208.90 diğerleri
  assert.equal(bir('220830300000')[0].birim, 'saf-litre');           // viski
  assert.equal(bir('220421000000')[0].birim, 'litre');               // şarap
  assert.equal(bir('220510900012')[0].birim, 'saf-litre');           // %22+ vermut
});

test('bira: 13.12.2026 öncesi Temmuz tutarı, sonrası 12129 sayılı Karar', () => {
  assert.equal(bir('220300090000', '2026-10-01')[0].asgari, '14.4937');
  assert.equal(bir('220300090000', '2026-12-13')[0].asgari, '17.8270');
  assert.equal(bir('220300090000', '2026-07-02').length, 0);
});

test('2027: 12185 sayılı Karar 4 Ocakta başlar; diğer tutarlar endeks ilanından önce biter', () => {
  for (const g of ['240319900011', '240399100000']) if (bir(g).length) {
    assert.deepEqual([bir(g, '2027-01-03')[0].oran, bir(g, '2027-01-03')[0].maktu], ['42', '23.7404'], g);
    const y = bir(g, '2027-01-04'); assert.equal(y.length, 1); assert.deepEqual([y[0].oran, y[0].maktu, y[0].asgari], ['40', '28.0500', '2.2953'], g);
    assert.equal(bir(g, '2027-06-30').length, 1); assert.equal(bir(g, '2027-07-01').length, 0);
  }
  assert.deepEqual(bir('240290000000', '2027-01-04').map(x => [x.secim, x.oran, x.tutarYok]), [['sigara', '40', undefined], ['puro', undefined, true]]);
  const karma = vergiOzeti('240290000000', '2027-01-04').ÖTV;
  assert.equal(karma.oran, null); assert.match(karma.metin, /sigaralar: %40/); assert.match(karma.metin, /sigarillolar: tutar doğrulanmadı/); assert.match(karma.neden, /puro.*doğrulanmadı/);
  const hesap = ozelSecim => kalemHesapla({ ...bosGirdi('2027-01-04'), gtip: '240290000000', kiymet: '1000', miktar: '20', birim: 'adet', psf: '150', ozelSecim }).satirlar.find(s => s.key === 'otvTotal');
  assert.equal(hesap('').tutar, null); assert.match(hesap('').neden, /satır/);
  assert.equal(hesap('puro').tutar, null); assert.match(hesap('puro').neden, /doğrulanmadı/); assert.equal(hesap('puro').oranMetni, '');
  assert.equal(hesap('sigara').tutar, 8805n);
  for (const g of ['220830300000', '220300090000', '240311000000', '481310008000']) { assert.equal(bir(g, '2027-01-03').length, 1, g); assert.equal(bir(g, '2027-01-04').length, 0, g); }
  const o = t => vergiOzeti('240220900018', t).ÖTV.metin;
  assert.match(o('2027-01-03'), /%42.*23,7404/); assert.match(o('2027-01-04'), /%40.*2,2953.*28,05/);
});

test('hariç kodlar ve kontrol aralığı dışı: kayıt yok (tahmin yok)', () => {
  for (const g of ['220430100000', '220890910000', '240391000000', '240399900000']) assert.deepEqual(bir(g), []);
  assert.deepEqual(bir('220830300000', '2027-01-04'), []);
});

test('2207.20: hariç tutulan denatüre etil alkolde satır yok, alkollü içkide var', () => {
  // Kod kümesi cetvelden okunur: yeni bir etil alkol kodu eklenirse test uyarır.
  const kodlar = JSON.stringify(JSON.parse(readFileSync(new URL('../data/tgtc/2.json', import.meta.url), 'utf8'))).match(/(?<=\[")220720\d{6}(?=")/g);
  assert.deepEqual(kodlar.filter(k => !bir(k).length).sort(), [...TAGYIR_ETIL_ALKOL].sort());
  assert.deepEqual(kodlar.filter(k => bir(k).length).sort(), ['220720001015', '220720009015']);
  for (const k of TAGYIR_ETIL_ALKOL) assert.match(tagyirNedeni(k), /^Doğrulanmadı/);
  assert.equal(tagyirNedeni('220720001015'), '');
});

test('tütün: maktu tabanı; 2402.90 iki satır', () => {
  const nargile = bir('240311000000')[0];
  assert.equal(nargile.oran, '0');
  assert.equal(maktuTabani(nargile), 50);
  assert.equal(bir('240290000000').length, 2);
  assert.equal(maktuTabani(bir('240290000000').find(x => x.secim === 'sigara')), 20);
  assert.match(ucuncuListeMetni(bir('481310008000')[0]), /0,3321 TL\/adet$/);
});

test('GTİP kartı: III sayılı liste tutarı ÖTV satırında', () => {
  const o = vergiOzeti('220890480011', '2026-12-19')['ÖTV'];
  assert.equal(o.durum, 'ozel');
  assert.match(o.metin, /1\.980,3822 TL\/saf alkol litresi/);
});
