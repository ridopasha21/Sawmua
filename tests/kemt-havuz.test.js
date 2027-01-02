import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateItem} from '../kemt/calculate.js';
import {prepareCart} from '../kemt/cart.js';
import {fromKemt,readBank,storeRecipe} from '../modules/tax-bank.js';

const date='2026-12-16';
const row={description:'Airwrap test',gtip:'8516.32.00.00.19',quantity:'3',unit:'adet'};
const auto={directValue:'33000',useTariff:true,taxDate:date,standardImport:true,complete:true,
  taxes:{trt:{amount:'0'},culture:{amount:'0'}}};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};};
const save=(r,req,name='Airwrap')=>fromKemt(name,r,req,calculateItem(r,req,'İthalat'));

test('KEMTV’de otomatik oranla hesaplanan kalem havuza birim kıymetle ve kaynaklı oranlarla kaydedilir',()=>{
  const recipe=save(row,auto);
  assert.equal(recipe.unitValue,'11.000,00');
  assert.equal(recipe.date,date);
  assert.equal(recipe.gtip,'8516.32.00.00.19');
  assert.deepEqual(Object.fromEntries(Object.entries(recipe.rates).map(([k,v])=>[k,v.rate])),
    {gv:'2.7',igv:'30',otvTotal:'6.7',kdv:'20'});
  assert.ok(Object.values(recipe.rates).every(r=>r.source.startsWith('https://')));
});

test('havuzdan sepete: aynı tarihte farklı adetle aynı vergi kuralı uygulanır',()=>{
  const recipe=save(row,auto);
  const original=calculateItem(row,auto,'İthalat').fields;
  const [same]=prepareCart([recipe],new Map([[recipe.id,'3']]),date);
  for(const key of ['gv','igv','otvTotal','kdv'])assert.equal(same[key],original[key],key);
  const [one]=prepareCart([recipe],new Map([[recipe.id,'1']]),date);
  assert.deepEqual([one.directValue,one.gv,one.igv,one.otvTotal,one.kdv],['11000,00','297,00','3300,00','978,00','3115,00']);
});

test('CIF ile yapılan hesap da kaydedilir; elle oran girilirse kaynak “Kullanıcı girişi” olur',()=>{
  const cif=save({...row,quantity:'1'},{...auto,directValue:'',cif:'11000'});
  assert.equal(cif.unitValue,'11.000,00');
  const manual={...auto,useTariff:false,manualTariff:true,taxes:{...auto.taxes,gv:{rate:'2,7'},igv:{rate:'30'},otvTotal:{rate:'6.7'},kdv:{rate:'20'}}};
  const recipe=save({...row,gtip:'9999.99.99.99.99'},manual,'Kurgusal ürün');
  assert.equal(recipe.rates.gv.rate,'2.7');
  assert.ok(Object.values(recipe.rates).every(r=>r.source==='Kullanıcı girişi'));
});

test('havuz kaydı, yeniden üretilemeyecek veya eksik hesapları reddeder; bilinmeyen vergi sıfır sayılmaz',()=>{
  assert.throws(()=>save(row,{...auto,standardImport:false}),/standart ithalat/);
  assert.throws(()=>save({...row,fob:'33000'},{...auto,directValue:'',standardImport:true}),/FOB/);
  assert.throws(()=>save(row,{...auto,taxes:{...auto.taxes,trt:{amount:'50'}}}),/TRT bandrolü/);
  assert.throws(()=>save({...row,unit:'kg'},auto),/adet/);
  assert.throws(()=>save(row,{...auto,taxes:{...auto.taxes,kdv:{amount:'100'}}}),/KDV/);
  assert.throws(()=>save({...row,quantity:'7'},auto),/tam kuruş/);
  assert.throws(()=>save({...row,gtip:'851632'},auto),/12 haneli/);
  assert.throws(()=>save(row,auto,''),/ürün adı/);
  // 2027’de KDV’si ürünün niteliğine bağlı GTİP havuza kesin tarifeli kayıt olarak girmez.
  assert.throws(()=>save({...row,gtip:'4014.90.00.00.13'},{...auto,taxDate:'2027-01-01',complete:false,taxes:{...auto.taxes,gv:{rate:'0'},igv:{rate:'0'}}}),/ÖTV|KDV|vergi/);
});

test('havuz kaydı mevcut depolama ve aynı ürün/tarih kuralıyla saklanır',()=>{
  const storage=memory();
  const recipe=save(row,auto);
  storeRecipe(recipe,storage);
  assert.equal(readBank(storage)[0].name,'Airwrap');
  assert.throws(()=>storeRecipe({...save(row,auto),name:'airwrap'},storage),/zaten kayıtlı/);
});

