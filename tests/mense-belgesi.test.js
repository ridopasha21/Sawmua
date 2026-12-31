import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bosGirdi, kalemHesapla, menseKurali } from '../modules/hesap-motoru.js';
import { gunlukUlkeVerisi } from '../modules/gumruk-tablosu.js';
import { belgeKurali, belgeMetni, belgeSecenekleri } from '../modules/mense-belgesi.js';
import { AKCT_EK1, akctDurumu } from '../data/mense/akct.js';
import { ULKELER } from '../modules/mense.js';

const oku = n => JSON.parse(readFileSync(new URL('../data/arsiv/2026/' + n + '.json', import.meta.url)));
const T = '2026-12-28', veri = { gv: gunlukUlkeVerisi(oku('ulkeler'), 'GV', T), igv: gunlukUlkeVerisi(oku('igv-ulkeler'), 'İGV', T) };
const girdi = (gtip, mense, atr, belge = '', belgeOnay = true) => ({ ...bosGirdi(T), ad: 'x', gtip, kiymet: '1000', mense, atr, belge, belgeOnay });
const oranlar = (...a) => { const g = girdi(...a), k = belgeKurali(veri, g.gtip, T, g), s = kalemHesapla(g, { mense: veri, menseKural: k.mk }), al = key => s.satirlar.find(r => r.key === key); return [al('gv').oranMetni, al('igv').oranMetni, k.not]; };

