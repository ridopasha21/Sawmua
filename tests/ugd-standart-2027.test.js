import test from 'node:test';
import assert from 'node:assert/strict';
import { STANDART_2027 } from '../data/ugd-standart-2027.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { ugd2027Bul, ugd2027Satiri } from '../modules/ugd-2027.js';

const bul = (kod, tarih='2027-01-01') => ugd2027Bul(kod,tarih).find(t=>t.no==='2027/1');

test('TSE Ek-1 · 186 benzersiz tam GTİP, cetvel, sıra ve standart', () => {
  const kodlar=donemKodlari(donemBul('2027-01-01'));
  assert.equal(STANDART_2027.length,186);
  assert.equal(new Set(STANDART_2027.map(([k])=>k)).size,186);
  STANDART_2027.forEach(([k,n,ad,ts],i)=>{
    assert.equal(n,i+1);
    assert.match(k,/^\d{12}$/);
    assert.ok(kodlar.has(k),k);
    assert.equal(bul(k).kosul,'Ek-1, sıra '+n+' · '+ad);
    assert.match(ts,/TS /);
    assert.ok(bul(k).detay[0].endsWith(ts));
  });
});

test('TSE · sayfa geçişinde ortak standart hücreleri ve sınırları',()=>{
  for(const [ilk,son,ts] of [[3,7,'TS EN 1568-4'],[14,21,'TS 198'],[54,111,'TS EN ISO 4957'],[112,114,'TS EN 10305-1'],[142,150,'TS 59-2'],[172,176,'TS 6269'],[181,182,'TS 3034']]){
    for(const [,n,,s] of STANDART_2027) assert.equal(s.includes(ts),n>=ilk && n<=son,ts+' sıra '+n);
  }
  assert.match(bul('732090900000').kosul,/sadece tespit yayları/);
  assert.match(bul('780600800000').kosul,/sadece jant balans ağırlıkları/);
  assert.match(bul('820750300000').detay[0],/TS 62 /);
  assert.match(bul('870880200000').kosul,/2500.*2800.*87.05/);
});

test('TSE · belge, süre, dönem ve bilinmeyen kod',()=>{
  for(const tarih of ['2026-12-31','2028-01-01']) assert.equal(bul('284910000000',tarih),undefined);
  assert.equal(bul('284910'),undefined);
  assert.match(ugd2027Satiri('284910999999','2027-01-01').metin,/doğrulanmadı/);
  const metin=bul('2849.10.00.00.00','2027-12-31').detay.join(' ');
  for(const s of ['A.TR','AQAP','GMP','20 iş günü','15 iş günü','30 iş günü','13/1(d)','%60','28.02.2027','18010099112013019865484','24010099901680104513570']) assert.ok(metin.includes(s),s);
});
