import test from 'node:test';
import assert from 'node:assert/strict';
import { islemRehberi, yurtdisiGun, sureAsimi, kullanabilirMi, ara, maddeBul, kaynakDenetimi, CEZA_TABANI } from '../modules/tasit.js';
import { OLAYLAR, TEST } from '../data/tasit/olaylar.js';
import { SORULAR, KATEGORILER } from '../data/tasit/sss.js';
import { DUZENLEMELER, KATMANLAR } from '../data/tasit/mevzuat.js';

const temel = { amac: 'turistik', uyruk: 'tc', ikametYurtdisi: true, yurtdisiGun: 250, kayitUlke: 'ikamet', malik: 'kendisi', mulkiyetBelgesi: true, sigorta: 'gecerli', ayniyet: true };
const r = (ek = {}) => islemRehberi({ ...temel, ...ek });

test('örnek olayların hepsi beklenen sonucu verir', () => {
  for (const o of OLAYLAR) {
    if (o.girdi) {
      const s = islemRehberi(o.girdi);
      assert.equal(s.sonuc, o.beklenen, o.id + ' ' + JSON.stringify(s.adimlar.map(a => a.durum)));
      if (o.sure) assert.equal(s.sure?.gun, o.sure, o.id + ' süre');
    }
    if (o.kullanim) assert.equal(kullanabilirMi(o.kullanim).sonuc, o.beklenen, o.id);
    for (const d of o.dayanak) assert.ok(maddeBul(d)?.madde, o.id + ' dayanak ' + d);
  }
});

// 1. 185 gün ve yerleşiklik
test('185 gün: Bakanlık SSS örneği 225 gün; kesintisiz değil', () => {
  const s = yurtdisiGun([{ cikis: '2022-03-07', giris: '2022-06-05' }, { cikis: '2022-09-15', giris: '2022-12-14' }, { cikis: '2023-01-21', giris: '2023-03-07' }], '2023-03-07');
  assert.equal(s.gun, 225); assert.equal(s.yeterli, true); assert.equal(s.kesintisiz185, false);
});
test('185 gün: pencere dışındaki günler sayılmaz, hâlâ yurt dışında olan sayılır', () => {
  const s = yurtdisiGun([{ cikis: '2021-01-01', giris: '2022-06-01' }, { cikis: '2022-12-01', giris: null }], '2023-03-07');
  assert.equal(s.gun, 86 + 96); assert.equal(s.pencere[0], '2022-03-07');
});
test('185 gün: tam 185 yeterli, 184 yetmez', () => {
  assert.equal(r({ yurtdisiGun: 185 }).sonuc, 'uygun');
  assert.equal(r({ yurtdisiGun: 184 }).sonuc, 'uygun-degil');
});
test('185 gün: kesintisiz uzun kalış ve hatalı kayıt uyarısı', () => {
  assert.equal(yurtdisiGun([{ cikis: '2025-06-01', giris: null }], '2026-01-01').kesintisiz185, true);
  assert.ok(yurtdisiGun([{ cikis: '2025-06-01', giris: '2025-05-01' }], '2026-01-01').hatalar.length);
  assert.equal(yurtdisiGun([], 'yanlis').gun, null);
});
test('yerleşiklik farkı: 185 günü dolduran ama ikamet tesis etmeyen yerleşik sayılmaz', () => {
  const s = r({ ikametYurtdisi: false, yurtdisiGun: 300 });
  assert.equal(s.sonuc, 'uygun-degil');
  assert.ok(s.sart.some(x => /yerleşik kişiye/.test(x)));
});
test('ikamet bilgisi yoksa sonuç “ek bilgi gerekli”', () => assert.equal(r({ ikametYurtdisi: null }).sonuc, 'eksik'));
test('gün sayısı yoksa ek bilgi gerekli', () => assert.equal(r({ yurtdisiGun: null }).sonuc, 'eksik'));
test('son 185 gün kesintisiz değilse süre düşümü uyarısı', () => assert.ok(r({ son185Kesintisiz: false }).dikkat.some(x => /m\.6\/5-6/.test(x))));
test('kesin dönüş: 300 gün yurt dışında olsa da getiremez', () => assert.equal(r({ kesinDonus: true, ikametYurtdisi: false, yurtdisiGun: 300 }).sonuc, 'uygun-degil'));

