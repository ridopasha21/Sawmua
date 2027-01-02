import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { cites, citesTarihli } from '../data/cites-2011-1.js';
import { ihracatBul, ihracatOzeti } from '../modules/ihracat-kontrol.js';

const agac = new URL('../data/tarife/agac/', import.meta.url);
const kodlar = readdirSync(agac).flatMap(f => JSON.parse(readFileSync(new URL(f, agac))).satirlar).map(r => r[0]).filter(k => k.length === 12);
const s = (g, t) => ihracatBul(g, t).filter(r => r.tur === 'belge'), bul = (g, no, t) => s(g, t).find(r => r.no === no);

test('2011/1: altı ekin satır sayısı; her kod ve hariç kod bugünkü cetvelde var', () => {
  assert.deepEqual(['I-A', 'I-B', 'II-A', 'II-B', 'III-A', 'III-B'].map(l => cites.filter(x => x[0] === l).length), [17, 17, 47, 13, 12, 8]);
  assert.equal(new Set(cites.map(x => x[0] + x[1])).size, cites.length);
  for (const [, kod, tur, , haric = []] of cites) { assert.ok(tur); for (const k of [kod, ...haric]) assert.ok(kodlar.some(x => x.startsWith(k)), k); }
});

test('2011/1: sonuç hep şarta bağlıdır; A ve B listesi kendi kurumunu yazar', () => {
  for (const g of ['030192100000', '440795990000', '010620000011', '430180000000'].map(k => kodlar.find(x => x.startsWith(k.slice(0, 6))))) assert.match(ihracatOzeti(s(g)), /^şartlı CITES belgesi$/, g);
  assert.match(bul('430180000000', 'C1').kurum, /Balıkçılık/); assert.equal(bul('430180000000', 'C2'), undefined);
  const ahsap = bul('440795990000', 'C2'); assert.match(ahsap.kurum, /Orman Genel/); assert.equal(ahsap.esya.length, 4);
});

test('2011/1: “hariç” yazan satır o kodda görünmez', () => {
  const fidan = kodlar.find(k => k.startsWith('06029041')), sogan = kodlar.find(k => k.startsWith('060110') && k !== '060110901000');
  assert.ok(!bul(fidan, 'C1').esya.some(x => /Ek I-A .*kaktüs/.test(x))); assert.ok(bul(fidan, 'C1').esya.some(x => /Abies/.test(x)));
  assert.ok(bul(sogan, 'C1').esya.some(x => /Cyclamen/.test(x))); assert.ok(!bul('060110901000', 'C1').esya.some(x => /Cyclamen/.test(x)));
  assert.equal(bul('060110901000', 'C5').durum, 'dogrulanmadi');
});

test('Yılan balığı ve tıbbi sülük kotası yalnız 2011/1’deki kodlarında', () => {
  const kota = no => kodlar.filter(k => bul(k, no));
  assert.equal(cites.filter(x => x[2] === 'Anguilla anguilla').length, 12);
  for (const k of kota('C3')) assert.ok(bul(k, 'C1').esya.some(x => /Anguilla/.test(x)), k);
  assert.deepEqual(kota('C4').map(k => k.slice(0, 6)).filter((x, i, a) => a.indexOf(x) === i).sort(), ['010690', '051191']);
  assert.match(bul('010690009019', 'C4').not, /Kotası ilan edilmeyen/);
});

test('2011/1: ekler 01.09.2023’te değişti; önceki tarih doğrulanmadı, tebliğden önce satır yok', () => {
  assert.equal(bul('030192100000', 'C1', '2023-08-31').durum, 'dogrulanmadi'); assert.equal(bul('030192100000', 'C1', '2023-09-01').durum, 'listede');
  assert.equal(bul('030192100000', 'C3', '2025-03-17').durum, 'dogrulanmadi'); assert.deepEqual(s('030192100000', '2011-02-26'), []);
});

test('2021/9 01.01.2021’den geçerli: ilk metnin döneminde uyarı görünür ama doğrulanmadı', () => {
  assert.equal(bul('030192100000', 'C3', '2020-12-31'), undefined);
  for (const t of ['2021-01-01', '2021-03-26', '2021-03-27']) assert.equal(bul('030192100000', 'C3', t).durum, 'dogrulanmadi', t);
  assert.equal(bul('030192100000', 'C3', '2025-03-18').durum, 'listede');
});

test('2011/1: ertelenen ve silinen türler yalnız kendi tarihinde yazılır', () => {
  const metin = (g, no, t) => bul(g, no, t).esya.join('|'), sik = kodlar.find(k => k.startsWith('030811')), canli = kodlar.find(k => k.startsWith('0602') && !k.startsWith('06029041'));
  assert.match(metin('440795990000', 'C2', '2024-11-24'), /III-B, 25\.11\.2024 tarihine kadar: Dipteryx panamensis/); assert.doesNotMatch(metin('440795990000', 'C2', '2024-11-24'), /Dipteryx spp/);
  assert.match(metin('440795990000', 'C2', '2024-11-25'), /II-B, 25\.11\.2024 tarihinden itibaren: Dipteryx spp/); assert.doesNotMatch(metin('440795990000', 'C2', '2024-11-25'), /panamensis/);
  assert.doesNotMatch(metin(sik, 'C1', '2024-05-24'), /Thelenota/); assert.match(metin(sik, 'C1', '2024-05-25'), /Thelenota/);
  assert.doesNotMatch(metin('030199850018', 'C1', '2023-11-24'), /Carcharhinidae/); assert.match(metin('030199850018', 'C1', '2023-11-25'), /Carcharhinidae/);
  assert.match(metin(canli, 'C1', '2024-11-24'), /panamensis/); assert.match(metin(canli, 'C1', '2024-11-25'), /Tabebuia/);
  for (const [, , tur] of cites) assert.doesNotMatch(tur, /Dipteryx|Thelenota/);
  for (const [l, k] of citesTarihli) assert.ok(cites.some(x => x[0] === l && x[1] === k), l + k);
});
