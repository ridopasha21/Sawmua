// Resmî Gazete'de çıkan, birleştirilmiş metne elle işlenen değişiklikler (scripts/mevzuat_rg_degisiklik.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { guncelMi, metinBul, tarihSonucu } from '../modules/mevzuat-gecmis.js';
import { BELGELER, DEGISIKLIKLER } from '../data/mevzuat.js';
import { METIN } from '../data/mevzuat-metin.js';

const oku = y => JSON.parse(readFileSync(new URL('../data/' + y, import.meta.url), 'utf8'));
const KARAR = '20.5.200915481', metin = oku(`mevzuat/metin/${KARAR}.json`), G = oku(`mevzuat-gecmis/${KARAR}.json`);
const madde = n => metin.find(x => x.n === n).t;
const python = kod => JSON.parse(execFileSync('python3', ['-c', 'import json, sys; sys.path.insert(0, "scripts"); import mevzuat_rg_degisiklik as r\n' + kod], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8' }));

test('12193: 2009/15481 m.62, 107 ve 126 yeni metinle; değişiklik tablosunda da var', () => {
  assert.match(madde('62'), /\n\(7\) [^\n]*Bilimsel ve teknolojik araştırma[^\n]*brüt 30 kilogramı ve kıymeti 30 Avro’yu geçmeyen[^\n]*tek ve maktu bir vergi tahsil edilir\.\n\(8\) [^\n]*Bakanlık yetkilidir\.$/);
  assert.match(madde('107'), /\n\(10\) [^\n]*bu eşya için 112 nci madde hükümleri uygulanmaz\./);
  const m = madde('126');
  assert.match(m, /3\) 62 nci maddenin birinci, ikinci, üçüncü ve yedinci fıkraları/); assert.match(m, /7\) 100 üncü maddenin birinci fıkrasının \(i\) ve \(ö\) bentleri/);
  assert.ok(m.indexOf('\n8) ') < m.indexOf('\n9) ') && m.indexOf('\n11) ') < m.indexOf('\nb) Normal usulde'));
  assert.ok(metin.some(x => /12193 \| 62, 107, 126 \| 1\/1\/2027/.test(x.t ?? '')));
  const b = oku('mevzuat/dizin.json').belgeler.find(x => x.i === KARAR);
  assert.equal(b.ek.length, 1); assert.equal(b.ek[0].yururluk, '2027-01-01');
  assert.match(METIN['KARAR:62'], /\(7\)/); assert.match(METIN['KARAR:126'], / 11\) /);
});

test('12193: 31.12.2026 tarihli işleme eski, 1.1.2027 tarihli işleme yeni metin', () => {
  for (const n of ['62', '107', '126']) {
    const L = G.maddeler[n];
    assert.ok(guncelMi(L, madde(n)), n);
    assert.equal(tarihSonucu(L, '2026-12-31', { bugun: '2027-01-02', guncel: true }).kod, 'eski');
    assert.equal(tarihSonucu(L, '2027-01-01', { bugun: '2027-01-02', guncel: true }).kod, 'bugunku');
  }
  assert.doesNotMatch(metinBul(G.maddeler['62'], '2026-12-31').t, /\(7\)/);
  assert.match(metinBul(G.maddeler['126'], '2026-12-31').t, /birinci, ikinci ve üçüncü fıkraları/);
  assert.equal(G.kismi, true); assert.equal(metinBul(G.maddeler['62'], '2026-02-06'), null);
});

test('kayıt iki kez işlenmez; resmî metin değişikliği gösterince, günü gelmeyince ya da yeri bulunamayınca metne dokunulmaz', () => {
  const s = python(`
m = json.load(open('data/mevzuat/metin/${KARAR}.json')); k = r.kayitlar()[0]
k2 = {**k, 'yururluk': '2027-03-01'}; bos = [{'n': '62', 't': 'başka metin'}]
a = [{'n': '1', 't': 'eski ibare'}]; k3 = {**k, 'islem': [{'n': '1', 'eski': 'eski', 'yeni': 'yeni'}]}
print(json.dumps([r.uygula(m, k, '2027-01-02')[1], r.uygula(bos, k2, '2027-01-02')[1], r.uygula(bos, k, '2027-01-02'), r.uygula(a, k3, '2027-01-02'), a]))`);
  assert.deepEqual(s, ['resmi', 'bekliyor', [[{ n: '62', t: 'başka metin' }], 'yersiz'], [[{ n: '1', t: 'yeni ibare' }], 'islendi'], [{ n: '1', t: 'eski ibare' }]]);
});

test('12193 künyesi ve değişiklik kaydı', () => {
  const b = BELGELER.find(x => x.id === '12193'), d = DEGISIKLIKLER.find(x => x.belge === '12193');
  assert.deepEqual(b.rg, { tarih: '2026-12-31', sayi: '33477', mukerrer: false });
  assert.equal(b.yururluk, '2027-01-01'); assert.equal(d.yururluk, b.yururluk); assert.equal(d.durum, 'elle-kontrol');
});

test('yıl geçişi: günü gelen belge “henüz yürürlükte değil” kalmaz, 2026 tebliğleri kesin yürürlükte gösterilmez', () => {
  const d = oku('mevzuat/dizin.json'), kod = b => d.yururluk[b.v].kod, bul = i => d.belgeler.find(b => b.i === i);
  for (const b of d.belgeler) if (kod(b) === 'ileri') assert.ok(b.vt > '2027-01-02', b.a);
  assert.notEqual(kod(bul('9.5.47413')), 'ileri');
  assert.notEqual(kod(bul('9.5.42854')), 'mbs');   // Kullanılmış eşya (İthalat: 2026/9); yerine 2027/9 çıktı
});
