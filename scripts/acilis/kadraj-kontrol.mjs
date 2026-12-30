// Render sırasında gerçek z-tamponundan ve kamera dönüşümünden üretilen döküm.
// İlk beş sütun kare, tır, gemi, tren, uçak; sonra kamera xyz, bakış xyz, odak.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const cuts=[63,129,189];
export function kadrajKontrol(csv) {
  const frames=csv.trim().split(/\r?\n/).map(s=>s.split(',').map(Number));
  assert.equal(frames.length,300,'300 kare eksiksiz olmalı');
  const stages=[], axes=frames[0].slice(8);
  const epsilon=.00008;
  for(const [i,row] of frames.entries()){
    assert.equal(row.length,12,'kare, 4 araç, 7 kamera sütunu');
    assert.equal(row[0],i,'sıralı kare numarası');
    assert.ok(row.slice(1,5).every(x=>Number.isSafeInteger(x)&&x>=0),'geçerli piksel sayısı');
    assert.ok(row.slice(5).every(Number.isFinite),'geçerli kamera dönüşümü');
    assert.ok(row.slice(8).every((x,j)=>Math.abs(x-axes[j])<epsilon),'kamera açısı ve odak eşleşmeli: kare '+i);
    if(i>0&&!cuts.includes(i)){
      const delta=row.slice(5,8).map((x,j)=>x-frames[i-1][j+5]);
      assert.ok(Math.hypot(...delta)<9,'çekim içinde kamera sıçraması: kare '+i);
      if(i>1&&!cuts.includes(i-1)){
        const old=frames[i-1].slice(5,8).map((x,j)=>x-frames[i-2][j+5]);
        assert.ok(Math.hypot(...delta.map((x,j)=>x-old[j]))<.25,'çekim içinde hız sıçraması: kare '+i);
      }
    }
    const visible=row.slice(1,5).map((n,k)=>n>0?String(k):'').join('');
    assert.ok(visible.length<=1,'anlık kesmede aynı anda en çok bir taşıt: kare '+i);
    if(stages.at(-1)?.key===visible)stages.at(-1).last=i;
    else stages.push({key:visible,first:i,last:i});
  }
  assert.deepEqual(stages.map(s=>s.key),['0','1','2','3',''],'araç geçişi tek karede ve tekrarsız');
  assert.deepEqual(stages.slice(1,4).map(s=>s.first),cuts,'kesme kareleri 63, 129, 189');
  assert.ok(stages.at(-1).first<=264,'logo öncesinde uçak tamamen kadraj dışı');
  return stages;
}
if (process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  console.log(JSON.stringify(kadrajKontrol(readFileSync(process.argv[2],'utf8'))));
}
