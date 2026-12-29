import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateCustomsOnly } from '../hesaplama.js';
import { fromGeneral, makeItem, readBank, storeRecipe, removeRecipe } from '../modules/tax-bank.js';

const input={gtip:'851632',date:'2026-12-15',value:'11000',manualGv:'2.7',manualIgv:'30',
  autoTaxBase:'yes',bandrolMode:'none',otherTaxAmount:'0',manualOtvRate:'6.7',manualKdvRate:'20',completeTaxes:'yes'};
test('Dyson arşivi: üç adet yeniden hesaplanır, tarih değişirse aktarılmaz',()=>{
 const p=fromGeneral('Dyson Airwrap','1',input,calculateCustomsOnly(input));
 const x=makeItem(p,'3','2026-12-15');
 assert.deepEqual([x.quantity,x.directValue,x.gv,x.igv,x.otvTotal,x.kdv,x.fob,x.cif,x.value],
  ['3','33000,00','891,00','9900,00','2934,00','9345,00','','','']);
 assert.throws(()=>makeItem(p,'3','2026-12-16'),/hesap tarihine ait değil/);
 assert.throws(()=>makeItem(p,'0','2026-12-15'),/pozitif tam sayı/);
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 storeRecipe(p,storage);assert.equal(readBank(storage)[0].name,'Dyson Airwrap');
 assert.throws(()=>storeRecipe(p,storage),/zaten kayıtlı/);
 removeRecipe(p.id,storage);assert.deepEqual(readBank(storage),[]);
});
test('özel matrah, bandrol ve kesirli kuruş üreten birim kıymet arşivlenmez',()=>{
 const result=calculateCustomsOnly(input);
 assert.throws(()=>fromGeneral('Örnek','3',input,result),/tam kuruş/);
 assert.throws(()=>fromGeneral('Örnek','1',{...input,manualOtvBase:'10000'},result),/özel matrah/);
 assert.throws(()=>fromGeneral('Örnek','1',{...input,bandrolMode:'rated'},result),/bandrolsüz/);
});

test('yedek aktarımı kayıtları korur, aynı ürünü tekrar eklemez ve sepet verisini dışarı almaz', async()=>{
 const {exportBackup,importBackup}=await import('../modules/tax-bank.js');
 const make=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
 const a=make(),b=make();
 const result=calculateCustomsOnly(input);
 const p=fromGeneral('Dyson Airwrap','1',input,result), q=fromGeneral('Örnek cihaz','1',input,result);
 storeRecipe(p,a);storeRecipe(q,a);storeRecipe({...p,unitValue:'900,00'},b);
 const backup=exportBackup(a);
 assert.equal(/"_savedCalc"|"cart"|"id"/.test(backup),false);
 assert.deepEqual(importBackup(backup,b),{added:1,skipped:1,total:2,conflicts:['Dyson Airwrap (15.12.2026)']});
 assert.equal(readBank(b)[0].unitValue,'900,00');
 assert.notEqual(readBank(b)[1].id,q.id);
 assert.deepEqual(importBackup(backup,b),{added:0,skipped:2,total:2,conflicts:['Dyson Airwrap (15.12.2026)']});
 const tampered=JSON.parse(backup);
 tampered.entries[1].rates.kdv.rate='abc';
 assert.throws(()=>importBackup(JSON.stringify(tampered),b),/Vergi oranı geçersiz/);
 assert.equal(readBank(b).length,2);
 assert.throws(()=>importBackup('{"version":2}',b),/yedeği/);
});

