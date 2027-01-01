import test from 'node:test';
import assert from 'node:assert/strict';
import { KORUNMA_12213 } from '../data/korunma-2027.js';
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
