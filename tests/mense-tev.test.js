import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GIRDI_BELGE, DURUM_ADI, VARISLAR, fasilSorulur, girdiTablosu, kapsamSorulur, kumulKurulur, kumulSorulur, tamKumulBag, tamKumulSorulur, tamSartSorulur, tevSonuc as tevSonucHam, varisTablosu, varisYollari } from '../modules/mense-tev.js';
import { ULKE_ADLARI, atifParcala, maddeBul } from '../modules/mense-rehber.js';
import { ANLASMALAR, MATRIS_BELIRSIZ, MATRIS_DEGISIM, MATRIS_ILK, MATRIS_TARIHI, MATRIS_ULKE, anlasmaBul, digerKural, matrisBelirsiz, matrisHarf, matrisKural } from '../data/mense/anlasmalar.js';
import { MATRIS_KODU, TAM_GENIS, TEK_ULKE, TEV_VARIS, YASAK } from '../data/mense/tev.js';
import { DUZENLEMELER } from '../data/mense/mevzuat.js';

const bir = f => { const m = new Map(); return k => { if (!m.has(k)) m.set(k, f(k)); return m.get(k); }; };
const oku = bir(k => JSON.parse(readFileSync(new URL(`../data/mevzuat/metin/${k}.json`, import.meta.url), 'utf8')));
const metin = id => oku(DUZENLEMELER.find(d => d.id === id).metin);
const madde = (id, n) => metin(id).find(m => m.n === String(n));
const YASAK_BASLIK = /geri ödemenin veya muafiyetin yasaklanması/i;
const refVar = bir(ref => { const b = maddeBul(ref); if (!b) return false; const no = ref.split(':')[1]; return no === 'Genel' ? Boolean(b.madde) : metin(b.duzenleme.id).some(x => x.n === /^m\.(\d+)/.exec(no)[1]); });
// Tarih verilmeyen örnek 26.12.2026 işlemidir; tarihsiz işlem ayrıca sınanır
const tevSonuc = g => tevSonucHam({ tarih: '2026-12-26', ...g });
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
  assert.equal(kumulKurulur('Norveç', 'İsviçre', 'pem'), true); assert.equal(kumulKurulur('Kosova', 'Norveç', 'pem', '2026-08-31'), false); assert.equal(kumulKurulur('Gürcistan', 'Karadağ', 'pem'), false);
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
  // Sırbistan girdisi, Mısır’a EUR-MED: Türkiye-Sırbistan 13.2.2026’da yeni kurala geçince eski kurallı zincir kopar (öncesi aşağıdaki testte)
  assert.equal(kumulKurulur('Sırbistan', 'Mısır', 'pem2012', '2026-02-13'), false);
  assert.equal(d({ varis: 'Norveç', belge: 'eur1', tekstil: true, mense: 'İzlanda', girdiBelge: 'sifir', tarih: '2025-12-31' }), 'belirsiz');
  assert.equal(d({ varis: 'Norveç', belge: 'eur1', tekstil: true, mense: 'İzlanda', girdiBelge: 'sifir', tarih: MATRIS_ILK }), 'yok');
  assert.equal(kumulKurulur('Fransa', 'Almanya', 'pem', '2025-06-01'), true, 'ikili kümülasyon matrise bağlı değil');
});

