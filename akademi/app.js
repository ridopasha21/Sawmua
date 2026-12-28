// SAWMUA Akademi: görevde yükselme, gümrük müşavirliği ve müşavir yardımcılığı sınavlarına hazırlık. Bütün kayıt bu tarayıcıda kalır; sayfa hiçbir yere veri göndermez.
import * as A from '../modules/akademi.js';
import { dinle, dinleDugmesi, paragraflar } from '../modules/sesli.js';
import { bag, cozum, cubuk, disBag, dugme, el, etiketCipi, getir, gorselCiz, kaynakBaglari, kutu, liste, maddeKutusu, siklar, soruBasi, tablo, tarihTr } from './bilesen.js';

const ekran = document.getElementById('ekran'), uyari = document.getElementById('kayit-uyari');
// Biçimlendirici bir kez kurulur: her kart için yeniden kurmak ana ekranı yarım saniye bekletiyordu.
const gunBicimi = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }), bugun = () => gunBicimi.format(new Date());
const tohum = () => Date.now() % 2147483647;
let D, d = A.durumOku(), kapat = null, kayitVar = true;
const kaydet = () => { const s = A.seri(d, bugun()); if (s > (d.enSeri ?? 0)) d.enSeri = s; kayitVar = A.durumYaz(d); uyari.hidden = kayitVar; };

// Açılışta yalnız dizin iner (ders ve konu adları, soru ve kart künyeleri). Dersin metni, onu gösteren ekran açılınca hazirla() ile gelir.
const inen = new Map();
let gezinti = 0, ilk = true;
class YuklenemediHatasi extends Error {}
class VazgecildiHatasi extends Error {}
async function yukle() {
  const [dizin, kadrolar, cikmis, sozlu, askida, gecmis] = await Promise.all(['dizin', 'kadrolar', 'cikmis', 'sozlu', 'askida', 'soru-gecmisi'].map(a => getir(`akademi/${a}.json`, { cache: 'no-cache' })));
  const x = A.dizinAc(dizin); inen.clear();
  D = { ...x, kadrolar, cikmis, gecmis: new Map(gecmis.map(s => [s.id, s])), sozlu: A.yayinda(sozlu, askida), askida, kartlar: A.yayinda(x.kartlar, askida), sorular: A.yayinda(x.sorular, askida) };
}
function dersAl(id) {
  const v = D;
  if (!inen.has(id)) inen.set(id, Promise.all(['dersler', 'sorular'].map(tur => getir(`akademi/${tur}/${id}.json`, { cache: 'no-cache' }))).then(([ders, dosya]) => { A.dersEkle(v, ders, dosya); v.sorular = v.sorular.filter(s => s.ders !== id || s.kok); }, () => { if (v === D) inen.delete(id); throw new YuklenemediHatasi(id); }));
  return inen.get(id);
}
/** Ekranın göstereceği dersleri indirir. Beklerken başka ekrana geçildiyse eski ekran çizilmez. */
async function hazirla(dersler) {
  const n = gezinti, bekle = ilk ? 0 : setTimeout(() => { if (n === gezinti) ekran.replaceChildren(kutu('header', 'hero', el('h1', 'Yükleniyor…'))); }, 400);
  try { await Promise.all([...new Set(dersler)].map(dersAl)); } finally { clearTimeout(bekle); }
  if (n !== gezinti) throw new VazgecildiHatasi();
}
/** Konuyu metniyle verir. İnternetsiz kopya dizinden eskiyse yeni konunun metni bulunmaz; o zaman yüklenemedi sayılır. */
async function konuAl(k) { await hazirla([k.ders.id]); if (!k.amac) throw new YuklenemediHatasi(k.anahtar); }
const soruDersleri = kimlikler => kimlikler.map(i => D.soru.get(i)?.ders).filter(Boolean);
/** Hedef sınavın ekranda görünen adları; görevde yükselme varsayılandır. */
const bolumAdi = ilan => ({ ortak: 'Ortak konular', ozel: 'Göreve özel konular', ...ilan.adlar });
const sorulabilir = () => { const g = new Set(d.gizli); return D.sorular.filter(s => !g.has(s.id)); };
const konuSorulari = k => sorulabilir().filter(s => A.konuAnahtari(s) === k);
const konuKartlari = anahtar => D.kartlar.filter(c => c.konu === anahtar);
const konuAskisi = k => {
  const belge = k.belge ?? k.ders.belge;
  const maddeler = new Set([...k.maddeler, ...(k.anlatim ?? []).flatMap(x => x.m), ...k.kartlar.map(x => x.m), ...k.kritik.map(x => x.m), ...k.analiz.map(x => x.m)]);
  return [...(D.askida.belgeler ?? []).filter(x => x.belge === belge), ...D.askida.maddeler.filter(x => x.belge === belge && maddeler.has(x.madde))];
};
const askiNotu = ask => {
  const belge = ask.find(x => x.not), maddeler = ask.map(x => x.madde).filter(Boolean);
  return kutu('p', 'warning', belge ? 'Doğrulama gerekli: ' + belge.not : `Doğrulama gerekli: Bu konudaki madde ${maddeler.join(', ')} değişti. Etkilenen anlatım yeniden incelenene kadar resmî metni kullan.`,
    belge?.kaynak ? ' ' : null, belge?.kaynak ? disBag('Yürürlükteki düzenleme', belge.kaynak) : null);
};
const konuAdi = k => { const x = D.konu.get(k); return x ? x.ders.kisa + ' · ' + x.ad : k; };
const dersAdi = i => D.dersler.find(x => x.id === i)?.ad ?? i;
const vadeliKart = () => { const g = bugun(); return D.kartlar.filter(k => d.kart[k.id]?.g <= g); };
const vadeliSoru = () => { const g = bugun(); return sorulabilir().filter(s => d.soru[s.id]?.g <= g); };
const ilanSec = () => { const [i, k] = d.kadro.split('/'), ilan = D.kadrolar.ilanlar.find(x => x.id === i); return ilan ? { ilan, kadro: ilan.kadrolar.find(x => x.id === k) } : { ilan: D.kadrolar.ilanlar[0], kadro: null }; };
/** Seçilen kadronun hazır dersleri ve payları: ortak konular ilandaki ortak oranı, göreve özel dersler kalanı (varsa ağırlığına göre) bölüşür. */
function sinavDersleri() {
  const { ilan, kadro } = ilanSec(), ders = l => [...new Set((l ?? []).map(k => k.ders).filter(Boolean))], ortak = ders(ilan.ortakKonular), ozel = kadro ? ders(kadro.konular).filter(x => !ortak.includes(x)) : D.dersler.map(x => x.id).filter(x => !ortak.includes(x));
  const agir = x => ilan.agirlik?.[x] ?? 1, toplam = ozel.reduce((a, x) => a + agir(x), 0);
  // ortakEsit: ortak bölümün hazır olmayan konularının payı hazır olana yüklenmez.
  return Object.fromEntries([...ortak.map(x => [x, ilan.ortak / (ilan.ortakEsit ? ilan.ortakKonular.length : ortak.length)]), ...ozel.map(x => [x, ilan.ozel * agir(x) / toplam])]);
}
/** Dersler ilandaki yerine göre ayrılır; kadro seçiliyse onun göreve özel dersleri öne gelir. */
function dersGruplari() {
  const { ilan, kadro } = ilanSec(), ait = l => new Set((l ?? []).map(k => k.ders).filter(Boolean)), ortak = ait(ilan.ortakKonular), ozel = kadro && ait(kadro.konular), al = f => D.dersler.filter(f), a = bolumAdi(ilan);
  return [[a.ozel, al(x => !ortak.has(x.id) && (!ozel || ozel.has(x.id)))], [a.ortak, al(x => ortak.has(x.id))], [ilan.tur ? 'Bu sınavın dışındaki dersler' : 'Başka kadroların konuları', al(x => ozel && !ortak.has(x.id) && !ozel.has(x.id))]].filter(g => g[1].length);
}
/** Kadro seçiliyse plan yalnız o kadronun sorumlu olduğu dersleri sıralar. */
const planKonulari = () => { const pay = sinavDersleri(); return D.konular.filter(k => pay[k.ders.id]); };
const plan = () => A.planKur(d, planKonulari(), { bugun: bugun(), vadeliKart: vadeliKart().length, vadeliSoru: vadeliSoru().length });
const yuzde = x => '%' + Math.round(x * 100);

/** Her ekran aynı düzende: geri bağlantısı, başlık, bir satır açıklama, içerik. */
function sayfa(baslik, aciklama, ...icerik) {
  const h = el('h1', baslik); h.tabIndex = -1;
  ekran.replaceChildren(bag('‹ Akademi', '#/', 'ak-geri'), kutu('header', 'hero', h, aciklama ? el('p', aciklama, 'muted') : null), ...icerik.filter(Boolean)); return h;
}
const bos = (metin, ...x) => kutu('section', 'panel ak-bos', el('p', metin), ...x);
const secim = (ad, secenekler, deger, is) => { const s = el('select'); for (const [v, m] of secenekler) s.append(new Option(m, v, false, v === deger)); s.onchange = () => is(s.value); return kutu('label', 'ak-secim', el('span', ad), s); };
const konuSecenekleri = () => [['', 'Bütün konular'], ...D.konular.map(k => [k.anahtar, konuAdi(k.anahtar)])];

