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

const ihr = k => ihracatBul(k, '2027-01-02').filter(r => r.teblig === '2027/21');
const satir = k => digerSatirlar(k, '2027-01-02', { ugd }).find(x => x.id === 'denetim');

test('2027/21 sıra 48 · listede olmayan yaş ürün: yalnız şarta bağlı karışık ambalaj uyarısı', () => {
  for (const k of ['070952000000', '081020100000']) { // Ek-1/C’de kodu yok
    assert.equal(ticariEk.some(x => x[3].some(y => y[0] === k)), false, k); assert.equal(kart(k), undefined, k);
    assert.deepEqual(ihr(k).map(r => [r.no, r.sartli]), [['T3', true]], k);
    assert.match(ihracatOzeti(ihr(k)), /^şartlı denetim$/); assert.match(ihr(k)[0].neden, /7\. Fasıl.*8\. Fasıl/);
    const s = satir(k); assert.equal(s.durum, 'bilgi'); assert.match(s.metin, /kapsam doğrulanmadı/);
    assert.match(s.liste[0], /^İhracatta şarta bağlı .*sıra 48 .*3 kg.*listede değilse parti TS\/13286/); assert.ok(s.kaynaklar.some(x => /M4-46/.test(x.url)));
  }
  assert.doesNotMatch(digerSatirlar('070952000000', '2026-12-31', { ugd }).find(x => x.id === 'denetim').liste?.join(' ') ?? '', /2027\/21/);
});

test('2027/21 sıra 48 · karışımın tamamı listedeyse her ürün kendi standardında kalır', () => {
  for (const k of ['070200100000', '080810800011']) {
    assert.match(kart(k).kosul, /TS\/(?!13286)/); assert.doesNotMatch(kart(k).kosul, /13286/);
    assert.match(kart(k).detay.join(' '), /tamamı bu listedeyse her ürün kendi standardına göre/);
    assert.deepEqual(ihr(k).map(r => [r.no, Boolean(r.sartli)]), [['T2', false], ['T3', true]]);
  }
});

test('2027/21 sıra 48 · sıradan tek ürün: listedeki kesin, kuru ve dondurulmuş ürün uyarısız', () => {
  assert.equal(ihracatOzeti(ihr('080810800011')), 'denetim'); assert.match(ihr('080810800011')[1].not, /Tek ürünlük ambalaj.*girmez/);
  assert.doesNotMatch(ihr('080810800011')[0].not, /karışık|13286/); // sertifika ile karışık ambalaj koşulu ayrı satırda
  for (const k of donemKodlari(donemBul('2027-01-01'))) if (/^(071[0-3]|081[1-4]|0806[2]|(?!0[78]))/.test(k)) assert.ok(!ihr(k).some(r => r.no === 'T3'), k);
});

test('2027/21 · lampant yasağı şarta bağlı, yalnız 1509’da', () => {
  for (const k of ['150920000011', '150940000000', '150990000049']) {
    assert.match(kart(k).detay[0], /şarta bağlı yasak.*lampant.*diğer zeytinyağlarını yasaklamaz/);
    assert.equal(ihracatOzeti(ihr(k)), 'şartlı yasak, denetim', k);
  }
  for (const k of ['150790900000', '151090000011']) { assert.doesNotMatch(kart(k).detay.join(' '), /lampant/); assert.equal(ihracatOzeti(ihr(k)), 'denetim'); }
});

test('2027/21 · aktarılmayan hükümler, m.8, 15, 17, 21 ve 25/2 kartta yazar', () => {
  const m = kart('040721000000').detay.join('\n');
  for (const r of [/tadilleri.*Farklı Uygulanacak.*yer almaz/, /m\.8 ·.*izin verebilir/, /m\.10, 15\/1.*en geç 24 saat/, /m\.17.*ek süre verebilir.*iptal edilir.*24 saat/, /m\.18, 21.*Bölge Müdürlüğüne/, /m\.25\/1–2.*hariçte işleme, bedelsiz.*düzenlenmez/]) assert.match(m, r);
});
