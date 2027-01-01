import test from 'node:test';
import assert from 'node:assert/strict';
import { KORUNMA_12213, KORUNMA_12212, KORUNMA_8693 } from '../data/korunma-2027.js';
import { korunmaSatiri } from '../modules/tpsa.js';
import { onlemOzeti, onlemFarki } from '../modules/takip.js';
const v={meta:{korunma:{ad:'eski',url:'https://ticaret.gov.tr',listeTarihi:'2026-07-30'}},korunma:[],damping:[]};
test('12213: beş GTİP, 30 Ocak 2027 ve dönem sınırları',()=>{
 const k=KORUNMA_12213;
 assert.equal(k.kodlar.length,5);
 for(const d of k.kodlar) {
   assert.equal(korunmaSatiri(v,d,'2026-12-31').durum,'yok');
   const once=korunmaSatiri(v,d,'2027-01-29');
   assert.equal(once.durum,'bilgi'); assert.match(once.metin,/30\.01\.2027/);
   for(const [t,oran] of [['2027-01-30',90],['2028-01-29',90],['2028-01-30',85],['2029-01-29',85],['2029-01-30',80],['2030-01-29',80]]) {
     const s=korunmaSatiri(v,d,t);
     assert.equal(s.durum,'var'); assert.match(s.liste[0],new RegExp(oran+' ABD Doları/Ton'));
     assert.match(s.metin,/ek mali yükümlülük/);
     assert.match(s.liste[1],/55\.046 ton.*18\.349 ton.*Yalnız Kararın ekinde/);
   }
   assert.equal(korunmaSatiri(v,d,'2030-01-30').durum,'bilgi');
 }
 assert.equal(korunmaSatiri(v,'481029300011','2027-01-30').durum,'bilgi');
});
test('12213: menşe tek başına kesin muafiyet değildir, kısmi veri takip farkı üretmez',()=>{
  const d=KORUNMA_12213.kodlar[0];
  for(const ad of ['Almanya','Çin','Pakistan']) {
    const s=korunmaSatiri(v,d,'2027-01-30',{ad,gruplar:[]});
    assert.equal(s.durum,'var'); assert.match(s.liste[1],/koşulsuz muafiyet değildir/);
  }
  const eski=onlemOzeti(d,'2026-12-31',{tpsa:v});
  const yeni=onlemOzeti(d,'2027-01-30',{tpsa:v});
  assert.equal(yeni.korunma,null); assert.equal(onlemFarki(eski,yeni).some(x=>x.id==='korunma'),false);
});


test('12212: 28 tam kod, 8693 geçmiş dönem ve 7 Ocak sınırı',()=>{
  const k=KORUNMA_12212;assert.equal(k.kodlar.length,28);assert.equal(new Set(k.kodlar).size,28);
  assert.deepEqual(k.kodlar,KORUNMA_8693.kodlar);
  for(const d of k.kodlar) {
    const a=korunmaSatiri(v,d,'2027-01-06');
    assert.equal(a.durum,'var');assert.match(a.liste[0],/165 ABD Doları\/Ton/);assert.match(a.kaynak.url,/20240630-7/);
    assert.match(a.liste[1],/67\.796 ton.*22\.599 ton/);
    for(const [t,m] of [['2027-01-07',160],['2028-01-06',160],['2028-01-07',155],['2029-01-06',155],['2029-01-07',150],['2030-01-06',150]]) {
      const s=korunmaSatiri(v,d,t);assert.equal(s.durum,'var');assert.match(s.liste[0],new RegExp(m+' ABD Doları/Ton'));
      assert.match(s.liste[1],/67\.796 ton.*22\.599 ton/);assert.match(s.kaynaklar[0].url,/M5-24\.pdf$/);
    }
    assert.equal(korunmaSatiri(v,d,'2030-01-07').durum,'bilgi');
  }
  const d=k.kodlar[0];
  assert.match(korunmaSatiri(v,d,'2024-06-15').liste[1],/33\.898 ton.*11\.299 ton/);
  assert.match(korunmaSatiri(v,d,'2025-01-07').liste[1],/67\.796 ton.*22\.599 ton/);
  assert.equal(korunmaSatiri(v,'721391410014','2027-01-07').durum,'bilgi');
});