// ---- Ana ekran
const BOLUM = [['ders', 'Derslerim'], ['ozet', 'Konu Özetleri'], ['gorsel', 'Görsel Öğren'], ['soru', 'Soru Bankası'], ['cikmis', 'Çıkmış Sorular'], ['deneme', 'Deneme Sınavı'], ['yanlis', 'Yanlışlarım'], ['kart', 'Hafıza Kartları'], ['plan', 'Çalışma Planım'], ['analiz', 'Başarı Analizim'], ['sozlu', 'Sözlü Sınav']];
function isSatiri(i) {
  const k = i.konu && D.konu.get(i.konu);
  const [ad, href] = i.tur === 'ders' ? ['Ders: ' + konuAdi(i.konu), `#/ders/${k.ders.id}/${k.id}`] : i.tur === 'eksik' ? ['Eksik tamamla: ' + konuAdi(i.konu), '#/eksik/' + i.konu] : i.tur === 'kart' ? [i.ad, '#/kart/tekrar'] : [i.ad, '#/soru/karma'];
  return kutu('li', '', bag(ad, href), el('small', 'yaklaşık ' + i.dk + ' dk'));
}
function anaEkran() {
  const p = plan(), { ilan, kadro } = ilanSec(), tamam = D.konular.filter(k => A.konuTamam(d, k.anahtar)).length, okunan = D.konular.filter(k => d.ders[k.anahtar]).length;
  const yan = A.yanlislar(sorulabilir(), d).length, bilgi = {
    ders: okunan + ' / ' + D.konular.length + ' konu okundu', ozet: 'Sınava hazırlık için kısa tekrar', gorsel: 'Şema, akış ve karar ağaçları', soru: sorulabilir().length + ' çözümlü soru', cikmis: 'Resmî duyurular ve erişim bağlantıları',
    deneme: d.acik ? 'Yarım kalan denemen var' : d.denemeler.length ? 'Son puan: ' + d.denemeler.at(-1).puan : 'Süreli, beş şıklı', yanlis: yan ? yan + ' soru tekrar bekliyor' : 'Bekleyen yanlış yok', kart: vadeliKart().length ? vadeliKart().length + ' kartın günü geldi' : D.kartlar.length + ' kart', plan: p.kalan > 0 ? 'Sınava ' + p.kalan + ' gün' : 'Sınav tarihini gir', analiz: tamam + ' konu tamam', sozlu: D.sozlu.length + ' soru, cevap iskeletiyle' };
  const h = el('h1', d.kadro ? ilan.kisa : 'Sınava Hazırlık'); h.tabIndex = -1;
  ekran.replaceChildren(kutu('header', 'hero', h, el('p', 'Temel anlatımla başla, özet ve sorularla tekrar et. Bir hükmün kapsamını ve istisnalarını görmek için resmî dayanağını aç.', 'muted')),
    kutu('section', 'panel ak-bugun', kutu('div', '', el('h2', p.kalan > 0 ? `Sınava ${p.kalan} gün` : 'Bugün'), kutu('p', 'muted', kadro ? (ilan.tur ? '' : kadro.ad + ' · ') + ilan.ad + '. ' : 'Hangi sınava hazırlandığını seç; plan ve konu listesi ona göre çıkar. ', bag(kadro ? 'Değiştir' : 'Sınavını seç', '#/kadro'))),
      kutu('ol', 'ak-isler', ...p.bugun.map(isSatiri)), kutu('p', 'ak-seri', el('strong', A.seri(d, bugun()) + ' gün'), ' üst üste · bu hafta ', el('strong', A.haftalik(d, bugun()) + ' / ' + A.HAFTA_HEDEF), ' gün')),
    kutu('nav', 'ak-bolumler', ...BOLUM.map(([k, ad]) => { const a = bag('', '#/' + k, 'panel ak-bolum'); a.dataset.bolum = k; a.append(el('strong', ad), el('small', bilgi[k])); return a; })),
    haritaCiz(), kutu('p', 'muted', `Şu an ${D.dersler.length} ders hazır. Sınavın bütün konuları daha tamamlanmadı; çalışma planını yalnız buraya göre kurma. `, bag('Hazır konuları gör', '#/kadro')));
  ekran.querySelector('.ak-bolumler').setAttribute('aria-label', 'Akademi bölümleri'); return h;
}
/** Öğrenme haritası: dersler sıra, konular durak. */
function haritaCiz() {
  const ilk = planKonulari().find(k => !A.konuTamam(d, k.anahtar))?.ders.id;
  return kutu('section', 'ak-harita', el('h2', 'Öğrenme haritası'), ...dersGruplari().flatMap(([ad, l]) => [el('h3', ad), ...l.map(r => {
    const n = r.konular.filter(k => A.konuTamam(d, r.id + '-' + k.id)).length, e = kutu('details', 'ak-yol', kutu('summary', '', el('strong', r.ad), el('small', `${n} / ${r.konular.length} konu tamam`)), kutu('ol', '', ...r.konular.map(k => {
      const a = r.id + '-' + k.id, durum = A.konuTamam(d, a) ? 'tamam' : d.ders[a] || d.konu[a] ? 'suruyor' : 'yeni', b = bag('', `#/ders/${r.id}/${k.id}`, durum);
      b.append(el('span', durum === 'tamam' ? '✓' : durum === 'suruyor' ? '•' : ''), el('strong', k.ad), el('small', { tamam: 'Tamamlandı', suruyor: 'Sürüyor', yeni: k.dk + ' dk' }[durum])); return kutu('li', '', b);
    })));
    e.open = r.id === ilk; return e;
  })]));
}

