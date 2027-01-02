import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { kutuphane } from '../modules/mevzuat-kutuphane.js';

const oku = y => JSON.parse(readFileSync(new URL('../' + y, import.meta.url)));
const d = oku('data/mevzuat/dizin.json'), il = oku('data/mevzuat/iliski.json'), liste = oku('scripts/veri/mevzuat/rg-teblig.json');
const NO = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 23, 25, 30, 31, 32, 33];
const bul = n => d.belgeler.find(b => b.a.endsWith(`(Ürün Güvenliği ve Denetimi: ${n})`)), metin = b => oku(`data/mevzuat/metin/${b.i}.json`);
const py = kod => JSON.parse(execFileSync('python3', ['-c', `
import importlib.util, json, sys
sys.path.insert(0, 'scripts')
import mevzuat_yururluk as Y
s = importlib.util.spec_from_file_location('kur', 'scripts/mevzuat-kur.py'); K = importlib.util.module_from_spec(s); s.loader.exec_module(K)
${kod}`], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }));

test('ÜGD 2027 tebliğleri: künye, asıl metin, sıralı maddeler ve kaldırdığı 2026 tebliği', () => {
  const sira = new Map(d.belgeler.map((b, i) => [b.i, i])), K = oku('data/mevzuat-kaldiran.json');
  assert.deepEqual(liste.map(x => +x.a.match(/2027\/(\d+)\)$/)[1]), NO);
  for (const n of NO) {
    const b = bul('2027/' + n), m = metin(b);
    assert.deepEqual([b.g, b.s, b.m, b.ed, d.yururluk[b.v].kod], ['2026-12-31', '33477', 4, '2027-01-02', 'rg'], b.a);
    assert.match(b.u, /^https:\/\/www\.resmigazete\.gov\.tr\/eskiler\/2026\/12\/20261231M4-\d\d\.pdf$/);
    assert.equal(m[0].t.split('\n')[2].toLocaleLowerCase('tr'), b.a.replace(/ \(Ürün.*/, '').toLocaleLowerCase('tr'), 'ad tek satırda');
    const no = m.map(x => x.n).filter(x => /^\d+$/.test(x)).map(Number);
    assert.deepEqual(no, no.map((_, i) => i + 1), b.a);
    assert.match(m.find(x => x.b === 'Yürürlük').t, /1\/1\/2027 tarihinde,?\s+yürürlüğe girer/, b.a);
    assert.doesNotMatch(JSON.stringify(m), /Yönetmelik Adı|Mükerrer\)|[a-zçğıöşü]-\\n/, b.a);   // sayfa üstü, altı ve bölünmüş hece kalmaz
    if (n === 13) continue;
    const eski = bul('2026/' + n);
    assert.ok(il.some(x => x[0] === sira.get(b.i) && x[1] === 'k' && x[2] === K[eski.i].m && x[3] === sira.get(eski.i)), b.a);
  }
});

test('görüntüden yazılan tablolar metinde; 2027/13 tutarları 2026 tutarının %27,83 artmışıdır', () => {
  assert.match(metin(bul('2027/6')).find(x => x.n === '5').t, /2903\.76\.20\.00\.00 \| Bromotriflorometan/);
  assert.match(metin(bul('2027/31')).find(x => x.n === '3').t, /8701\.24 \| Sadece elektrik motorundan/);
  assert.match(metin(bul('2027/33')).find(x => x.n === '3').t, /87\.16 \| Römorklar/);
  const sayi = b => [...metin(b).find(x => x.n === '1').t.matchAll(/\| ([\d.]+) \| ([\d.]+)$/gm)].flatMap(x => [x[1], x[2]].map(y => +y.replaceAll('.', '')));
  const e = sayi(bul('2026/13')), y = sayi(bul('2027/13'));
  assert.equal(y.length, 24); assert.equal(e.length, 24);
  y.forEach((x, i) => assert.ok(Math.abs(x - e[i] * 1.2783) <= 1, `${x} ${e[i]}`));
});

test('durum: yalnız yürürlük günü kayıtlı belge ve yalnız kendi yılında yürürlükte; sayfada asıl metin olduğu yazar', () => {
  const b = bul('2027/1'), dur = (i, gun) => py(`print(json.dumps(Y.belirle({'i': ${JSON.stringify(i)}, 'a': 'X (Ürün Güvenliği ve Denetimi: 2027/1)', 't': 'teblig'}, '', [], set(), '', set(), set(), '${gun}')))`);
  assert.deepEqual(dur(b.i, '2026-12-31'), ['ileri', '2027-01-01']);
  assert.deepEqual([dur(b.i, '2027-12-31')[0], dur(b.i, '2028-01-01')[0], dur('rgt-baska', '2027-06-01')[0]], ['rg', 'belirsiz', 'belirsiz']);
  assert.match(kutuphane(d, []).durum(b).dayanak, /^Resmî Gazete’de yayımlandığı günkü metin \(02\.01\.2027 günü eklendi\)/);
  assert.match(kutuphane(d, []).durum(bul('2027/6')).dayanak, /^13\. madde ile 14\. maddenin 1\. fıkrasının \(ç\) bendi 01\.07\.2027’de yürürlüğe girer \(m\.18\)\. Resmî/);
});

test('tebliğ mevzuat.gov.tr’ye girince aynı belge oradaki kimliği alır, ikinci kez eklenmez', () => {
  const b = bul('2027/1');
  const [tasinan, kalan] = py(`
yeni = {'i': '9.5.47600', 't': 'teblig', 'a': ${JSON.stringify(b.a.toLocaleUpperCase('tr'))}, 'g': '2026-12-31', 's': '33477', 'n': ''}
eski = {'belgeler': [{'i': '${b.i}', 't': 'teblig', 'a': ${JSON.stringify(b.a)}, 'g': '2026-12-31', 's': '33477', 'n': '2027/1'}]}
print(json.dumps([K.turu_degisenler(eski, [yeni]), len(K.rg_tebligleri([yeni], '2027-02-01'))]))`);
  assert.deepEqual(tasinan, { [b.i]: '9.5.47600' }); assert.equal(kalan, NO.length - 1);
});
