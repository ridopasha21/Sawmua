import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GIRDI_BELGE, DURUM_ADI, VARISLAR, fasilSorulur, girdiTablosu, kumulKurulur, kumulSorulur, tevSonuc, varisTablosu, varisYollari } from '../modules/mense-tev.js';
import { ULKE_ADLARI, atifParcala, maddeBul } from '../modules/mense-rehber.js';
import { ANLASMALAR, anlasmaBul } from '../data/mense/anlasmalar.js';
import { MATRIS_KODU, TEV_VARIS, YASAK } from '../data/mense/tev.js';
import { DUZENLEMELER } from '../data/mense/mevzuat.js';

const oku = k => JSON.parse(readFileSync(new URL(`../data/mevzuat/metin/${k}.json`, import.meta.url), 'utf8'));
const metin = id => oku(DUZENLEMELER.find(d => d.id === id).metin);
const madde = (id, n) => metin(id).find(m => m.n === String(n));
const YASAK_BASLIK = /geri ödemenin veya muafiyetin yasaklanması/i;
const refVar = ref => { const b = maddeBul(ref); if (!b) return false; const no = ref.split(':')[1]; return no === 'Genel' ? Boolean(b.madde) : metin(b.duzenleme.id).some(x => x.n === /^m\.(\d+)/.exec(no)[1]); };
const d = g => tevSonuc(g).durum;

test('yasak kaydı yönetmelik metniyle aynı: yasak yazılan her anlaşmada madde var, “yok” yazılanda bütün metinde yok', () => {
  const YER = { pem: ['pem', 18], pem2012: ['pem2012', 17] };
  for (const [id, yollar] of Object.entries(TEV_VARIS)) for (const y of yollar) {
    assert.ok(YASAK[y.yasak], id);
    if (y.yasak === 'yok') { assert.ok(!metin(y.yonetmelik).some(m => YASAK_BASLIK.test((m.b ?? '') + m.t) || /geri ödenmesine veya bunlardan muafiyete/.test(m.t)), id); continue; }
    if (y.yasak === 'atr') { assert.match(madde('dir', 33).t, /A\.TR dolaşım belgesi eşliğinde/); continue; }
    const [b, n] = YER[y.yasak] ?? [id, 17];
    assert.match(madde(b, n).b, YASAK_BASLIK, id);
    if (y.yasak === 'genel') assert.doesNotMatch(madde(b, n).t, /50 ila 63/, id);
  }
  assert.match(madde('pem', 18).t, /50 ila 63 üncü fasıllarında yer alan ürünlerin/);
  assert.match(madde('pem', 18).t, /\(5\)[^]*Barselona/);
  assert.match(madde('pem2012', 17).t, /\(7\)[^]*kümülasyon uygulanmaksızın/);
});

test('ihracatta belge düzenlenen her anlaşma kayıtlı; PEM ülkeleri yönetmelik m.2’de adıyla geçiyor', () => {
  for (const a of ANLASMALAR.filter(x => !x.yalnizIthalat)) assert.ok(TEV_VARIS[a.id]?.length, a.id);
  for (const id of Object.keys(TEV_VARIS)) assert.ok(anlasmaBul(id), id);
  const kapsam = madde('pem', 2).t, AD = { efta: 'EFTA', faroe: 'Faroe', bosna: 'Bosna-Hersek', kmakedonya: 'Makedonya', ab: 'Avrupa' };
  for (const [id, y] of Object.entries(TEV_VARIS)) if (y.some(k => k.yasak === 'pem')) assert.ok(kapsam.includes(AD[id] ?? anlasmaBul(id).ad), id);
  for (const ad of ['Tunus', 'Mısır']) assert.ok(madde('pem2012', 2).t.includes(ad), ad);
  for (const ad of Object.keys(MATRIS_KODU)) assert.ok(ULKE_ADLARI.includes(ad), ad);
});

