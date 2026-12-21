import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ebtiEsle, ebtiFoto, ebtiKarar } from '../modules/ebti.js';
import { suz } from '../modules/sorf.js';

const dir = new URL('../data/ebti/', import.meta.url);
const read = path => JSON.parse(readFileSync(new URL(path, dir), 'utf8'));
const index = read('index.json');

test('AB emsali Türkiye BTB varlığıyla karıştırılmaz; sıfır arşiv eşleşmesi ile veri yok ayrı', () => {
  assert.deepEqual(ebtiEsle(index, '8516.32.00.00.19'), { hs: '851632', adet: 26 });
  assert.equal(ebtiEsle(null, '851632'), null);
  assert.deepEqual(ebtiEsle(index, '000000'), { hs: '000000', adet: 0 });
  const data = [
    { gtip: '851632000019', ozet: { ebti: ebtiEsle(index, '851632'), onlem: { btb: { durum: 'yok' } } } },
    { gtip: '000000000000', ozet: { ebti: ebtiEsle(index, '000000'), onlem: { btb: { durum: 'var' } } } },
  ];
  assert.deepEqual(suz(data, { secili: ['ebti'] }), [data[0]]);
  assert.deepEqual(suz(data, { secili: ['btb'] }), [data[1]]);
  assert.deepEqual(suz(data, { secili: ['ebti', 'btb'] }), []);
});

test('AB kaynak yükleri: bütün HS6 anahtarlarında tarihli emsaller, doğru fasıl bloğu ve doğrulanmış fotoğraflar', () => {
  const refs = new Set(), keys = new Set();
  for (const file of readdirSync(dir).filter(f => /^kart-/.test(f))) {
    for (const [hs, rows] of Object.entries(read(file))) {
      assert.ok(!keys.has(hs), hs);
      keys.add(hs);
      assert.ok(index.hs6[hs] >= rows.length && rows.length > 0, hs);
      assert.equal(Number(file.slice(5, 7)), Math.floor(Number(hs.slice(0, 2)) / 5) * 5);
      for (const [ref, country, code, start, end, language, desc, reason] of rows) {
        refs.add(ref);
        assert.match(country, /^[A-Z]{2}$/);
        assert.ok(code.startsWith(hs));
        assert.ok(start <= index.meta.tarih && index.meta.tarih <= end);
        assert.ok([language, desc, reason].every(x => typeof x === 'string'));
      }
    }
  }
  assert.deepEqual(keys, new Set(Object.keys(index.hs6)));
  assert.equal(keys.size, index.meta.hs6Adet);
  assert.equal(Object.values(index.hs6).reduce((a, b) => a + b, 0), index.meta.adet);
  for (const hash of Object.values(index.meta.csvSha256)) assert.match(hash, /^[a-f0-9]{64}$/);
  for (const [ref, photos] of Object.entries(read('fotograf.json'))) {
    assert.ok(refs.has(ref), ref);
    assert.ok(photos.every(ebtiFoto), ref);
  }
  assert.equal(ebtiFoto('https://third-party.test/photo.jpeg'), null);
  assert.equal(ebtiFoto('PL/../photo.jpeg'), null);
  assert.equal(new URL(ebtiKarar('DEBTI27868/26-1')).searchParams.get('reference'), 'DEBTI27868/26-1');
});