// 2. Emeklilik istisnaları
test('emekli: ilk getirişte 185 gün aranmaz', () => assert.equal(r({ yurtdisiGun: 100, emekli: true, emeklilikBelgesi: 'uygun', emeklilikSonrasiIlk: true }).sonuc, 'uygun'));
test('emekli: kalan süre için dönüşte 185 gün aranmaz', () => assert.equal(r({ yurtdisiGun: 50, emekli: true, emeklilikBelgesi: 'uygun', kalanSureIcinDonus: true }).sonuc, 'uygun'));
test('emekli: ilk getiriş değilse 185 gün aranır', () => assert.equal(r({ yurtdisiGun: 100, emekli: true, emeklilikBelgesi: 'uygun', emeklilikSonrasiIlk: false }).sonuc, 'uygun-degil'));
test('emekli: belge uygun değilse (bireysel emeklilik) istisna uygulanmaz', () => {
  const s = r({ yurtdisiGun: 100, emekli: true, emeklilikBelgesi: 'uygun-degil', emeklilikSonrasiIlk: true });
  assert.equal(s.sonuc, 'uygun-degil');
  assert.ok(s.adimlar.some(a => a.durum === 'istisna' && /tanıma uymuyor/.test(a.cevap)));
});
test('emekli: belge görülmediyse ek bilgi gerekli', () => assert.equal(r({ emekli: true, emeklilikBelgesi: null }).sonuc, 'eksik'));
test('emekli: vekâletle gelen taşıtta emekli muafiyeti yok', () => {
  const s = r({ yurtdisiGun: 100, emekli: true, emeklilikBelgesi: 'uygun', emeklilikSonrasiIlk: true, malik: 'vekalet', vekaletBelgesi: 'gecerli', malikYerlesik: true });
  assert.equal(s.sonuc, 'uygun-degil');
});
test('emekli: süre yenileme hatırlatması', () => assert.ok(r({ emekli: true, emeklilikBelgesi: 'uygun' }).dikkat.some(x => /m\.19\/8/.test(x))));

// 3. Çifte vatandaşlık ve Mavi Kart
test('çifte vatandaş turistik kolaylıkla 730 gün alır', () => assert.equal(r({ uyruk: 'cifte' }).sure.gun, 730));
test('Mavi Kart sahibi turistik kolaylıkla 730 gün alır', () => assert.equal(r({ uyruk: 'mavi' }).sure.gun, 730));
test('çifte vatandaş MA-MZ (karne) yolundan yararlanamaz', () => assert.equal(islemRehberi({ amac: 'calisma-ogrenim', uyruk: 'cifte' }).sonuc, 'uygun-degil'));
test('yabancı öğrenci için ayrı kapsam gösterilir', () => {
  const s = islemRehberi({ amac: 'calisma-ogrenim', uyruk: 'yabanci' });
  assert.equal(s.sonuc, 'istisna'); assert.equal(s.ayriKapsam, 'karne');
});