test('A.TR: üçüncü ülke girdisi VAR, AB girdisi belgeli ise yok, anlaşma ülkesi girdisi orana bağlı', () => {
  const g = { varis: 'Almanya', belge: 'atr' };
  assert.equal(d({ ...g, mense: 'Çin' }), 'var');
  assert.equal(tevSonuc({ ...g, mense: 'Çin' }).abOran, true);
  assert.equal(d({ ...g, mense: 'Fransa' }), 'sart'); assert.equal(d({ ...g, mense: 'Fransa', girdiBelge: 'sifir' }), 'yok'); assert.notEqual(d({ ...g, mense: 'Fransa', girdiBelge: 'yok' }), 'yok');
  for (const mense of ['Norveç', 'Malezya', 'Katar']) {
    assert.equal(d({ ...g, mense }), 'sart', mense); assert.equal(d({ ...g, mense, girdiBelge: 'sifir' }), 'yok'); assert.equal(d({ ...g, mense, girdiBelge: 'oranli' }), 'var'); assert.equal(d({ ...g, mense, girdiBelge: 'yok' }), 'var');
  }
});

test('PEM: 50-63 dışında YOK, 50-63’te üçüncü ülke girdisi VAR; fasıl bilinmeden karar yok', () => {
  for (const varis of ['Norveç', 'Faroe Adaları', 'Bosna-Hersek', 'Sırbistan', 'Moldova', 'Arnavutluk', 'Gürcistan', 'Kosova', 'Karadağ', 'Kuzey Makedonya']) {
    const g = { varis, belge: 'eur1', mense: 'Çin' };
    assert.equal(d({ ...g, tekstil: false }), 'yok', varis); assert.equal(d({ ...g, tekstil: true }), 'var', varis); assert.equal(d({ ...g, tekstil: null }), 'sart', varis);
    assert.ok(tevSonuc({ ...g, tekstil: true }).istisnalar.length, 'tam kümülasyon istisnası yazılır');
  }
  // Bakanlık yazısı 6/b örneği: Bosna-Hersek menşeli kumaş, Karadağ’a gömlek
  assert.equal(d({ varis: 'Karadağ', belge: 'eur1', mense: 'Bosna-Hersek', tekstil: true, girdiBelge: 'sifir' }), 'yok');
  assert.equal(d({ varis: 'Karadağ', belge: 'eur1', mense: 'Bosna-Hersek', tekstil: true, girdiBelge: 'yok' }), 'var');
  assert.equal(d({ varis: 'İtalya', belge: 'eur1', mense: 'Çin', tekstil: false }), 'yok');
  assert.match(tevSonuc({ varis: 'İtalya', belge: 'eur1', mense: 'Çin', tekstil: false }).uyarilar.join(' '), /m\.33\/3/);
});

test('kümülasyon matristen gelir: Gürcistan-Karadağ ve Kosova-EFTA kurulmaz, Ukrayna bilinmez', () => {
  assert.equal(kumulKurulur('Norveç', 'İsviçre', 'pem'), true); assert.equal(kumulKurulur('Kosova', 'Norveç', 'pem'), false); assert.equal(kumulKurulur('Gürcistan', 'Karadağ', 'pem'), false);
  assert.equal(kumulKurulur('Ukrayna', 'Norveç', 'pem'), null); assert.equal(kumulKurulur('Mısır', 'Tunus', 'pem2012'), true); assert.equal(kumulKurulur('Almanya', 'Tunus', 'pem2012'), false);
  assert.match(tevSonuc({ varis: 'Norveç', belge: 'eur1', mense: 'Ukrayna', tekstil: true }).kosullar.join(' '), /Matrisinde yok/);
});

test('Mısır, Fas, Filistin tekstili: yönetmelik ile yazı ayrılınca sonuç kesin gösterilmez', () => {
  for (const varis of ['Mısır', 'Fas', 'Filistin']) {
    const g = { varis, belge: 'eur1', mense: 'Çin', tekstil: true };
    assert.deepEqual([null, false, true].map(kumul => d({ ...g, kumul })), ['sart', 'celiski', 'var'], varis);
    assert.equal(d({ ...g, tekstil: false }), 'yok');
  }
  assert.deepEqual([null, false, true].map(kumul => d({ varis: 'Mısır', belge: 'eurmed', mense: 'Çin', kumul })), ['sart', 'celiski', 'var']);
  assert.deepEqual([null, false, true].map(kumul => d({ varis: 'Tunus', belge: 'eur1', mense: 'Çin', kumul })), ['sart', 'yok', 'var']);
});

