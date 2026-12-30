import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kadrajKontrol } from '../scripts/acilis/kadraj-kontrol.mjs';

const oku=ad=>readFileSync(new URL('../docs/acilis-kadraj-'+ad+'.csv',import.meta.url),'utf8');
for(const ad of ['yatay','dikey']) test('Sinematik '+ad+': üç tek karelik kesme ve araçsız logo finali',()=>{
  const stages=kadrajKontrol(oku(ad));
  assert.equal(stages.length,5);
  assert.deepEqual(stages.slice(1,4).map(s=>s.first),[63,129,189]);
});
test('Kadraj denetimi ikinci taşıtı ve yeniden belirme hatasını yakalar',()=>{
  const rows=oku('yatay').trim().split(/\r?\n/);
  const a=rows.slice(), b=rows.slice();
  const row=a[40].split(',');row[2]='1';a[40]=row.join(',');
  assert.throws(()=>kadrajKontrol(a.join('\n')),/en çok bir/);
  const last=b.findIndex((r,i)=>i>0&&r.split(',').slice(1,5).every(x=>Number(x)===0));
  const tail=b[last+1].split(',');tail[1]='1';b[last+1]=tail.join(',');
  assert.throws(()=>kadrajKontrol(b.join('\n')),/araç geçişi/);
});
test('Sabit çekim içinde kamera hızı, bakış açısı veya odak sıçraması reddedilir',()=>{
  const rows=oku('yatay').trim().split(/\r?\n/);
  for(const [column,pattern] of [[5,/hız sıçraması/],[8,/açısı ve odak eşleşmeli/],[11,/açısı ve odak eşleşmeli/]]){
    const copy=rows.slice(), row=copy[90].split(',');
    row[column]=String(Number(row[column])+.5);
    copy[90]=row.join(',');
    assert.throws(()=>kadrajKontrol(copy.join('\n')),pattern);
  }
});
