import test from 'node:test';
import assert from 'node:assert/strict';
import { KKD_2027 } from '../data/ugd-kkd-2027.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { ugd2027Bul, ugd2027Satiri } from '../modules/ugd-2027.js';

const bul = (kod, tarih='2027-01-01') => ugd2027Bul(kod,tarih).find(t=>t.no==='2027/11');

test('KKD Ek-1 · 40 benzersiz tam GTİP, cetvel ve sıra', () => {
  const kodlar=donemKodlari(donemBul('2027-01-01'));
  assert.equal(KKD_2027.length,40);
  assert.equal(new Set(KKD_2027.map(([k])=>k)).size,40);
  KKD_2027.forEach(([k,ad],i)=>{
    assert.match(k,/^\d{12}$/);
    assert.ok(kodlar.has(k),k);
    assert.equal(bul(k).kosul,'Ek-1, sıra '+(i+1)+' · '+ad);
  });
});

test('KKD · koşullar, eksik kod ve dönem sınırları', () => {
  assert.match(bul('611610800000').kosul,/neopren/);
  assert.match(bul('640340000013').kosul,/yalnız koruyucu burunlu/);
  for(const k of ['650610102000','650610109000','650610802000','650610809000'])
    assert.match(bul(k).kosul,/Yalnızca kişisel koruyucu donanımlar/);
  assert.equal(bul('39269060'),undefined);
  assert.match(ugd2027Satiri('392690600099','2027-01-01').metin,/doğrulanmadı/);
  assert.equal(bul('392690600000','2026-12-31'),undefined);
  assert.equal(bul('392690600000','2028-01-01'),undefined);
  const metin=bul('9020.00.90.00.00','2027-12-31').detay.join(' ');
  for(const s of ['24110099911270248252457','18110099111115014436576','Hariçte İşleme','A.TR','Çalışma ve Sosyal Güvenlik Bakanlığına','28.02.2027']) assert.ok(metin.includes(s),s);
});
