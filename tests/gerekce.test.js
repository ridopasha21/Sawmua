import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOS_AKIS, akisDegis, akisEksik, akisKurallari, kararKurali, altAyrimlar, ayrim, basamaklar, gerekceKur, notAdaylari, notKaynaklari, yorumKurallari } from '../modules/gerekce.js';
import { kelimeler } from '../modules/avci.js';

const oku = yol => JSON.parse(readFileSync(new URL('../data/tarife/' + yol, import.meta.url)));
const s85 = oku('agac/85.json').satirlar;

test('yorum kuralları resmî metinden, bentleriyle ayrılır', () => {
  const k = yorumKurallari(oku('genel.json').genelKurallar);
  assert.deepEqual(k.map(x => x.no), ['1', '2 (a)', '2 (b)', '3 (a)', '3 (b)', '3 (c)', '4', '5 (a)', '5 (b)', '6']);
  assert.match(k[3].metin, /^Eşyayı en özel şekilde/); assert.match(k[4].metin, /esas nitelik|ayırdedici|bileşik/);
});
test('iki kodun ayrıldığı yer bulunur', () => {
  const a = basamaklar(s85, '8516.32.00.00.11'), b = basamaklar(s85, '851631000019'), x = ayrim(a, b, true);
  assert.equal(x.secilen[0].kod, '851632'); assert.equal(x.diger[0].kod, '851631'); assert.ok(x.ortak);
  const c = ayrim(a, basamaklar(oku('agac/96.json').satirlar, '961511000000'), false);
  assert.equal(c.ortak, null); assert.equal(c.diger[0].kod.slice(0, 4), '9615');
  assert.deepEqual(basamaklar(s85, '000000000000'), []);
});
test('not adayları eşya ve pozisyona göre seçilir', () => {
  const l = notAdaylari([{ kaynak: 'Fasıl 85 notu', satirlar: oku('fasil/85.json').notlar }], kelimeler('saç kurutma cihazı elektrikli'), ['8516']);
  assert.ok(l.length); assert.ok(l.some(x => /85\.16/.test(x.metin)));
  assert.deepEqual(notAdaylari([{ kaynak: 'x', satirlar: undefined }], ['a'], []), []);
});
test('eksikler ekranda söylenir, sayfaya uydurma cümle yazılmaz', () => {
  const yol = basamaklar(s85, '851632000011'), bos = gerekceKur({ esya: '', gtip: '851632000011', yol, tarih: '2026-12-22' });
  assert.equal(bos.eksik.length, 2); assert.deepEqual(bos.bolumler.map(b => b.ad), ['Durum: tamamlanmadı', 'Tarife pozisyonu']);
  assert.match(bos.metin, /^Tarife sınıflandırma gerekçesi\nTarih: 22\.12\.2026\n\nDurum: tamamlanmadı\nEşyanın tanımı yazılmadı\./);
  assert.match(gerekceKur({ esya: 'x', deger: 'y', gtip: '851632000011', yol, tarih: '2026-02-01', ekEksik: ['Kod doğrulanmadı.'] }).metin, /Durum: tamamlanmadı\nKod doğrulanmadı\./);
  const g = gerekceKur({ esya: 'Saç maşası', gtip: '851632000011', yol, deger: 'Isı ile kıvırır.', kurallar: [{ no: '1', metin: 'M' }], notlar: [{ kaynak: 'Fasıl 85 notu', metin: 'N' }],
    emsaller: [{ kurum: 'Türkiye BTB', no: 'TR1', tarih: '2026-01-02', kod: '8516.32.00.00.11', tanim: 'T' }], karsi: [{ gtip: '851631000019', ayrim: ayrim(yol, basamaklar(s85, '851631000019'), true), neden: 'Kurutmaz.' }], tarih: '2026-12-22' });
  assert.deepEqual(g.eksik, []); assert.match(g.metin, /Tarih: 22\.12\.2026/); assert.match(g.metin, /Kurutmaz\./); assert.match(g.metin, /Türkiye BTB TR1 \(02\.01\.2026\)/);
  assert.doesNotMatch(g.metin, /taslak|resmî değildir|undefined|null/i);
});

