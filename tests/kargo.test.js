import test from 'node:test';
import assert from 'node:assert/strict';
import { ithalatYolu, ihracatYolu, maktuVergi, maktuOran, atifParcala, atifKaydi, ara, kaynakDenetimi, maddeBul, ISLEMLER } from '../modules/kargo.js';
import { OLAYLAR, TEST } from '../data/kargo/olaylar.js';
import { SORULAR, KATEGORILER } from '../data/kargo/sss.js';
import { ESYA } from '../data/kargo/esya.js';
import { DUZENLEMELER, KATMANLAR, KODLAR } from '../data/kargo/mevzuat.js';
import { metinAnahtari } from '../modules/madde-metni.js';
import { METIN } from '../data/mevzuat-metin.js';

const ith = g => ithalatYolu(g).secenekler.map(s => s.kod);
const ihr = g => ihracatYolu(g).secenekler.map(s => s.kod);
const G = { alici: 'gercek', ticari: false, kiymet: '20', kg: '1', senet: 1 };

test('örnek olaylar karar motoruyla aynı sonucu verir', () => {
  for (const o of OLAYLAR.filter(x => x.girdi)) assert.deepEqual((o.yon === 'ihracat' ? ihr : ith)(o.girdi), o.dogru, o.id);
  for (const o of OLAYLAR) { assert.ok(o.adimlar.length && o.dayanak.length, o.id); if (o.girdi) for (const k of o.secenekler) assert.ok(ISLEMLER[k], o.id + ' ' + k); }
  for (const y of ['ithalat', 'ihracat', 'muayene']) assert.ok(OLAYLAR.filter(o => o.yon === y).length >= 5, y);
});
test('her dayanak ve metindeki her atıf bir maddeye bağlanır; sorularda tekrar ve boş alan yok', () => {
  assert.deepEqual(kaynakDenetimi(SORULAR, OLAYLAR), []);
  assert.equal(new Set(SORULAR.map(s => s.s)).size, SORULAR.length);
  for (const s of SORULAR) for (const k of ['c', 'i', 'm', 'o']) assert.ok(s[k], s.id + ' ' + k);
  assert.deepEqual([...new Set(SORULAR.map(s => s.kat))].sort(), Object.keys(KATEGORILER).sort());
  for (const q of [...TEST.map(t => t.dayanak), ...KODLAR.map(k => k.d)]) assert.ok(!q.includes(':') || atifKaydi(q)?.madde, q);
  for (const q of TEST) assert.equal(new Set([q.d, ...q.y]).size, 4, q.s);
  for (const d of DUZENLEMELER) { assert.ok(KATMANLAR.some(k => k.id === d.katman)); assert.match(d.url, /^https:\/\/(www\.mevzuat|ticaret|www\.resmigazete)\.gov\.tr\//); }
});
test('kanun, karar, tebliğ ve yönetmelik maddelerinin resmî metni kitaplıkta', () => {
  for (const d of DUZENLEMELER.filter(x => ['kanun', 'k5607', 'karar', 'yonetmelik', 'kargo', 'ihryon', 'bitki'].includes(x.id)))
    for (const m of d.maddeler) assert.ok(METIN[metinAnahtari(d.id + ':' + m.no)?.anahtar], d.id + ' ' + m.no);
});

test('genel eşya: gerçek kişide en ucuzu da detaylı beyan; 1500 Avro tam sınırda operatör, üstünde genel ithalat', () => {
  assert.deepEqual(ith({ ...G, tur: 'genel', kiymet: '1' }), ['detayli']);
  assert.deepEqual(ith({ ...G, tur: 'genel', kiymet: '1500' }), ['detayli']);
  assert.deepEqual(ith({ ...G, tur: 'genel', kiymet: '1500,01' }), ['genel']);
  assert.deepEqual(ith({ ...G, tur: 'genel', ticari: true }), ['genel']);
});
test('tüzel kişi: 22 Avro sınırı; üstünde operatör detaylı beyan veremez', () => {
  const t = { ...G, tur: 'genel', alici: 'tuzel' };
  assert.deepEqual(ith({ ...t, kiymet: '22' }), ['bgb-vergi']);
  assert.deepEqual(ith({ ...t, kiymet: '22,01' }), ['genel']);
  assert.deepEqual(ith({ ...t, kiymet: '10', tur: 'ayakkabi' }), ['genel']);
});
test('kitap: 30 kg ve beş taşıma senedi sınırları', () => {
  const k = { ...G, tur: 'kitap' };
  assert.deepEqual(ith({ ...k, kg: '30', senet: 5 }), ['bgb-muaf']);
  assert.deepEqual(ith({ ...k, kg: '30,1' }), ['detayli']);
  assert.deepEqual(ith({ ...k, senet: 6 }), ['detayli', 'iade']);
});
test('şartı sağlanmayan yasak grup teslim edilmez, detaylı beyana da düşmez', () => {
  for (const tur of ESYA.filter(x => x.sartYokGelmez).map(x => x.id)) assert.deepEqual(ith({ ...G, tur, sart: false }), ['gelmez'], tur);
  assert.deepEqual(ith({ ...G, tur: 'bitki', sart: true }), ['detayli']);
});
test('bilinmeyen bilgi olumlu sayılmaz: her türde boş girdi inceleme ister ya da kıymetten bağımsızdır', () => {
  assert.deepEqual(ith({}), ['inceleme']);
  assert.deepEqual(ihr({}), ['inceleme']);
  for (const e of ESYA) { const k = ith({ tur: e.id })[0]; assert.equal(k, { gelmez: 'gelmez', sozlu: 'sozlu', kosulsuz: 'bgb-muaf' }[e.yol] ?? 'inceleme', e.id); }
  for (const alan of ['kiymet', 'kg', 'senet', 'alici', 'ticari', 'sart']) assert.deepEqual(ith({ ...G, tur: 'ilac', sart: true, [alan]: null }), ['inceleme'], alan);
});
test('ihracat: 600 kg ve 30.000 Avro sınırda uygundur, biri aşılırsa normal beyanname', () => {
  const g = { tur: 'genel', kiymet: '30.000', kg: '600' };
  assert.deepEqual(ihr(g), ['ihr-bgb']);
  assert.deepEqual(ihr({ ...g, kg: '600,1' }), ['ihr-detayli']);
  assert.deepEqual(ihr({ ...g, kiymet: '30.000,01' }), ['ihr-detayli']);
  assert.deepEqual(ihr({ ...g, tur: 'izinli', izin: true }), ['ihr-bgb']);
  assert.deepEqual(ihr({ ...g, tur: 'izinli' }), ['ihr-izin']);
  assert.deepEqual(ihr({ ...g, tur: 'yasak' }), ['ihr-olmaz']);
});

test('maktu vergi: oran, navlun, emsal navlun, sınır ve TL', () => {
  assert.deepEqual([maktuOran({ ab: true }), maktuOran({ ab: false }), maktuOran({ ab: true, otv4: true })], [30, 60, 50]);
  const g = { grup: 'ilac', birim: 'Avro', kiymet: '100', navlunDurumu: 'ayri', navlun: '20', kg: '1', ab: true };
  assert.deepEqual([maktuVergi(g).matrah, maktuVergi(g).vergi, maktuVergi(g).vergiTl], ['120.00', '36.00', null]);
  assert.equal(maktuVergi({ ...g, kur: '50' }).vergiTl, '1800.00');
  assert.equal(maktuVergi({ ...g, navlunDurumu: 'belirsiz' }).matrah, '103.00');
  assert.equal(maktuVergi({ ...g, navlunDurumu: 'dahil' }).vergi, '30.00');
  assert.equal(maktuVergi({ ...g, birim: 'TL', kiymet: '5000', navlun: '500', kur: '50' }).matrah, '110.00');
  assert.equal(maktuVergi({ ...g, grup: 'tuzel', kiymet: '21', navlun: '3' }).durum, 'sinirda');
  assert.equal(maktuVergi({ ...g, grup: 'tuzel', kiymet: '23' }).durum, 'disinda');
  assert.equal(maktuVergi({ ...g, kg: '31' }).durum, 'disinda');
  assert.throws(() => maktuVergi({ ...g, birim: 'TL', kur: '' }));
  assert.throws(() => maktuVergi({ ...g, navlunDurumu: '' }));
});
test('atıflar ve arama', () => {
  assert.deepEqual(atifParcala('Bkz. Tebliğ m.10/6 ve Genelge IV/12, Genelge 2023/4.').filter(p => p.ref).map(p => p.ref), ['kargo:m.10/6', 'g22:IV/12', 'g23']);
  assert.deepEqual(atifParcala('Karar m.62/1, 7.1.2026 günü').filter(p => p.ref).map(p => p.ref), ['karar:m.62/1']);
  assert.equal(atifKaydi('karar:m.126').madde.no, 'm.126/1');
  assert.equal(maddeBul('yok:m.1'), null);
  assert.equal(ara('10/10', SORULAR).maddeler[0].ref, 'kargo:m.10/10');
  assert.ok(ara('ayakkabı', SORULAR).sorular.length);
});

test('12193: 1 Ocak sınırı, 30 Avro ve 30 kg; Ar-Ge otomatik tercih veya muafiyet değildir', () => {
  const x = { ...G, tur: 'arge2027', tarih: '2027-01-01', kiymet: '30', kg: '30' };
  const sonuc = g => ithalatYolu(g).secenekler[0];
  assert.match(sonuc({ ...x, tarih:'2026-12-31' }).neden, /yürürlüğe girer/);
  assert.match(sonuc(x).neden, /Bakanlığın eşya\/ithalatçı belirlemeleri/);
  for (const g of [{...x,kiymet:'30,01'}, {...x,kg:'30,01'}, {...x,ticari:true}]) assert.match(sonuc(g).neden, /sağlanmıyor/);
  for (const g of [{...x,kiymet:''}, {...x,kg:''}, {...x,ticari:null}]) assert.match(sonuc(g).neden, /doğrulanmadan/);
  assert.equal(sonuc(x).kod,'inceleme');
  assert.equal(sonuc(x).kodu,undefined);
  assert.equal(sonuc({ ...G,tur:'genel',kiymet:'20',tarih:'2027-01-01' }).kod, 'detayli');
  assert.equal(sonuc({ ...G,tur:'model',sart:true,kiymet:'20',tarih:'2027-01-01' }).kod, 'bgb-muaf');
  assert.equal(maddeBul('ck12193:m.1').duzenleme.url,'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231-11.pdf#page=2');
});

test('12193 m.3: m.126’nın yeni alt bentlerinde otomatik karar yok; 1 Ocak 2027’den itibaren elle inceleme', () => {
  const s = (tur, tarih) => ithalatYolu({ ...G, tur, tarih, kiymet: '20', kg: '1' });
  for (const t of ['2026-12-31', '2027-01-01']) { const r = s('muaf2027', t); assert.equal(r.secenekler[0].kod, 'inceleme'); assert.equal(r.secenekler[0].kodu, undefined); }
  assert.match(s('muaf2027', '2026-12-31').secenekler[0].neden, /1 Ocak 2027’de başlar/);
  assert.match(s('muaf2027', '2027-01-01').secenekler[0].neden, /Elle inceleme gerekir/);
  const uyari = t => s('genel', t).dikkat.some(x => /12193 m\.3/.test(x));
  assert.equal(uyari('2027-01-01'), true); assert.equal(uyari(undefined), true); assert.equal(uyari('2026-12-31'), false);
});
