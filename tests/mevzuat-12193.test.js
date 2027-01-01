// 12193 sayılı Karar (RG 31.12.2026/33477) ve 2027'ye geçişte yürürlük durumları.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guncelMi, metinBul, tarihSonucu } from '../modules/mevzuat-gecmis.js';
import { BELGELER, DEGISIKLIKLER } from '../data/mevzuat.js';
import { METIN } from '../data/mevzuat-metin.js';

const oku = y => JSON.parse(readFileSync(new URL('../data/' + y, import.meta.url), 'utf8'));
const KARAR = '20.5.200915481', metin = oku(`mevzuat/metin/${KARAR}.json`), G = oku(`mevzuat-gecmis/${KARAR}.json`);
const madde = n => metin.find(x => x.n === n).t;

test('12193: 2009/15481 m.62, 107 ve 126 yeni metinle; değişiklik tablosunda da var', () => {
  assert.match(madde('62'), /\n\(7\) [^\n]*Bilimsel ve teknolojik araştırma[^\n]*brüt 30 kilogramı ve kıymeti\s30 Avro’yu geçmeyen[^\n]*tek ve maktu bir vergi tahsil edilir\.\n\(8\) [^\n]*Bakanlık yetkilidir\.$/);
  assert.match(madde('107'), /\n\(10\) [^\n]*bu eşya için 112 nci madde hükümleri uygulanmaz\./);
  const m = madde('126');
  assert.match(m, /3\) 62 nci maddenin birinci, ikinci ?, üçüncü ve yedinci fıkraları/); assert.match(m, /7\) 100 üncü maddenin birinci fıkrasının \(i\) ve \(ö\) bentleri/);
  assert.ok(m.indexOf('\n8) ') < m.indexOf('\n9) ') && m.indexOf('\n11) ') < m.indexOf('\nb) Normal usulde'));
  assert.ok(metin.some(x => /12193 \| 62, 107, 126 \| 1\/1\/2027/.test(x.t ?? '')));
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

test('12193 künyesi ve değişiklik kaydı', () => {
  const b = BELGELER.find(x => x.id === '12193'), d = DEGISIKLIKLER.find(x => x.belge === '12193');
  assert.deepEqual(b.rg, { tarih: '2026-12-31', sayi: '33477', mukerrer: false });
  assert.equal(b.yururluk, '2027-01-01'); assert.equal(d.yururluk, b.yururluk); assert.equal(d.durum, 'elle-kontrol');
});

test('yıl geçişi: günü gelen belge “henüz yürürlükte değil” kalmaz, 2026 tebliğleri kesin yürürlükte gösterilmez', () => {
  const d = oku('mevzuat/dizin.json'), kod = b => d.yururluk[b.v].kod, bul = i => d.belgeler.find(b => b.i === i);
  for (const b of d.belgeler) if (kod(b) === 'ileri') assert.ok(b.vt > '2027-01-02', b.a);
  assert.notEqual(kod(bul('9.5.47413')), 'ileri');
});

test('kaldıran hükmü okunan 2026 tebliği “kaldırılmış”, bulunamayan “doğrulanmadı” görünür', () => {
  const d = oku('mevzuat/dizin.json'), K = oku('mevzuat-kaldiran.json'), kod = b => d.yururluk[b.v].kod, bul = i => d.belgeler.find(b => b.i === i);
  for (const [i, x] of Object.entries(K)) {
    const b = bul(i); assert.ok(b, i); assert.equal(kod(b), x.d ?? 'kalkti', b.a); assert.equal(b.kl, 1);
    if (x.d !== 'belirsiz') assert.match(x.u, /^https:\/\/www\.(resmigazete|mevzuat)\.gov\.tr\//);
    if (!x.d) { assert.match(x.m, /^\d+$/); assert.equal(x.t, '2027-01-01'); assert.match(x.a, /2027\/\d+\)$/); }
    // Geçiş hükmü başka tebliğe ait olmasın: andığı 2026 numarası bu belgenin numarasıdır.
    for (const [no] of x.g?.matchAll(/2026\/\d+/g) ?? []) assert.equal(no, b.n, b.a);
  }
  assert.equal(d.belgeler.filter(b => b.kl).length, Object.keys(K).length);
  // Yıllık İthalat ve ÜGD tebliğlerinin 2026 hâllerinden hiçbiri yürürlükte görünmez.
  for (const b of d.belgeler) if (/\((İthalat|Ürün Güvenliği ve Denetimi): ?2026\//.test(b.a)) assert.ok(!['mbs', 'mbs2'].includes(kod(b)), b.a);
  for (const b of d.belgeler) if (/Para Cezalarının Yeni Değerlerinin.*20(1[2-9]|2[0-6])\/13\)/i.test(b.a)) assert.equal(kod(b), 'donem', b.a);
  assert.match(K['9.5.42867'].g, /28\/2\/2027 tarihine kadar[^]*TAREKS/); assert.equal(K['9.5.42867'].m, '15');
  assert.match(K['9.5.42869'].g, /kırk beş gün/); assert.equal(K['9.5.42869'].m, '15');
});
