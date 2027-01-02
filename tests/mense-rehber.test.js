import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ULKE_ADLARI, atifParcala, ayEkle, ara, belgeRehberi, belgeSuresi, caprazKontrol, katmaDeger, maddeBul, menseHesabi, ulkeAnlasmalari } from '../modules/mense-rehber.js';
import { ANLASMALAR, MATRIS_ULKE, matrisKural } from '../data/mense/anlasmalar.js';
import { BELGELER, BELGE_ADI } from '../data/mense/belgeler.js';
import { DUZENLEMELER } from '../data/mense/mevzuat.js';
import { KATEGORILER, SORULAR } from '../data/mense/sss.js';
import { OLAYLAR, TEST } from '../data/mense/olaylar.js';

const kitap = {};
const metin = d => (kitap[d.id] ??= JSON.parse(readFileSync(new URL(`../data/mevzuat/metin/${d.metin}.json`, import.meta.url), 'utf8')));
const refVar = ref => { const b = maddeBul(ref); if (!b) return false; const no = ref.split(':')[1]; if (no === 'Genel') return Boolean(b.madde); const n = /^m\.(\d+)/.exec(no)?.[1]; return b.duzenleme.metin ? metin(b.duzenleme).some(x => x.n === n) : b.duzenleme.maddeler.some(m => m.no === 'm.' + n); };
const uygulama = readFileSync(new URL('../mense/app.js', import.meta.url), 'utf8');

test('bütün dayanaklar bir maddeye bağlanır', () => {
  const l = [];
  for (const a of ANLASMALAR) for (const k of ['gecerlilik', 'beyanRef', 'kumulRef', 'toleransRef', 'azamiRef', 'tasimaRef', 'sonradanRef']) if (a[k]) l.push([a.id, a[k]]);
  for (const b of BELGELER) for (const r of b.dayanak) l.push([b.id, r]);
  for (const s of SORULAR) for (const r of s.d) l.push([s.id, r]);
  for (const o of OLAYLAR) for (const r of o.dayanak) l.push([o.id, r]);
  for (const t of TEST) l.push([t.s, t.dayanak]);
  for (const d of DUZENLEMELER) for (const m of d.maddeler) l.push([d.id, d.id + ':' + m.no], ...[...(m.ust ?? []), ...(m.alt ?? [])].map(r => [d.id, r]));
  for (const m of uygulama.matchAll(/'([a-z0-9]+:(?:m\.\d+[^']*|Genel))'/g)) l.push(['app', m[1]]);
  assert.deepEqual(l.filter(([, r]) => !refVar(r)), []);
});

