import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PETROL_KODLARI, petrolBul, petrolSorgu } from '../modules/petrol.js';
import { petrolPanel } from '../modules/petrol-panel.js';
import { KAYNAKLAR, SARTLAR, SATIRLAR } from '../data/petrol-muafiyeti.js';

const agacYeri = new URL('../data/tarife/agac/', import.meta.url);
const satirlar = readdirSync(agacYeri).flatMap(f => JSON.parse(readFileSync(new URL(f, agacYeri))).satirlar);
const kodlar = satirlar.map(r => r[0]).filter(k => k.length === 12);

test('Petrol bölümü yalnız ilgili GTİP’lerde: cetvelin geri kalanında hiçbir şey eklenmez', () => {
  const ilgili = kodlar.filter(k => petrolBul(k)), diger = kodlar.filter(k => !petrolBul(k));
  assert.equal(ilgili.length, 26);
  assert.ok(diger.length > 15000);
  // Belge nesnesi yokken çalışır: ilgisiz kodda panel hiçbir öğe oluşturmadan null döner
  assert.equal(typeof globalThis.document, 'undefined');
  for (const k of diger) assert.equal(petrolPanel(k, '2026-12-26'), null, k);
  for (const k of ['730411000011', '730611000000', '841370000000', '848180000000', '271019000000', '720000000000', '', '7304', null]) assert.equal(petrolPanel(k, '2026-12-26'), null, String(k));
});

test('Her petrol kodu cetvelde var ve cetvel ya da İzahnamesi petrol, gaz veya sondajı anıyor', () => {
  for (const onek of Object.keys(PETROL_KODLARI)) {
    const kodlari = kodlar.filter(k => k.startsWith(onek)); assert.ok(kodlari.length, onek);
    const izahname = JSON.parse(readFileSync(new URL('../data/tarife/izahname/' + onek.slice(0, 2) + '.json', import.meta.url))).pozisyonlar[onek.slice(0, 4)];
    let ust = [], metin = '';
    for (const [k, d, t] of satirlar) { ust = [...ust.slice(0, d), t]; if (k && (k === onek || k === kodlari[0])) metin = ust.join(' › '); }
    assert.match(metin + JSON.stringify(izahname), /petrol|sondaj/i, onek);
    assert.match(metin, /sondaj|delme/i, onek);
  }
});

test('Kanunun yayımından önceki tarihte bölüm çıkmaz', () => {
  assert.equal(petrolBul('843041000000', '2013-06-10'), null);
  assert.equal(petrolBul('8430.41.00.00.00', '2013-06-11').onek, '843041');
});

test('Sonuçlar: KDV ve ÖTV yalnız aramada istisna, çelişen ve sessiz kalan yükümlülük muaf yazılmaz', () => {
  const s = Object.fromEntries(SATIRLAR.map(x => [x.id, x]));
  for (const id of ['gv', 'igv', 'damga']) assert.deepEqual([s[id].arama, s[id].uretim], ['alinmaz', 'alinmaz'], id);
  for (const id of ['kdv', 'otv']) assert.deepEqual([s[id].arama, s[id].uretim], ['alinmaz', 'odenir'], id);
  for (const id of ['damping', 'emy', 'kkdf']) assert.deepEqual([s[id].arama, s[id].uretim], ['belirsiz', 'belirsiz'], id);
  for (const id of ['damping', 'emy']) assert.deepEqual(s[id].gorusler.map(g => g[0]), ['Gümrük idaresi', 'Danıştay'], id);
  assert.deepEqual(s.otv.yalniz, ['8705']);
});

test('Her dayanak resmî kaynağa bağlı; aslı bulunamayan yazı işaretli', () => {
  const kullanilan = [...SATIRLAR.flatMap(s => s.dayanak), ...SARTLAR.flatMap(s => s[2])].map(d => d[0]);
  assert.deepEqual([...new Set(kullanilan)].sort(), Object.keys(KAYNAKLAR).sort());
  for (const [id, k] of Object.entries(KAYNAKLAR)) {
    if (k.kopya) assert.equal(k.url, undefined, id);
    else assert.match(new URL(k.url).hostname, /(^|\.)(mevzuat\.gov\.tr|ticaret\.gov\.tr|danistay\.gov\.tr)$/, id);
  }
  for (const s of SATIRLAR.filter(x => x.id !== 'kkdf')) assert.ok(s.dayanak.length, s.id);
});

test('Arama: PETR kodu ve petrol muafiyeti konudur, petrol ürünü araması bozulmaz', () => {
  for (const q of ['PETR1', 'petr2', 'PETR 1', 'PETR1 PETR2', 'petrol muafiyeti', 'Petrol arama', 'petrol üretimi', 'doğal gaz sondajı', 'Türk Petrol Kanunu', '6491 sayılı kanun', 'MAPEG izni']) assert.equal(petrolSorgu(q), 'konu', q);
  for (const q of ['petrol', 'PETROL ', 'petrol ve doğal gaz', 'doğalgaz']) assert.equal(petrolSorgu(q), 'ipucu', q);
  for (const q of ['', 'petr', 'petrol yağları', 'petrol reçinesi', 'sondaj borusu', '6491', '8430', 'pet şişe', 'doğalgaz sobası', null]) assert.equal(petrolSorgu(q), '', String(q));
});
