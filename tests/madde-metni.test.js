import test from 'node:test';
import assert from 'node:assert/strict';
import { metinAnahtari, maddeMetni, fikralar } from '../modules/madde-metni.js';
import { DUZENLEMELER as TASIT } from '../data/tasit/mevzuat.js';
import { DUZENLEMELER as YOLCU } from '../data/yolcu/mevzuat.js';

test('atıf anahtarı ve fıkra', () => {
  assert.deepEqual(metinAnahtari('kanun:m.235/3'), { anahtar: 'GK:235', fikra: 3 });
  assert.deepEqual(metinAnahtari('karar:m.3/1-v'), { anahtar: 'KARAR:3', fikra: 1 });
  assert.deepEqual(metinAnahtari('genelge:m.4'), { anahtar: 'GENELGE:4', fikra: null });
  assert.equal(metinAnahtari('sss:Genel'), null);
  assert.equal(metinAnahtari('ek9:A'), null);
});

test('Taşıt ve Yolcu’daki her madde atfının resmî metni var', async () => {
  const eksik = [];
  for (const d of [...TASIT, ...YOLCU]) for (const m of d.maddeler) {
    const ref = d.id + ':' + m.no; if (!metinAnahtari(ref)) continue;
    const r = await maddeMetni(ref);
    if (!r || r.metin.length < 40) eksik.push(ref);
    else if (!new RegExp('^(MADDE|Madde)\\s+' + metinAnahtari(ref).anahtar.split(':')[1] + '\\b|^' + metinAnahtari(ref).anahtar.split(':')[1] + '- ').test(r.metin)) eksik.push(ref + ' (başlık)');
  }
  assert.deepEqual(eksik, []);
});

test('fıkra bölme ve vurgulanacak fıkra', async () => {
  const r = await maddeMetni('kanun:m.235/3');
  const f = r.fikralar.find(p => p.no === 3);
  assert.match(f.metin, /^3\. /); assert.match(f.metin, /iki kat/);
  const t = await maddeMetni('teblig:m.6/1');
  assert.match(t.fikralar.find(p => p.no === 1).metin, /730/);
  assert.deepEqual(fikralar('Tek paragraf metin.').map(p => p.no), [null]);
  const g = await maddeMetni('genelge:m.3');
  assert.match(g.metin, /İthalat Rejim Kararı/);
});
