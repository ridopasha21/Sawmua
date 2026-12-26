import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GIRDI_BELGE, DURUM_ADI, VARISLAR, fasilSorulur, girdiTablosu, kapsamSorulur, kumulKurulur, kumulSorulur, tamKumulSorulur, tevSonuc, varisTablosu, varisYollari } from '../modules/mense-tev.js';
import { ULKE_ADLARI, atifParcala, maddeBul } from '../modules/mense-rehber.js';
import { ANLASMALAR, MATRIS_DEGISIM, MATRIS_ILK, MATRIS_TARIHI, anlasmaBul, matrisHarf } from '../data/mense/anlasmalar.js';
import { MATRIS_KODU, TEV_VARIS, YASAK } from '../data/mense/tev.js';
import { DUZENLEMELER } from '../data/mense/mevzuat.js';

const bir = f => { const m = new Map(); return k => { if (!m.has(k)) m.set(k, f(k)); return m.get(k); }; };
const oku = bir(k => JSON.parse(readFileSync(new URL(`../data/mevzuat/metin/${k}.json`, import.meta.url), 'utf8')));
const metin = id => oku(DUZENLEMELER.find(d => d.id === id).metin);
const madde = (id, n) => metin(id).find(m => m.n === String(n));
const YASAK_BASLIK = /geri ödemenin veya muafiyetin yasaklanması/i;
const refVar = bir(ref => { const b = maddeBul(ref); if (!b) return false; const no = ref.split(':')[1]; return no === 'Genel' ? Boolean(b.madde) : metin(b.duzenleme.id).some(x => x.n === /^m\.(\d+)/.exec(no)[1]); });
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
    assert.equal(d({ ...g, mense }), 'sart', mense); assert.equal(d({ ...g, mense, girdiBelge: 'sifir' }), 'sifir'); assert.equal(d({ ...g, mense, girdiBelge: 'oranli' }), 'var'); assert.equal(d({ ...g, mense, girdiBelge: 'yok' }), 'var');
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
});

test('kümülasyon matristen gelir: Gürcistan-Karadağ ve Kosova-EFTA kurulmaz, Ukrayna bilinmez', () => {
  assert.equal(kumulKurulur('Norveç', 'İsviçre', 'pem'), true); assert.equal(kumulKurulur('Kosova', 'Norveç', 'pem'), false); assert.equal(kumulKurulur('Gürcistan', 'Karadağ', 'pem'), false);
  assert.equal(kumulKurulur('Ukrayna', 'Norveç', 'pem'), 'matriste-yok'); assert.equal(kumulKurulur('Mısır', 'Tunus', 'pem2012'), true); assert.equal(kumulKurulur('Almanya', 'Tunus', 'pem2012'), false); assert.equal(kumulKurulur('Çin', 'Norveç', 'pem'), false);
  assert.match(tevSonuc({ varis: 'Norveç', belge: 'eur1', mense: 'Ukrayna', tekstil: true }).kosullar.join(' '), /Matrisinde yok/);
});

test('kümülasyon işlem gününün matrisine bakar: 14.2.2026 Sırbistan ihracatında Arnavutluk girdisine Mayıs matrisi uygulanmaz', () => {
  // Denetimde bulunan karşı örnek. O gün TR-AL eski (C), TR-RS yeni (R): çapraz kümülasyon kurulmaz, yalnız geçirgenlik (PEM m.58) sorulur.
  const g = { varis: 'Sırbistan', belge: 'eur1', tekstil: true, mense: 'Arnavutluk', girdiBelge: 'sifir' }, s = tevSonuc({ ...g, tarih: '2026-02-14' });
  assert.equal(s.durum, 'sart'); assert.match(s.baslik, /Geçirgenlik/); assert.match(s.kosullar.join(' '), /2012 kurallarına göre[^]*sonradan düzenlenmiş/);
  assert.equal(d({ ...g, tarih: '2026-02-14', girdiBelge: 'yok' }), 'var');
  assert.equal(d({ ...g, tarih: '2026-05-04' }), 'sart'); assert.equal(d({ ...g, tarih: '2026-05-05' }), 'yok'); assert.equal(d({ ...g, tarih: '2026-12-26' }), 'yok');
  assert.equal(kumulKurulur('Arnavutluk', 'Sırbistan', 'pem', '2026-02-14'), 'gecirgen');
  // Bosna-Hersek ile Türkiye arasında yeni kural 1.1.2026’dan beri: aynı gün kümülasyon kurulur
  assert.equal(kumulKurulur('Bosna-Hersek', 'Sırbistan', 'pem', '2026-02-14'), true);
});