test('0 tutar ile yükümlülüğün doğmaması ayrı sonuç', () => {
  for (const g of [{ varis: 'Almanya', belge: 'atr', mense: 'Malezya' }, { varis: 'Şili', belge: 'eur1', mense: 'Norveç', kapsam: true }, { varis: 'Tunus', belge: 'eur1', mense: 'Katar', kumul: true, kapsam: true }, { varis: 'Norveç', belge: 'eur1', mense: 'Katar', tekstil: true, beyanUlke: 'yok' }]) {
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

test('tam kümülasyon: beyan ülkesi, tarihli bağ ve menşe şartı ayrı ayrı sınanır', () => {
  // Bakanlık yazısı 6/c ve 6/d örneği: Pakistan ipliği Bosna-Hersek’te kumaş, Türkiye’de gömlek
  const g = { belge: 'eur1', mense: 'Pakistan', girdiBelge: 'yok', tekstil: true, beyanUlke: 'Bosna-Hersek', tamSart: true, tarih: '2026-12-26' };
  const bosna = tevSonuc({ ...g, varis: 'Bosna-Hersek' }), norvec = tevSonuc({ ...g, varis: 'Norveç' }), gurcistan = tevSonuc({ ...g, varis: 'Gürcistan' });
  assert.deepEqual([bosna, norvec, gurcistan].map(s => s.durum), ['yok', 'yok', 'var']);
  assert.match(bosna.neden, /m\.10\/4[^]*m\.18\/4/); assert.match(norvec.neden, /m\.10\/5[^]*m\.18\/4/); assert.doesNotMatch(norvec.neden, /m\.10\/4/);
  assert.match(gurcistan.kosullar.join(' '), /kullanılamaz[^]*varış ülkesinde/);
  // Ülke bağı uygun olsa da menşe ve yeterli işlem şartı bilinmeden kesin YOK yazılmaz; sağlanmadıysa genel kural
  for (const varis of ['Bosna-Hersek', 'Norveç']) assert.deepEqual([null, false, true].map(tamSart => d({ ...g, varis, tamSart })), ['sart', 'var', 'yok'], varis);
  // Beyan bilinmiyor: istisna yazılır, sonuç genel kural. Beyan yok: genel kural
  const bilinmeyen = tevSonuc({ ...g, varis: 'Sırbistan', beyanUlke: null, tamSart: null });
  assert.equal(bilinmeyen.durum, 'var'); assert.match(bilinmeyen.baslik, /Genel kurala göre/); assert.equal(bilinmeyen.istisnalar.length, 1);
  assert.equal(d({ ...g, varis: 'Sırbistan', beyanUlke: 'yok' }), 'var');
  assert.equal(tamKumulSorulur(varisYollari('Tunus')[0], true), false); assert.equal(tamKumulSorulur(varisYollari('Sırbistan')[0], false), false);
  assert.equal(tamSartSorulur('Bosna-Hersek', 'Norveç'), true); assert.equal(tamSartSorulur('Bosna-Hersek', 'Gürcistan'), false); assert.equal(tamSartSorulur('yok', 'Norveç'), false);
});

test('tam kümülasyon bağı: EFTA genişlemesi, tek taraf sayılan ülkeler ve Arnavutluk’un tarihi', () => {
  const b = (...x) => { const { yol, durum } = tamKumulBag(...x); return `${yol}|${durum}`; };
  // EFTA: beyan ülkesi, Türkiye ve varış arasında 2023 kuralları gerekir; karar 9.1.2026’da duyuruldu
  assert.equal(b('Bosna-Hersek', 'Norveç', '2026-12-26'), 'genis|true'); assert.equal(b('Bosna-Hersek', 'Norveç', '2026-01-09'), 'genis|true'); assert.equal(b('Bosna-Hersek', 'Norveç', '2026-01-08'), 'genis|belirsiz'); assert.equal(b('Bosna-Hersek', 'Norveç', '2025-06-01'), 'genis|belirsiz');
  assert.equal(b('Kosova', 'Norveç', '2026-08-31'), 'genis|false', 'Kosova ile EFTA arasında matris hücresi boş'); assert.equal(b('Tunus', 'İsviçre', '2026-12-26'), 'genis|false');
  assert.equal(d({ varis: 'Norveç', belge: 'eur1', mense: 'Çin', tekstil: true, beyanUlke: 'Bosna-Hersek', tamSart: true, tarih: '2026-01-08' }), 'belirsiz');
  // Genişletme yalnız EFTA’nın kararı: AB, Fas ya da Gürcistan başka ülkedeki işlemi kabul etmez
  for (const varis of ['Gürcistan', 'Fas', 'Mısır', 'Filistin', 'Faroe Adaları', 'Almanya']) assert.equal(b('Bosna-Hersek', varis, '2026-12-26'), 'null|false', varis);
  for (const varis of ['Gürcistan', 'Fas', 'Moldova']) assert.equal(b(varis, varis, '2026-12-26'), 'ikili|true', varis);
  assert.equal(b('Fransa', 'Almanya'), 'ikili|true');
  // m.10/4: Arnavutluk da tek taraf sayılan gruptadır, ama Türkiye ile yeni kurallar 5.5.2026’da başladı
  assert.ok(TEK_ULKE.includes('Arnavutluk')); assert.match(madde('pem', 10).t, /\(4\)[^\n]*İstikrar ve Ortaklık Süreci[^\n]*Moldova Cumhuriyeti tek bir Taraf ülke/); assert.match(madde('pem', 10).t, /\(8\)[^]*tercihli ticaret anlaşmasının mevcut olması/);
  assert.equal(b('Arnavutluk', 'Sırbistan', '2026-05-04'), 'grup|false'); assert.equal(b('Arnavutluk', 'Sırbistan', '2026-05-05'), 'grup|true');
  assert.equal(b('Moldova', 'Bosna-Hersek', '2026-02-19'), 'grup|false'); assert.equal(b('Moldova', 'Bosna-Hersek', '2026-02-20'), 'grup|true'); assert.equal(b('Gürcistan', 'Bosna-Hersek', '2026-12-26'), 'null|false');
  // Grubun başka ülkesi: yönetmelik tek taraf sayar, Bakanlık yazısı yalnız beyanın geldiği ülkeyi anlatır; kesin YOK yazılmaz
  const s = tevSonuc({ varis: 'Karadağ', belge: 'eur1', mense: 'Pakistan', tekstil: true, beyanUlke: 'Bosna-Hersek', tamSart: true, tarih: '2026-12-26' });
  assert.equal(s.durum, 'sart'); assert.match(s.neden, /tek taraf/); assert.match(s.kosullar.join(' '), /doğrudan örnek yok[^]*idareden doğrula/);
  assert.deepEqual(TAM_GENIS.ulkeler.filter(u => !MATRIS_KODU[u]), []);
});

test('1.1.2026 matrisi: 31.12.2025 tarihli Tablo I ile kayıt aynı; tek fark çelişkili Mısır-Sırbistan hücresi', () => {
  // Bakanlığın PDF’inden okunan satırlar (sütunlar MATRIS_ULKE sırasında). T ile R aynı kural takımıdır.
  const TABLO = { EU: '-RRRRTTTTRRRRRRRRR', CH: 'R-RRCCCCCRRR.RRRRR', IS: 'RR-RCCCCCRRR.RRRRR', NO: 'RRR-RCCCCRRR.RRRRR', FO: 'RCCR-....R........', EG: 'TCCC.-C.CC........', MA: 'TCCC.C-.CT........', PS: 'TCCC...-.R........', TN: 'TCCC.CC.-C........', TR: 'RRRRRCTRC-CRRRRCCR',
    AL: 'RRRR.....C-RRRRRR.', BA: 'RRRR.....RR-RRRRR.', KO: 'R........RRR-RRRR.', ME: 'RRRR.....RRRR-RRR.', MK: 'RRRR.....RRRRR-RR.', RS: 'RRRR.....CRRRRR-R.' };
  const kod = MATRIS_ULKE.map(([k]) => k), takim = { C: '2012', R: '2023', T: '2023', '.': '' }, fark = [];
  for (const [a, satir] of Object.entries(TABLO)) { assert.equal(satir.length, kod.length, a); [...satir].forEach((h, i) => { if (h !== '-' && takim[h] !== matrisKural(a, kod[i], MATRIS_ILK).join()) fark.push(a + kod[i]); }); }
  assert.deepEqual(fark, ['EGRS', 'RSEG']);
  assert.equal(Boolean(matrisBelirsiz('RS', 'EG', '2026-02-23')), true); assert.equal(matrisBelirsiz('EG', 'RS', '2026-02-24'), null); assert.equal(matrisBelirsiz('EG', 'TR', MATRIS_ILK), null); assert.equal(matrisBelirsiz('EG', 'RS'), null);
  // Sırbistan girdisi, Mısır’a EUR-MED, 20.1.2026: iki tablo çelişiyor, kesin sonuç yok
  const g = { varis: 'Mısır', belge: 'eurmed', mense: 'Sırbistan', girdiBelge: 'sifir', tarih: '2026-01-20', kapsam: true };
  assert.equal(kumulKurulur('Sırbistan', 'Mısır', 'pem2012', g.tarih), 'teyitsiz');
  assert.equal(d({ ...g, kumul: true }), 'belirsiz'); assert.match(tevSonuc({ ...g, kumul: true }).neden, /iki tablosu[^]*idareden doğrula/); assert.equal(d({ ...g, kumul: false }), 'yok'); assert.equal(d({ ...g, kumul: true, girdiBelge: 'yok' }), 'var');
});

test('Mayıs matrisinden sonra başka resmî tabloda değişen bağlar: ne kesin VAR ne kesin YOK; bir gün önce Mayıs matrisi', () => {
  // Avrupa Komisyonunun Haziran ve Ağustos 2026 duyuruları ile EFTA’nın 1.10.2026 tablosu; Bakanlık tablosu 20.5.2026’da kaldı (PEM m.10/13)
  const DEGISEN = [['Faroe Adaları', 'İsviçre', '2026-06-01'], ['Faroe Adaları', 'Lihtenştayn', '2026-06-01'], ['Kosova', 'Norveç', '2026-09-01'], ['Kosova', 'İzlanda', '2026-09-01'], ['Kosova', 'İsviçre', '2026-10-01'], ['Kosova', 'Lihtenştayn', '2026-10-01']];
  const once = iso => new Date(Date.parse(iso) - 864e5).toISOString().slice(0, 10), g = { belge: 'eur1', tekstil: true };
  for (const [a, efta, gun] of DEGISEN) {
    // Tedarikçi beyanı a’dan, varış EFTA (m.10/5): menşe şartı ne olursa olsun kesin sonuç yok
    const beyan = { ...g, varis: efta, mense: 'Pakistan', girdiBelge: 'yok', beyanUlke: a };
    for (const tarih of [gun, '2026-12-26']) {
      assert.equal(tamKumulBag(a, efta, tarih).durum, 'belirsiz', a + efta); assert.equal(tamSartSorulur(a, efta, tarih), false);
      for (const tamSart of [null, true]) assert.equal(d({ ...beyan, tamSart, tarih }), 'belirsiz', a + efta + tarih);
    }
    assert.equal(d({ ...beyan, tamSart: true, tarih: once(gun) }), 'var', a + efta); assert.match(tevSonuc({ ...beyan, tarih: gun }).neden, /20\.5\.2026[^]*teyit edilemedi/);
    // Menşeli girdiyle çapraz kümülasyon, iki yönde
    for (const [mense, varis] of [[a, efta], [efta, a]]) {
      const c = { ...g, mense, varis, girdiBelge: 'sifir' };
      assert.equal(d({ ...c, tarih: gun }), 'belirsiz', mense + varis); assert.equal(d({ ...c, tarih: '2026-12-26' }), 'belirsiz'); assert.equal(d({ ...c, tarih: once(gun) }), 'sifir', mense + varis);
      assert.equal(d({ ...c, tarih: gun, girdiBelge: 'yok' }), 'var', 'belgesiz girdi matrise bağlı değil');
    }
  }
  // Değişmeyen komşu bağlar olduğu gibi kalır
  assert.equal(tamKumulBag('Faroe Adaları', 'İzlanda', '2026-12-26').durum, false); assert.equal(tamKumulBag('Faroe Adaları', 'Norveç', '2026-12-26').durum, true); assert.equal(kumulKurulur('Kosova', 'Sırbistan', 'pem', '2026-12-26'), true); assert.equal(tamKumulBag('Bosna-Hersek', 'İsviçre', '2026-12-26').durum, true);
});

test('son resmî tablolarla karşılaştırma: Mayıs matrisinden ayrılan her hücre belirsiz sayılır', () => {
  // EFTA’nın 1.10.2026 tablosundan okunan satırlar (sütunlar MATRIS_ULKE sırasında; Avrupa Komisyonunun Ağustos 2026 tablosu aynı). Yeni tabloda bu satırlar ve MATRIS_BELIRSIZ birlikte yenilenir.
  const TABLO = { EU: '-RRRRTTRRRRRRRRRRR', CH: 'R-RRRCCCRRRRRRRRRR', IS: 'RR-RCCCCRRRRRRRRRR', NO: 'RRR-RCCCRRRRRRRRRR', FO: 'RRCR-....R........', EG: 'TCCC.-C.CB.....C..', MA: 'TCCC.C-.CT........', PS: 'RCCC...-.R........', TN: 'RRRR.CC.-C........', TR: 'RRRRRBTRC-RRRRRRRR',
    AL: 'RRRR.....R-RRRRRR.', BA: 'RRRR.....RR-RRRRR.', KO: 'RRRR.....RRR-RRRR.', ME: 'RRRR.....RRRR-RRR.', MK: 'RRRR.....RRRRR-RR.', MD: 'RRRR.....RRRRRRR-.', GE: 'RRRR.....R.......-' };
  const kod = MATRIS_ULKE.map(([k]) => k), takim = { C: '2012', R: '2023', T: '2023', B: '2012,2023', '.': '' }, fark = new Set();
  for (const [a, satir] of Object.entries(TABLO)) [...satir].forEach((h, i) => { if (h === '-') return; const b = kod[i]; assert.equal(digerKural(a, b).join(), takim[h], a + b); if (takim[h] !== matrisKural(a, b).join()) fark.add([a, b].sort().join('')); });
  assert.deepEqual([...fark].sort(), ['CHFO', 'CHKO', 'ISKO', 'KONO']); assert.deepEqual([...fark].sort(), MATRIS_BELIRSIZ.filter(x => !x.bit).map(x => [...x.cift].sort().join('')).sort());
  assert.equal(MATRIS_TARIHI, '2026-05-20', 'Bakanlık yeni tablo yayımladıysa MATRIS_BELIRSIZ kayıtlarını gözden geçir');
});

test('geçirgenlik: Tunus’tan 2012 belgesiyle gelen girdi PEM m.58 şartlarına bağlı', () => {
  const g = { varis: 'Norveç', belge: 'eur1', mense: 'Tunus', tekstil: true };
  assert.deepEqual([null, 'sifir', 'yok'].map(girdiBelge => d({ ...g, girdiBelge })), ['sart', 'sart', 'var']); assert.match(madde('pem', 58).t, /2012 kurallarına ilişkin mevzuat/);
});

test('yasak maddesi olmayan anlaşma: Bakanlık açıklaması varsa YOK, açıklaması olmayan STA DOĞRULANMADI, TTA ve çok taraflı YOK', () => {
  assert.match(madde('dir', 33).t, /\(4\)[^\n]*Serbest Ticaret Anlaşması imzalanmış bir ülkeye[^\n]*bu ülke menşeli olmayan[^\n]*ilgili anlaşmanın lehte hükümleri saklı kalmak kaydıyla ödenir/); assert.match(madde('kanun', 194).t, /koşuluna bağlı olması halinde/);
  const u = (varis, belge = varisYollari(varis)[0].belge, ek = {}) => tevSonuc({ varis, belge, mense: 'Çin', ...ek });
  for (const varis of ['Birleşik Krallık', 'Güney Kore', 'Singapur', 'Malezya', 'Katar']) { const s = u(varis); assert.equal(s.durum, 'yok', varis); assert.match(s.uyarilar.join(' '), /Bakanlı/, varis); assert.doesNotMatch(s.uyarilar.join(' '), /m\.33\/4/); }
  for (const varis of ['Güney Kore', 'Singapur']) assert.match(u(varis).uyarilar.join(' '), /22\.3\.2022/);
  assert.match(u('Katar').uyarilar.join(' '), /bilgi notu[^]*EUR\.1[^]*TEV doğmayacağını/);
  for (const varis of ['Birleşik Arap Emirlikleri', 'Morityus', 'Venezuela']) {
    for (const girdiBelge of [null, 'sifir', 'oranli', 'yok']) { const s = u(varis, undefined, { girdiBelge }); assert.equal(s.durum, 'belirsiz', varis); assert.match(s.neden, /GK m\.194\/1[^]*m\.33\/4[^]*İdareden doğrula/); assert.ok(s.dayanak.includes('dir:m.33') && s.dayanak.includes('kanun:m.194')); }
    // Varış ülkesinin kendi menşeli, belgeli girdisi: iki metin de vergi aramaz
    assert.deepEqual([null, 'sifir', 'oranli', 'yok'].map(girdiBelge => u(varis, undefined, { mense: varis, girdiBelge }).durum), ['belirsiz', 'yok', 'yok', 'belirsiz'], varis);
    assert.equal(u(varis, 'yok').durum, 'yok', 'menşe belgesi düzenlenmediyse m.33/4 de uygulanmaz');
  }
  for (const [varis, belge] of [['Azerbaycan', 'traz'], ['İran', 'iran'], ['Pakistan', 'turpak'], ['Özbekistan', 'eur1'], ['Pakistan', 'd8'], ['Bangladeş', 'd8']]) assert.equal(u(varis, belge).durum, 'yok', varis + belge);
  for (const [varis, belge] of [['Pakistan', 'turpak'], ['Özbekistan', 'eur1']]) assert.match(u(varis, belge).uyarilar.join(' '), /m\.33\/4 yalnız serbest ticaret anlaşmasını anar/);
  // m.33/4 ülkeyi anar: STA ülkesine D-8 belgesiyle ihracat da kesin değildir
  assert.equal(u('Malezya', 'd8').durum, 'belirsiz'); assert.match(u('Malezya', 'd8').neden, /serbest ticaret anlaşması da var/);
  // TPS-OIC: hiçbir ülkede işlem günündeki kabul teyitli değil; Katar’ın ikili anlaşma notu buraya taşınmaz
  for (const varis of ['Pakistan', 'Malezya', 'Katar', 'Bangladeş', 'Fas', 'Kuveyt']) for (const tarih of ['2024-01-12', '2026-12-26']) { const s = u(varis, 'tps', { tarih }); assert.equal(s.durum, 'belirsiz', varis); assert.match(s.neden, /kabul edildiği doğrulanmadı/); assert.doesNotMatch(s.uyarilar.join(' '), /bilgi notu/); }
  // Yeni bir STA açıklama kaydı olmadan “yok” yazılırsa sonuç kesin çıkmaz
  assert.deepEqual(Object.entries(TEV_VARIS).filter(([id, l]) => anlasmaBul(id).tur === 'STA' && l.some(y => y.yasak === 'yok' && !y.teyit)).map(([id]) => id).sort(), ['bae', 'morityus', 'venezuela']);
});

test('her yolun başlangıç günü var; anlaşma başlamadan önceki ihracatta sonuç verilmez', () => {
  const AY = { Temmuz: 7 }, iso = t => { const [, g, a, y] = /(\d{1,2})[/ ](\d{1,2}|Temmuz)[/ ](\d{4})/.exec(t); return [y, String(AY[a] ?? a).padStart(2, '0'), g.padStart(2, '0')].join('-'); };
  const once = t => new Date(Date.parse(t) - 864e5).toISOString().slice(0, 10);
  for (const [id, yollar] of Object.entries(TEV_VARIS)) for (const y of yollar) {
    assert.match(y.basla ?? '', /^\d{4}-\d{2}-\d{2}$/, id); if (!y.ilk) continue;
    const yururluk = metin(anlasmaBul(id).duz).find(m => /^Yürürlük$/.test(m.b)).t;
    if (id === 'singapur') { assert.match(yururluk, /yayımı tarihinde/); assert.equal(y.basla, '2017-10-01', 'RG 1.10.2017/30197'); } else assert.equal(y.basla, iso(yururluk), id);
  }
  for (const [varis, belge, gun, sonra] of [['Pakistan', 'turpak', '2023-05-01', 'yok'], ['Özbekistan', 'eur1', '2023-07-01', 'yok'], ['Güney Kore', 'beyan', '2013-05-01', 'yok'], ['Katar', 'eur1', '2025-08-01', 'yok'], ['Morityus', 'eur1', '2013-06-01', 'belirsiz'], ['Pakistan', 'd8', '2016-07-01', 'yok'], ['Bangladeş', 'd8', '2022-11-01', 'yok'], ['Pakistan', 'tps', '2022-07-01', 'belirsiz']]) {
    const s = tarih => tevSonuc({ varis, belge, mense: 'Çin', girdiBelge: 'yok', tarih });
    assert.equal(s(once(gun)).durum, 'belirsiz', varis + belge); assert.match(s(once(gun)).neden, /uygulanmaya başladı[^]*sonuç verilmez/); assert.equal(s(gun).durum, sonra, varis + belge); assert.doesNotMatch(s(gun).neden, /uygulanmaya başladı/);
  }
  assert.equal(d({ varis: 'Pakistan', belge: 'd8', mense: 'Çin', tarih: '2023-04-30' }), 'yok', 'ikili anlaşmanın günü D-8 yoluna taşınmaz');
  for (const varis of ['Pakistan', 'Güney Kore', 'Katar']) assert.match(tevSonuc({ varis, belge: varisYollari(varis)[0].belge, mense: 'Çin' }).kosullar.join(' '), /indirim verdiği eşya ve geçerli menşe belgesi/);
});

test('tarihsiz işlemde hiçbir yolda sonuç yazılmaz', () => {
  for (const varis of [...VARISLAR, ...ULKE_ADLARI]) for (const y of [...varisYollari(varis), { belge: 'yok' }]) for (const tarih of [undefined, null, '']) {
    const s = tevSonucHam({ varis, belge: y.belge, mense: 'Çin', tekstil: true, tarih }); assert.match(s.eksik, /tarihini gir/, varis + y.belge); assert.equal(s.durum, undefined);
  }
  assert.equal(d({ varis: 'Ukrayna', belge: 'eur1', mense: 'Çin', tekstil: true, tarih: '2026-12-31' }), 'belirsiz');
});

test('D-8 yolu Menşe Yönetmeliği m.4/1-k’deki taraflarla aynı; Bangladeş sonradan eklendi', () => {
  const t = madde('d8', 4).t, taraf = t.slice(t.indexOf('k) Taraf ülke:'), t.indexOf('l) Ülkeler:')), basla = TEV_VARIS.d8[0].ulkeBasla;
  assert.equal((taraf.match(/Cumhuriyeti|Malezya/g) ?? []).length - 1, Object.keys(basla).length); // Türkiye hariç
  for (const [ad, gun] of Object.entries(basla)) { assert.ok(taraf.includes(ad), ad); assert.equal(varisYollari(ad).find(y => y.belge === 'd8').basla, gun); }
  assert.match(taraf, /\(Ek satır:RG-20\/12\/2022-32049\)\(3\) Bangladeş/); assert.match(metin('d8').at(-1).t, /\(3\) Bu değişiklik 1\/11\/2022 tarihinden geçerli/);
  assert.deepEqual(ULKE_ADLARI.filter(u => varisYollari(u).some(y => y.belge === 'd8')).sort(), Object.keys(basla).sort());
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
  for (const varis of ulkeler) for (const y of varisYollari(varis)) for (const mense of [...VARISLAR, 'Çin', 'Pakistan', 'Bangladeş']) for (const tekstil of fasilSorulur(y) ? [true, false, null] : [null]) for (const kumul of kumulSorulur(y, tekstil) ? [true, false, null] : [null]) for (const [beyanUlke, tamSart] of tamKumulSorulur(y, tekstil) ? [['Bosna-Hersek', true], ['Bosna-Hersek', null], [null, null]] : [[null, null]]) for (const kapsam of kapsamSorulur(y, tekstil) ? [true, false, null] : [null]) for (const tarih of ['2025-06-01', '2026-02-14', '2026-12-26']) {
    const g = { varis, belge: y.belge, mense, tekstil, kumul, beyanUlke, tamSart, kapsam, tarih }, bilinmeyen = tevSonuc(g), hepsi = Object.keys(GIRDI_BELGE).map(girdiBelge => tevSonuc({ ...g, girdiBelge }));
    for (const s of [bilinmeyen, ...hepsi]) {
      assert.ok(DURUM_ADI[s.durum] && s.baslik && s.neden && s.kisa && s.dayanak.length, JSON.stringify(g));
      for (const r of s.dayanak) if (!refVar(r)) eksik.add(r);
      for (const t of [s.neden, ...s.kosullar, ...s.istisnalar, ...s.uyarilar]) for (const ref of atiflar(t)) if (!refVar(ref)) eksik.add(ref);
    }
    for (const s of hepsi) if (s.durum === 'yok') assert.doesNotMatch(s.uyarilar.join(' '), /Tutarın 0 çıkması/, JSON.stringify(g));
    if (bilinmeyen.durum === 'yok') assert.ok(hepsi.every(s => s.durum === 'yok'), JSON.stringify(g));
    if (bilinmeyen.durum === 'var') assert.ok(hepsi.every(s => s.durum === 'var'), JSON.stringify(g));
  }
  assert.deepEqual([...eksik], []);
});

test('tablolar: her varış bir kez, girdi tablosunda her ülke bir kez', () => {
  const t = varisTablosu(VARISLAR);
  assert.equal(new Set(t.map(x => x.varis + x.yol.belge)).size, t.length);
  assert.deepEqual(new Set(t.map(x => x.varis)), new Set(VARISLAR));
  const ab = girdiTablosu({ varis: 'Avrupa Birliği', belge: 'atr', tarih: '2026-12-26' }).flatMap(x => x.ulkeler);
  assert.equal(new Set(ab).size, ab.length); assert.equal(ab.length, VARISLAR.length + 1);
  assert.equal(girdiTablosu({ varis: 'Güney Kore', belge: 'beyan', tarih: '2026-12-26' }).length, 1);
  assert.deepEqual(girdiTablosu({ varis: 'Güney Kore', belge: 'beyan' }), [], 'tarihsiz tablo yok');
});

test('TEV kontrol sınırı hukuki bitiş değildir, tabloya dayanan karar teyit ister', () => {
  for (const [g, durum] of [
    [{ varis: 'Norveç', belge: 'eur1', mense: 'Çin', tekstil: true }, 'var'],
    [{ varis: 'Norveç', belge: 'eur1', mense: 'Çin', tekstil: false }, 'yok'],
    [{ varis: 'Almanya', belge: 'atr', mense: 'Güney Kore', girdiBelge: 'sifir' }, 'sifir'],
    [{ varis: 'Çin', belge: 'yok', mense: 'Hindistan' }, 'yok']
  ]) {
    assert.equal(d({ ...g, tarih: '2026-12-31' }), durum);
    const r = tevSonuc({ ...g, tarih: '2027-01-01' });
    assert.equal(r.durum, 'belirsiz');
    assert.match(r.uyarilar.join(' '), /31\.12\.2026.*yürürlük sonu değildir/);
  }
  const tarih = '2027-01-01';
  assert.equal(d({ varis: 'Almanya', belge: 'yok', mense: 'Çin', tarih }), 'yok');
  const ua = tevSonuc({ varis: 'Ukrayna', belge: 'eur1', mense: 'Norveç', tekstil: true, tarih });
  assert.equal(ua.yol.basla, tarih);
  assert.equal(ua.durum, 'belirsiz');
  assert.match(ua.uyarilar.join(' '), /vergi indirimi 1\.1\.2027/);
  assert.equal(kumulKurulur('Norveç', 'Ukrayna', 'pem', tarih), 'matriste-yok');
});