test('KEMT CIF türü miktar değişirken, Excel/JSON yedeğinde ve eski kaydı tamamlarken korunur',async()=>{
  const {fromKemt,autoPool,exportRows,rowsToBackup,importBackup,exportBackup,recipeFill}=await import('../modules/tax-bank.js');
  const {calculateItem}=await import('../kemt/calculate.js');
  const row={description:'CIF test',gtip:'8516.32.00.00.19',quantity:'1',unit:'adet'};
  const request={cif:'1000',taxDate:'2026-12-15',standardImport:true,complete:true,taxes:{gv:{rate:'10'},igv:{rate:'0'},otvTotal:{rate:'0'},kdv:{rate:'20'},trt:{amount:'0'},culture:{amount:'0'}}};
  const result=calculateItem(row,request,'İthalat');
  const r=fromKemt('CIF test',row,request,result);
  assert.equal(r.valueBasis,'CIF');
  assert.deepEqual([makeItem(r,'2',r.date).cif,makeItem(r,'2',r.date).value],['2000,00','2640,00']);
  assert.equal(recipeFill(r,{quantity:'2',taxDate:r.date}).cif,'2000.00');
  assert.equal(recipeFill(r,{quantity:'2',taxDate:'2026-12-16'}).cif,'');
  const mem=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
  const a=mem(), b=mem(), c=mem(), old=mem();storeRecipe(r,a);
  importBackup(rowsToBackup(exportRows(a)),b);importBackup(exportBackup(a),c);
  for(const storage of [b,c])assert.equal(makeItem(readBank(storage)[0],'2',r.date).value,'2640,00');
  const legacy={...r};delete legacy.valueBasis;storeRecipe(legacy,old);
  assert.equal(makeItem(legacy,'2',r.date).value,'');
  assert.equal(autoPool(r.name,row,request,result,old).saved,true);
  assert.equal(readBank(old)[0].id,r.id);
  assert.equal(makeItem(readBank(old)[0],'2',r.date).value,'2640,00');
});

test('KEMT havuzu: yalnız açıkça girilen sıfır ÖTV miktarla güvenle yeniden kullanılır', async()=>{
  const {fromKemt}=await import('../modules/tax-bank.js');
  const {calculateItem}=await import('../kemt/calculate.js');
  const row={description:'Örnek',gtip:'9608.10.10.10.00',quantity:'1',unit:'adet'};
  const request={cif:'1000',taxDate:'2026-12-17',standardImport:true,complete:true,
    taxes:{gv:{rate:'10'},igv:{rate:'0'},otvTotal:{amount:'0'},kdv:{rate:'20'},trt:{amount:'0'},culture:{amount:'0'}}};
  const calc=req=>calculateItem(row,req,'İthalat');
  const recipe=fromKemt(row.description,row,request,calc(request));
  assert.deepEqual(recipe.rates.otvTotal,{rate:'0',source:'Kullanıcı girişi',since:''});
  const doubled=makeItem(recipe,'2',recipe.date);
  assert.deepEqual([doubled.cif,doubled.otvTotal,doubled.kdv],['2000,00','0,00','440,00']);
  for(const amount of ['', '80']){
    const variant={...request,taxes:{...request.taxes,otvTotal:{amount}}};
    assert.throws(()=>fromKemt(row.description,row,variant,calc(variant)),/ÖTV: Havuz için oranla/);
  }
});

test('Kaleme özel KDV onaylı altın yalnız kıymet olarak saklanır; JSON ve Excel’de vergi taşımaz',async()=>{
 const {autoPool,exportBackup,importBackup,exportRows,rowsToBackup,makeCartItem,recipeFill}=await import('../modules/tax-bank.js');
 const make=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
 const a=make(), date='2026-12-29', row={gtip:'7113.19.00.00.11',quantity:'13.7',unit:'gram'};
 const result={kdvMatrahOnayli:true,direction:'İthalat',fields:{cif:'68.500,00',kdv:'123.456,78'}};
 const saved=autoPool('Altın bileklik',row,{taxDate:date},result,a);
 assert.equal(saved.saved,true,saved.message);
 assert.equal(saved.recipe.unitValue,'5.000,00');
 assert.equal(saved.recipe.valueOnly,true);
 assert.deepEqual(saved.recipe.rates,{});
 assert.equal(autoPool('Altın bileklik',row,{taxDate:date},result,a).saved,false);
 assert.equal(recipeFill(saved.recipe,{taxDate:date}).rates,null);
 assert.throws(()=>makeItem(saved.recipe,'2.5',date),/yeniden hesaplayın/);
 for(const body of [exportBackup(a),rowsToBackup(exportRows(a))]){
   assert.ok(!body.includes('123.456,78'));
   const b=make();
   assert.equal(importBackup(body,b).added,1);
   const item=readBank(b)[0];
   for(const when of [date,'2026-12-30']){
     const draft=makeCartItem(item,'2.5',when);
     assert.equal(draft.directValue,'12500.00');
     assert.equal(draft.kdv,undefined);
     assert.equal(draft._bankReview.kulceBekliyor,true);
   }
 }
});
