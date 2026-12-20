import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { satirOzeti, fasilSatirlari, suz, tablo, vergiKisa, ONLEMLER } from '../modules/sorf.js';

const j = p => JSON.parse(readFileSync(new URL('../data/' + p, import.meta.url)));
const v = { kosullu: j('gumruk/kosullu.json'), tpsa: j('gumruk/tpsa.json'), ihtisas: j('gumruk/ihtisas.json'), kontenjan: j('gumruk/kontenjan.json'),
  ugd: j('gumruk/urun-guvenligi.json'), kullanilmis: j('gumruk/kullanilmis.json'), gozetim: j('gumruk/gozetim.json') };
const T = '2026-12-20';

test('fasıl satırları: yalnız 12 haneli kodlar, üst tanımlarla', () => {
  const s = fasilSatirlari(j('tarife/agac/22.json'));
  assert.ok(s.every(r => r.gtip.length === 12));
  const viski = s.find(r => r.gtip === '220830820000');
  assert.ok(viski.yol.some(y => /Viskiler/.test(y)));
});

test('satır özeti Araştırma ile aynı kaynaklardan: vergiler ve önlemler', () => {
  const ates = satirOzeti('961380000011', T, v);     // ateşleyiciler: Çin damping (Bakanlık listesi)
  assert.equal(ates.onlem.damping.durum, 'var');
  const viski = satirOzeti('220830820000', T, v);
  assert.equal(viski.vergi.ÖTV.metin, 'III liste');
  assert.equal(viski.vergi.KDV.metin, '%20');
  for (const o of ONLEMLER) assert.ok(viski.onlem[o.id], o.id);
  const yuklenmedi = satirOzeti('220830820000', T, { ...v, tpsa: null, gozetim: null });
  assert.equal(yuklenmedi.onlem.damping.durum, 'yuklenemedi');
  assert.equal(yuklenmedi.onlem.gozetim.durum, 'yuklenemedi');
});

test('bilinmeyen oran sıfır sayılmaz', () => {
  assert.deepEqual(vergiKisa(undefined), { metin: 'kayıt yok', durum: 'yok' });
  assert.deepEqual(vergiKisa({ durum: 'yok', metin: 'bu tarih için otomatik kayıt yok' }), { metin: 'kayıt yok', durum: 'yok' });
});

test('süzme: kod öneki, tanım sözcüğü, önlem ve vergi', () => {
  const s = fasilSatirlari(j('tarife/agac/96.json'));
  for (const r of s) r.ozet = satirOzeti(r.gtip, T, v);
  assert.ok(suz(s, { metin: '9613' }).every(r => r.gtip.startsWith('9613')));
  assert.ok(suz(s, { metin: '9613.80' }).length >= 1);
  const ad = suz(s, { metin: 'GAZLI CEP cakmak' });              // büyük-küçük harf ve Türkçe harf farkı önemsiz
  assert.ok(ad.length >= 1 && ad.every(r => r.gtip.startsWith('9613')), ad.map(r => r.gtip).join());
  const damping = suz(s, { secili: ['damping'] });
  assert.ok(damping.some(r => r.gtip === '961380000011'));
  assert.ok(damping.every(r => ['var', 'olasi'].includes(r.ozet.onlem.damping.durum)));
  assert.ok(suz(s, { secili: ['damping'], olasiDahil: false }).every(r => r.ozet.onlem.damping.durum === 'var'));
  const t = tablo(damping.filter(r => r.gtip === '961380000011'));
  assert.equal(t[0].length, t[1].length);
  assert.equal(t[1][0], '9613.80.00.00.11');
});
