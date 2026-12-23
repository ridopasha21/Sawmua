// Yabancı plakalı kişisel kara taşıtları: kural motoru (turistik kolaylıklar, 1 No.lu Taşıt Takip Programı).
// Saf fonksiyonlar; arayüz yok. Kurallar data/tasit/mevzuat.js’teki madde kimliklerine bağlanır.
// Sonuç idari izin veya ret kararı değildir; resmî kayıt (Emniyet giriş-çıkış, Taşıt Takip Programı) ve memurun değerlendirmesi esastır.
import { DUZENLEMELER, KATMANLAR } from '../data/tasit/mevzuat.js';
import { SORULAR } from '../data/tasit/sss.js';

const GUN = 86400000;
const t = s => Date.parse(s + 'T00:00:00Z');
const siralamaTarihi = s => Number.isFinite(t(s)) ? t(s) : Infinity;
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const birYilOnce = s => { const d = new Date(t(s)); d.setUTCFullYear(d.getUTCFullYear() - 1); return d.getTime(); };
export const ayEkle = (s, n) => { const d = new Date(t(s)); const g = d.getUTCDate(); d.setUTCMonth(d.getUTCMonth() + n); if (d.getUTCDate() !== g) d.setUTCDate(0); return iso(d.getTime()); };

/**
 * Yurt dışında geçirilen gün sayısı (yerleşiklik hesabı, Karar m.3/1-z; Bakanlık SSS 4 örneği).
 * seyahatler: [{ cikis: 'YYYY-MM-DD' (Türkiye’den çıkış), giris: 'YYYY-MM-DD' | null (Türkiye’ye dönüş; null = hâlâ yurt dışında) }]
 * tarih: Türkiye’ye girişin yapılmak istendiği gün. Pencere: aynı günün bir yıl öncesi ile tarih arası.
 * Gün sayısı = dönüş − çıkış (SSS örneğinde 07.03–05.06 = 90 gün). Kayıtlar resmî değildir; yalnız yardımcı hesap.
 */
export function yurtdisiGun(seyahatler, tarih) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarih ?? '')) return { gun: null, hata: 'Giriş tarihi gerekli.' };
  const son = t(tarih), bas = birYilOnce(tarih);
  let gun = 0, kesintisizBas = null; const hatalar = [];
  const sirali = [...(seyahatler ?? [])].filter(x => x?.cikis || x?.giris).sort((a, b) => siralamaTarihi(a.cikis) - siralamaTarihi(b.cikis));
  let birlesik = null;
  const ekle = ([c, g]) => {
    const a = Math.max(c, bas), b = Math.min(g, son);
    if (b > a) gun += Math.round((b - a) / GUN);
    if (g >= son && c <= son) kesintisizBas = c;
  };
  for (const s of sirali) {
    const c = t(s.cikis), g = s.giris ? t(s.giris) : son;
    if (Number.isNaN(c) || Number.isNaN(g)) { hatalar.push('Tarih okunamadı: ' + (s.cikis ?? '') + ' – ' + (s.giris ?? '')); continue; }
    if (g < c) { hatalar.push('Dönüş çıkıştan önce: ' + s.cikis); continue; }
    if (g === c) continue;
    if (birlesik && c < birlesik[1]) {
      hatalar.push('Seyahatler çakışıyor: ' + s.cikis);
      birlesik[1] = Math.max(birlesik[1], g);
    } else {
      if (birlesik) ekle(birlesik);
      birlesik = [c, g];
    }
  }
  if (birlesik) ekle(birlesik);
  const kesintisiz185 = kesintisizBas !== null && (son - kesintisizBas) / GUN >= 185;
  return { gun, pencere: [iso(bas), tarih], yeterli: hatalar.length ? null : gun >= 185, kesintisiz185: hatalar.length ? null : kesintisiz185, hatalar };
}

// Usulsüzlük cezası (4458 s. K. m.241): temel tutar her yıl yeniden değerleme oranıyla artar (m.241/2).
// Yalnız resmî kaynakta görülen yılın tutarları; başka yıl için tutar verilmez.
export const CEZA_TABANI = Object.freeze({
  2026: { kat2: 2988, kat4: 5976, kat6: 8964, kat8: 11952, kaynak: 'Ticaret Bakanlığı · Yolcu Beraberi Taşıtlar SSS 13 ve 40 (10.8.2026)' },
  // Seri 219 m.2 ve 5: 1 Ocak 2027’den itibaren taban 1.909 TL. Katsayılar GK m.241.
  2027: { kat2: 1909 * 2, kat4: 1909 * 4, kat6: 1909 * 6, kat8: 1909 * 8, kaynak: 'Gümrük Genel Tebliği (Gümrük İşlemleri) Seri 219, m.2 ve 5 · RG 10.12.2026/33456' },
});

