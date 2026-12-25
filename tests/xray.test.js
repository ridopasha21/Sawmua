import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import { ESYA, KATEGORI, SENARYO } from '../data/xray/esyalar.js';
import { MODEL } from '../data/xray/modeller.js';
import { donusum, izdusur, Kurucu, MALZEME, renkTablosu, sinif } from '../modules/xray-motor.js';
import { bavulKur, DER, dokunulan, esya, GEN, hat, SEVIYE, tohumla } from '../modules/xray-bavul.js';
import { adCoz, cevapla, esyaPuani, kararPuani, kartBilgisi, rapor, secenekler } from '../modules/xray-oyun.js';
import { EN_AZ, HEDIYE, MIKTAR, miktarKarari, muafiyetKur } from '../modules/xray-muafiyet.js';
import { EK9, GRUPLAR } from '../data/yolcu/esya.js';

const poz = JSON.parse(readFileSync(new URL('../data/tarife/oyun-pozisyon.json', import.meta.url))), svg = readFileSync(new URL('../oyunlar/gorsel.svg', import.meta.url), 'utf8');
// Bavul kurmak testin en uzun işi: 24 bavul işlemci çekirdeklerine bölünür (tests/xray-isci.js).
const bavul = { kolay: [], orta: [], zor: [] }, isler = Object.keys(bavul).flatMap(s => Array.from({ length: 8 }, (_, i) => [s, i])).reverse();
await Promise.all(Array.from({ length: Math.min(8, availableParallelism()) }, () => new Promise((bitti, hata) => {
  const w = new Worker(new URL('./xray-isci.js', import.meta.url)), sonraki = () => { const is = isler.pop(); if (is) w.postMessage(is); else { bitti(); w.terminate(); } };
  w.on('message', ([s, i, b]) => { bavul[s][i] = b; sonraki(); }); w.on('error', hata); w.on('exit', k => hata(new Error('işçi kapandı: ' + k))); sonraki();
})));
const hepsi = Object.values(bavul).flat();

