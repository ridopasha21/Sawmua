// SAWMUA İngilizce: Pre-A1–C1 genel yol ve mesleki yol. Bütün kayıt bu tarayıcıda kalır; sayfa hiçbir yere veri göndermez.
import * as E from '../modules/ingilizce.js';
import { Calar, ingilizceSes, mikrofonVar, tanimaDurumu, tanimaIndir } from '../modules/ingilizce-ses.js';
import { HAZIR, KAYNAK, MESLEKI, SEVIYELER, UNITELER, uniteBul } from '../data/ingilizce/mufredat.js';
import { calistir, cubuk, dugme, bag, el, en, kutu, metinDil, sesDugmesi, tarihTr } from './bilesen.js';
import { DERSLER, dinleyici, hizSecici, kelimeKarti, ozDegerlendir, soyle, transkript, yaziGorevi } from './dersler.js';

const ekran = document.getElementById('ekran'), uyari = document.getElementById('kayit-uyari'), bildirim = document.getElementById('bildirim');
const gunBicimi = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }), VERI = new URL('../data/ingilizce/', import.meta.url);
const C = { d: E.durumOku(), gun: () => gunBicimi.format(new Date()), kaydet() { uyari.hidden = E.durumYaz(C.d); }, tanima: 'sorulmadi', mikrofonsuz: false, adresler: [], birak: null, gezi: 0,
  bildir(m) { bildirim.textContent = m; bildirim.hidden = !m; if (m) bildirim.scrollIntoView({ block: 'nearest' }); } };
C.calar = new Calar({ ses: Object.assign(new Audio(), { preload: 'auto' }), synth: globalThis.speechSynthesis, Soz: globalThis.SpeechSynthesisUtterance, al: y => fetch(new URL(y, VERI)).then(r => { if (!r.ok) throw new Error(y); return r; }) });
globalThis.speechSynthesis?.getVoices();
// Cihazda tanıma kendiliğinden sorgulanmaz: bazı Chromium sürümlerinde sorgunun kendisi sayfayı çökertiyor (02.01.2027, Chromium 159). Kişi Ayarlar’dan dener; deneme sırasında çökerse işaret “deneniyor” kalır ve özellik bir daha açılmaz.
const TANIMA = 'sawmua-ingilizce-tanima', tanimaYaz = x => { C.tanima = x; try { localStorage.setItem(TANIMA, x); } catch { /* gizli pencere */ } };
try { const x = localStorage.getItem(TANIMA); C.tanima = x === 'hazir' || x === 'indirilebilir' ? x : x === 'deneniyor' ? 'sorunlu' : x === 'yok' ? 'yok' : 'sorulmadi'; } catch { /* gizli pencere */ }
async function tanimaDene() { tanimaYaz('deneniyor'); tanimaYaz(await tanimaDurumu()); if (C.tanima === 'iniyor') C.tanima = 'indirilebilir'; }

const uniteler = new Map(), uniteAl = id => { if (!uniteler.has(id)) uniteler.set(id, import(`../data/ingilizce/uniteler/${id}.js`).then(m => m.default).catch(e => { uniteler.delete(id); throw e; })); return uniteler.get(id); };
const seviyeAdi = id => SEVIYELER.find(s => s.id === id)?.ad ?? '', uniteAdi = id => uniteBul(id)?.ad ?? (id.endsWith('-son') ? seviyeAdi(id.split('-')[0]) + ' değerlendirmesi' : id);
const baslik = (ad, alt = '', geri = ['#/', 'İngilizce']) => [geri ? bag('‹ ' + geri[1], geri[0], 'in-geri-bag') : '', kutu('header', 'hero', el('h1', ad), alt ? el('p', alt, 'muted') : null)];
const panel = (b, ...c) => kutu('section', 'panel', b ? el('h2', b) : null, ...c);
const koy = (...c) => { ekran.replaceChildren(...c.flat().filter(Boolean)); };
const eylem = (ad, href, ana = false) => bag(ad, href, 'action' + (ana ? ' tus-ana' : ''));

