import test from 'node:test';
import assert from 'node:assert/strict';
import { UKRAYNA_TARIM_2027 } from '../data/ukrayna-tarim-kontenjan-2027.js';
import { ukraynaTarimKontenjanBul, ukraynaTarimBelirsiz, kontenjanSatiri } from '../modules/kontenjan.js';
import { onlemOzeti,onlemFarki } from '../modules/takip.js';
const ua={ad:'Ukrayna',gruplar:[]}, cn={ad:'Çin',gruplar:[]};
const v={meta:{kaynak:'eski',url:'https://ticaret.gov.tr'},kararlar:[]};
const bul=(k,t='2027-01-01',u=ua)=>ukraynaTarimKontenjanBul(k,u,t);
test('12209: 54 ortak miktar, 102 önek, 15 kaynak istisnası, 17 TTY / 37 BSGTY',()=>{
 const r=UKRAYNA_TARIM_2027;
 assert.equal(r.length,54); assert.equal(new Set(r.map(x=>x.kontenjanKodu)).size,54);
 assert.equal(r.reduce((n,x)=>n+x.kodlar.length,0),102);
 assert.equal(r.reduce((n,x)=>n+x.haric.length,0),15);
 assert.equal(r.filter(x=>x.yontem==='TTY').length,17); assert.equal(r.filter(x=>x.yontem==='BSGTY').length,37);
 assert.deepEqual(r.filter(x=>x.azami).map(x=>[x.kontenjanKodu,x.azami]),[['UKR010','50'],['UKR012','15'],['UKR017','50'],['UKR018','50'],['UKR026','20'],['UKR054','100']]);
});
test('12209 menşe, TTY/BSGTY, gerçek kodlar, tarih ve ortak grup',()=>{
 const tomato=bul('070200100000')[0]; assert.equal(tomato.kontenjanKodu,'UKR010'); assert.equal(tomato.miktar,'3.000');
 const butter=bul('040510110000')[0]; assert.equal(butter.kontenjanKodu,'UKR006'); assert.equal(butter.miktar,'500');
 assert.equal(bul('070200100000','2026-12-31').length,0); assert.equal(bul('070200100000','2028-01-01').length,0); assert.equal(bul('070200100000','2027-01-01',cn).length,0);
 assert.equal(bul('010229050000').length,0); assert.equal(bul('190190999011').length,0);
 const a=bul('080231000000')[0], b=bul('080232000000')[0]; assert.equal(a.kontenjanKodu,b.kontenjanKodu); assert.equal(a.miktar,'2.000');
 const s=kontenjanSatiri(v,'070200100000',ua,'2027-01-01');
 assert.equal(s.durum,'var'); assert.match(s.liste[0],/UKR010.*3\.000 ton.*GV ve varsa EMY sıfır.*BSGTY.*50 ton.*7 gün/);
 const tty=kontenjanSatiri(v,'040510110000',ua,'2027-01-01');
 assert.match(tty.liste[0],/TTY.*20 iş günü.*TPS-0956.*ithal lisansı.*üretim performansı/);
 assert.doesNotMatch(tty.liste[0],/7 gün/);
 assert.equal(kontenjanSatiri(v,'070200100000',null,'2027-01-01').durum,'bilgi');
 assert.equal(kontenjanSatiri(v,'070200100000',cn,'2027-01-01').durum,'bilgi');
 assert.equal(tty.kaynaklar[0].url.endsWith('M3-32.pdf'),true);
});
test('kaynakta olmayan 1207 ve 1909 istisnasının olası karşılığı kesin kontenjan sayılmaz',()=>{
 for(const k of ['120740900011','120740900012','190190999019']) {
  assert.match(ukraynaTarimBelirsiz(k,ua,'2027-01-01'),/doğrulanmadı|doğrulama gerekli/);
  assert.equal(bul(k).length,0);
  const s=kontenjanSatiri(v,k,ua,'2027-01-01');
  assert.equal(s.durum,'bilgi'); assert.doesNotMatch((s.liste??[]).join(' '),/GV ve varsa EMY sıfır/);
 }
 assert.equal(bul('120740900000').length,0);
 const eski=onlemOzeti('070200100000','2026-12-31',{kontenjan:v});
 const yeni=onlemOzeti('070200100000','2027-01-01',{kontenjan:v});
 assert.equal(yeni.kota,null); assert.equal(onlemFarki(eski,yeni).some(x=>x.id==='kota'),false);
});

test('m.7/9: yalnız tahsis öncelikli kurumlarda başvuru dönemi ve Ek-2 belge istisnası',()=>{
 const rye=kontenjanSatiri(v,'100290000000',ua,'2027-01-01');
 assert.match(rye.liste[0],/UKR019.*20 iş günü.*Toprak Mahsulleri Ofisi.*m\.7\/9.*başvuru dönemi içinde müracaat.*Ek-2 belgelerini tam ve eksiksiz ibraz şartı aranmaz/);
 const butter=kontenjanSatiri(v,'040510110000',ua,'2027-01-01');
 assert.doesNotMatch(butter.liste[0],/m\.7\/9/);
});
