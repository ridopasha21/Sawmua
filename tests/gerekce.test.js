import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { acikKurallar, akisEksik, altAyrimlar, ayrim, basamaklar, gerekceKur, notAdaylari, notKaynaklari, yorumKurallari } from '../modules/gerekce.js';
import { kelimeler } from '../modules/avci.js';

const oku = yol => JSON.parse(readFileSync(new URL('../data/tarife/' + yol, import.meta.url)));
const s85 = oku('agac/85.json').satirlar;

test('yorum kuralları resmî metinden, bentleriyle ayrılır', () => {
  const k = yorumKurallari(oku('genel.json').genelKurallar);
  assert.deepEqual(k.map(x => x.no), ['1', '2 (a)', '2 (b)', '3 (a)', '3 (b)', '3 (c)', '4', '5 (a)', '5 (b)', '6']);
  assert.match(k[3].metin, /^Eşyayı en özel şekilde/); assert.match(k[4].metin, /esas nitelik|ayırdedici|bileşik/);
});
test('iki kodun ayrıldığı yer bulunur', () => {
  const a = basamaklar(s85, '8516.32.00.00.11'), b = basamaklar(s85, '851631000019'), x = ayrim(a, b, true);
  assert.equal(x.secilen[0].kod, '851632'); assert.equal(x.diger[0].kod, '851631'); assert.ok(x.ortak);
  const c = ayrim(a, basamaklar(oku('agac/96.json').satirlar, '961511000000'), false);
  assert.equal(c.ortak, null); assert.equal(c.diger[0].kod.slice(0, 4), '9615');
  assert.deepEqual(basamaklar(s85, '000000000000'), []);
});
test('not adayları eşya ve pozisyona göre seçilir', () => {
  const l = notAdaylari([{ kaynak: 'Fasıl 85 notu', satirlar: oku('fasil/85.json').notlar }], kelimeler('saç kurutma cihazı elektrikli'), ['8516']);
  assert.ok(l.length); assert.ok(l.some(x => /85\.16/.test(x.metin)));
  assert.deepEqual(notAdaylari([{ kaynak: 'x', satirlar: undefined }], ['a'], []), []);
});
test('eksikler ekranda söylenir, sayfaya uydurma cümle yazılmaz', () => {
  const yol = basamaklar(s85, '851632000011'), bos = gerekceKur({ esya: '', gtip: '851632000011', yol, tarih: '2026-12-22' });
  assert.equal(bos.eksik.length, 2); assert.deepEqual(bos.bolumler.map(b => b.ad), ['Tarife pozisyonu']);
  const g = gerekceKur({ esya: 'Saç maşası', gtip: '851632000011', yol, deger: 'Isı ile kıvırır.', kurallar: [{ no: '1', metin: 'M' }], notlar: [{ kaynak: 'Fasıl 85 notu', metin: 'N' }],
    emsaller: [{ kurum: 'Türkiye BTB', no: 'TR1', tarih: '2026-01-02', kod: '8516.32.00.00.11', tanim: 'T' }], karsi: [{ gtip: '851631000019', ayrim: ayrim(yol, basamaklar(s85, '851631000019'), true), neden: 'Kurutmaz.' }], tarih: '2026-12-22' });
  assert.deepEqual(g.eksik, []); assert.match(g.metin, /Tarih: 22\.12\.2026/); assert.match(g.metin, /Kurutmaz\./); assert.match(g.metin, /Türkiye BTB TR1 \(02\.01\.2026\)/);
  assert.doesNotMatch(g.metin, /taslak|resmî değildir|undefined|null/i);
});

test('GYK sırası: 2–4 yalnız Kural 1 sonucuna göre açılır, 1 ve 6 kendiliğinden sayılmaz', () => {
  assert.deepEqual(acikKurallar(''), ['5 (a)', '5 (b)']); assert.deepEqual(acikKurallar('tek'), ['5 (a)', '5 (b)']);
  assert.ok(acikKurallar('cok').includes('3 (a)')); assert.ok(!acikKurallar('eksik').includes('3 (a)')); assert.ok(acikKurallar('hic').includes('4') && !acikKurallar('cok').includes('4'));
  const bos = { sonuc: '', notlar: false, alt: false, izahname: '' }, tam = { sonuc: 'tek', notlar: true, alt: true, izahname: 'ornekyok' };
  assert.equal(akisEksik(bos, { gtip: '851632000011' }).length, 4);
  assert.deepEqual(akisEksik(tam, { gtip: '851632000011' }), []);
  assert.deepEqual(akisEksik({ ...tam, izahname: '', alt: false }, { gtip: '990500000000', izahnameVar: false, altVar: false }), []);
  const cok = { ...tam, sonuc: 'cok' };
  assert.equal(akisEksik(cok, { gtip: '851632000011', karsi: '851631000019' }).length, 2);
  assert.match(akisEksik(cok, { gtip: '851632000011', karsi: '961511000000', secili: ['3 (c)'] }).join(), /96\.15 daha sonra/);
  assert.deepEqual(akisEksik(cok, { gtip: '961511000000', karsi: '851632000011', secili: ['3 (c)'] }), []);
});
test('Kural 6 yalnız aynı düzeydeki seçenekleri karşılaştırır', () => {
  const a = altAyrimlar(s85, '850110910000');
  assert.deepEqual(a.map(x => x.kod), ['850110', '', '850110910000']);
  assert.ok(a[0].diger.every(x => x.kod.length <= 6 || x.kod.startsWith('8501')) && a[0].diger.some(x => x.kod === '850120'));
  assert.deepEqual(a[1].diger.map(x => x.kod), ['850110100000']);
  assert.deepEqual(a[2].diger.map(x => x.kod), ['850110930000', '850110990000']);
  assert.deepEqual(altAyrimlar(s85, '000000000000'), []);
});
test('notların tamamı bölüm, fasıl ve alt pozisyon notlarını taşır', () => {
  const l = notKaynaklari({ genel: oku('genel.json'), fas: oku('fasil/85.json') }, '851632000011');
  assert.deepEqual(l.map(x => x.kaynak), ['Bölüm XVI notu', 'Fasıl 85 notu']); assert.ok(l[1].satirlar.includes('Alt Pozisyon Notları'));
  assert.deepEqual(notKaynaklari({ genel: null, fas: null }, '85'), []);
});
