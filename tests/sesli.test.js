import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { sayi, sesMetni } from '../scripts/akademi-ses-metin.mjs';
import { agirlik, deger, ilkDeger, okunus, olc, parcala } from '../modules/sesli-metin.js';
import { KayitCalar, Okuyucu, kayitSaniyeleri, metinIzi, turkceSes } from '../modules/sesli.js';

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

test('Ders kaydı: metin değişirse eski kayıt çalınmaz; hız ve paragraf geçişi kayıtta çalışır', () => {
  const L = [{ metin: 'Bir.' }, { metin: 'İki.' }, { metin: 'Üç.' }], P = L.map((x, i) => [metinIzi(x.metin), i * 10]);
  assert.deepEqual(kayitSaniyeleri(L, P), [0, 10, 20]); assert.equal(kayitSaniyeleri([L[0], { metin: 'İki!' }, L[2]], P), null); assert.equal(kayitSaniyeleri(L.slice(1), P), null);
  const ses = { currentTime: 0, play() { this.caliyor = true; return Promise.resolve(); }, pause() { this.caliyor = false; } }, c = new KayitCalar({ ses });
  c.ac(L, 1, { adres: 'a.mp3', bas: [0, 10, 20] }); assert.equal(ses.currentTime, 10); c.hizSec(2); assert.equal(ses.playbackRate, 2); assert.equal(ses.currentTime, 10);
  ses.currentTime = 21; ses.ontimeupdate(); assert.equal(c.p, 2); c.git(0); assert.equal(ses.currentTime, 0); c.duraklat(); assert.equal(ses.caliyor, false); c.oynat(); ses.onended(); assert.equal(c.durum, 'bitti');
});

test('Ders kaydı: dizindeki her kaydın dosyası vardır, saniyeler artar', () => {
  const yol = new URL('../data/akademi/ses/', import.meta.url), D = JSON.parse(readFileSync(new URL('dizin.json', yol), 'utf8')); assert.ok(Object.keys(D).length);
  for (const [k, x] of Object.entries(D)) { assert.ok(existsSync(new URL(k + '.mp3', yol)), k); assert.ok(x.parcalar.every((p, i) => !i || p[1] > x.parcalar[i - 1][1]), k); }
});

test('Ders kaydı: sayılar yazıyla söylenir', () => {
  assert.equal(sayi(1999), 'bin dokuz yüz doksan dokuz'); assert.equal(sayi(200000), 'iki yüz bin'); assert.equal(sayi(15481), 'on beş bin dört yüz seksen bir');
  assert.equal(sesMetni('241 inci maddenin 2. fıkrası, m.12, %18’i, 15’inci gün'), 'iki yüz kırk birinci maddenin ikinci fıkrası, madde on iki, yüzde on sekizi, on beşinci gün');
  assert.equal(sesMetni('234 = VErgi kaybı, 1 + 1; CIF kıymeti, AYM 15, İL'), 'iki yüz otuz dört eşittir Vergi kaybı, bir artı bir; sif kıymeti, a ye me on beş, il');
});
