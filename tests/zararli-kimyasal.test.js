import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { zararli, zararliEski } from '../data/zararli-kimyasal.js';
import { ihracatBul, ihracatOzeti } from '../modules/ihracat-kontrol.js';

const agac = new URL('../data/tarife/agac/', import.meta.url);
const kodlar = readdirSync(agac).flatMap(f => JSON.parse(readFileSync(new URL(f, agac))).satirlar).map(r => r[0]).filter(k => k.length === 12);
const s = (g, t) => ihracatBul(g, t).filter(r => r.teblig === '32087'), bul = (g, no, t) => s(g, t).find(r => r.no === no);

test('Zararlı kimyasal: satır sayısı, CAS sağlaması ve her kodun kartta karşılığı', () => {
  assert.deepEqual(['1', '2', '6'].map(e => zararli.filter(x => x[0] === e).length), [294, 50, 31]);
  for (const [ek, ad, cas, kod] of zararli) {
    for (const c of cas.split(' ').filter(x => x && x !== '+')) {
      const r = c.replaceAll('-', ''), t = [...r.slice(0, -1)].reverse().reduce((a, d, i) => a + d * (i + 1), 0);
      assert.equal(t % 10, +r.at(-1), ad + ' ' + c);
    }
    for (const k of kod.split(' ')) {
      const yeni = zararliEski.filter(x => x[0] === ek && x[1] === k && ad.startsWith(x[2])), no = { 1: 'Z3', 2: 'Z2', 6: 'Z1' }[ek];
      const hedef = kodlar.filter(g => yeni.length ? yeni.some(x => g === x[3]) : g.startsWith(k));
      assert.ok(hedef.length, ek + ' ' + ad + ' ' + k);
      for (const g of hedef) assert.ok(bul(g, no), g + ' ' + no);
    }
  }
});

test('Zararlı kimyasal: yasak, bildirim, eski kod ve karışım ayrı yazılır', () => {
  const o = g => ihracatOzeti(s(g));
  assert.equal(o('290382000000'), 'şartlı yasak, şartlı ihracat bildirimi');
  assert.equal(o('280540100000') || o(kodlar.find(k => k.startsWith('280540'))), 'şartlı yasak');
  assert.equal(o('290220000000'), 'şartlı ihracat bildirimi');
  assert.equal(bul('290930370000', 'Z1').durum, 'dogrulanmadi'); assert.match(bul('290930370000', 'Z1').neden, /^Yönetmelikteki kod/);
  assert.deepEqual(bul('290930390012', 'Z1').esya, ['Hekzabromodifenil eter (CAS 36483-60-0)']);
  const ilac = kodlar.find(k => k.startsWith('380894'));
  assert.match(bul(ilac, 'Z3').neden, /Ek-1 bu kodu yazmıyor/); assert.equal(bul(ilac, 'Z3').durum, 'dogrulanmadi');
  assert.match(bul('293296000000', 'Z2').neden, /^Karbofuran Ek-2’de/);
  assert.ok(bul('380859000000', 'Z2').esya.length > 20);
});

test('Zararlı kimyasal: yürürlükten önce ve ilgisiz kodda satır yok', () => {
  assert.deepEqual(s('290382000000', '2023-07-27'), []); assert.equal(s('290382000000', '2023-07-28').length, 2);
  for (const k of ['610910000000', '851713000019', '290110000000']) assert.deepEqual(s(k), [], k);
});

test('Zararlı kimyasal: kod listede olsa da eski ve aday kaydın belirsizliği görünür; izin sonucu yazılmaz', () => {
  const kod = (ek, no) => { const on = zararli.filter(x => x[0] === ek).flatMap(x => x[3].split(' ')); return kodlar.filter(g => on.some(k => g.startsWith(k)) && bul(g, no)?.durum === 'listede'); };
  let ikili = 0;
  for (const [ek, no] of [['1', 'Z3'], ['2', 'Z2'], ['6', 'Z1']]) for (const g of kod(ek, no)) {
    const r = bul(g, no), eski = zararliEski.some(x => x[0] === ek && g.startsWith(x[3])), aday = r.aday.some(k => g.startsWith(k));
    assert.equal(r.belirsiz.length, +eski + +aday, g + ' ' + no); if (eski || aday) ikili++;
  }
  assert.equal(ikili, 13); // döngü boş dönmesin: bugünkü veride 13 kod hem listede hem belirsiz
  assert.match(bul('380859000000', 'Z3')?.belirsiz?.[0] ?? bul('380859000000', 'Z3').neden, /karışım da bildirime tabidir/);
  assert.match(bul('284290701500', 'Z3').neden, /2842\.90\.80/);
  assert.match(bul('290382000000', 'Z1').not, /etkilemesinin beklenmemesini.*Bakanlıktan teyit et/);
  assert.match(bul('290382000000', 'Z2').not, /m\.13\/4\).*saklı tutar.*uygunluk yazısını esas alır/);
});