// ---- Dersler
const SEVIYE = [['anlatim', 'Öğretmen anlatımı'], ['temel', 'Temel anlatım'], ['sinav', 'Sınav odaklı'], ['analiz', 'Ayrıntılı mevzuat'], ['uzman', 'Uzman karşılaştırma']];
let seviye = 'anlatim';
const dersler = acik => sayfa('Derslerim', 'Dersi aç, konuyu seç. Önce anlatımı oku, sonra özetle tekrar et.', ...dersGruplari().flatMap(([ad, l]) => [el('h2', ad, 'ak-grup'), ...l.map(r => {
  const e = kutu('details', 'panel ak-ders', kutu('summary', '', el('strong', r.ad), el('small', r.konular.length + ' konu · ' + D.sorular.filter(s => s.ders === r.id).length + ' soru')), el('p', r.aciklama, 'muted'), kutu('ol', 'ak-konular', ...r.konular.map(k => {
    const a = r.id + '-' + k.id, b = bag('', `#/ders/${r.id}/${k.id}`), n = konuSorulari(a).length; b.append(el('strong', k.ad), el('small', `${k.dk} dk · ${n} soru · ${konuKartlari(a).length} kart` + (d.konu[a] ? ` · başarı ${yuzde(A.basari(d.konu[a]))}` : '') + (d.ders[a] ? ' · okundu' : '')));
    return kutu('li', '', b);
  })));
  e.open = r.id === acik; return e;
})]));
const parca = x => kutu('section', 'ak-parca', el('h3', x.b), ...x.p.map(y => el('p', y)), x.ornek ? kutu('div', 'ak-ornekle', el('strong', 'Örnek'), el('p', x.ornek)) : null, x.dikkat ? kutu('div', 'ak-dikkat', el('strong', 'Dikkat'), el('p', x.dikkat)) : null, el('small', 'Dayanak: m.' + x.m.join(', ')));
function duzey(k, s) {
  if (s === 'anlatim') return k.anlatim.map(parca);
  if (s === 'temel') return k.temel.map(x => el('p', x));
  if (s === 'sinav') return [liste(k.sinav)];
  if (s === 'analiz') return k.analiz.map(x => kutu('div', 'ak-analiz', el('h4', 'Madde ' + x.m), el('p', x.p), maddeKutusu((k.belge ?? k.ders.belge), x.m)));
  return k.uzman.map(tablo);
}
let sesDizini = null;
/** Dersin ses kaydı ya da null. Dizin gelmezse ders yine açılır. */
async function sesKaydi(anahtar) {
  sesDizini ??= getir('akademi/ses/dizin.json', { cache: 'no-cache' }).catch(() => { sesDizini = null; return {}; });
  const x = (await sesDizini)[anahtar]; return x ? { adres: new URL(`../data/akademi/ses/${anahtar}.mp3?v=${x.iz}`, import.meta.url).href, parcalar: x.parcalar } : null;
}
async function dersAc(r, i) {
  const k = D.konu.get(r + '-' + i); if (!k) return dersler();
  await konuAl(k);
  const s = konuSorulari(k.anahtar), ask = konuAskisi(k), ornek = [...s].sort((a, b) => a.zorluk - b.zorluk).slice(0, 2);
  const bol = (n, ad, ...x) => { const e = kutu('section', 'panel ak-ders-bolum', el('h2', n + '. ' + ad), ...x); e.id = 'b' + n; return e; };
  const icerik = el('div'), sekme = kutu('div', 'ak-duzeyler'); sekme.setAttribute('role', 'group'); sekme.setAttribute('aria-label', 'Anlatım düzeyi');
  const sec = y => { [...sekme.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === y))); icerik.replaceChildren(...duzey(k, y)); };
  for (const [y, ad] of SEVIYE.filter(([y]) => k[y])) { const b = dugme(ad, () => { seviye = y; sec(y); }); b.dataset.s = y; sekme.append(b); }
  const okundu = dugme(d.ders[k.anahtar] ? '✓ Okundu' : 'Bu konuyu okudum', () => { if (d.ders[k.anahtar]) return; d.ders[k.anahtar] = bugun(); d.gun[bugun()] = (d.gun[bugun()] ?? 0) + 1; kaydet(); okundu.textContent = '✓ Okundu'; okundu.classList.add('ak-kutla'); }, 'primary');
  const sira = D.konular.indexOf(k), sonraki = D.konular[sira + 1];
  // Şema, örnek soru, test ve kaynak bölümleri okunmaz; anlatımın yalnız seçili düzeyi okunur.
  // Hazır kaydı olan ders doğal sesle, ötekiler cihazın sesiyle okunur.
  const kayit = await sesKaydi(k.anahtar);
  const sesli = kutu('p', 'ak-sesli', dinleDugmesi('Dersi dinle', () => dinle([...ekran.querySelectorAll('.ak-ders-bolum:not(#b6,#b9,#b10,#b11)')].flatMap(paragraflar), 0, kayit)),
    kayit ? kutu('small', 'muted', ' Ses yapay zekâyla üretildi; yalnız eğitim içindir. ', bag('Kaynak ve lisans', '../data/akademi/ses/KAYNAK.txt')) : null);
  // Ekran notu kaydın metninin parçası değildir; başlık hazır kayıttakiyle aynı kalır.
  const hafizaNotu = el('p', 'Bu ipuçları hatırlamayı kolaylaştırır. Bağlayıcı kuralı resmî metinden kontrol et.', 'muted');
  hafizaNotu.setAttribute('data-sessiz', '');
  const h = sayfa(k.ad, (k.belge ? A.BELGELER[k.belge].ad : k.ders.ad) + ' · yaklaşık ' + k.dk + ' dk', ask.length ? askiNotu(ask) : sesli,
    ...(ask.length ? [] : [bol(1, 'Konunun amacı', el('p', k.amac)), kutu('section', 'panel ak-ders-bolum', el('h2', '2–3. Anlatım'), sekme, icerik),
    bol(4, 'Kritik hükümler', ...k.kritik.map(x => kutu('div', 'ak-kritik', kutu('blockquote', '', el('p', '“' + x.alinti + '”'), el('footer', A.dayanakAdi({ belge: k.belge ?? k.ders.belge, madde: x.m, fikra: x.f }))), el('p', x.anlam))))]),
    bol(5, 'Ezberlenecekler', kutu('dl', 'ak-ezber', ...konuKartlari(k.anahtar).filter(c => c.deste !== 'kavram').map(c => kutu('div', '', el('dt', c.on), el('dd', c.arka))))),
    ...(ask.length ? [] : [bol(6, 'Görsel şema', gorselCiz(k.gorsel)), bol(7, 'Hafıza tekniği', hafizaNotu, liste(k.hafiza.map(x => kutu('span', '', el('strong', x.tip[0].toLocaleUpperCase('tr') + x.tip.slice(1) + ': '), x.metin)))),
    bol(8, 'Sınav tuzakları', liste(k.tuzak))]), bol(9, 'Çözümlü örnek sorular', ...ornek.map((q, n) => kutu('details', 'ak-ornek', el('summary', 'Örnek ' + (n + 1) + ': ' + q.kok), ...soruBasi(q).slice(0, 1), q.onculler ? soruBasi(q)[2] : null, siklar(q, { sonuc: true }), cozum(q)))),
    bol(10, 'Kısa tekrar testi', s.length ? el('p', `${Math.min(5, s.length)} soru. Önce cevapla, sonra çözümü incele.`) : el('p', 'Bu konuda şu an çözülebilecek soru yok.'), s.length ? bag('Testi başlat', `#/soru/konu/${k.anahtar}`, 'action') : null),
    bol(11, ask.some(x => x.not) ? 'Arşivdeki tarihsel metin' : 'Resmî kaynak', el('p', `${k.belge ? A.BELGELER[k.belge].ad : k.ders.ad}. Bu konunun maddeleri: ${k.maddeler.join(', ')}.`), kaynakBaglari((k.belge ?? k.ders.belge), k.maddeler[0]), ...[...new Set([...k.maddeler, ...ask.map(x => x.madde).filter(Boolean)])].map(m => maddeKutusu((k.belge ?? k.ders.belge), m))),
    kutu('div', 'ak-dugmeler ak-son', ask.length ? null : okundu, sonraki ? bag('Sonraki konu: ' + sonraki.ad, `#/ders/${sonraki.ders.id}/${sonraki.id}`, 'action') : null));
  if (!ask.length) sec(k[seviye] ? seviye : 'temel'); return h;
}
function ozet(r, i) {
  const k = D.konu.get(r.id + '-' + i), ic = el('div'), e = kutu('details', 'ak-ozet', el('summary', k.ad), ic); let acildi = false;
  e.addEventListener('toggle', async () => {
    if (!e.open || acildi) return; acildi = true; ic.replaceChildren(el('p', 'Yükleniyor…', 'muted'));
    try {
      await dersAl(r.id); if (!k.amac) throw new YuklenemediHatasi(k.anahtar);
      const ask = konuAskisi(k);
      if (ask.length) { ic.replaceChildren(askiNotu(ask), kaynakBaglari(k.belge ?? r.belge, ask[0].madde ?? k.maddeler[0]), bag('Konunun tamamı', `#/ders/${r.id}/${k.id}`)); return; }
      ic.replaceChildren(dinleDugmesi('Özeti dinle', () => dinle(paragraflar(ic))), liste(k.sinav), el('h3', 'Sayılar ve makamlar'), kutu('dl', 'ak-ezber', ...konuKartlari(k.anahtar).filter(c => c.deste !== 'kavram').map(c => kutu('div', '', el('dt', c.on), el('dd', c.arka)))), el('h3', 'Tuzaklar'), liste(k.tuzak), bag('Konunun tamamı', `#/ders/${r.id}/${k.id}`));
    } catch (h) { acildi = false; ic.replaceChildren(el('p', 'Özet şu an açılamadı. Bağlantını kontrol et, kapatıp yeniden aç.', 'warning')); if (!(h instanceof YuklenemediHatasi)) throw h; }
  });
  return e;
}
const ozetler = () => sayfa('Konu Özetleri', 'Sınavdan önce hızlı tekrar: özet, sayılar ve tuzaklar.', ...D.dersler.map(r => kutu('section', 'panel', el('h2', r.kisa), ...r.konular.map(k => ozet(r, k.id)))));
async function gorseller(a) {
  const ac = D.konu.get(a) ?? D.konular[0]; await konuAl(ac);
  const sec = secim('Şema', D.konular.map(k => [k.anahtar, k.ders.kisa + ' · ' + k.gorsel.ad]), ac.anahtar, v => { location.hash = '#/gorsel/' + v; });
  const ask = konuAskisi(ac);
  return sayfa('Görsel Öğren', 'Şemayı seç. Akışları adım adım izle, karşılaştırmaları incele.', sec, ask.length
    ? kutu('section', 'panel', askiNotu(ask), kaynakBaglari(ac.belge ?? ac.ders.belge, ask[0].madde ?? ac.maddeler[0]))
    : kutu('section', 'panel', gorselCiz(ac.gorsel)), ask.length ? null : kutu('section', 'panel', el('h2', 'Karıştırılan kavramlar'), ...ac.uzman.map(tablo)),
    kutu('p', '', bag('Bu konunun dersi: ' + konuAdi(ac.anahtar), `#/ders/${ac.ders.id}/${ac.id}`)));
}

