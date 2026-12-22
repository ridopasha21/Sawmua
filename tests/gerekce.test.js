import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ayrim, basamaklar, gerekceKur, notAdaylari, yorumKurallari } from '../modules/gerekce.js';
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
  assert.equal(bos.eksik.length, 3); assert.deepEqual(bos.bolumler.map(b => b.ad), ['Tarife pozisyonu']);
  const g = gerekceKur({ esya: 'Saç maşası', gtip: '851632000011', yol, deger: 'Isı ile kıvırır.', kurallar: [{ no: '1', metin: 'M' }], notlar: [{ kaynak: 'Fasıl 85 notu', metin: 'N' }],
    emsaller: [{ kurum: 'Türkiye BTB', no: 'TR1', tarih: '2026-01-02', kod: '8516.32.00.00.11', tanim: 'T' }], karsi: [{ gtip: '851631000019', ayrim: ayrim(yol, basamaklar(s85, '851631000019'), true), neden: 'Kurutmaz.' }], tarih: '2026-12-22' });
  assert.deepEqual(g.eksik, []); assert.match(g.metin, /Tarih: 22\.12\.2026/); assert.match(g.metin, /Kurutmaz\./); assert.match(g.metin, /Türkiye BTB TR1 \(02\.01\.2026\)/);
  assert.doesNotMatch(g.metin, /taslak|resmî değildir|undefined|null/i);
});
