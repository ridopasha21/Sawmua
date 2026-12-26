import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { KAYITLAR, KODSUZ, TEBLIGLER } from '../data/ihracat-kontrol.js';
import { ihracatBul, ihracatOzeti, ihracatPanel } from '../modules/ihracat-kontrol.js';

const agac = new URL('../data/tarife/agac/', import.meta.url);
const kodlar = readdirSync(agac).flatMap(f => JSON.parse(readFileSync(new URL(f, agac))).satirlar).map(r => r[0]).filter(k => k.length === 12);
const var_ = p => kodlar.some(k => k.startsWith(p)), nolar = (g, t) => ihracatBul(g, t).map(r => r.no), durum = (g, no) => ihracatBul(g).find(r => r.no === no)?.durum;

test('İhracat: yazılan her kod bugünkü cetvelde var, “eski” denen kod gerçekten yok', () => {
  for (const r of KAYITLAR) {
    assert.ok(TEBLIGLER[r.teblig], r.no);
    for (const p of [...(r.kod ?? []).map(x => x[0]), ...(r.eski ?? []).map(x => x[0]), ...(r.aday ?? []), ...(r.haric ?? [])]) assert.ok(var_(p), r.no + ' ' + p);
    for (const [, , eski] of r.eski ?? []) assert.ok(!var_(eski), r.no + ' ' + eski);
    assert.ok(r.kod || r.eski || r.aday, r.no);
  }
});

test('İhracat: yürürlükteki her madde ya kartta ya “koda bağlanamayan” listesinde, bir kez', () => {
  const hepsi = [...KAYITLAR.map(r => r.no), ...KODSUZ.map(r => r[0])], aralik = (h, son, cikan = []) => Array.from({ length: son }, (_, j) => j + 1).filter(n => !cikan.includes(n)).map(n => h + n);
  // 2006/7’de 25, 35–38 ve 49–51; 96/31 izin listesinde 25–40 yürürlükten kalktı.
  const beklenen = [...aralik('Y', 12), ...aralik('İ', 24), ...aralik('K', 73, [25, 35, 36, 37, 38, 49, 50, 51])];
  assert.deepEqual(hepsi.filter(n => !n.startsWith('O')).sort(), beklenen.sort());
  assert.equal(new Set(hepsi).size, hepsi.length);
});

test('İhracat: tebliğin yazdığı kod listede, addan bulunan ve eski kod doğrulanmadı', () => {
  assert.equal(durum('080810800011', 'K73') ?? durum(kodlar.find(k => k.startsWith('080810')), 'K73'), 'listede');
  assert.equal(durum('071490200012', 'Y12'), 'listede');
  assert.equal(durum('060110901000', 'Y6'), 'listede');
  assert.equal(durum('251511000000', 'K18'), 'dogrulanmadi');
  assert.equal(durum('100860000019', 'K22'), 'dogrulanmadi');
  assert.equal(durum('100111000000', 'K22'), 'listede');
  assert.equal(durum('440795990000', 'Y5'), 'dogrulanmadi');
  assert.equal(durum('290377600000', 'O5'), 'dogrulanmadi');
  for (const r of kodlar.flatMap(k => ihracatBul(k))) if (r.aday && !r.kod && !r.eski) assert.equal(r.durum, 'dogrulanmadi', r.no);
});

test('İhracat: hariç tutulanlar ve ilgisiz kodlarda hiçbir şey yok', () => {
  assert.equal(durum('440799909024', 'Y5'), undefined);
  for (const k of kodlar.filter(k => /^(841590|841891|841899)/.test(k))) assert.deepEqual(nolar(k), [], k);
  for (const k of ['851713000000', '870323190000', '610910000000', '080292000000', '', '0808', null]) { assert.deepEqual(nolar(k), [], String(k)); assert.equal(ihracatPanel(k, '2026-12-26'), null); }
  const ilgili = kodlar.filter(k => ihracatBul(k).length).length;
  assert.ok(ilgili > 500 && ilgili < kodlar.length / 6, String(ilgili) + '/' + kodlar.length);
});

test('İhracat: madde, listeye eklendiği günden önce görünmez', () => {
  const elma = kodlar.find(k => k.startsWith('080810'));
  assert.deepEqual(nolar(elma, '2025-09-10'), []); assert.deepEqual(nolar(elma, '2025-09-11'), ['K73']);
});

test('İhracat: başlık kesin olmayan yasağı kesin yazmaz', () => {
  const o = g => ihracatOzeti(ihracatBul(g));
  assert.equal(o('440795990000'), 'kayıt · yasak olabilir');
  assert.equal(o('842410000011'), 'şartlı yasak, izin');
  assert.equal(o('071490200012'), 'yasak');
  assert.equal(o('121190860018'), 'kayıt olabilir');
});
