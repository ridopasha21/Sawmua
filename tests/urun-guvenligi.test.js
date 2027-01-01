import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ugdBul, ugdSatiri, ugdOzeti } from '../modules/urun-guvenligi.js';
import { digerSatirlar } from '../modules/vergi-onlem.js';

const veri = JSON.parse(readFileSync(new URL('../data/gumruk/urun-guvenligi.json', import.meta.url)));

test('veri: 23 tebliğin işlenebilenleri ve doğrulanmayanlar', () => {
  assert.equal(veri.tebligler.length + veri.dogrulanmadi.length >= 23, true);
  assert.ok(veri.dogrulanmadi.some(x => x.no === '2026/13'));
  for (const t of veri.tebligler) for (const e of t.ekler) for (const [kod] of e.satirlar) assert.match(kod, /^\d{4,12}$/);
});

test('CE tebliği: elektrikli ısıtıcı kesin eşleşir', () => {
  const s = ugdSatiri(veri, '8516.32.00.00.11');
  assert.equal(s.durum, 'var');
  assert.ok(s.liste.some(x => x.includes('2026/9')));
});

test('alkol: dökme ithal yasak, perakende bildirim; tanım koşulu yazılır', () => {
  const s = ugdSatiri(veri, '2208.30.30.00.00');
  assert.ok(s.liste.some(x => x.includes('bildirime tabi') && x.includes('perakende')));
  assert.ok(s.liste.some(x => x.includes('ithali yasak') && x.includes('dökme')));
  assert.equal(ugdOzeti(veri, '220830300000').yasak.length, 1);
});

test('11507 sayılı Kararla gelen kod artık kesin eşleşir; kaldırılan eski kod için tahmin yapılmaz', () => {
  assert.ok(ugdBul(veri, '950300100011').kesin.some(x => x.teblig.no === '2026/10'));
  // eski kod (9503.00.10.11.00) cetvelden kalktı; tebliğde aynı alt pozisyondan kod var, kesin sayılmaz
  const { kesin, olasi } = ugdBul(veri, '950300101100');
  assert.equal(kesin.length, 0);
  assert.ok(olasi.length === 0 || olasi.every(x => x.kod.startsWith('95030010')));
});

test('taşıt maddesi: 87.03 kapsamda, 8703.10.11 hariç', () => {
  assert.equal(ugdSatiri(veri, '870323190000').durum, 'var');
  assert.equal(ugdBul(veri, '870310110000').kesin.filter(x => x.teblig.no === '2026/31').length, 0);
});

test('eşleşme yoksa yok ve doğrulanmayan tebliğler yazılır; veri yoksa işlenmedi', () => {
  const yok = ugdSatiri(veri, '9999.99.99.99.99');
  assert.equal(yok.durum, 'yok');
  assert.doesNotMatch(yok.metin, /2026\/13|eşleştirilmedi/);
  const d = digerSatirlar('851632000011', '2026-12-19').find(x => x.id === 'denetim');
  assert.equal(d.durum, 'islenmedi');
  assert.equal(digerSatirlar('851632000011', '2026-12-19', { ugd: veri }).find(x => x.id === 'denetim').durum, 'var');
});

test('helal (2026/35): Resmî Gazete ekindeki 34 GTİP', () => {
  const h = veri.tebligler.find(t => t.no === '2026/35');
  assert.equal(h.ekler[0].satirlar.length, 34);
  assert.ok(ugdSatiri(veri, '1806.31.00.00.00').liste.some(x => x.includes('2026/35')));
  assert.ok(!veri.dogrulanmadi.some(x => x.no === '2026/35'));
});

test('ticari kalite (2026/21): Resmî Gazete eklerindeki 168 GTİP, hepsi 2026 cetvelinde', () => {
  const t = veri.tebligler.find(x => x.no === '2026/21');
  assert.deepEqual(t.ekler.map(e => e.ek), ['Ek-1/A', 'Ek-1/B', 'Ek-1/C', 'Ek-1/D', 'Ek-2']);
  assert.equal(t.ekler.reduce((n, e) => n + e.satirlar.length, 0), 168);
  for (const g of ['1509.20.00.00.11', '0805.10.22.00.00', '0709.99.90.00.11', '1515.60.99.00.00', '2005.70.00.00.29', '0407.21.00.00.00'])
    assert.ok(ugdBul(veri, g).kesin.some(x => x.teblig.no === '2026/21'), g);
  assert.ok(!ugdBul(veri, '0709.99.90.00.14').kesin.some(x => x.teblig.no === '2026/21'));
  assert.ok(!veri.dogrulanmadi.some(x => x.no === '2026/21'));
});

