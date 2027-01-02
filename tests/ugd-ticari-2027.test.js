import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ticariEk } from '../data/ugd-ticari-2027.js';
import { ugd2027Bul } from '../modules/ugd-2027.js';
import { digerSatirlar } from '../modules/vergi-onlem.js';
import { ihracatBul, ihracatOzeti } from '../modules/ihracat-kontrol.js';
import { donemBul, donemKodlari } from '../modules/donem.js';

const ugd = JSON.parse(readFileSync(new URL('../data/gumruk/urun-guvenligi.json', import.meta.url)));
const satirlar = ticariEk.flatMap(([ek, sira, , l]) => l.map(([kod, ad]) => ({ ek, sira, kod, ad })));
const kart = k => ugd2027Bul(k, '2027-01-02').find(x => x.no === '2027/21');

test('2027/21 · 169 satır, 168 tam kod; hepsi 2027 cetvelinde ve kartta', () => {
  const kodlar = new Set(donemKodlari(donemBul('2027-01-01')));
  const say = ek => satirlar.filter(s => s.ek === ek).length;
  assert.deepEqual(['Ek-1/A', 'Ek-1/B', 'Ek-1/C', 'Ek-1/D', 'Ek-2'].map(say), [44, 27, 81, 1, 16]);
  assert.equal(new Set(satirlar.map(s => s.kod)).size, 168);
  for (const s of satirlar) {
    assert.ok(kodlar.has(s.kod), s.kod);
    assert.ok(kart(s.kod).kosul.includes(s.ek + ', sıra ' + s.sira + ' · ' + s.ad), s.kod);
    assert.ok(ihracatBul(s.kod, '2027-01-02').some(r => r.tur === 'denetim'), s.kod);
  }
  assert.match(kart('080222000000').kosul, /sıra 4 .*TS\/3075.*sıra 12 .*TS\/1917/); // iç fındık iki standartta
  assert.equal(kart('610910000000'), undefined);
});

test('2027/21 · Bitki Sağlık Sertifikası yalnız Ek-1/C ürünlerinde', () => {
  assert.match(kart('080810800011').detay.join(' '), /Bitki Sağlık Sertifikası/);
  assert.doesNotMatch(kart('040721000000').detay.join(' '), /Bitki Sağlık/);
  const ihr = k => ihracatBul(k, '2027-01-02').find(r => r.tur === 'denetim').not;
  assert.match(ihr('080810800011'), /m\.24\/2/); assert.doesNotMatch(ihr('040721000000'), /m\.24\/2/);
});

test('2027/21 · 2026’da 2026/21, 2027’de 2027/21 gösterilir', () => {
  const metin = t => digerSatirlar('080810800011', t, { ugd }).find(x => x.id === 'denetim').liste.join(' ');
  assert.match(metin('2026-12-31'), /\(2026\/21\)/); assert.doesNotMatch(metin('2026-12-31'), /2027\/21/);
  assert.match(metin('2027-01-01'), /\(2027\/21\)/); assert.doesNotMatch(metin('2027-01-01'), /\(2026\/21\)/);
});

test('2027/21 · ihracat satırı yalnız 2027’de, başka sonucu değiştirmeden çıkar', () => {
  const o = (k, t) => ihracatOzeti(ihracatBul(k, t));
  assert.equal(o('080810800011', '2026-12-31'), 'kayıt'); assert.equal(o('080810800011', '2027-01-01'), 'kayıt, denetim'); assert.equal(o('080810800011', '2028-01-01'), 'kayıt');
  assert.equal(o('070992100000', '2027-01-02'), 'şartlı denetim · kayıt olabilir'); // yalnız 20 kg ve üzeri ambalaj
});
