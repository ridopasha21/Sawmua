import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAKINE_2027 } from '../data/ugd-makine-2027.js';
import { ugd2027Bul, ugd2027Satiri } from '../modules/ugd-2027.js';

const bul = (kod,t='2027-01-01') => ugd2027Bul(kod,t).find(x=>x.no==='2027/32');
const oku = (kod,t) => bul(kod,t).detay.join(' ');

test('2027/32 · tam liste ve iki bildirim yazısı',()=>{
  assert.equal(new Set(MAKINE_2027.map(r=>r[0])).size,310);
  const yazilar=[];
  for (const [i,[k,ek,n]] of MAKINE_2027.entries()) {
    assert.equal(ek,i<18?'A':'B');
    assert.equal(n,i<18?i+1:i-17);
    assert.ok(bul(k).kosul.startsWith('Ek-2/'+ek+', sıra '+n+' ·'));
    const t=oku(k);
    assert.doesNotMatch(t,/undefined/);
    assert.match(t,/İçten yanmalı motor varsa/);
    assert.equal(t.includes('Ön izin başvurusu yapılmaz'),ek==='B');
    assert.equal(t.includes('A.TR dahil bu üç durumda ön izin yine alınır'),ek==='A');
    if(t.includes('bildirim yazısı')) yazilar.push(k);
  }
  assert.deepEqual(yazilar,['842230000011','847989979014']);
});

test('2027/32 · istisnalar, kullanım, dipnotlar ve başvuru aşamaları',()=>{
  assert.match(oku('841480199000'),/yalnız 350 kW altı/);
  assert.doesNotMatch(oku('841480229019'),/350 kW/);
  assert.match(bul('841480229019').kosul,/motorlu kara taşıtlarında kullanılanlar hariç/);
  assert.match(oku('841350619000'),/Ek-3\/2–6.*Ek-3\/1 belgesini.*Ek-3\/1, 2, 6/);
  assert.match(oku('842230000011'),/Ek-3\/1 ve 2 belgelerini/);
  assert.doesNotMatch(oku('842230000011'),/Müşavirliği|Ek-3\/1, 2, 6/);
  assert.match(oku('842230000011'),/kendi ihtiyacında.*yıl sonuna.*riskle fiili denetim/);
  assert.match(oku('842230000011'),/Hariçte İşleme.*kapsam dışıdır/);
  assert.match(bul('843810900000').kosul,/yalnız hamur yoğurma/);
  assert.equal(bul('842230000010'),undefined);
});

test('2027/32 · tarih başvuru ve talep yerine geçmez, diğer tebliğ korunur',()=>{
  for (const k of ['842230000011','847989979014']) {
    for (const t of ['2026-12-31','2028-01-01']) assert.equal(bul(k,t),undefined);
    const son=oku(k,'2027-02-28');
    assert.match(son,/geçişte de zorunludur.*28.02.2027 dahil TAREKS başvurusu ve ithalatçı talebiyle/);
    assert.doesNotMatch(son,/süre doldu/);
    assert.match(oku(k,'2027-03-01'),/Yeni başvurular için süre doldu/);
  }
  const kart=ugd2027Satiri('841510100000','2027-01-01');
  for(const no of ['2027/6','2027/32']) assert.ok(kart.kaynaklar.some(k=>k.ad.startsWith(no+' ')));
});

test('2027/32 · RG M4-51 s.16–17 madde adları',()=>{
  for (const [kod,kosul] of [
    ['845819000000', 'Ek-2/B, sıra 144 · Diğerleri'],
    ['845891200000', 'Ek-2/B, sıra 145 · Tornalama merkezleri (Metal işlemeye mahsus nümerik kontrollü tornalama merkezleri; yatay olanlar hariç)'],
    ['845891800000', 'Ek-2/B, sıra 146 · Diğerleri'],
    ['845899000000', 'Ek-2/B, sıra 147 · Diğerleri (Metal işlemeye mahsus diğer torna tezgahları; nümerik kontrollü olanlar hariç)'],
    ['845910000000', 'Ek-2/B, sıra 148 · Kızaklı işlem üniteleri'],
  ]) assert.equal(bul(kod).kosul,kosul);
});