test('Şili ve Maldivler genel yasak; yasak maddesi olmayan ülkeler YOK', () => {
  for (const [varis, tekstil] of [['Şili', false], ['Şili', true], ['Maldivler', false]]) assert.equal(d({ varis, mense: 'Çin', tekstil }), 'var', varis);
  assert.equal(d({ varis: 'Şili', mense: 'Şili' }), 'sart'); assert.equal(d({ varis: 'Şili', mense: 'Almanya' }), 'sart');
  for (const varis of ['Birleşik Krallık', 'Güney Kore', 'Singapur', 'Malezya', 'Morityus', 'Venezuela', 'Birleşik Arap Emirlikleri', 'Katar'])
    assert.equal(d({ varis, belge: varisYollari(varis)[0].belge, mense: 'Çin', tekstil: true }), 'yok', varis);
});

test('belge yoksa, anlaşma yoksa, eski tarihte ve İsrail’de', () => {
  assert.equal(d({ varis: 'Almanya', belge: 'yok', mense: 'Çin' }), 'yok'); assert.equal(d({ varis: 'ABD', mense: 'Çin' }), 'yok');
  assert.equal(d({ varis: 'Sırbistan', belge: 'eur1', mense: 'Çin', tekstil: false, tarih: '2026-02-12' }), 'belirsiz'); assert.equal(d({ varis: 'Sırbistan', belge: 'eur1', mense: 'Çin', tekstil: false, tarih: '2026-02-13' }), 'yok');
  assert.equal(d({ varis: 'Ukrayna', belge: 'eur1', mense: 'Çin', tekstil: false, tarih: '2026-12-26' }), 'belirsiz');
  assert.match(tevSonuc({ varis: 'Norveç', belge: 'eur1', mense: 'Çin', tekstil: false, tarih: '2025-06-01' }).uyarilar.join(' '), /REVISED RULES/);
  assert.match(tevSonuc({ varis: 'Norveç', belge: 'eur1', mense: 'Çin', tekstil: false, tarih: '2027-01-02' }).uyarilar.join(' '), /kontrol edildi/);
  assert.equal(d({ varis: 'İsrail', mense: 'Çin' }), 'belirsiz'); assert.ok(tevSonuc({ varis: '', mense: 'Çin' }).eksik);
});

test('bütün bileşimler: sonuç, dayanak ve metin atıfları eksiksiz; girdinin belgesi bilinmiyorken kesin sonuç ancak her cevapta aynıysa yazılır', () => {
  const eksik = new Set(), ulkeler = ['Avrupa Birliği', ...ULKE_ADLARI];
  for (const varis of ulkeler) for (const y of varisYollari(varis)) for (const mense of [...VARISLAR, 'Çin', 'Pakistan', 'Bangladeş']) for (const tekstil of fasilSorulur(y) ? [true, false, null] : [null]) for (const kumul of kumulSorulur(y, tekstil) ? [true, false, null] : [null]) {
    const g = { varis, belge: y.belge, mense, tekstil, kumul }, bilinmeyen = tevSonuc(g), hepsi = Object.keys(GIRDI_BELGE).map(girdiBelge => tevSonuc({ ...g, girdiBelge }));
    for (const s of [bilinmeyen, ...hepsi]) {
      assert.ok(DURUM_ADI[s.durum] && s.baslik && s.neden && s.kisa && s.dayanak.length, JSON.stringify(g));
      for (const r of s.dayanak) if (!refVar(r)) eksik.add(r);
      for (const t of [s.neden, ...s.kosullar, ...s.istisnalar, ...s.uyarilar]) for (const p of atifParcala(t)) if (p.ref && !refVar(p.ref)) eksik.add(p.ref);
    }
    if (bilinmeyen.durum === 'yok') assert.ok(hepsi.every(s => s.durum === 'yok'), JSON.stringify(g));
    if (bilinmeyen.durum === 'var') assert.ok(hepsi.every(s => s.durum === 'var'), JSON.stringify(g));
  }
  assert.deepEqual([...eksik], []);
});

test('tablolar: her varış bir kez, girdi tablosunda her ülke bir kez', () => {
  const t = varisTablosu(VARISLAR);
  assert.equal(new Set(t.map(x => x.varis + x.yol.belge)).size, t.length);
  assert.deepEqual(new Set(t.map(x => x.varis)), new Set(VARISLAR));
  const ab = girdiTablosu({ varis: 'Avrupa Birliği', belge: 'atr' }).flatMap(x => x.ulkeler);
  assert.equal(new Set(ab).size, ab.length); assert.equal(ab.length, VARISLAR.length + 1);
  assert.equal(girdiTablosu({ varis: 'Güney Kore', belge: 'beyan' }).length, 1);
});
