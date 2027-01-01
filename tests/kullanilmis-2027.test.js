import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TGTC_KODLARI } from '../data/tgtc-kodlari.js';
import { kullanilmisBul, kullanilmisSatiri } from '../modules/kullanilmis.js';
import { degerlendir, istisnalar, listeOzeti, sorular } from '../modules/kullanilmis-rehber.js';
import { digerSatirlar } from '../modules/vergi-onlem.js';

const oku = ek => JSON.parse(readFileSync(new URL('../data/gumruk/kullanilmis'+ek+'.json',import.meta.url)));
const eski = oku(''), veri = oku('-2027');
const tarih = '2027-01-01';
const cetvel = new Set(TGTC_KODLARI.split('|').flatMap(g => {
  const [k,s] = g.split(':');
  return s.split(',').map(x => k+x);
}));

test('2027 Ek-1 31 sayfa, 1338 benzersiz tam kod ve hücre sayıları', () => {
  const rows = veri.satirlar;
  assert.equal(rows.length,1338);
  assert.equal(new Set(rows.map(x=>x[0])).size,1338);
  assert.deepEqual([2,3,4,5,7].map(i=>rows.filter(x=>x[i]).length),[729,592,46,594,96]);
  for (const [i,[kod,dip,g,s,d,k,b,y,p]] of rows.entries()) {
    assert.ok(cetvel.has(kod),kod);
    assert.equal(p,4+Math.floor((i+1)/44));
    assert.equal(Boolean(k),Boolean(b));
    assert.equal(Boolean(y),dip.includes('b'));
    assert.equal(kullanilmisBul(veri,kod).eski,null);
    assert.equal(kullanilmisSatiri(veri,kod).durum,g||s||d?'var':'bilgi');
  }
});
test('İşaretsiz satır veya geçersiz kodda izin türü üretilmez', () => {
  for (const k of ['392690979024','392690979025','392690979026','851762009000','1234']) {
    const a=degerlendir(veri,k,tarih);
    assert.equal(a.izin,undefined);
    assert.match(a.baslik,/Doğrulanmadı/);
    assert.equal(listeOzeti(veri,k),'Doğrulanmadı');
  }
  assert.equal(degerlendir(veri,'842952100000',tarih).izin,'0962');
});
test('Dişli kutusu ç dipnotu tek eşyanın 15 ton sınırında değişir ve eski İHA koşulu taşınmaz', () => {
  const kod='848340519029';
  const hesap=agirlik=>degerlendir(veri,kod,tarih,{tesvik:'hayir',agirlik,adet:'2'}).asgari.toplam;
  assert.equal(hesap('14999'),14999n*25n*2000n);
  assert.equal(hesap('15000'),15000n*15n*2000n);
  assert.equal(degerlendir(eski,kod,'2026-12-31',{tesvik:'hayir',agirlik:'15000'}).asgari.toplam,375000000n);
  assert.deepEqual(sorular(kullanilmisBul(veri,'880622100000'),{amac:'evet'}),['amac']);
  assert.ok(sorular(kullanilmisBul(eski,'880622100000'),{amac:'evet'}).includes('hafif'));
});
test('Dönem, geçiş, yaş ve kademeli kıymet',()=>{
  const k='843351000029';
  const satir=t=>digerSatirlar(k,t,{kullanilmis:veri}).find(x=>x.id==='kullanilmis');
  assert.equal(satir(tarih).durum,'var');
  assert.equal(satir('2026-12-31').durum,'bilgi');
  assert.match(istisnalar(veri).join(' '),/31.12.2026.*15.02.2027.*lehe/);
  assert.equal(degerlendir(veri,k,tarih,{uretim:'2016',tesvik:'evet'}).durum,'olmaz');
  assert.equal(degerlendir(veri,k,tarih,{uretim:'2017',tesvik:'evet'}).durum,'basvur');
  assert.equal(degerlendir(veri,'842641001000',tarih,{tesvik:'hayir',agirlik:'110000'}).asgari.toplam,770000000n);
});

test('Takip listesinde işaretsiz grup ve özel kıymet ayrı gösterilir',async()=>{
  const {onlemOzeti}=await import('../modules/takip.js');
  const takip=k=>onlemOzeti(k,tarih,{kullanilmis:veri}).kullanilmis.join(' ');
  assert.match(takip('392690979025'),/Doğrulanmadı/);
  assert.match(takip('848340519029'),/15 ton ve üzerinde 15/);
  assert.match(takip('852581000000'),/Uygunluk yazısıyla kıymet aranmaz/);
});
