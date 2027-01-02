import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { digerSatirlar } from '../modules/vergi-onlem.js';
import { satirOzeti } from '../modules/sorf.js';
import { donemDisi, donemUyarisi } from '../modules/liste-donemi.js';
import { kodProfili } from '../modules/saptirma.js';

const j = f => JSON.parse(readFileSync(new URL('../data/' + (f === 'kosullu' ? 'arsiv/2026/' : 'gumruk/') + f + '.json', import.meta.url)));
const v = { kosullu: j('kosullu'), ugd: j('urun-guvenligi'), izin: j('ithalat-izin'), kullanilmis: j('kullanilmis') };
const bitis = v.ugd.meta.donem.bitis, sonra = (Number(bitis.slice(0, 4)) + 1) + '-01-02', IDLER = ['askiya', 'nihai', 'denetim', 'izin', 'kullanilmis'];

test('yıllık listelerin dönemi bellidir', () => {
  for (const [ad, x] of Object.entries(v)) { assert.equal(donemDisi(x, bitis), false, ad); assert.equal(donemDisi(x, sonra), true, ad); assert.match(donemUyarisi(x, sonra), /henüz işlenmedi/); }
  assert.equal(donemDisi(null, sonra), false); assert.equal(donemDisi({ meta: {} }, sonra), false);
});

test('dönem dışında hiçbir yıllık liste kesin “var” ya da “yok” demez', () => {
  for (const g of ['8516.32.00.00.11', '9503.00.10.00.11', '3102.10.10.00.00', '3815.11.00.00.00', '8433.52.00.00.12']) {
    const s = digerSatirlar(g, sonra, v).filter(x => IDLER.includes(x.id));
    assert.equal(s.length, 5);
    for (const x of s) {
      const teblig = {'8516.32.00.00.11':'2027/9', '9503.00.10.00.11':'2027/10', '8433.52.00.00.12':'2027/32'}[g];
      if (x.id === 'denetim' && teblig) {
        assert.equal(x.durum, 'var');
        assert.equal(x.etiket, teblig);
        assert.match(x.metin, /kapsam doğrulanmadı/);
        continue;
      }
      assert.equal(x.durum, 'bilgi', g + ' ' + x.id);
      if (x.id === 'denetim') {
        assert.match(x.metin, /2027\/1, 2027\/6, 2027\/8, 2027\/9, 2027\/10, 2027\/11, 2027\/12, 2027\/15, 2027\/16, 2027\/17, 2027\/18, 2027\/21, 2027\/31, 2027\/32 ve 2027\/33/);
        assert.match(x.metin, /henüz doğrulanmadı/);
        assert.match(x.metin, /Eşleşme bulunmaması denetim olmadığı anlamına gelmez/);
      } else if (x.id === 'izin') assert.match(x.metin, /Diğer 2027 ithalat izin tebliğleri doğrulanmadı/);
      else assert.match(x.metin, /^Sitedeki liste .* henüz işlenmedi/);
    }
    for (const x of digerSatirlar(g, bitis, v).filter(x => IDLER.includes(x.id))) assert.equal(x.donemDisi, undefined);
  }
  assert.equal(digerSatirlar('9503.00.10.00.11', sonra, v).find(x => x.id === 'denetim').etiket, '2027/10');
});

test('Sörf oyuncak eşleşmesi ile dönem dışı listeleri ayırır', () => {
  const o = satirOzeti('950300100011', sonra, v).onlem;
  assert.equal(o.denetim.durum, 'var'); assert.equal(o.askiya.durum, 'kontrol'); assert.equal(o.izin.durum, 'kontrol');
  assert.equal(satirOzeti('950300100011', bitis, v).onlem.denetim.durum, 'var');
});

test('saptırma karşılaştırması süresi geçmiş ürün güvenliği listesini kullanmaz', () => {
  assert.equal(kodProfili('950300100011', sonra, v).ugd, null);
  assert.ok(kodProfili('950300100011', bitis, v).ugd.denetim.length);
});

test('2027/32 · 309 ortak GTİP’te eski kayıt arşivde kalır', async () => {
  const { MAKINE_2027 } = await import('../data/ugd-makine-2027.js');
  let ortak = 0;
  for (const [kod] of MAKINE_2027) {
    const liste = tarih => digerSatirlar(kod, tarih, v).find(x => x.id === 'denetim').liste?.join(' ') ?? '';
    if (liste('2026-12-31').includes('(2026/32)')) ortak++;
    const yeni = liste('2027-01-01');
    assert.ok(yeni.includes('(2027/32)'), kod);
    assert.ok(!yeni.includes('(2026/32)'), kod);
  }
  assert.equal(ortak, 309);
});
