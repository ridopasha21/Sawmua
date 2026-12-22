import test from 'node:test';
import assert from 'node:assert/strict';
import { tuhafliklar } from '../modules/ikinci-goz.js';
import { hazirListe } from '../modules/hazir-esya.js';

let n = 0;
const k = (description, gtip, quantity, unit, tl, x = {}) => ({ num: ++n, description, model: '', gtip, quantity, unit, cif: BigInt(Math.round(tl * 100)), directValue: null, fob: null, ...x });
const tur = (l, s) => { return tuhafliklar(l, s).map(x => x.tur); };

test('olağan belge uyarı vermez', () => {
  assert.deepEqual(tur([k('Kazak', '6110.20.99.00.11', '3', 'adet', 1500), k('Kazak', '611020990011', '2', 'adet', 1300), k('Altın takı (bilezik, kolye, yüzük)', '711319000011', '12,5', 'gram', 82625)], { hazir: hazirListe }), []);
});
test('iki farklı GTİP; kısa kod uzunun başıysa sayılmaz, model farklıysa sayılmaz', () => {
  assert.deepEqual(tur([k('Kazak', '611020990011', '3', 'adet', 1500), k('KAZAK ', '611030990011', '2', 'adet', 1300)]), ['gtip']);
  assert.deepEqual(tur([k('Kazak', '611020', '3', 'adet', 1500), k('Kazak', '611020990011', '2', 'adet', 1300)]), []);
  assert.deepEqual(tur([k('Saat', '910111000000', '1', 'adet', 1500, { model: 'A' }), k('Saat', '910211000000', '1', 'adet', 1300, { model: 'B' })]), []);
});
test('fazladan sıfır: belge içinde ve hazır listeye göre', () => {
  assert.deepEqual(tur([k('Kazak', '611020990011', '1', 'adet', 500), k('Kazak', '611020990011', '1', 'adet', 5000)]), ['kiymet']);
  const h = hazirListe.find(x => x.birim === 'adet');
  assert.deepEqual(tur([k(h.ad, h.gtip, '1', 'adet', Number(h.kiymet) * 10)], { hazir: hazirListe }), ['kiymet']);
  assert.deepEqual(tur([k(h.ad, h.gtip, '1', 'adet', Number(h.kiymet) * 3)], { hazir: hazirListe }), []);
});
test('gram yerine kilogram', () => {
  assert.deepEqual(tur([k('Bilezik', '711319000011', '12', 'kg', 80000)]), ['birim']);
  assert.deepEqual(tur([k('Safran', '091020100000', '5', 'kg', 1100)], { hazir: hazirListe }), ['birim']);
  assert.deepEqual(tur([k('Safran', '091020100000', '0,005', 'kg', 1100)], { hazir: hazirListe }), []);
});
test('küsuratlı adet, çift satır ve kendi kararıyla çelişki', () => {
  assert.deepEqual(tur([k('Kazak', '611020990011', '2,5', 'adet', 500)]), ['miktar']);
  assert.deepEqual(tur([k('Kazak', '611020990011', '2', 'adet', 500), k('Kazak', '611020990011', '2', 'adet', 500)]), ['cift']);
  const kararlar = [{ id: 'a', ad: 'Isıtmalı saç düzleştirici', gtip: '851632000011', neden: '', tarih: '2026-12-01' }];
  const l = tuhafliklar([k('Saç düzleştirici ısıtmalı', '851631000019', '1', 'adet', 500)], { kararlar });
  assert.equal(l[0].tur, 'karar'); assert.match(l[0].metin, /8516\.32\.00\.00\.11 demiştin/);
});
test('kıymeti olmayan satır karşılaştırılmaz', () => {
  assert.deepEqual(tur([k('Kazak', '', '1', 'adet', 0, { cif: null }), k('Kazak', '', '1', 'adet', 5000)]), []);
});