/** Süre aşımı: hangi hüküm, varsa o yılın tutarı. sureSonu: izin süre sonu; cikis: yurt dışı edildiği veya tespit günü. */
export function sureAsimi(sureSonu, cikis) {
  if (!sureSonu || !cikis) return null;
  if (t(cikis) <= t(sureSonu)) return { asim: false, metin: 'Süre içinde: ceza yok.' };
  const yil = Number(cikis.slice(0, 4));
  // Yıl geçişinde uygulanacak ceza yılı ayrıca teyit edilir; yeni tutarı geriye yürütme.
  const yilGecisi = yil === 2027 && sureSonu.slice(0, 4) !== '2027';
  const tab = yilGecisi ? null : CEZA_TABANI[yil];
  const kademe = [[1, 'kat2', '241/3-l', 'iki katı'], [2, 'kat4', '241/4-g', 'dört katı'], [3, 'kat6', '241/5-b', 'altı katı']]
    .find(([ay]) => t(cikis) <= t(ayEkle(sureSonu, ay)));
  const gun = Math.round((t(cikis) - t(sureSonu)) / GUN);
  if (kademe) {
    const [ay, k, madde, kat] = kademe;
    return { asim: true, gun, hukum: '4458 s. K. m.' + madde, metin: gun + ' gün aşım (' + ay + ' aya kadar): usulsüzlük cezası, temel tutarın ' + kat + '.',
      tutar: tab ? tab[k] : null, tutarKaynak: tab ? yil + ' yılı · ' + tab.kaynak : yilGecisi ? 'Süre sonu ve işlem farklı yıllarda. Uygulanacak ceza yılını ayrıca doğrula.' : yil + ' yılı tutarı bu sitede doğrulanmadı; yılın ilan edilen tutarına bak.',
      dayanak: ['kanun:m.241', 'teblig:m.19'] };
  }
  return { asim: true, gun, hukum: '4458 s. K. m.238/1-b', metin: gun + ' gün aşım (üç ayı geçiyor): taşıtın gümrük vergileri tutarının dörtte biri idari para cezası; izin iptal edilir, taşıt teslim alınır.',
    tutar: null, tutarKaynak: 'Vergi tutarı taşıtın kıymetine göre hesaplanır.', dayanak: ['kanun:m.238', 'teblig:m.19'] };
}

/**
 * Taşıtı kimin kullanabileceği (Karar m.17–19, Tebliğ m.26).
 * k: { yakinlik: 'hak-sahibi'|'es-usul-furu'|'diger', yurtdisiIkamet, hakSahibiTasitta, hakSahibiTurkiyede, acil, kapsam: 'turistik'|'karne' }
 */
export function kullanabilirMi(k) {
  const d = [];
  if (k.yakinlik === 'hak-sahibi') return { sonuc: 'uygun', metin: 'Hak sahibi taşıtı izin süresince kullanabilir.', dayanak: ['karar:m.19/7'] };
  if (k.kapsam === 'karne') {
    if (k.yakinlik === 'es-usul-furu') return { sonuc: 'uygun', metin: 'MA-MZ (karne, form, geçici giriş belgesi) taşıtını eş, usul ve füru kullanabilir; adları tescil belgesinde yer almalı.', dayanak: ['teblig:m.26'] };
    return { sonuc: k.hakSahibiTasitta ? 'uygun' : 'uygun-degil', metin: k.hakSahibiTasitta ? 'Hak sahibi taşıttayken seyahat süresince üçüncü kişi kullanabilir.' : 'Eş, usul ve füru dışındaki kişi hak sahibi taşıtta değilken kullanamaz (hizmet akdiyle istihdam edilen sürücü istisnası tescil belgesinde yazılı olmalı).', dayanak: ['teblig:m.26'] };
  }
  if (k.hakSahibiTurkiyede === false) return { sonuc: 'uygun-degil', metin: 'Hak sahibi yurt dışındayken taşıtı eş, usul ve füru dahil kimse kullanamaz.', dayanak: ['karar:m.18', 'teblig:m.26'] };
  if (k.yurtdisiIkamet === true) {
    if (k.yakinlik === 'es-usul-furu') return { sonuc: 'uygun', metin: 'İkamet yeri yurt dışında olan eş, usul veya füru kullanabilir; bunu belgeleriyle yanında ispat edebilmeli.', dayanak: ['teblig:m.26'] };
    return k.hakSahibiTasitta ? { sonuc: 'uygun', metin: 'Hak sahibi taşıttayken ikamet yeri yurt dışında olan kişi kullanabilir.', dayanak: ['teblig:m.26'] }
      : { sonuc: 'uygun-degil', metin: 'Eş, usul ve füru dışındaki kişi ancak hak sahibi taşıttayken kullanabilir.', dayanak: ['teblig:m.26'] };
  }
  if (k.yurtdisiIkamet === false) {
    if (k.acil && k.hakSahibiTasitta) return { sonuc: 'istisna', metin: 'Türkiye’de yerleşik kişi yalnız acil durumda, bu durum süresince ve hak sahibi araçtayken kullanabilir.', dayanak: ['karar:m.17'] };
    return { sonuc: 'uygun-degil', metin: 'Türkiye’de yerleşik kişi (eş, usul, füru dahil) kullanamaz; istisna yalnız acil durum ve hak sahibinin araçta olmasıdır. Kullanımda 238. madde uyarınca işlem yapılır.', dayanak: ['karar:m.17', 'teblig:m.26', 'teblig:m.19'] };
  }
  d.push('Kullananın ikamet yerinin yurt dışında olup olmadığı belli değil.');
  return { sonuc: 'eksik', metin: d.join(' '), dayanak: ['teblig:m.26'] };
}

