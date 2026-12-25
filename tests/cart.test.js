import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepareCart } from '../kemt/cart.js';
const rates={gv:{rate:'2.7'},igv:{rate:'30'},otvTotal:{rate:'6.7'},kdv:{rate:'20'}};
const a={id:'1',name:'Dyson Airwrap',date:'2026-12-15',gtip:'8516.32.00.00.19',unitValue:'11.000,00',rates};
const b={...a,id:'2',name:'Kurgusal ikinci ürün',unitValue:'500,00'};
test('Sepet birden fazla ürünü miktara göre yeniden hesaplar',()=>{
  const cart=new Map([['1','3'],['2','2']]);
  const items=prepareCart([a,b],cart,'2026-12-15');
  assert.deepEqual(items.map(r=>[r.description,r.quantity,r.directValue,r.kdv]),
    [['Dyson Airwrap','3','33000,00','9345,00'],['Kurgusal ikinci ürün','2','1000,00','283,18']]);
  assert.equal(cart.size,2);
});
test('Silinmiş kayıt veya eksik hesap tarihi varsa sepetten kısmi aktarım olmaz',()=>{
  const cart=new Map([['1','3'],['2','2']]);
  assert.throws(()=>prepareCart([a,b],cart,''),/tarih/);
  assert.throws(()=>prepareCart([a],cart,'2026-12-15'),/seçin/);
  assert.throws(()=>prepareCart([a],new Map(),'2026-12-15'),/Sepet boş/);
});

test('Excel kalemi sabit miktarla aktarılır; yalnız açık CIF ve tam vergi dökümü varsa değer türetilir',async()=>{
  const {prepareExcelCartRows}=await import('../kemt/cart.js');
  const input={description:'Excel ürünü',quantity:'1,5',unit:'kg',cif:'1000',gv:'100',igv:'0',otvTotal:'0',kdv:'220',trt:'0',culture:'0'};
  const excel=prepareExcelCartRows([input,{...input,culture:''},{...input,cif:'',fob:'1000'}]);
  assert.deepEqual(excel.map(x=>x.value),['1.320,00',undefined,undefined]);
  assert.equal(prepareCart([],new Map(),'2026-12-15',excel)[0].quantity,'1,5');
  assert.throws(()=>prepareExcelCartRows([{...input,tax:'99'}]),/uyuşmuyor/);
});

test('Farklı tarihli CIF ve gram arşivi yalnız kıymet önerisiyle gelir; eski vergi veya özel matrah taşınmaz',()=>{
  const gold={...b,date:'2026-12-21',unit:'gram',unitValue:'6.150,00',valueBasis:'CIF',kulce:{milyem:'916',fiyat:'6000'}};
  const [same,old]=prepareCart([a,gold],new Map([['1','1'],['2','1.125']]),'2026-12-15');
  assert.equal(same.kdv,'3115,00');
  assert.deepEqual(old,{description:gold.name,gtip:'8516.32.00.00.19',quantity:'1.125',unit:'gram',directValue:'6918.75',_bankReview:{date:'2026-12-15',archivedDate:'2026-12-21'}});
});

test('Arşivde kısa GTİP varsa opsiyonel vergi yok sayılamaz',()=>{
  const [row]=prepareCart([{...a,gtip:'851632',valueBasis:'CIF'}],new Map([['1','1']]),a.date);
  assert.equal(row._bankReview.opsiyonelBekliyor,true);
  assert.equal(row.cif,'11000.00');
  assert.equal(row.kdv,undefined);
  assert.equal(row.value,undefined);
});