test('Kaydet ile otomatik havuz: uygun kalem eklenir, aynısı tekrar eklenmez, farklısı eskisini ezmez',async()=>{
  const {autoPool}=await import('../modules/tax-bank.js');
  const storage=memory();
  const result=calculateItem(row,auto,'İthalat');
  const first=autoPool('Airwrap',row,auto,result,storage);
  assert.equal(first.saved,true);
  assert.equal(readBank(storage).length,1);
  const again=autoPool('airwrap',row,auto,result,storage);
  assert.equal(again.saved,false);
  assert.match(again.message,/zaten var/);
  const other={...auto,directValue:'36000'};
  const changed=autoPool('Airwrap',row,other,calculateItem(row,other,'İthalat'),storage);
  assert.equal(changed.saved,false);
  assert.match(changed.message,/eskisi korundu/);
  assert.equal(readBank(storage)[0].unitValue,'11.000,00');
});

test('otomatik havuz kalem kaydını engellemez: uygun olmayan hesap ve okunamayan depolama yalnız not döndürür',async()=>{
  const {autoPool}=await import('../modules/tax-bank.js');
  const storage=memory();
  const bandrol={...auto,taxes:{...auto.taxes,trt:{amount:'50'}}};
  const skipped=autoPool('Airwrap',row,bandrol,calculateItem(row,bandrol,'İthalat'),storage);
  assert.equal(skipped.saved,false);
  assert.match(skipped.message,/^Havuza eklenmedi: .*TRT bandrolü/);
  assert.equal(readBank(storage).length,0);
  const broken={getItem:()=>'bozuk json',setItem:()=>{throw new Error('dolu');}};
  const failed=autoPool('Airwrap',row,auto,calculateItem(row,auto,'İthalat'),broken);
  assert.equal(failed.saved,false);
  assert.match(failed.message,/^Havuza eklenmedi/);
});

test('ad ile havuzdan doldurma: aynı tarihte oranlar, farklı tarihte oran yok; adet × birim kıymet',async()=>{
  const {findRecipe,recipeFill}=await import('../modules/tax-bank.js');
  const recipe=save(row,auto,'Dyson Airwrap');
  const older={...recipe,id:'x',date:'2026-12-15'};
  assert.equal(findRecipe([older,recipe],'  dyson AIRWRAP ','2026-12-16').date,'2026-12-16');
  assert.equal(findRecipe([older,recipe],'Dyson Airwrap','2026-12-20').date,'2026-12-16');
  assert.equal(findRecipe([recipe],'Dyson'),null);
  assert.equal(findRecipe([recipe],''),null);
  const same=recipeFill(recipe,{quantity:'2',taxDate:date});
  assert.deepEqual([same.gtip,same.unit,same.quantity,same.directValue,same.taxDate],['8516.32.00.00.19','adet','2','22000.00',date]);
  assert.deepEqual(same.rates,{gv:'2.7',igv:'30',otvTotal:'6.7',kdv:'20'});
  const noDate=recipeFill(recipe,{});
  assert.deepEqual([noDate.quantity,noDate.directValue,noDate.taxDate],['1','11000.00',date]);
  const later=recipeFill(recipe,{quantity:'1',taxDate:'2026-12-20'});
  assert.equal(later.rates,null);
  assert.equal(later.taxDate,'2026-12-20');
  assert.match(later.note,/doldurulmadı/);
  assert.equal(recipeFill(recipe,{quantity:'abc'}).quantity,'1');
});

test('havuzdan doldurulan değerlerle hesap, kaydedilen kalemle aynı vergileri verir',async()=>{
  const {recipeFill}=await import('../modules/tax-bank.js');
  const recipe=save(row,auto);
  const fill=recipeFill(recipe,{quantity:'3',taxDate:date});
  const taxes=Object.fromEntries(Object.entries(fill.rates).map(([k,rate])=>[k,{rate}]));
  const again=calculateItem({...row,gtip:fill.gtip,quantity:fill.quantity,unit:fill.unit},
    {directValue:fill.directValue,taxDate:fill.taxDate,standardImport:true,taxes:{...taxes,trt:{amount:'0'},culture:{amount:'0'}}},'İthalat');
  const original=calculateItem(row,auto,'İthalat');
  for(const key of ['gv','igv','otvTotal','kdv'])assert.equal(again.fields[key],original.fields[key],key);
});