test('X-ray motoru: kalınlık doğru, oyuk düşülür, koyuluk kalınlıkla artar', () => {
  const p = new Kurucu(tohumla(1)); p.kutu(4, 4, 2, 0, 0, 0, 'sivi').kutu(2, 2, 1, 0, 0, 0, 'sivi', { k: -1 }); const z = izdusur(p.kati, donusum(), 'ust', 20), at = (x, y) => z.L[(y * 20 - z.y | 0) * z.w + (x * 20 - z.x | 0)] / MALZEME.sivi[0];
  assert.ok(Math.abs(at(1.6, 1.6) - 2) < 1e-3); assert.ok(Math.abs(at(.2, .2) - 1) < 1e-3);
  const k = new Kurucu(tohumla(1)); k.yumru(2, 2, 2, 0, 0, 0, 'celik'); const y = izdusur(k.kati, donusum({ rx: .7, rz: 1.1 }), 'yan', 20); let t = 0; for (const v of y.H) t += v; assert.ok(Math.abs(t / 400 / MALZEME.celik[1] / (4 / 3 * Math.PI * 8) - 1) < .03);
  const tab = renkTablosu(), kirmizi = k => tab[k] & 255; assert.ok(kirmizi(100) > kirmizi(500) && kirmizi(500) > kirmizi(1000));
});
test('X-ray motoru: organik turuncu, metal mavi sınıfa düşer; ayarlar görüntüyü gerçekten değiştirir', () => {
  const m = ad => Math.round((MALZEME[ad][0] / MALZEME[ad][1] - 1.1) * 32), s = ad => sinif(Math.max(0, Math.min(63, m(ad)))); for (const a of ['sivi', 'kumas', 'plastik', 'gida']) assert.ok(s(a)[0] > .9, a); for (const a of ['celik', 'bakir', 'pirinc']) assert.ok(s(a)[2] > .9, a); for (const a of ['cam', 'aluminyum']) assert.ok(s(a)[1] > .5, a);
  const i = m('celik') > 63 ? 63 * 1024 + 400 : m('celik') * 1024 + 400, temel = renkTablosu()[i]; for (const d of [{ parlak: 40 }, { kontrast: 60 }, { negatif: true }, { renk: 'b' }, { renk: 'gri' }, { vurgu: 'organik' }]) assert.notEqual(renkTablosu(d)[i], temel, JSON.stringify(d)); assert.equal(renkTablosu({ vurgu: 'metal' })[i], temel);
});
test('Eşya havuzu: her eşyanın modeli, bilgisi ve bağları tam', () => {
  assert.deepEqual(new Set(ESYA.map(e => e.id)), new Set(Object.keys(MODEL))); assert.ok(ESYA.length >= 80); assert.equal(new Set(ESYA.map(e => e.ad)).size, ESYA.length);
  for (const e of ESYA) {
    assert.ok(KATEGORI[e.kat] && e.ozellik && e.kullanim && e.fark, e.id); for (const b of e.benzer) assert.ok(esya[b] && b !== e.id, e.id + ': ' + b); assert.ok(e.poz ? poz[e.poz] : e.pozNot || e.kat === 'elektronik', e.id + ' pozisyon'); if (e.ek9) assert.ok(EK9.some(x => x.id === e.ek9), e.id); if (e.grup) assert.ok(GRUPLAR.some(x => x.id === e.grup), e.id); if (e.gorsel) assert.ok(svg.includes(`id="${e.gorsel}"`), e.id + ' çizim');
    const k = kartBilgisi(e.id, poz); assert.ok(k.belirsiz && k.tarife && k.gumruk.length, e.id + ' kart'); assert.ok(!e.poz || /tarife tespiti yapılmaz/.test(k.tarife)); assert.ok(!e.ozellik.toLocaleLowerCase('tr').includes(e.ad.toLocaleLowerCase('tr')), e.id + ': ipucu adı söylüyor');
  }
  for (const s of SENARYO) for (const i of s.agir.split(' ')) assert.ok(esya[i], s.id + ': ' + i); for (const k of Object.keys(KATEGORI)) assert.ok(ESYA.filter(e => e.kat === k).length >= 5, k);
});
test('Serbest cevap: eş anlamlı, halk dilindeki ad, süslü ad ve küçük yazım yanlışı kabul edilir', () => {
  for (const [m, id] of [['laptop', 'laptop'], ['DİZÜSTÜ BİLGİSAYAR', 'laptop'], ['siyah cep telefonu', 'telefon'], ['cep telofonu', 'telefon'], ['bence bu bir fön makinesi', 'fon'], ['Hard disk', 'harddisk'], ['İngiliz anahtarı', 'anahtartakimi'], ['mermi', 'fisek'], ['Power Bank', 'powerbank'], ['tornavidalar', 'tornavida'], ['kol saati', 'kolsaati'], ['altın yüzük', 'yuzuk'], ['matkab', 'matkap']]) assert.equal(cevapla(m, [id]).durum, 'dogru', m);
  for (const e of ESYA) { assert.equal(cevapla(e.ad, [e.id]).durum, 'dogru', e.ad); for (const k of e.kabul) assert.equal(cevapla(k, [e.id]).durum, 'dogru', k); }
  for (const [m, id] of [['telefon kılıfı', 'telefon'], ['kitap', 'tablet'], ['makas', 'pense'], ['bardak', 'termos'], ['x', 'kolye']]) assert.equal(cevapla(m, [id]).durum, 'yanlis', m);
  assert.equal(cevapla('  ', ['kolye']).durum, 'bos'); assert.equal(cevapla('elektronik cihaz', ['fare']).durum, 'genel'); assert.equal(cevapla('elektronik cihaz', ['kolye']).durum, 'yanlis'); assert.equal(cevapla('ruj', ['kolye', 'ruj']).id, 'ruj'); assert.equal(adCoz('').size, 0);
});
test('Seçenekler: beş ayrı ad, biri doğru; aynı noktadaki eşya yanıltıcı olmaz', () => {
  for (const e of ESYA) { const s = secenekler(e.id, 5, tohumla(3), [e.id, e.benzer[0]]); assert.equal(new Set(s).size, 5); assert.ok(s.includes(e.id) && !s.includes(e.benzer[0]), e.id); }
});
test('Bavul: eşya sayısı seviyeye uygun, tekrar yok, her eşya görülebilir', () => {
  for (const [s, liste] of Object.entries(bavul)) for (const b of liste) {
    const S = SEVIYE[s], n = b.esyalar.length; assert.ok(n >= S.sayi[0] && n <= S.sayi[1], s + ': ' + n); assert.equal(new Set(b.esyalar.map(e => e.id)).size, n);
    for (const e of b.esyalar) { assert.ok(esya[e.id].seviye <= S.en, e.id); assert.ok(e.gorunur >= S.gorunur, s + ' ' + e.id + ' ' + e.gorunur); assert.ok(e.ust.x >= 0 && e.ust.y >= 0 && e.ust.x + e.ust.w <= GEN && e.ust.y + e.ust.h <= DER, e.id); if (esya[e.id].acik) assert.ok(e.ortme <= .3, 'özel kontrol eşyası gizlenmez'); }
  }
  const ort = s => bavul[s].flatMap(b => b.esyalar).reduce((t, e, _, d) => t + e.ortme / d.length, 0); assert.ok(ort('kolay') < ort('orta') && ort('orta') < ort('zor'));
});
test('Bavul: düzenler birbirinden farklı, aynı tohum aynı bavulu verir', async () => {
  const iz = b => b.esyalar.map(e => e.id + e.ust.x + ',' + e.ust.y).join(); assert.equal(new Set(hepsi.map(iz)).size, hepsi.length); assert.ok(new Set(hepsi.flatMap(b => b.esyalar.map(e => e.id))).size > 50); assert.ok(new Set(hepsi.map(b => b.tur)).size >= 3);
  assert.equal(iz(await bavulKur('kolay', { r: tohumla(97) })), iz(bavul.kolay[0]));
});
test('Görüntü: tonlar geniş aralıkta, üç malzeme sınıfı da var', () => {
  for (const b of bavul.zor) { const { koyu, mal } = b.acilar.ust, s = [0, 0, 0]; let acik = 0, koyuluk = 0; for (let i = 0; i < koyu.length; i += 7) { if (koyu[i] < 90) acik++; else { const q = sinif(mal[i]); s[q.indexOf(Math.max(...q))]++; } if (koyu[i] > 620) koyuluk++; } assert.ok(acik > 1e4 && koyuluk > 300); assert.ok(s.every(x => x > 300), s.join()); }
});
test('Dokunma: eşyanın kendi pikselinde o eşya bulunur, boşlukta hiçbir şey bulunmaz; iki açıda da', () => {
  for (const b of hepsi) for (const aci of ['ust', 'yan']) { for (const e of b.esyalar) { const m = e[aci]; let n = 0, var_ = 0; for (let i = 0; i < m.m.length && n < 25; i += 1 + (m.m.length / 400 | 0)) if (m.m[i]) { n++; if (dokunulan(b, aci, m.x + i % m.w, m.y + (i / m.w | 0), 4).some(q => q.no === e.no && q.tam)) var_++; } assert.equal(var_, n, e.id + ' ' + aci); } assert.equal(dokunulan(b, aci, 3, 3, 6).length, 0); }
  const e = bavul.zor[0].esyalar[0], h = hat(e.ust); assert.ok(h.length > 20 && h.every(q => q.every(Number.isFinite)));
});
test('Her eşya en az bir noktada ilk sırada seçilebilir', () => {
  for (const b of hepsi) for (const e of b.esyalar) { const m = e.ust; let ok = false; for (let i = 0; i < m.m.length && !ok; i += 23) if (m.m[i]) ok = dokunulan(b, 'ust', m.x + i % m.w, m.y + (i / m.w | 0), 4)[0].no === e.no; assert.ok(ok, e.id); }
});
test('Puan ve rapor: yanlış, ipucu ve seçenek puanı düşürür; süre yalnız süreli oyunda ekler', () => {
  const tam = esyaPuani('zor', { bildi: true }); assert.ok(esyaPuani('zor', { bildi: true, yanlis: 1 }) < tam && esyaPuani('zor', { bildi: true, secenekli: true }) < tam && esyaPuani('orta', { bildi: true, ipucu: 1 }) < esyaPuani('orta', { bildi: true })); assert.equal(esyaPuani('zor', { bildi: false, yanlis: 2 }), 0); assert.ok(esyaPuani('kolay', { bildi: true, yanlis: 9 }) > 0); assert.ok(tam > esyaPuani('kolay', { bildi: true }));
  const k = (id, bildi, yanlis = 0) => ({ id, bildi, yanlis, ipucu: 0, secenekli: false, bakildi: bildi || yanlis > 0, sure: bildi ? 4 : 0 }), kayit = [...ESYA.slice(0, 10).map(e => k(e.id, true)), k('kolye', false, 1), k('yuzuk', false, 2)], v = rapor('zor', kayit, { sure: 60 });
  assert.deepEqual([v.toplam, v.dogru, v.yanlis, v.bos, v.yuzde, v.tahmin, v.ortalama], [12, 10, 2, 0, 83, 3, 4]); assert.equal(v.zorlanilan[0].kat, 'taki'); assert.equal(v.hiz, 0); assert.ok(rapor('zor', kayit, { sure: 60, sinir: 300 }).puan > v.puan); assert.equal(rapor('zor', []).oran, 0); assert.equal(v.unvan.ad, 'KARTAL GÖZ');
});
test('Muafiyet: miktarlar motorla aynı sonucu verir; kıymetler sınırın doğru tarafında', () => {
  for (const [id, m] of Object.entries(MIKTAR)) { assert.ok(esya[id], id); for (const q of m.ic) assert.equal(miktarKarari(id, q, 30).disinda, false, id + q[1]); for (const q of m.dis) assert.equal(miktarKarari(id, q, 30).disinda, true, id + q[1]); }
  for (const [id, [ic, dis]] of Object.entries(HEDIYE)) assert.ok(esya[id] && !esya[id].ek9 && ic <= 430 && dis > 430, id); assert.equal(miktarKarari('sigara', ['200', ''], 17).disinda, true); assert.equal(miktarKarari('sigara', ['200', ''], 18).disinda, false); assert.match(miktarKarari('camsise', ['1', ''], 16).neden, /18 yaşın altındaki yolculara uygulanmaz/);
});
test('Muafiyet: her bavul karışıktır; hem kapsamda hem kapsam dışı eşya sorulur ve karar tartışmasızdır', () => {
  const karisik = m => { const q = m.esya.filter(x => x.sorulur); return q.some(x => x.disinda) && q.some(x => !x.disinda); }; let kuruldu = 0, toplam = 0;
  for (const b of hepsi) { assert.equal(b.muafiyet.esya.length, b.esyalar.length); assert.ok(karisik(b.muafiyet), b.esyalar.map(e => e.id).join()); const n = b.muafiyet.esya.filter(x => x.sorulur).length; assert.ok(n >= EN_AZ[b.seviye], b.seviye + ' ' + n); }
  for (const [s, liste] of Object.entries(bavul)) for (const b of liste) for (let i = 0; i < 60; i++) {
    const ids = b.esyalar.map(e => e.id), m = muafiyetKur(ids, s, tohumla(i)); toplam++; if (!m) continue; kuruldu++; assert.ok(karisik(m)); const sorulan = m.esya.map((x, n) => ({ ...x, id: ids[n] })).filter(x => x.sorulur);
    assert.ok(sorulan.filter(x => /hediyelik eşya$/.test(x.yazi)).length <= 1); const satir = sorulan.filter(x => MIKTAR[x.id]).map(x => MIKTAR[x.id].ek9 ?? esya[x.id].ek9).filter(x => x !== 'kucuk-ev'); assert.equal(new Set(satir).size, satir.length);
    for (const x of sorulan) assert.ok(x.yazi && x.neden && x.dayanak, x.id); for (const x of m.esya) assert.ok(x.yazi);
  } assert.ok(kuruldu > toplam * .9, kuruldu + ' / ' + toplam); assert.equal(muafiyetKur(['kalem', 'kitap', 'makas'], 'kolay', tohumla(1)), null);
});
test('Muafiyet puanı: kapsam dışı eşyayı bulmak en çok kazandırır, kaçırmak ve boşuna ayırmak rapora yazılır', () => {
  assert.ok(kararPuani('zor', { karar: true, disinda: true }) > esyaPuani('zor', { bildi: true })); assert.equal(kararPuani('zor', { karar: false, disinda: true }), 0); assert.equal(kararPuani('zor', { karar: undefined, disinda: false }), 0);
  const k = (id, karar, disinda) => ({ id, bildi: true, yanlis: 0, ipucu: 0, sure: 1, sorulur: true, karar, disinda }), v = rapor('orta', [k('sigara', true, true), k('kahve', false, true), k('cay', true, false), k('ruj', false, false)]); assert.deepEqual([v.dis, v.yakalanan, v.bosuna, v.yuzde], [2, 1, 1, 75]);
});
