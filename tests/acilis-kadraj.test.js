import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kadrajKontrol } from '../scripts/acilis/kadraj-kontrol.mjs';

const oku=ad=>readFileSync(new URL('../docs/acilis-kadraj-'+ad+'.csv',import.meta.url),'utf8');
for(const ad of ['yatay','dikey']) test('Sinematik '+ad+': en çok iki araç, üç devir ve logosuz araçsız son kadraj',()=>{
  const stages=kadrajKontrol(oku(ad));
  assert.equal(stages.length,8);
});
test('Kadraj denetimi üçüncü araç ve yeniden belirme hatasını yakalar',()=>{
  const rows=oku('yatay').trim().split(/\r?\n/);
  const a=rows.slice(), b=rows.slice();
  const overlap=a.findIndex(r=>r.split(',').slice(1).filter(x=>Number(x)>0).length===2);
  const row=a[overlap].split(',');
  row[row.findIndex((x,i)=>i>0&&Number(x)===0)]='1';a[overlap]=row.join(',');
  assert.throws(()=>kadrajKontrol(a.join('\n')),/en çok iki/);
  const last=b.findIndex((r,i)=>i>0&&r.split(',').slice(1).every(x=>Number(x)===0));
  const tail=b[last+1].split(',');tail[1]='1';b[last+1]=tail.join(',');
  assert.throws(()=>kadrajKontrol(b.join('\n')),/bayrak yarışı/);
});