const akis = (...adim) => adim.reduce((a, [k, v]) => akisDegis(a, k, v), { ...BOS_AKIS });
const N = ['notlar', true], SON = [['alt', true], ['izahname', 'destek']], A = (...k) => k.map(kod => ({ kod, okundu: true }));
test('GYK sırası: her kural öncekinin sonucuna bağlıdır, 1 ve 6 kendiliğinden sayılmaz', () => {
  assert.deepEqual(akisKurallari(BOS_AKIS), []); assert.equal(kararKurali(BOS_AKIS), '');
  assert.equal(akisEksik(BOS_AKIS, { gtip: '851632000011' }).length, 4);
  assert.deepEqual(akisEksik(akis(N, ['sonuc', 'tek'], ...SON), { gtip: '851632000011' }), []);
  assert.deepEqual(akisEksik(akis(N, ['sonuc', 'tek']), { gtip: '990500000000', izahname: 'disi', altVar: false }), []);
  // 3 (c), 3 (a) ve 3 (b) “sonuç vermedi” denmeden karar kuralı olamaz.
  assert.equal(kararKurali(akis(N, ['sonuc', 'cok'], ['k3c', true])), '');
  const c = akis(N, ['sonuc', 'cok'], ['k3a', 'hayir'], ['k3b', 'hayir'], ['k3c', true], ...SON);
  assert.equal(kararKurali(c), '3 (c)'); assert.deepEqual(akisKurallari(c).map(x => x.no), ['1', '3 (a)', '3 (b)', '3 (c)', '6']);
  assert.match(akisKurallari(c)[1].not, /sonuç vermedi/);
  assert.deepEqual(akisEksik(c, { gtip: '961511000000', adaylar: A('851632000011', '841510100000') }), []);
  assert.match(akisEksik(c, { gtip: '851632000011', adaylar: A('841510100000', '961511000000') }).join(), /96\.15 daha sonra/);
  assert.match(akisEksik(akis(N, ['sonuc', 'cok'], ['k3a', 'evet'], ...SON), { gtip: '851632000011', adaylar: A('851631000019') }).join(), /öbür pozisyondan/);
  // Kural 4 yalnız önceki kuralların sonuç vermediği ve benzeyen eşya yazılınca.
  const d = akis(N, ['sonuc', 'hic'], ['k4', true]);
  assert.equal(kararKurali(d), ''); assert.equal(kararKurali({ ...d, benzer: 'Saç maşası' }), '4');
});
test('önceki adım değişince sonraki teyitler boşalır; çelişen izahname eksik sayılır', () => {
  const tam = akis(N, ['sonuc', 'cok'], ['k3a', 'hayir'], ['k3b', 'evet'], ...SON);
  assert.deepEqual(akisDegis(tam, 'notlar', false), BOS_AKIS);
  const a = akisDegis(tam, 'k3a', 'evet'); assert.equal(a.k3b, ''); assert.equal(a.alt, false); assert.equal(a.izahname, '');
  const t = akisDegis(tam, 'sonuc', 'tek'); assert.deepEqual(akisKurallari(t).map(x => x.no), ['1']);
  assert.match(akisEksik({ ...akis(N, ['sonuc', 'tek'], ...SON), izahname: 'celisiyor' }, { gtip: '851632000011' }).join(), /çelişiyor/);
  assert.match(akisEksik(tam, { gtip: '851632000011', adaylar: [{ kod: '12', okundu: false }] }).join(), /Aday kod 12/);
});
test('Kural 6 yalnız aynı düzeydeki seçenekleri karşılaştırır', () => {
  const a = altAyrimlar(s85, '850110910000');
  assert.deepEqual(a.map(x => x.kod), ['850110', '', '850110910000']);
  assert.ok(a[0].diger.every(x => x.kod.length <= 6 || x.kod.startsWith('8501')) && a[0].diger.some(x => x.kod === '850120'));
  assert.deepEqual(a[1].diger.map(x => x.kod), ['850110100000']);
  assert.deepEqual(a[2].diger.map(x => x.kod), ['850110930000', '850110990000']);
  assert.deepEqual(altAyrimlar(s85, '000000000000'), []);
});
test('notların tamamı bölüm, fasıl ve alt pozisyon notlarını taşır', () => {
  const l = notKaynaklari({ genel: oku('genel.json'), fas: oku('fasil/85.json') }, '851632000011');
  assert.deepEqual(l.map(x => x.kaynak), ['Bölüm XVI notu', 'Fasıl 85 notu']); assert.ok(l[1].satirlar.includes('Alt Pozisyon Notları'));
  assert.deepEqual(notKaynaklari({ genel: null, fas: null }, '85'), []);
});

test('benzer eşya, ambalaj ya da altpozisyon değişince sonraki teyit taşınmaz', () => {
  const t = akis(N, ['sonuc', 'hic'], ['k4', true], ['benzer', 'A'], ...SON);
  for (const [k, v] of [['benzer', 'B'], ['k5a', true], ['k5b', true]]) { const y = akisDegis(t, k, v); assert.equal(y.alt, false, k); assert.equal(y.izahname, '', k); assert.equal(y.k4, true, k); }
  assert.equal(akisDegis(t, 'alt', false).izahname, '');
});
test('izahname: kapsam dışı fasıl eksik sayılmaz, okunamayan açıklama okunmuş sayılmaz', () => {
  const t = akis(N, ['sonuc', 'tek'], ['alt', true]), g = { gtip: '851632000011' };
  assert.deepEqual(akisEksik(t, { ...g, izahname: 'disi' }), []);
  assert.match(akisEksik(t, { ...g, izahname: 'haricen' }).join(), /aslından kontrol edilmedi, doğrulanmadı/);
  assert.match(akisEksik({ ...t, izahname: 'destek' }, { ...g, izahname: 'haricen' }).join(), /haricen kontrol edildiği belirtildi, sitede doğrulanmadı/);
});
