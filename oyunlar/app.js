import { asTl } from '../kemt/model.js';
import { validDate } from '../hesaplama.js';
import { ayrimHavuzu, ayrimSorulari, DUELLO_KIYMET, fasilKartlari, gorulenler, gorulenYaz, gtipSorulari, kisalt, kodIskeleti, KONULAR, noktali4, rekorlar, rekorYaz, soruSayisi, vergiSorulari, yapboz, yapbozAdaylari } from '../modules/oyunlar.js';
import { alintiAdi, BELGE_ADI, MADDE_KONULARI, MADDE_MADDE, SURE_GRUPLARI } from '../data/oyun-mevzuat.js';
import { bankaSorulari, dayanakHavuzu, dayanakSorulari, konuluSorular, maddeHavuzu, maddeMaddeSorulari, maddeSorulari, sureHavuzu, sureSorulari } from '../modules/oyunlar-mevzuat.js';
import { bavullar, HAK, nobetAdi, nobetSorulari, SORANLAR } from '../modules/oyunlar-nobet.js';
import { ADET } from '../modules/oyunlar-arena.js';
import { cevapYaz, EN_AZ, harita, ustalik, ustalikSil, zayifFasillar } from '../modules/ustalik.js';

const $ = id => document.getElementById(id);
const el = (tag, metin = '', sinif = '') => Object.assign(document.createElement(tag), { textContent: metin, className: sinif });
const dugme = (metin, is, sinif = '') => { const b = el('button', metin, sinif); b.type = 'button'; b.onclick = is; return b; };
// Temsilî eşya çizimi. Adı hemen yanında yazdığı için ekran okuyucudan gizlenir; çizim yoksa hiçbir şey eklenmez.
const SVG = 'http://www.w3.org/2000/svg', CIZIM = new URL('./gorsel.svg', import.meta.url).pathname;
function gorsel(id) {
  if (!id) return null;
  const s = document.createElementNS(SVG, 'svg'), u = document.createElementNS(SVG, 'use');
  s.setAttribute('class', 'gorsel'); s.setAttribute('viewBox', '0 0 32 32'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', CIZIM + '#' + id); s.append(u); return s;
}
const soruBasi = (h, id) => { const d = el('div', '', 'soru-bas'); d.append(...[gorsel(id), h].filter(Boolean)); return d; };
const bugun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
const json = yol => fetch(new URL('../data/' + (yol.startsWith('mevzuat') ? '' : 'tarife/') + yol, import.meta.url)).then(r => { if (!r.ok) throw new Error(); return r.json(); });
const bellek = new Map();
const getir = yol => { if (!bellek.has(yol)) bellek.set(yol, json(yol).catch(e => { bellek.delete(yol); throw e; })); return bellek.get(yol); };

const OYUN = {
  arena: { grup: 'arena', ad: 'GTİP Arena', ozet: ADET + ' soruluk bilgi yarışması. YENİ BAŞLAYAN olarak gir, STAJYER, UZMAN MUAYENE ve BAŞMUAYENE derken 10’da 10 yap, ÜSTAD ol.', birim: 'doğru', ac: arenaAc },
  nobet: { grup: 'nobet', ad: 'Kapı Nöbeti', ozet: 'Üç boyutlu gümrük kapısı. Maskotlar sırayla gelip sorar; bilirsen bariyer açılır. Üç yanlışta nöbet biter, bakalım kaçını geçireceksin?', birim: 'geçiş', ac: nobetAc },
  rontgen: { grup: 'nobet', ad: 'Bavul Röntgeni', ozet: 'Havalimanı tarama ekranı. Eşyayı görüntüden tanı, muafiyet kapsamında olmayanı bul; zor seviyede hiçbir ad ya da işaret yok.', birim: 'puan', rekor: 'xray', ac: xrayAc },
  muafiyet: { gizli: true, ust: 'rontgen', ad: 'Muafiyet Turu', birim: 'doğru', rekor: 'rontgen', ac: rontgenAc },
  gtip: { ad: 'GTİP Avcısı', ozet: 'Eşya çıkar, birbirine yakın dört pozisyondan doğrusunu seç.', birim: 'doğru', ac: gtipAc },
  ayrim: { ad: 'Hangisi, neden?', ozet: 'O mu, bu mu? İki pozisyon arasında kalan ' + ayrimHavuzu().length + ' eşya; cevabın gerekçesi ve dayanağıyla.', birim: 'doğru', ac: ayrimAc },
  yapboz: { ad: 'GTİP Yapbozu', ozet: 'Kodu 12 haneye kadar kur: her basamakta cetvelin doğru satırını seç.', birim: 'hatasız', ac: yapbozAc },
  fasil: { ad: 'Fasıl Eşleştirme', ozet: 'Fasıl numarasını başlığıyla eşleştir.', birim: 'hamle', azIyi: true, ac: fasilAc },
  vergi: { ad: 'Hangisinin vergisi çok?', ozet: 'Aynı kıymette iki eşya. Vergiler sitenin hesap motorundan.', birim: 'doğru', ac: vergiAc },
  rejim: { grup: 'mevzuat', ad: 'Rejim Dedektifi', ozet: 'O mu, bu mu? Transitten serbest bölgeye her rejimden günlük olaylar. Her cevapta kısa bir bilgi.', birim: 'doğru', ac: g => konuluAc('rejim', 'Hangi rejimden soralım?', g) },
  genelge: { grup: 'mevzuat', ad: 'Genelge Ne Diyor?', ozet: 'O mu, bu mu? Kargodaki telefon, kırık ayna, kapıda bekleyen midye: genelgelerden gerçek durumlar.', birim: 'doğru', ac: g => konuluAc('genelge', 'Hangi konudan soralım?', g) },
  tek: { grup: 'mevzuat', ad: 'Madde Madde', ozet: 'O mu, bu mu? Gümrük Kanunu ve Gümrük Yönetmeliği’nin yürürlükteki her maddesinden bir soru.', birim: 'doğru', ac: tekAc },
  madde: { grup: 'mevzuat', ad: 'Hangi madde, neden?', ozet: 'O mu, bu mu? ' + maddeHavuzu().length + ' gerçek hayattan olay: hangi ceza, hangi kural uygulanır? Cevap nedeniyle ve kanun metninden alıntıyla.', birim: 'doğru', ac: maddeAc },
  sure: { grup: 'mevzuat', ad: 'Kaç gün, kaç kat?', ozet: 'Süreler, ceza katları, muafiyet sınırları: ' + sureHavuzu().length + ' soru.', birim: 'doğru', ac: sureAc },
  dayanak: { grup: 'mevzuat', ad: 'Dayanak Avcısı', ozet: 'Bu tebliğ ya da yönetmelik hangi mevzuata dayanıyor?', birim: 'doğru', ac: dayanakAc },
};
const GRUPLAR = [['arena', 'Yarışma'], ['nobet', 'Nöbet'], ['', 'GTİP ve vergi'], ['mevzuat', 'Mevzuat']];
let tur = 0; // Oyun değişince eski veri yüklemesi ekrana yazmasın.
let birak = null; // Açık sahneyi ya da süreyi kapatır.
const temizle = () => { birak?.(); birak = null; document.body.classList.remove('sahnede', 'arenada', 'xrayde'); };

function menu(odak = '') {
  tur++; temizle(); const r = rekorlar();
  $('oyun').hidden = true; $('liste').hidden = false;
  $('liste').replaceChildren(...GRUPLAR.flatMap(([g, baslik]) => {
    const h = el('h2', baslik), kap = el('div', '', 'oyun-liste'); h.id = g || 'gtip';
    kap.append(...Object.entries(OYUN).filter(([, o]) => !o.gizli && (o.grup ?? '') === g).map(([k, o]) => {
      const b = dugme('', () => basla(k), 'panel oyun-kart'); b.dataset.oyun = k;
      b.append(el('strong', o.ad), el('span', o.ozet), el('small', Number.isFinite(r[o.rekor ?? k]) ? 'En iyi: ' + r[o.rekor ?? k].toLocaleString('tr-TR') + ' ' + o.birim : 'Henüz oynanmadı'));
      return b;
    }));
    return [h, kap];
  }));
  $('ustalik').hidden = false; ustalikCiz();
  if (odak) $('liste').querySelector('[data-oyun="' + odak + '"]')?.focus();
}
/** Fasıl fasıl başarı: zayıf olan başta. Zayıf fasıldan soru turu GTİP Avcısı ile açılır. */
async function ustalikCiz() {
  const benim = tur, h = harita(ustalik()), ic = $('ustalik-ic');
  if (!h.length) { ic.replaceChildren(el('p', 'GTİP Avcısı, “Hangisi, neden?” ve GTİP Yapbozu’ndaki cevapların burada fasıl fasıl toplanır. Yanıldığın fasıllardan ayrıca soru gelir.', 'muted')); return; }
  const genel = await getir('genel.json').catch(() => null); if (benim !== tur) return;
  const adlar = new Map((genel?.bolumler ?? []).flatMap(b => b.fasillar).map(f => [f.no, f.baslik]));
  const zayif = zayifFasillar(ustalik()), sorulur = soruSayisi(zayif), ul = el('ul', '', 'ustalik-liste');
  const YAZI = { zayif: 'Çalış', az: 'Az denendi', iyi: 'İyi' };
  ul.append(...h.map(x => {
    const li = el('li', '', 'ustalik-' + x.durum), ad = el('span', kisalt(adlar.get(x.fasil) ?? '', 60)), m = el('meter');
    m.min = 0; m.max = x.toplam; m.value = x.dogru; m.setAttribute('aria-hidden', 'true');
    li.append(el('strong', 'Fasıl ' + x.fasil), ad, m, el('small', x.dogru + ' / ' + x.toplam + ' doğru · ' + YAZI[x.durum])); return li;
  }));
  const tus = el('div', '', 'buttons');
  if (sorulur) tus.append(dugme('Zayıf fasıllarımdan sor', () => basla('gtip', zayif), 'primary'));
  tus.append(dugme('Haritayı sil', e => { if (e.target.dataset.emin) { ustalikSil(); ustalikCiz(); } else { e.target.dataset.emin = '1'; e.target.textContent = 'Eminim, sil'; } }));
  ic.replaceChildren(el('p', zayif.length ? 'Son cevaplarına göre en çok yanıldığın fasıllar başta.' : 'Zayıf fasıl yok. Bir fasıl en az ' + EN_AZ + ' cevaptan sonra değerlendirilir.', 'muted'), ul, tus);
}
function basla(k, fasillar = []) {
  tur++; temizle(); $('liste').hidden = true; $('ustalik').hidden = true; $('oyun').hidden = false;
  $('oyun-ad').textContent = OYUN[k].ad; $('durum').textContent = ''; $('geri').onclick = () => menu(OYUN[k].ust ?? k);
  $('alan').replaceChildren(el('p', 'Hazırlanıyor…', 'muted'));
  $('oyun-ad').focus();
  const benim = tur;
  Promise.resolve(OYUN[k].ac(() => benim === tur, fasillar)).catch(() => { if (benim === tur) $('alan').replaceChildren(el('p', 'Oyun verisi yüklenemedi.'), dugme('Yeniden dene', () => basla(k, fasillar), 'primary')); });
}
function bitir(k, puan, baslik, yanlislar = [], bilinenler = []) {
  temizle();
  const o = OYUN[k], ad = o.rekor ?? k, yeni = rekorYaz(ad, puan, o.azIyi);
  $('durum').textContent = '';
  const kutu = el('div', '', 'oyun-sonuc'), h = el('h3', baslik); h.tabIndex = -1;
  kutu.append(h, el('p', yeni ? 'Yeni rekor.' : 'En iyi: ' + rekorlar()[ad] + ' ' + o.birim));
  if (yanlislar.length) { const ul = el('ul'); ul.append(...yanlislar.map(y => { const li = el('li', y.metin + ' '); if (y.gtip) { const a = el('a', 'Araştırma’da aç'); a.href = '../kart/?gtip=' + y.gtip.replaceAll('.', ''); li.append(a); } if (y.belge) li.append(belgeBagi(y.belge, y.madde, 'Mevzuatta aç')); return li; })); kutu.append(el('h4', 'Tekrar bak'), ul); }
  if (bilinenler.length) { const d = el('details'), ul = el('ul'); ul.append(...bilinenler.map(m => el('li', m))); d.append(el('summary', 'Bildiklerinin kısa notları (' + bilinenler.length + ')'), ul); kutu.append(d); }
  const tus = el('div', '', 'buttons'); tus.append(dugme('Yeniden oyna', () => basla(k), 'primary'), dugme('Bütün oyunlar', () => menu(o.ust ?? k)));
  kutu.append(tus); $('alan').replaceChildren(kutu); h.focus();
}
/** Seçmeli oyunların ortak akışı. ciz(soru) → {baslik, gorsel, not, secenekler:[{deger, ust, alt, gorsel}], dogru, aciklama(kutu), yanlis, ogren, fasil, kimlik} */
function secmeli(k, sorular, ciz) {
  let i = 0, puan = 0, seri = 0; const yanlislar = [], bilinenler = [];
  const goster = () => {
    if (i >= sorular.length) { bitir(k, puan, puan + ' / ' + sorular.length + ' doğru', yanlislar, bilinenler); return; }
    const s = ciz(sorular[i]), h = el('h3', s.baslik, 'soru'), sec = el('div', '', 'secenekler'), sonuc = el('div', '', 'cevap'); h.tabIndex = -1; sonuc.setAttribute('role', 'status');
    $('durum').textContent = 'Soru ' + (i + 1) + ' / ' + sorular.length + ' · ' + puan + ' doğru';
    for (const x of s.secenekler) {
      const b = dugme('', () => {
        const bildi = x.deger === s.dogru; if (bildi) { puan++; seri++; if (s.ogren) bilinenler.push(s.ogren); } else { seri = 0; yanlislar.push(s.yanlis); } if (s.fasil) cevapYaz(s.fasil, bildi); if (s.kimlik) gorulenYaz(k, s.kimlik, bildi);
        for (const d of sec.children) { d.disabled = true; if (d.dataset.deger === s.dogru) { d.classList.add('dogru'); d.append(el('em', 'Doğru cevap')); } else if (d === b) { d.classList.add('yanlis'); d.append(el('em', 'Senin seçimin')); } }
        sonuc.append(el('strong', bildi ? 'Doğru' + (seri > 2 ? ', üst üste ' + seri : '') : 'Yanlış')); s.aciklama(sonuc);
        const ileri = dugme(i + 1 < sorular.length ? 'Sonraki' : 'Sonucu gör', () => { i++; goster(); }, 'primary'); sonuc.append(ileri);
        $('durum').textContent = 'Soru ' + (i + 1) + ' / ' + sorular.length + ' · ' + puan + ' doğru'; ileri.focus();
      });
      b.dataset.deger = x.deger; if (x.gorsel) { b.classList.add('gorselli'); b.append(gorsel(x.gorsel)); } b.append(el('strong', x.ust)); if (x.alt) b.append(el('span', x.alt)); sec.append(b);
    }
    $('alan').replaceChildren(...[s.not && el('p', s.not, 'muted'), soruBasi(h, s.gorsel), sec, sonuc].filter(Boolean)); if (i) h.focus();
  };
  goster();
}

const belgeBagi = (i, m, yazi) => { const a = el('a', yazi); a.href = '../mevzuat/#belge=' + encodeURIComponent(i) + (m ? '&m=' + encodeURIComponent(m) : ''); a.target = '_blank'; a.rel = 'noopener'; return a; };
/** Maddeden birebir alıntı ve o maddenin Mevzuat sayfasındaki yeri. */
function dayanakYaz(k, s) {
  k.append(el('blockquote', '“…' + s.alinti + '…”'));
  const p = el('p'); p.append(belgeBagi(s.belge, s.madde, alintiAdi(s.belge) + (s.madde ? ' m.' + s.madde : ''))); k.append(p);
}
/** Konu seçimi: -1 karışık. havuz(konu) → sorular */
function konuSec(oyun, giris, konular, havuz, kimlik, oyna) {
  const bilinen = new Set(gorulenler()[oyun]), kutu = el('div', '', 'secenekler konular');
  kutu.append(...[-1, ...konular.keys()].map(i => {
    const h = havuz(i), b = dugme('', () => oyna(i)); b.dataset.konu = i;
    b.append(el('strong', i < 0 ? 'Karışık' : konular[i]), el('span', h.length + ' soru · ' + h.filter(x => bilinen.has(kimlik(x))).length + ' bildiğin')); return b;
  }));
  $('alan').replaceChildren(el('p', giris), kutu);
}
/** Önce belge, sonra bölüm seçilir. Bölüm adının altında madde aralığı yazar. */
async function tekAc(gecerli) {
  const bankalar = await Promise.all(MADDE_MADDE.map(i => getir('mevzuat-soru/' + i + '.json'))); if (!gecerli()) return;
  const havuzlar = bankalar.map(bankaSorulari), kimlik = x => x.kimlik;
  const oyna = havuz => secmeli('tek', maddeMaddeSorulari(havuz, 10, Math.random, gorulenler().tek), s => ({
    kimlik: s.kimlik, baslik: s.soru, dogru: s.dogru, not: BELGE_ADI[s.belge] + ' m.' + s.madde, yanlis: { metin: s.soru + ' ' + s.dogru + '.', belge: s.belge, madde: s.madde },
    secenekler: s.secenekler.map(x => ({ deger: x, ust: x })), aciklama: k => dayanakYaz(k, s) }));
  const belgeSec = () => konuSec('tek', 'Her maddeden bir soru, her tur en çok 10 soru. Bilmediklerin yeniden gelir. Hangisinden soralım?', MADDE_MADDE.map(i => BELGE_ADI[i]), i => i < 0 ? havuzlar.flat() : havuzlar[i], kimlik, i => i < 0 ? oyna(havuzlar.flat()) : bolumSec(i));
  const bolumSec = i => {
    const havuz = b => b < 0 ? havuzlar[i] : havuzlar[i].filter(x => x.bolum === b), aralik = (b, n) => { const h = havuz(n); return h.length ? b.ad + ' (m.' + h[0].madde + '–' + h.at(-1).madde + ')' : b.ad; };
    konuSec('tek', BELGE_ADI[MADDE_MADDE[i]] + ': bölüm seç.', bankalar[i].bolumler.map(aralik), havuz, kimlik, b => oyna(havuz(b)));
    const tus = el('div', '', 'buttons'); tus.append(dugme('Kanun veya Yönetmelik seç', belgeSec)); $('alan').append(tus); $('alan').querySelector('.konular button').focus();
  };
  belgeSec();
}
/** Rejim ve genelge oyunları: konu seçilir; cevabın altında kısa bilgi, belgeden alıntı ve bağlantı. */
async function konuluAc(oyun, giris, gecerli) {
  const banka = await getir('mevzuat-soru/' + oyun + '.json' + (oyun === 'genelge' ? '?v=navlun-2024-23' : '')); if (!gecerli()) return;
  const hepsi = konuluSorular(banka), havuz = i => i < 0 ? hepsi : hepsi.filter(x => x.konu === i);
  konuSec(oyun, 'Her tur en çok 10 soru. Bilmediklerin yeniden gelir. ' + giris, banka.konular.map(k => k.ad), havuz, x => x.kimlik, konu => secmeli(oyun, maddeMaddeSorulari(havuz(konu), 10, Math.random, gorulenler()[oyun]), s => {
    const ogren = s.soru + ' ' + s.dogru + '. ' + s.bilgi;
    return { kimlik: s.kimlik, baslik: s.soru, dogru: s.dogru, not: banka.konular[s.konu].ad, ogren, yanlis: { metin: ogren, belge: s.belge, madde: s.madde },
      secenekler: s.secenekler.map(x => ({ deger: x, ust: x })), aciklama: k => { k.append(el('p', s.bilgi)); dayanakYaz(k, s); } };
  }));
}
/** Seçeneğin altındaki madde, kısaltmasız: “GK m.234/1-b” → “Gümrük Kanunu m.234/1-b”. */
const maddeAdi = e => e.replace(/^(GK|KMK|Karar) /, (_, k) => BELGE_ADI[{ GK: '1.5.4458', KMK: '1.5.5607', Karar: '20.5.200915481' }[k]] + ' ');
function maddeAc() {
  konuSec('madde', 'Her tur en çok 10 olay. Bilmediklerin yeniden gelir. Konu seç:', MADDE_KONULARI, maddeHavuzu, x => x.olay, konu => secmeli('madde', maddeSorulari(10, Math.random, konu, gorulenler().madde), s => ({
    kimlik: s.olay, baslik: s.olay, dogru: s.dogru[0], not: MADDE_KONULARI[s.konu], yanlis: { metin: s.olay + ' ' + s.dogru[1] + ' (' + maddeAdi(s.dogru[0]) + ').', belge: s.belge, madde: s.madde },
    secenekler: s.secenekler.map(([m, sonuc]) => ({ deger: m, ust: sonuc, alt: maddeAdi(m) })), aciklama: k => { k.append(el('p', s.neden)); dayanakYaz(k, s); } })));
}
function sureAc() {
  konuSec('sure', 'Her tur en çok 10 soru. Bilmediklerin yeniden gelir. Konu seç:', SURE_GRUPLARI, sureHavuzu, x => x.soru, grup => secmeli('sure', sureSorulari(10, Math.random, grup, gorulenler().sure), s => ({
    kimlik: s.soru, baslik: s.soru, dogru: s.dogru, yanlis: { metin: s.soru + ' ' + s.dogru + '.', belge: s.belge, madde: s.madde },
    secenekler: s.secenekler.map(x => ({ deger: x, ust: x })), aciklama: k => dayanakYaz(k, s) })));
}
async function dayanakAc(gecerli) {
  const [dizin, iliski] = await Promise.all([getir('mevzuat/dizin.json'), getir('mevzuat/iliski.json')]); if (!gecerli()) return;
  secmeli('dayanak', dayanakSorulari(dayanakHavuzu(dizin, iliski), 10, Math.random, gorulenler().dayanak), s => ({
    kimlik: s.belge.i, baslik: s.belge.a, dogru: s.dogru, not: 'Bu belge aşağıdakilerden hangisine dayanıyor?', yanlis: { metin: s.belge.a + ': ' + s.secenekler.find(x => x.i === s.dogru).ad, belge: s.belge.i },
    secenekler: s.secenekler.map(x => ({ deger: x.i, ust: x.ad, alt: x.tur })),
    aciklama: k => { k.append(el('p', 'Belgenin yazılı dayanakları: ' + s.dayanaklar.map(b => b.a).join('; ') + '.')); const p = el('p'); p.append(belgeBagi(s.belge.i, '', 'Belgeyi ve bağlarını aç')); k.append(p); } }));
}

const hareketsiz = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
/** Üç boyutlu nöbet. Sahne açılamazsa (WebGL yoksa) sorular sahnesiz sürer. */
async function nobetAc(gecerli) {
  const [rejim, genelge, pozisyon, sahneKaynak] = await Promise.all([getir('mevzuat-soru/rejim.json'), getir('mevzuat-soru/genelge.json'), getir('oyun-pozisyon.json'), import('./3d/sahne.js').catch(() => null)]); if (!gecerli()) return;
  const sorular = nobetSorulari({ rejim, genelge }, Math.random, gorulenler().nobet), azalt = hareketsiz();
  const kap = el('div', '', 'sahne'), kalan = el('p', '', 'sahne-hak'), sayac = el('p', '', 'sahne-sayac'), balon = el('div', '', 'balon'); let sahne = null, i = 0, gecen = 0, hak = HAK, seri = 0; const yanlislar = [], bilinenler = [];
  document.body.classList.add('sahnede'); kap.append(sayac, kalan); $('alan').replaceChildren(kap, balon);
  try { sahne = sahneKaynak.sahneKur(kap, { azalt }); birak = () => sahne.kapat(); } catch { kap.classList.add('bos'); }
  const yaz = () => { sayac.textContent = gecen + ' geçiş' + (seri > 2 ? ' · üst üste ' + seri : ''); kalan.textContent = '●'.repeat(hak) + '○'.repeat(HAK - hak); kalan.setAttribute('aria-label', hak + ' hak kaldı'); kalan.setAttribute('role', 'img'); $('durum').textContent = gecen + ' geçiş, ' + hak + ' hak kaldı'; };
  const goster = () => {
    if (!hak || i >= sorular.length) { bitir('nobet', gecen, nobetAdi(gecen) + ': ' + gecen + ' geçiş', yanlislar, bilinenler); return; }
    const s = sorular[i++], h = el('h3', s.soru, 'soru'), sec = el('div', '', 'secenekler'), sonuc = el('div', '', 'cevap'); h.tabIndex = -1; sonuc.setAttribute('role', 'status'); yaz();
    sahne?.vakit(gecen / 20); sahne?.gel(s.maskot, Math.min(5, s.soru.length / 32));
    for (const x of s.secenekler) {
      const b = dugme('', () => {
        const bildi = x === s.dogru, tam = s.soru + ' ' + s.dogru + '. ' + s.bilgi; gorulenYaz('nobet', s.kimlik, bildi); if (s.pozisyon) cevapYaz(s.dogru.slice(0, 2), bildi);
        if (bildi) { gecen++; seri++; bilinenler.push(tam); } else { hak--; seri = 0; yanlislar.push({ metin: tam, belge: s.belge, madde: s.madde }); }
        for (const d of sec.children) { d.disabled = true; if (d.dataset.deger === s.dogru) { d.classList.add('dogru'); d.append(el('em', 'Doğru cevap')); } else if (d === b) { d.classList.add('yanlis'); d.append(el('em', 'Senin seçimin')); } }
        sahne?.tepki(bildi); yaz(); const ileri = dugme(hak ? 'Sıradaki gelsin' : 'Nöbeti bitir', goster, 'primary');
        sonuc.append(el('strong', bildi ? 'Geçebilir!' : 'Olmadı, geri döndü')); if (s.bilgi) sonuc.append(el('p', s.bilgi)); if (s.belge) dayanakYaz(sonuc, s); else sonuc.append(el('p', 'Dayanak: ' + s.dayanak, 'muted'));
        sonuc.prepend(ileri); ileri.focus({ preventScroll: true });
      });
      b.dataset.deger = x; b.append(el('strong', x)); if (s.pozisyon) b.append(el('span', kisalt(pozisyon[x.replace('.', '')], 90))); sec.append(b);
    }
    balon.replaceChildren(el('p', SORANLAR[s.maskot], 'soran'), soruBasi(h, s.gorsel), sec, sonuc); balon.classList.remove('yeni'); void balon.offsetWidth; balon.classList.add('yeni');
    if (i > 1) { h.focus({ preventScroll: true }); kap.scrollIntoView({ block: 'start', behavior: azalt ? 'auto' : 'smooth' }); }
  };
  goster();
}
const RONTGEN_SURE = 25;
/** Bavul Röntgeni kendi dosyasındadır. */
async function xrayAc(gecerli) {
  const [pozisyon, m] = await Promise.all([getir('oyun-pozisyon.json').catch(() => ({})), import('./xray.js')]); if (!gecerli()) return;
  document.body.classList.add('sahnede', 'xrayde');
  m.xrayKur({ alan: $('alan'), durum: $('durum'), pozisyon, el, dugme, gorsel, hareketsiz, muafiyet: () => basla('muafiyet'), menu: () => menu('rontgen'), birak: f => { birak = f; } });
}
/** Muafiyet Turu (Bavul Röntgeni içinden açılır): muafiyetin dışında kalan eşyaya dokunulur. Süre isteğe bağlıdır. */
function rontgenAc() {
  document.body.classList.add('sahnede'); const giris = el('p', 'On bavul geçecek. Etiketlerdeki miktarlara bak: muafiyet sınırını aşan eşya varsa ona dokun, yoksa “Bavul temiz” de. Yolcunun yaşına dikkat et.'), tus = el('div', '', 'buttons');
  if (!hareketsiz()) tus.append(dugme('Süreli oyna (' + RONTGEN_SURE + ' saniye)', () => oyna(true), 'primary')); tus.append(dugme('Süresiz oyna', () => oyna(false))); $('alan').replaceChildren(giris, tus);
  const oyna = sureli => {
    const liste = bavullar(); let i = 0, puan = 0; const yanlislar = [], bilinenler = [];
    const goster = () => {
      if (i >= liste.length) { bitir('muafiyet', puan, puan + ' / ' + liste.length + ' doğru', yanlislar, bilinenler); return; }
      const b = liste[i], h = el('h3', b.yas + ' yaşındaki yolcunun bavulu', 'soru'), bant = el('div', '', 'bant'), bavul = el('div', '', 'bavul'), sonuc = el('div', '', 'cevap'), cubuk = el('div', '', 'sure'), temiz = dugme('Bavul temiz', () => sec('temiz'), 'temiz'); let bitti = false, sayac = 0;
      h.tabIndex = -1; sonuc.setAttribute('role', 'status'); $('durum').textContent = 'Bavul ' + (i + 1) + ' / ' + liste.length + ' · ' + puan + ' doğru';
      const sec = secim => {
        if (bitti) return; bitti = true; clearTimeout(sayac); birak = null; cubuk.classList.add('dur');
        const bildi = secim === b.dogru, suclu = b.esya.find(x => x.ek9 === b.dogru), ders = suclu ? suclu.metin : 'Bavul temizdi, bütün miktarlar sınırın içindeydi.'; if (bildi) puan++;
        const ozet = b.yas + ' yaşındaki yolcu, ' + (suclu ? suclu.ad.toLocaleLowerCase('tr') + ' ' + suclu.yazi : 'altı eşya') + '. ' + ders; if (bildi) bilinenler.push(ozet); else yanlislar.push({ metin: ozet, belge: '20.5.200915481', madde: '58' });
        for (const d of [...bavul.children, temiz]) { d.disabled = true; if (d.dataset.deger === b.dogru) d.classList.add('dogru'); else if (d.dataset.deger === secim) d.classList.add('yanlis'); }
        sonuc.append(el('strong', bildi ? 'Doğru' : secim ? 'Yanlış' : 'Süre doldu'), el('p', ders)); const p = el('p'); p.append(belgeBagi('20.5.200915481', '58', '2009/15481 sayılı Karar m.58 ve Ek-9')); sonuc.append(p);
        const ileri = dugme(i + 1 < liste.length ? 'Sıradaki bavul' : 'Sonucu gör', () => { i++; goster(); }, 'primary'); sonuc.append(ileri); $('durum').textContent = 'Bavul ' + (i + 1) + ' / ' + liste.length + ' · ' + puan + ' doğru'; ileri.focus({ preventScroll: true }); ileri.scrollIntoView({ block: 'nearest' });
      };
      b.esya.forEach((x, n) => { const d = dugme('', () => sec(x.ek9), 'r-esya r-' + x.renk); d.dataset.deger = x.ek9; d.style.setProperty('--don', [-9, 7, -4, 10, -7, 5][n] + 'deg'); d.append(gorsel(x.gorsel), el('strong', x.ad), el('span', x.yazi)); bavul.append(d); });
      temiz.dataset.deger = 'temiz'; bant.append(bavul); $('alan').replaceChildren(...[h, sureli && cubuk, bant, temiz, sonuc].filter(Boolean)); if (i) h.focus({ preventScroll: true });
      if (sureli) { cubuk.style.setProperty('--sure', RONTGEN_SURE + 's'); sayac = setTimeout(() => sec(''), RONTGEN_SURE * 1000); birak = () => clearTimeout(sayac); }
    };
    goster();
  };
}

/** GTİP Arena kendi dosyasındadır; ortak parçalar buradan verilir. */
async function arenaAc(gecerli) {
  const [pozisyon, m] = await Promise.all([getir('oyun-pozisyon.json'), import('./arena.js')]); if (!gecerli()) return;
  document.body.classList.add('arenada');
  m.arenaKur({ alan: $('alan'), durum: $('durum'), pozisyon, el, dugme, gorsel, belgeBagi, hareketsiz, bugunkuOyun: () => basla('arena'), menu: () => menu('arena'), birak: f => { birak = f; } });
}

async function gtipAc(gecerli, fasillar = []) {
  const metin = await getir('oyun-pozisyon.json'); if (!gecerli()) return;
  const oyna = zor => secmeli('gtip', gtipSorulari(10, Math.random, fasillar, Object.keys(metin), gorulenler().gtip), s => ({
    fasil: s.dogru.slice(0, 2), kimlik: s.no,
    baslik: s.soru, gorsel: s.gorsel, dogru: s.dogru, not: 'Bu eşya hangi pozisyonda?', yanlis: { metin: s.soru + ': ' + noktali4(s.dogru), gtip: s.gtip },
    secenekler: s.secenekler.map(k => ({ deger: k, ust: noktali4(k), alt: zor ? '' : kisalt(metin[k]) })),
    aciklama: k => k.append(el('p', noktali4(s.dogru) + ' · ' + metin[s.dogru]), el('p', 'Listedeki 12 haneli kod: ' + s.gtip, 'muted')) }));
  const tus = el('div', '', 'buttons'); tus.append(dugme('Tanımlı', () => oyna(false), 'primary'), dugme('Yalnız kod (zor)', () => oyna(true)));
  $('alan').replaceChildren(el('p', (fasillar.length ? 'Önce zayıf fasıllarından: ' + fasillar.join(', ') + '. ' : '') + '10 eşya. Seçeneklerde pozisyon metni görünsün mü?'), tus);
}
async function ayrimAc(gecerli) {
  const metin = await getir('oyun-pozisyon.json'); if (!gecerli()) return;
  const oyna = konu => secmeli('ayrim', ayrimSorulari(10, Math.random, konu, gorulenler().ayrim), s => ({
    fasil: s.dogru.slice(0, 2), kimlik: s.esya,
    baslik: s.esya, gorsel: s.gorsel, dogru: s.dogru, not: 'Bu eşya iki pozisyondan hangisine girer?', yanlis: { metin: s.esya + ': ' + noktali4(s.dogru) },
    secenekler: s.secenekler.map(k => ({ deger: k, ust: noktali4(k), alt: kisalt(metin[k]) })),
    aciklama: k => {
      k.append(el('p', s.neden)); if (s.olsaydi) k.append(el('p', s.olsaydi, 'olsaydi'));
      k.append(el('p', 'Dayanak: ' + s.dayanak + (s.alinti ? ' (“…' + s.alinti + '…”)' : ''), 'muted'));
      if (s.kaynaklar) { const p = el('p'); s.kaynaklar.forEach(([ad, url], n) => { const a = el('a', ad); a.href = url; a.target = '_blank'; a.rel = 'noopener'; if (n) p.append(' · '); p.append(a); }); k.append(p); }
    } }));
  const bilinen = new Set(gorulenler().ayrim), kutu = el('div', '', 'secenekler konular');
  kutu.append(...[-1, ...KONULAR.keys()].map(i => {
    const h = ayrimHavuzu(i), b = dugme('', () => oyna(i)); b.dataset.konu = i;
    b.append(el('strong', i < 0 ? 'Karışık' : KONULAR[i][0]), el('span', h.length + ' soru · ' + h.filter(x => bilinen.has(x.esya)).length + ' bildiğin')); return b;
  }));
  $('alan').replaceChildren(el('p', 'Her tur 10 soru. Bilmediklerin yeniden gelir, bildiklerin sona kalır. Konu seç:'), kutu);
}
function vergiAc() {
  const sorular = validDate(bugun) ? vergiSorulari(bugun) : [];
  if (!sorular.length) { $('alan').replaceChildren(el('p', 'Bugünün tarihi için doğrulanmış vergi oranı yok; bu oyun şimdilik kapalı.')); return; }
  secmeli('vergi', sorular, s => ({
    baslik: 'Hangisinin vergisi daha çok?', dogru: s.dogru, not: 'İki eşyanın da kıymeti ' + asTl(BigInt(DUELLO_KIYMET) * 100n) + ' TL (CIF), Diğer Ülkeler oranı.',
    yanlis: { metin: s.secenekler.map(x => x.ad + ' ' + asTl(x.vergi) + ' TL').join(' · ') },
    secenekler: s.secenekler.map(x => ({ deger: x.gtip + x.ad, ust: x.ad, alt: 'GTİP ' + x.gtip, gorsel: x.gorsel })),
    aciklama: k => k.append(...s.secenekler.map(x => el('p', x.ad + ': ' + asTl(x.vergi) + ' TL (' + (x.satirlar.join(', ') || 'vergi yok') + ')'))) }));
}
async function fasilAc(gecerli) {
  const genel = await getir('genel.json'); if (!gecerli()) return;
  const kartlar = fasilKartlari(genel); let secili = null, hamle = 0, kalan = kartlar.length / 2;
  const durum = m => { $('durum').textContent = hamle + ' hamle · ' + kalan + ' çift kaldı' + (m ? ' · ' + m : ''); };
  const sutun = t => { const d = el('div', '', 'sutun ' + t); d.append(...kartlar.filter(x => x.tur === t).map(x => {
    const b = dugme(x.metin, () => {
      if (!secili || secili.x.tur === x.tur) { secili?.b.setAttribute('aria-pressed', 'false'); secili = secili?.b === b ? null : { b, x }; b.setAttribute('aria-pressed', String(Boolean(secili))); return; }
      const once = secili; secili = null; hamle++; once.b.setAttribute('aria-pressed', 'false');
      if (once.x.no === x.no) { for (const y of [once.b, b]) { y.disabled = true; y.classList.add('dogru'); } kalan--; durum('Fasıl ' + x.no + ' eşleşti'); if (!kalan) bitir('fasil', hamle, hamle + ' hamlede bitti'); }
      else { for (const y of [once.b, b]) { y.classList.remove('salla'); void y.offsetWidth; y.classList.add('salla'); } durum('Eşleşmedi'); }
    }, 'kart'); b.setAttribute('aria-pressed', 'false'); if (x.tur === 'no') b.setAttribute('aria-label', 'Fasıl ' + x.no); return b; })); return d; };
  const alan = el('div', '', 'eslestirme'); alan.append(sutun('no'), sutun('ad'));
  $('alan').replaceChildren(el('p', 'Bir numara, bir başlık seç.', 'muted'), alan); durum();
}
async function yapbozAc(gecerli) {
  const TOPLAM = 5, adaylar = yapbozAdaylari(Math.random, gorulenler().yapboz).reverse(), yanlislar = []; let n = 0, temiz = 0;
  const sonraki = async () => {
    if (n >= TOPLAM) { bitir('yapboz', temiz, temiz + ' / ' + TOPLAM + ' yapboz hatasız', yanlislar); return; }
    let y = null; while (!y && adaylar.length) { const e = adaylar.pop(), agac = await getir('agac/' + e.gtip.slice(0, 2) + '.json'); if (!gecerli()) return; y = yapboz(agac, e); }
    if (!y) return;
    // Seçenekler hep aynı yerde durur; kurulan yol onların altında uzar.
    let adim = 0, hata = 0; const h = el('h3', y.ad, 'soru'), kod = el('p', '', 'kod'), sor = el('p', '', 'muted'), sec = el('div', '', 'secenekler tek'), sonuc = el('div', '', 'cevap'), yolAd = el('h4', 'Kurduğun yol'), yol = el('ol', '', 'yol');
    h.tabIndex = -1; sor.tabIndex = -1; sonuc.setAttribute('role', 'status'); yolAd.hidden = true;
    const durum = m => { $('durum').textContent = 'Yapboz ' + (n + 1) + ' / ' + TOPLAM + ' · ' + hata + ' hata' + (m ? ' · ' + m : ''); };
    const yerlestir = a => { const li = el('li'); li.append(el('strong', kodIskeleti(a.kod).replace(/[.·]+$/, '')), el('span', kisalt(a.metin, 160))); yol.append(li); yolAd.hidden = false; adim++; };
    const goster = odakla => {
      while (adim < y.adimlar.length && y.adimlar[adim].secenekler.length < 2) yerlestir(y.adimlar[adim]); // Tek satırlı basamakta seçecek bir şey yok.
      const bitti = adim >= y.adimlar.length; kod.textContent = kodIskeleti(adim ? y.adimlar[adim - 1].kod : y.gtip.slice(0, 2));
      if (bitti) {
        cevapYaz(y.gtip.slice(0, 2), !hata); gorulenYaz('yapboz', y.no, !hata);
        if (!hata) temiz++; else yanlislar.push({ metin: y.ad + ': ' + y.gtip, gtip: y.gtip });
        n++; const ileri = dugme(n < TOPLAM ? 'Sonraki yapboz' : 'Sonucu gör', sonraki, 'primary');
        sor.remove(); sec.remove(); sonuc.append(el('strong', hata ? 'Kod tamam, ' + hata + ' hatayla' : 'Kod tamam, hatasız'), ileri); durum(); ileri.focus(); return;
      }
      sor.textContent = adim ? 'Sıradaki basamak: hangi satır?' : 'Önce pozisyon: hangi satır?';
      sec.replaceChildren(...y.adimlar[adim].secenekler.map(x => { const b = dugme(kisalt(x.metin, 160), () => {
        if (x.dogru) { yerlestir(y.adimlar[adim]); durum('Doğru'); goster(true); return; }
        hata++; b.disabled = true; b.classList.add('yanlis', 'salla'); b.append(el('em', 'Bu satır değil')); durum('Yeniden dene'); sor.focus({ preventScroll: true });
      }); return b; }));
      if (odakla) sor.focus({ preventScroll: true });
    };
    $('alan').replaceChildren(soruBasi(h, y.gorsel), kod, sor, sec, sonuc, yolAd, yol); durum(); goster(); if (n) h.focus();
  };
  if (gecerli()) await sonraki();
}
menu();
if (location.hash === '#mevzuat') $('mevzuat').scrollIntoView();
