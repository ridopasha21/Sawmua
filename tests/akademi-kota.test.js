import test from 'node:test';
import assert from 'node:assert/strict';
import { denemeBolumleri, denemeKur, yayinda } from '../modules/akademi.js';
import { icerikOku, oku } from '../scripts/akademi-denetle.mjs';

test('2025 görevde yükselme: iki gümrük kadrosu için her deneme boyunda %40/%60', () => {
  const veri = icerikOku(), ilan = veri.kadrolar.ilanlar.find(i => i.id === '2025'), dersler = l => [...new Set(l.map(x => x.ders).filter(Boolean))];
  const ortakDersler = dersler(ilan.ortakKonular), bolum = { ortakDersler, ortakYuzde: ilan.ortak };
  for (const ad of ['Gümrük Müdürü', 'Gümrük Müdür Yardımcısı']) {
    const ozel = dersler(ilan.kadrolar.find(k => k.ad === ad).konular).filter(x => !ortakDersler.includes(x));
    const pay = Object.fromEntries([...ortakDersler.map(x => [x, ilan.ortak / ortakDersler.length]), ...ozel.map(x => [x, ilan.ozel / ozel.length])]);
    const havuz = yayinda(veri.sorular, oku('akademi/askida.json')).filter(s => pay[s.ders]), dizin = new Map(havuz.map(s => [s.id, s.ders]));
    for (const tohum of [1, 42, 2026]) for (const [adet, ortak] of [[20, 8], [40, 16], [80, 32]]) {
      const a = denemeKur(havuz, { adet, dakika: 120, simdi: 0, tohum, pay, bolum });
      assert.equal(new Set(a.sorular).size, adet);
      assert.deepEqual(a.dagilim, [ortak, adet - ortak]);
      assert.equal(a.sorular.filter(id => ortakDersler.includes(dizin.get(id))).length, ortak);
      assert.equal(a.sorular.filter(id => ozel.includes(dizin.get(id))).length, adet - ortak);
    }
  }
});

test('Yetersiz bölüm karşı taraftan tamamlanmaz ve tekrar soru seçilmez', () => {
  const havuz = [{ id: 'o', ders: 'ortak', konu: '1' }, ...Array.from({ length: 30 }, (_, i) => ({ id: 'z' + i, ders: 'ozel', konu: '1' }))];
  havuz.push(havuz[0]);
  const bolum = { ortakDersler: ['ortak'], ortakYuzde: 40 };
  assert.deepEqual(denemeBolumleri(havuz, 20, bolum).map(x => [x.hedef, x.adet]), [[8, 1], [12, 12]]);
  const a = denemeKur(havuz, { adet: 20, dakika: 20, simdi: 0, tohum: 1, bolum });
  assert.equal(new Set(a.sorular).size, 13);
  assert.deepEqual(a.dagilim, [1, 12]);
});
