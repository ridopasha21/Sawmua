import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';
import { toplamdanCif } from '../modules/cif-onhesap.js';
import { asTl, cents } from '../kemt/model.js';

const girdi = { ...bosGirdi('2026-12-22'), gtip: '8516.32.00.00.11' };
test('1.500 TL hedef: gerçek ileri motoru aynı kuruşa döner ve ana girdi değişmez', () => {
  const g = { ...girdi, esas: 'FOB', doviz: 'EUR', giris: 'birim', kiymet: '85', kur: '50', miktar: '2' };
  const snap = JSON.stringify(g);
  const s = toplamdanCif(g, '1.500,00', kalemHesapla);
  assert.deepEqual([s.cif, s.toplamVergi, s.gerceklesen, s.fark], [88282n, 61718n, 150000n, 0n]);
  assert.equal(kalemHesapla({...girdi, miktar:'2', kiymet:asTl(s.cif)}).deger, s.hedef);
  assert.equal(JSON.stringify(g), snap);
});

const sabit = (x, temel=0n) => {
  const c = cents(x.kiymet), v = temel + (c + 2n) / 5n;
  return { tamam: true, cif:c, deger:c+v, toplam:v, satirlar:[{ad:'KDV',tutar:v}] };
};
test('kuruşla eşleşme yoksa iki komşudan en yakını seçilir; eşit farkta hedef aşılmaz', () => {
  const s = toplamdanCif(girdi,'0,03',sabit);
  assert.deepEqual([s.cif,s.gerceklesen,s.fark],[2n,2n,-1n]);
});
test('sabit vergi tek başına hedefi aşıyorsa pozitif CIF uydurulmaz', () => {
  assert.throws(() => toplamdanCif(girdi,'500',x=>sabit(x,100000n)),/en düşük toplamın altında/);
});
test('bilinmeyen kültür kesintisi, geçici oran, geçersiz tarih veya 235/3 için tahmin verilmez', () => {
  assert.throws(()=>toplamdanCif({...girdi,gtip:'8517.13.00.00.00',elle:{gv:{tutar:'0'},igv:{tutar:'0'},trt:{tutar:'0'},otvTotal:{tutar:'0'},kdv:{oran:'20'}}}, '1500', kalemHesapla),/eksik girdileri.*Kültür/);
  assert.throws(()=>toplamdanCif({...girdi,ikiKat:true}, '1500', kalemHesapla),/235\/3/);
  assert.throws(()=>toplamdanCif({...girdi,gecenYil:true}, '1500', kalemHesapla),/Geçen yıl/);
  assert.throws(()=>toplamdanCif({...girdi,tarih:'2026-02-30'}, '1500', kalemHesapla),/tarihi/);
  assert.throws(()=>toplamdanCif(girdi, '0', kalemHesapla),/sıfırdan büyük/);
});
test('ters arama sırasında azalan toplam algılanır', () => {
  assert.throws(()=>toplamdanCif(girdi, '20', x=>{
    const c=cents(x.kiymet), d=2000n-c;
    return {tamam:true,cif:c,deger:d,toplam:d-c,satirlar:[]};
  }),/düzenli artmıyor/);
});
