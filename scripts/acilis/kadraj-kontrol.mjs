// Render sırasında gerçek z-tamponundan ve kamera dönüşümünden üretilen döküm.
// İlk beş sütun kare, tır, gemi, tren, uçak; sonra kamera xyz, bakış xyz, odak.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
export function kadrajKontrol(csv) {
  const frames=csv.trim().split(/\r?\n/).map(s=>s.split(',').map(Number));
  assert.equal(frames.length,300,'300 kare eksiksiz olmalı');
  const stages=[];
  const epsilon=.00008;
  const axes=frames[0].slice(8);
  const velocity=[52/30,.5/30,-7.6/30];
  for(const [i,row] of frames.entries()){
    assert.equal(row.length,12,'kare, 4 araç, 7 kamera sütunu');
    assert.equal(row[0],i,'sıralı kare numarası');
    assert.ok(row.slice(1,5).every(x=>Number.isSafeInteger(x)&&x>=0),'geçerli piksel sayısı');
    assert.ok(row.slice(5).every(Number.isFinite),'geçerli kamera dönüşümü');
    assert.ok(row.slice(8).every((x,j)=>Math.abs(x-axes[j])<epsilon),'kamera açısı ve odak sabit: kare '+i);
    if(i>0) assert.ok(row.slice(5,8).every((x,j)=>Math.abs(x-frames[i-1][j+5]-velocity[j])<epsilon),'kamera hızında sıçrama: kare '+i);
    const visible=row.slice(1,5).map((n,k)=>n>0?String(k):'').join('');
    assert.ok(visible.length<=2,'en çok iki taşıt: kare '+i);
    if(stages.at(-1)?.key===visible)stages.at(-1).last=i;
    else stages.push({key:visible,first:i,last:i});
  }
  assert.deepEqual(stages.map(s=>s.key),['0','01','1','12','2','23','3',''],'doğal, tekrarsız araç geçişi');
  for(const s of stages.filter(s=>s.key.length===2))
    assert.ok(s.last-s.first+1>=6,'ortak kadraj en az 0,20 sn: '+s.key);
  assert.ok(stages.at(-1).first<=264,'logo öncesinde uçak tamamen kadraj dışı');
  return stages;
}
if (process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  console.log(JSON.stringify(kadrajKontrol(readFileSync(process.argv[2],'utf8'))));
}