// 4. Süre sınırları
test('yabancı: süre ikamet izniyle sınırlı, 730’u aşmaz', () => {
  assert.equal(r({ uyruk: 'yabanci', oturmaIzniGun: 1000 }).sure.gun, 730);
  assert.equal(r({ uyruk: 'yabanci', oturmaIzniGun: 120 }).sure.gun, 120);
});
test('yabancı: kalış süresi bilinmiyorsa ek bilgi', () => assert.equal(r({ uyruk: 'yabanci' }).sonuc, 'eksik'));
test('AB, EFTA, Birleşik Krallık: 185 sağlanmazsa bir ay; hak kullanılmışsa olmaz; bilinmiyorsa ek bilgi', () => {
  assert.equal(r({ yurtdisiGun: 100, ikametBolge: 'uk', birAyKullanildi: false }).sure.gun, 30);
  assert.equal(r({ yurtdisiGun: 100, ikametBolge: 'ab-efta', birAyKullanildi: true }).sonuc, 'uygun-degil');
  assert.equal(r({ yurtdisiGun: 100, ikametBolge: 'ab-efta', birAyKullanildi: null }).sonuc, 'eksik');
  assert.equal(r({ yurtdisiGun: 100, ikametBolge: 'diger', birAyKullanildi: false }).sonuc, 'uygun-degil');
});
test('önceki 730 gün bitmiş: taşıt 185 gün yurt dışında kalmışsa yeniden 730', () => assert.equal(r({ oncekiTamKullanim: true, tasitYurtdisiGun: 200 }).sure.gun, 730));
test('önceki 730 gün bitmiş: taşıt bilgisi yoksa ek bilgi', () => assert.equal(r({ oncekiTamKullanim: true, tasitYurtdisiGun: null }).sonuc, 'eksik'));
test('şirket taşıtı 90 gün; ortak veya çalışan değilse olmaz', () => {
  assert.equal(r({ malik: 'sirket', sirketBagi: true }).sure.gun, 90);
  assert.equal(r({ malik: 'sirket', sirketBagi: false }).sonuc, 'uygun-degil');
});
test('kiralık taşıt kira süresini aşamaz', () => assert.equal(r({ malik: 'kiralik', kiraGun: 60 }).sure.gun, 60));

// 5. Mülkiyet ve kayıt ülkesi
test('taşıt ikamet ülkesi dışında kayıtlı: AB/EFTA içi kabul, Birleşik Krallık ve diğerleri değil', () => {
  assert.equal(r({ kayitUlke: 'ab-efta-baska', ikametBolge: 'ab-efta' }).sonuc, 'uygun');
  assert.equal(r({ kayitUlke: 'ab-efta-baska', ikametBolge: 'uk' }).sonuc, 'uygun-degil');
  assert.equal(r({ kayitUlke: 'diger' }).sonuc, 'uygun-degil');
});
test('mülkiyet belgesi yoksa veya ayniyet uyuşmuyorsa giriş yok', () => {
  assert.equal(r({ mulkiyetBelgesi: false }).sonuc, 'uygun-degil');
  assert.equal(r({ ayniyet: false }).sonuc, 'uygun-degil');
});
test('sigorta yoksa ek şart (poliçe yaptırılmalı)', () => assert.equal(r({ sigorta: 'yok' }).sonuc, 'istisna'));

// 6. Vekâletname
test('vekâlet: geçersiz belge giriş vermez; malik yerleşik değilse olmaz; bilinmiyorsa ek bilgi', () => {
  assert.equal(r({ malik: 'vekalet', vekaletBelgesi: 'gecersiz', malikYerlesik: true }).sonuc, 'uygun-degil');
  assert.equal(r({ malik: 'vekalet', vekaletBelgesi: 'gecerli', malikYerlesik: false }).sonuc, 'uygun-degil');
  assert.equal(r({ malik: 'vekalet', vekaletBelgesi: 'gecerli', malikYerlesik: null }).sonuc, 'eksik');
  assert.ok(r({ malik: 'vekalet', vekaletBelgesi: 'gecerli', malikYerlesik: true }).belgeler.some(b => /vekâletname/.test(b)));
});
test('Türkiye’de yerleşik kişi vekâletle de getiremez', () => assert.equal(r({ ikametYurtdisi: false, malik: 'vekalet', vekaletBelgesi: 'gecerli', malikYerlesik: true }).sonuc, 'uygun-degil'));

