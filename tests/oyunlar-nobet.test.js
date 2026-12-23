import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BAVUL_ESYASI, bavullar, nobetAdi, nobetSorulari, SORANLAR } from '../modules/oyunlar-nobet.js';
import { ek9Degerlendir } from '../modules/yolcu.js';
import { bankaOku } from '../scripts/mevzuat-soru-denetle.mjs';

const tohum = s => () => (s = (s * 16807) % 2147483647) / 2147483647, bankalar = { rejim: bankaOku('rejim'), genelge: bankaOku('genelge') };
const oku = y => readFileSync(new URL('../oyunlar/' + y, import.meta.url), 'utf8');

test('Kapı Nöbeti: her maskot kendi işinden sorar, sorular tekil ve iki seçenekli', () => {
  const q = nobetSorulari(bankalar, tohum(4)); assert.ok(q.length > 300, String(q.length)); assert.equal(new Set(q.map(x => x.kimlik)).size, q.length);
  for (let i = 0; i < 40; i += 4) assert.deepEqual(new Set(q.slice(i, i + 4).map(x => x.maskot)), new Set(Object.keys(SORANLAR)));
  for (const x of q) { assert.equal(new Set(x.secenekler).size, 2, x.soru); assert.ok(x.secenekler.includes(x.dogru) && x.soru.endsWith('?'), x.soru); assert.ok(x.belge ? x.alinti : x.dayanak, x.soru); }
});
test('Kapı Nöbeti: bilinen soru sona kalır', () => {
  const g = nobetSorulari(bankalar, tohum(9)).slice(0, 20).map(x => x.kimlik); assert.ok(!nobetSorulari(bankalar, tohum(9), g).slice(0, 20).some(x => g.includes(x.kimlik)));
  assert.equal(nobetAdi(0), 'Çaylak nöbetçi'); assert.equal(nobetAdi(99), 'Kapının efsanesi');
});
test('Bavul Röntgeni: miktarlar Ek-9 sınırıyla uyumlu, çizimler dosyada var', () => {
  const svg = oku('gorsel.svg');
  for (const x of BAVUL_ESYASI) {
    assert.ok(svg.includes(`id="${x.gorsel}"`), x.gorsel);
    for (const [m] of x.icinde) assert.equal(ek9Degerlendir({ ek9: x.ek9, miktar: m, yas: 30 }).durum, 'icinde', x.ad + ' ' + m);
    for (const [m] of x.asan) assert.equal(ek9Degerlendir({ ek9: x.ek9, miktar: m, yas: 30 }).durum, 'asim', x.ad + ' ' + m);
  }
});
test('Bavul Röntgeni: her bavulda altı eşya, en çok bir aykırılık; temiz bavul ve küçük yolcu da gelir', () => {
  for (let s = 1; s < 60; s++) {
    const b = bavullar(10, tohum(s * 17)); assert.equal(b.filter(x => x.dogru === 'temiz').length, 3); assert.equal(b.filter(x => x.yas < 18).length, 2);
    for (const x of b) { assert.equal(new Set(x.esya.map(e => e.ek9)).size, 6); assert.deepEqual(x.esya.filter(e => e.disinda).map(e => e.ek9), x.dogru === 'temiz' ? [] : [x.dogru]); }
  }
});
test('Üç boyutlu sahne dışarıdan bir şey yüklemez, lisansı yanındadır', () => {
  for (const f of ['sahne.js', 'maskotlar.js']) assert.ok(!/https?:|import\(|fetch\(/.test(oku('3d/' + f)), f);
  assert.match(oku('3d/three.js').slice(0, 300), /MIT/); assert.match(oku('3d/lisans.txt'), /The MIT License/);
});
