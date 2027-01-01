import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ATIK_EK1_2027 } from '../data/ugd-atik-2027.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { ugd2027Bul } from '../modules/ugd-2027.js';
import { digerSatirlar } from '../modules/vergi-onlem.js';

const bul = (kod, tarih='2027-01-01') => ugd2027Bul(kod,tarih).find(t=>t.no==='2027/3');
const detay = kod => bul(kod).detay.join(' ');

test('Atık Ek-1 · 31 tam GTİP ve 10 pozisyon, 137 benzersiz cetvel karşılığı',()=>{
  const kodlar=[...donemKodlari(donemBul('2027-01-01'))];
  assert.equal(ATIK_EK1_2027.length,41);
  assert.equal(ATIK_EK1_2027.filter(([k])=>k.length===12).length,31);
  const gorulen=new Set();
  ATIK_EK1_2027.forEach(([kod,ad],i)=>{
    assert.match(kod,/^(?:\d{4}|\d{12})$/);
    const alt=kodlar.filter(k=>k.startsWith(kod));
    assert.ok(alt.length,kod);
    for(const k of alt){
      assert.ok(!gorulen.has(k));
      gorulen.add(k);
      assert.ok(bul(k).kosul.startsWith('Ek-1, sıra '+(i+1)+' · '));
      assert.ok(bul(k).kosul.endsWith(ad));
    }
  });
  assert.equal(gorulen.size,137);
  for(const k of ['3901','390199999999','854999000000','251720000011']) assert.equal(bul(k),undefined);
});

test('Atık · malzeme ve GTİP özel koşulları başka satırlara taşınmaz',()=>{
  for(const [k] of ATIK_EK1_2027.filter(([k])=>k.startsWith('3915'))){
    assert.equal(detay(k).includes('19 12 04'),['391510100000','391510200000','391590200000','391590700016'].includes(k));
  }
  assert.match(detay('390311000000'),/yeni ürün beyanı/);
  assert.doesNotMatch(detay('390311000000'),/Ek-7|m\.5\/7/);
  assert.match(detay('390810000001'),/39.15 atıklarından/);
  assert.match(detay('390710000000'),/çapak ile granül/);
  assert.match(detay('400400000019'),/beraber yakma/);
  assert.doesNotMatch(detay('400400000013'),/beraber yakma/);
  assert.match(detay('401220009000'),/karkas/);
  assert.match(detay('854911100000'),/%3’ten fazla asit/);
  assert.doesNotMatch(detay('854913100000'),/%3’ten fazla asit/);
  assert.match(bul('854999900000').kosul,/Yalnızca baskı devre kartları/);
});

test('Atık · arşiv ayrımı ve eski yasak karşılaştırması',()=>{
  const ugd=JSON.parse(readFileSync(new URL('../data/gumruk/urun-guvenligi.json',import.meta.url)));
  const satir=k=>digerSatirlar(k,'2027-01-01',{ugd}).find(x=>x.id==='denetim');
  for(const t of ['2026-12-31','2028-01-01']) assert.equal(bul('262011000000',t),undefined);
  assert.doesNotMatch(satir('262011000000').liste.join(' '),/\(2026\/3\) · Ek-1/);
  const eski=satir('251720000011');
  assert.equal(eski.durum,'bilgi');
  assert.match(eski.liste.join(' '),/2026 karşılaştırması.*2026\/3.*Ek-2/);
  assert.match(eski.metin,/Ek-2\/A ve Ek-2\/B yasak listeleri doğrulanmadı/);
  assert.match(detay('470710000000'),/45 gün.*lehteki/);
});
