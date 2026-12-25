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

test('serbest metindeki atıflar bağlanır; belgesi belli olmayan atıf bağlanmaz', async () => {
  const { atifBul } = await import('../modules/madde-metni.js');
  const refs = t => atifBul(t).filter(p => p.ref).map(p => p.ref);
  assert.deepEqual(refs('%6 (2011/2304 sayılı BKK m.4).'), ['KKDF:m.4']);
  assert.deepEqual(refs('2007/13033 sayılı Karar · m.1/1-a: genel oran'), ['KDVK:m.1/1-a']);
  assert.deepEqual(refs('4760 sayılı Kanun m.11–12'), ['OTV:m.11', 'OTV:m.12']);
  assert.deepEqual(refs('ÖTV Kanunu m.12/2-b: farklı gramaj'), ['OTV:m.12/2-b']);
  assert.deepEqual(refs('KDV Kanunu m.13/ı’ye göre'), ['KDV:m.13/ı']);
  assert.deepEqual(refs('4458 s. K. m.177/1-a’ya ve Karar m.5'), ['GK:m.177/1-a']);
  assert.equal(atifBul('a GK m.235/3 b').map(p => p.metin).join(''), 'a GK m.235/3 b');
  for (const r of ['KKDF:m.4', 'KDVK:m.1', 'OTV:m.12/2-b', 'KDV:m.21', 'TRT:m.4/a']) assert.ok(await maddeMetni(r), r);
  assert.equal((await maddeMetni('OTV:m.12/2-b')).fikra, 2);
});

test('fıkra ve bent atfında yalnız o bent, giriş sözüyle ayrılır; metin içindeki “(a) bendi” bent başı sayılmaz', async () => {
  const l = (await maddeMetni('kanun:m.177/1-l')).bent;
  assert.match(l.giris, /Bu Kanunun;$/); assert.match(l.metin, /^l\) .*üçüncü fıkrası/); assert.doesNotMatch(l.metin, / m\) Diğer/);
  assert.match((await maddeMetni('kanun:m.235/1-a')).bent.metin, /dört katı idari para cezası verilir\.$/);
  assert.match((await maddeMetni('K32:m.3/d')).bent.metin, /185\.000 TL/);
  assert.equal((await maddeMetni('kanun:m.235/3')).bent, null);
});
