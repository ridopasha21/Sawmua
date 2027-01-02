import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ULKELER } from '../modules/mense.js';
import { ULKE_KODLARI } from '../data/mense/ulke-kodlari.js';
import { menseAra, menseEtiketi } from '../kart/mense-secim.js';

test('Araştırma menşe seçeneklerinde benzersiz, başında sıfır korunmuş Bakanlık kodu var', () => {
  // Paraguay'ın kodu Bakanlık listesinden henüz okunamadı; kod yazılmaz, adıyla seçilir.
  const kodsuz = ['Paraguay'];
  assert.deepEqual([...ULKE_KODLARI.map(r => r[0]), ...kodsuz].sort(), ULKELER.map(u => u.ad).sort());
  assert.equal(new Set(ULKE_KODLARI.map(r => r[1])).size, ULKELER.length - kodsuz.length);
  assert.equal(menseEtiketi('Paraguay'), 'Paraguay');
  assert.ok(ULKE_KODLARI.every(r => /^\d{3}$/.test(r[1])));
  assert.equal(menseEtiketi('Almanya'), '004 · Almanya');
  assert.equal(menseEtiketi(''), 'Diğer Ülkeler');
});

test('Araştırma menşe araması kodu, ülke adını ve resmî karşılığını bulur', () => {
  for (const [q, ad] of [['4','Almanya'], ['004','Almanya'], ['almanya','Almanya'], ['cin','Çin'], ['720','Çin'],
    ['Amerika Birlesik Devletleri','ABD'], ['400','ABD'], ['cek cumhuriyeti','Çekya'], ['diger ulkeler','']]) {
    assert.equal(menseAra(q)[0]?.ad, ad, q);
  }
  assert.deepEqual(menseAra('000000'), []);
  assert.deepEqual(menseAra('ülke-yok'), []);
});
