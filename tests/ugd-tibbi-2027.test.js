import { readFileSync } from 'node:fs';
import { digerSatirlar } from '../modules/vergi-onlem.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ugd2027Bul, ugd2027Satiri } from '../modules/ugd-2027.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
const ugd = JSON.parse(readFileSync(new URL('../data/gumruk/urun-guvenligi.json', import.meta.url)));
const denetim = (k,t) => digerSatirlar(k,t,{ugd}).find(x=>x.id==='denetim');
import { tibbiEk } from '../data/ugd-tibbi-2027.js';

test('2027/16 Ek-1 · 71 tam kod, satır sırası ve Ek-2',()=>{
  const kodlar=new Set(donemKodlari(donemBul('2027-01-01')));
  assert.equal(tibbiEk.length,71);
  assert.equal(new Set(tibbiEk.map(([k])=>k)).size,71);
  tibbiEk.forEach(([k,ad],i)=>{
    assert.ok(kodlar.has(k),k);
    const kart=ugd2027Bul(k,'2027-01-01').find(x=>x.no==='2027/16');
    assert.equal(kart.kosul,'Ek-1, sıra '+(i+1)+' · '+ad);
    const detay=kart.detay.join(' ');
    for(const s of ['Ek-2/1–2','AB Uygunluk Beyanı','20 iş günü','A.TR','18160099116115014436576','24160099916464780107088','28.02.2027']) assert.ok(detay.includes(s),s);
  });
});
test('2027/16 · ürün koşulları ve tam GTİP',()=>{
  for(const [k,s] of Object.entries({'330790009019':'kaydırıcı','382100000000':'IVF','854370900019':'Ek XVI','901890500013':'pompalı setler hariç','902139900013':'kalıcı stentler','902221000000':'veterinerlik amaçlı kullanılanlar hariç','902781000000':'in vitro'}))
    assert.ok(ugd2027Satiri(k,'2027-12-31').liste.join(' ').includes(s),k);
  assert.match(ugd2027Satiri('90189050','2027-01-01').metin,/doğrulanmadı/);
});
test('Vergi Masası · 2026/16 arşivi ve geçiş sınırı',()=>{
  const kart=t=>denetim('900130000000',t).liste.join(' ');
  assert.match(kart('2026-12-31'),/\(2026\/16\)/);
  assert.doesNotMatch(kart('2027-02-28'),/\(2026\/16\)|süre doldu/);
  assert.match(kart('2027-03-01'),/\(2027\/16\).*süre doldu/);
});

test('3926.20.00.00.12 · ev eldiveni ve muayene eldiveni ayrı koşullardır',()=>{
  const kart=ugd2027Bul('392620000012','2027-01-01');
  assert.match(kart.find(x=>x.no==='2027/12').kosul,/evlerde kullanılan/);
  assert.match(kart.find(x=>x.no==='2027/16').kosul,/yalnız muayene eldivenleri/);
});
