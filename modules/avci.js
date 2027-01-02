// GTİP Saptırması Avcısı: beyan edilen GTİP'i eşya bilgileriyle karşılaştıran kural tabanlı ön inceleme.
// Kesin sınıflandırma kararı veya kasıt tespiti DEĞİLDİR. Yalnız sitedeki resmî kaynaklı veriler kullanılır:
// Güncel TGTC tanımları ve ağacı, bölüm ve fasıl notları, GV/İGV/ÖTV/KDV, EMY, gözetim, damping,
// korunma, ihtisas gümrüğü, ürün güvenliği tebliğleri, ithalat izni, kontenjan, kullanılmış eşya listesi, TRT bandrolü ve özel ÖTV.
// Aday pozisyonlar modules/emsal-motoru.js'ten gelir (BTB kararları, cetvel ve notlar). Kaydı olmayan oran sıfır sayılmaz.
// Ölçüm: tests/avci-isabet.test.js ve scripts/avci-olcum.mjs (doğru kodu bilinen BTB'lerle).
// Yapay zekâ katmanı yoktur (modules/avci-yz.js kapalıdır); hiçbir bilgi dışarı gönderilmez.
import { CETVEL } from '../data/cetvel.js';
import { fold, kok } from './gtip-ad-arama.js';
import { kodProfili, avantaj } from './saptirma.js';
import { agacYolu } from './gtip-karti.js';
import { dizinKur, pozisyonSirala, karisanPozisyonlar, abKararSayisi, kokler as emsalKokleri } from './emsal-motoru.js';

const rakam = g => String(g ?? '').replace(/\D/g, '');
export const noktali = d => d.length === 12 ? d.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1.$2.$3.$4.$5') : d.length === 4 ? d.slice(0, 2) + '.' + d.slice(2) : d;

// Anlamsız (sınıflandırmayı ayırt etmeyen) kelimeler
const DOLGU = new Set(['için', 'diğer', 'diğerleri', 'yalnız', 'şu', 'olmasın', 'hariç', 'dahil', 'türde', 've', 'veya', 'ile', 'icin', 'olan', 'olanlar', 'olsun', 'olmasin', 'bir', 'bu', 'su', 'de', 'da', 'diger', 'digerleri', 'yalniz',
  'hariç', 'haric', 'dahil', 'gibi', 'mahsus', 'turden', 'tipi', 'tip', 'model', 'marka', 'adet', 'kg', 'cm', 'mm', 'olarak', 'cok', 'daha', 'en', 'her', 'ait',
  'urun', 'urunu', 'urunler', 'esya', 'cihaz', 'cihazi', 'alet', 'diğer', 'kullanilan', 'kullanilmak', 'uzere', 'kendi', 'ozellikli', 'ozelligi']);
export const kelimeler = s => [...new Set(fold(s).split(' ').filter(w => w.length > 2 && !DOLGU.has(w) && !/^\d+$/.test(w)).map(kok).filter(k => !DOLGU.has(k) && !k.startsWith('diğer')))];
// Kök eşleşmesi: tam önek ya da uzun köklerde ilk 5 harf (kurutma ~ kurutucu, ısıtma ~ ısıtıcı).
const kokUyar = (w, k) => w.startsWith(k) || (k.length >= 6 && w.startsWith(k.slice(0, 5))) || (k.length >= 5 && w.includes(k));

/** Metnin bir tanıma (kod yolu) ne kadar uyduğu: eşleşen kök sayısı / metindeki kök sayısı. */
export function uyum(metinKokleri, tanim) {
  if (!metinKokleri.length) return { oran: 0, eslesen: [] };
  const t = fold(tanim).split(' ');
  const eslesen = metinKokleri.filter(k => t.some(w => kokUyar(w, k)));
  return { oran: eslesen.length / metinKokleri.length, eslesen };
}

/** Ağaçta kodun yolu (pozisyon → alt pozisyon → kod) metin olarak. */
export function kodYolu(agac, d) {
  const s = agac?.satirlar ?? [], i = s.findIndex(r => r[0] === d);
  if (i < 0) return null;
  const yol = [...agacYolu(s, i)].sort((a, b) => a - b).map(j => s[j]);
  return { satirlar: yol, metin: yol.map(r => r[2]).join(' › ') };
}