const SIRA = { uygun: 0, istisna: 1, eksik: 2, 'uygun-degil': 3 };
export const SONUC_ADI = Object.freeze({ uygun: 'Şartlar sağlanıyor', istisna: 'İstisna veya ek şart incelemesi', 'uygun-degil': 'Şartlar sağlanmıyor', eksik: 'Ek bilgi gerekli' });

/**
 * İşlem rehberi (karar ağacı). Girdi alanları null ise “bilinmiyor” sayılır.
 * g: {
 *   amac: 'turistik'|'calisma-ogrenim'|'gorev'|'ticari'|'kesin', uyruk: 'tc'|'cifte'|'mavi'|'yabanci',
 *   ikametYurtdisi: bool, kesinDonus: bool, yurtdisiGun: number, son185Kesintisiz: bool,
 *   emekli: bool, emeklilikBelgesi: 'uygun'|'uygun-degil'|'yok', emeklilikSonrasiIlk: bool, kalanSureIcinDonus: bool,
 *   ikametBolge: 'ab-efta'|'uk'|'diger', kayitUlke: 'ikamet'|'ab-efta-baska'|'diger', birAyKullanildi: bool,
 *   malik: 'kendisi'|'vekalet'|'kiralik'|'sirket', vekaletBelgesi: 'gecerli'|'gecersiz', malikYerlesik: bool, sirketBagi: bool, kiraGun: number,
 *   oturmaIzniGun: number, kalisHakkiGun: number, oncekiTamKullanim: bool, tasitYurtdisiGun: number,
 *   mulkiyetBelgesi: bool, sigorta: 'gecerli'|'yok', ayniyet: bool
 * }
 */
