import test from 'node:test';
import assert from 'node:assert/strict';
import { ATIK_EK2A_2027 } from '../data/ugd-atik-ek2a-2027.js';
import { atikKoduAra, ek2aKosullari } from '../modules/ugd-atik-ek2a-2027.js';
import { ugd2027Bul } from '../modules/ugd-2027.js';

const ara = k=>atikKoduAra(k,'2027-01-01');

test('Ek-2/A s.9–10 · bölüm, grup, kod, yıldız ve sayfa sınırları',()=>{
  const kodlar=ATIK_EK2A_2027.filter(([k])=>k.startsWith('01 ') && k.length>=8);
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
    for(const s of ['girişi yasaktır','19 12 04','15 01 02','01–05 bölümlerine uygulanmaz','m.11/7','Basel','Atık Komisyonu','45 gün']) assert.ok(metin.includes(s),s);
    assert.equal(metin.includes('Ek-6 Kapsam Dışı'),!tehlikeli);
  }
});

test('Ek-2/A s.10–14 · 02–05 kodları, sayfa sınırları, yıldız ve üst grup',()=>{
  const kodlar=ATIK_EK2A_2027.filter(([k])=>k.length>=8 && !k.startsWith('01 '));
  assert.equal(kodlar.length,101);
  assert.equal(new Set(kodlar.map(([k])=>k.slice(0,8))).size,101);
  const yildizli=[
    '020108','030104','030201','030202','030203','030204','030205',
    '040103','040214','040216','040219',
    '050102','050103','050104','050105','050106','050107','050108','050109',
    '050111','050112','050115','050601','050603','050701',
  ];
  const sayfalar=[[10,18,'020101','020303'],[11,22,'020304','030104'],[12,24,'030105','040107'],
    [13,26,'040108','050114'],[14,11,'050115','050799']];
  for(const [sayfa,sayi,ilk,son] of sayfalar){
    const liste=kodlar.map(([k])=>k.replace(/[ *]/g,'')).filter(k=>ara(k).sayfa===sayfa);
    assert.deepEqual([liste.length,liste[0],liste.at(-1)],[sayi,ilk,son]);
  }
  for(const [k,ad] of kodlar){
    const kod=k.replace(/[ *]/g,'');
    const sonuc=ara(kod);
    assert.equal(sonuc.ad,ad);
    assert.equal(sonuc.tehlikeli,yildizli.includes(kod),kod);
    assert.ok(sonuc.bolum.startsWith(k.slice(0,2)+' · '));
    assert.ok(sonuc.grup.startsWith(k.slice(0,5)+' · '));
    assert.deepEqual(sonuc,ara(k));
  }
  assert.equal(new Set(kodlar.map(([k])=>ara(k).grup)).size,15);
  for(const k of ['020105','030103','040222','050602','060101']) assert.match(ara(k).uyari,/Doğrulanmadı/);
});
