import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bosGirdi, kalemHesapla, menseKurali } from '../modules/hesap-motoru.js';
import { gunlukUlkeVerisi } from '../modules/gumruk-tablosu.js';
import { belgeKurali, belgeMetni, belgeSecenekleri } from '../modules/mense-belgesi.js';
import { ULKELER } from '../modules/mense.js';

const oku = n => JSON.parse(readFileSync(new URL('../data/gumruk/' + n + '.json', import.meta.url)));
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
  const g = girdi('190230100000', 'Çin', true), k = belgeKurali(veri, g.gtip, T, g);
  assert.match(k.not, /Doğrulanmadı/); assert.equal(kalemHesapla(g, { mense: veri, menseKural: k.mk }).tamam, false);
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
