// Render sırasında gerçek z-tamponundan üretilen kadraj dökümünü doğrula.
// Dört sütun tır, gemi, tren, uçaktır. Sıfırdan büyük tek piksel bile görünür sayılır.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
export function kadrajKontrol(csv) {
  const frames=csv.trim().split(/\r?\n/).map(s=>s.split(',').map(Number));
  assert.equal(frames.length,222,'222 kare eksiksiz olmalı');
  const stages=[];
  for(const [i,row] of frames.entries()){
    assert.equal(row.length,5,'kare ve 4 araç sütunu');
    assert.equal(row[0],i,'sıralı kare numarası');
    assert.ok(row.slice(1).every(x=>Number.isSafeInteger(x)&&x>=0),'geçerli piksel sayısı');
    const visible=row.slice(1).map((n,k)=>n>0?String(k):'').join('');
    assert.ok(visible.length<=2,'en çok iki taşıt: kare '+i);
    if(stages.at(-1)?.key===visible)stages.at(-1).last=i;
    else stages.push({key:visible,first:i,last:i});
  }
  assert.deepEqual(stages.map(s=>s.key),['0','01','1','12','2','23','3',''],'bağlantılı, tekrarsız bayrak yarışı');
  for(const s of stages.filter(s=>s.key.length===2)){
    const count=s.last-s.first+1;
    assert.ok(count>=6&&count<=45,'geçiş 0,20–1,50 sn: '+s.key);
  }
  assert.ok(stages.at(-1).first<=196,'logo öncesinde uçak tamamen kadraj dışı');
  return stages;
}
if (process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  console.log(JSON.stringify(kadrajKontrol(readFileSync(process.argv[2],'utf8'))));
}