// 7. Taşıtı kullanabilecek kişiler
test('kullanım: yurt dışında ikamet eden eş kullanır; Türkiye’de yerleşik eş kullanamaz; acil istisna', () => {
  assert.equal(kullanabilirMi({ yakinlik: 'es-usul-furu', yurtdisiIkamet: true, hakSahibiTurkiyede: true }).sonuc, 'uygun');
  assert.equal(kullanabilirMi({ yakinlik: 'es-usul-furu', yurtdisiIkamet: false, hakSahibiTurkiyede: true }).sonuc, 'uygun-degil');
  assert.equal(kullanabilirMi({ yakinlik: 'diger', yurtdisiIkamet: false, hakSahibiTurkiyede: true, hakSahibiTasitta: true, acil: true }).sonuc, 'istisna');
});
test('kullanım: hak sahibi yurt dışındayken kimse kullanamaz; arkadaş ancak hak sahibi taşıttayken', () => {
  assert.equal(kullanabilirMi({ yakinlik: 'es-usul-furu', yurtdisiIkamet: true, hakSahibiTurkiyede: false }).sonuc, 'uygun-degil');
  assert.equal(kullanabilirMi({ yakinlik: 'diger', yurtdisiIkamet: true, hakSahibiTurkiyede: true, hakSahibiTasitta: false }).sonuc, 'uygun-degil');
  assert.equal(kullanabilirMi({ yakinlik: 'diger', yurtdisiIkamet: true, hakSahibiTurkiyede: true, hakSahibiTasitta: true }).sonuc, 'uygun');
  assert.equal(kullanabilirMi({ yakinlik: 'diger', yurtdisiIkamet: null, hakSahibiTurkiyede: true }).sonuc, 'eksik');
});

// 8. Süre aşımı
test('süre aşımı: 1, 2, 3 aya kadar 241; üç ayı aşan 238/1-b', () => {
  assert.match(sureAsimi('2026-03-01', '2026-03-20').hukum, /241\/3-l/);
  assert.match(sureAsimi('2026-03-01', '2026-04-15').hukum, /241\/4-g/);
  assert.match(sureAsimi('2026-03-01', '2026-06-01').hukum, /241\/5-b/);
  assert.match(sureAsimi('2026-03-01', '2026-06-02').hukum, /238\/1-b/);
  assert.equal(sureAsimi('2026-03-01', '2026-02-27').asim, false);
});
test('süre aşımı: tutar yalnız doğrulanan yılda verilir, başka yılda verilmez', () => {
  assert.equal(sureAsimi('2026-03-01', '2026-03-20').tutar, CEZA_TABANI[2026].kat2);
  assert.equal(sureAsimi('2027-03-01', '2027-04-01').tutar, 3818);
  assert.equal(sureAsimi('2027-03-01', '2027-05-01').tutar, 7636);
  assert.equal(sureAsimi('2027-03-01', '2027-06-01').tutar, 11454);
  assert.match(sureAsimi('2027-03-01', '2027-03-20').tutarKaynak, /Seri 219/);
  assert.equal(sureAsimi('2027-03-01', '2027-06-02').tutar, null);
  const gecis = sureAsimi('2026-12-20', '2027-01-05');
  assert.equal(gecis.tutar, null); assert.match(gecis.tutarKaynak, /farklı yıllarda/);
  const y = sureAsimi('2028-03-01', '2028-03-20');
  assert.equal(y.tutar, null); assert.match(y.tutarKaynak, /doğrulanmadı/);
});

// 9. Eski ve yeni hükümler
test('2026 değişiklikleri işli: emeklilik belgesi tanımı ve m.26 (14.8.2026)', () => {
  const t = DUZENLEMELER.find(d => d.id === 'teblig');
  assert.match(t.rg, /14\/8\/2026/);
  assert.match(maddeBul('teblig:m.4').madde.ozet, /14\.8\.2026/);
  assert.match(maddeBul('teblig:m.26').madde.ozet, /14\.8\.2026/);
  assert.match(maddeBul('karar:m.19/8').madde.ozet, /yeniden verilir/);
});
test('açıklayıcı kaynaklar bağlayıcı katmandan ayrı', () => {
  assert.equal(KATMANLAR.find(k => k.id === 'aciklayici').bagli, false);
  for (const d of DUZENLEMELER.filter(d => d.katman === 'aciklayici')) assert.doesNotMatch(d.tur, /^(Kanun|Yönetmelik|Tebliğ)$/);
});

