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
  for(const k of ['01','01 05','01.03.04','010304000000','x010304','010304**','01 02 00','15 01 02','20 03 98']){
    assert.ok(ara(k).uyari,k);
    assert.equal(ara(k).ad,undefined);
  }
  assert.match(ara('150102').uyari,/Doğrulanmadı.*izin veya muafiyet sağlamaz/);
  for(const t of ['2026-12-31','2028-01-01',null]) assert.ok(atikKoduAra('010304',t).uyari);
  assert.equal(atikKoduAra('010304','2027-12-31').tehlikeli,true);
  assert.deepEqual(ugd2027Bul('010304','2027-01-01'),[]);
  assert.ok(ara('01 01 01*').yildizFarki);
  assert.equal(ara('01 01 01*').tehlikeli,false);
});

test('Ek-2/A · yıldızsız kodda da yasak, ilgili istisna ve belgeler',()=>{
  for(const tehlikeli of [true,false]){
    const metin=ek2aKosullari(tehlikeli).join(' ');
    for(const s of ['girişi yasaktır','m.11/7','Basel','Atık Komisyonu','45 gün']) assert.ok(metin.includes(s),s);
    assert.equal(metin.includes('Ek-6 Kapsam Dışı'),!tehlikeli);
  }
});

test('Ek-2/A s.10–14 · 02–05 kodları, sayfa sınırları, yıldız ve üst grup',()=>{
  const kodlar=ATIK_EK2A_2027.filter(([k])=>k.length>=8 && k>='02' && k<'06');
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
  for(const k of ['020105','030103','040222','050602','110104']) assert.match(ara(k).uyari,/Doğrulanmadı/);
});

test('Ek-2/A s.14–27 · 06–10 bölüm ve grup bağlantıları, sayfa başına kod ve yıldız',()=>{
  const satirlar=ATIK_EK2A_2027.filter(([k])=>k>='06' && k<'11');
  const kodlar=satirlar.filter(([k])=>k.length>=8);
  assert.equal(new Set(kodlar.map(([k])=>k.slice(0,8))).size,341);
  assert.equal(satirlar.length,341+39+5);
  const sayim=[[13,11],[22,12],[21,14],[25,18],[25,18],[23,18],[24,9],
    [24,14],[26,9],[28,14],[30,17],[29,12],[27,12],[24,5]];
  sayim.forEach((beklenen,i)=>{
    const liste=kodlar.filter(([,,s])=>s===14+i);
    assert.deepEqual([liste.length,liste.filter(([k])=>k.endsWith('*')).length],beklenen);
  });
  for(const [k,ad,sayfa] of kodlar){
    const sonuc=ara(k.replace(/[ *]/g,''));
    assert.deepEqual([sonuc.etiket,sonuc.ad,sonuc.sayfa,sonuc.tehlikeli],[k,ad,sayfa,k.endsWith('*')]);
    assert.ok(sonuc.bolum.startsWith(k.slice(0,2)+' · '));
    assert.ok(sonuc.grup.startsWith(k.slice(0,5)+' · '));
  }
  assert.equal(ara('070213').ad.match(/3915[.]/g).length,11);
  assert.match(ara('080315').ad,/^08 05 14 /);
  assert.match(atikKoduAra('101401','2026-12-31').uyari,/Doğrulanmadı/);
  for(const k of ['060202','090109','101402','110104']) assert.match(ara(k).uyari,/Doğrulanmadı/);
});

test('Ek-2/A s.27–42 · 11–20 başlıkları, sayfalar ve tam katalog',()=>{
  const tum=ATIK_EK2A_2027.filter(([k])=>k.length>=8);
  assert.equal(tum.length,798);
  assert.equal(new Set(tum.map(([k])=>k.slice(0,8))).size,798);
  const yeni=tum.filter(([k])=>k>='11');
  assert.equal(yeni.length,332);
  const sayim=[[25,17],[23,18],[27,27],[18,12],[28,17],[23,17],[21,9],
    [22,14],[18,8],[28,16],[24,8],[23,9],[22,8],[29,12],[1,0]];
  sayim.forEach((beklenen,i)=>{
    const liste=yeni.filter(([,,s])=>s===28+i);
    assert.deepEqual([liste.length,liste.filter(([k])=>k.endsWith('*')).length],beklenen);
  });
  assert.equal(new Set(yeni.map(([k])=>ara(k).grup)).size,53);
  assert.equal(new Set(yeni.map(([k])=>ara(k).bolum)).size,10);
  for(const [k,ad,sayfa] of yeni){
    const r=ara(k.replace(/[ *]/g,''));
    assert.deepEqual([r.etiket,r.ad,r.sayfa,r.tehlikeli],[k,ad,sayfa,k.endsWith('*')]);
    assert.ok(r.grup.startsWith(k.slice(0,5)+' · '));
    assert.ok(r.bolum.startsWith(k.slice(0,2)+' · '));
  }
  assert.match(ara('150105').ad,/4707\.90\.90\.00\.00 GTİP’li atıklar hariç/);
  assert.match(ara('200111').ad,/6309\.00\.00\.00\.00, 9404\.40\.90\.00\.00, 9404\.90\.90\.00\.00/);
  assert.match(atikKoduAra('191204','2026-12-31').uyari,/yalnız 2027/);
});

test('Ek-2/A s.40 · altı hariç GTİP ve m.5/6’daki dört GTİP ayrıdır',()=>{
  const r=ara('191204');
  const plastik=['3915.10.10.00.00','3915.10.20.00.00','3915.90.20.00.00','3915.90.70.00.16'];
  const gtipler=s=>s.match(/\d{4}(?:\.\d{2}){4}/g);
  assert.deepEqual(gtipler(r.ad),[...plastik,'4004.00.00.00.13','4004.00.00.00.19']);
  const kosul=ek2aKosullari(r.tehlikeli,r.etiket).find(s=>s.startsWith('m.5/6'));
  assert.deepEqual(gtipler(kosul),plastik);
  assert.match(kosul,/15 01 02.*kaynağında ayrı.*mekanik ayırma.*vasfına göre.*belgelenirse.*m.5\/1/);
  assert.ok(ara('150102').uyari.includes(kosul));
  assert.ok(!ek2aKosullari(false,'19 12 05').includes(kosul));
  assert.equal(ara('391510100000').ad,undefined);
});