// ---- Soru çözme
function bildir(s) {
  return kap => {
    if (kap.querySelector('.ak-bildir')) return;
    const not = Object.assign(el('textarea'), { rows: 3, maxLength: 600, placeholder: 'Yanlış olduğunu düşündüğün yer (isteğe bağlı)' }), durum = Object.assign(el('p'), { role: 'status' });
    const metin = () => `SAWMUA Akademi soru bildirimi\nSoru: ${s.id}\n${s.kok}\nDayanak: ${A.dayanakAdi(s.dayanak)}\nNot: ${not.value.trim() || '-'}`;
    const kayit = () => { if (!d.gizli.includes(s.id)) d.gizli.push(s.id); d.bildirim = [...d.bildirim.filter(x => x.id !== s.id), { id: s.id, t: bugun(), not: not.value.trim() }]; kaydet(); };
    kap.append(kutu('section', 'ak-bildir', el('h3', 'Hata bildir'), el('p', 'Soru sana bir daha sorulmaz. Sayfa kendiliğinden bir şey göndermez; bildirimi kopyalayıp site sahibine iletebilirsin.', 'muted'), kutu('label', '', 'Notun', not),
      kutu('div', 'ak-dugmeler', dugme('Soruyu kaldır ve bildirimi kopyala', async () => { kayit(); try { await navigator.clipboard.writeText(metin()); durum.textContent = 'Soru kaldırıldı, bildirim kopyalandı.'; } catch { durum.textContent = 'Soru kaldırıldı. Bildirim kopyalanamadı. Soru numarası: ' + s.id; } })), durum));
    not.focus();
  };
}
/** Sırayla soru sorar. Cevap verilince çözüm açılır. `bitti(sonuc)` son ekranı kurar. */
async function oturum(baslik, sorular, { bitti = null, geri = '#/soru' } = {}) {
  await hazirla(sorular.map(s => s.ders)); sorular = sorular.filter(s => s.kok);
  if (!sorular.length) return sayfa(baslik, '', bos('Burada sorulacak soru yok.', bag('Soru Bankası', '#/soru', 'action')));
  const kap = el('section', '', 'panel ak-soru'), h = sayfa(baslik, sorular.length + ' soru', kap); let i = 0, dogru = 0;
  const son = () => {
    if (bitti) return bitti({ dogru, toplam: sorular.length }, kap);
    kap.replaceChildren(el('h2', `${sorular.length} soruda ${dogru} doğru`), el('p', dogru === sorular.length ? 'Hepsi doğru. Bu sorular aralığı uzatılarak yeniden sorulacak.' : 'Yanlışların deftere yazıldı; bugün ve sonraki günlerde yeniden karşına çıkacak.'),
      kutu('div', 'ak-dugmeler', bag('Yanlışlarım', '#/yanlis', 'action'), bag('Geri dön', geri, 'action')));
  };
  const goster = (s, ek = false) => {
    const bas = Date.now(), alan = el('div'), sirali = kutu('div', '', ...soruBasi(s, ek ? 'Benzer soru' : `${i + 1}/${sorular.length}`));
    const ciz = secili => {
      if (secili === null) return alan.replaceChildren(sirali, siklar(s, { sec: ciz }));
      const saniye = Math.round((Date.now() - bas) / 1000), ok = A.cevapla(d, s, secili, { bugun: bugun(), saniye }), b = A.benzer(s, sorulabilir(), d); kaydet(); if (!ek) dogru += ok;
      const ileri = dugme(ek || i < sorular.length - 1 ? 'Sıradaki soru' : 'Bitir', () => { if (ek && i >= sorular.length - 1) return son(); i++; if (i < sorular.length) goster(sorular[i]); else son(); odakla(); }, 'primary');
      const c = cozum(s, { secili, kayit: d.soru[s.id], benzerAc: b && !ek ? () => { goster(b, true); odakla(); } : null, bildir: bildir(s) }); if (ok) c.classList.add('ak-kutla');
      alan.replaceChildren(sirali, siklar(s, { secili, sonuc: true }), c, kutu('div', 'ak-dugmeler ak-son', ileri)); c.tabIndex = -1; c.focus({ preventScroll: true }); c.scrollIntoView({ block: 'nearest' });
    };
    kap.replaceChildren(alan); ciz(null);
  };
  const odakla = () => { kap.tabIndex = -1; kap.focus({ preventScroll: true }); kap.scrollIntoView({ block: 'start' }); };
  goster(sorular[0]); return h;
}
const suz = { konu: '', zorluk: '', tur: '', etiket: '', adet: '10' };
function soruBankasi(mod, a) {
  if (mod === 'karma') return oturum('Karma tekrar', A.calismaSec(sorulabilir(), d, { adet: 10, bugun: bugun(), tohum: tohum() }));
  if (mod === 'konu' && D.konu.has(a)) return oturum('Kısa tekrar testi', A.calismaSec(konuSorulari(a), d, { adet: 5, bugun: bugun(), tohum: tohum() }), { geri: `#/ders/${D.konu.get(a).ders.id}/${D.konu.get(a).id}` });
  const uygun = () => sorulabilir().filter(s => (!suz.konu || A.konuAnahtari(s) === suz.konu) && (!suz.zorluk || s.zorluk === +suz.zorluk) && (!suz.tur || s.tur === suz.tur) && (!suz.etiket || s.etiket === suz.etiket));
  if (mod === 'coz') return oturum('Soru Bankası', A.calismaSec(uygun(), d, { adet: +suz.adet, bugun: bugun(), tohum: tohum() }));
  const say = Object.assign(el('p', '', 'ak-say'), { role: 'status' }), yaz = () => { const n = uygun().length; say.textContent = n ? n + ' soru uyuyor.' : 'Bu süzgece uyan soru yok.'; basla.classList.toggle('ak-kapali', !n); basla.setAttribute('aria-disabled', String(!n)); };
  const f = (ad, k, s) => secim(ad, s, suz[k], v => { suz[k] = v; yaz(); }), basla = bag('Soruları çöz', '#/soru/coz', 'action'); basla.onclick = e => { if (!uygun().length) e.preventDefault(); };
  const h = sayfa('Soru Bankası', 'Her sorunun çözümünde beş şıkkın tamamı açıklanır.', kutu('section', 'panel', kutu('div', 'ak-suzgec', f('Konu', 'konu', konuSecenekleri()), f('Zorluk', 'zorluk', [['', 'Hepsi'], ...Object.entries(A.ZORLUK)]), f('Soru türü', 'tur', [['', 'Hepsi'], ...Object.entries(A.TURLER)]), f('Kaynak', 'etiket', [['', 'Hepsi'], ...Object.entries(A.ETIKET)]), f('Kaç soru', 'adet', [['5', '5'], ['10', '10'], ['20', '20'], ['40', '40']])), say, kutu('div', 'ak-dugmeler', basla, bag('Karma tekrar (10 soru)', '#/soru/karma', 'action'))),
    kutu('section', 'panel', el('h2', 'Sorunun kaynağı her zaman yazar'), ...Object.keys(A.ETIKET).map(e => kutu('p', '', etiketCipi({ etiket: e }), ' ', { resmi: 'Sınavda sorulmuş, kitapçığı resmî olarak yayımlanmış soru. Yıl, kadro, soru numarası ve bağlantısıyla durur.', tarz: 'Çıkmış soruların biçimine bakılarak yazılmış yeni soru.', ai: 'Kanun ya da Yönetmelik metninden yazılmış yeni soru. Sınavda sorulmamıştır.' }[e], ` (${D.sorular.filter(s => s.etiket === e).length} soru)`))));
  yaz(); return h;
}

// ---- Çıkmış sorular
const ERISIM = { acik: 'Herkese açık', giris: 'Giriş gerektirir', belirsiz: 'Erişimi doğrulanmadı' };
async function cikmisEkrani() {
  const { ilan } = ilanSec(), kendi = x => ilan.tur ? x.ilan === ilan.id : x.sinav !== 'baska', asil = D.cikmis.kayitlar.filter(kendi), baska = D.cikmis.kayitlar.filter(x => !kendi(x)), yillar = [...new Set(asil.map(x => x.yil))].sort((a, b) => b - a), resmi = D.sorular.filter(s => s.etiket === 'resmi');
  await hazirla(resmi.map(s => s.ders));
  const arsiv = kayitlar => kutu('ul', 'ak-arsiv', ...kayitlar.map(x => kutu('li', '', disBag(x.ad, x.kaynak), el('small', [x.kurum, x.kadro, ERISIM[x.erisim], 'son kontrol ' + tarihTr(x.kontrol)].filter(Boolean).join(' · ')), x.not ? el('p', x.not) : null)));
  return sayfa('Çıkmış Sorular', D.cikmis.aciklama, el('p', D.cikmis.telif, 'ak-not'),
    resmi.length ? kutu('section', 'panel', el('h2', 'Çözümlü resmî sorular'), ...resmi.map(s => kutu('details', 'ak-ornek', el('summary', `${s.sinav.yil} · ${s.sinav.kadro} · ${s.sinav.no}. soru`), ...soruBasi(s), siklar(s, { sonuc: true }), cozum(s)))) : null,
    ...yillar.map(y => kutu('section', 'panel', el('h2', String(y)), arsiv(asil.filter(x => x.yil === y)))),
    baska.length ? kutu('section', 'panel', el('h2', 'Başka sınavlardan açık resmî sorular'), el('p', ilan.tur ? 'Bunlar seçtiğin sınavın soruları değildir; konusu yakın sınavlardır.' : 'Bunlar görevde yükselme sınavı değildir. Bakanlıkların sitelerinde giriş istemeden açılan, konusu yakın sınavlardır.'), arsiv(baska)) : null);
}