export function islemRehberi(g = {}) {
  const adimlar = [], dikkat = [], belgeler = new Set(['Pasaport veya pasaport yerine geçen kimlik', 'Ruhsat (mülkiyet belgesi)', 'Sürücü belgesi', 'Türkiye’de geçerli trafik sigortası']);
  const adim = (soru, durum, cevap, dayanak) => adimlar.push({ soru, durum, cevap, dayanak });
  const sonucVer = () => {
    const en = adimlar.reduce((m, a) => SIRA[a.durum === 'ok' ? 'uygun' : a.durum] > SIRA[m] ? (a.durum === 'ok' ? 'uygun' : a.durum) : m, 'uygun');
    return en;
  };

  // 0. Kapsam
  if (g.amac && g.amac !== 'turistik') {
    const ayri = { 'calisma-ogrenim': 'karne', gorev: 'gecici-belge', ticari: 'ticari', kesin: 'kesin' }[g.amac];
    adim('Taşıt hangi kapsamda geliyor?', 'istisna', 'Turistik kolaylık değil; ayrı kapsam hükümleri uygulanır. Bu rehberin süre ve şartları o kapsama aktarılmaz.', ['teblig:m.2']);
    if (g.amac === 'calisma-ogrenim' && g.uyruk === 'cifte') adim('Çift uyruklu mu?', 'uygun-degil', 'Çift uyruklu Türk vatandaşları yabancı taşıtlar geçici giriş karnesi veya formundan yararlanamaz.', ['teblig:m.4']);
    if (g.amac === 'calisma-ogrenim' && g.uyruk === 'mavi' && g.emekli) adim('Mavi Kart sahibi emekli mi?', 'uygun-degil', 'Mavi Kart sahibi emekliler karne veya form kapsamında taşıt getiremez (Bakanlık açıklaması).', ['karar:m.19/5']);
    return paketle(sonucVer(), adimlar, dikkat, belgeler, null, ayri);
  }

  // 1. Kesin dönüş ve ikamet
  if (g.kesinDonus) adim('Kesin dönüş yaptı mı?', 'uygun-degil', 'İkametini Türkiye’ye nakleden kişi turistik kolaylıktan yararlanamaz.', ['karar:m.3/1-v']);
  if (g.ikametYurtdisi == null) adim('Olağan durumda yurt dışında ikamet ediyor mu?', 'eksik', 'Yurt dışı ikametini gösteren belge (oturum izni, yerleşim kaydı) gerekli; gemi, şantiye veya otel konaklaması ikamet sayılmaz.', ['karar:m.3/1-v']);
  else if (!g.ikametYurtdisi) adim('Olağan durumda yurt dışında ikamet ediyor mu?', 'uygun-degil', 'Türkiye’de yerleşik kişiye geçici ithal izni verilmez. Vekâletle veya 185 günü doldurmuş olmak bu sonucu değiştirmez.', ['karar:m.3/1-v', 'karar:m.16']);
  else adim('Olağan durumda yurt dışında ikamet ediyor mu?', 'ok', 'Evet; yurt dışı ikamet belgesi görülmeli.', ['karar:m.3/1-v']);
  belgeler.add('Yurt dışı ikametini gösteren belge (oturum izni vb.)');

  // 2. Emeklilik istisnası
  const emekliMuaf = g.emekli && g.emeklilikBelgesi === 'uygun' && (g.emeklilikSonrasiIlk || g.kalanSureIcinDonus) && g.malik !== 'vekalet' && g.malik !== 'kiralik' && g.malik !== 'sirket';
  if (g.emekli) {
    belgeler.add('Çalışmaya bağlı yurt dışı emeklilik belgesi ve elçilik, konsolosluk veya noter onaylı Türkçe tercümesi');
    if (g.emeklilikBelgesi == null) adim('Emeklilik belgesi uygun mu?', 'eksik', 'Belgenin çalışmaya bağlı, yabancı ülke sosyal güvenlik mevzuatına göre düzenlenmiş ve onaylı tercümeli olduğu görülmeli.', ['teblig:m.4']);
    else if (g.emeklilikBelgesi !== 'uygun') adim('Emeklilik belgesi uygun mu?', 'istisna', 'Belge tanıma uymuyor (bireysel emeklilik, özel sigorta, çalışmaya bağlı olmayan aylık): emeklilere özgü kolaylık uygulanmaz; genel şartlara göre değerlendir.', ['teblig:m.4']);
    else if (g.malik && g.malik !== 'kendisi') adim('Taşıt emeklinin adına kayıtlı mı?', 'istisna', 'Emeklilere tanınan kolaylık adlarına kayıtlı taşıt içindir; vekâleten gelen taşıtta genel şartlar uygulanır, sonradan emekli adına kayıt başvurusu mümkündür (Bakanlık açıklaması).', ['karar:m.19/5'] );
    else adim('Yurt dışından emekli mi?', 'ok', emekliMuaf ? 'Emeklilik sonrası ilk getiriş veya kalan süre için dönüş: 185 gün şartı aranmaz.' : 'Emekli; ancak bu giriş ilk getiriş veya kalan süre için dönüş değilse 185 gün aranır.', ['karar:m.19/5', 'teblig:m.6/2']);
  }

  // 3. 185 gün (yerleşim yeri)
  let birAy = false;
  if (emekliMuaf) adim('Son bir yılda en az 185 gün yurt dışında mı?', 'ok', 'Aranmaz (yurt dışından emekli istisnası).', ['karar:m.19/5']);
  else if (g.yurtdisiGun == null) adim('Son bir yılda en az 185 gün yurt dışında mı?', 'eksik', 'Giriş tarihinden geriye bir yıllık giriş-çıkış kaydı gerekli (Emniyet kaydı; kişi e-Devlet’ten görebilir).', ['karar:m.3/1-z']);
  else if (g.yurtdisiGun >= 185) adim('Son bir yılda en az 185 gün yurt dışında mı?', 'ok', g.yurtdisiGun + ' gün: şart sağlanıyor.', ['karar:m.3/1-z']);
  else {
    const abUygun = (g.ikametBolge === 'ab-efta' || g.ikametBolge === 'uk') && g.ikametYurtdisi;
    if (abUygun && g.birAyKullanildi === false) { birAy = true; adim('Son bir yılda en az 185 gün yurt dışında mı?', 'istisna', g.yurtdisiGun + ' gün: şart sağlanmıyor. AB, EFTA veya Birleşik Krallıkta yerleşik olduğundan oralarda adına kayıtlı taşıta son 365 günde bir kez bir ay süre verilebilir.', ['teblig:m.6/3', 'karar:m.20/1-c']); }
    else if (abUygun && g.birAyKullanildi == null) adim('Son bir yılda en az 185 gün yurt dışında mı?', 'eksik', g.yurtdisiGun + ' gün. Bir aylık hak için son 365 günde bu hakkın kullanılıp kullanılmadığı programdan kontrol edilmeli.', ['teblig:m.6/3']);
    else adim('Son bir yılda en az 185 gün yurt dışında mı?', 'uygun-degil', g.yurtdisiGun + ' gün: yerleşim yeri şartı sağlanmıyor' + (abUygun ? '; bir aylık hak da son 365 günde kullanılmış.' : '.'), ['karar:m.3/1-z', 'teblig:m.6/3']);
  }
  if (g.son185Kesintisiz === false && !birAy && !emekliMuaf && (g.yurtdisiGun ?? 0) >= 185)
    dikkat.push('Son 185 gün kesintisiz yurt dışında geçirilmemiş: verilecek süreden kişinin ve taşıtın Türkiye’de kaldığı süreler düşülür; kişi ve taşıt için ayrı hesaplanır, kısa olan verilir (Tebliğ m.6/5-6).');

  // 4. Önceki süre kullanımı
  if (g.oncekiTamKullanim) {
    if (g.tasitYurtdisiGun == null) adim('Önceki 730 gün bitti; taşıt çıkıştan beri 185 gün yurt dışında mı?', 'eksik', 'Taşıtın son çıkış tarihi programdan görülmeli.', ['teblig:m.6/4']);
    else if (g.tasitYurtdisiGun >= 185) adim('Önceki 730 gün bitti; taşıt çıkıştan beri 185 gün yurt dışında mı?', 'ok', g.tasitYurtdisiGun + ' gün kesintisiz: yeniden süre verilebilir.', ['teblig:m.6/4']);
    else if (birAy || ((g.ikametBolge === 'ab-efta' || g.ikametBolge === 'uk') && g.birAyKullanildi === false)) { birAy = true; adim('Önceki 730 gün bitti; taşıt çıkıştan beri 185 gün yurt dışında mı?', 'istisna', 'Taşıt ' + g.tasitYurtdisiGun + ' gün yurt dışında: 730 gün verilemez; AB, EFTA veya Birleşik Krallıkta yerleşik kişiye yılda bir kez bir ay verilebilir.', ['teblig:m.6/3', 'teblig:m.6/4']); }
    else adim('Önceki 730 gün bitti; taşıt çıkıştan beri 185 gün yurt dışında mı?', 'uygun-degil', 'Taşıt ' + g.tasitYurtdisiGun + ' gün yurt dışında; en az ' + (185 - g.tasitYurtdisiGun) + ' gün daha yurt dışında kalmalı. Başkası tarafından vekâletle getirilmesi de bunu değiştirmez.', ['teblig:m.6/4']);
  }

  // 5. Kayıt ülkesi
  if (g.kayitUlke == null) adim('Taşıt ikamet ülkesinde mi kayıtlı?', 'eksik', 'Ruhsattaki tescil ülkesi ile ikamet ülkesi karşılaştırılmalı.', ['teblig:m.5']);
  else if (g.kayitUlke === 'ikamet') adim('Taşıt ikamet ülkesinde mi kayıtlı?', 'ok', 'Evet.', ['teblig:m.5', 'karar:m.16']);
  else if (g.kayitUlke === 'ab-efta-baska' && g.ikametBolge === 'ab-efta') adim('Taşıt ikamet ülkesinde mi kayıtlı?', 'ok', 'Başka bir AB veya EFTA ülkesinde kayıtlı; AB ve EFTA ikametinde kabul edilir.', ['teblig:m.5']);
  else adim('Taşıt ikamet ülkesinde mi kayıtlı?', 'uygun-degil', g.kayitUlke === 'ab-efta-baska' ? 'AB ve EFTA içi farklı ülke kaydı yalnız AB veya EFTA ülkesinde ikamet edenlere tanınır (Tebliğ m.5’te Birleşik Krallık sayılmamıştır).' : 'Taşıt ikamet ülkesinde kayıtlı olmalı.', ['teblig:m.5']);

  // 6. Mülkiyet ve vekâlet
  let sure = birAy ? 30 : 730, sureNot = birAy ? 'Bir ay (yılda bir kez).' : 'Kişisel taşıtta üst sınır.';
  if (g.malik == null) adim('Taşıtın maliki kim?', 'eksik', 'Ruhsattaki malik ile getiren kişi karşılaştırılmalı.', ['teblig:m.5']);
  else if (g.malik === 'kendisi') adim('Taşıtın maliki kim?', 'ok', 'Getiren kişinin adına kayıtlı.', ['karar:m.16']);
  else if (g.malik === 'vekalet') {
    belgeler.add('Tebliğ m.23’e uygun vekâletname');
    if (g.vekaletBelgesi == null) adim('Vekâletname geçerli mi?', 'eksik', 'Tebliğ m.23’teki türlerden biri, onaylı ve süresi geçerli olmalı.', ['teblig:m.23']);
    else if (g.vekaletBelgesi !== 'gecerli') adim('Vekâletname geçerli mi?', 'uygun-degil', 'Geçerli vekâletname yoksa giriş izni verilmez.', ['teblig:m.24']);
    else adim('Vekâletname geçerli mi?', 'ok', 'Geçerli; bilgisi programa kaydedilir.', ['teblig:m.23', 'teblig:m.5']);
    if (g.malikYerlesik == null) adim('Taşıt sahibi de yurt dışında yerleşik mi?', 'eksik', 'Bakanlık açıklamasına göre malikin de yurt dışında ikamet etmesi ve 185 gün şartını sağlaması gerekir.', ['teblig:m.23']);
    else if (!g.malikYerlesik) adim('Taşıt sahibi de yurt dışında yerleşik mi?', 'uygun-degil', 'Malik yurt dışında yerleşik değil.', ['karar:m.16', 'teblig:m.23']);
    else adim('Taşıt sahibi de yurt dışında yerleşik mi?', 'ok', 'Evet.', ['karar:m.16']);
  } else if (g.malik === 'kiralik') {
    belgeler.add('Kira sözleşmesi');
    if (g.kiraGun != null) { sure = Math.min(sure, g.kiraGun); sureNot = 'Kira sözleşmesindeki süre (' + g.kiraGun + ' gün) aşılamaz.'; }
    else dikkat.push('Kiralık taşıtta süre kira sözleşmesindeki süreden uzun olamaz (Bakanlık açıklaması).');
    adim('Taşıt kiralık mı?', 'ok', 'Kira sözleşmesiyle getirilebilir.', ['teblig:m.23', 'teblig:m.5']);
  } else if (g.malik === 'sirket') {
    belgeler.add('Firma sahibi veya yönetim kurulunun imzalı vekâletnamesi'); belgeler.add('Şirket ortağı veya çalışanı olduğunu gösteren onaylı Türkçe tercümeli belge');
    if (g.sirketBagi == null) adim('Getiren kişi şirketin çalışanı veya ortağı mı?', 'eksik', 'Ortaklık veya çalışanlık belgesi görülmeli.', ['teblig:m.23']);
    else if (!g.sirketBagi) adim('Getiren kişi şirketin çalışanı veya ortağı mı?', 'uygun-degil', 'Şirket taşıtını yalnız şirketin yurt dışında yerleşik çalışanı veya ortağı getirebilir (Bakanlık açıklaması).', ['teblig:m.23']);
    else adim('Getiren kişi şirketin çalışanı veya ortağı mı?', 'ok', 'Evet.', ['teblig:m.23']);
    if (!birAy) { sure = Math.min(sure, 90); sureNot = 'Şirket taşıtında 90 güne kadar (Bakanlık açıklaması; düzenleyici metinde açık süre hükmü bu sitede bulunamadı).'; }
    dikkat.push('Şirket taşıtı Türkiye’deki merkez, şube veya acente faaliyetlerinde kullanılamaz.');
  }

  // 7. Belgeler
  if (g.mulkiyetBelgesi === false) adim('Geçerli mülkiyet belgesi (ruhsat) var mı?', 'uygun-degil', 'Mülkiyet belgesi yoksa giriş izni verilmez.', ['teblig:m.24']);
  else if (g.mulkiyetBelgesi == null) adim('Geçerli mülkiyet belgesi (ruhsat) var mı?', 'eksik', 'Ruhsat görülmeli.', ['teblig:m.24']);
  if (g.ayniyet === false) adim('Taşıt ruhsatla uyuşuyor mu (plaka, şasi, motor)?', 'uygun-degil', 'Ayniyet tespit edilemiyorsa geçici ithalat izni verilmez.', ['kanun:m.129']);
  if (g.sigorta === 'yok') adim('Türkiye’de geçerli sigorta var mı?', 'istisna', 'Geçerli poliçe yokken giriş izni verilmez; Türkiye’de geçerli poliçe yaptırılırsa işlem tamamlanır.', ['teblig:m.24']);
  else if (g.sigorta == null) adim('Türkiye’de geçerli sigorta var mı?', 'eksik', 'Poliçe süresi, Türkiye’nin tamamını kapsaması ve yeşil kartta TR kodu kontrol edilmeli.', ['teblig:m.24']);

  // 8. Kişinin kalış süresi (yabancı)
  if (g.uyruk === 'yabanci' && !birAy) {
    if (g.oturmaIzniGun != null) { sure = Math.min(sure, g.oturmaIzniGun); sureNot = 'İkamet izni süresi kadar (' + g.oturmaIzniGun + ' gün), 730 günü aşmadan.'; }
    else if (g.kalisHakkiGun != null) { sure = Math.min(sure, g.kalisHakkiGun); sureNot = 'Kişinin Türkiye’de kalabileceği süre kadar (' + g.kalisHakkiGun + ' gün).'; }
    else adim('Yabancının Türkiye’de kalabileceği süre ne kadar?', 'eksik', 'Taşıta verilecek süre kişinin kalış süresinden uzun olamaz; oturma izni veya vize ya da vize muafiyeti süresi gerekli.', ['teblig:m.6/1']);
  }
  if (g.emekli && g.emeklilikBelgesi === 'uygun' && g.malik === 'kendisi' && !birAy) dikkat.push('Yurt dışından emekli: süre bitmeden (Bakanlık açıklamasına göre son üç ay içinde) başvurursa 730 gün yeniden verilebilir (Karar m.19/8).');
  dikkat.push('Hesap yalnız girilen bilgilere dayanır; resmî giriş-çıkış kayıtları ve Taşıt Takip Programı esastır. Sonuç idari izin veya ret kararı değildir.');

  const sonuc = sonucVer();
  return paketle(sonuc, adimlar, dikkat, belgeler, sonuc === 'uygun-degil' ? null : { gun: sure, not: sureNot, dayanak: birAy ? ['teblig:m.6/3'] : ['teblig:m.6/1', 'karar:m.20/1-c'] });
}