test('ÜGD tarihi: başlamamış tebliğ ve sonradan değişen ek kesin sayılmaz', () => {
  const satir = (g, tarih) => digerSatirlar(g, tarih, { ugd: veri }).find(x => x.id === 'denetim');
  const once = satir('130239001000', '2026-09-24'), sonra = satir('130239001000', '2026-09-25');
  assert.equal(once.durum, 'bilgi');
  assert.ok(!once.liste);
  assert.match(once.metin, /2026\/35 .* 25\.09\.2026 günü başladı/);
  assert.equal(sonra.durum, 'var');
  assert.ok(sonra.liste.some(x => x.includes('(2026/35)') && x.includes('helal ibaresi')));
  const eski = satir('950300100011', '2026-07-10');
  assert.ok(!eski.liste?.some(x => x.includes('(2026/10)')));
  assert.match(eski.metin, /2026\/10 Ek-1 11\.07\.2026 günü değiştirildi/);
  assert.ok(satir('950300100011', '2026-07-11').liste.some(x => x.includes('(2026/10)')));
});

test('ÜGD tarihi: geçmişte bilinen eşleşme uyarıyla kalır, bulunmayan “yok” sayılmaz; tarihsiz arama değişmez', () => {
  const g = '851632000011', bos = '999999999999';
  const gecmis = ugdSatiri(veri, g, '2026-03-01');
  assert.equal(gecmis.durum, 'var');
  assert.match(gecmis.metin, /seçilen tarihteki ekler farklı olabilir/);
  assert.equal(ugdSatiri(veri, bos, '2026-03-01').durum, 'bilgi');
  assert.equal(ugdSatiri(veri, bos, veri.meta.kontrol).durum, 'yok');
  assert.equal(ugdSatiri(veri, bos).durum, 'yok');
  assert.ok(!ugdOzeti(veri, '130239001000', '2026-09-24').denetim.some(x => x.startsWith('2026/35')));
});


test('2026/33 ve 2023/24: rejim, kapsam dışı hâller ve doğru başlangıç günü', () => {
  const arac = ugdSatiri(veri, '8703.80.10.00.21', '2026-12-31');
  assert.ok(arac.liste.some(x => x.includes('2026/33') && x.includes('serbest dolaşıma giriş rejimine') && x.includes('Tip onayına tabi')));
  const pamuk = ugdSatiri(veri, '5201.00.90.00.11', '2026-12-31');
  assert.ok(pamuk.liste.some(x => x.includes('2023/24') && x.includes('ikincil işlem görmüş ürünlerin ithalatı ve ihracatı kapsam dışıdır') && x.includes('1.1.2023')));
  assert.ok(!pamuk.liste.some(x => x.includes('31.12.2022')));
});

test('2026/33 ve 2023/24: ilk yürürlük, sürüm sınırı ve koşullu hariç', () => {
  const kod = '870323191111', t = d => ugdBul(veri,kod,d);
  assert.ok(t('2024-12-31').baslamadi.some(x => x.teblig.no === '2026/33'));
  assert.ok(t('2025-01-01').eskiEk.some(x => x.teblig.no === '2026/33'));
  assert.ok(t('2025-12-31').eskiEk.some(x => x.teblig.no === '2026/33'));
  assert.ok(t('2026-01-01').kesin.some(x => x.teblig.no === '2026/33'));
  assert.ok(ugdSatiri(veri,kod,'2026-01-01').liste.some(x => x.includes('Go-kart')));
  const diger = d => ugdBul(veri,'870121000000',d);
  assert.ok(diger('2025-02-28').baslamadi.some(x => x.teblig.no === '2026/33'));
  assert.ok(diger('2025-03-01').eskiEk.some(x => x.teblig.no === '2026/33'));
  assert.ok(diger('2026-01-01').kesin.some(x => x.teblig.no === '2026/33'));
  assert.ok(ugdBul(veri,'520100900011','2022-12-31').baslamadi.some(x => x.teblig.no === '2023/24'));
  assert.ok(ugdBul(veri,'520100900011','2023-01-01').kesin.some(x => x.teblig.no === '2023/24'));
  const k = ugdBul(veri,'870310110000','2026-01-01');
  assert.ok(!k.kesin.some(x => x.teblig.no === '2026/33'));
  assert.ok(k.olasi.some(x => x.teblig.no === '2026/33' && x.kosulluHaric));
  assert.ok(ugdSatiri(veri,'870310110000','2026-01-01').liste.some(x => x.includes('arama kurtarma/acil müdahale')));
});

test('ÜGD özeti: geçmiş sürüm ve koşullu istisna kesin denetim sayılmaz', () => {
  const has = (kod, tarih, no) => ugdOzeti(veri, kod, tarih).denetim.some(x => x.startsWith(no));
  assert.equal(has('870380100021','2025-12-31','2026/33'),false);
  assert.equal(has('870380100021','2026-01-01','2026/33'),true);
  assert.equal(has('870121000000','2025-02-28','2026/33'),false);
  assert.equal(has('870121000000','2025-03-01','2026/33'),false);
  assert.equal(has('870310110000','2026-12-31','2026/33'),false);
  assert.equal(has('520100900011','2022-12-31','2023/24'),false);
  assert.equal(has('520100900011','2023-01-01','2023/24'),true);
});