// ---- Deneme sınavı
const bicim = ms => { const s = Math.ceil(ms / 1000), iki = x => String(x).padStart(2, '0'); return (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + iki(Math.floor(s % 3600 / 60)) + ':' + iki(s % 60); };
const soruGoruntusu = ({ id, ders, konu, alt, zorluk, tur, etiket, kok, onculler, secenekler, dogru, dayanak }) =>
  ({ id, ders, konu, alt, zorluk, tur, etiket, kok, onculler, secenekler, dogru, dayanak: { belge: dayanak?.belge, madde: dayanak?.madde } });
const soruImzasi = s => s && JSON.stringify([s.kok, s.onculler, s.secenekler, s.dogru]);
const secimYazisi = (s, i) => Number.isInteger(i) && i >= 0 && i < 5
  ? 'İşaretlediğin: ' + 'ABCDE'[i] + (s?.secenekler?.[i] ? ' · ' + s.secenekler[i] : '') : 'Cevap işaretlenmedi.';
const gecerliSinavSorusu = s => s?.kok && Array.isArray(s.secenekler) && s.secenekler.length === 5
  && s.secenekler.every(x => typeof x === 'string') && Number.isInteger(s.dogru) && s.dogru >= 0 && s.dogru < 5
  && !d.gizli.includes(s.id) && A.yayinda([s], D.askida).length;
function aktifSinavSorusu(a, i) {
  // Yeni denemeler güncel bankadan başlar, eski deneme bilinen önceki soru sürümünü açar.
  const s = a.goruntuler ? (Object.hasOwn(a.goruntuler, i) ? a.goruntuler[i] : null)
    : (a.hazirlaniyor ? null : D.gecmis.get(i)) ?? D.soru.get(i);
  return s?.id === i && gecerliSinavSorusu(s) ? s : null;
}
function denemeBitir(sureDoldu = false) {
  const a = d.acik, g = bugun(), { ilan, kadro } = ilanSec();
  const r = A.denemeRapor(a, i => aktifSinavSorusu(a, i), { kural: ilan.puan ?? {}, onceki: d.denemeler.at(-1) ?? null });
  for (const x of r.satir) {
    const s = aktifSinavSorusu(a, x.id), guncel = D.soru.get(x.id);
    x.goruntu = soruGoruntusu(s);
    if (x.sonuc !== 'b' && gecerliSinavSorusu(guncel) && soruImzasi(s) === soruImzasi(guncel))
      A.cevapla(d, guncel, x.secilen, { bugun: g, saniye: Math.round(x.ms / 1000) });
  }
  d.denemeler = [...d.denemeler.slice(-49).map((x, i, l) => i < l.length - 9 ? { ...x, satir: undefined } : x), { ...r, t: g, dakika: a.dakika, kadro: kadro?.ad ?? '', sureDoldu }];
  d.acik = null; kaydet(); const hedef = '#/deneme/' + (d.denemeler.length - 1); if (location.hash === hedef) yonlen(); else location.replace(hedef);
}
async function denemeEkrani(x) {
  if (d.acik) {
    const a = d.acik; await hazirla(soruDersleri(a.sorular));
    const kalan = a.sorular.filter(i => aktifSinavSorusu(a, i)), fark = a.sorular.length - kalan.length;
    if (fark || !kalan.length) {
      return sayfa('Deneme değişti', '', bos(fark
        ? `${fark} soru artık kullanılamıyor. Askıya alınan veya kaldırılan sorular gösterilmez ve puanlanmaz.`
        : 'Bu denemede kullanılabilir soru kalmadı.',
      kalan.length ? dugme('Kalan soruları değerlendir', () => { a.sorular = kalan; denemeBitir(!A.kalanSure(a, Date.now())); }, 'primary')
        : dugme('Bu denemeyi puansız kapat', () => { d.acik = null; kaydet(); yonlen(); }, 'primary'),
      bag('Akademi ana sayfasına dön', '#/')));
    }
    if (!a.goruntuler) {
      a.goruntuler = Object.fromEntries(kalan.map(i => [i, soruGoruntusu(aktifSinavSorusu(a, i))]));
      kaydet();
    }
    if (a.hazirlaniyor) { delete a.hazirlaniyor; a.basla = Date.now(); a.bitis = a.basla + a.dakika * 60000; kaydet(); } // Süre, sorular inince başlar.
    return A.kalanSure(a, Date.now()) ? denemeCoz() : denemeBitir(true);
  }
  const r = x !== undefined && d.denemeler[+x]; if (r) { await hazirla(soruDersleri((r.satir ?? []).map(s => s.id))); return raporEkrani(r); }
  const { ilan, kadro } = ilanSec();
  // 2025 görevde yükselme ilanı: müşavirlik ve serbest çalışma denemeleri bu kurala tabi değil.
  const bolum = ilan.id === '2025' && kadro ? { ortakDersler: ilan.ortakKonular.map(k => k.ders).filter(Boolean), ortakYuzde: ilan.ortak } : null;
  const pay = sinavDersleri(), havuz = sorulabilir().filter(s => pay[s.ders]), n = bolum ? ilan.soru : havuz.length, dk = a => Math.round(a * ilan.sure / ilan.soru);
  const ac = adet => {
    const dagilim = bolum && A.denemeBolumleri(havuz, adet, bolum), toplam = dagilim ? dagilim.reduce((n, x) => n + x.adet, 0) : adet;
    const kismi = toplam < adet, dk_ = dk(toplam);
    if (!toplam) return null;
    const tus = dugme(`${toplam} soru, ${dk_} dakika${kismi ? ' · Kısmi' : ''}`, () => {
      d.acik = { ...A.denemeKur(havuz, { pay, bolum, adet, dakika: dk_, simdi: Date.now(), tohum: tohum() }), hazirlaniyor: true }; kaydet(); yonlen();
    }, adet === ilan.soru && !kismi ? 'primary' : '');
    if (!dagilim) return tus;
    const [o, z] = dagilim;
    return kutu('div', '', tus, el('p', `${o.adet} ortak · ${z.adet} göreve özel${kismi ? ` (hedef ${o.hedef} / ${z.hedef}; soru havuzu yetersiz)` : ''}`, 'muted'));
  };
  return sayfa('Deneme Sınavı', 'Süre işler, cevaplar sınav bitene kadar gösterilmez. Sayfa kapansa da kaldığın yerden sürer.',
    kutu('section', 'panel', el('h2', (kadro && !ilan.tur ? kadro.ad + ' · ' : '') + ilan.ad), el('p', ilan.ozet), kutu('div', 'ak-dugmeler', ...[...new Set([20, 40, ilan.soru].map(a => Math.min(a, n)))].map(ac)), el('p', `Bu deneme ${ilan.tur ? 'bu sınavın hazır olan derslerini' : kadro ? 'kadronun hazır olan derslerini' : 'hazır olan dersleri'} kapsar: ${D.dersler.filter(r => pay[r.id]).map(r => r.kisa).join(', ')}. Sınavın diğer konuları daha hazır olmadığı için gerçek sınavın tamamını temsil etmez.`, 'ak-not'), el('p', ilan.kesim ? `Soru bankası güncel mevzuatı esas alır. ${tarihTr(ilan.kesim)} sınav kesim tarihindeki hükümler farklı olabilir. Bu deneme geçmiş sınavın kitapçığı değildir.` : 'Bu deneme özgün çalışma sorularından oluşur. Resmî sınav kitapçığı değildir.', 'ak-not'), el('p', ilan.puanNotu, 'muted')),
    d.denemeler.length ? kutu('section', 'panel', el('h2', 'Önceki denemeler'), denemeListesi()) : null);
}
const denemeListesi = () => kutu('ol', 'ak-denemeler', ...d.denemeler.map((r, i) => { const b = bag('', '#/deneme/' + i); b.append(el('strong', String(r.puan)), kutu('span', '', tarihTr(r.t) + ' · ' + r.toplam + ' soru', el('small', `${r.d} doğru, ${r.y} yanlış, ${r.b} boş`)), cubuk(r.puan / 100, 'Puan')); return kutu('li', '', b); }).reverse());
function denemeCoz() {
  const a = d.acik; let giris = Date.now();
  const say = Object.assign(el('output', '', 'ak-sure'), {}), kap = el('section', '', 'panel ak-soru'), izgara = el('div', '', 'ak-izgara'), alt = el('div'); say.setAttribute('role', 'timer');
  const sureYaz = () => { const id = a.sorular[a.i], t = Math.min(Date.now(), a.bitis); a.sure[id] = (a.sure[id] ?? 0) + Math.max(0, t - giris); giris = Date.now(); };
  const git = n => { sureYaz(); a.i = Math.min(a.sorular.length - 1, Math.max(0, n)); kaydet(); ciz(); kap.scrollIntoView({ block: 'nearest' }); };
  const izgaraCiz = () => izgara.replaceChildren(...a.sorular.map((id, n) => { const c = a.cevap[id] !== undefined, f = a.isaret.includes(id), b = dugme(String(n + 1), () => git(n), [c && 'dolu', f && 'isaret', n === a.i && 'simdi'].filter(Boolean).join(' ')); b.setAttribute('aria-label', `${n + 1}. soru, ${c ? 'cevaplandı' : 'boş'}${f ? ', işaretli' : ''}`); if (n === a.i) b.setAttribute('aria-current', 'true'); return b; }));
  const ciz = () => {
    const id = a.sorular[a.i], s = aktifSinavSorusu(a, id), f = a.isaret.includes(id), sec = i => { sureYaz(); a.cevap[id] = i; kaydet(); ciz(); kap.querySelectorAll('.ak-sik')[i]?.focus({ preventScroll: true }); };
    const isaret = dugme(f ? '⚑ İşareti kaldır' : '⚐ İşaretle', () => { a.isaret = f ? a.isaret.filter(x => x !== id) : [...a.isaret, id]; kaydet(); ciz(); }), sil = dugme('Boş bırak', () => { delete a.cevap[id]; kaydet(); ciz(); }); sil.disabled = a.cevap[id] === undefined;
    const geri = dugme('‹ Önceki', () => git(a.i - 1)), ileri = dugme('Sonraki ›', () => git(a.i + 1)); geri.disabled = !a.i; ileri.disabled = a.i === a.sorular.length - 1;
    kap.replaceChildren(...soruBasi(s, `${a.i + 1}.`).slice(1), siklar(s, { secili: a.cevap[id] ?? null, sec }), kutu('div', 'ak-dugmeler', geri, ileri, isaret, sil)); izgaraCiz();
  };
  const bitir = dugme('Sınavı bitir', () => {
    const b = a.sorular.filter(id => a.cevap[id] === undefined).length;
    alt.replaceChildren(kutu('section', 'panel ak-onay', el('p', (b ? b + ' soru boş. ' : 'Bütün sorular cevaplı. ') + 'Bitirince cevaplar değiştirilemez.'), kutu('div', 'ak-dugmeler', dugme('Evet, bitir', () => { sureYaz(); denemeBitir(); }, 'primary'), dugme('Sınava dön', () => alt.replaceChildren())))); alt.querySelector('button').focus();
  });
  const oncekiSurum = a.sorular.some(i => soruImzasi(aktifSinavSorusu(a, i)) !== soruImzasi(D.soru.get(i)));
  const h = sayfa('Deneme Sınavı', `${a.sorular.length} soru, ${a.dakika} dakika`,
    oncekiSurum ? el('p', 'Bu denemede önceki sürüme ait sorular var. Puanlama bu denemenin özgün sorularına göre yapılır.', 'ak-not') : null,
    kutu('div', 'ak-sinav-ust', say, bitir), alt, kap, kutu('details', 'panel ak-numaralar', el('summary', 'Soru numaraları'), izgara, el('p', 'Dolu: cevaplandı. Bayraklı: sonra bakacaksın.', 'muted')));
  ekran.querySelector('.ak-numaralar').open = matchMedia('(min-width:700px)').matches;
  const tik = () => { const k = A.kalanSure(a, Date.now()); say.textContent = bicim(k); say.classList.toggle('az', k < 300000); if (!k) { clearInterval(z); sureYaz(); denemeBitir(true); } }, z = setInterval(tik, 1000);
  const birak = () => { sureYaz(); kaydet(); }; addEventListener('pagehide', birak);
  kapat = () => { clearInterval(z); removeEventListener('pagehide', birak); if (d.acik) birak(); }; ciz(); tik(); return h;
}
const oranSatiri = (ad, x, href) => { const n = x.d + x.y + x.b; return kutu('li', '', href ? bag(ad, href) : el('span', ad), cubuk(x.d / n, ad), el('small', `${x.d}/${n}`)); };
function raporEkrani(r) {
  const { ilan } = ilanSec(), sonuc = { d: 'Doğru', y: 'Yanlış', b: 'Boş' }, yayin = new Set(sorulabilir().map(s => s.id));
  const h = sayfa('Deneme sonucu', `${tarihTr(r.t)} · ${r.toplam} soru, ${r.dakika} dakika`, r.sureDoldu ? el('p', 'Süre dolduğu için sınav kendiliğinden bitti.', 'ak-not') : null,
    kutu('section', 'panel ak-rapor', kutu('div', 'ak-puan', el('strong', String(r.puan)), el('span', '100 üzerinden')), kutu('dl', '', ...[['Doğru', r.d], ['Yanlış', r.y], ['Boş', r.b], ['Soru başına', r.ort + ' sn'], ['Öncekine göre', r.fark === null ? 'ilk deneme' : (r.fark > 0 ? '+' : '') + r.fark]].map(([a, b]) => kutu('div', '', el('dt', a), el('dd', String(b))))), el('p', ilan.puanNotu, 'muted')),
    kutu('section', 'panel', el('h2', 'Derslere göre'), kutu('ul', 'ak-oranlar', ...Object.entries(r.ders).map(([k, x]) => oranSatiri(dersAdi(k), x))), el('h2', 'Konulara göre'), kutu('ul', 'ak-oranlar', ...Object.entries(r.konu).map(([k, x]) => oranSatiri(konuAdi(k), x, '#/ders/' + k.replace('-', '/'))))),
    kutu('section', 'panel', el('h2', 'Önerilen tekrar'), r.zayif.length ? liste(r.zayif.map(k => kutu('span', '', bag(konuAdi(k), '#/eksik/' + k), ' · eksik tamamlamaya başla'))) : el('p', 'Zayıf konu çıkmadı. Bir sonraki denemeyi daha uzun seç.'), r.guclu.length ? kutu('p', 'muted', 'Güçlü olduğun konular: ' + r.guclu.map(konuAdi).join('; ') + '.') : null),
    r.satir ? kutu('section', 'panel', el('h2', 'Sorular ve çözümleri'), ...r.satir.map((x, i) => raporSorusu(x, i, sonuc, yayin))) : null);
  return h;
}
function raporSorusu(x, i, sonuc, yayin) {
  const guncel = yayin.has(x.id) ? D.soru.get(x.id) : null;
  const s = x.goruntu ?? D.gecmis.get(x.id) ?? guncel;
  const beklenen = x.secilen == null ? 'b' : x.secilen === s?.dogru ? 'd' : 'y';
  if (!gecerliSinavSorusu(s) || x.sonuc !== beklenen)
    return el('p', `${i + 1}. soru şu an gösterilmiyor. Kaydedilen sonuç: ${sonuc[x.sonuc]}. ${secimYazisi(null, x.secilen)} Kaydedilen puan değişmedi.`, 'muted');
  const ayni = soruImzasi(s) === soruImzasi(guncel);
  const e = kutu('details', 'ak-ornek ak-' + x.sonuc, kutu('summary', '', el('b', sonuc[x.sonuc]), ` ${i + 1}. ${s.kok}`));
  e.addEventListener('toggle', () => {
    if (e.open && e.children.length === 1) e.append(el('p', secimYazisi(s, x.secilen), 'ak-not'), ...soruBasi(s),
      siklar(s, { secili: x.secilen, sonuc: true }), ayni ? cozum(guncel, { bildir: bildir(guncel) })
        : el('p', 'Bu, denemede gösterilen soru sürümüdür. Güncel mevzuatı veya bugünkü çözümü temsil etmez.', 'muted'));
  });
  return e;
}

// ---- Yanlış defteri
const yf = { konu: '', gun: '' };
async function yanlisEkrani(mod) {
  await hazirla(A.yanlislar(sorulabilir(), d, { ogrenilen: true }).map(s => s.ders));
  const eskiMi = (s, x) => (x.h.v !== 2 && D.gecmis.has(s.id)) || x.h.s === s.dogru;
  const aktif = () => sorulabilir().filter(s => !d.soru[s.id]?.h || !eskiMi(s, d.soru[s.id]));
  const suzgec = () => ({ konu: yf.konu, gun: yf.gun && A.gunEkle(bugun(), -yf.gun) });
  const ara = () => A.yanlislar(aktif(), d, suzgec());
  if (mod === 'coz') return oturum('Yanlışlarım', ara().slice(0, 20), { geri: '#/yanlis' });
  const kap = el('div'), ciz = () => {
    const l = ara(), hepsi = A.yanlislar(aktif(), d, { ogrenilen: true }), ogr = hepsi.length - A.yanlislar(aktif(), d).length;
    kap.replaceChildren(...l.length ? [kutu('div', 'ak-dugmeler', bag('Yalnızca yanlışlarımı çöz', '#/yanlis/coz', 'action')), kutu('ul', 'ak-defter', ...l.map(s => { const x = d.soru[s.id], e = kutu('details', '', kutu('summary', '', el('strong', s.kok), el('small', `${tarihTr(x.h.t)} · ${konuAdi(A.konuAnahtari(s))} · ${A.YANLIS_DURUM[x.u ?? 0]} · olası sebep: ${A.SEBEP[x.h.z]}`)), siklar(s, { secili: x.h.s, sonuc: true }), cozum(s, { secili: x.h.s, kayit: x })); return kutu('li', '', e); }))] : [el('p', hepsi.length ? 'Bu süzgeçte bekleyen yanlış yok.' : 'Güncel soru bankasında bekleyen yanlış yok.')], ...ogr ? [el('p', ogr + ' yanlışı üst üste iki kez doğru yaparak öğrendin.', 'muted')] : []);
    const arsiv = A.yanlislar([...D.gecmis.values()].filter(gecerliSinavSorusu), d, { ...suzgec(), ogrenilen: true })
      .filter(s => d.soru[s.id].h.v !== 2);
    const bilinmeyen = A.yanlislar(sorulabilir(), d, { ...suzgec(), ogrenilen: true }).filter(s => {
      const h = d.soru[s.id].h;
      return h.s === s.dogru && (h.v === 2 || !D.gecmis.has(s.id));
    });
    const eskiSatir = (s, sabit) => {
      const { h } = d.soru[s.id];
      if (!sabit || h.s === s.dogru) return el('p', tarihTr(h.t) + ' · Eski yanlış kaydı. ' + secimYazisi(null, h.s) + ' Soru sürümü doğrulanamadı.', 'muted');
      return kutu('details', 'ak-ornek', el('summary', s.kok), el('p', secimYazisi(s, h.s), 'muted'),
        ...soruBasi(s), siklar(s, { secili: h.s, sonuc: true }));
    };
    if (arsiv.length || bilinmeyen.length) kap.append(kutu('section', 'ak-gecmis-yanlis', el('h2', 'Eski soru kayıtları'),
      el('p', 'Bu cevaplar geçmişteki soru sürümüne ait. Güncel tekrar sırasına girmez.', 'muted'),
      ...arsiv.map(s => eskiSatir(s, true)), ...bilinmeyen.map(s => eskiSatir(s, false))));
  };
  const h = sayfa('Yanlışlarım', 'Yanlış yaptığın her soru buraya yazılır. Sonra iki kez doğru yapınca listeden çıkar.', kutu('section', 'panel', kutu('div', 'ak-suzgec', secim('Konu', konuSecenekleri(), yf.konu, v => { yf.konu = v; ciz(); }), secim('Tarih', [['', 'Bütün zamanlar'], ['7', 'Son 7 gün'], ['30', 'Son 30 gün']], yf.gun, v => { yf.gun = v; ciz(); })), kap)); ciz(); return h;
}

// ---- Hafıza kartları
function kartEkrani(deste) {
  if (!deste) {
    const g = bugun(), satir = (ad, k, l) => { const v = l.filter(c => d.kart[c.id]?.g <= g).length, y = l.filter(c => !d.kart[c.id]).length, a = bag('', '#/kart/' + k, 'panel ak-bolum'); a.append(el('strong', ad), el('small', l.length + ' kart' + (v ? ` · ${v} tekrar` : '') + (y && y < l.length ? ` · ${y} yeni` : ''))); return a; };
    return sayfa('Hafıza Kartları', 'Önce cevabı kendin söyle, sonra çevir. Kart; aynı gün, sonra 1, 3, 7, 14 ve 30 gün arayla döner. Zorlandığın kart daha erken gelir.',
      kutu('nav', 'ak-bolumler', satir('Bugünün tekrarı', 'tekrar', D.kartlar), ...Object.entries(A.DESTELER).map(([k, ad]) => satir(ad, k, D.kartlar.filter(c => c.deste === k))), ...D.dersler.map(r => satir(r.kisa + ' kartları', 'ders-' + r.id, D.kartlar.filter(c => c.konu.startsWith(r.id + '-'))))));
  }
  const l = deste.startsWith('ders-') ? D.kartlar.filter(c => c.konu.startsWith(deste.slice(5) + '-')) : deste === 'tekrar' ? D.kartlar : D.kartlar.filter(c => c.deste === deste);
  return kartOturumu('Hafıza Kartları', A.kartSirasi(l, d, bugun(), { yeni: deste === 'tekrar' ? 10 : 20 }));
}
async function kartOturumu(baslik, sira, bitti = null) {
  await hazirla(sira.map(c => D.konu.get(c.konu).ders.id)); sira = sira.filter(c => c.on);
  const kap = el('section', '', 'panel ak-kart-alan'), h = sayfa(baslik, '', kap), ilk = sira.length; sira = [...sira]; let n = 0;
  const ciz = () => {
    const c = sira[0];
    if (!c) { if (bitti) return bitti(kap); return kap.replaceChildren(el('h2', ilk ? 'Bugünlük bu kadar' : 'Bugün tekrar edilecek kart yok'), el('p', ilk ? n + ' kart cevapladın.' : 'Günü gelen kart olunca burada çıkar.'), kutu('div', 'ak-dugmeler', bag('Bütün desteler', '#/kart', 'action'))); }
    const yuz = kutu('div', 'ak-kart', el('small', A.DESTELER[c.deste] + ' · ' + konuAdi(c.konu)), el('p', c.on, 'ak-on')), alt = kutu('div', 'ak-dugmeler', dugme('Cevabı göster', () => {
      yuz.classList.add('cevrildi'); yuz.append(el('p', c.arka, 'ak-arka')); if (c.m) yuz.append(maddeKutusu(c.belge, c.m));
      const ver = s => () => { A.kartCevapla(d, c.id, s, bugun()); kaydet(); n++; sira.shift(); if (s === 'unuttum' && !c.donen) sira.splice(Math.min(3, sira.length), 0, { ...c, donen: true }); ciz(); kap.querySelector('button')?.focus({ preventScroll: true }); };
      alt.replaceChildren(dugme('Öğrendim', ver('ogrendim'), 'ak-iyi'), dugme('Zorlandım', ver('zorlandim'), 'ak-orta'), dugme('Hatırlayamadım', ver('unuttum'), 'ak-kotu')); alt.firstChild.focus({ preventScroll: true });
    }, 'primary'));
    kap.replaceChildren(el('p', sira.length + ' kart kaldı', 'muted'), yuz, alt);
  };
  ciz(); return h;
}

// ---- Akıllı Eksik Tamamlama Sistemi
async function eksikEkrani(a) {
  const k = D.konu.get(a);
  if (!k) {
    const l = A.eksikKonular(d).filter(x => D.konu.has(x));
    return sayfa('Akıllı Eksik Tamamlama Sistemi', 'Aynı konuda tekrar tekrar yanlış yapınca konu burada açılır; toparlayınca kapanır.', l.length ? kutu('section', 'panel', liste(l.map(x => kutu('span', '', bag(konuAdi(x), '#/eksik/' + x), ` · son cevaplarda başarı ${yuzde(A.basari(d.konu[x]))}`)))) : bos('Şu an eksik görünen konu yok.', bag('Karma tekrar yap', '#/soru/karma', 'action')));
  }
  await konuAl(k);
  const ask = konuAskisi(k);
  if (ask.length) return sayfa('Akıllı Eksik Tamamlama Sistemi', '', kutu('section', 'panel', askiNotu(ask), kaynakBaglari(k.belge ?? k.ders.belge, ask[0].madde ?? k.maddeler[0])));
  const adim = Math.min(d.eksik[a] ?? 0, A.EKSIK_ADIM.length - 1), ad = A.EKSIK_ADIM[adim], s = A.eksikSorulari(konuSorulari(a)), AD = { ozet: 'Özet', sema: 'Şema', kart: 'Kart', kolay: 'İki kolay soru', orta: 'Orta soru', zor: 'Zor soru', tekrar: 'Tekrar günü' };
  const ilerle = () => { d.eksik[a] = adim + 1; kaydet(); yonlen(); }, serit = () => kutu('ol', 'ak-serit', ...A.EKSIK_ADIM.map((x, i) => { const li = el('li', AD[x], i < adim ? 'gecti' : i === adim ? 'simdi' : ''); if (i === adim) li.setAttribute('aria-current', 'step'); return li; }));
  const baslik = 'Akıllı Eksik Tamamlama Sistemi', koy = h => { ekran.querySelector('.hero').append(el('p', konuAdi(a)), serit()); return h; }, devam = kap => { kap.replaceChildren(el('h2', AD[ad] + ' tamam'), kutu('div', 'ak-dugmeler', dugme('Sonraki adım', ilerle, 'primary'))); kap.querySelector('button').focus(); };
  if (ad === 'ozet') return koy(sayfa(baslik, '', kutu('section', 'panel', el('h2', k.ad), liste(k.sinav), el('h3', 'Buraya dikkat'), liste(k.tuzak), kutu('div', 'ak-dugmeler', dugme('Okudum, şemaya geç', ilerle, 'primary')))));
  if (ad === 'sema') return koy(sayfa(baslik, '', kutu('section', 'panel', gorselCiz(k.gorsel), kutu('div', 'ak-dugmeler', dugme('Kartlara geç', ilerle, 'primary')))));
  if (ad === 'kart') return koy(await kartOturumu(baslik, D.kartlar.filter(c => c.konu === a).sort((x, y) => (d.kart[x.id]?.k ?? 0) - (d.kart[y.id]?.k ?? 0)).slice(0, 5), devam));
  if (s[ad]) return s[ad].length ? koy(await oturum(baslik, s[ad], { bitti: (_, kap) => devam(kap) })) : ilerle();
  const g = konuSorulari(a).map(x => d.soru[x.id]?.g).filter(x => x > bugun()).sort()[0] ?? A.gunEkle(bugun(), 1);
  return koy(sayfa(baslik, '', kutu('section', 'panel', el('h2', A.eksikMi(d.konu[a]) ? 'Bir tur daha iyi olur' : 'Konu toparlandı'), el('p', `Bu konu ${tarihTr(g)} tarihinde tekrar sorulmak üzere sıraya alındı.`), kutu('div', 'ak-dugmeler', dugme('Baştan bir tur', () => { d.eksik[a] = 0; kaydet(); yonlen(); }), dugme('Tamam', () => { delete d.eksik[a]; kaydet(); location.hash = '#/'; }, 'primary')))));
}

// ---- Çalışma planı
function planEkrani() {
  const p = plan(), tarih = Object.assign(el('input'), { type: 'date', value: d.sinav, min: bugun() }), dk = Object.assign(el('input'), { type: 'number', min: 10, max: 600, step: 5, value: d.dakika, inputMode: 'numeric' });
  tarih.onchange = () => { d.sinav = tarih.value; kaydet(); yonlen(); }; dk.onchange = () => { d.dakika = Math.min(600, Math.max(10, Math.round(+dk.value) || 45)); kaydet(); yonlen(); };
  const { kadro } = ilanSec(), gun = g => new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(g + 'T00:00:00Z'));
  return sayfa('Çalışma Planım', 'Plan her açılışta kalan güne ve başarına göre yeniden kurulur.',
    kutu('section', 'panel', kutu('div', 'ak-suzgec', kutu('label', 'ak-secim', el('span', 'Sınav tarihi'), tarih), kutu('label', 'ak-secim', el('span', 'Günlük süre (dakika)'), dk)), kutu('div', 'ak-dugmeler', ...[30, 60, 90].map(n => dugme(n + ' günlük plan', () => { d.sinav = A.gunEkle(bugun(), n); kaydet(); yonlen(); }))), kutu('p', 'muted', kadro ? 'Hedef: ' + kadro.ad + '. ' : 'Hedef sınav seçilmedi. ', bag('Sınavını seç', '#/kadro'))),
    p.kalan !== null && p.kalan < 0 ? el('p', 'Yazdığın sınav tarihi geçti. Yeni tarihi gir.', 'warning') : null,
    !p.yetisir ? el('p', `Bu süreyle kalan konular yetişmiyor. Günde yaklaşık ${p.onerilenDakika} dakika gerekir.`, 'warning') : null,
    kutu('section', 'panel', el('h2', p.kalan > 0 ? `Bugün · sınava ${p.kalan} gün` : 'Bugün'), kutu('ol', 'ak-isler', ...p.bugun.map(isSatiri))),
    kutu('section', 'panel', el('h2', 'Önümüzdeki günler'), kutu('ol', 'ak-hafta', ...p.hafta.map((x, i) => kutu('li', x.sinav ? 'sinav' : '', el('strong', i ? gun(x.gun) : 'Bugün'), el('span', x.sinav ? 'Sınav günü. Kalemini ve kimliğini akşamdan hazırla.' : [...x.konular.map(konuAdi), x.deneme ? 'Deneme sınavı' : '', 'günü gelen kart ve sorular'].filter(Boolean).join(' · '))))), el('p', 'Plan yalnız bu sürümde hazır olan dersleri dağıtır.', 'ak-not')));
}

