import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crossDizin, crossEsle, crossKaynak } from '../modules/cross.js';
import { suz } from '../modules/sorf.js';

const data = JSON.parse(readFileSync(new URL('../data/cross/kararlar.json', import.meta.url)));
const i = crossDizin(data);

test('CROSS: yalnız hükümdeki HS6 eşleşir; ABD açılımı Türk GTİP’i olarak kullanılmaz', () => {
  assert.equal(i.adet, data.kararlar.length);
  assert.equal(crossEsle(i, '8516.32.00.00.19')[0].no, 'H157778');
  assert.equal(crossEsle(i, '851640000000').length, 0);
  assert.deepEqual(crossEsle(i, '8516'), []);
  assert.deepEqual(crossEsle(null, '851632'), []);
});

test('CROSS: resmî adres ve tekilleştirme zorunlu, URL id çelişkisini kabul etmez', () => {
  assert.equal(crossKaynak('https://cbp.gov.example/ruling/H157778', 'H157778'), false);
  assert.equal(crossKaynak('https://rulings.cbp.gov/api/getdoc/ny/2026/N358427.pdf', 'N346237'), false);
  assert.equal(crossKaynak('https://rulings.cbp.gov/ruling/N358427', 'N346237'), false);
  assert.throws(() => crossDizin({ ...data, kararlar: [...data.kararlar, data.kararlar[0]] }), /tekrarlı/);
  assert.throws(() => crossDizin({ ...data, kararlar: [{ ...data.kararlar[0], htsus: '8516' }] }), /geçersiz/);
});

test('Sörf: ABD ve AB seçiliyse ikisinin de eşleşmesi gerekir', () => {
  const rows = [
    { gtip: '851632000019', ozet: { cross: 1, ebti: { adet: 1 } } },
    { gtip: '851640000000', ozet: { cross: 0, ebti: { adet: 1 } } },
    { gtip: '841451000000', ozet: { cross: 1, ebti: { adet: 0 } } },
  ];
  assert.deepEqual(suz(rows, { secili: ['cross'] }), [rows[0], rows[2]]);
  assert.deepEqual(suz(rows, { secili: ['cross', 'ebti'] }), [rows[0]]);
});