// Malzemeye göre sınıflandırılan fasıllar ve o malzemeyi anlatan kelimeler (Tarife cetveli fasıl başlıklarından).
const MALZEME = [
  { ad: 'plastik', fasil: ['39'], kelime: ['plastik', 'polietilen', 'polipropilen', 'pvc', 'polimer', 'akrilik', 'naylon', 'poliamid', 'abs', 'polikarbonat', 'silikon'] },
  { ad: 'kauçuk', fasil: ['40'], kelime: ['kaucuk', 'lastik'] },
  { ad: 'deri', fasil: ['41', '42'], kelime: ['deri', 'derisi'] },
  { ad: 'ahşap', fasil: ['44'], kelime: ['ahsap', 'agac', 'kontrplak', 'mdf', 'sunta', 'tahta'] },
  { ad: 'kâğıt ve karton', fasil: ['48'], kelime: ['kagit', 'karton', 'mukavva'] },
  { ad: 'pamuk', fasil: ['52'], kelime: ['pamuk', 'pamuklu'] },
  { ad: 'sentetik lif', fasil: ['54', '55'], kelime: ['polyester', 'sentetik', 'viskon', 'elastan'] },
  { ad: 'seramik', fasil: ['69'], kelime: ['seramik', 'porselen', 'fayans'] },
  { ad: 'cam', fasil: ['70'], kelime: ['cam', 'kristal'] },
  { ad: 'demir veya çelik', fasil: ['72', '73'], kelime: ['celik', 'demir', 'paslanmaz', 'dokum'] },
  { ad: 'bakır', fasil: ['74'], kelime: ['bakir', 'pirinc'] },
  { ad: 'alüminyum', fasil: ['76'], kelime: ['aluminyum', 'alüminyum'] },
];
const PARCA = ['parça', 'parçasi', 'parçalari', 'aksam', 'aksami', 'yedek', 'aksesuar', 'aksesuari', 'kapak', 'kapaği', 'gövde', 'gövdesi'];
const KOMPLE = ['komple', 'cihaz', 'cihazi', 'makina', 'makinasi', 'set', 'seti', 'takim', 'takimi', 'kit', 'kiti'];
const SET = ['set', 'seti', 'takim', 'takimi', 'kit', 'kiti', 'paket', 'kombin'];
const KULLANILMIS = /kullanilmiş (?!olan)|ikinci el|2 el |yenileştirilmiş|yenilenmiş|revizyonlu|refurbished|second hand/;
// Kanıt eşikleri (emsal-motoru puanı). 300 BTB'lik ayar kümesinde seçildi; ölçüm ayrı kümede yapılır.
export const ESIK = Object.freeze({ destek: 0.15, kuyruk: 0.35, kapsam: 0.3, tamKapsam: 0.7, orta: { skor: 0.25, kat: 2 }, bilinenCift: 1.1, guclu: { skor: 0.3, kat: 2.5 }, benzerBtb: 0.45 });

/**
 * Ana analiz.
 * girdi: { gtip, tarih, ulke (mense.js kaydı|null), ad, aciklama, marka, malzeme, islev, amac, belge, kiymet (TL sayı|null), miktar, birim }
 * kaynak: { idx (cetvel indeksi), kodlar (12 haneli, sıralı), agaclar: {NN: agac}, emsal (emsal-motoru dizini; yoksa yalnız cetvelle kurulur),
 *           veri: {gozetim,tpsa,ihtisas,ugd,izin,kontenjan,kullanilmis}, degisiklik, haric (yalnız sınamada: dışarıda bırakılan BTB numaraları) }
 */
// Menşe seçiliyse GV ve İGV ülkenin oranıyla değiştirilir (kaynak.menseVergi kod → {GV, İGV}; bilinmeyen null kalır, genel oran korunur).
export function menseUygula(p, m) {
  if (!p || !m) return p;
  const vergi = { ...p.vergi };
  for (const t of ['GV', 'İGV']) if (m[t] != null && Number.isFinite(Number(m[t]))) vergi[t] = Number(m[t]);
  const { GV: g, 'İGV': i, 'ÖTV': o, KDV: k } = vergi;
  const yuk = [g, i, o, k].every(x => x !== null) ? g + i + o * (100 + g + i) / 100 + k * (100 + g + i + o * (100 + g + i) / 100) / 100 : null;
  return { ...p, vergi, yuk, mense: true };
}

const hazirlik = new WeakMap();
// Cetvelin kod → satır ve pozisyon → kodlar dizinleri bir kez kurulur.
function hazirla(kaynak) {
  let h = hazirlik.get(kaynak.idx);
  if (!h) {
    const satir = new Map(), poz = new Map();
    for (const x of kaynak.idx) if (/^\d{12}$/.test(x.r[0])) { satir.set(x.r[0], x); const p = x.r[0].slice(0, 4); if (!poz.has(p)) poz.set(p, []); poz.get(p).push(x.r[0]); }
    hazirlik.set(kaynak.idx, h = { satir, poz, emsal: null });
  }
  return { ...h, emsal: kaynak.emsal ?? (h.emsal ??= dizinKur({ satirlar: kaynak.idx.map(x => x.r) })) };
}
const kisalt = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, t.lastIndexOf(' ', n)) + '…' : t; };
const digerleriMi = t => /^diğer[lı]eri$/i.test(String(t).trim());