// ---- Analiz, rozetler, yedek
function analizEkrani() {
  const top = Object.values(d.soru).reduce((a, x) => [a[0] + x.d, a[1] + x.y], [0, 0]), sebep = {}; for (const x of Object.values(d.soru)) if (x.h) sebep[x.h.z] = (sebep[x.h.z] ?? 0) + 1;
  const durum = Object.assign(el('p'), { role: 'status' }), dosya = Object.assign(el('input'), { type: 'file', accept: 'application/json,.json' });
  dosya.onchange = async () => { try { const x = JSON.parse(await dosya.files[0].text()); if (x?.v !== 1 || !x.soru) throw new Error(); d = A.durumTemizle(x); kaydet(); yonlen(); } catch { durum.textContent = 'Bu dosya bir Akademi yedeği değil; kaydın değişmedi.'; } };
  const eksik = A.eksikKonular(d).filter(x => D.konu.has(x)), konu = D.konular.filter(k => d.konu[k.anahtar]);
  return sayfa('Başarı Analizim', 'Oranlar son on cevabına göredir; sınav sonucunu tahmin etmez.',
    kutu('section', 'panel ak-rapor', kutu('dl', '', ...[['Doğru', top[0]], ['Yanlış', top[1]], ['Okunan konu', Object.keys(d.ders).length + '/' + D.konular.length], ['Deneme', d.denemeler.length], ['Üst üste gün', A.seri(d, bugun())], ['Bu hafta', A.haftalik(d, bugun()) + '/' + A.HAFTA_HEDEF]].map(([a, b]) => kutu('div', '', el('dt', a), el('dd', String(b)))))),
    kutu('section', 'panel', el('h2', 'Konu başarısı'), konu.length ? kutu('ul', 'ak-oranlar', ...konu.map(k => kutu('li', '', bag(konuAdi(k.anahtar), `#/ders/${k.ders.id}/${k.id}`), cubuk(A.basari(d.konu[k.anahtar]), k.ad), el('small', yuzde(A.basari(d.konu[k.anahtar])))))) : el('p', 'Soru çözdükçe burası dolar.'), eksik.length ? kutu('p', '', 'Öncelikli eksik: ', bag(konuAdi(eksik[0]), '#/eksik/' + eksik[0])) : null),
    Object.keys(sebep).length ? kutu('section', 'panel', el('h2', 'Yanlışların olası sebepleri'), kutu('ul', 'ak-oranlar', ...Object.entries(sebep).sort((a, b) => b[1] - a[1]).map(([k, n]) => kutu('li', '', el('span', A.SEBEP[k]), cubuk(n / Object.values(sebep).reduce((a, b) => a + b, 0), A.SEBEP[k]), el('small', String(n))))), el('p', 'Sebep, soru türünden ve cevap süresinden tahmin edilir; kesin değildir.', 'muted')) : null,
    d.denemeler.length ? kutu('section', 'panel', el('h2', 'Denemeler'), denemeListesi()) : null,
    kutu('section', 'panel', el('h2', 'Rozetler'), kutu('ul', 'ak-rozetler', ...A.rozetler(d, D.dersler, bugun()).map(r => kutu('li', r.var ? 'alindi' : '', el('strong', (r.var ? '★ ' : '☆ ') + r.ad), el('small', r.nasil)))), el('p', 'Rozetler yalnız bu sitedeki çalışmanı gösterir; meslekî ya da resmî bir unvan değildir.', 'muted')),
    kutu('section', 'panel', el('h2', 'Kaydın'), el('p', 'İlerlemen yalnız bu cihazdaki tarayıcıda durur. Telefon değiştirecek ya da tarayıcıyı temizleyecek olursan önce yedek al.'), kutu('div', 'ak-dugmeler', dugme('Yedek indir', () => { const u = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: 'application/json' })), a = bag('', u); a.download = `akademi-yedek-${bugun()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }), kutu('label', 'ak-dosya', 'Yedek yükle', dosya), silDugmesi()), durum, d.gizli.length ? kutu('p', '', `Hata bildirerek kaldırdığın ${d.gizli.length} soru var. `, dugme('Geri getir', () => { d.gizli = []; kaydet(); yonlen(); }, 'ak-sade')) : null));
}
function silDugmesi() { const b = dugme('Kaydımı sil', () => { if (b.dataset.emin) { d = A.bosDurum(); kaydet(); return yonlen(); } b.dataset.emin = '1'; b.textContent = 'Emin misin? Silmek için yeniden dokun'; }, 'ak-sade'); return b; }

// ---- Sözlü sınav
let sozluTur = '';
function sozluEkrani() {
  const { ilan } = ilanSec(), turler = [...new Set(D.sozlu.map(s => s.tur))], l = D.sozlu.filter(s => !sozluTur || s.tur === sozluTur), ad = t => t[0].toLocaleUpperCase('tr') + t.slice(1);
  return sayfa('Sözlü Sınav', 'Soruyu oku, cevabını yüksek sesle söyle, sonra iskeleti açıp neyi atladığına bak. Burada puan verilmez; komisyonun değerlendirmesini kimse önceden bilemez.', ilan.sozlu ? el('p', ilan.sozlu, 'ak-not') : null, secim('Soru türü', [['', 'Hepsi'], ...turler.map(t => [t, ad(t)])], sozluTur, v => { sozluTur = v; sozluEkrani(); }),
    ...l.map(s => kutu('section', 'panel ak-sozlu', kutu('p', 'ak-cipler', el('span', ad(s.tur)), etiketCipi({ etiket: 'ai' })), el('h2', s.soru), kutu('details', '', el('summary', 'Cevap iskeletini aç'), kutu('ul', 'ak-iskelet', ...s.iskelet.map(x => kutu('li', '', kutu('label', '', Object.assign(el('input'), { type: 'checkbox' }), el('span', x))))), kutu('p', '', el('strong', 'Anlatırken: '), s.puf), kutu('blockquote', '', el('p', '“' + s.dayanak.alinti + '”'), el('footer', A.dayanakAdi(s.dayanak))), maddeKutusu(s.dayanak.belge, s.dayanak.madde, s.dayanak.alinti)))));
}

// ---- Kadro ve müfredat
function kadroEkrani() {
  const { ilan, kadro } = ilanSec(), sat = l => kutu('ul', 'ak-mufredat', ...l.map(k => { const r = k.ders && D.dersler.find(x => x.id === k.ders); return kutu('li', r ? 'hazir' : '', el('span', k.ad), r ? bag('Dersi hazır', '#/ders/' + r.id) : el('small', 'Ders hazır değil')); }));
  const tus = k => { const b = dugme(k.ad, () => { d.kadro = ilan.id + '/' + k.id; kaydet(); kadroEkrani(); ekran.querySelector('#kadro-konu')?.scrollIntoView({ block: 'nearest' }); }); b.setAttribute('aria-pressed', String(k === kadro)); return b; };
  const ad = bolumAdi(ilan), sinav = x => { const b = dugme(x.kisa, () => { d.kadro = x.id + '/' + (x.tur ? x.kadrolar[0].id : ''); kaydet(); kadroEkrani(); }); b.setAttribute('aria-pressed', String(x === ilan)); return b; };
  const h = sayfa('Hedef sınav', 'Sınavını seç; konular, plan ve deneme ona göre değişir. İlerlemen silinmez.', kutu('div', 'ak-kadrolar ak-sinavlar', ...D.kadrolar.ilanlar.map(sinav)), el('p', ilan.uyari ?? D.kadrolar.uyari, 'warning'),
    kutu('section', 'panel', el('h2', ilan.ad), el('p', ilan.ozet), kutu('p', 'ak-kaynak', ...ilan.kaynaklar.flatMap((k, i) => [i ? ' · ' : '', disBag(k.ad, k.url)])), el('p', ilan.dogrulama, 'muted'),
      ...ilan.tur ? [] : [kutu('div', 'ak-kadrolar ak-kadro-ilk', ...ilan.kadrolar.slice(0, 8).map(tus)), kutu('details', '', el('summary', 'Diğer kadrolar'), kutu('div', 'ak-kadrolar', ...ilan.kadrolar.slice(8).map(tus)))]),
    kadro ? (() => { const e = kutu('section', 'panel', el('h2', ilan.tur ? 'Konular' : kadro.ad), kadro.not ? el('p', kadro.not, 'ak-not') : null, ilan.ortakKonular?.length ? el('h3', ad.ortak + (ilan.ortak ? ` (yüzde ${ilan.ortak})` : '')) : null, ilan.ortakKonular?.length ? sat(ilan.ortakKonular) : null, el('h3', ad.ozel + (ilan.ortak ? ` (yüzde ${ilan.ozel})` : '')), sat(kadro.konular), kutu('div', 'ak-dugmeler', bag('Çalışma planımı kur', '#/plan', 'action'))); e.id = 'kadro-konu'; return e; })() : bos('Bir kadro seç; ortak ve göreve özel konular ayrı ayrı çıksın.'));
  if (kadro && ilan.kadrolar.indexOf(kadro) > 7) ekran.querySelector('.ak-kadro-ilk + details').open = true;
  return h;
}

// ---- Yönlendirme
const EKRAN = { '': anaEkran, ders: (r, k) => k ? dersAc(r, k) : dersler(r), ozet: ozetler, gorsel: gorseller, soru: soruBankasi, cikmis: cikmisEkrani, deneme: denemeEkrani, yanlis: yanlisEkrani, kart: kartEkrani, eksik: eksikEkrani, plan: planEkrani, analiz: analizEkrani, sozlu: sozluEkrani, kadro: kadroEkrani };
async function yonlen() {
  const n = ++gezinti; kapat?.(); kapat = null; if (!D) return;
  const [ad, ...x] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  let h; try { h = await (EKRAN[ad] ?? anaEkran)(...x); } catch (e) { if (e instanceof VazgecildiHatasi || n !== gezinti) return; if (!(e instanceof YuklenemediHatasi)) throw e; h = yuklenemedi(yonlen); }
  if (n !== gezinti) return;
  document.body.dataset.ekran = ad; if (!ilk) { scrollTo(0, 0); h?.focus?.({ preventScroll: true }); } ilk = false;
}
function yuklenemedi(yeniden) {
  const h = el('h1', 'Sınava Hazırlık'); h.tabIndex = -1;
  ekran.replaceChildren(kutu('section', 'panel ak-bos', h, el('p', 'Dersler yüklenemedi. İlerlemen duruyor; bağlantını kontrol edip yeniden dene.', 'warning'), dugme('Yeniden dene', yeniden, 'primary'), D ? bag('Akademi ana ekranı', '#/', 'action') : null)); return h;
}
async function basla() { try { await yukle(); await yonlen(); } catch (e) { yuklenemedi(basla); if (D) throw e; } }
addEventListener('hashchange', yonlen); addEventListener('storage', e => { if (e.key === A.ANAHTAR && !d.acik) d = A.durumOku(); });
await basla();
// Dersler internet yokken de okunur: ilk ekran açıldıktan sonra kalan dersler arka planda, sırayla iner. Bağlantı varken her zaman güncel dosya kullanılır.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(k => setTimeout(() => k.active.postMessage('dersleri-indir'), 4000)).catch(() => {});
