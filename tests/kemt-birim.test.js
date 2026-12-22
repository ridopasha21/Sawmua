import test from 'node:test';
import assert from 'node:assert/strict';
import { birimCarpimi, birimBolumu, birimToplami, hazirIbare } from '../kemt/birim.js';

test('birim kıymet × miktar: altın tespit varakasındaki satırlar', () => {
  assert.equal(birimCarpimi('1.125', '6.150,00'), '6918.75');
  assert.equal(birimCarpimi('163.6', '6150'), '1006140.00');
  assert.equal(birimCarpimi('163,6', '6.150,0000'), '1006140.00');
  assert.equal(birimCarpimi('174,3', '6150'), '1071945.00');
  assert.equal(birimCarpimi('157.1', '6150.0000'), '966165.00');
  assert.equal(birimCarpimi('163,6', '6.150'), '1006140.00');
  assert.equal(birimCarpimi('2', '6150.5'), '12301.00');
  assert.equal(birimCarpimi('1', '0,005'), '0.01');
  assert.equal(birimCarpimi('3', '0.0049'), '0.01');
  assert.equal(birimCarpimi('', '6150'), null);
  assert.equal(birimCarpimi('2', 'abc'), null);
});

test('hazır ibare: tarih, birim ve birim kıymet yerine konur, boş yerler düzenlenebilir kalır', () => {
  const m = hazirIbare('altin', { tarih: '2026-12-21', birim: 'gram', birimKiymet: '6.150,0000' });
  assert.match(m, /^21\.12\.2026 tarih ve …… sayılı tutanağa istinaden/);
  assert.match(m, /24 ayar altının 1 gram fiyatı 6\.150,0000 TL/);
  assert.match(hazirIbare('altin'), /^…\/…\/…… tarih/);
  assert.match(hazirIbare('birim', { birim: 'kg', birimKiymet: '12,50' }), /1 kg için 12,50 TL/);
});

test('miktar değişince birim kıymetli kalemin kıymeti yeniden çarpılır', async () => {
  const { miktarlaOlcekle } = await import('../kemt/olcek.js');
  const req = { cif: '1006140.00', unitValue: '6150', taxes: {}, complete: false };
  const r = miktarlaOlcekle({ description: 'Altın', quantity: '163.7', unit: 'gram', gtip: '' }, req, '163.6', '163.7', 'İthalat');
  assert.ok(r); assert.equal(r.request.cif, '1006755.00'); assert.equal(r.request.unitValue, '6150');
});

test('havuz: gram birimli altın kaydı ondalık miktarla saklanır ve CIF ile yeniden hesaplanır', async () => {
  const { autoPool, readBank, makeItem, exportBackup, importBackup } = await import('../modules/tax-bank.js');
  const { calculateItem } = await import('../kemt/calculate.js');
  const depo = (() => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; })();
  globalThis.crypto ??= (await import('node:crypto')).webcrypto;
  const row = { description: 'Altın bilezik', gtip: '7113.19.00.00.11', quantity: '163.6', unit: 'gram' };
  const request = { cif: '1006140.00', unitValue: '6.150,0000', standardImport: true, complete: true, taxDate: '2026-12-21',
    taxes: { gv: { rate: '2.5' }, igv: { rate: '47.5' }, otvTotal: { rate: '0' }, kdv: { rate: '20' }, trt: { amount: '0' }, culture: { amount: '0' } } };
  const result = calculateItem(row, request, 'İthalat');
  const r = autoPool('Altın bilezik', row, request, result, depo);
  assert.equal(r.saved, true, r.message);
  const [kayit] = readBank(depo);
  assert.equal(kayit.unit, 'gram'); assert.equal(kayit.unitValue, '6.150,00');
  const yeni = makeItem(kayit, '174.3', '2026-12-21');
  assert.equal(yeni.cif, '1071945,00'); assert.equal(yeni.quantity, '174.3'); assert.equal(yeni.unit, 'gram');
  assert.ok(yeni.value, 'gümrüklenmiş değer hesaplanmalı');
  const yedek = exportBackup(depo);
  const bos = (() => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; })();
  assert.equal(importBackup(yedek, bos).added, 1); assert.equal(readBank(bos)[0].unit, 'gram');
});

