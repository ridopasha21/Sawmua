import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { alintiAdi, BELGE_ADI, MADDE_IKILEM, MADDE_KONULARI, SURE_GRUPLARI, SURE_SORULARI, MADDE_MADDE } from '../data/oyun-mevzuat.js';
import { bankaSorulari, konuluSorular, maddeMaddeSorulari, dayanakHavuzu, dayanakSorulari, maddeHavuzu, maddeSorulari, sureHavuzu, sureSorulari } from '../modules/oyunlar-mevzuat.js';
import { askiyaAl, askiyaAlKonulu, BANKALAR, bankaOku, denetle, denetleKonulu, KONULU, metinOku, yazi, yaziKonulu, yururluktekiMetin } from '../scripts/mevzuat-soru-denetle.mjs';

const oku = y => JSON.parse(readFileSync(new URL('../data/mevzuat/' + y, import.meta.url), 'utf8'));
const tohum = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const duz = s => s.replace(/\[\d+\]/g, '').replace(/[’‘´]/g, "'").replace(/\s+/g, ' ');

test('Mevzuat soruları: her alıntı, gösterilen maddenin resmî metninde birebir geçer', () => {
  const metin = Object.fromEntries(Object.keys(BELGE_ADI).map(i => [i, oku(`metin/${i}.json`)]));
  for (const x of [...MADDE_IKILEM, ...SURE_SORULARI]) {
    const m = metin[x.belge].filter(y => y.n === x.madde).map(y => duz(y.t)).join(' ');
    assert.ok(m.includes(duz(x.alinti)), `${x.olay ?? x.soru} → m.${x.madde}: ${x.alinti}`);
  }
});
test('Mevzuat soruları: seçenekler farklı, sorular tekil, her konu bir tura yeter', () => {
  for (const x of MADDE_IKILEM) { assert.notEqual(x.dogru[0], x.yanlis[0], x.olay); assert.ok(x.neden.length > 20); }
  for (const x of SURE_SORULARI) assert.equal(new Set([x.dogru, ...x.yanlis]).size, 4, x.soru);
  assert.equal(new Set(MADDE_IKILEM.map(x => x.olay)).size, MADDE_IKILEM.length);
  assert.equal(new Set(SURE_SORULARI.map(x => x.soru)).size, SURE_SORULARI.length);
  MADDE_KONULARI.forEach((k, i) => assert.ok(maddeHavuzu(i).length >= 8, k));
  SURE_GRUPLARI.forEach((k, i) => assert.ok(sureHavuzu(i).length >= 10, k));
  assert.equal(maddeSorulari(10, tohum(3)).length, 10); assert.equal(sureSorulari(10, tohum(3)).length, 10);
});
test('“Hangi madde, neden?”: olay açık bir soruyla biter; soru ve sonuçlar madde kısaltmasına yaslanmaz', () => {
  for (const x of MADDE_IKILEM) {
    assert.ok(x.olay.endsWith('?'), x.olay); assert.notEqual(x.dogru[1], x.yanlis[1], x.olay);
    for (const m of [x.olay, x.dogru[1], x.yanlis[1]]) assert.doesNotMatch(m, /\b(GK|KMK|GY)\b|\bm\.\d/, m);
    for (const [m] of [x.dogru, x.yanlis]) assert.match(m, /^(GK|KMK|Karar) m\.\d/, m);
  }
});
test('Bilinen mevzuat sorusu sona kalır', () => {
  const ilk = maddeSorulari(10, tohum(5)).map(x => x.olay);
  assert.ok(!maddeSorulari(10, tohum(5), -1, ilk).some(x => ilk.includes(x.olay)));
});
test('Dayanak Avcısı: doğru cevap gerçek dayanak, yanlışların belgeyle hiçbir bağı yok', () => {
  const dizin = oku('dizin.json'), iliski = oku('iliski.json'), h = dayanakHavuzu(dizin, iliski), sira = new Map(dizin.belgeler.map((b, i) => [b.i, i]));
  assert.ok(h.sorular.length > 100, String(h.sorular.length));
  for (let s = 1; s < 15; s++) {
    const q = dayanakSorulari(h, 10, tohum(s * 31)); assert.equal(q.length, 10);
    for (const x of q) {
      assert.equal(new Set(x.secenekler.map(y => y.i)).size, 4); const a = sira.get(x.belge.i);
      for (const y of x.secenekler) { const b = sira.get(y.i), bag = iliski.filter(z => (z[0] === a && z[3] === b) || (z[0] === b && z[3] === a)); if (y.i === x.dogru) assert.ok(bag.some(z => z[0] === a && z[1] === 'd')); else assert.equal(bag.length, 0); }
    }
  }
});
test('Madde Madde: her maddenin sorusu, askı kaydı ya da gerekçesi var; alıntılar metinde birebir geçer', () => {
  assert.deepEqual([...BANKALAR], [...MADDE_MADDE]);
  for (const i of BANKALAR) {
    const b = bankaOku(i); assert.equal(b.belge, i);
    assert.deepEqual(denetle(b, metinOku(i)), { bozuk: [], eksik: [], fazla: [] }, i + ': node scripts/mevzuat-soru-denetle.mjs');
    const q = bankaSorulari(b); assert.equal(new Set(q.map(x => x.madde)).size, q.length); assert.equal(new Set(q.map(x => x.soru)).size, q.length);
    for (const x of q) { assert.ok(x.soru.endsWith('?') && x.dogru && x.yanlis && x.dogru !== x.yanlis && x.alinti.length > 9, x.kimlik); assert.ok(!Object.hasOwn(b.sorusuz, x.madde), x.kimlik); }
  }
});
test('Madde Madde: değişen madde oyundan çekilir, yeni madde listeye yazılır', () => {
  const metin = [{ t: 'giriş' }, { n: '1', t: 'süre on gündür' }, { n: '2', t: 'ceza iki kattır' }], q = (n, a) => [n, 'Soru ' + n + '?', 'a', 'b', a];
  const b = { belge: 'x', bolumler: [{ ad: 'A', sorular: [q('1', 'süre on gündür'), q('2', 'ceza üç kattır')] }], askida: [], sorusuz: {} };
  const r = denetle(b, [...metin, { n: '2/A', t: 'yeni' }]); assert.deepEqual(r, { bozuk: ['2'], eksik: ['2/A'], fazla: [] });
  const y = askiyaAl(b, r); assert.deepEqual(bankaSorulari(y).map(x => x.madde), ['1']); assert.deepEqual(y.askida, [q('2', 'ceza üç kattır'), ['2/A']]);
  assert.deepEqual(JSON.parse(yazi(y)), y); assert.deepEqual(denetle(y, [...metin, { n: '2/A', t: 'yeni' }]), { bozuk: [], eksik: [], fazla: [] });
});
test('Madde Madde: bilinen madde sona kalır, iki seçenek karışık gelir', () => {
  const h = bankaSorulari(bankaOku(BANKALAR[0])), ilk = maddeMaddeSorulari(h, 10, tohum(5)); assert.equal(ilk.length, 10);
  assert.ok(ilk.every(x => x.secenekler.length === 2 && x.secenekler.includes(x.dogru))); assert.ok(new Set(ilk.map(x => x.secenekler.indexOf(x.dogru))).size === 2);
  const g = ilk.map(x => x.kimlik); assert.ok(!maddeMaddeSorulari(h, 10, tohum(5), g).some(x => g.includes(x.kimlik)));
});
test('Rejim ve genelge: her sorunun belgesi yürürlükte, alıntısı metinde birebir geçer', () => {
  const metin = yururluktekiMetin();
  for (const i of KONULU) {
    const b = bankaOku(i), q = konuluSorular(b); assert.deepEqual(denetleKonulu(b, metin), [], i + ': node scripts/mevzuat-soru-denetle.mjs');
    assert.equal(new Set(q.map(x => x.kimlik)).size, q.length); assert.equal(new Set(b.konular.map(k => k.ad)).size, b.konular.length);
    for (const x of q) {
      assert.ok(x.soru.endsWith('?') && x.dogru && x.yanlis && x.dogru !== x.yanlis && x.bilgi.length > 20 && x.alinti.length > 9, x.soru);
      assert.notEqual(alintiAdi(x.belge), x.belge, x.belge + ' adı data/oyun-mevzuat.js’te yok');
      assert.ok(!metin(x.belge).some(y => /HİZMETE ÖZEL/.test(y.t ?? '')), x.belge + ' hizmete özel; oyunda kullanılmaz');
    }
  }
  assert.equal(alintiAdi('gnl-2024-1-2'), '2024/1 sayılı Genelge');
});
test('Rejim ve genelge: belgesi yürürlükten kalkan ya da metni değişen soru askıya alınır', () => {
  const q = (b, m, a) => [b, m, b + a + '?', 'a', 'b', 'bilgi', a], metin = i => ({ x: [{ n: '1', t: 'süre on gün' }], g: [{ t: 'izin' }, { t: 'aranmaz' }] })[i] ?? null;
  const b = { konular: [{ ad: 'K', sorular: [q('x', '1', 'süre on gün'), q('x', '2', 'süre on gün'), q('g', null, 'izin aranmaz'), q('yok', null, 'izin')] }], askida: [] };
  const bozuk = denetleKonulu(b, metin); assert.deepEqual(bozuk, [b.konular[0].sorular[1], b.konular[0].sorular[3]]);
  const y = askiyaAlKonulu(b, bozuk); assert.equal(konuluSorular(y).length, 2); assert.deepEqual(y.askida.map(a => a[0]), ['K', 'K']);
  assert.deepEqual(JSON.parse(yaziKonulu(y)), y); assert.deepEqual(denetleKonulu(y, metin), []);
});

test('Kargo navlunu güncel II. bölüme dayanır; değiştirilmiş II. bölümün eski aynı gün sorusu etkin değildir', () => {
  const banka = bankaOku('genelge'), metin = yururluktekiMetin();
  const sorular = konuluSorular(banka);
  const navlun = sorular.find(q => /Belgelenen bu navlun gideri/.test(q.soru));
  assert.equal(navlun?.belge, 'gnl-2024-23');
  assert.equal(navlun.dogru, 'Evet, gümrük kıymetine ilave edilir');
  assert.match(navlun.bilgi, /27 Aralık 2024/);
  assert.ok(!sorular.some(q => /yetki limitleri dahilinde.*kargo ücreti dikkate alınmaz|alıcısı ve göndericisi aynı olan gönderiler/.test(q.alinti)));
  assert.ok(banka.askida.some(q => q[0] === 'Kargo, posta ve numune' && /Aynı satıcı, aynı kişiye, aynı gün/.test(q[3])));
  assert.ok(denetleKonulu(banka, i => i === 'gnl-2024-23' ? [] : metin(i)).some(q => q[2] === navlun.soru));
});
