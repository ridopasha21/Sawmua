import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tarihKarsilastir } from '../karsilastir-tarih/degisim.js';
import { ulkeBul } from '../modules/mense.js';

const veri = ad => JSON.parse(readFileSync(new URL('../data/gumruk/' + ad + '.json', import.meta.url)));
const once = '2026-12-11', sonra = '2026-12-12', cam = '7005.10.05.00.00';
test('yalnız iki tarihte de doğrulanan ve değişen vergi satırı gösterilir', () => {
  const v = (metin, durum = 'oran') => ({ durum, metin, kaynak: 'https://ticaret.gov.tr/' });
  const res = tarihKarsilastir(cam, once, sonra, { vergiBul: (_, tarih) => ({
    GV: tarih === once ? v('%0') : v('%5'), İGV: v('%20'),
    ÖTV: tarih === once ? v('bu tarih için otomatik kayıt yok', 'yok') : v('%11'),
    KDV: v('%20'),
  }) });
  assert.deepEqual(res.satirlar.map(r => [r.ad, r.once, r.sonra]), [['GV','%0','%5']]);
  assert.deepEqual(res.eksikVergi, ['ÖTV (ilk tarih)']);
});
test('dönemli korunma değişir; farklı menşede satır gösterilmez', () => {
  const tpsa = veri('tpsa'), g = ulke => tarihKarsilastir(cam, once, sonra, { tpsa, ulke: ulkeBul(ulke) });
  const iran = g('İran').satirlar.find(r => r.ad.startsWith('Korunma'));
  assert.equal(iran.once, '35 ABD Doları/Ton');
  assert.equal(iran.sonra, '34 ABD Doları/Ton');
  assert.ok(!g('ABD').satirlar.some(r => r.ad.startsWith('Korunma')));
});
test('belge satırı doğrulanmış tebliğ başlangıcını ve koşulunu verir', () => {
  const sonuc = tarihKarsilastir('843390001001', '2026-08-09', '2026-08-10', { gozetim: veri('gozetim') });
  const b = sonuc.satirlar.find(x => x.ad.includes('2026/44'));
  assert.equal(b.grup, 'Belge ve izin');
  assert.match(b.once, /Bu tebliğ henüz/);
  assert.match(b.sonra, /15 ABD.*gözetim belgesi gerekir/);
});
test('bilinmeyen dönem ve tarih sırası için kesin durum üretilmez', () => {
  assert.match(tarihKarsilastir(cam, sonra, once).hata, /önce olmalı/);
  assert.match(tarihKarsilastir(cam, once, '2026-02-29').hata, /geçerli tarih/);
  assert.match(tarihKarsilastir('700510', once, sonra).hata, /12 haneli/);
  const yeniYil = tarihKarsilastir(cam, once, '2027-01-01');
  assert.equal(yeniYil.satirlar.length, 0);
  assert.match(yeniYil.notlar[0], /geçerliliği doğrulanmadı/);
  const bolunen = tarihKarsilastir('285000200011', '2026-07-10', '2026-07-12');
  assert.equal(bolunen.satirlar.length, 0);
  assert.match(bolunen.notlar[0], /önceki GTİP/i);
});