// ---- Ana ekran
function tanisma() {
  const dk = kutu('div', 'in-secenek', ...[10, 20, 30].map(n => { const b = dugme(n + ' dakika', () => { C.d.hedef.dk = n; C.kaydet(); [...dk.children].forEach(x => x.setAttribute('aria-pressed', String(x === b))); }); b.setAttribute('aria-pressed', String(C.d.hedef.dk === n)); return b; }));
  const basla = s => { C.d.seviye = s; C.kaydet(); yonlen(); };
  koy(kutu('header', 'hero', el('h1', 'İngilizce'), el('p', 'Sıfırdan başlayıp okuma, dinleme, konuşma ve yazmayı birlikte geliştirirsin. Dersler 3–6 dakikalık parçalardır; vardiya arasında kaldığın yerden sürdürürsün.', 'muted')),
    panel('Günde ne kadar çalışmak istersin?', dk, el('p', 'Sonra değiştirebilirsin.', 'muted')),
    panel('Nereden başlayalım?', kutu('div', 'in-baslangic', kutu('div', '', el('strong', 'Seviyemi bulayım'), el('p', '5–15 dakika. Zorlandığın yerde kendiliğinden durur.', 'muted'), eylem('Teste başla', '#/test', true)), kutu('div', '', el('strong', 'Sıfırdan başlayacağım'), el('p', 'Alfabe, selam ve sayılardan başlarsın.', 'muted'), dugme('Pre-A1’den başla', () => basla('pa1'))), kutu('div', '', el('strong', 'Temelim var'), el('p', 'Kendini tanıtma ve günlük konuşmadan başlarsın.', 'muted'), dugme('A1’den başla', () => basla('a1'))))), durumPaneli());
}
const durumPaneli = () => panel('Neler hazır?', el('p', `Bu bir pilot sürüm. Pre-A1’in ${E.seviyeDurumu('pa1').hazir} ünitesi ile seviye sonu değerlendirmesi ve A1’in ilk ${E.seviyeDurumu('a1').hazir} ünitesi hazır (A1 toplam ${E.seviyeDurumu('a1').toplam}). Mesleki yolda ${MESLEKI.filter(m => HAZIR.includes(m.id)).length} ünite var. A2, B1, B2 ve C1’in yalnız müfredatı yazıldı; dersleri hazırlanıyor.`), kutu('div', 'in-dugmeler', eylem('Müfredatın tamamı', '#/dersler')));
function anaEkran() {
  const { d } = C, gun = C.gun(); if (!d.seviye) return tanisma();
  const h = E.haftaDurumu(d, gun), gelen = E.gelenKartlar(d, gun).length, yanlis = Object.keys(d.yanlis).length, planAlani = el('div');
  let dk = d.hedef.dk; const plan = () => {
    const P = E.gunlukPlan(d, dk, gun), t = P.reduce((a, x) => a + x.dk, 0), sec = kutu('div', 'in-secenek', ...[10, 20, 30].map(n => { const b = dugme(n + ' dk', () => { dk = n; plan(); planAlani.querySelector(`[data-dk="${n}"]`)?.focus(); }); b.dataset.dk = n; b.setAttribute('aria-pressed', String(n === dk)); return b; })); sec.setAttribute('role', 'group'); sec.setAttribute('aria-label', 'Bugün ayıracağın süre');
    planAlani.replaceChildren(sec, P.length ? kutu('ol', 'in-plan', ...P.map(x => kutu('li', '', bag(x.ad, x.yol), el('small', `${x.dk} dk · ${x.neden}`)))) : el('p', 'Hazır derslerin hepsini bitirdin. Tekrar günü gelen kelime olunca burada görünür; bu arada Mesleki yola ya da yanlışlarına bakabilirsin.'),
      P.length ? kutu('div', 'in-dugmeler', eylem(d.sure[gun] ? 'Kaldığın yerden sürdür' : 'Başla', P[0].yol, true), el('small', `Toplam yaklaşık ${t} dakika`)) : null); };
  plan();
  const kart = (ad, alt, yol, rozet = 0) => { const a = kutu('a', 'panel in-bolum', el('strong', ad), el('small', alt), rozet ? el('b', String(rozet), 'in-rozet') : null); a.href = yol; return a; };
  koy(kutu('header', 'hero', el('h1', 'İngilizce'), el('p', `${seviyeAdi(d.seviye)} yolundasın.`, 'muted')),
    panel('Bugünün dersi', planAlani),
    panel('Haftalık hedefim', kutu('p', '', el('strong', `${h.toplam} / ${h.hedef} dakika`), ` · ${h.calisilan} gün çalıştın`), cubuk(h.oran, 'Haftalık hedef'), kutu('ol', 'in-hafta', ...h.gunler.map((g, i) => { const li = el('li', ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'][i], h.dk[i] ? 'dolu' : g === gun ? 'bugun' : ''); li.title = `${tarihTr(g)}: ${Math.round(h.dk[i])} dakika`; return li; })), el('p', 'Hedef haftalıktır; günlerini vardiyana göre dağıt.', 'muted')),
    kutu('nav', 'in-bolumler', kart('Derslerim', 'Seviye seviye müfredat', '#/dersler'), kart('Gümrük İngilizcesi', 'Mesleki yol', '#/mesleki'), kart('Tekrar zamanı gelenler', gelen ? `${gelen} kelime bekliyor` : 'Bugün tekrar yok', '#/tekrar', gelen), kart('Kelime defterim', `${Object.keys(d.kart).length} kelime`, '#/kelimeler'), kart('Yanlışlarım', yanlis ? `${yanlis} soru` : 'Defter boş', '#/yanlis', yanlis), kart('Seviyem ve becerilerim', 'Dört beceri ayrı ayrı', '#/seviyem'), kart('Ayarlar ve yedek', 'Hedef, ses, çevrimdışı', '#/ayarlar')));
}

// ---- Müfredat
const uniteSatiri = u => { const hazir = HAZIR.includes(u.id), n = E.biten(C.d, u.id), ic = [kutu('span', 'in-unite-ad', el('strong', u.ad), el('small', u.hedef)), el('small', hazir ? n === E.ADIMLAR.length ? 'Bitti' : `${n}/${E.ADIMLAR.length}` : 'Hazırlanıyor', 'in-unite-durum')]; if (!hazir) return kutu('li', 'kapali', kutu('details', '', kutu('summary', '', ...ic), uniteAyrinti(u))); const a = kutu('a', '', ...ic); a.href = '#/ders/' + u.id; return kutu('li', n === E.ADIMLAR.length ? 'bitti' : '', a); };
const uniteAyrinti = u => kutu('dl', 'in-ayrinti', ...[['Dil bilgisi', u.dil], ['Kelime alanı', u.kelime], ['Telaffuz', u.ses], ['Okuma', u.oku], ['Dinleme', u.dinle], ['Konuşma', u.konus], ['Yazma', u.yaz], ['Terim kaynağı', u.kaynak]].filter(x => x[1]).map(([a, b]) => kutu('div', '', el('dt', a), metinDil(b, 'dd'))));
function dersler() {
  const durum = { tamam: 'Dersler hazır', kismen: 'Bir bölümü hazır', yok: 'Yalnız müfredat hazır' };
  koy(baslik('Derslerim', 'Her seviyede ölçülebilir hedefler, yedi adımlı üniteler ve seviye sonu değerlendirmesi bulunur.'), ...SEVIYELER.map(s => {
    const x = E.seviyeDurumu(s.id), L = UNITELER.filter(u => u.seviye === s.id), b = kutu('details', 'panel in-seviye', kutu('summary', '', el('strong', s.ad), kutu('span', '', el('span', s.ozet), el('small', `${durum[x.durum]} · ${x.hazir}/${x.toplam} ünite`))), kutu('dl', 'in-ayrinti', ...Object.entries(s.hedef).map(([k, h]) => kutu('div', '', el('dt', { okuma: 'Okuma', dinleme: 'Dinleme', konusma: 'Konuşma', yazma: 'Yazma' }[k]), el('dd', h))), kutu('div', '', el('dt', 'Türkçe desteği'), el('dd', s.turkce)), kutu('div', '', el('dt', 'Seviye sonu'), el('dd', s.son))), kutu('ol', 'in-uniteler', ...L.map(uniteSatiri)), x.son ? eylem(C.d.son[s.id]?.gecti ? 'Seviye sonu: tamamlandı' : 'Seviye sonu değerlendirmesi', '#/son/' + s.id) : null);
    b.open = s.id === (C.d.seviye ?? 'pa1'); return b;
  }), panel('Dayanak', kutu('p', '', 'Hedefler ', Object.assign(bag('CEFR Companion Volume', KAYNAK.adres), { target: '_blank', rel: 'noopener' }), ' (Avrupa Konseyi, 2020) ölçeklerine göre kendi cümlelerimizle yazıldı. Bu belgede Pre-A1 için sözcük dağarcığı ve ses denetimi tanımı yoktur; o hedefler A1’e hazırlık olarak bizim seçimimizdir.')));
}
const mesleki = () => koy(baslik('Gümrük İngilizcesi', 'Genel derslerin yanında ilerleyen ayrı yol. Yalnız dil öğretir; işlem ve mevzuat için sitenin ilgili bölümüne bak.'), panel('Üniteler', kutu('ol', 'in-uniteler', ...MESLEKI.map(m => uniteSatiri({ ...m, hedef: `${seviyeAdi(m.seviye)} · ${m.hedef}` })))), panel('Örnekler hakkında', el('p', 'Diyaloglardaki kişi, uçuş ve eşya uydurmadır. Kurum içi belge ya da gerçek yolcu bilgisi kullanılmaz; alıştırmalara sen de yazma.')));

async function ders(id, adim) {
  const g = C.gezi;
  const b = uniteBul(id); if (!b || !HAZIR.includes(id)) return yok(); const u = await uniteAl(id), geri = id.startsWith('m-') ? ['#/mesleki', 'Gümrük İngilizcesi'] : ['#/dersler', 'Derslerim'];
  if (!adim || !DERSLER[adim]) return koy(baslik(b.ad, b.hedef, geri), panel('Kısa dersler', kutu('ol', 'in-adimlar', ...E.ADIMLAR.map(([a, ad, dk]) => { const k = C.d.ders[id]?.[a], x = kutu('a', '', el('strong', ad), el('small', k ? `Bitti${Number.isFinite(k.o) ? ` · yüzde ${Math.round(k.o * 100)}` : ''}` : dk + ' dk')); x.href = `#/ders/${id}/${a}`; return kutu('li', k ? 'bitti' : '', x); })), el('p', 'Sırayla gitmen önerilir, zorunlu değildir. Her ders bitince kaydedilir.', 'muted')), u.kaynak ? panel('Terim kaynağı', kutu('ul', '', ...u.kaynak.map(([a, y]) => kutu('li', '', Object.assign(bag(a, y), { target: '_blank', rel: 'noopener' }))))) : null);
  const [, ad, dk, beceri] = E.adimBul(adim), i = E.ADIMLAR.findIndex(x => x[0] === adim), sonraki = E.ADIMLAR[i + 1]; await C.calar.hazirla(id).catch(() => false); if (g !== C.gezi) return;
  const bitti = o => { if (adim === 'konus') E.sonucIsle(C.d, 'konus', o, { gun: C.gun() }); E.adimBitir(C.d, id, adim, C.gun(), o ?? undefined); C.kaydet(); C.calar.dur();
    koy(baslik(b.ad, '', ['#/ders/' + id, b.ad]), panel(`${ad} dersi bitti`, el('p', Number.isFinite(o) ? adim === 'konus' ? 'Kendi değerlendirmen kaydedildi.' : `Alıştırma başarın yüzde ${Math.round(o * 100)}.${o < .7 ? ' Yanlışların deftere yazıldı; yarın bir daha bakmak iyi olur.' : ''}` : 'Kaydedildi.'), kutu('div', 'in-dugmeler', sonraki ? eylem(`Sıradaki: ${sonraki[1]} (${sonraki[2]} dk)`, `#/ders/${id}/${sonraki[0]}`, true) : eylem('Bugünün planına dön', '#/', true), eylem('Üniteye dön', '#/ders/' + id)))); ekran.querySelector('h2').focus?.(); scrollTo(0, 0); };
  koy(baslik(ad, `${b.ad} · yaklaşık ${dk} dakika`, ['#/ders/' + id, b.ad]), DERSLER[adim](C, u, bitti));
}

// ---- Tekrar ve defterler
async function kartAl(anahtar) { const i = anahtar.indexOf('/'), id = anahtar.slice(0, i), k = anahtar.slice(i + 1); if (id === 'oz') { const o = C.d.ozel[k]; return o && { soz: k, t: o.t, ornek: o.o, u: null }; } if (!HAZIR.includes(id)) return null; const u = await uniteAl(id), x = u.kelimeler.find(y => y[0] === k); return x && { soz: k, t: x[1], ornek: x[3], ornekTr: x[4], u, x }; }
async function tekrar() {
  const g = C.gezi;
  const gun = C.gun(), hepsi = E.gelenKartlar(C.d, gun), L = (await Promise.all(hepsi.slice(0, Math.max(10, Math.round(C.d.hedef.dk * .8))).map(async a => [a, await kartAl(a)]))).filter(x => x[1]);
  if (!L.length) return koy(baslik('Tekrar zamanı gelenler'), panel('Bugün tekrar yok', el('p', Object.keys(C.d.kart).length ? `Sıradaki tekrar ${tarihTr(Object.values(C.d.kart).map(k => k.son).sort()[0])} tarihinde.` : 'Bir ünitenin Kelimeler dersini bitirince kelimeler buraya gelir.'), eylem('Derslere git', '#/dersler')));
  const sira = [...L]; let n = 0; const hedef = L.length, gorulen = new Set(), kap = el('div'), anlamlar = [...new Set(L.map(x => x[1].t))];
  const goster = async () => {
    if (!sira.length) { C.calar.dur(); return koy(baslik('Tekrar bitti'), panel(`${hedef} kelimeyi tekrar ettin`, el('p', hepsi.length > hedef ? `${hepsi.length - hedef} kelime daha bekliyor.` : 'Bugünlük tamam. Bildiğin kelimenin arası açılır, takıldığın kelime yarın yine gelir.'), kutu('div', 'in-dugmeler', hepsi.length > hedef ? dugme('Devam et', () => yonlen(), 'primary') : null, eylem('Ana ekran', '#/')))); }
    const [a, k] = sira.shift(), kart = C.d.kart[a], kim = C.d.tercih.aksan === 'us' ? 'usk' : 'gbk', id = k.u?.id ?? ''; if (id) await C.calar.hazirla(id).catch(() => false); if (g !== C.gezi) return;
    const sesVar = C.calar.kaynak(id, kim, k.soz) !== 'yok', bos = E.bosluga(k.soz, k.ornek); let tur = E.kartTuru(kart, sesVar); if (tur === 'bosluk' && !bos) tur = 'yaz';
    const diger = E.karistir([...anlamlar, ...(k.u?.kelimeler.map(x => x[1]) ?? [])].filter((x, i, A) => x !== k.t && A.indexOf(x) === i), a + gun).slice(0, 3), ses = sesVar ? [kim, k.soz] : null, ek = k.ornekTr ? ` – ${k.ornekTr}` : '';
    const x = tur === 'tani' ? { tur: 'sec', s: k.soz, c: [k.t, ...diger], ses } : tur === 'dinle' ? { tur: 'sec', s: 'Duyduğun kelimenin anlamı ne?', c: [k.t, ...diger], ses, ingilizce: true } : tur === 'bosluk' ? { tur: 'yaz', s: bos, d: [k.soz] } : { tur: 'yaz', s: k.t, d: k.x ? E.kabulEdilen(k.x) : [k.soz], ceviri: true };
    Object.assign(x, { kimlik: a + gun + n++, beceri: 'kelime', a: `${k.soz}: ${k.t}. ${k.ornek}${ek}` });
    kap.replaceChildren(kutu('p', 'in-sira', `Kalan ${sira.length + 1}`), calistir(C, { id }, [x], () => goster(), { kaydet: false, sonuc: (_, p) => { if (gorulen.has(a)) { if (p <= 0) sira.push([a, k]); return; } gorulen.add(a); E.sonucIsle(C.d, 'kelime', p, { gun }); C.d.kart[a] = E.kartIsle(kart, p > 0, gun); if (p <= 0) sira.push([a, k]); C.kaydet(); } }));
    kap.querySelector('button, input')?.focus({ preventScroll: true });
  };
  koy(baslik('Tekrar zamanı gelenler', 'Cevabı görmeden önce hatırlamaya çalış; öğreten kısım orası.'), kap); await goster();
}
async function kelimeler() {
  const A = Object.keys(C.d.kart), L = (await Promise.all(A.map(async a => [a, await kartAl(a)]))).filter(x => x[1]).sort((a, b) => a[1].soz.localeCompare(b[1].soz, 'en')), liste = kutu('ul', 'in-defter'), ara = Object.assign(el('input'), { type: 'search', placeholder: 'Kelime ya da anlam ara' }); ara.setAttribute('aria-label', 'Defterde ara');
  const ciz = () => { const q = ara.value.trim().toLocaleLowerCase('tr'); liste.replaceChildren(...L.filter(([, k]) => !q || k.soz.toLowerCase().includes(q) || k.t.toLocaleLowerCase('tr').includes(q)).map(([a, k]) => { const c = C.d.kart[a], d = kutu('details', '', kutu('summary', '', en(k.soz, 'strong'), el('span', k.t), el('small', c.k >= 5 ? 'yerleşti' : c.y >= 3 ? 'zorlanıyorsun' : 'öğreniliyor'))); d.ontoggle = async () => { if (!d.open || d.children.length > 1) return; if (k.u) await C.calar.hazirla(k.u.id).catch(() => false); d.append(kelimeKarti(C, k.u, k.x ?? [k.soz, k.t, '', k.ornek, '']), kutu('p', 'muted', `Sıradaki tekrar: ${tarihTr(c.son)} · ${c.n} kez bakıldı, ${c.y} kez yanıldın`), dugme('Defterden çıkar', () => { delete C.d.kart[a]; delete C.d.ozel[k.soz]; C.kaydet(); L.splice(L.findIndex(x => x[0] === a), 1); ciz(); }, 'in-sade')); }; return kutu('li', '', d); })); };
  ara.oninput = ciz; ciz(); koy(baslik('Kelime defterim', L.length ? `${L.length} kelime` : ''), L.length ? panel('', ara, liste) : panel('Defter boş', el('p', 'Bir ünitenin Kelimeler dersini bitirince ya da okurken “Deftere ekle” deyince kelimeler burada toplanır.'), eylem('Derslere git', '#/dersler')));
}
async function yanlis() {
  const g = C.gezi;
  const K = Object.entries(C.d.yanlis).sort(([, a], [, b]) => b.n - a.n || a.g.localeCompare(b.g)), L = [];
  for (const [k] of K) { const id = k.split('/')[0]; if (!HAZIR.includes(id)) continue; const u = await uniteAl(id), x = E.alistirmaBul(u, k); if (x) L.push([u, x]); else delete C.d.yanlis[k]; } if (g !== C.gezi) return;
  if (!L.length) return koy(baslik('Yanlışlarım'), panel('Defter boş', el('p', 'Yanlış yaptığın sorular burada birikir. İki ayrı denemede doğru yapınca defterden çıkar.')));
  const kap = el('div'); let i = 0; const goster = async () => { if (i >= L.length) return yonlen(); const [u, x] = L[i]; await C.calar.hazirla(u.id).catch(() => false); if (g !== C.gezi) return; const metin = x.kimlik.includes('/oku/') ? kutu('details', 'panel in-ceviri', el('summary', 'Metni aç: ' + u.oku.b), ...u.oku.metin.map(m => en(m, 'p'))) : x.kimlik.includes('/dinle/') ? panel('', dinleyici(C, u).el) : ''; kap.replaceChildren(el('p', `${uniteAdi(u.id)} · ${i + 1} / ${L.length}`, 'in-sira'), metin, calistir(C, u, [x], () => { i++; goster(); })); };
  koy(baslik('Yanlışlarım', `${L.length} soru. İki ayrı denemede doğru yapılan soru defterden çıkar.`), kap); await goster();
}

// ---- Seviye tespit
async function test() {
  const g = C.gezi;
  const { BASAMAKLAR, OZ } = await import('../data/ingilizce/yerlestirme.js'); await C.calar.hazirla('test').catch(() => false); if (g !== C.gezi) return; const B = [], kap = el('div');
  const sonuc = oz => { const r = E.yerlestir(B, oz); C.d.test = { g: C.gun(), baslangic: r.baslangic, beceri: r.beceri }; const hazir = E.yol().some(id => id.startsWith(r.baslangic)); C.d.seviye = hazir ? r.baslangic : 'a1'; C.kaydet();
    koy(baslik('Başlangıç önerin'), panel(`${seviyeAdi(r.baslangic)} seviyesinden başla`, el('p', hazir ? 'Derslerin buna göre sıralandı. Kolay ya da zor gelirse Ayarlar’dan değiştirebilirsin.' : `${seviyeAdi(r.baslangic)} dersleri henüz hazırlanıyor. Bu arada A1 ünitelerini ve Gümrük İngilizcesini tekrar için kullanabilirsin; özellikle konuşma ve yazma bölümleri işine yarar.`), beceriTablosu(r.beceri), el('p', 'Az sayıda soruyla yapılan kaba bir yer belirlemedir; resmî seviye sonucu değildir. Konuşma ve yazma senin beyanındır.', 'muted'), kutu('div', 'in-dugmeler', eylem('Planımı göster', '#/', true)))); scrollTo(0, 0); };
  const ozSor = () => { const oz = {}, B2 = Object.entries(OZ).map(([b, L]) => panel(b === 'konus' ? 'Konuşma: hangilerini yapabilirsin?' : 'Yazma: hangilerini yapabilirsin?', ...L.map(([s, m]) => { const c = Object.assign(el('input'), { type: 'checkbox' }); c.dataset.b = b; c.dataset.s = s; return kutu('label', 'in-onay', c, el('span', m)); }))); kap.replaceChildren(el('p', 'Son adım. Konuşma ve yazma böyle bir testle ölçülemez; kendini sen değerlendir.', 'muted'), ...B2, kutu('div', 'in-dugmeler', dugme('Sonucu göster', () => { for (const b of ['konus', 'yaz']) { oz[b] = null; for (const [s] of OZ[b]) { if (!kap.querySelector(`[data-b=${b}][data-s=${s}]`).checked) break; oz[b] = s; } } sonuc(oz); }, 'primary'))); scrollTo(0, 0); };
  const basamak = () => { const b = BASAMAKLAR[B.length], r = { seviye: b.seviye, oku: [], dinle: [], dil: [] }, L = ['oku', 'dil', 'dinle'].flatMap(k => b[k].map((x, i) => ({ ...x, tur: 'sec', bolum: k, kimlik: `test/${b.seviye}/${k}/${i}`, ses: x.ses ? [x.kim, x.ses] : null }))); kap.replaceChildren(el('p', `${B.length + 1}. basamak · bilmiyorsan “Bilmiyorum” de, tahmin sonucu bozar`, 'muted'), calistir(C, { id: 'test' }, L, () => { B.push(r); E.basamakGecti(r) && B.length < BASAMAKLAR.length ? basamak() : ozSor(); }, { kaydet: false, cevapGoster: false, bilmiyorum: true, sonuc: (x, p) => r[x.bolum].push(p) })); };
  koy(baslik('Seviye tespit', 'Her basamakta altı soru var. Zorlandığın basamakta test kendiliğinden biter.'), kap); basamak();
}
const beceriTablosu = b => kutu('ul', 'in-beceriler', ...Object.entries(E.BECERILER).map(([k, ad]) => kutu('li', '', el('strong', ad), el('span', b[k] ? `${seviyeAdi(b[k])} düzeyi` : 'Temelden başla'), el('small', ['konus', 'yaz'].includes(k) ? 'kendi beyanın' : 'test'))));

// ---- Seviye sonu
async function seviyeSonu(s) {
  const g = C.gezi;
  const id = s + '-son'; if (!HAZIR.includes(id)) return yok(); const u = await uniteAl(id); await C.calar.hazirla(id).catch(() => false); if (g !== C.gezi) return; const o = {}; let konus = false; const kap = el('div'), D = dinleyici(C, u);
  const bolum = [['dil', 'Dil bilgisi', t => calistir(C, u, E.alistirmalar(u, 'dil'), x => { o.dil = x; t(); })],
    ['oku', 'Okuma', t => kutu('div', '', panel('', el('p', u.oku.tur, 'in-tur'), en(u.oku.b, 'h2'), ...u.oku.metin.map(m => en(m, 'p'))), calistir(C, u, E.alistirmalar(u, 'oku'), x => { o.oku = x; t(); }))],
    ['dinle', 'Dinleme', t => kutu('div', '', panel('', el('p', u.dinle.durum), D.el), calistir(C, u, [...E.alistirmalar(u, 'dinle'), ...E.alistirmalar(u, 'duyduklarin')], x => { o.dinle = x; t(); }))],
    ['yaz', 'Kısa yazma', t => calistir(C, u, E.alistirmalar(u, 'yaz'), x => { o.yaz = x; t(); })],
    ['serbest', 'Serbest yazma', t => yaziGorevi(C, u, t)],
    ['konus', 'Konuşma', t => { const alan = kutu('div', ''), L = u.konus.soru, yapilan = new Set(); alan.append(panel('Üç konuşma görevi', ...L.map(([q, tr, m], i) => kutu('div', 'in-tekrar', kutu('p', '', sesDugmesi(C, id, u.aksan === 'us' ? 'use' : 'gbe', q), en(q, 'strong')), el('small', tr), soyle(C, u, { enCok: 45, model: m, bitince: () => { yapilan.add(i); konus = yapilan.size === L.length; } })))), ozDegerlendir(C, x => { E.sonucIsle(C.d, 'konus', x, { gun: C.gun() }); t(); })); return alan; }]];
  let i = 0; const goster = () => { C.calar.dur(); C.birak?.(); if (i >= bolum.length) return bitir(); kap.replaceChildren(el('p', `Bölüm ${i + 1} / ${bolum.length}: ${bolum[i][1]}`, 'in-sira'), bolum[i][2](() => { i++; goster(); scrollTo(0, 0); })); };
  const bitir = () => { const r = E.seviyeSonucu(o, { konus, serbest: !!C.d.yazi[id] }), AD = { dil: 'Dil bilgisi', oku: 'Okuma', dinle: 'Dinleme', yaz: 'Kısa yazma', konus: 'Konuşma görevleri', serbest: 'Serbest yazma' }, sira = SEVIYELER[SEVIYELER.findIndex(x => x.id === s) + 1]; C.d.son[s] = { g: C.gun(), gecti: r.gecti || !!C.d.son[s]?.gecti, oran: o }; if (r.gecti && sira && E.yol().some(x => x.startsWith(sira.id + '-'))) C.d.seviye = sira.id; C.kaydet();
    koy(baslik(seviyeAdi(s) + ' değerlendirmesi', '', ['#/dersler', 'Derslerim']), panel(r.gecti ? `${seviyeAdi(s)} hedeflerine ulaştın görünüyor` : 'Biraz daha çalışmak iyi olur', kutu('ul', 'in-beceriler', ...Object.entries(o).map(([k, x]) => kutu('li', '', el('strong', AD[k]), cubuk(x, AD[k]), el('small', `yüzde ${Math.round(x * 100)}`)))), r.eksik.length ? el('p', `Yüzde 70’in altında kalan: ${r.eksik.map(k => AD[k]).join(', ')}. İlgili derslere dönüp yeniden dene.`) : null, r.yapilmayan.length ? el('p', `Yapılmayan bölüm: ${r.yapilmayan.map(k => AD[k]).join(', ')}.`) : null, el('p', 'Konuşma ve serbest yazma puanlanmaz. Sonuç yalnız bu sitedeki çalışman içindir; belge ya da sınav sonucu değildir.', 'muted'), panel('Dinleme metni', transkript(C, u)), kutu('div', 'in-dugmeler', r.gecti && sira ? eylem(`${sira.ad} derslerine geç`, '#/', true) : eylem('Derslere dön', '#/dersler', true)))); };
  koy(baslik(seviyeAdi(s) + ' seviye sonu değerlendirmesi', 'Yaklaşık 20 dakika. Ara vermeden bitirmen önerilir.', ['#/dersler', 'Derslerim']), kap); goster();
}

// ---- Beceriler
function seviyem() {
  const d = C.d, zayif = E.zayifBeceri(d), OZ = Object.entries(d.oz).filter(([, L]) => L.length).map(([k, L]) => [k, L.reduce((a, b) => a + b, 0) / L.length]).sort((a, b) => a[1] - b[1]), ek = (b, ad) => { const x = d.beceri[b]; return x?.n ? kutu('li', '', el('strong', ad), cubuk(x.son.reduce((p, q) => p + q, 0) / x.son.length, ad), el('small', `son ${x.son.length} alıştırma`)) : null; };
  koy(baslik('Seviyem ve becerilerim', `${seviyeAdi(d.seviye ?? 'pa1')} yolundasın. Dört beceri ayrı izlenir; biri ötekinin yerine geçmez.`),
    zayif ? panel('Öneri', el('p', `${E.BECERILER[zayif]} öbür becerilerinin gerisinde görünüyor. Günlük planında ${E.BECERILER[zayif].toLocaleLowerCase('tr')} derslerini öne alıyorum.`), eylem('Bugünün planı', '#/', true)) : null,
    ...E.beceriOzeti(d).map(x => panel(x.ad, kutu('p', '', `Biten kısa ders: ${x.biten} / ${x.toplam}`), cubuk(x.toplam ? x.biten / x.toplam : 0, x.ad + ' dersleri'), el('p', x.oran === null ? 'Başarı oranı için en az beş alıştırma gerekiyor.' : x.olcum === 'oz' ? `Kendi değerlendirmen: ${x.oran >= .8 ? 'rahat' : x.oran >= .45 ? 'idare eder' : 'zorlanıyorsun'}. Bu ölçüm değil, senin görüşün.` : `Son alıştırmalarda yüzde ${Math.round(x.oran * 100)} doğru.`), x.baslangic ? el('p', `Seviye testinde: ${seviyeAdi(x.baslangic)} düzeyi`, 'muted') : null)),
    panel('Dil bilgisi ve kelime', kutu('ul', 'in-beceriler', ek('dil', 'Dil bilgisi'), ek('kelime', 'Kelime')), d.beceri.dil || d.beceri.kelime ? null : el('p', 'Henüz alıştırma yok.')), OZ.length ? panel('Konuşurken', el('p', `En çok zorlandığını söylediğin yer: ${E.OZ_BASLIK[OZ[0][0]].toLocaleLowerCase('tr')}.`)) : null,
    panel('Seviye testi', el('p', d.test ? `${tarihTr(d.test.g)} tarihinde yaptın.` : 'Henüz yapmadın.'), eylem(d.test ? 'Yeniden yap' : 'Teste başla', '#/test'), el('p', 'Buradaki seviyeler çalışma önerisidir; resmî sertifika ya da sınav sonucu değildir.', 'muted')));
}

// ---- Ayarlar, ses durumu, çevrimdışı, yedek
async function ayarlar() {
  const d = C.d, sec = (ad, L, deger, is) => { const s = kutu('select', '', ...L.map(([v, m]) => new Option(m, v))); s.value = deger; s.onchange = () => { is(s.value); C.kaydet(); }; return kutu('label', 'in-alan', el('span', ad), s); };
  await C.calar.dizinAl(); const ses = ingilizceSes(globalThis.speechSynthesis?.getVoices() ?? []), D = C.calar.dizin ?? {}, MB = L => (L.reduce((a, id) => a + (D[id]?.b ?? 0), 0) / 1048576).toFixed(1).replace('.', ','), tan = { hazir: 'Açık. Ses cihazından çıkmadan yazıya çevrilir; sonuç yanılabilir.', indirilebilir: 'Tarayıcın bunu cihazda yapabiliyor, önce İngilizce dil paketini indirmesi gerekiyor.', sorulmadi: 'Kapalı. Tarayıcın bunu cihazda yapabiliyorsa söylediğin cümle yazıya çevrilir; ses dışarı çıkmaz.', sorunlu: 'Kapalı. Önceki denemede tarayıcı sorun çıkardı; dersler onsuz çalışır.', yok: 'Kapalı. Bu tarayıcı konuşmayı cihazda yazıya çeviremiyor. Sesi sunucuya gönderen yöntem bilerek kullanılmaz; kaydını dinleyip örnekle karşılaştırabilirsin.' };
  const inDurum = el('p', '', 'in-durum'); inDurum.setAttribute('role', 'status');
  const indir = dugme(`Hazır dersleri ve sesleri indir (yaklaşık ${MB(Object.keys(D))} MB)`, async () => { const r = await navigator.serviceWorker?.ready.catch(() => null); if (!r?.active) { inDurum.textContent = 'Bu tarayıcı çevrimdışı kullanımı desteklemiyor.'; return; } indir.disabled = true; const k = new MessageChannel(); k.port1.onmessage = e => { const { n, t, hata } = e.data; inDurum.textContent = hata ? 'İndirme yarıda kaldı. Bağlantını kontrol edip yeniden dene; inen dosyalar durur.' : n === t ? 'Tamam. Dersler internetsiz açılır.' : `${n} / ${t} dosya indi`; if (hata || n === t) indir.disabled = false; }; r.active.postMessage({ tur: 'indir', uniteler: HAZIR, sesler: Object.fromEntries(Object.entries(D).map(([a, x]) => [a, x.iz])) }, [k.port2]); });
  const dosya = Object.assign(el('input'), { type: 'file', accept: 'application/json,.json' }); dosya.onchange = async () => { const f = dosya.files[0]; if (!f) return; try { const y = E.yedekOku(await f.text()); if (confirm('Bu cihazdaki ilerlemenin yerine yedekteki geçecek. Sürdürülsün mü?')) { C.d = y; C.kaydet(); C.bildir('Yedek geri yüklendi.'); location.hash = '#/'; } } catch (e) { C.bildir(e.message); } dosya.value = ''; };
  koy(baslik('Ayarlar ve yedek'), panel('Çalışma hedefim', sec('Günlük süre', [[10, '10 dakika'], [20, '20 dakika'], [30, '30 dakika']], d.hedef.dk, v => { d.hedef.dk = +v; }), sec('Haftada kaç gün', [1, 2, 3, 4, 5, 6, 7].map(n => [n, n + ' gün']), d.hedef.gun, v => { d.hedef.gun = +v; }), sec('Başladığım seviye', SEVIYELER.filter(s => E.seviyeDurumu(s.id).hazir).map(s => [s.id, s.ad]), d.seviye ?? 'pa1', v => { d.seviye = v; }), sec('Gümrük İngilizcesi planımda', [['1', 'Olsun'], ['0', 'Olmasın']], d.mesleki ? '1' : '0', v => { d.mesleki = v === '1'; })),
    panel('Ses', kutu('label', 'in-alan', el('span', 'Dinleme hızı'), hizSecici(C)), sec('Kelimede önce', [['karisik', 'İngiliz aksanı'], ['us', 'Amerikan aksanı']], d.tercih.aksan === 'us' ? 'us' : 'karisik', v => { d.tercih.aksan = v; }), kutu('dl', 'in-ayrinti', ...[['Ders kayıtları', Object.keys(D).length ? 'Hazır kayıt: yapay zekâyla üretilmiş İngiliz ve Amerikan sesleri (Kokoro). Her cihazda aynı duyulur.' : 'Kayıt listesi açılamadı; cihazının sesi kullanılacak.'], ['Cihaz sesi (yedek)', ses ? `${ses.name} (${ses.lang})` : 'Bu cihazda internetsiz çalışan İngilizce ses bulunamadı. Hazır kayıtlar yine çalar.'], ['Mikrofon', mikrofonVar() ? 'Var. İzin yalnız kayıt düğmesine basınca istenir; kayıt ekrandan çıkınca silinir.' : 'Bu tarayıcı kayıt yapamıyor; konuşma dersleri mikrofonsuz çalışır.'], ['Konuşmayı yazıya çevirme', tan[C.tanima]]].map(([a, b]) => kutu('div', '', el('dt', a), el('dd', b)))), C.tanima === 'sorulmadi' ? dugme('Bu cihazda dene', async () => { await tanimaDene(); ayarlar(); }) : C.tanima === 'indirilebilir' ? dugme('İngilizce tanıma paketini indir', async e => { e.target.disabled = true; C.bildir('Dil paketi iniyor…'); const o = await tanimaIndir(); tanimaYaz(o ? 'hazir' : 'indirilebilir'); C.bildir(o ? 'Hazır. Konuşma derslerinde kullanılacak.' : 'İndirilemedi; dersler onsuz da çalışır.'); ayarlar(); }) : C.tanima === 'hazir' ? dugme('Yazıya çevirmeyi kapat', () => { tanimaYaz('yok'); ayarlar(); }, 'in-sade') : null),
    panel('Çevrimdışı çalışma', el('p', 'Açtığın dersler zaten saklanır. Hepsini birden indirip internetsiz ortamda kullanabilirsin.'), kutu('div', 'in-dugmeler', indir), inDurum),
    panel('Yedek', el('p', 'İlerlemen yalnız bu tarayıcıda durur. Telefon değiştirirken ya da tarayıcı verisini silmeden önce yedek al. Ses kaydı yedeğe girmez.'), kutu('div', 'in-dugmeler', dugme('Yedeği indir', () => { const a = Object.assign(el('a'), { href: URL.createObjectURL(new Blob([E.yedekYaz(C.d, C.gun())], { type: 'application/json' })), download: `sawmua-ingilizce-${C.gun()}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }), kutu('label', 'action in-dosya', 'Yedekten geri yükle', dosya)), dugme('İlerlemeyi sıfırla', () => { if (confirm('İngilizce bölümündeki bütün ilerlemen, defterin ve yazıların silinecek. Geri alınamaz. Silinsin mi?')) { C.d = E.bosDurum(); C.kaydet(); location.hash = '#/'; yonlen(); } }, 'in-sade')));
}
const yok = () => koy(baslik('Bu ders henüz hazır değil', 'Müfredattaki yerini Derslerim ekranında görebilirsin.'), panel('', eylem('Derslerim', '#/dersler', true)));

// ---- Yönlendirme ve süre
let ilk = true;
const YOL = { '': anaEkran, dersler, mesleki, ders, tekrar, kelimeler, yanlis, test, son: seviyeSonu, seviyem, ayarlar };
async function yonlen() {
  const [ad, ...x] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); const n = ++C.gezi; C.calar.dur(); C.birak?.(); C.birak = null; C.adresler.splice(0).forEach(a => URL.revokeObjectURL(a)); C.bildir('');
  try { await (YOL[ad] ?? anaEkran)(...x); } catch (e) { if (n !== C.gezi) return; console.warn(e); koy(baslik('Ders açılamadı', 'Bağlantını kontrol edip yeniden dene. Daha önce açtığın dersler internetsiz de çalışır.'), panel('', dugme('Yeniden dene', yonlen, 'primary'))); }
  if (n !== C.gezi) return; if (!ilk) { scrollTo(0, 0); const h = ekran.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } ilk = false;
}
addEventListener('hashchange', yonlen); addEventListener('storage', e => { if (e.key === E.ANAHTAR) C.d = E.durumOku(); }); addEventListener('pagehide', () => { C.calar.dur(); C.birak?.(); });
// Süre yalnız sayfa açık ve son bir dakikada kullanılmışsa sayılır.
let son = Date.now(); for (const o of ['pointerdown', 'keydown', 'scroll']) addEventListener(o, () => { son = Date.now(); }, { passive: true });
setInterval(() => { if (!document.hidden && Date.now() - son < 6e4 && /^#\/(ders\/|tekrar|yanlis|son)/.test(location.hash)) { E.sureEkle(C.d, C.gun(), .25); C.kaydet(); } }, 15e3);
navigator.serviceWorker?.register('./sw.js').catch(() => {});
yonlen();