test('matris değişim günleri: değişimden bir gün önce eski, o gün yeni harf; 1.1.2026 öncesi doğrulanmadı', () => {
  const once = iso => new Date(Date.parse(iso) - 864e5).toISOString().slice(0, 10);
  for (const [a, b, gun, eski] of MATRIS_DEGISIM) for (const [x, y] of [[a, b], [b, a]]) {
    assert.equal(matrisHarf(x, y, once(gun)), eski); assert.equal(matrisHarf(x, y, gun), matrisHarf(x, y)); assert.notEqual(matrisHarf(x, y), eski);
    assert.ok(gun > MATRIS_ILK && gun <= MATRIS_TARIHI);
  }
  // Varışın başlangıç günü ile matristeki TR ikilisi aynı gün
  for (const [id, k] of [['sirbistan', 'RS'], ['moldova', 'MD'], ['misir', 'EG'], ['arnavutluk', 'AL']]) assert.equal(TEV_VARIS[id][0].basla, MATRIS_DEGISIM.find(x => x[1] === k)[2], id);
  // Eski kurallı zincir: Sırbistan girdisi, Mısır’a EUR-MED; Türkiye-Sırbistan 13.2.2026’da yeni kurala geçince kopar
  assert.equal(kumulKurulur('Sırbistan', 'Mısır', 'pem2012', '2026-01-20'), true); assert.equal(kumulKurulur('Sırbistan', 'Mısır', 'pem2012', '2026-02-13'), false);
  assert.equal(d({ varis: 'Norveç', belge: 'eur1', tekstil: true, mense: 'İzlanda', girdiBelge: 'sifir', tarih: '2025-12-31' }), 'belirsiz');
  assert.equal(d({ varis: 'Norveç', belge: 'eur1', tekstil: true, mense: 'İzlanda', girdiBelge: 'sifir', tarih: MATRIS_ILK }), 'yok');
  assert.equal(kumulKurulur('Fransa', 'Almanya', 'pem', '2025-06-01'), true, 'ikili kümülasyon matrise bağlı değil');
});

test('0 tutar ile yükümlülüğün doğmaması ayrı sonuç', () => {
  for (const g of [{ varis: 'Almanya', belge: 'atr', mense: 'Malezya' }, { varis: 'Şili', belge: 'eur1', mense: 'Norveç', kapsam: true }, { varis: 'Tunus', belge: 'eur1', mense: 'Katar', kumul: true, kapsam: true }, { varis: 'Norveç', belge: 'eur1', mense: 'Katar', tekstil: true, tamKumul: false }]) {
    const s = tevSonuc({ ...g, girdiBelge: 'sifir' });
    assert.equal(s.durum, 'sifir', g.varis); assert.match(s.baslik, /Yükümlülük var/); assert.match(s.kosullar.join(' '), /toplu konut fonu/); assert.match(s.kosullar.join(' '), /tescil gününe/);
    assert.equal(/3350/.test(s.neden), g.varis === 'Almanya', '3350 m.9/5 yalnız AB’ye ihracatta');
  }
  assert.notEqual(DURUM_ADI.sifir, DURUM_ADI.yok);
});

