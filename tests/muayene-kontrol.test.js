import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { kontrolGirdisi, muayeneKontrolListesi } from '../modules/muayene-kontrol.js';

const oku = async p => JSON.parse(await readFile(new URL('../data/' + (p === 'kosullu' ? 'arsiv/2026/' : 'gumruk/') + p + '.json', import.meta.url)));
const [izin, ugd, kosullu] = await Promise.all(['ithalat-izin', 'urun-guvenligi', 'kosullu'].map(oku));
const kaynaklar = { izin, ugd, kosullu };
const bul = (rows, id) => rows.find(r => r.id === id);

test('GTİP, tarih ve usul geçerli olmalı; 11507 kararının 10/11 Temmuz sınırı korunur', () => {
  assert.equal(kontrolGirdisi('8516.32.00.00.11', '2026-12-21').gtip, '851632000011');
  assert.ok(kontrolGirdisi('850110', '2026-12-21').hata);
  assert.ok(kontrolGirdisi('8516.32abc000011', '2026-12-21').hata);
  assert.ok(kontrolGirdisi('851632000011', '2026-02-30').hata);
  assert.ok(kontrolGirdisi('851632000011', '2026-12-21', 'ihracat').hata);
  assert.ok(kontrolGirdisi('851762009011', '2026-07-10').hata);
  assert.equal(kontrolGirdisi('851762009011', '2026-07-11').kapsandi, true);
  assert.equal(kontrolGirdisi('851762009000', '2026-07-10').kapsandi, true);
  assert.ok(kontrolGirdisi('851762009000', '2026-07-11').hata);
});

test('Ticari ithalat: SHGM izin kaydı koşullu, resmî kaynaklı; eski ve kapsam dışı tarihe taşınmaz', () => {
  const kod = '880623000000';
  const rows = t => muayeneKontrolListesi(kontrolGirdisi(kod, t), kaynaklar);
  assert.match(bul(rows('2026-12-21'), 'izin').ayrinti.join(' '), /Uygunluk Yazısı/);
  assert.equal(bul(rows('2026-12-21'), 'izin').durum, 'kosullu');
  assert.match(bul(rows('2026-12-21'), 'izin').kaynaklar[0].url, /mevzuat\.gov\.tr/);
  for (const t of ['2026-06-20', '2027-01-01']) {
    assert.equal(bul(rows(t), 'izin').durum, 'dogrulanmadi');
    assert.equal(bul(rows(t), 'ugd').durum, 'dogrulanmadi');
  }
});

test('veri eksikse veya eşleşme yoksa belge, KDV istisnası ya da muafiyet yok sonucu çıkmaz', () => {
  const g = kontrolGirdisi('851632000011', '2026-12-21');
  for (const veri of [{}, kaynaklar]) {
    const rows = muayeneKontrolListesi(g, veri);
    for (const id of ['izin', 'kdv']) assert.equal(bul(rows, id).durum, 'dogrulanmadi');
  }
});

test('yolcu ve ticari akış farklı; kapsam dışı belge akışı ile doğrulanmamış muafiyet ayrılır', () => {
  const rows = muayeneKontrolListesi(kontrolGirdisi('880623000000', '2026-12-21', 'yolcu'), kaynaklar);
  assert.ok(!bul(rows, 'izin'));
  assert.equal(bul(rows, 'yolcu-muafiyet').durum, 'dogrulanmadi');
  assert.equal(bul(rows, 'yolcu-ticari').durum, 'uygulanmaz');
});
