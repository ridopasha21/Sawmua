import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { onlemOzeti, onlemFarki, onlemBaslat, goruldu, koddanCikti, satirMetni, ONLEM_ADLARI, OZET_SURUMU } from '../modules/takip.js';
import { takipFarki } from '../modules/gtip-karti.js';

const oku = ad => JSON.parse(fs.readFileSync(new URL('../data/' + (ad === 'kosullu' ? 'arsiv/2026/' : 'gumruk/') + ad + '.json', import.meta.url)));
const veri = { gozetim: oku('gozetim'), tpsa: oku('tpsa'), ugd: oku('urun-guvenligi'), izin: oku('ithalat-izin'), ihtisas: oku('ihtisas'), kontenjan: oku('kontenjan'), kullanilmis: oku('kullanilmis'), kosullu: oku('kosullu') };
const gun = '2026-12-22', cam = '700529250000';
const kopya = v => structuredClone(v);

test('özet: önlemler kayıttan çıkar, aynı veri fark üretmez', () => {
  const o = onlemOzeti(cam, gun, veri);
  assert.deepEqual(Object.keys(o), Object.keys(ONLEM_ADLARI));
  assert.ok(o.gozetim.length && o.damping.length && o.korunma.length && o.ihtisas.length);
  assert.deepEqual(o.izin, []);
  assert.deepEqual(onlemFarki(o, onlemOzeti(cam, gun, kopya(veri))), []);
});

test('fark: yeni önlem, değişen oran, kalkan gözetim ve yalnız ayrıntısı değişen satır', () => {
  const once = onlemOzeti(cam, gun, veri), v = kopya(veri);
  v.gozetim.kurallar = v.gozetim.kurallar.filter(k => !cam.startsWith(k[0]));
  for (const r of v.tpsa.damping) if (r.kodlar.some(k => cam.startsWith(k))) r.oran = '%99';
  for (const u of v.ihtisas.uygulamalar) u.idareler = u.idareler.map((x, i) => i ? x : 'Deneme Gümrük Müdürlüğü');
  const fark = Object.fromEntries(onlemFarki(once, onlemOzeti(cam, gun, v)).map(f => [f.id, f]));
  assert.deepEqual(Object.keys(fark).sort(), ['damping', 'gozetim', 'ihtisas']);
  assert.equal(fark.gozetim.yeni.length, 0); assert.match(fark.gozetim.kalkan[0], /gözetim/);
  assert.match(fark.damping.yeni[0], /%99/); assert.doesNotMatch(fark.damping.kalkan[0], /%99/);
  assert.equal(fark.ihtisas.degisen.length, 1); assert.deepEqual(fark.ihtisas.yeni, []);
});

test('yüklenemeyen ya da dönemi dolan liste “kalktı” sayılmaz; sonra eski özetle karşılaştırılır', () => {
  const kod = '390110900013', once = onlemOzeti(kod, gun, veri);
  const yeniYil = onlemOzeti(kod, '2027-01-02', veri);
  assert.deepEqual(['denetim', 'izin', 'kullanilmis', 'askiya', 'nihai'].map(id => yeniYil[id]), [null, null, null, null, null]);
  assert.deepEqual(onlemFarki(once, yeniYil), []);
  assert.deepEqual(onlemFarki(once, onlemOzeti(kod, gun, {})), []);
  const kayit = goruldu({ son: { GV: '%6,5' }, onlem: once, onlemSurum: OZET_SURUMU }, { GV: 'yok', İGV: '%5', ÖTV: 'yok', KDV: '%20' }, yeniYil);
  assert.deepEqual(kayit.onlem.izin, once.izin);
  assert.deepEqual(kayit.son, { GV: '%6,5', İGV: '%5', ÖTV: 'yok', KDV: '%20' });
});

test('denetim: tebliğin yalnız yıllık numarası değişince haber çıkmaz', () => {
  const kod = '390110900013', v = kopya(veri);
  for (const t of v.ugd.tebligler) t.no = t.no.replace('2026/', '2027/');
  assert.deepEqual(onlemFarki(onlemOzeti(kod, gun, veri), onlemOzeti(kod, gun, v)), []);
});

test('eski takip kaydı sessizce başlar, yazılmış özet ezilmez', () => {
  const simdi = onlemOzeti(cam, gun, veri), eski = { eklendi: gun, son: { GV: '%0' } };
  const ilk = onlemBaslat(eski, simdi);
  assert.deepEqual(ilk.son, eski.son);
  assert.deepEqual(onlemFarki(ilk.onlem, simdi), []);
  assert.equal(onlemBaslat(ilk, { ...simdi, damping: [] }), ilk);
  const eksik = onlemBaslat(eski, { ...simdi, damping: null });
  assert.equal('damping' in eksik.onlem, false);
  assert.deepEqual(onlemBaslat(eksik, simdi).onlem.damping, simdi.damping);
});

test('vergi: yeni yılın kaydı yokken değişiklik yazılmaz', () => {
  assert.deepEqual(takipFarki({ GV: '%2,7' }, { GV: 'yok' }), []);
  assert.deepEqual(takipFarki({ GV: '%2,7' }, { GV: '%3' }), [{ tur: 'GV', eski: '%2,7', yeni: '%3' }]);
});

test('cetvelden çıkan kod: karşılık yalnız resmî tablodan', () => {
  assert.equal(koddanCikti(cam), null);
  assert.deepEqual(koddanCikti('285000200000').yeniler, ['285000200011', '285000200019']);
  assert.deepEqual(koddanCikti('999999999999').yeniler, []);
  assert.equal(satirMetni('a\tb'), 'a');
});
