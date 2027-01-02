import { readFileSync } from 'node:fs';
import { digerSatirlar } from '../modules/vergi-onlem.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ugd2027Bul, ugd2027Satiri } from '../modules/ugd-2027.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
const ugd = JSON.parse(readFileSync(new URL('../data/gumruk/urun-guvenligi.json', import.meta.url)));
const denetim = (k,t) => digerSatirlar(k,t,{ugd}).find(x=>x.id==='denetim');
import { tekstilEk } from '../data/ugd-tekstil-2027.js';

test('2027/18 Ek-1 · 303 tam kod, satır sırası ve Ek-2',()=>{
  const kodlar=new Set(donemKodlari(donemBul('2027-01-01')));
  assert.equal(tekstilEk.length,303);
  assert.equal(new Set(tekstilEk.map(([k])=>k)).size,303);
  tekstilEk.forEach(([k,ad],i)=>{
    assert.ok(kodlar.has(k),k);
    const kart=ugd2027Bul(k,'2027-01-01').find(x=>x.no==='2027/18');
    assert.equal(kart.kosul,'Ek-1, sıra '+(i+1)+' · '+ad);
    const detay=kart.detay.join(' ');
    for(const s of ['Ek-2/1–2','KKDİK','20 iş günü','A.TR','24180099118115014436524','24180099918610787605264','28.02.2027']) assert.ok(detay.includes(s),s);
  });
});
test('Vergi Masası · 2026/18 arşivi ve geçiş sınırı',()=>{
  const kart=t=>denetim('640110000000',t).liste.join(' ');
  assert.match(kart('2026-12-31'),/\(2026\/18\)/);
  assert.doesNotMatch(kart('2027-02-28'),/\(2026\/18\)|süre doldu/);
  assert.match(kart('2027-03-01'),/\(2027\/18\).*süre doldu/);
});

test('2027/18 · dipnotlar, rapor, kapsam ve kesişimler',()=>{
  const bul=k=>ugd2027Bul(k,'2027-01-01');
  const detay=k=>bul(k).find(x=>x.no==='2027/18').detay;
  assert.ok(!bul('640110').some(x=>x.no==='2027/18'));
  assert.deepEqual(bul('420222100000').map(x=>x.no),['2027/10','2027/12','2027/18']);
  const bot=detay('640110000000');
  assert.match(bot.join(' '),/fitalat/);
  assert.doesNotMatch(bot.join(' '),/APEO|TS EN/);
  assert.doesNotMatch(bot.find(x=>x.includes('Ek-2\/3–4')),/fitalat/);
  assert.doesNotMatch(detay('940430000000').join(' '),/TS EN|fitalat/);
  const giysi=detay('620821000011').join(' ');
  for(const s of ['APEO','PAH','doğrudan ve uzun süreli','Yalnız çocuk giysileri','TS EN 14682','TS EN 14878','ikincil işlem','HİR','başvuru günü dahil','gümrük gözetiminde','1 yıl','ithalatçının talebiyle']) assert.ok(giysi.includes(s),s);
  assert.equal(ugd2027Satiri('950670300000','2027-01-01').liste.some(s=>s.includes('303 · Tekerlekli patenler')),true);
});