export function analiz(girdi, kaynak) {
  const profilDepo = new Map(), profilAl = kod => { if (!profilDepo.has(kod)) profilDepo.set(kod, menseUygula(kodProfili(kod, tarih, kaynak.veri, girdi.ulke), kaynak.menseVergi?.(kod))); return profilDepo.get(kod); };
  const d = rakam(girdi.gtip), tarih = girdi.tarih;
  const sonuc = { gtip: d, tarih, eksikler: [], kaynaklar: [], alternatifler: [], sinyaller: [], kontroller: [], sorular: [], btb: [], risk: null };
  if (d.length !== 12) return { ...sonuc, risk: { duzey: 'yetersiz', gerekce: ['12 haneli GTİP girilmedi.'] } };
  const dizin = hazirla(kaynak), emsal = dizin.emsal, haric = kaynak.haric ?? null;
  const beyanSatir = dizin.satir.get(d)?.r;
  if (!beyanSatir) {
    const yeni = kaynak.degisiklik?.kaldirilan?.[d];
    return { ...sonuc, risk: { duzey: 'yetersiz', gerekce: [noktali(d) + (yeni?.length ? ' ' + kaynak.degisiklik.rg.split('/')[0] + ' tarihli kararla cetvelden kaldırıldı; yeni kodlar: ' + yeni.map(noktali).join(', ') + '.' : ' ' + CETVEL.yil + ' cetvelinde yok.')] } };
  }
  const fasil = d.slice(0, 2), beyanPoz = d.slice(0, 4);
  const yolAl = kod => kodYolu(kaynak.agaclar[kod.slice(0, 2)], kod) ?? { satirlar: [], metin: dizin.satir.get(kod).r[2] + ' › ' + dizin.satir.get(kod).r[1] };
  const beyanYol = yolAl(d);
  sonuc.beyan = { kod: d, tanim: beyanSatir[1], yol: beyanYol.metin, profil: profilAl(d) };
  const metin = [girdi.ad, girdi.aciklama, girdi.malzeme, girdi.islev, girdi.amac].filter(Boolean).join(' ');
  const kokler = kelimeler(metin), bilgiVar = emsalKokleri(metin).length >= 1;
  sonuc.bilgiVar = bilgiVar;
  if (!girdi.ad && !girdi.aciklama) sonuc.eksikler.push('Eşyanın ticari adı ve teknik açıklaması yok: yalnız GTİP üzerinden ön tarama yapıldı; tarife uyuşmazlığı değerlendirilemedi.');
  if (!girdi.malzeme) sonuc.eksikler.push('Malzeme veya bileşim yok.');
  if (!girdi.islev) sonuc.eksikler.push('Temel işlev yok.');
  if (girdi.kiymet == null) sonuc.eksikler.push('Kıymet yok: vergi farkı TL olarak hesaplanmadı, 100 TL kıymet üzerinden gösterildi.');
  if (!sonuc.beyan.profil) sonuc.eksikler.push('Beyan edilen kodun vergi profili bu tarih için çıkarılamadı.');
  sonuc.beyan.uyum = uyum(kokler, beyanYol.metin);
  sonuc.beyan.abKarar = abKararSayisi(emsal, d);

  // 1) Aday pozisyonlar: eşya bilgisi varsa metinden, yoksa bu kodla sık karıştırılan pozisyonlardan
  const sirali = bilgiVar ? pozisyonSirala(emsal, metin, { haric }) : [];
  const beyanKanit = sirali.find(e => e.poz === beyanPoz) ?? null, beyanSkor = beyanKanit?.skor ?? 0;
  sonuc.desteksiz = bilgiVar && !(sirali[0]?.skor >= ESIK.destek);
  // Kısa adın yarısından azı taninan pozisyon aday olmaz; hiçbirinde adın tamamına yakını tanınmıyorsa sonuç “zayıf” sayılır
  const taninan = sirali.filter(e => e.kapsam >= ESIK.kapsam);
  sonuc.zayif = !sonuc.desteksiz && bilgiVar && !taninan.slice(0, 5).some(e => e.kapsam >= ESIK.tamKapsam);
  if (bilgiVar && !taninan.length) sonuc.desteksiz = true;
  // Eşya bilgisine benzeyen BTB'ler (sayfadaki liste)
  sonuc.btb = sirali.flatMap(e => e.btb).filter(x => x.skor >= 0.15).sort((x, y) => y.skor - x.skor).slice(0, 8)
    .map(({ belge: { kaynak: { no, gtip, tanim, gerekce } }, skor }) => ({ no, gtip, tanim, gerekce, skor, farkli: gtip !== d }));
  const karisan = karisanPozisyonlar(emsal, d, { yol: beyanSatir[1], haric, yalnizBaglar: bilgiVar }), karisanBul = new Map(karisan.map(e => [e.poz, e]));
  const somut = e => e.ciftler.length || e.benzerler.length || e.notlar.length || e.baslikSkor;
  const adaylar = [];
  const ekle = (kod, tur, ek = {}) => { if (kod && kod !== d && dizin.satir.has(kod) && !adaylar.some(a => a.kod === kod)) adaylar.push({ kod, tur, kanit: null, karisma: null, ornek: false, ...ek }); };
  if (bilgiVar && !sonuc.desteksiz) {
    let n = 0;
    for (const e of taninan) {
      if (n >= 6 || e.skor < Math.max(ESIK.destek, taninan[0].skor * ESIK.kuyruk)) break;
      const en = kodSec(dizin, e.poz, metin, e, d);
      if (!en) continue;
      ekle(en.kod, e.poz === beyanPoz ? 'ayni' : 'pozisyon', { kanit: e, karisma: karisanBul.get(e.poz) ?? null, ornek: !en.kesin, skor: e.skor, altSkor: en.skor }); n++;
    }
  } else if (!bilgiVar) {
    for (const e of karisan.filter(somut).slice(0, 4)) {
      const emsalKod = (e.ciftler.find(k => k.gtip.startsWith(e.poz)) ?? null)?.gtip ?? e.benzerler[0]?.oteki.gtip ?? null;
      const kod = dizin.satir.has(emsalKod) ? emsalKod : kodSec(dizin, e.poz, emsal.basliklar[beyanPoz] + ' ' + beyanSatir[1], null, d)?.kod;
      ekle(kod, 'pozisyon', { karisma: e, ornek: !dizin.satir.has(emsalKod), skor: e.skor });
    }
  }
  // Aynı pozisyondaki komşular: bilgi varken yalnız metne daha iyi uyan (yukarıda), bilgi yokken en çok fark yaratan kodlar
  if (!bilgiVar) {
    const komsu = (dizin.poz.get(beyanPoz) ?? []).filter(c => c !== d).map(c => ({ c, av: sonuc.beyan.profil && profilAl(c) ? avantaj(profilAl(c), sonuc.beyan.profil) : null })).filter(x => x.av?.maddeler.length)
      .sort((x, y) => (y.c.slice(0, 6) === d.slice(0, 6)) - (x.c.slice(0, 6) === d.slice(0, 6)) || y.av.puan - x.av.puan || x.c.localeCompare(y.c));
    const gorulen = new Set();
    for (const { c, av } of komsu) { const k = c.slice(0, 6) + av.maddeler.join('|'); if (gorulen.has(k)) continue; gorulen.add(k); ekle(c, 'ayni'); if (gorulen.size >= 5) break; }
  }

  // 2) Adayları değerlendir
  const liste = adaylar.map(a => {
    const satir = dizin.satir.get(a.kod).r, y = yolAl(a.kod), altSatir = y.satirlar;
    const ortak = new Set(altSatir.filter(r => beyanYol.satirlar.some(b => b[0] === r[0] && b[2] === r[2])).map(r => r[2]));
    const beyanOzel = beyanYol.satirlar.filter(r => !ortak.has(r[2])).map(r => r[2]).join(' ') || beyanYol.metin;
    const profil = profilAl(a.kod);
    const av = profil && sonuc.beyan.profil ? avantaj(profil, sonuc.beyan.profil) : { puan: 0, maddeler: [], vergiFarki: null };
    // Ters yön: alternatifin beyana göre kaçtığı yükümlülükler (beyan daha ağırsa saptırma yönü yoktur)
    av.ters = profil && sonuc.beyan.profil ? avantaj(sonuc.beyan.profil, profil).maddeler : [];
    // Ayırt edici özellik: iki kodun ortak olmayan tanım basamakları, okunur hâliyle (kök değil)
    const beyanKokleri = kelimeler(beyanOzel);
    const ayirici = (altSatir.length ? altSatir.filter(r => !ortak.has(r[2])).map(r => r[2]).filter(t => !digerleriMi(t)) : [satir[1]]).filter(t => kelimeler(t).some(k => !beyanKokleri.includes(k))).slice(-3);
    const gorunenTanim = digerleriMi(satir[1]) && altSatir.length > 1 ? altSatir.at(-2)[2] + ' › ' + satir[1] : satir[1];
    const teknik = a.tur === 'pozisyon' && bilgiVar ? a.skor - beyanSkor : 0;
    return { kod: a.kod, tur: a.tur, tanim: gorunenTanim, yol: y.metin, ornek: a.ornek, ...kanitYaz(a, d, beyanPoz, emsal, metin), uyum: uyum(kokler, y.metin), teknik, skor: a.skor ?? 0, altSkor: a.altSkor ?? 0, profil, avantaj: av, ayirici,
      abKarar: abKararSayisi(emsal, a.kod), belirsizlik: !bilgiVar ? 'yüksek' : a.tur === 'pozisyon' && guc(a.skor, beyanSkor) === 2 ? 'düşük' : teknik > 0 ? 'orta' : 'yüksek' };
  });
  // Eşya bilgisi yokken pozisyonlar kanıt gücüyle, sonra aynı pozisyondaki kodlar; varken doğrudan metin puanıyla
  sonuc.alternatifler = liste.slice(0, 5);
  if (!bilgiVar) { const p = liste.filter(a => a.tur === 'pozisyon'), k = liste.filter(a => a.tur === 'ayni'); sonuc.alternatifler = [...p.slice(0, Math.max(3, 5 - k.length)), ...k].slice(0, 5); }

  // Başka pozisyon tek kodla anlatılamaz: pozisyonun bütün kodlarında beyana göre hangi yükümlülük kaç kodda var
  if (sonuc.beyan.profil) for (const a of sonuc.alternatifler) if (a.tur === 'pozisyon') a.pozisyonOzeti = pozisyonOzeti((dizin.poz.get(a.kod.slice(0, 4)) ?? []).map(profilAl), sonuc.beyan.profil);

  // 3) Vergi farkı (TL)
  for (const a of sonuc.alternatifler) {
    const f = a.avantaj.vergiFarki;
    a.tlFark = f !== null && girdi.kiymet != null ? Math.round(f * girdi.kiymet) / 100 : null;
  }

  // 4) Somut uyuşmazlık göstergeleri. Her birinin nedeni ve dayanağı vardır; vergi farkı tek başına gösterge değildir.
  const enIyi = sonuc.alternatifler.find(a => a.tur === 'pozisyon');
  // Yalnız hazır eşya listesindeki öneriye dayanan aday en çok “orta” gösterge verir: liste karar değildir
  let g = enIyi && bilgiVar ? Math.min(guc(enIyi.skor, beyanSkor), enIyi.yalnizOneri ? 1 : 2) : 0;
  // Bakanlığın bir kararda birlikte incelediği iki pozisyonda daha küçük bir üstünlük de sorulmaya değer
  if (!g && enIyi && bilgiVar && enIyi.bilinenCift && enIyi.skor >= ESIK.orta.skor && enIyi.skor >= beyanSkor * ESIK.bilinenCift) g = 1;
  if (g) sonuc.sinyaller.push({ tur: 'tanim', agirlik: g, kod: enIyi.kod, metin: 'Eşya bilgisi, beyan edilen ' + noktali(beyanPoz) + ' pozisyonundan çok ' + noktali(enIyi.kod.slice(0, 4)) + ' pozisyonuyla örtüşüyor' + (enIyi.nedenler.length ? ': ' + enIyi.nedenler[0].replace(/\.$/, '') : '') + '.' });
  const ayni = sonuc.alternatifler.find(a => a.tur === 'ayni');
  if (bilgiVar && ayni) {
    const kendi = Math.max(0, ...(beyanKanit?.btb ?? []).filter(x => x.belge.kaynak.gtip === d).map(x => x.skor)), oteki = beyanKanit?.btb.find(x => x.belge.kaynak.gtip === ayni.kod);
    if (oteki && oteki.skor >= ESIK.benzerBtb && oteki.skor >= kendi * 1.5) sonuc.sinyaller.push({ tur: 'altkod', agirlik: 1, kod: ayni.kod, metin: 'Çok benzer tanımlı eşya ' + oteki.belge.kaynak.no + ' numaralı BTB’de aynı pozisyonun başka kodunda (' + noktali(ayni.kod) + ') sınıflandırılmış.' });
    else if (digerleriMi(beyanSatir[1]) && ayni.ozelUyum) sonuc.sinyaller.push({ tur: 'digerleri', agirlik: 0.5, kod: ayni.kod, metin: '“Diğerleri” beyan edilmiş; aynı pozisyonda eşya bilgisine daha özel uyan ' + noktali(ayni.kod) + ' (' + ayni.tanim + ') var. Önce pozisyon metni ve ilgili notlar (GYK 1), sonra aynı düzeydeki altpozisyonların metinleri ve notları (GYK 6) karşılaştırılır. GYK 3(a) yalnız eşya bunların birden çoğuna girebiliyorsa uygulanır.' });
  }
  const mkelime = fold(metin).split(' '), yolF = fold(beyanYol.metin), kisaMetin = kokler.length <= 12, gecer = l => l.some(w => mkelime.includes(w));
  const parcaMetin = gecer(PARCA), parcaKod = /aksam|parça/.test(yolF);
  if (bilgiVar && kisaMetin && parcaMetin && !parcaKod) sonuc.sinyaller.push({ tur: 'parca', agirlik: 0.5, metin: 'Eşya bilgisi parça veya aksam olduğunu düşündürüyor; beyan edilen kod komple eşya tanımında.' });
  if (bilgiVar && kisaMetin && !parcaMetin && parcaKod && gecer(KOMPLE)) sonuc.sinyaller.push({ tur: 'parca', agirlik: 1, metin: 'Eşya bilgisi komple eşya düşündürüyor; beyan edilen kod aksam ve parça tanımında.' });
  if (kisaMetin && gecer(SET)) sonuc.sinyaller.push({ tur: 'set', agirlik: 0.5, metin: 'Set veya takım olabilir. Pozisyon metni ve notlar (GYK 1) tek pozisyona götürmüyor, GYK 3(a) da sonuç vermiyorsa esas niteliği veren eşyaya bakılır (GYK 3(b)).' });
  // Malzeme yalnız malzeme alanından ya da kısa eşya adından okunur; uzun açıklamada geçen her malzeme eşyanın kendisini anlatmaz.
  const beyanMalzeme = MALZEME.find(m => m.fasil.includes(fasil)), mMetin = girdi.malzeme || (kisaMetin ? metin : '');
  const metinMalzeme = MALZEME.filter(m => m.kelime.some(w => fold(mMetin).split(' ').some(x => x === w || (w.length >= 4 && x.startsWith(w)))));
  if (beyanMalzeme && metinMalzeme.length && !metinMalzeme.includes(beyanMalzeme))
    sonuc.sinyaller.push({ tur: 'malzeme', agirlik: girdi.malzeme ? 2 : 1, metin: 'Beyan edilen fasıl (' + fasil + ') ' + beyanMalzeme.ad + ' eşyası içindir; eşya bilgisinde ' + metinMalzeme.map(m => m.ad).join(', ') + ' geçiyor.' });
  const kullanilmis = KULLANILMIS.test(fold([metin, girdi.belge].filter(Boolean).join(' ')) + ' ');
  sonuc.kullanilmis = kullanilmis;

  // 5) Risk: en az bir somut gösterge gerekir. Yalnız daha ağır yükümlülüklü bir kodun bulunması risk derecesi vermez.
  const agir = sonuc.sinyaller.reduce((t, s) => Math.max(t, s.agirlik), 0), hedefler = sonuc.sinyaller.map(s => sonuc.alternatifler.find(a => a.kod === s.kod)).filter(Boolean);
  if (agir >= 2 && !hedefler.length && enIyi?.teknik > 0) hedefler.push(enIyi);
  const onemli = hedefler.some(a => (a.avantaj.vergiFarki ?? 0) >= 5 || a.avantaj.maddeler.some(m => /kaçar|çıkar/.test(m)));
  const avantajli = sonuc.alternatifler.filter(a => a.avantaj.maddeler.length), gerekce = [];
  let duzey;
  if (!sonuc.beyan.profil) { duzey = 'yetersiz'; gerekce.push('Beyan edilen kodun vergi ve önlem verisi bu tarih için doğrulanamadı.'); }
  else if (!bilgiVar) {
    duzey = 'tarama';
    const p = sonuc.alternatifler.filter(a => a.tur === 'pozisyon').length;
    gerekce.push('Eşya bilgisi girilmediği için risk derecesi verilmedi. ' + (p ? 'Bu kodla karışabilen ' + p + ' pozisyon, nedenleriyle aşağıda.' : 'Kararlarda ve notlarda bu kodla karıştırılan bir pozisyona rastlanmadı.'));
    if (avantajli.length) gerekce.push(avantajli.length + ' adayın yükümlülüğü beyan edilenden ağır. Bu, beyanın yanlış olduğunu göstermez; eşyanın hangisine uyduğuna bak.');
  } else if (sonuc.desteksiz) {
    duzey = 'tarama';
    gerekce.push('Yazılan ad cetvelde, BTB kararlarında ve hazır eşya listesinde bir pozisyona bağlanamadı. İlgisiz bir kod göstermemek için aday verilmedi.', 'Eşyanın ne işe yaradığını ve neden yapıldığını yazarsan yeniden aranır.');
  } else if (sonuc.zayif) {
    duzey = 'tarama';
    gerekce.push('Yazılan adın yalnız bir bölümü kayıtlarda bulundu; aşağıdaki adaylar zayıf olasılıktır ve risk derecesi verilmedi.', 'Eşyanın ne işe yaradığını ve neden yapıldığını yazarsan yeniden aranır.');
  } else if (agir >= 2 && onemli) { duzey = 'yuksek'; gerekce.push('Eşya bilgisi başka bir pozisyonu belirgin biçimde destekliyor ve beyan edilen kod o pozisyonun vergi veya belge yükümlülüğünü taşımıyor.'); }
  else if (agir >= 1) { duzey = 'orta'; gerekce.push(agir >= 2 ? 'Eşya bilgisi başka bir pozisyonu destekliyor; önemli bir vergi veya belge farkı görünmüyor.' : 'Beyanla uyuşmayan bir gösterge var; belirleyici özellikler doğrulanmalı.'); }
  else { duzey = 'dusuk'; gerekce.push(beyanSkor >= ESIK.destek ? 'Eşya bilgisi beyan edilen ' + noktali(beyanPoz) + ' pozisyonuyla uyumlu; başka bir pozisyonu daha güçlü destekleyen kayıt bulunamadı.' : 'Beyanla çelişen belirgin bir gösterge bulunamadı; eşya bilgisi beyan edilen pozisyonu da güçlü biçimde doğrulamıyor.'); }
  for (const s of sonuc.sinyaller) if (duzey !== 'tarama') gerekce.push(s.metin);
  sonuc.risk = { duzey, gerekce };

  // 6) Muayene kontrol önerileri
  const a1Satir = sonuc.alternatifler[0] ? yolAl(sonuc.alternatifler[0].kod).satirlar : [];
  const beyanOzelSatirlar = beyanYol.satirlar.filter(b => !a1Satir.some(r => r[0] === b[0] && r[2] === b[2]));
  const k = sonuc.kontroller;
  if (sonuc.desteksiz || sonuc.zayif) sonuc.sorular.push('Eşya ne işe yarıyor? (ör. ısıtır, taşır, ölçer, keser)', 'Hangi maddeden yapılmış?', 'Elektrikle, pille, motorla mı çalışıyor, elle mi kullanılıyor?', 'Tek başına mı kullanılıyor, başka bir eşyanın parçası mı?');
  for (const a of sonuc.alternatifler.slice(0, 3)) if (a.ayirici.length)
    k.push(noktali(a.kod) + ' şu tanımı gerektirir: “' + a.ayirici.join(' › ') + '”. Eşya bu tanıma uyuyor mu? Katalog, etiket ve teknik föyle doğrula.');
  sonuc.beyan.ayirici = beyanOzelSatirlar.map(r => r[2]);
  if (beyanOzelSatirlar.length) k.push('Beyan edilen kod şu tanımı gerektirir: “' + sonuc.beyan.ayirici.join(' › ') + '”. Eşya bu basamakların her birini karşılıyor mu?');
  if (sonuc.sinyaller.some(s => s.tur === 'parca')) k.push('Parça mı komple mi: eşyanın tek başına işlev görüp görmediğine, hangi cihaza ait olduğuna bak. Makina ve cihaz parçalarında Bölüm XVI not 2 ve ilgili fasıl notu uygulanır.');
  if (sonuc.sinyaller.some(s => s.tur === 'set')) k.push('Set içeriğini tek tek say. GYK 1 ve 3(a) sonuç vermiyorsa esas niteliği veren eşyayı (kıymet, ağırlık, kullanım) belirle (GYK 3(b)). Perakende satışa hazır set mi bak.');
  if (sonuc.sinyaller.some(s => s.tur === 'malzeme') || MALZEME.some(m => m.fasil.includes(fasil))) k.push('Malzeme: etiket ve katalogdaki bileşim beyanını kontrol et; şüphede numune alıp laboratuvar analizi iste.');
  const p0 = sonuc.beyan.profil, varAma = f => sonuc.alternatifler.some(a => f(a.profil)) && !f(p0);
  if (sonuc.alternatifler.some(a => a.profil?.gozetim?.length) || p0?.gozetim?.length) k.push('Gözetim: alternatif kodlarda gözetim varsa birim kıymeti ve gözetim belgesini kontrol et.');
  if (varAma(p => p?.izin?.length)) k.push('İthalat izni: alternatif kod izne veya uygunluk yazısına bağlı (' + [...new Set(sonuc.alternatifler.flatMap(a => a.profil?.izin ?? []))].join('; ') + '). Tebliğdeki eşya tanımına uyuyor mu, belge var mı?');
  if (varAma(p => p?.ugd?.denetim?.length)) k.push('Ürün güvenliği: alternatif kod TAREKS denetiminde. Eşyada CE işareti, uygunluk beyanı ve kullanım kılavuzu var mı? Tebliğin kapsam ve istisna maddelerini kontrol et.');
  if (varAma(p => p?.ihtisas?.length)) k.push('İhtisas gümrüğü: alternatif kod ihtisas kapsamında; işlemin yetkili idarede yapılıp yapılmadığına bak.');
  if (varAma(p => p?.ozelOtv)) k.push('Özel ÖTV: alkol veya tütün içeriği var mı? Etiketteki alkol derecesi veya tütün içeriği beyanı.');
  if (p0?.kontenjan?.length && sonuc.alternatifler.some(a => a.profil?.kontenjan && !a.profil.kontenjan.length)) k.push('Tarife kontenjanı: beyan edilen kodda kontenjan var, adayların en az birinde yok. İndirimli vergi istendiyse ithal lisansındaki eşya tanımını eşyayla karşılaştır.');
  if (kullanilmis) k.push('Kullanılmış veya yenileştirilmiş eşya ibaresi var: serbest dolaşıma giriş her kodda izne tabidir (İthalat: 2026/9). Beyan edilen kod: ' + (p0?.kullanilmis?.metin ?? 'liste bilgisi yok') + '. Listedeki birim kıymet ve yaş şartı koda göre değişir.');
  else if (p0?.kullanilmis?.listede || sonuc.alternatifler.some(a => a.profil?.kullanilmis?.listede)) k.push('Eşya kullanılmış veya yenileştirilmiş mi: imal yılı, seri numarası ve aşınmaya bak. Kullanılmışsa izin belgesi gerekir (İthalat: 2026/9).');
  k.push('Marka ve model üzerinden üreticinin teknik föyünü incele; Bakanlığın Bağlayıcı Tarife Bilgisi (BTB) kayıtlarında aynı eşya için karar olup olmadığına bak.');
  if (duzey === 'yuksek' || duzey === 'orta') k.push('Kesinleşmezse eşyanın tanımı, fotoğrafı ve teknik dokümanıyla tarife ve sınıflandırma birimine danış; gerekirse bilirkişi incelemesi iste.');

  sonuc.kaynaklar = ['' + CETVEL.yil + ' TGTC (' + CETVEL.karar + ' sayılı Karar)', 'Bölüm ve fasıl notları, Genel Yorum Kuralları', 'Ticaret Bakanlığı geçerli BTB kayıtları (tanım ve gerekçe)', '3350 ve 3351 sayılı Kararlar (GV, İGV, EMY)', 'ÖTV (I–IV) ve KDV listeleri',
    'Gözetim, damping ve korunma (Ticaret Bakanlığı)', '2026 Ürün Güvenliği ve Denetimi tebliğleri', '2026 ithalat tebliğleri (izne tabi ve kullanılmış eşya), tarife kontenjanı kararları', 'İhtisas gümrüğü tebliğleri',
    'Hazır eşya listesi (GTİP’leri öneridir), AB EBTI karar sayıları ve ABD CROSS seçkisi (yalnız karşılaştırma)'];
  return sonuc;
}

