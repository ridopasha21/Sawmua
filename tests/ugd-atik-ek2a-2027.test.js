import test from 'node:test';
import assert from 'node:assert/strict';
import { ATIK_EK2A_2027 } from '../data/ugd-atik-ek2a-2027.js';
import { atikKoduAra, ek2aKosullari } from '../modules/ugd-atik-ek2a-2027.js';
import { ugd2027Bul } from '../modules/ugd-2027.js';

const ara = k=>atikKoduAra(k,'2027-01-01');

test('Ek-2/A s.9–10 · bölüm, grup, kod, yıldız ve sayfa sınırları',()=>{
  const kodlar=ATIK_EK2A_2027.filter(([k])=>k.length>=8);
  assert.equal(kodlar.length,24);
  assert.equal(new Set(kodlar.map(([k])=>k.slice(0,8))).size,24);
  assert.deepEqual(kodlar.filter(([k])=>k.endsWith('*')).map(([k])=>k),
    ['01 03 04*','01 03 05*','01 03 07*','01 03 10*','01 04 07*','01 05 05*','01 05 06*']);
  assert.equal(new Set(kodlar.map(([k])=>ara(k).grup)).size,4);
  for(const [k,ad] of kodlar){
    const sonuc=ara(k);
    assert.equal(sonuc.ad,ad);
    assert.ok(sonuc.bolum.startsWith('01 · '));
    assert.ok(sonuc.grup.startsWith(k.slice(0,5)+' · '));
    assert.equal(sonuc.sayfa,k<='01 05 04'?9:10);
    assert.deepEqual(sonuc,ara(k.replace(/[ *]/g,'')));
  }
});

test('Ek-2/A · ayrı tam kod, grup ve GTİP reddi, yıl ve kapsam',()=>{
  for(const k of ['01','01 05','01.03.04','010304000000','x010304','010304**','01 02 00','19 12 04','15 01 02','20 03 99']){
    assert.ok(ara(k).uyari,k);
    assert.equal(ara(k).ad,undefined);
  }
  assert.match(ara('191204').uyari,/Doğrulanmadı.*izin veya muafiyet sağlamaz/);
  for(const t of ['2026-12-31','2028-01-01',null]) assert.ok(atikKoduAra('010304',t).uyari);
  assert.equal(atikKoduAra('010304','2027-12-31').tehlikeli,true);
  assert.deepEqual(ugd2027Bul('010304','2027-01-01'),[]);
  assert.ok(ara('01 01 01*').yildizFarki);
  assert.equal(ara('01 01 01*').tehlikeli,false);
});

test('Ek-2/A · yıldızsız kodda da yasak, ilgili istisna ve belgeler',()=>{
  for(const tehlikeli of [true,false]){
    const metin=ek2aKosullari(tehlikeli).join(' ');
    for(const s of ['girişi yasaktır','19 12 04','15 01 02','01 bölümüne uygulanmaz','m.11/7','Basel','Atık Komisyonu','45 gün']) assert.ok(metin.includes(s),s);
    assert.equal(metin.includes('Ek-6 Kapsam Dışı'),!tehlikeli);
  }
});