test('sigara (özel ÖTV) havuza kaydedilir; sepetten farklı adetle aynı kurala göre yeniden hesaplanır',()=>{
  const sigRow={description:'Sigara',gtip:'2402.20.90.00.18',quantity:'200',unit:'adet'};
  const sigReq={directValue:'500',useTariff:true,taxDate:'2026-12-19',standardImport:true,complete:true,exciseCount:'200',exciseRetail:'1000',
    taxes:{trt:{amount:'0'},culture:{amount:'0'}}};
  const original=calculateItem(sigRow,sigReq,'İthalat');
  assert.equal(original.fields.otvTotal,'696,46');
  const recipe=fromKemt('Sigara',sigRow,sigReq,original);
  assert.equal(recipe.otv.yol,'sigara');
  assert.deepEqual([recipe.otv.olcu,recipe.otv.psf,recipe.otv.maktuBirim],['1','5','0.05']);
  assert.equal(recipe.rates.otvTotal,undefined);
  const [same]=prepareCart([recipe],new Map([[recipe.id,'200']]),'2026-12-19');
  for(const key of ['gv','igv','otvTotal','kdv'])assert.equal(same[key],original.fields[key],key);
  // 400 adet: max(840; 918,12) + 20 × 23,7404 = 1.392,93
  const [cift]=prepareCart([recipe],new Map([[recipe.id,'400']]),'2026-12-19');
  assert.equal(cift.otvTotal,'1392,93');
  // Paket birimiyle: 1 paket = 20 adet, 100 TL PSF
  const paket=fromKemt('Sigara paket',{...sigRow,quantity:'10',unit:'paket'},sigReq,calculateItem({...sigRow,quantity:'10',unit:'paket'},sigReq,'İthalat'));
  assert.equal(paket.unit,'paket');
  assert.equal(prepareCart([paket],new Map([[paket.id,'1']]),'2026-12-19')[0].otvTotal,'69,65');
  // Birim başına tam bölünmeyen PSF kaydedilmez (yaklaşık tutar üretilmez).
  const tek={...sigRow,quantity:'3',unit:'paket'};
  assert.throws(()=>fromKemt('X',tek,{...sigReq,exciseCount:'60',exciseRetail:'100'},calculateItem(tek,{...sigReq,directValue:'300',exciseCount:'60',exciseRetail:'100'},'İthalat')),/tam|bölün/);
});

test('Excel yedeği: xlsx yazılır, okunur ve aynı kayıtları (sigara dahil) geri yükler',async()=>{
  const {exportRows,rowsToBackup,importBackup}=await import('../modules/tax-bank.js');
  const {xlsxYaz,xlsxOku}=await import('../modules/xlsx-mini.js');
  const a=memory(),b=memory();
  storeRecipe(save(row,auto),a);
  const sr={description:'Sigara',gtip:'2402.20.90.00.18',quantity:'10',unit:'paket'};
  const sq={directValue:'500',useTariff:true,taxDate:'2026-12-19',standardImport:true,complete:true,exciseCount:'200',exciseRetail:'1000',taxes:{trt:{amount:'0'},culture:{amount:'0'}}};
  storeRecipe(fromKemt('Sigara paket',sr,sq,calculateItem(sr,sq,'İthalat')),a);
  const bytes=xlsxYaz(exportRows(a));
  assert.deepEqual([...bytes.slice(0,2)],[0x50,0x4b]);
  const rows=await xlsxOku(bytes);
  assert.equal(rows[0][0],'Ürün adı');
  assert.deepEqual(importBackup(rowsToBackup(rows),b),{added:2,skipped:0,total:2,conflicts:[]});
  const geri=readBank(b);
  assert.equal(geri[1].otv.psf,'100');
  assert.equal(prepareCart([geri[1]],new Map([[geri[1].id,'2']]),'2026-12-19')[0].otvTotal,'139,29');
  // Excel’in tarihi seri sayıya, oranı sayıya çevirmesi kabul edilir.
  rows[1][2]='46372';rows[1][5]='2.7';
  assert.equal(JSON.parse(rowsToBackup(rows)).entries[0].date,'2026-12-16');
  assert.throws(()=>rowsToBackup([['a','b'],['1','2']]),/başlıklar/);
});

test('tabloda miktar değişince kıymet ve vergiler aynı oranda yeniden hesaplanır; kesin değilse yapılmaz',async()=>{
  const {miktarlaOlcekle}=await import('../kemt/olcek.js');
  const r=miktarlaOlcekle({...row,quantity:'5'},auto,'3','5','İthalat');
  assert.deepEqual([r.fields.directValue,r.fields.gv,r.fields.igv,r.fields.otvTotal,r.fields.kdv],['55000,00','1485,00','16500,00','4890,00','15575,00']);
  const sr={description:'Sigara',gtip:'2402.20.90.00.18',quantity:'20',unit:'paket'};
  const sq={directValue:'500',useTariff:true,taxDate:'2026-12-19',standardImport:true,complete:true,exciseCount:'200',exciseRetail:'1000',taxes:{trt:{amount:'0'},culture:{amount:'0'}}};
  const s=miktarlaOlcekle(sr,sq,'10','20','İthalat');
  assert.equal(s.fields.otvTotal,'1392,93');assert.equal(s.request.exciseCount,'400');
  assert.equal(miktarlaOlcekle(row,{...auto,taxes:{trt:{amount:'50'}}},'3','5','İthalat'),null);
  assert.equal(miktarlaOlcekle(row,{...auto,directValue:'100'},'3','5','İthalat'),null);
  assert.equal(miktarlaOlcekle(row,{...auto,directValue:'',cif:'',freight:'100',insurance:'10'},'3','5','İthalat'),null);
});