// Kanıtın gücü: 0 yok, 1 orta, 2 güçlü. Aday, beyan edilen pozisyonu belirgin biçimde geçmeli.
function guc(skor, beyan) {
  if (skor >= ESIK.guclu.skor && skor >= beyan * ESIK.guclu.kat) return 2;
  return skor >= ESIK.orta.skor && skor >= beyan * ESIK.orta.kat ? 1 : 0;
}

const YUKUMLULUK = [['gözetim', p => p.gozetim], ['damping veya telafi edici vergi', p => p.damping], ['korunma önlemi', p => p.korunma], ['ithalat izni veya uygunluk yazısı', p => p.izin], ['TAREKS denetimi', p => p.ugd?.denetim],
  ['ithal yasağı', p => p.ugd?.yasak], ['ihtisas gümrüğü', p => p.ihtisas], ['EMY', p => p.emy || p.emyDipnot.length ? [1] : []], ['TRT bandrolü', p => p.trt ? [1] : []], ['özel ÖTV', p => p.ozelOtv ? [1] : []]];
/** Pozisyondaki kodların, beyan edilen kodda olmayan yükümlülükleri: { kod, vergi: { n, enCok }, maddeler: [{ ad, n }] }. Bilinmeyen oran sayılmaz. */
export function pozisyonOzeti(profiller, beyan) {
  const l = profiller.filter(Boolean), fark = beyan.yuk === null ? [] : l.filter(p => p.yuk !== null).map(p => p.yuk - beyan.yuk).filter(f => f > 0.005);
  return { kod: l.length, vergi: { n: fark.length, enCok: fark.length ? Math.max(...fark) : 0, bilinmeyen: l.filter(p => p.yuk === null).length },
    maddeler: YUKUMLULUK.map(([ad, f]) => ({ ad, n: f(beyan)?.length ? 0 : l.filter(p => f(p)?.length).length })).filter(x => x.n) };
}

