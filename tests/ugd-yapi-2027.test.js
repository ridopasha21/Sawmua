import test from 'node:test';
import assert from 'node:assert/strict';
import { EK_1, EK_2 } from '../data/ugd-yapi-2027.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { ugd2027Bul } from '../modules/ugd-2027.js';

const bul = (k,t='2027-01-01') => ugd2027Bul(k,t).find(x => x.no === '2027/14');
const kodlar = new Set([...EK_1,...EK_2].map(([k]) => k));

test('Yapı · 81 ek satırı, 70 tam kod, 11 ortak kod ve dönem sınırları', () => {
  const cetvel = donemKodlari(donemBul('2027-01-01'));
  assert.equal(kodlar.size,70);
  for (const [ek, n, adet] of [[EK_1,1,38],[EK_2,2,43]]) {
    assert.equal(ek.length,adet);
    assert.equal(new Set(ek.map(([k]) => k)).size,adet);
    for (const [k,ad,kosul] of ek) {
      assert.ok(cetvel.has(k),k);
      const satir = bul(k).detay.find(s => s.startsWith('Ek-'+n+' · CE'));
      assert.ok(satir.includes(ad) && (!kosul || satir.includes(kosul)), k);
    }
  }
  for (const k of kodlar) {
    assert.ok(bul(k,'2027-12-31'));
    for (const t of ['2026-12-31','2028-01-01','']) assert.equal(bul(k,t),undefined);
    const metin = bul(k).detay.join(' ');
    assert.equal(metin.includes('PDDDS'),EK_1.some(([x]) => x===k));
    assert.equal(metin.includes('G işareti'),EK_2.some(([x]) => x===k));
  }
  for (const k of cetvel) if (!kodlar.has(k)) assert.equal(bul(k),undefined,k);
});

test('Yapı · ürün ayrımı, standart hücrelerinin devamı ve diğer ÜGD kayıtları', () => {
  for (const [k,desen] of [
    ['7214.91.10.00.00',/TS 708/], ['721491900000',/TS EN ISO 4957/],
    ['721499959019',/takım çelikleri hariç.*TS 708.*TS EN ISO 4957/],
    ['830140190019',/Yalnızca yangın ve\/veya duman kontrol kapılarında/],
    ['830160000011',/TS EN 1303.*yalnızca kilidi olmayan/],
    ['853110300019',/Yalnızca elektronik ısı ve duman dedektör kitleri/],
    ['731210610000',/TS 5680/], ['731420100011',/TS 4559/], ['252321000019',/TS 21/],
  ]) assert.match(bul(k).detay.join(' '),desen);
  assert.deepEqual(ugd2027Bul('853110950000','2027-01-01').map(x=>x.no),['2027/9','2027/14']);
  assert.equal(bul('721499'),undefined);
  assert.equal(bul('721499959099'),undefined);
});