test('külçe bedeli: gram × milyem × külçe gram fiyatı', async () => {
  const { kulceBedeli, kulceKodu } = await import('../kemt/birim.js');
  assert.equal(kulceBedeli('1.125', '1000', '100'), '112.50');
  assert.equal(kulceBedeli('10', '916', '4238'), '38820.08');
  assert.equal(kulceBedeli('163,6', '995', '6.150'), '1001109.30');
  assert.equal(kulceBedeli('10', '1001', '4238'), null);
  assert.equal(kulceBedeli('', '916', '4238'), null);
  assert.equal(kulceKodu('7113.19.00.00.11'), true); assert.equal(kulceKodu('7108.12.00.00.12'), false);
});

test('havuz: külçe düşümlü altın kaydı saklanır, yedekten döner ve aynı KDV’yi verir', async () => {
  const { autoPool, readBank, makeItem, exportBackup, importBackup, exportRows, rowsToBackup } = await import('../modules/tax-bank.js');
  const { calculateItem } = await import('../kemt/calculate.js');
  const yeniDepo = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
  const depo = yeniDepo();
  const row = { description: 'Altın bilezik', gtip: '7113.19.00.00.11', quantity: '163.6', unit: 'gram' };
  const request = { cif: '1006140.00', unitValue: '6150', standardImport: true, complete: true, taxDate: '2026-12-21', kulceGram: '163.6', kulceMilyem: '916', kulceFiyat: '6150',
    taxes: { gv: { rate: '2.5' }, igv: { rate: '47.5' }, otvTotal: { rate: '0' }, kdv: { rate: '20' }, trt: { amount: '0' }, culture: { amount: '0' } } };
  const result = calculateItem(row, request, 'İthalat');
  assert.equal(result.fields.kdv, '117517,15');
  const r = autoPool('Altın bilezik', row, request, result, depo);
  assert.equal(r.saved, true, r.message);
  const [kayit] = readBank(depo);
  assert.deepEqual(kayit.kulce, { milyem: '916', fiyat: '6150' });
  assert.equal(makeItem(kayit, '163.6', '2026-12-21').kdv, '117517,15');
  const d2 = yeniDepo(); importBackup(exportBackup(depo), d2); assert.deepEqual(readBank(d2)[0].kulce, { milyem: '916', fiyat: '6150' });
  const d3 = yeniDepo(); importBackup(rowsToBackup(exportRows(depo)), d3); assert.deepEqual(readBank(d3)[0].kulce, { milyem: '916', fiyat: '6150' });
});

test('havuz: ayarı veya fiyatı olmayan eski ziynet aynı tarihte kesin KDV sayılmaz',async()=>{
  const {makeCartItem}=await import('../modules/tax-bank.js');
  const recipe={name:'Eski takı',gtip:'7113.19.00.00.11',date:'2026-12-21',unit:'gram',unitValue:'6.150,00',
    rates:{gv:{rate:'2.5'},igv:{rate:'47.5'},otvTotal:{rate:'0'},kdv:{rate:'20'}}};
  const old=makeCartItem(recipe,'3',recipe.date);
  assert.equal(old.directValue,'18450.00');
  assert.equal(old.cif,undefined);
  assert.equal(old.kdv,undefined);
  assert.equal(old._bankReview.kulceBekliyor,true);
  const verified=makeCartItem({...recipe,valueBasis:'CIF'},'3',recipe.date);
  assert.equal(verified.cif,'18450.00');
  assert.equal(verified.value,undefined);
  const newDate=makeCartItem({...recipe,valueBasis:'CIF',kulce:{milyem:'916',fiyat:'6000'}},'3','2026-12-22');
  assert.equal(newDate.cif,undefined);
  assert.equal(newDate.kdv,undefined);
  assert.equal(newDate._savedCalc,undefined);
});

test('KEMT toplamdan birim kıymet: ondalık miktar, yarım yukarı ve geçersiz giriş',()=>{
  assert.equal(birimBolumu('2,5',165000n),'660,0000');
  assert.equal(birimBolumu('3',10000n),'33,3333');
  assert.equal(birimBolumu('8',1n),'0,0013');
  assert.equal(birimBolumu('0',100n),null);
  assert.equal(birimBolumu('2',null),null);
  assert.equal(birimBolumu('2',0n),'0,0000');
  const values={cif:12000n,fob:10000n,directValue:null};
  assert.deepEqual(birimToplami(values,'İthalat'),['CIF',12000n]);
  assert.deepEqual(birimToplami(values,'İhracat'),['FOB',10000n]);
});
