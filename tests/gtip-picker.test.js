import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gtipPrefix,gtipDisplay,suggestions,treeSuggestions,headingSuggestions} from '../modules/gtip-picker.js';
const shard = digit => JSON.parse(readFileSync(new URL('../data/tgtc/'+digit+'.json',import.meta.url)));
test('noktalı arama ve baştaki sıfır korunur',()=>{
  assert.equal(gtipPrefix(' 09.02 '),'0902');
  assert.equal(gtipDisplay('090210000000'),'0902.10.00.00.00');
  for(const x of ['8516x','1234567890123','-12','']) assert.equal(gtipPrefix(x),'');
});
test('8516.32 için aynı başlangıca sahip üç ayrı kod ve açıklama',()=>{
  const rows=suggestions(shard(8),'851632');
  assert.deepEqual(rows.map(r=>gtipDisplay(r[0])),['8516.32.00.00.11','8516.32.00.00.12','8516.32.00.00.19']);
  assert.match(rows[0][1],/Saç kıvırma/);
  assert.match(rows[2][2],/Berber/);
  assert.equal(suggestions(rows,'851632000019').length,1);
});
test('çay aramasında kısıtlaması, eksik eşleşme ve numara biçimi',()=>{
  assert.equal(suggestions(shard(0),'0',code=>code.startsWith('0902')).length,4);
  assert.equal(suggestions(shard(0),'0901',code=>code.startsWith('0902')).length,0);
  const all=Array.from({length:10},(_,i)=>shard(i)).flat();
  assert.equal(new Set(all.map(r=>r[0])).size,15768);
  assert.ok(all.every(([code,name])=>/^\d{12}$/.test(code)&&name));
});

test('KEMT: 6205 / 6205.20 başlık, yalnız üç 12 haneli pamuklu gömlek önerisi',()=>{
  const tree=JSON.parse(readFileSync(new URL('../data/tarife/agac/62.json',import.meta.url))).satirlar;
  const options=treeSuggestions(tree,'620520');
  assert.deepEqual(options.map(r=>gtipDisplay(r[0])),['6205.20.00.00.12','6205.20.00.00.13','6205.20.00.00.18']);
  assert.deepEqual(options[0][3].map(x=>gtipDisplay(x.code)),['6205','6205.20']);
  assert.match(options[0][3][0].description,/gömlek/);
  assert.match(options[0][3][1].description,/Pamuktan/);
  const others=treeSuggestions(tree,'620590800018')[0];
  assert.ok(others[3].some(x=>x.code===''&&/Diğerleri/.test(x.description)));
});

test('KEMT: tıklanan başlığın altındaki bütün 12 haneli kodlar döner, üst başlık yinelenmez',()=>{
  const tree=JSON.parse(readFileSync(new URL('../data/tarife/agac/62.json',import.meta.url))).satirlar;
  const heading=treeSuggestions(tree,'620520')[0][3][1];
  const rows=headingSuggestions(tree,heading.id);
  assert.deepEqual(rows.map(r=>r[0]),['620520000012','620520000013','620520000018']);
  assert.ok(rows.every(r=>r[3][0].code==='620520'));
  assert.deepEqual(headingSuggestions(tree,-1),[]);
});
