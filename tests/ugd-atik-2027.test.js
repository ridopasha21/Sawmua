import { ATIK_EK2B_2027 } from '../data/ugd-atik-ek2b-2027.js';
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
  for(const k of ['3901','390199999999','854999000000','251720000010']) assert.equal(bul(k),undefined);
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

test('Atık · arşiv ayrımı ve Ek-2/B dönem sınırı',()=>{
  const ugd=JSON.parse(readFileSync(new URL('../data/gumruk/urun-guvenligi.json',import.meta.url)));
  const satir=k=>digerSatirlar(k,'2027-01-01',{ugd}).find(x=>x.id==='denetim');
  for(const t of ['2026-12-31','2028-01-01']) assert.equal(bul('262011000000',t),undefined);
  assert.doesNotMatch(satir('262011000000').liste.join(' '),/\(2026\/3\) · Ek-1/);
  const yeni=satir('251720000011');
  assert.equal(yeni.durum,'var');
  assert.doesNotMatch(yeni.liste.join(' '),/2026 karşılaştırması.*2026\/3.*Ek-2/);
  assert.match(yeni.metin,/Ek-2\/A’da 01–20 bölümleri işlendi. Eşleşmeme izin veya muafiyet sağlamaz/);
  const eski=digerSatirlar('251720000011','2026-12-31',{ugd}).find(x=>x.id==='denetim');
  assert.match(eski.liste.join(' '),/2026\/3.*Ek-2\/B/);
  assert.doesNotMatch(eski.liste.join(' '),/2027\/3/);
  assert.match(detay('470710000000'),/45 gün.*lehteki/);
});

test('Ek-2/B · 62 tam kod, 11 ISO ve bir CAS satırı, yalnız dört Ek-1 kesişimi',()=>{
  const kodlar=donemKodlari(donemBul('2027-01-01'));
  assert.equal(ATIK_EK2B_2027.length,62);
  assert.equal(new Set(ATIK_EK2B_2027.map(([k])=>k)).size,62);
  const ortak=[];
  ATIK_EK2B_2027.forEach(([k,ad],i)=>{
    assert.match(k,/^\d{12}$/);
    assert.ok(kodlar.has(k),k);
    const t=bul(k);
    const metin=[t.kosul,...t.detay].join(' ');
    assert.ok(metin.includes('Ek-2/B, sıra '+(i+1)+' · '+ad),k);
    assert.match(metin,/GTİP tek başına yasak veya muafiyet kararı verdirmez/);
    assert.match(metin,/Basel.*İzin Yazısı/);
    assert.equal(metin.includes('m.9/4'),[3,10,11,12,13,14,15,16,17,18,21].includes(i+1));
    assert.equal(metin.includes('m.9/5'),i===20);
    if (metin.includes('Ek-1, sıra')) ortak.push(k);
    else assert.doesNotMatch(metin,/Ek-4|Ek-1 numuneleri/);
  });
  assert.deepEqual(ortak,['262011000000','854929000000','854939000000','854999900000']);
});

test('Ek-2/B · tanım, istisna ve benzer kod ayrımları',()=>{
  for(const k of ['854929000000','854939000000','854999900000']){
    assert.match(bul(k).kosul,/Yalnızca baskı devre kartları/);
    assert.match(detay(k),/Baskı devre kartları hariç/);
  }
  assert.match(bul('854931000000').kosul,/montajlar ve baskılı devre kartları/);
  assert.match(detay('262011000000'),/<%90 Zn.*ISO-11126-5.*tam eşitse.*örtüşüyor ya da çelişiyorsa kapsam doğrulanmadı.*yetkili idare incelemesi/);
  assert.match(bul('261800000000').kosul,/ISO-11126-6/);
  assert.match(bul('262190009000').kosul,/ISO-11126-4.*93924-19-7.*71630-92-7/);
  assert.match(detay('262190009000'),/TÜRKAK.*CAS numarası.*kapsam dışı yazısı/);
  assert.match(bul('262190001100').kosul,/10 kg.*pancar melasının/);
  assert.match(bul('711299001000').kosul,/Gümüş döküntüleri hariç/);
  assert.match(bul('271091100000').kosul,/50 mg\/kg veya daha fazla/);
  assert.match(bul('854999200000').kosul,/%5.*rotor parçaları/);
  assert.equal(bul('262190900000'),undefined);
});

test('Atık · m.12/3 ilk cümlesi Ek-1 ile sınırlı, yasak atıkta m.7/4 ayrı',()=>{
  for(const k of ['470710000000','251720000011','262011000000']){
    assert.match(detay(k),/m\.12\/3’ün ilk cümlesi yalnız Ek-1 atıklarına uygulanır.*girişte uygunluk denetiminden geçmediği/);
  }
  assert.match(detay('251720000011'),/m\.7\/4 · Yasak atık tespitinde/);
  assert.match(bul('262011000000').kosul,/>%90 Zn.*>%92 Zn.*>%85 Zn.*>%92 Zn/);
  assert.match(detay('262011000000'),/<%90 Zn.*<%92 Zn.*<%85 Zn.*<%92 Zn.*çinko traşları hariç.*birbirini otomatik olarak tamamlamaz/i);
});