test('Mısır, Fas, Filistin tekstili ve Mısır EUR-MED: kümülasyonsuz menşede yönetmelik yasağı kaldırır', () => {
  for (const varis of ['Mısır', 'Fas', 'Filistin']) {
    const g = { varis, belge: 'eur1', mense: 'Çin', tekstil: true };
    assert.deepEqual([null, false, true].map(kumul => d({ ...g, kumul })), ['sart', 'yok', 'var'], varis);
    assert.match(tevSonuc({ ...g, kumul: false }).uyarilar.join(' '), /yönetmeliktir/);
    assert.equal(d({ ...g, tekstil: false }), 'yok');
  }
  for (const g of [{ varis: 'Mısır', belge: 'eurmed' }, { varis: 'Tunus', belge: 'eur1' }]) assert.deepEqual([null, false, true].map(kumul => d({ ...g, mense: 'Çin', kapsam: true, kumul })), ['sart', 'yok', 'var'], g.varis);
  assert.match(madde('pem2012', 17).t, /\(9\)[^\n]*Yedinci fıkra hükümleri, EFTA Devletleri, İsrail ve Topluluk ile/);
});

test('yasağın kapsamı: Şili, Maldivler, Tunus ve Mısır EUR-MED’de girdi anlaşma kapsamında değilse yasak yok, bilinmiyorsa koşullu', () => {
  for (const id of ['sili', 'maldivler']) assert.match(madde(id, 17).t, /\(5\)[^\n]*yalnızca Anlaşmanın uygulandığı türden/, id);
  assert.match(madde('pem2012', 17).t, /\(6\)[^\n]*uygulandığı türden maddeler/);
  for (const g of [{ varis: 'Şili' }, { varis: 'Maldivler' }, { varis: 'Tunus', kumul: true }, { varis: 'Mısır', belge: 'eurmed', kumul: true }]) assert.deepEqual([null, false, true].map(kapsam => d({ ...g, mense: 'Çin', kapsam })), ['sart', 'yok', 'var'], g.varis);
  assert.equal(d({ varis: 'Şili', mense: 'Şili' }), 'sart'); assert.equal(d({ varis: 'Şili', mense: 'Almanya' }), 'sart');
});

test('AB’ye EUR.1: tarımda 1/98 kapsamı bilinmeden kesin YOK yok, Tebliğ ile Bakanlık uygulaması ayrı; AKÇT ayrı yol', () => {
  const g = { varis: 'İtalya', belge: 'eur1', mense: 'Çin', tekstil: false };
  assert.deepEqual([null, true, false].map(kapsam => d({ ...g, kapsam })), ['sart', 'yok', 'belirsiz']);
  const s = tevSonuc({ ...g, kapsam: true });
  assert.match(s.baslik, /Bakanlık uygulamasına göre/); assert.match(s.uyarilar.join(' '), /m\.33\/3[^]*Yazı Tebliği değiştirmez/);
  for (const r of ['pem:m.18', 'pem:m.2', 'kanun:m.194', 'dir:m.33', 'tevyazi:Genel']) assert.ok(s.dayanak.includes(r), r);
  assert.equal(d({ ...g, tekstil: true }), 'var'); assert.equal(d({ varis: 'İtalya', belge: 'akct', mense: 'Çin' }), 'yok');
  assert.equal(kapsamSorulur(varisYollari('İtalya')[1], true), null);
});

test('tam kümülasyon: şartlar sağlandıysa VAR sabit kalmaz', () => {
  const g = { varis: 'Sırbistan', belge: 'eur1', mense: 'Çin', tekstil: true };
  assert.deepEqual([null, false, true].map(tamKumul => d({ ...g, tamKumul })), ['var', 'var', 'yok']);
  assert.match(tevSonuc(g).baslik, /Genel kurala göre/); assert.match(tevSonuc({ ...g, tamKumul: true }).neden, /m\.18\/4/);
  assert.equal(tamKumulSorulur(varisYollari('Tunus')[0], true), false); assert.equal(tamKumulSorulur(varisYollari('Sırbistan')[0], false), false);
});

test('geçirgenlik: Tunus’tan 2012 belgesiyle gelen girdi PEM m.58 şartlarına bağlı', () => {
  const g = { varis: 'Norveç', belge: 'eur1', mense: 'Tunus', tekstil: true };
  assert.deepEqual([null, 'sifir', 'yok'].map(girdiBelge => d({ ...g, girdiBelge })), ['sart', 'sart', 'var']); assert.match(madde('pem', 58).t, /2012 kurallarına ilişkin mevzuat/);
});

