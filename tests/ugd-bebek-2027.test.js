import { readFileSync } from 'node:fs';
import { digerSatirlar } from '../modules/vergi-onlem.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ugd2027Bul, ugd2027Satiri } from '../modules/ugd-2027.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
const ugd = JSON.parse(readFileSync(new URL('../data/gumruk/urun-guvenligi.json', import.meta.url)));
const denetim = (k,t) => digerSatirlar(k,t,{ugd}).find(x=>x.id==='denetim');
import { bebekEk } from '../data/ugd-bebek-2027.js';

const bul = k => ugd2027Bul(k,'2027-01-01').find(t=>t.no==='2027/17');
test('2027/17 · Ek-2 sıra, tarife, özel referanslar ve belgeler',()=>{
  const kodlar = new Set(donemKodlari(donemBul('2027-01-01')));
  assert.equal(bebekEk.length,67);
  assert.equal(new Set(bebekEk.map(r=>r[1])).size,67);
  bebekEk.forEach(([sira,k,ad],i)=>{
    assert.equal(sira,i+1);
    assert.ok(kodlar.has(k),k);
    const t=bul(k);
    assert.ok(t.kosul.startsWith('Ek-2, sıra '+sira+' · '+ad+' · '));
    assert.doesNotMatch(t.kosul,/undefined/);
    const bilgi=t.detay.join(' ');
    for(const s of ['Ek-3/1–2','AB Uygunluk Beyanı','20 iş günü','A.TR','akredite','gümrüklü sahada','28.02.2027']) assert.ok(bilgi.includes(s),s);
    assert.match(bilgi,/446.*geri gelen eşyada 24170099917123790512872.*beşinci kısmında 19120099118115014436576/);
  });
  assert.equal(bul('392410'),undefined);
});
test('Ek-2 · birleşik hücreler ve yalnız ürüne bağlı koşullar',()=>{
  for(const [k,s] of Object.entries({
    '392220000011':'KKDİK','392690979017':'OGY','392690979025':'yalnız TS EN 12586',
    '401490000019':'göğüs kalkanı','442199990019':'13209-2','732393000011':'96.17',
    '841410899011':'elektrikli pompalarda LVD','871200300000':'435 mm’den fazla ve 635 mm’den az',
    '871500100000':'1888-2+A1','940389000000':'1400 mm','950300990011':'hoppalaları',
    '961900509000':'azoboyar','961900899000':'nonilfenol',
  })) assert.ok(bul(k).kosul.includes(s),k);
  assert.doesNotMatch(bul('392690979025').kosul,/14372/);
  assert.doesNotMatch(bul('961900711000').kosul,/azoboyar/);
});
test('Ortak kodlarda önceki tebliğler korunur',()=>{
  for(const [k,nolar] of [['732393000011',[9,10,12,17]],['630790980019',[11,17]],['961900891000',[16,17]],['950300990011',[10,17]]])
    assert.equal(ugd2027Satiri(k,'2027-12-31').etiket,nolar.map(n=>'2027/'+n).join(', '));
});
test('Vergi Masası · arşiv ve başvuru sınırı',()=>{
  const liste=t=>denetim('392410000021',t).liste.join(' ');
  assert.match(liste('2026-12-31'),/\(2026\/17\)/);
  assert.doesNotMatch(liste('2027-02-28'),/\(2026\/17\)|süresi doldu/);
  assert.match(liste('2027-03-01'),/\(2027\/17\).*süresi doldu/);
});