test('belge yoksa ya da teyit edilmediyse hiçbir ülkede indirim yok: Diğer Ülkeler oranı', () => {
  let n = 0, bakilan = 0;
  for (const d in veri.gv.satirlar) {
    if (n++ % 60) continue;
    const du = menseKurali(veri, d, T, 'ABD');
    if (!du?.gv) continue;
    for (const u of ULKELER) {
      const { mk } = belgeKurali(veri, d, T, girdi(d, u.ad, true, '', false));
      if (!mk.gv) continue;
      bakilan++;
      assert.deepEqual([Number(mk.gv.percent), Number(mk.igv?.percent ?? 0)], [Number(du.gv.percent), Number(du.igv?.percent ?? 0)], d + ' ' + u.ad);
    }
  }
  assert.ok(bakilan > 5000);
});
test('AB: sanayi ürününde A.TR, tarım ürününde menşe belgesi indirim sağlar', () => {
  assert.equal(oranlar('240220900018', 'Almanya', true)[0], '%0');
  assert.equal(oranlar('240220900018', 'Almanya', false, 'ab:eur1')[0], '%57,6');
  assert.equal(oranlar('240220900018', 'Almanya', false, 'sahadet')[0], '%57,6');
  const tarim = Object.keys(oku('ulkeler').satirlar).find(d => { const a = menseKurali(veri, d, T, 'Almanya'), b = menseKurali(veri, d, T, 'ABD'); return a?.liste === 'I sayılı Liste' && a.gv && b.gv && a.gv.percent !== b.gv.percent; });
  const uygulanan = (atr, belge) => belgeKurali(veri, tarim, T, girdi(tarim, 'Almanya', atr, belge)).mk.gv.percent;
  assert.equal(uygulanan(true, ''), menseKurali(veri, tarim, T, 'ABD').gv.percent);
  assert.equal(uygulanan(false, 'ab:eur1'), menseKurali(veri, tarim, T, 'Almanya').gv.percent);
});
test('AB menşeli olmayan eşya A.TR ile: GV AB’den, İGV Diğer Ülkeler’den (3351 m.2/2)', () => {
  assert.deepEqual(oranlar('640399930000', 'Çin', false).slice(0, 2), ['%8', '%40']);
  assert.deepEqual(oranlar('640399930000', 'Çin', true).slice(0, 2), ['%0', '%40']);
  assert.deepEqual(oranlar('640399930000', 'İsviçre', true).slice(0, 2), ['%0', '%40']);
  assert.deepEqual(oranlar('640399930000', 'İsviçre', true, 'efta:eur1').slice(0, 2), ['%0', '%0'], 'çapraz kümülasyonda menşe ispatlı');
  assert.deepEqual(oranlar('640399930000', 'Güney Kore', true, 'kore:beyan').slice(0, 2), ['%0', '%40'], 'çapraz kümülasyon dışında');
});
test('işlenmiş tarım ürünü A.TR ile: GV ve tarım payı AB sütunundan, İGV Diğer Ülkeler’den', () => {
  const hesap = (mense, atr, belge = '') => {
    const g = { ...girdi('190230100000', mense, atr, belge), tpKg: '100', tpKur: '50' }, s = kalemHesapla(g, { mense: veri, menseKural: belgeKurali(veri, g.gtip, T, g).mk }), al = key => s.satirlar.find(r => r.key === key);
    return [al('gv').oranMetni, al('igv').oranMetni, al('emy').tutar];
  };
  assert.deepEqual(hesap('Çin', true), ['%0', '%10', 53350n]);
  assert.deepEqual(hesap('Çin', false), ['%6,4', '%10', 201350n]);
  assert.deepEqual(hesap('Almanya', true), ['%0', '%0', 53350n]);
  assert.deepEqual(hesap('İsviçre', true, 'efta:eur1'), ['%0', '%0', 53350n]);
});
test('AKÇT ürününde A.TR oran açmaz; kod kesin değilse “Doğrulanmadı”', () => {
  assert.equal(Object.values(AKCT_EK1).flatMap(x => x.split(' ')).length, 280);
  assert.ok(Object.entries(AKCT_EK1).every(([p, s]) => /^\d{4}$/.test(p) && s.split(' ').every(x => /^\d{4}$/.test(x))));
  const K = '720810001000', S = '720890201011', FE = '720230000000';
  assert.equal(akctDurumu(K), 'kesin'); assert.equal(akctDurumu(S), 'belirsiz'); assert.equal(akctDurumu(FE), '');
  assert.equal(oranlar(K, 'Almanya', true)[0], '%15');
  assert.equal(oranlar(K, 'Almanya', false, 'ab:eur1')[0], '%0');
  assert.equal(oranlar(K, 'Almanya', true, 'ab:beyan')[0], '%0');
  assert.equal(oranlar(K, 'Çin', true)[0], '%15');
  assert.equal(oranlar(K, 'İsviçre', true, 'efta:eur1')[0], '%0', 'kendi anlaşmasının oranı');
  assert.equal(oranlar(FE, 'Almanya', true)[0], '%0');
  for (const [atr, belge] of [[true, ''], [false, 'ab:eur1']]) {
    const g = girdi(S, 'Almanya', atr, belge), k = belgeKurali(veri, S, T, g);
    assert.match(k.not, /Doğrulanmadı/); assert.equal(kalemHesapla(g, { mense: veri, menseKural: k.mk }).tamam, false);
  }
  // GV her iki sütunda da %0 olduğu için yazılır; değişen yalnız İGV’dir.
  assert.equal(menseKurali(veri, S, T, 'Almanya').gv.percent, '0'); assert.equal(menseKurali(veri, S, T, 'ABD').gv.percent, '0');
  assert.match(oranlar(S, 'Almanya', true)[2], /İGV oranını elle yaz\. GV iki durumda da %0\./);
  assert.equal(oranlar(S, 'Almanya', true, 'ab:eur1')[1], '%0', 'iki belge birlikteyse sonuç aynı');
  // Koddan anlaşılmayan ve oranı değişen her kodda tek A.TR hesap vermez.
  let n = 0;
  for (const d in veri.gv.satirlar) {
    if (akctDurumu(d) !== 'belirsiz' || menseKurali(veri, d, T, 'ABD')?.gv?.percent === menseKurali(veri, d, T, 'Almanya')?.gv?.percent) continue;
    n++;
    for (const u of ['Almanya', 'Çin']) assert.equal(belgeKurali(veri, d, T, girdi(d, u, true)).mk.gv, null, d + ' ' + u);
  }
  assert.ok(n > 200);
});
test('belge yalnız kendi rejimini açar; indirimi başlamamış anlaşma oran vermez', () => {
  assert.deepEqual(oranlar('640399930000', 'Pakistan', false, 'gts:gtsbeyan').slice(0, 2), ['%4,5', '%40']);
  assert.deepEqual(oranlar('640399930000', 'Pakistan', false, 'pakistan:turpak').slice(0, 2), ['%8', '%19,09']);
  const u = oranlar('640399930000', 'Ukrayna', false, 'ukrayna:eur1'); assert.equal(u[0], '%8'); assert.match(u[2], /01\.01\.2027/);
});
test('seçenekler ülkeye göre; özet teyidi gösterir', () => {
  assert.deepEqual(belgeSecenekleri('Almanya').map(x => x.deger), ['ab:eur1', 'ab:beyan']);
  assert.deepEqual(belgeSecenekleri('Çin'), []);
  for (const u of ULKELER) assert.ok(belgeSecenekleri(u.ad).every(x => x.ad), u.ad);
  assert.equal(belgeMetni(girdi('1', 'Almanya', true, '', false)), 'A.TR · teyit edilmedi');
});