test('yasak maddesi olmayan ülkeler YOK', () => {
  for (const varis of ['Birleşik Krallık', 'Güney Kore', 'Singapur', 'Malezya', 'Morityus', 'Venezuela', 'Birleşik Arap Emirlikleri', 'Katar'])
    assert.equal(d({ varis, belge: varisYollari(varis)[0].belge, mense: 'Çin', tekstil: true }), 'yok', varis);
});

test('belge yoksa, anlaşma yoksa, eski tarihte ve İsrail’de', () => {
  assert.equal(d({ varis: 'Almanya', belge: 'yok', mense: 'Çin' }), 'yok'); assert.equal(d({ varis: 'ABD', mense: 'Çin' }), 'yok');
  assert.equal(d({ varis: 'Sırbistan', belge: 'eur1', mense: 'Çin', tekstil: false, tarih: '2026-02-12' }), 'belirsiz'); assert.equal(d({ varis: 'Sırbistan', belge: 'eur1', mense: 'Çin', tekstil: false, tarih: '2026-02-13' }), 'yok');
  assert.equal(d({ varis: 'Ukrayna', belge: 'eur1', mense: 'Çin', tekstil: false, tarih: '2026-12-26' }), 'belirsiz');
  const al = tevSonuc({ varis: 'Arnavutluk', belge: 'eur1', mense: 'Çin', tekstil: true, tarih: '2026-03-01' }); assert.equal(al.durum, 'belirsiz'); assert.match(al.neden, /sonradan belge/);
  assert.match(tevSonuc({ varis: 'Norveç', belge: 'eur1', mense: 'Çin', tekstil: false, tarih: '2025-06-01' }).uyarilar.join(' '), /REVISED RULES/);
  assert.match(tevSonuc({ varis: 'Norveç', belge: 'eur1', mense: 'Çin', tekstil: false, tarih: '2027-01-02' }).uyarilar.join(' '), /kontrol edildi/);
  assert.equal(d({ varis: 'İsrail', mense: 'Çin' }), 'belirsiz'); assert.ok(tevSonuc({ varis: '', mense: 'Çin' }).eksik);
});

test('bütün bileşimler: sonuç, dayanak ve metin atıfları eksiksiz; girdinin belgesi bilinmiyorken kesin sonuç ancak her cevapta aynıysa yazılır', () => {
  const eksik = new Set(), atiflar = bir(t => atifParcala(t).map(p => p.ref).filter(Boolean)), ulkeler = ['Avrupa Birliği', ...ULKE_ADLARI];
  for (const varis of ulkeler) for (const y of varisYollari(varis)) for (const mense of [...VARISLAR, 'Çin', 'Pakistan', 'Bangladeş']) for (const tekstil of fasilSorulur(y) ? [true, false, null] : [null]) for (const kumul of kumulSorulur(y, tekstil) ? [true, false, null] : [null]) for (const tamKumul of tamKumulSorulur(y, tekstil) ? [true, null] : [null]) for (const kapsam of kapsamSorulur(y, tekstil) ? [true, false, null] : [null]) for (const tarih of [null, '2025-06-01', '2026-02-14', '2026-12-26']) {
    const g = { varis, belge: y.belge, mense, tekstil, kumul, tamKumul, kapsam, tarih }, bilinmeyen = tevSonuc(g), hepsi = Object.keys(GIRDI_BELGE).map(girdiBelge => tevSonuc({ ...g, girdiBelge }));
    for (const s of [bilinmeyen, ...hepsi]) {
      assert.ok(DURUM_ADI[s.durum] && s.baslik && s.neden && s.kisa && s.dayanak.length, JSON.stringify(g));
      for (const r of s.dayanak) if (!refVar(r)) eksik.add(r);
      for (const t of [s.neden, ...s.kosullar, ...s.istisnalar, ...s.uyarilar]) for (const ref of atiflar(t)) if (!refVar(ref)) eksik.add(ref);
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