// 10. Çelişen veya eksik veri, kaynak denetimi, arama
test('kaynak denetimi: bütün madde atıfları mevcut', () => assert.deepEqual(kaynakDenetimi().eksik, []));
test('çelişen girdi: ikamet yok ama 185 tamam → şartlar sağlanmıyor, gerekçe yazılı', () => {
  const s = r({ ikametYurtdisi: false, yurtdisiGun: 200, emekli: true, emeklilikBelgesi: 'uygun', emeklilikSonrasiIlk: true });
  assert.equal(s.sonuc, 'uygun-degil'); assert.equal(s.sure, null);
});
test('SSS: en az 60 soru, yedi kategori, tekrar yok, dayanakları mevcut', () => {
  assert.ok(SORULAR.length >= 60);
  assert.deepEqual([...new Set(SORULAR.map(s => s.kat))].sort(), Object.keys(KATEGORILER).sort());
  assert.equal(new Set(SORULAR.map(s => s.s)).size, SORULAR.length);
  assert.equal(new Set(SORULAR.map(s => s.id)).size, SORULAR.length);
});
test('arama: “238. madde”, “185 gün”, “vekâletname”, “taşıtsız çıkış”, “şirket aracı”, “kimler araç getiremez”', () => {
  assert.equal(ara('238. madde').maddeler[0].ref, 'kanun:m.238');
  assert.ok(ara('185 gün').sorular.some(s => s.id === 'c1'));
  assert.ok(ara('vekâletname').maddeler.some(m => m.ref === 'teblig:m.23'));
  assert.ok(ara('taşıtsız çıkış').maddeler.some(m => m.ref === 'teblig:m.27'));
  assert.ok(ara('şirket aracı').sorular.some(s => s.id === 'a10'));
  assert.ok(ara('Kimler araç getiremez?').sorular.some(s => s.kat === 'B'));
  assert.ok(ara('emeklilik istisnası').maddeler.some(m => m.ref === 'karar:m.19/5'));
  assert.ok(ara('süre aşımı').maddeler.some(m => m.ref === 'kanun:m.241'));
});
test('bilgi testi: her soruda tek doğru cevap ve geçerli dayanak', () => {
  for (const q of TEST) { assert.equal(q.y.length, 3); assert.ok(!q.y.includes(q.d)); assert.ok(maddeBul(q.dayanak)?.madde, q.dayanak); }
});

test('185 gün: iç içe ve kısmen çakışan seyahatler bir kez sayılır ve kesin sonuç üretmez', () => {
  const sonuc = yurtdisiGun([
    { cikis: '2026-01-01', giris: '2026-05-01' },
    { cikis: '2026-01-15', giris: '2026-02-01' },
    { cikis: '2026-03-01', giris: '2026-06-01' },
  ], '2026-06-01');
  assert.equal(sonuc.gun, 151);
  assert.equal(sonuc.hatalar.length, 2);
  assert.equal(sonuc.yeterli, null);
  assert.equal(sonuc.kesintisiz185, null);
});

test('238/3 yalnız üç ay aşılınca doğrulanmış yılın alt sınırını uygular', () => {
  const hesap = (yil, vergi, gun = '02') => sureAsimi(yil + '-03-01', yil + '-06-' + gun, vergi);
  assert.equal(hesap(2027, 20000, '01').tutar, 11454);
  assert.equal(hesap(2026, 20000).ham, 5000);
  assert.equal(hesap(2026, 20000).tutar, 11952);
  assert.equal(hesap(2027, 20000).tutar, 15272);
  assert.equal(hesap(2027, 80000).tutar, 20000);
  for (const r of [hesap(2028, 20000), sureAsimi('2026-11-01', '2027-02-02', 20000)]) {
    assert.equal(r.altSinir, null);
    assert.equal(r.tutar, null);
  }
});