/** Pozisyon içinde eşyaya en yakın kod: önce benzer BTB'nin ve hazır eşyanın kodu, sonra kodun kendi tanımındaki kelimeler. */
function kodSec(dizin, poz, metin, kanit, beyan) {
  const q = new Set(emsalKokleri(metin)), oy = new Map();
  for (const x of (kanit?.btb ?? []).slice(0, 5)) oy.set(x.belge.kaynak.gtip, Math.max(oy.get(x.belge.kaynak.gtip) ?? 0, x.skor));
  const h = kanit?.hazir[0]; if (h) { const c = rakam(h.belge.kaynak.gtip); oy.set(c, (oy.get(c) ?? 0) + h.skor * 0.6); }
  const alt = new Map(); for (const [c, s] of oy) alt.set(c.slice(0, 6), Math.max(alt.get(c.slice(0, 6)) ?? 0, s));
  let en = null;
  for (const c of dizin.poz.get(poz) ?? []) {
    if (c === beyan) continue;
    const r = dizin.satir.get(c).r, kendi = new Set(emsalKokleri(r[1] + ' ' + (String(r[2] ?? '').split(' › ').at(-1).length <= 200 ? String(r[2] ?? '').split(' › ').at(-1) : '')));
    let n = 0; for (const k of kendi) if (q.has(k)) n++;
    const kesin = oy.has(c) || (n > 0 && emsalKokleri(r[1]).some(k => q.has(k))), skor = (oy.get(c) ?? 0) + 0.4 * (alt.get(c.slice(0, 6)) ?? 0) + (n ? 0.5 * n / q.size + 0.2 * n / kendi.size : 0);
    if (!en || skor > en.skor) en = { kod: c, skor, kesin };
  }
  return en;
}

