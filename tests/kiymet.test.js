import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kiymetHesapla, navlunBol, yontemSec, indirge, amortisman, noksanCeza, ihracatAraligi, emsalFarki, tamamlayiciGun, atifParcala, TESLIM } from '../modules/kiymet.js';
import { MADDELER, GENELGELER } from '../data/kiymet/mevzuat.js';
import { BOLUMLER, DERSLER } from '../data/kiymet/dersler.js';
import { KATEGORILER, SORULAR } from '../data/kiymet/sss.js';
import { OLAYLAR, TEST } from '../data/kiymet/olaylar.js';
import { maddeMetni } from '../modules/madde-metni.js';

const sayi = x => Number(x);
test('FOB faturaya navlun ve sigorta eklenir, eksik gider sıfır sayılmaz', () => {
  const r = kiymetHesapla({ teslim: 'FOB', fiyat: '20.000', navlun: '1.800', sigorta: '200' });
  assert.equal(r.tamam, true); assert.equal(sayi(r.kiymet), 22000);
  const e = kiymetHesapla({ teslim: 'FOB', fiyat: '20.000' });
  assert.equal(e.tamam, false); assert.ok(e.eksik.length >= 2);
});
test('EXW, kur ve belgesiz %10 ve %3 hesabı', () => {
  assert.equal(sayi(kiymetHesapla({ teslim: 'EXW', fiyat: '10000', on: '400', navlun: '900', sigorta: '60' }).kiymet), 11360);
  assert.equal(sayi(kiymetHesapla({ teslim: 'FOB', fiyat: '20000', emsalsiz: '1' }).kiymet), 22600);
  const t = kiymetHesapla({ teslim: 'FOB', fiyat: '100', kur: '40', navlun: '10', sigorta: '1' });
  assert.equal(t.para, 'TL'); assert.equal(sayi(t.kiymet), 4440);
});
test('her teslim şekli hesaplanabilir', () => {
  for (const t of TESLIM) { const r = kiymetHesapla({ teslim: t.id, fiyat: '1000', on: '10', navlun: '50', sigorta: '5' }); assert.equal(r.tamam, true, t.id); assert.ok(sayi(r.kiymet) >= 1000, t.id); }
});
test('küçük hesaplar', () => {
  assert.equal(sayi(navlunBol({ navlun: '1000', disKm: '1500', icKm: '500' }).dis), 750);
  assert.equal(sayi(indirge({ fiyat: '100', kar: '20', icGider: '5', vergi: '15' }).kiymet), 60);
  assert.equal(indirge({ fiyat: '100' }).tamam, false);
  assert.equal(sayi(amortisman({ kiymet: '40000', model: '2022', fatura: '2022', tescil: '2025' }).kalan), 24000);
  assert.equal(sayi(noksanCeza({ fark: '4000', tur: 'kiymet' }).ceza), 12000);
  assert.equal(sayi(noksanCeza({ fark: '4000', tur: 'kiymet', kendi: true }).ceza), 1200);
  assert.equal(ihracatAraligi({ beyan: '120', ortalama: '100' }).icinde, true);
  assert.equal(ihracatAraligi({ beyan: '121', ortalama: '100' }).icinde, false);
  assert.equal(emsalFarki({ beyan: '100', emsal: '109' }).esik, false);
  assert.equal(emsalFarki({ beyan: '100', emsal: '118' }).esik, true);
  assert.equal(tamamlayiciGun('2026-12-09'), '2027-01-26');
});
test('yöntem seçimi sırayla ilerler ve her cevapta sonuca varır', () => {
  const son = new Set();
  (function yuru(c, derin) { assert.ok(derin < 20); const r = yontemSec(c); if (r.tamam) { son.add(r.no); assert.ok(r.dayanak.length); return; }
    const q = r.sorulan.at(-1); for (const v of ['1', '0']) yuru({ ...c, [q]: v }, derin + 1); })({}, 0);
  assert.deepEqual([...son].sort(), [1, 2, 3, 4, 5, 6]);
});
test('metinlerdeki her madde ve genelge atfı gerçek metne gider', async () => {
  const yazilar = [...DERSLER.flatMap(d => [...d.p, d.ornek, d.dikkat]), ...SORULAR.flatMap(s => [s.c, s.m]), ...[...OLAYLAR, ...TEST].map(o => o.a), ...MADDELER.flatMap(g => g.maddeler.flatMap(m => [m.ozet, m.muayene ?? '']))];
  const no = new Set(GENELGELER.map(g => 'gnl-' + g.no.replace('/', '-')));
  let n = 0;
  for (const y of yazilar) for (const p of atifParcala(y)) {
    if (p.ref) { n++; const m = await maddeMetni(p.ref); assert.ok(m, p.ref + ' yok: ' + y);
      if (m.fikra && !(m.fikra === 1 && m.fikralar.length === 1)) assert.ok(m.fikralar.some(f => f.no === m.fikra), p.ref + ' fıkra yok');
      if (/(\/|-)[a-zçğıöşü]$/.test(p.ref)) assert.ok(m.bent, p.ref + ' bent yok'); }
    if (p.genelge) assert.ok(no.has(p.genelge), p.genelge);
  }
  assert.ok(n > 150);
  for (const g of MADDELER) for (const m of g.maddeler) assert.ok(await maddeMetni(m.ref), m.ref);
  const k = readFileSync(new URL('../data/mevzuat/dizin.json', import.meta.url), 'utf8');
  for (const g of no) assert.ok(k.includes(`"${g}"`), g);
});
test('dersler, sorular ve olaylar eksiksiz ve tekil', () => {
  assert.equal(BOLUMLER.flatMap(b => b.dersler).length, DERSLER.length);
  const hepsi = [...DERSLER, ...SORULAR, ...OLAYLAR, ...TEST].map(x => x.id); assert.equal(new Set(hepsi).size, hepsi.length);
  for (const d of DERSLER) assert.ok(d.ad && d.ozet && d.p.length && d.ornek && d.dikkat, d.id);
  for (const s of SORULAR) assert.ok(KATEGORILER[s.kat] && s.s && s.c && s.m, s.id);
  for (const o of [...OLAYLAR, ...TEST]) assert.equal(new Set([o.d, ...o.y]).size, 4, o.id);
});
