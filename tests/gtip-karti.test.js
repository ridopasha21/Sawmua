import test from 'node:test';
import assert from 'node:assert/strict';
import { komsular, vergiOzeti, oranImzasi, takipFarki, guncellik, noktali } from '../modules/gtip-karti.js';

const date = '2026-12-17';

test('komşu kodlar sıralı listeden gelir', () => {
  const kodlar = ['851631000019', '851632000011', '851632000012'];
  assert.deepEqual(komsular(kodlar, '8516.32.00.00.11'), { onceki: '851631000019', sonraki: '851632000012' });
  assert.deepEqual(komsular(kodlar, '851632000012'), { onceki: '851632000011', sonraki: null });
  assert.deepEqual(komsular(kodlar, '999999999999'), { onceki: null, sonraki: null });
  assert.equal(noktali('851632000011'), '8516.32.00.00.11');
});

test('vergi özeti: kesin oran, uygulanmaz, seçim ve kayıt yok ayrımı', () => {
  const air = vergiOzeti('851632000011', date);
  assert.deepEqual(['GV', 'İGV', 'ÖTV', 'KDV'].map(t => air[t].durum), ['oran', 'oran', 'oran', 'oran']);
  assert.equal(air.ÖTV.metin, '%6,7');
  assert.match(air.KDV.dayanak, /2007\/13033/);
  const tansiyon = vergiOzeti('901819100000', date);
  assert.equal(tansiyon.ÖTV.durum, 'uygulanmaz');
  assert.equal(tansiyon.KDV.durum, 'secim');
  assert.deepEqual(tansiyon.KDV.secenekler.map(s => s.percent), ['10', '20']);
  const tel = vergiOzeti('851713000019', date);
  assert.equal(tel.ÖTV.durum, 'ozel');
  const sonra = vergiOzeti('851632000011', '2027-01-01');
  assert.equal(sonra.GV.durum, 'yok');
  assert.match(sonra.GV.aciklama, /Sıfır sayılmaz/);
  assert.equal(vergiOzeti('8516', date), null);
});

test('takip: oran imzası ve değişiklik listesi', () => {
  const once = oranImzasi(vergiOzeti('851632000011', date));
  assert.deepEqual(once, { GV: '%2,7', İGV: '%30', ÖTV: '%6,7', KDV: '%20' });
  assert.deepEqual(takipFarki(once, once), []);
  assert.deepEqual(takipFarki(once, { ...once, ÖTV: '%20' }), [{ tur: 'ÖTV', eski: '%6,7', yeni: '%20' }]);
});

test('güncellik satırları resmî kaynak tarihlerini taşır', () => {
  const g = guncellik({ karar: '10781 sayılı Karar', rg: '30.12.2025 / 33123', yururluk: '2026-01-01', url: 'https://ticaret.gov.tr/x' });
  assert.deepEqual(g.map(x => x.ad), ['Tarife cetveli', 'GV', 'İGV', 'KDV', 'ÖTV', 'Kontrol']);
  assert.match(g.find(x => x.ad === 'ÖTV').metin, /IV: 24\.10\.2025/);
  assert.match(g.find(x => x.ad === 'GV').metin, /27\.08\.2026/);
});

test('III/B: üç sigara kodunda nispi oran tek başına gösterilmez', () => {
  for (const gtip of ['240220100000', '240220900012', '240220900018']) {
    const o = vergiOzeti(gtip, '2026-12-28').ÖTV;
    assert.equal(o.durum, 'ozel');
    assert.deepEqual(o.metinler, ['%42 nispi · asgari maktu 2,2953 TL/adet · maktu 23,7404 TL/20 adet']);
    assert.match(o.dayanak, /11489/);
    assert.match(oranImzasi({ ÖTV: o }).ÖTV, /23,7404/);
    for (const tarih of ['2026-07-02', '2027-01-01']) assert.equal(vergiOzeti(gtip, tarih).ÖTV.tutunOtv, undefined);
    assert.equal(vergiOzeti(gtip, '2026-07-03').ÖTV.tutunOtv, true);
  }
});

test('III/B: puro, nargile, tütün, makaron ve tür seçimi ayrı gösterilir', () => {
  for (const [gtip, metin] of [
    ['240210000011', '%45 nispi · asgari maktu 2,1643 TL/gram · maktu 3,1238 TL/50 gram'],
    ['240311000000', '%0 nispi · asgari maktu 0,8135 TL/gram · maktu 3,0257 TL/50 gram'],
    ['240319100019', '%55 nispi · asgari maktu 0,3078 TL/gram · maktu 3,0257 TL/50 gram'],
    ['481310008000', '%0 nispi · asgari maktu 0,3321 TL/adet'],
  ]) assert.deepEqual(vergiOzeti(gtip, date).ÖTV.metinler, [metin]);
  const secim = vergiOzeti('240290000000', date).ÖTV;
  assert.equal(secim.metinler.length, 2);
  assert.match(secim.kisa, /Eşya türüne göre/);
  assert.match(secim.metinler[0], /TL\/50 gram/);
  assert.match(secim.metinler[1], /TL\/20 adet/);
  for (const gtip of ['240391000000', '240399900000', '220300010000', '851632000011'])
    assert.equal(vergiOzeti(gtip, date).ÖTV.tutunOtv, undefined);
});
