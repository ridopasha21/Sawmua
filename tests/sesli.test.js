import test from 'node:test';
import assert from 'node:assert/strict';
import { agirlik, deger, ilkDeger, mevzuatSesSatiri, okunus, olc, parcala } from '../modules/sesli-metin.js';
import { Okuyucu, turkceSes } from '../modules/sesli.js';

test('Sesli anlatım: madde, tarih, sayı, oran ve GTİP kulağa göre okunur', () => {
  for (const [yazi, ses] of [
    ['Ortaklık bir ayda sonuçlanır (m.8).', 'Ortaklık bir ayda sonuçlanır (madde 8).'],
    ['m.241/1', 'madde 241, fıkra 1'], ['m.5/1-b', 'madde 5, fıkra 1, bent b'], ['m.10/A', 'madde 10 A'], ['m.441–469', 'madde 441 ila 469'],
    ['27/10/1999 tarihli', '27 Ekim 1999 tarihli'], ['01.02.2026 – 31.12.2026', '1 Şubat 2026 ila 31 Aralık 2026'], ['(Değişik: 28/3/2013-6455/12 md.)', '(Değişik: 28 Mart 2013, 6455 bölü 12. madde)'],
    ['200.000 lira', '200000 lira'], ['1.234.567,05 TL', '1234567 virgül sıfır 5 lira'], ['%18’i', 'yüzde 18’i'], ['% 7,93', 'yüzde 7 virgül 93'], ['3904.10.00.00.19', '39, sıfır 4, 10, sıfır sıfır, sıfır sıfır, 19'],
    ['GTİP’in KDV’si', 'gitipin ka de vesi'], ['AB ve ABD', 'a be ve a be de'], ['(II) sayılı', '(2) sayılı'], ['(I) sayılı', '(1) sayılı'], ['GÜMRÜK KANUNU[1][2]', 'gümrük kanunu'], ['30 kg vb. eşya', '30 kilogram ve benzeri eşya'],
    ['2009/15481 sayılı', '2009 bölü 15481 sayılı'], ['(Mülga ibare:RG-1/4/2020-31086) (…) alınır', '(Mülga ibare:Resmî Gazete, 1 Nisan 2020, 31086) alınır'], ['5/3 md.', '5 bölü 3. madde'], ['Gümrük memuru. İkinci.', 'Gümrük memuru. İkinci.'], ['', ''],
  ]) assert.equal(okunus(yazi), ses, yazi);
});

test('Sesli anlatım: uzun metin kayıpsız, kısa parçalara bölünür', () => {
  const s = 'Bu maddenin 2. Fıkrası uygulanır. ' + 'Gümrük idaresi eşyayı muayene eder, belgeleri inceler ve sonucu yazar; '.repeat(12) + 'son. A. Genel';
  const L = parcala(s); assert.ok(L.length > 4); assert.ok(L.every(x => x.length <= 220)); assert.equal(L.join(' '), s);
  assert.ok(!L.some(x => /2\.$/.test(x))); assert.deepEqual(parcala('—'), []); assert.deepEqual(parcala('x'.repeat(500)).map(x => x.length), [220, 220, 60]);
});

test('Sesli anlatım: Safari’de 2x ölçüldükçe gerçekten iki kata yaklaşır, 1x değişmez', () => {
  const metin = 'Gümrük idaresi eşyayı muayene eder ve sonucu beyannamenin üzerine yazar.', w = agirlik(metin);
  // Varsayımsal cihaz: 1’in üstündeki her 0,1 hızı 0,3 kat artırır (2 yazılınca 4 kat).
  let k = olc(null, { hiz: 1, metin, saniye: w / 14, apple: true }); assert.equal(deger(k, 1, true), 1); assert.equal(ilkDeger(2, true), 1.2);
  for (let i = 0; i < 12; i++) k = olc(k, { hiz: 2, metin, saniye: w / 14 / (1 + (deger(k, 2, true) - 1) * 3), apple: true });
  assert.ok(Math.abs(1 + (deger(k, 2, true) - 1) * 3 - 2) < 0.05); assert.equal(deger(null, 0.5, true), 0.5); assert.equal(deger(null, 2, false), 2);
  assert.equal(olc(k, { hiz: 2, metin: 'Kısa.', saniye: 1, apple: true }), k);
});