// Yazılan metinde, verilen köklere karşılık gelen kelimeler (okunur hâliyle, en çok altı)
const kelimeAl = (metin, kokler) => [...new Set(String(metin).split(/[^\p{L}\p{N}]+/u).filter(w => emsalKokleri(w).some(k => kokler.has(k))).map(w => w.toLocaleLowerCase('tr-TR')))].slice(0, 6);

/** Adayın nedenleri, dayanakları ve gösterilecek kararlar. */
function kanitYaz(a, beyan, beyanPoz, emsal, metin) {
  const nedenler = [], dayanaklar = [], kararlar = [], poz = a.kod.slice(0, 4), e = a.kanit, s = a.karisma;
  const karar = (x, neden) => { if (!kararlar.some(y => y.no === x.no)) kararlar.push({ no: x.no, gtip: x.gtip, tanim: x.tanim, gerekce: x.gerekce, neden }); };
  let ozelUyum = false;
  if (e) {
    // Aynı pozisyondaki adayda yalnız o alt pozisyondaki karar neden sayılır
    const kendi6 = x => a.tur !== 'ayni' || x.belge.kaynak.gtip.slice(0, 6) === a.kod.slice(0, 6);
    const b = e.btb.filter(x => kendi6(x) && (x.ortak.length >= 2 || x.skor >= 0.3))[0];
    if (b) { nedenler.push(b.belge.kaynak.no + ' numaralı BTB’de benzer tanımlı eşya ' + noktali(b.belge.kaynak.gtip) + ' koduna alınmış (“' + kisalt(b.belge.kaynak.tanim, 90) + '”).'); dayanaklar.push('Geçerli BTB kaydı ' + b.belge.kaynak.no); for (const x of e.btb.filter(kendi6).slice(0, 2)) if (x.skor >= 0.15) karar(x.belge.kaynak, 'Benzer tanım'); }
    if (e.hazir[0]?.skor >= 0.4) nedenler.push('Hazır eşya listesindeki “' + e.hazir[0].belge.kaynak.ad + '” için önerilen kod bu pozisyonda' + (e.hazir[0].belge.kaynak.kontrol ? ' (listede kontrol işareti var)' : '') + '.');
    if (e.pTanim >= 0.15 || e.pBaslik >= 0.15) { const o = new Set(e.tanim?.ortak ?? []), w = kelimeAl(metin, o); nedenler.push('Eşya bilgisindeki kelimeler ' + noktali(poz) + ' pozisyonunun cetvel tanımında geçiyor' + (w.length ? ': ' + w.join(', ') : '') + '.'); dayanaklar.push('TGTC tanımı (GYK 1: pozisyon metni)'); }
    if (e.cross[0]?.skor >= 0.4) nedenler.push('ABD CROSS ' + e.cross[0].belge.kaynak.no + ' benzer eşyayı bu pozisyonda sınıflandırmış (karşılaştırma içindir, Türkiye’de bağlayıcı değildir).');
    ozelUyum = a.tur === 'ayni' && !a.ornek && a.altSkor >= 0.35;
  }
  if (s) {
    if (s.ciftler.length) { nedenler.push(noktali(beyanPoz) + ' ve ' + noktali(poz) + ' pozisyonları ' + (s.ciftler.length > 1 ? s.ciftler.length + ' BTB kararının' : s.ciftler[0].no + ' numaralı BTB’nin') + ' gerekçesinde birlikte incelenmiş.'); for (const x of s.ciftler.slice(0, 2)) karar(x, 'Gerekçesinde iki pozisyon birlikte'); dayanaklar.push('BTB gerekçesi ' + s.ciftler.slice(0, 3).map(x => x.no).join(', ')); }
    if (!e && s.benzerler.length) { const b = s.benzerler[0]; nedenler.push('Benzer tanımlı eşya bir BTB’de ' + noktali(b.kendi.gtip) + ', başka bir BTB’de ' + noktali(b.oteki.gtip) + ' koduna alınmış (' + b.kendi.no + ', ' + b.oteki.no + ').'); dayanaklar.push('Geçerli BTB kayıtları'); karar(b.oteki, 'Benzer tanım'); karar(b.kendi, 'Beyan edilen pozisyondaki benzeri'); }
    if (!e && s.baslikSkor) { nedenler.push('İki pozisyonun cetvel başlığı büyük ölçüde aynı kelimelerle yazılmış. ' + noktali(poz) + ': “' + kisalt(emsal.basliklar[poz], 160) + '”'); dayanaklar.push('TGTC pozisyon başlıkları'); }
    if (s.notlar.length) { const n = s.notlar[0]; nedenler.push(n.kaynak + ' ' + noktali(poz) + ' pozisyonunu ayırıyor: “' + kisalt(n.metin, 140) + '”'); dayanaklar.push(n.kaynak + ', satır ' + n.satir + ': “' + kisalt(n.metin, 220) + '”'); }
  }
  if (a.tur === 'ayni' && !nedenler.length) { nedenler.push(a.kod.slice(0, 6) === beyan.slice(0, 6) ? 'Aynı alt pozisyonda komşu kod.' : 'Aynı pozisyonda komşu kod.'); dayanaklar.push('TGTC, ' + noktali(beyanPoz) + ' pozisyonu'); }
  return { nedenler, dayanaklar, kararlar, ozelUyum, bilinenCift: Boolean(s?.ciftler.length), yalnizOneri: Boolean(e) && e.pTanim < 0.15 && e.pBaslik < 0.15 && !(e.btb[0]?.skor >= 0.2) };
}
