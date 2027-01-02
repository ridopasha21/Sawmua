import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EMY_9079, EMY_9079_2027 } from '../data/emy-9079.js';
import { DONEMLER } from '../data/gumruk-donemleri.js';
import { donemUyarilari } from '../modules/gumruk-tablosu.js';
import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';

const agac = yil => new Map(JSON.parse(readFileSync(new URL('../data/' + (yil === 2027 ? '' : 'arsiv/' + yil + '/') + 'tarife/agac/87.json', import.meta.url))).satirlar.filter(r => r[0]).map(r => [r[0], r[2]]));
const say = (k, t, u) => donemUyarilari(k, t, u).filter(x => /9079/.test(x.metin)).length;

test('9079 · 2027 kodları cetvelde var, bölünen altı kodun bütün açılımı kapsanır', () => {
  const eski = EMY_9079('2026-01-01', '2026-12-31')[0].kodlar, yeni = EMY_9079_2027.flatMap(u => u.kodlar), y26 = agac(2026), y27 = agac(2027);
  assert.equal(eski.length, 33); assert.equal(yeni.length, 39);
  for (const k of eski) assert.ok(y26.has(k), k);
  const beklenen = eski.flatMap(k => y27.has(k) ? [k] : [...y27.keys()].filter(x => x.length === 12 && x.startsWith(k.slice(0, 10))));
  assert.deepEqual([...yeni].sort(), beklenen.sort());
});

test('9079 · yıl sınırı, menşe ve kapsam dışı kod', () => {
  assert.equal(say('870321101000', '2026-12-31', 'Japonya'), 1);
  for (const t of ['2027-01-01', '2027-01-31', '2027-02-01', '2027-12-31']) for (const k of ['870321101011', '870323191219', '870323901100', '870380100021']) {
    for (const u of ['Japonya', 'Vietnam', 'Meksika', 'Güney Afrika', 'Kanada', '']) assert.equal(say(k, t, u), 1, k + u);
    assert.equal(say(k, t, 'Almanya'), 0);
  }
  for (const k of ['870321109011', '870322109012', '870323199019', '870390000000', '610910000000']) assert.equal(say(k, '2027-01-15', 'Japonya'), 0, k);
});

test('9079 · bölünen kodda kapsamın doğrulanmadığı yazar, dönemin öbür uyarıları korunur', () => {
  const metin = k => donemUyarilari(k, '2027-02-01', 'Japonya').map(u => u.metin).join();
  assert.match(metin('870323191211'), /^9079 eski kod eşleşmesi; kapsam doğrulanmadı/);
  assert.match(metin('870323901100'), /^9079 sayılı Karar: /);
  const baska = { bas: '2027-01-01', bit: '2027-12-31', metin: 'Başka uyarı' };
  const donemler = DONEMLER.map(d => d.GV === DONEMLER.at(-1).GV ? { ...d, sonraki: { uyarilar: [baska, ...EMY_9079_2027] } } : d);
  assert.deepEqual(donemUyarilari('870323191211', '2027-02-01', 'Japonya', donemler).map(u => u.metin.slice(0, 11)), ['Başka uyarı', '9079 eski k']);
});

test('9079 · Vergi Masası tutar yazmaz, EMY elle girilene kadar bekler', () => {
  const hesap = x => kalemHesapla({ ...bosGirdi('2027-02-01'), gtip: '870321101011', kiymet: '10000', mense: 'Japonya', atr: true, ...x });
  const s = hesap({});
  assert.equal(s.satirlar.find(r => r.key === 'emy').tutar, null);
  assert.match(s.eksik.find(e => e.key === 'emy').neden, /9079/);
  assert.equal(hesap({ elle: { emy: { tutar: '1000' } } }).satirlar.find(r => r.key === 'emy').tutar, 100000n);
});
