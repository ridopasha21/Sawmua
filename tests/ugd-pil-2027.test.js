import test from 'node:test';
import assert from 'node:assert/strict';
import { PIL_2027 } from '../data/ugd-pil-2027.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { ugd2027Bul, ugd2027Satiri } from '../modules/ugd-2027.js';

const bul = (kod, tarih='2027-01-01') => ugd2027Bul(kod,tarih).find(t=>t.no==='2027/15');

test('PIL Ek-1 · 38 benzersiz tam GTİP, cetvel ve sıra', () => {
  const kodlar=donemKodlari(donemBul('2027-01-01'));
  assert.equal(PIL_2027.length,38);
  assert.equal(new Set(PIL_2027.map(([k])=>k)).size,38);
  PIL_2027.forEach(([k,ad],i)=>{
    assert.match(k,/^\d{12}$/);
    assert.ok(kodlar.has(k),k);
    assert.equal(bul(k).kosul,'Ek-1, sıra '+(i+1)+' · '+ad);
  });
});

test('Pil · dört powerbank istisnası CE kayıtlarını korur', () => {
  const ortak=['850760100030','850760100040','850760900030','850760900040'];
  assert.deepEqual(PIL_2027.filter(([,ad])=>ad.includes('hariç')).map(([k])=>k),ortak);
  for(const k of ortak){
    const sonuc=ugd2027Bul(k,'2027-01-01');
    assert.match(sonuc.find(t=>t.no==='2027/9').kosul,/Power ?bank/i);
    assert.match(bul(k).kosul,/Powerbank ve taşınabilir güç kaynakları hariç/);
  }
  assert.match(bul('850760900022').kosul,/4,9 Volt.*400 Voltu geçmeyen/);
  assert.match(bul('850760900023').kosul,/400 Voltu geçen/);
  for(const k of ['850760100001','850760900001']) assert.match(bul(k).kosul,/2500 mAh.*3\.60.*3\.70.*18 mm.*65 mm/);
});

test('Pil · dönem, eksik kod, koşullu izin ve referanslar', () => {
  assert.equal(bul('85061011'),undefined);
  assert.match(ugd2027Satiri('850610119999','2027-01-01').metin,/doğrulanmadı/);
  assert.equal(bul('850610110000','2026-12-31'),undefined);
  assert.equal(bul('850610110000','2028-01-01'),undefined);
  const metin=bul('8506.10.11.00.00','2027-12-31').detay.join(' ');
  for(const s of ['24150099915801771102479','18150099115115014436576','Hariçte İşleme','Çevre Uyum İzni ve A.TR','AQAP','Kalp pilleri','Sanayi ve Teknoloji Bakanlığına','28.02.2027']) assert.ok(metin.includes(s),s);
});
