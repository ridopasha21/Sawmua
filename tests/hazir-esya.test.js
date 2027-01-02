import test from 'node:test';
import assert from 'node:assert/strict';
import { hazirAra, hazirBul, hazirGeriGetir, hazirHesap, hazirListe, hazirSatir, hazirSil, masaBaglantisi, silinenler } from '../modules/hazir-esya.js';
import { otvKarari } from '../modules/ithalat-otv-kdv.js';
import { cents } from '../kemt/model.js';

const T = '2026-12-22';
const depo = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const bul = ad => hazirListe.find(x => x.ad === ad);

test('Listede 400 farklı eşya var; numara ve ad tekrarı yok, kodlar 2026 cetvelinde', () => {
  assert.equal(hazirListe.length, 400);
  assert.equal(new Set(hazirListe.map(x => x.no)).size, 400);
  assert.equal(new Set(hazirListe.map(x => x.ad)).size, 400);
  for (const x of hazirListe) { assert.ok(otvKarari(x.gtip.replaceAll('.', '')), x.ad); assert.match(x.kiymet, /^[1-9]\d*$/, x.ad); }
});
test('Her eşya ya tam hesaplanır ya da eksik vergisini söyler; onaylanan listeyle aynı sayılar', () => {
  let tamam = 0;
  for (const x of hazirListe) {
    const s = hazirHesap(x, T);
    assert.deepEqual(s.hatalar, [], x.ad);
    if (s.tamam) tamam++;
    else { assert.ok(s.eksik.length, x.ad); assert.equal(s.deger, null); assert.throws(() => hazirSatir(x, T, '1', x.kiymet), /eksik vergi/); }
  }
  // İki cam bardakta GV menşenin DTÖ üyeliğine bağlı (7013). Diş macunu, uyku tulumu, yorgan, ilaç, bavul, çanta, telefon kılıfı, el feneri, deri saat kayışı, ağız suyu ve gıda takviyesinde KDV 02.01.2027’den beri niteliğe göre seçilir.
  assert.equal(tamam, 304);
  const p = hazirHesap(bul('Parfüm (EDP) 50 ml'), T);
  assert.equal(p.toplam, 308000n); assert.equal(p.deger, 693000n);
  assert.equal(hazirHesap(bul('Malt viski 700 ml, %40'), T).deger, 372458n);
});
test('Miktar ve değiştirilen kıymet hesaba girer; doğrulama aralığı dışındaki tarihte sonuç uydurulmaz', () => {
  const p = bul('Parfüm (EDP) 50 ml');
  assert.equal(cents(hazirSatir(p, T, '3', '1.000,00').cif), 300000n);
  assert.equal(hazirHesap(p, '2027-02-01').tamam, false);
});
test('Silinen eşya geri getirilebilir; bozuk kayıt listeyi bozmaz', () => {
  const d = depo();
  hazirSil(3, d); hazirSil(7, d); assert.deepEqual([...silinenler(d)], [3, 7]);
  hazirGeriGetir(3, d); assert.deepEqual([...silinenler(d)], [7]);
  hazirGeriGetir(null, d); assert.equal(silinenler(d).size, 0);
  assert.equal(silinenler({ getItem: () => '{bozuk' }).size, 0);
  assert.equal(silinenler({ getItem: () => '[9999,"x"]' }).size, 0);
});
test('Masa bağlantısı eşyanın birimini ve kap bilgisini taşır', () => {
  const q = new URL(masaBaglantisi(bul('Rom 700 ml, %40'), T), 'https://x/kemt/').searchParams;
  assert.deepEqual([q.get('birim'), q.get('giris'), q.get('hacim'), q.get('derece'), q.get('date')], ['şişe', 'birim', '700', '40', T]);
  assert.equal(hazirBul(401), null);
});
test('Arama: ad, grup ve GTİP; Türkçe harf ve kelime sırası fark etmez', () => {
  const ad = q => hazirAra(q).map(x => x.ad);
  assert.ok(ad('deri canta').includes('El çantası, deri'));
  assert.ok(ad('ISIRMAZ').length === 0 && hazirAra('').length === 400);
  assert.deepEqual(ad('8516.32').sort(), hazirListe.filter(x => x.gtip.startsWith('8516.32')).map(x => x.ad).sort());
  assert.ok(ad('durbun').includes('Dürbün'));
  assert.ok(ad('çanta').length > 2 && ad('çanta').every(x => /çanta/i.test(x)));
  assert.ok(ad('kozmetik').length > 5); // ada uyan yoksa grup
});