function paketle(sonuc, adimlar, dikkat, belgeler, sure, ayri = null) {
  const dayanaklar = [...new Set(adimlar.flatMap(a => a.dayanak))];
  const sart = adimlar.filter(a => a.durum === 'uygun-degil').map(a => a.soru + ' ' + a.cevap);
  const eksik = adimlar.filter(a => a.durum === 'eksik').map(a => a.soru + ' ' + a.cevap);
  const islem = {
    uygun: ['Ayniyeti kontrol et ve 1 No.lu Taşıt Takip Programına kaydet.', 'Süre sonunu pasaporta taşıt kaşesiyle işle.', 'Kişiyi kullanım şartları (Tebliğ m.26) ve taşıtsız çıkış taahhüdü (m.27) hakkında bilgilendir.'],
    istisna: ['Özel hükmün şartlarını belgeyle doğrula (aşağıdaki adımlar).', 'Tereddüt varsa amire ve Taşıt Takip Programı kayıtlarına danış.'],
    'uygun-degil': ['Giriş kaydı yapma; karşılanmayan şartı ve dayanağını kişiye açıkla.', 'Taşıt Türkiye’de tespit edildiyse fiile göre 238 veya 241. madde ve 5607 sayılı Kanun açısından değerlendir.'],
    eksik: ['Eksik belge veya kayıt tamamlanmadan sonuca varma.', 'Emniyet giriş-çıkış kaydı ve programdaki önceki girişleri sorgula.'],
  }[sonuc];
  return { sonuc, baslik: SONUC_ADI[sonuc], adimlar, sart, eksik, sure, belgeler: [...belgeler], dikkat, islem, dayanaklar, ayriKapsam: ayri };
}

