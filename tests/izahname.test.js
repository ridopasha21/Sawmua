import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { IZAHNAME, izahnameBul, izahnameSayfaUrl, parcala, sayfaAraligi } from '../modules/izahname.js';

const oku = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const veri = no => JSON.parse(oku('data/tarife/izahname/' + no + '.json'));

test('izahname: listelenen fasıllar dosyalarla aynı, cetveldeki her pozisyonun açıklaması var', () => {
  assert.deepEqual(readdirSync(new URL('../data/tarife/izahname/', import.meta.url)).map(f => f.replace('.json', '')).sort(), IZAHNAME.fasillar);
  for (const no of IZAHNAME.fasillar) {
    const pozlar = JSON.parse(oku('data/tarife/agac/' + no + '.json')).satirlar.map(s => s[0].slice(0, 4)).filter(Boolean);
    assert.deepEqual(Object.keys(veri(no).pozisyonlar).sort(), [...new Set(pozlar)].sort());
  }
});

test('izahname: site verisi denetlenen kaynak metinle birebir aynı', () => {
  for (const no of IZAHNAME.fasillar) {
    const kaynak = oku('kaynak/izahname/' + no + '.txt').split('\n').filter(s => s && !/^(@|# )/.test(s)).map(s => s.replace(/^(## |>+)/, ''));
    const v = veri(no);
    assert.deepEqual([...v.genel, ...Object.values(v.pozisyonlar).flat()].map(s => s[2]), kaynak);
  }
});

test('izahname: koda göre bölüm, sayfa ve koyu yazı', () => {
  const b = izahnameBul(veri('64'), '6403.99.93.00.00');
  assert.deepEqual(b.map(x => x.baslik), ['64.03 pozisyonunun açıklaması', 'Fasıl 64 genel açıklamaları']);
  assert.match(b[0].satirlar[0][2], /deriden yapılmış ve dış tabanı/);
  assert.deepEqual(sayfaAraligi(b[1].satirlar), { ilk: 1413, metin: 's. 1413–1415' });
  assert.match(izahnameSayfaUrl(1419), /#page=1417$/);
  assert.deepEqual(parcala('asbest **hariç** olmak'), [{ yazi: 'asbest ', koyu: false }, { yazi: 'hariç', koyu: true }, { yazi: ' olmak', koyu: false }]);
  assert.deepEqual(izahnameBul(veri('64'), '330300100000'), []);
});
