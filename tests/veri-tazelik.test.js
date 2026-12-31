import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tazelik, tazelikUyarisi, ESKI_GUN } from '../modules/veri-tazelik.js';

const j = p => JSON.parse(readFileSync(new URL('../data/' + (p === 'kosullu.json' ? 'arsiv/2026/' : 'gumruk/') + p, import.meta.url)));
const v = { kosullu: j('kosullu.json'), tpsa: j('tpsa.json'), ihtisas: j('ihtisas.json'), kontenjan: j('kontenjan.json'),
  ugd: j('urun-guvenligi.json'), kullanilmis: j('kullanilmis.json'), gozetim: j('gozetim.json'), izin: j('ithalat-izin.json'), btb: JSON.parse(readFileSync(new URL('../data/btb/index.json', import.meta.url))) };

test('her listenin kontrol günü var; eskiyen ve aralığı biten işaretlenir', () => {
  const s = tazelik(v, '2026-12-20');
  assert.ok(s.every(r => r.kontrol), s.filter(r => !r.kontrol).map(r => r.ad).join());
  const ileri = tazelik(v, '2027-03-01');
  assert.ok(ileri.some(r => r.durum === 'suresi-gecti'));
  assert.ok(ileri.filter(r => !r.bitis).every(r => r.yas > ESKI_GUN ? r.durum === 'eski' : true));
  assert.match(tazelikUyarisi(ileri), /kontrol edilmesi gereken/);
  assert.ok(tazelik(null, '2026-12-20').filter(r => r.ad.startsWith('Damping'))[0].durum === 'yuklenemedi');
});

test('kaynak izleri dosyası her izlenen sayfa için belge listesi tutar', () => {
  const iz = j('kaynak-izleri.json');
  for (const k of ['ihtisas', 'kontenjan', 'damping-sayfa', 'korunma-sayfa']) assert.ok(iz[k]?.belgeler?.length, k);
});
