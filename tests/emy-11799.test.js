import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kontrol11799 } from '../modules/emy-11799.js';
import { kapsam12210 } from '../modules/emy-12210.js';
import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';
import { satirCoz } from '../modules/mense.js';
import { gunlukUlkeVerisi } from '../modules/gumruk-tablosu.js';

const gun='2027-01-29', kod='610910000000';
test('2018/11799 · yalnız Ocak 1–29, yeni karar geriye gitmez',()=>{
  for (const t of ['2026-12-31','2027-01-00','2027-01-30','2027-01-31','2027-02-01']) assert.equal(kontrol11799(kod,t),null);
  for (const t of ['2027-01-01',gun]) {
    assert.equal(kontrol11799(kod,t).oran,null);
    assert.equal(kapsam12210(kod,t),null);
  }
  assert.equal(kontrol11799(kod,gun,'Filipinler'),null);
  assert.equal(kapsam12210(kod,'2027-01-30','Endonezya'),null);
  for (const f of ['05','09','13','14','15','17','18','19','20','21','22','24','44','45','46','93']) assert.equal(kontrol11799(f.padEnd(12,'0'),gun),null);
  assert.equal(kontrol11799('720810001000',gun,'Endonezya'),null);
});

test('İlk metnin menşe, fasıl ve ek ayrımları yalnız inceleme bilgisi',()=>{
  for (const [ad,d,b] of [['Endonezya',kod,'a'],['Hindistan','851632000019','b'],['Ukrayna',kod,'c'],['Vietnam',kod,'c'],
    ['Sri Lanka',kod,'ç'],['Bangladeş',kod,'d'],['Kamboçya',kod,'e'],['Etiyopya','520942000000','f'],['Nepal','550921000000','g'],
    ...['Bolivya','Cape Verde','Moğolistan','Paraguay','Pakistan'].map(u=>[u,'851632000019','ğ']),['Pakistan',kod,'h']]) {
    const r=kontrol11799(d,gun,ad);
    assert.ok(r.metin.includes('m.2/2-'+b),ad);
    assert.equal(r.oran,null);
  }
  assert.equal(kontrol11799('520942000000',gun,'Hindistan'),null);
  assert.equal(kontrol11799('640312000000',gun,'Kamboçya'),null);
});

test('Elle karşılaştırma · üç oran farkı, eski ve yeni GV sütunları',()=>{
  for (const [dizin,t] of [['arsiv/2026','2026-12-31'],['gumruk',gun]]) {
    const v=gunlukUlkeVerisi(JSON.parse(readFileSync(new URL('../data/'+dizin+'/ulkeler.json',import.meta.url))),'GV',t);
    for (const [d,du,gyu,tl] of [[kod,12,9.6,240],['520942000000',8,6.4,160],['550921000000',4,3.2,80]]) {
      const sutun=g=>satirCoz(v,d).sutunlar.find(s=>s.tur==='GV' && s.gruplar.includes(g)).oran;
      assert.equal(sutun('DÜ'),String(du));
      assert.equal(sutun('GYÜ'),String(gyu));
      assert.equal(Math.round((du-gyu)*100),tl);
      assert.equal(kontrol11799(d,gun,'Endonezya').oran,null);
    }
  }
});

test('Teyit eksikse ve tam ise elle kontrol, yalnız bir EMY tutarı',()=>{
  const hesap=x=>kalemHesapla({...bosGirdi(gun),gtip:kod,kiymet:'10000',mense:'Endonezya',atr:true,belgeOnay:true,abGelis:'evet',...x});
  for (const x of [{},{mense:''},{belgeOnay:false},{abGelis:''}]) {
    const s=hesap(x);
    assert.equal(s.tamam,false);
    assert.ok(s.eksik.some(e=>e.key==='emy'));
    assert.equal(s.satirlar.find(r=>r.key==='emy').tutar,null);
  }
  for (const x of [{atr:false},{abGelis:'hayir'}]) assert.ok(!hesap(x).eksik.some(e=>e.key==='emy'));
  assert.deepEqual(hesap({elle:{emy:{tutar:'240'}}}).satirlar.filter(r=>r.key==='emy').map(r=>r.tutar),[24000n]);
});