// ---------- Mevzuat arama ----------
const fold = s => String(s ?? '').toLocaleLowerCase('tr-TR').replace(/[’'`]/g, ' ').replace(/[^\p{L}\p{N}.\/ ]+/gu, ' ').replace(/\s+/g, ' ').trim();
const ESANLAM = [['vekalet', 'vekâlet'], ['taşıtsız', 'taşıtsız çıkış', 'taahhütname'], ['süre aşımı', 'süresi biten', 'süre bitimi', 'aşım'], ['şirket', 'tüzel kişi'],
  ['emekli', 'emeklilik'], ['185', 'yerleşik', 'yerleşim yeri'], ['getiremez', 'yerleşik değil', 'türkiye de yerleşik'], ['yabancı', 'uyruk'], ['ceza', 'yaptırım', '238', '241']];

/** Madde kimliği → { duzenleme, madde } */
export function maddeBul(ref) {
  const [did, mno] = String(ref).split(':');
  const d = DUZENLEMELER.find(x => x.id === did); if (!d) return null;
  const m = mno ? d.maddeler.find(x => x.no === mno) : null;
  return { duzenleme: d, madde: m, katman: KATMANLAR.find(k => k.id === d.katman) };
}

/** Arama: maddeler ve SSS; “238. madde” gibi madde numaraları da bulunur. Sonuçlar katmana göre bağlantılı döner. */
export function ara(q, { sorular = SORULAR } = {}) {
  const f = fold(q); if (f.length < 2) return { maddeler: [], sorular: [] };
  const no = f.match(/(\d{1,3})\s*\.?\s*(madde|md|m)?/);
  let terimler = f.split(' ').filter(w => w.length > 1 && !['ve', 'ile', 'mi', 'mı', 'nedir', 'madde', 'kimler'].includes(w));
  for (const grup of ESANLAM) if (grup.some(x => f.includes(fold(x)))) terimler = [...new Set([...terimler, ...grup.map(fold)])];
  const puanla = metin => { const m = fold(metin); return terimler.reduce((p, w) => p + (m.includes(w) ? (w.length > 4 ? 2 : 1) : 0), 0); };
  const maddeler = [];
  for (const d of DUZENLEMELER) for (const m of d.maddeler) {
    let p = puanla(d.ad + ' ' + m.no + ' ' + m.ozet + ' ' + (m.muayene ?? ''));
    if (no && new RegExp('^m\\.' + no[1] + '(\\b|/|$)').test(m.no)) p += 10;
    if (p > 0) maddeler.push({ ref: d.id + ':' + m.no, duzenleme: d, madde: m, puan: p, katman: d.katman });
  }
  const ss = sorular.map(x => ({ soru: x, puan: puanla(x.s) * 2 + puanla(x.c) + (fold(x.s).includes(f) ? 8 : 0) + (no && x.d.some(r => r.endsWith('m.' + no[1]) || r.includes('m.' + no[1] + '/')) ? 6 : 0) })).filter(x => x.puan > 1);
  const katSira = Object.fromEntries(KATMANLAR.map((k, i) => [k.id, i]));
  maddeler.sort((a, b) => b.puan - a.puan || katSira[a.katman] - katSira[b.katman]);
  ss.sort((a, b) => b.puan - a.puan);
  return { maddeler: maddeler.slice(0, 12), sorular: ss.slice(0, 10).map(x => x.soru) };
}

/** Kaynak denetimi: madde atıflarının hepsi var mı; açıklayıcı kaynaklara dayanan hükümler işaretli mi. */
export function kaynakDenetimi(sorular = SORULAR) {
  const eksik = [];
  for (const s of sorular) for (const r of s.d) if (!maddeBul(r)?.madde) eksik.push(s.id + ' → ' + r);
  for (const d of DUZENLEMELER) for (const m of d.maddeler) for (const r of [...(m.ust ?? []), ...(m.alt ?? [])]) {
    const b = maddeBul(r); if (!b || (r.includes(':') && !b.madde)) eksik.push(d.id + ' ' + m.no + ' → ' + r);
  }
  return { eksik };
}

// ---------- Olay metninden alan çıkarma (kural tabanlı; yapay zekâ değil) ----------
// Yalnız aşağıdaki anahtar ifadeleri tanır. Tanınan her alan kullanıcıya gösterilir ve formda düzeltilebilir; tanınmayan alan “bilinmiyor” kalır.
const AB_EFTA = ['almanya', 'avusturya', 'belçika', 'bulgaristan', 'çekya', 'danimarka', 'estonya', 'finlandiya', 'fransa', 'hırvatistan', 'hollanda', 'irlanda', 'ispanya', 'isveç', 'italya', 'kıbrıs', 'letonya', 'litvanya', 'lüksemburg', 'macaristan', 'malta', 'polonya', 'portekiz', 'romanya', 'slovakya', 'slovenya', 'yunanistan', 'isviçre', 'norveç', 'izlanda', 'lihtenştayn'];
const KURALLAR = [
  [/kesin dönüş/, { kesinDonus: true, ikametYurtdisi: false }, 'Kesin dönüş yapmış'],
  [/türkiye(?:’|')?de (?:yaşayan|yerleşik|oturan|ikamet eden)/, { ikametYurtdisi: false }, 'Türkiye’de yerleşik'],
  [/(?:da|de|ta|te) (?:ikamet eden|yaşayan|oturan|yerleşik)|oturum izni|yurt ?dışında (?:ikamet|yaşayan|yerleşik)/, { ikametYurtdisi: true }, 'Yurt dışında ikamet ediyor'],
  [/çifte vatanda|çift uyruk/, { uyruk: 'cifte' }, 'Çifte vatandaş'],
  [/mavi kart/, { uyruk: 'mavi' }, 'Mavi Kart sahibi'],
  [/türk vatandaşı/, { uyruk: 'tc' }, 'Türk vatandaşı'],
  [/yabancı uyruklu|\b(?:alman|rus|gürcü|ingiliz|fransız|hollandalı|iranlı|azerbaycan) vatandaşı/, { uyruk: 'yabanci' }, 'Yabancı uyruklu'],
  [/emekli/, { emekli: true }, 'Yurt dışından emekli'],
  [/ilk (?:kez|defa)|ilk getiri/, { emeklilikSonrasiIlk: true }, 'İlk getiriş'],
  [/kardeş|arkadaş|annesi|babası|eşinin|eşi adına|başkası adına|akrabası/, { malik: 'vekalet' }, 'Taşıt başka kişinin adına kayıtlı'],
  [/vekâlet|vekalet/, { malik: 'vekalet' }, 'Vekâletle getiriliyor'],
  [/şirket|firma/, { malik: 'sirket' }, 'Şirket taşıtı'],
  [/kiralık|kiraladı|rent/, { malik: 'kiralik' }, 'Kiralık taşıt'],
  [/kendi (?:aracı|adına|taşıtı)|adına kayıtlı (?:aracı|otomobili|taşıtı)/, { malik: 'kendisi' }, 'Taşıt kendi adına kayıtlı'],
  [/sigortası yok|sigorta yok/, { sigorta: 'yok' }, 'Sigorta yok'],
  [/ruhsat(?:ı)? yok/, { mulkiyetBelgesi: false }, 'Ruhsat yok'],
  [/730 gün(?:ünü|lük hakkını)? (?:kullan|doldur)/, { oncekiTamKullanim: true }, 'Önceki 730 gün kullanılmış'],
  [/öğrenim|öğrenci|okuyan/, {}, 'Öğrenim (turistik kolaylık mı, karne mi ayrıca sorulmalı)'],
  [/ticari|yük taşı|yolcu taşı/, { amac: 'ticari' }, 'Ticari kullanım'],
];

/** Serbest metinden formu ön doldurur. Dönen: { girdi, bulunan: [etiket], eksik: [alan açıklaması] } */
export function olayAyristir(metin) {
  const m = ' ' + String(metin ?? '').toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ') + ' ';
  const girdi = { amac: 'turistik' }, bulunan = [];
  for (const [re, deger, etiket] of KURALLAR) if (re.test(m)) {
    for (const [k, v] of Object.entries(deger)) if (!(k in girdi) || k === 'amac' || k === 'malik') girdi[k] = v;
    bulunan.push(etiket);
  }
  const gun = m.match(/(\d{1,3})\s*gün(?:ü|dür)?\s*(?:yurt ?dışında|dışarıda)|yurt ?dışında\s*(\d{1,3})\s*gün/);
  if (gun) { girdi.yurtdisiGun = Number(gun[1] ?? gun[2]); bulunan.push('Son yılda ' + girdi.yurtdisiGun + ' gün yurt dışında'); }
  const ulke = AB_EFTA.find(u => m.includes(' ' + u));
  if (ulke) { girdi.ikametBolge = 'ab-efta'; bulunan.push('İkamet ülkesi AB veya EFTA’da (' + ulke + ')'); }
  else if (/ingiltere|birleşik krallık/.test(m)) { girdi.ikametBolge = 'uk'; bulunan.push('İkamet ülkesi Birleşik Krallık'); }
  if (/yerleşik değil|ikamet(?:i|gâhı|gahı) (?:yok|bulunmayan)/.test(m)) { girdi.ikametYurtdisi = false; bulunan.push('Yurt dışında gerçek ikameti yok'); }
  const ADI = { ikametYurtdisi: 'Yurt dışında ikamet ediyor mu', yurtdisiGun: 'Son bir yılda yurt dışında geçen gün', kayitUlke: 'Taşıtın kayıtlı olduğu ülke', malik: 'Taşıtın maliki', mulkiyetBelgesi: 'Ruhsat', sigorta: 'Sigorta', uyruk: 'Uyruk' };
  const eksik = Object.entries(ADI).filter(([k]) => girdi[k] === undefined).map(([, a]) => a);
  if (girdi.malik === 'vekalet') eksik.push('Vekâletname geçerli mi', 'Malik de yurt dışında yerleşik mi');
  return { girdi, bulunan, eksik };
}