const kur = () => {
  const soylenen = [], synth = { speaking: false, pending: false, speak(u) { this.speaking = true; soylenen.push(u); u.onstart(); }, cancel() { this.speaking = false; } };
  class Soz { constructor(t) { this.text = t; } }
  const o = new Okuyucu({ synth, Soz }); return { o, synth, soylenen, bitir: () => { synth.speaking = false; soylenen.at(-1).onend(); } };
};
const bekle = () => new Promise(r => setTimeout(r, 100));

test('Sesli anlatım: hız değişince ve duraklatınca kaldığı sözcükten sürer', async () => {
  const { o, soylenen, bitir } = kur(); o.ac([{ metin: 'Birinci paragraf burada okunur.' }, { metin: 'İkinci paragraf.' }]);
  soylenen[0].onboundary({ name: 'word', charIndex: 17 }); o.hizSec(2); await bekle();
  assert.equal(soylenen[1].text, 'burada okunur.'); assert.equal(soylenen[1].rate, 2);
  soylenen[0].onend(); assert.equal(soylenen.length, 2); // kesilen sözün geç gelen olayı sırayı bozmaz
  soylenen[1].onboundary({ name: 'word', charIndex: 7 }); o.duraklat(); assert.equal(o.durum, 'durdu'); o.oynat(); assert.equal(soylenen[2].text, 'okunur.');
  bitir(); assert.equal(soylenen[3].text, 'İkinci paragraf.'); bitir(); assert.equal(o.durum, 'bitti'); o.oynat(); assert.equal(soylenen.at(-1).text, 'Birinci paragraf burada okunur.');
});

test('Sesli anlatım: sessizce kopan ses sürer, hep koparsa durur ve söyler', () => {
  const { o, synth, soylenen } = kur(); o.ac([{ metin: 'Bir paragraf.' }]); synth.speaking = false;
  o.yokla(); o.yokla(); assert.equal(soylenen.length, 2);
  for (let i = 0; i < 8; i++) { synth.speaking = false; o.yokla(); } assert.equal(o.durum, 'durdu'); assert.match(o.hata, /Ses kesildi/);
});

test('Sesli anlatım: yalnız Türkçe ses seçilir', () => {
  assert.equal(turkceSes([{ lang: 'en-US', name: 'A' }]), null);
  assert.equal(turkceSes([{ lang: 'en-US', name: 'A' }, { lang: 'tr_TR', name: 'Yelda' }, { lang: 'tr-TR', name: 'Emel Natural' }]).name, 'Emel Natural');
});

test('Mevzuat sesi: mülga satır atlanır, satırdaki yürürlük metni kalır', () => {
  for (const s of ['(Mülga ikinci paragraf: 18/6/2009-5911/68 md.)', '2. (Mülga: 18/6/2009-5911/68 md.)', 'a) (MÜLGA: 18/6/2009-5911/68 md.)[131]', '(Mülga)[14] (…)']) assert.equal(mevzuatSesSatiri(s), '');
  assert.equal(mevzuatSesSatiri('(Mülga birinci cümle: 1/1/2000.) (…)[130] Bu madde uygulanır.'), 'Bu madde uygulanır.');
  assert.equal(mevzuatSesSatiri('Mülga kanunlara ilişkin başvurular incelenir.'), 'Mülga kanunlara ilişkin başvurular incelenir.');
  assert.equal(mevzuatSesSatiri('(Değişik: 18/6/2009.) Yeni hüküm.'), '(Değişik: 18/6/2009.) Yeni hüküm.');
});
