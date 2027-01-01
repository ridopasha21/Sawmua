import test from 'node:test';
import assert from 'node:assert/strict';
import { SANAYI_KONTENJAN } from '../data/sanayi-kontenjan.js';
import { sanayiBul, kontenjanSatiri } from '../modules/kontenjan.js';
import { onlemOzeti, onlemFarki } from '../modules/takip.js';
const by=(kod,tarih,no)=>sanayiBul(kod,tarih).filter(r=>r.kararNo===no);
test('12206 Ek-1: 8 kayıt, tarih ve miktar, GV',()=>{
  const r=SANAYI_KONTENJAN.filter(r=>r.kararNo===12206);
  assert.equal(r.length,12);
  assert.deepEqual(by('292145000000','2027-01-01',12206).map(x=>x.miktar),['160.000','105.000']);
  assert.equal(by('292145000000','2026-12-31',12206).length,0);
  assert.equal(by('292145000000','2027-12-31',12206).length,2);
  assert.equal(by('292145000000','2028-01-01',12206).length,0);
  assert.ok(r.every(x=>x.karar.vergi==='GV' && x.birim==='Kg' && x.oran==='0'));
});
test('12206 Ek-2: 16 Şubat sınırı; eski 10792 son gün korunur',()=>{
  assert.equal(by('271220900000','2027-02-15',12206).length,0);
  assert.equal(by('271220900000','2027-02-15',10792).length,1);
  assert.equal(by('271220900000','2027-02-16',10792).length,0);
  assert.equal(by('271220900000','2027-02-16',12206)[0].miktar,'10.000.000');
});
test('12207: ortak 8 milyon m², üç kod, İGV (GV değil), tarih',()=>{
  const rows = SANAYI_KONTENJAN.filter(r=>r.kararNo===12207);
  assert.equal(rows.length,1);
  assert.equal(rows[0].kodlar.length,3);
  for (const k of ['590310909000','590320909000','590390999000']) {
    assert.equal(by(k,'2026-12-31',12207).length,0);
    assert.equal(by(k,'2026-12-31',10794).length,1);
    const r=by(k,'2027-01-01',12207)[0];
    assert.equal(r.karar.vergi,'İGV'); assert.equal(r.miktar,'8.000.000'); assert.equal(r.birim,'m²');
    assert.match(r.karar.kosul,/ortak kontenjan/);
    assert.equal(by(k,'2028-01-01',12207).length,0);
    assert.match(kontenjanSatiri(null,k,null,'2027-01-01').liste[0],/İGV %0.*ortak/);
  }
});
test('2027 tamamlanmamış listede “yok” denmez; doğrulanmış yeni satır korunur',()=>{
  const v={meta:{kaynak:'eski',url:'https://ticaret.gov.tr'},kararlar:[]};
  assert.equal(kontenjanSatiri(v,'851632000019',null,'2026-12-31').durum,'yok');
  assert.equal(kontenjanSatiri(v,'851632000019',null,'2027-01-01').durum,'bilgi');
  assert.equal(kontenjanSatiri(v,'590310909000',null,'2027-01-01').durum,'var');
  assert.match(kontenjanSatiri(v,'590310909000',null,'2027-01-01').metin,/tam aktarılmadı/);
});


test('Takip: gelecekteki sanayi kontenjanı geçmişe taşınmaz; kısmi yeni dönem fark üretmez', () => {
  const veri = { kontenjan: { meta: { kaynak: 'eski' }, kararlar: [] } };
  const eski = onlemOzeti('590310909000', '2026-12-31', veri);
  assert.equal(eski.kota.length, 1);
  assert.match(eski.kota[0], /31\.12\.2026/);
  assert.equal(onlemOzeti('292145000000', '2026-12-31', veri).kota.some(x => x.includes('160.000')), false);
  const yeni = onlemOzeti('590310909000', '2027-01-01', veri);
  assert.equal(yeni.kota, null);
  assert.equal(onlemFarki(eski, yeni).some(x => x.id === 'kota'), false);
});