test('açıklama metinlerindeki atıflar açılabilir', () => {
  const metinler = [...SORULAR.flatMap(s => [s.c, s.i, s.m]), ...OLAYLAR.flatMap(o => [o.aciklama, ...o.adimlar]), ...DUZENLEMELER.flatMap(d => d.maddeler.map(m => m.muayene)), ...[...uygulama.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(m => m[1])];
  const eksik = metinler.filter(Boolean).flatMap(t => atifParcala(t)).filter(p => p.ref && !refVar(p.ref)).map(p => p.ref);
  assert.deepEqual(eksik, []);
  assert.deepEqual(atifParcala('Bkz. PEM m.9, 10 ve GY m.205/4-ç.').filter(p => p.ref).map(p => p.ref), ['pem:m.9', 'pem:m.10', 'yonetmelik:m.205/4-ç']);
  assert.equal(atifParcala('2006/10895 m.18/6')[0].ref, 'gbk:m.18/6');
  assert.equal(atifParcala('PEM 2012 m.17')[0].ref, 'pem2012:m.17');
});

test('anlaşma verisi yönetmelik metniyle uyuşur: geçerlilik süresi maddede yazılı', () => {
  const AD = { 4: /dört ay|4 ay/, 6: /altı ay|6 ay/, 10: /on ay|10 ay/, 12: /on ?iki ay|12 ay|bir yıl|1 yıl/ };
  for (const a of ANLASMALAR) {
    const d = DUZENLEMELER.find(x => x.id === a.gecerlilik.split(':')[0]); if (!d.metin) continue;
    const t = metin(d).find(x => x.n === a.gecerlilik.split('m.')[1]).t.toLocaleLowerCase('tr-TR');
    assert.match(t, AD[a.ay], a.id);
  }
  assert.equal(new Set(ANLASMALAR.map(a => a.ad)).size, ANLASMALAR.length);
  for (const a of ANLASMALAR) for (const b of a.belgeler) assert.ok(BELGE_ADI[b], b);
  for (const a of ANLASMALAR.filter(x => x.tur === 'STA' || x.tur === 'TTA')) for (const u of a.ulkeler) assert.ok(ULKE_ADLARI.includes(u), u);
});

test('belge süresi: ay sonu ve son gün', () => {
  assert.equal(ayEkle('2025-08-31', 6), '2026-02-28');
  assert.equal(ayEkle('2026-03-10', 10), '2027-01-10');
  assert.deepEqual(belgeSuresi('2026-03-10', 4, '2026-07-10'), { son: '2026-07-10', kalan: 0, gecti: false, once: false });
  assert.equal(belgeSuresi('2026-03-10', 4, '2026-07-11').gecti, true);
  assert.equal(belgeSuresi('', 4, '2026-07-11'), null);
});

test('hangi belge: AB, PEM, anlaşmasız ülke, önlem ve küçük paket', () => {
  const adlar = g => belgeRehberi(g).belgeler.map(b => b.ad).join(' | ');
  assert.equal(adlar({ yon: 'ithalat', ulke: 'Almanya', esya: 'sanayi', onlem: 'yok' }), 'A.TR Dolaşım Belgesi');
  assert.match(adlar({ yon: 'ithalat', ulke: 'Almanya', esya: 'tarim' }), /EUR\.1/);
  assert.equal(belgeRehberi({ yon: 'ithalat', ulke: 'Almanya' }).durum, 'eksik');
  assert.match(belgeRehberi({ yon: 'ithalat', ulke: 'Sırbistan', esya: 'sanayi', kiymet: 8500 }).belgeler[0].not, /yalnız onaylanmış ihracatçı/);
  assert.match(adlar({ yon: 'ithalat', ulke: 'Çin', esya: 'sanayi', onlem: 'var' }), /^Menşe Şahadetnamesi$/);
  assert.equal(adlar({ yon: 'ithalat', ulke: 'Çin', esya: 'sanayi', onlem: 'buulke', coklu: false }), '');
  assert.match(adlar({ yon: 'ithalat', ulke: 'Çin', esya: 'sanayi', onlem: 'buulke', coklu: true }), /Şahadetnamesi/);
  assert.match(adlar({ yon: 'ithalat', ulke: 'Çin', esya: 'sanayi', onlem: 'var', nitelik: 'paket', kiymet: 300 }), /^$/);
  assert.match(belgeRehberi({ yon: 'ithalat', ulke: 'Norveç', esya: 'sanayi', nitelik: 'paket', kiymet: 450 }).adimlar.join(' '), /menşe belgesi aranmaz/);
  assert.match(belgeRehberi({ yon: 'ithalat', ulke: 'Etiyopya', esya: 'tarim' }).baslik, /belge yok/);
  assert.equal(ulkeAnlasmalari('Etiyopya')[0].id, 'gts');
  assert.ok(!belgeRehberi({ yon: 'ihracat', ulke: 'Etiyopya', esya: 'sanayi' }).belgeler.some(b => /GTS/.test(b.ad)));
  assert.match(adlar({ yon: 'ihracat', ulke: 'ABD', esya: 'sanayi' }), /alıcı isterse/);
  assert.ok(ulkeAnlasmalari('İsrail').length === 0, 'Bakanlığın yürürlük listesinde olmayan ülkeye belge önerilmez');
});

test('çapraz kümülasyon: matris bakışık, zincirde aynı kural aranır', () => {
  for (const [a] of MATRIS_ULKE) for (const [b] of MATRIS_ULKE) if (a !== b) assert.deepEqual(matrisKural(a, b), matrisKural(b, a), a + b);
  assert.deepEqual(caprazKontrol({ girdiler: ['NO'], uretici: 'TR', varis: 'CH' }).kurallar, ['2023']);
  const fas = caprazKontrol({ girdiler: ['MA'], uretici: 'TR', varis: 'CH' });
  assert.deepEqual([fas.kurallar, fas.gecirgenlik], [[], null]);
  assert.deepEqual(caprazKontrol({ girdiler: ['EG'], uretici: 'TR', varis: 'TN' }).kurallar, ['2012']);
  assert.equal(caprazKontrol({ girdiler: ['KO'], uretici: 'TR', varis: 'CH' }).kurallar.includes('2023'), true);
  assert.equal(caprazKontrol({ girdiler: ['CH'], uretici: 'MA', varis: 'EU', fasil: '72' }).gecirgenlik, 'olabilir');
  assert.equal(caprazKontrol({ girdiler: ['CH'], uretici: 'MA', varis: 'EU', fasil: '20' }).gecirgenlik, 'yok');
  assert.ok(caprazKontrol({ girdiler: [''], uretici: 'TR', varis: 'CH' }).eksik);
});

test('menşe hesabı: oran, liste sınırı, tolerans ve basit işlem', () => {
  const t = { anlasma: 'sirbistan', fabrika: 1000, menseliOlmayan: 320, basit: false };
  assert.equal(menseHesabi({ ...t, kuralDisi: 90, fasil: '84' }).sonuc, 'menseli');
  assert.equal(menseHesabi({ ...t, kuralDisi: 160, fasil: '84' }).sonuc, 'degil');
  assert.equal(menseHesabi({ ...t, kuralDisi: 0, listeOrani: 30 }).sonuc, 'degil');
  assert.equal(menseHesabi({ ...t, kuralDisi: 90, fasil: '62' }).sonuc, 'belirsiz');
  assert.equal(menseHesabi({ ...t, kuralDisi: 90, fasil: '20' }).sonuc, 'belirsiz');
  assert.equal(menseHesabi({ ...t, kuralDisi: null }).sonuc, 'belirsiz');
  assert.equal(menseHesabi({ ...t, kuralDisi: 0, basit: true }).sonuc, 'degil');
  assert.equal(menseHesabi({ anlasma: 'azerbaycan', fabrika: 100, menseliOlmayan: 45, basit: false }).sonuc, 'menseli');
  assert.equal(menseHesabi({ anlasma: 'azerbaycan', fabrika: 100, menseliOlmayan: 46, basit: false }).sonuc, 'degil');
  assert.equal(menseHesabi({ anlasma: 'ozbekistan', fabrika: 100, menseliOlmayan: 25, basit: false, ozel: true }).sonuc, 'degil');
  assert.ok(menseHesabi({ ...t, menseliOlmayan: NaN }).eksik);
});

test('katma değer: yetersiz işlemde menşe', () => {
  const g = [{ ulke: 'NO', kiymet: 30 }, { ulke: 'CH', kiymet: 15 }];
  assert.equal(katmaDeger({ fabrika: 100, uretici: 'TR', girdiler: g }).mense, 'TR');
  assert.equal(katmaDeger({ fabrika: 60, uretici: 'TR', girdiler: g }).mense, 'NO');
  assert.equal(katmaDeger({ fabrika: 80, uretici: 'TR', girdiler: g }).mense, null);
});

test('bilgi bankası, olaylar ve arama', () => {
  assert.equal(new Set(SORULAR.map(s => s.id)).size, SORULAR.length);
  for (const s of SORULAR) assert.ok(KATEGORILER[s.kat] && s.c && s.m && s.d.length, s.id);
  for (const q of [...OLAYLAR, ...TEST]) assert.equal(new Set([q.d, ...q.y]).size, 4, q.id ?? q.s);
  assert.ok(ara('teknik ret').maddeler.some(m => m.ref === 'pem:m.30'));
  assert.ok(ara('A.TR kaç ay geçerli', SORULAR).sorular.length);
});

test('Ukrayna: anlaşma yürürlükte olsa da vergi indirimi 1.1.2027’den önce gösterilmez', () => {
  const once = belgeRehberi({ yon: 'ithalat', ulke: 'Ukrayna', esya: 'sanayi', onlem: 'yok', tarih: '2026-12-31' });
  assert.equal(once.baslik, 'Vergi indirimi 1.1.2027 tarihinde başlıyor'); assert.equal(once.durum, 'istisna');
  const sonra = belgeRehberi({ yon: 'ithalat', ulke: 'Ukrayna', esya: 'sanayi', onlem: 'yok', tarih: '2027-01-01' });
  assert.match(sonra.baslik, /^İndirimli vergi için/); assert.equal(sonra.durum, 'uygun');
});

test('2027 PEM Ek-1’de sayılmayan geçirgenlik zincirleri teyit ister; matris ve geçmiş tarih değişmez', () => {
  const c = (girdi, uretici, varis, tarih = '2027-01-01', fasil = '72') => caprazKontrol({ girdiler: [girdi], uretici, varis, tarih, fasil });
  for (const efta of ['CH', 'IS', 'NO']) {
    for (const [girdi, uretici] of [[efta, 'UA'], ['UA', efta]]) {
      const r = c(girdi, uretici, 'TR');
      assert.equal(r.gecirgenlik, 'olabilir');
      assert.equal(r.gecirgenlikEk1Teyit, true);
      assert.equal(c(girdi, uretici, 'TR', '2026-12-31').gecirgenlikEk1Teyit, false);
      assert.equal(c(girdi, uretici, 'EU').gecirgenlikEk1Teyit, false);
      assert.equal(c(girdi, uretici, 'TR', '2027-01-01', '20').gecirgenlikEk1Teyit, false);
    }
  }
  for (const [girdi, uretici] of [['EG', 'MA'], ['MA', 'EG']]) {
    assert.equal(c(girdi, uretici, 'EU').gecirgenlikEk1Teyit, true);
    assert.equal(c(girdi, uretici, 'EU', '2026-12-31').gecirgenlikEk1Teyit, false);
    assert.equal(c(girdi, uretici, 'TR').gecirgenlikEk1Teyit, false);
  }
  assert.equal(c('CH', 'UA', 'TR', '2027-01-01', '').gecirgenlikEk1Teyit, true);
  assert.equal(c('CH', 'MA', 'EU').gecirgenlikEk1Teyit, false);
  assert.equal(c('TR', 'UA', 'EU').gecirgenlikEk1Teyit, false);
});
