import assert from 'node:assert/strict';
import test from 'node:test';
import { PROFILLER, KARARLAR } from '../data/hukuki-guvence.js';
import { kontroller, degerlendir, belgeDenetle, kararKarsilastir } from '../modules/hukuki-guvence.js';

const answers=id=>Object.fromEntries(kontroller(id).map(x=>[x.id,'evet']));
const g=(profilId, extra={})=>degerlendir({profilId,tarih:'2026-12-20',yanitlar:answers(profilId),ictihat:'uygun',...extra});
test('Hukuki güvence: resmî kayıt künyeleri, kapsam ve tekil kontrol kimlikleri', () => {
  assert.equal(PROFILLER.length,16);
  assert.equal(KARARLAR.filter(k=>k.dogrulama==='tam').length,8);
  const official=/^(?:(?:[\w-]+\.)*danistay|(?:[\w-]+\.)*anayasa|(?:[\w-]+\.)*resmigazete|(?:[\w-]+\.)*adalet)\.gov\.tr$/;
  const ids=new Set(KARARLAR.map(x=>x.id));
  assert.equal(ids.size,KARARLAR.length);
  for(const p of PROFILLER){
    assert.equal(new Set(kontroller(p.id).map(x=>x.id)).size,kontroller(p.id).length);
    for(const x of [...p.emsaller,...p.iptal.flatMap(k=>k.kararlar)])assert.ok(ids.has(x),x);
  }
  for(const k of KARARLAR){
    assert.match(new URL(k.url).hostname,official);
    if(k.dogrulama==='tam'){
      assert.match(k.tarih,/^\d{4}-\d{2}-\d{2}$/);
      assert.ok(k.basvuru||(k.esas&&k.karar),k.id);
      for(const f of ['islem','itiraz','degerlendirme','hukum','sonrasi','baglayicilik','ders','sinir'])assert.ok(k[f],k.id+' '+f);
    }
  }
  for(const [id,esas,karar] of [['d-kartus','2022/94','2025/7'],['d-atv','2023/1477','2025/778'],['d-antrepo','2021/4981','2023/4597']]){
    const k=KARARLAR.find(x=>x.id===id);
    assert.deepEqual([k?.esas,k?.karar],[esas,karar]);
  }
});
test('Hukuki güvence: dört durum, eksik bilgi ve doğrulanmamış emsal yeşil değil',()=>{
  assert.equal(g('235-1c').durum,'yesil');
  assert.equal(g('235-1c',{yanitlar:{...answers('235-1c'),'yaniltici-beyan':'hayir'}}).durum,'kirmizi');
  assert.equal(g('235-5',{ictihat:'risk'}).durum,'turuncu');
  assert.equal(g('235-5',{yanitlar:{...answers('235-5'),kiymet:'bilinmiyor'}}).durum,'gri');
  assert.equal(g('238').durum,'gri');
  assert.equal(g('genel').durum,'gri');
  assert.equal(g('uydurma').durum,'gri');
  assert.equal(g('234',{tarih:'2026-02-30'}).durum,'gri');
  assert.equal(g('234',{tarih:'2027-01-01'}).durum,'gri');
});
test('Hukuki güvence: ikincil mevzuat tek dayanaksa engel; AYM öncesi tarih otomatik değil',()=>{
  const x=g('241',{yanitlar:{...answers('241'),'241-kanuni':'hayir'}});
  assert.equal(x.durum,'kirmizi');
  assert.equal(x.engel[0].id,'241-kanuni');
  assert.equal(g('241',{tarih:'2026-06-01'}).durum,'gri');
  assert.equal(g('241',{tarih:'2026-06-02'}).durum,'yesil');
  assert.equal(g('236',{yanitlar:{...answers('236'),'236-olgu':'hayir'}}).durum,'kirmizi');
});
test('Hukuki güvence: belge taraması olgu üretmez, emsal adayı kıyaslanmaz',()=>{
  assert.equal(belgeDenetle('').every(x=>x.durum==='iz-yok'),true);
  const privateText='Beyanname ve muayene tutanağı. Gizli özel metin: abcde-xyz. GK m.235/1-c.';
  const r=belgeDenetle(privateText);
  assert.equal(r.find(x=>x.id==='dayanak').durum,'iz-var');
  assert.equal(r.find(x=>x.id==='teblig').durum,'iz-yok');
  assert.ok(!JSON.stringify(r).includes('abcde-xyz'));
  assert.equal(kararKarsilastir('d-kartus','uyap-tasit-aday').length,0);
  assert.ok(kararKarsilastir('d-kartus','d-atv').some(x=>x.ad.includes('hükmü')));
});
