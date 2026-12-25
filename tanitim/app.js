import { GRUPLAR, KARSILASTIRMA, KRITER, TANITIM } from '../data/tanitim.js';
import { btbOrnekleri, cetvelYolu, esyaAra, esyaBul, hazirOneri, karsilastirmalar, kodOrnekleri, koddanEsya, noktali, pozisyonEsyalari, rakam } from '../modules/tanitim.js';
import { adaGoreAra, cetvelIndeksi } from '../modules/gtip-ad-arama.js';
import { btbFasilYukle, btbIndexYukle, resimUrl } from '../modules/btb.js';
import { cizim, olcekCizimi } from './cizim.js';
import { hazirCizim } from './sembol.js';

const $ = id => document.getElementById(id);
const el = (tag, metin = '', sinif = '') => { const n = document.createElement(tag); if (metin) n.textContent = metin; if (sinif) n.className = sinif; return n; };
const kap = (tag, sinif, ...cocuk) => { const n = el(tag, '', sinif); n.append(...cocuk.filter(Boolean)); return n; };
const bag = (metin, href, dis = false) => { const a = el('a', metin); a.href = href; if (dis) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
const svg = (metin, sinif) => { const n = el('div', '', sinif); n.innerHTML = metin; return n; };
const dugme = (metin, is, sinif = '') => { const b = el('button', metin, sinif); b.type = 'button'; b.onclick = is; return b; };
const bellek = new Map();
const json = yol => { if (!bellek.has(yol)) bellek.set(yol, fetch(new URL('../data/tarife/' + yol, import.meta.url)).then(r => { if (!r.ok) throw new Error(); return r.json(); }).catch(e => { bellek.delete(yol); throw e; })); return bellek.get(yol); };
const TEMSILI = 'Temsilî eğitim görselidir.';
const bosGorsel = (metin = 'Bu eşyanın çizimi henüz hazırlanmadı.') => kap('div', 'gorsel-bos', el('span', '✎', 'bos-ikon'), el('span', metin));
const gorsel = (ad, aciklama) => svg(cizim(ad, { ad: aciklama }), 'kagit');
const tanimListe = ciftler => { const d = el('dl', '', 'ozellik-liste'); for (const [k, v] of ciftler) if (v) d.append(kap('div', '', el('dt', k), el('dd', v))); return d; };
const madde = liste => { const u = el('ul'); u.append(...liste.map(x => el('li', x))); return u; };

const SEKME = [['ozet', 'GTİP özeti'], ['nedir', 'Eşya nedir?'], ['gorsel', 'Görsel tanıtım'], ['ozellik', 'Ayırt edici özellikler'], ['benzer', 'Benzer eşyalar'], ['karisan', 'Karıştırılan GTİP’ler'], ['muayene', 'Muayenede neye bakılır?'], ['dayanak', 'Dayanak']];
const SEVIYE = [['basit', 'Çok basit'], ['memur', 'Memur'], ['teknik', 'Teknik'], ['uzman', 'Uzman']];
let seviye = 'basit', aktifSekme = 'ozet', tur = 0;
try { const s = localStorage.getItem('sawmua-tanitim-seviye'); if (SEVIYE.some(x => x[0] === s)) seviye = s; } catch { /* tercih saklanamıyorsa varsayılan */ }

// ---- Ana görünüm: hazır eşyalar ve karşılaştırma kartları
function vitrin() {
  $('vitrin-gruplar').replaceChildren(...GRUPLAR.map(g => {
    const l = el('div', '', 'vitrin');
    l.append(...TANITIM.filter(x => x.grup === g).map(x => { const a = bag('', '?esya=' + x.id); a.className = 'panel vitrin-kart'; a.dataset.esya = x.id; a.append(gorsel(x.cizim), el('strong', x.ad), el('span', x.kisa)); a.onclick = e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); git({ esya: x.id }); }; return a; }));
    return kap('section', '', el('h3', g), l);
  }));
  $('karsilastirma-liste').replaceChildren(...KARSILASTIRMA.map(karsilastirmaKarti));
}
function karsilastirmaKarti(k) {
  const d = el('details', '', 'panel karsi'); d.id = 'karsi-' + k.id;
  const bas = el('summary'); bas.append(el('strong', k.baslik), el('span', k.soru)); d.append(bas);
  d.addEventListener('toggle', () => { if (d.open && !d.dataset.dolu) { d.dataset.dolu = '1'; d.append(karsilastirmaIci(k)); } });
  return d;
}
function karsilastirmaIci(k) {
  const taraf = t => kap('figure', '', gorsel(t[1], t[0]), kap('figcaption', '', el('strong', t[0]), bag(noktali(t[2]), '?gtip=' + t[2])));
  const t = el('table', '', 'karsi-tablo'), hr = el('tr'), govde = el('tbody');
  const kose = el('th', 'Kriter'); kose.scope = 'col'; hr.append(kose, ...[k.a[0], k.b[0]].map(x => { const h = el('th', x); h.scope = 'col'; return h; }));
  KRITER.forEach((kr, i) => { const r = el('tr'), h = el('th', kr); h.scope = 'row'; const a = el('td', k.satirA[i]), b = el('td', k.satirB[i]); if (i === 3) r.className = 'ayirt'; r.append(h, a, b); govde.append(r); });
  t.append(kap('thead', '', hr), govde);
  return kap('div', 'karsi-ic', kap('div', 'karsi-gorsel', taraf(k.a), el('b', k.soru, 'karsi-soru'), taraf(k.b)), el('p', TEMSILI + ' GTİP’ler örnektir.', 'temsili'), kap('div', 'tablo-kap', t), el('p', k.not, 'ipucu'));
}

// ---- Eşya görünümü
function etiketliGorsel(x) {
  const kutu = el('div', '', 'etiketli'), sahne = svg(cizim(x.cizim, { ad: x.ad + ', parçaları numaralı temsilî çizim' }), 'kagit'), liste = el('ol', '', 'parcalar'), s = sahne.firstElementChild;
  const geri = dugme('Tamamını göster', () => sec(-1)); geri.hidden = true;
  const sec = i => {
    const p = x.parcalar[i];
    s.setAttribute('viewBox', p ? `${Math.max(0, Math.min(130, p[0] - 55))} ${Math.max(0, Math.min(97, p[1] - 41))} 110 82.5` : '0 0 240 180');
    noktaCiz(p ? 0.5 : 1, i); geri.hidden = !p;
    [...liste.children].forEach((li, n) => li.firstElementChild.setAttribute('aria-pressed', String(n === i)));
  };
  const NS = 'http://www.w3.org/2000/svg';
  const noktaCiz = (o, secili) => { s.querySelector('.noktalar')?.remove(); const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'noktalar');
    x.parcalar.forEach(([px, py], i) => { const n = document.createElementNS(NS, 'g'); n.setAttribute('transform', `translate(${px} ${py}) scale(${o})`); if (i === secili) n.setAttribute('class', 'secili'); n.innerHTML = `<circle r="9"/><text y="3.8" text-anchor="middle">${i + 1}</text>`; n.addEventListener('click', () => sec(i)); g.append(n); }); s.append(g); };
  x.parcalar.forEach(([, , ad, neden], i) => { const b = dugme('', () => sec(b.getAttribute('aria-pressed') === 'true' ? -1 : i)); b.append(el('b', String(i + 1)), kap('span', '', el('strong', ad), el('span', neden))); b.setAttribute('aria-pressed', 'false'); liste.append(kap('li', '', b)); });
  noktaCiz(1, -1); kutu.append(kap('div', '', sahne, el('p', TEMSILI, 'temsili'), geri), liste);
  return kutu;
}
const PANEL = {
  ozet: (x, gtip) => {
    const k = kap('div', 'yol-kap', el('p', 'Cetvel satırları yükleniyor…', 'muted'));
    cetvelCiz(k, gtip);
    return [k, x && kap('div', '', el('h3', 'Neden bu yön?'), el('p', x.neden))];
  },
  nedir: x => {
    const metin = el('p', x.seviye[seviye], 'seviye-metin'); metin.setAttribute('aria-live', 'polite');
    const secim = el('div', '', 'seviye'); secim.setAttribute('role', 'group'); secim.setAttribute('aria-label', 'Anlatım düzeyi');
    secim.append(...SEVIYE.map(([id, ad]) => { const b = dugme(ad, () => { seviye = id; try { localStorage.setItem('sawmua-tanitim-seviye', id); } catch { /* saklanamazsa yalnız bu oturum */ } metin.textContent = x.seviye[id]; [...secim.children].forEach(c => c.setAttribute('aria-pressed', String(c === b))); }); b.setAttribute('aria-pressed', String(id === seviye)); b.dataset.seviye = id; return b; }));
    return [el('h3', 'Hiç bilmeyen birine anlat'), secim, metin, tanimListe([['Halk arasında', x.halk.slice(0, 5).join(', ')], ['Teknik olarak', x.nedir.teknik], ['Ana işlevi', x.nedir.islev], ['Malzemesi', x.nedir.malzeme], ['Nerede kullanılır', x.nedir.yer]])];
  },
  gorsel: x => {
    const tip = x.tipler && kap('div', '', el('h3', 'Türleri'), kap('div', 'tipler', ...x.tipler.map(([c, ad, not, kod]) => kap('figure', '', gorsel(c, ad), kap('figcaption', '', el('strong', ad), el('span', not), bag(noktali(kod), '?gtip=' + kod))))));
    return [el('h3', 'Parçaları'), el('p', 'Bir parçaya dokun, yakından gör.', 'muted'), etiketliGorsel(x),
      kap('div', 'iki-gorsel', kap('figure', '', gorsel(x.sahne, 'Kullanım yeri: ' + x.nedir.yer), kap('figcaption', '', el('strong', 'Kullanıldığı yer'), el('span', x.sahneNot ?? x.nedir.yer), el('small', TEMSILI))),
        kap('figure', '', svg(olcekCizimi(...x.olcu), 'kagit'), kap('figcaption', '', el('strong', 'Boyut hissi'), el('span', 'Yaklaşık ' + x.olcu.map(n => (n / 10).toLocaleString('tr-TR')).join(' × ') + ' cm; banka kartıyla aynı ölçekte.'), el('small', TEMSILI + ' Gerçek ölçü modele göre değişir.')))), tip,
      el('p', 'Görsele bakarak karar verilemeyen durum: ' + x.muayene.foto, 'ipucu')];
  },
  ozellik: x => [el('h3', 'Sınıflandırmayı belirleyen özellikler'), tanimListe([['Esas karakter', x.ozellik.esas], ['Ana fonksiyon', x.ozellik.islev], ['Bileşim', x.ozellik.bilesim], ['Kullanım amacı', x.ozellik.amac], ['Teknik nitelik', x.ozellik.teknik], ['Parça mı, tamam eşya mı?', x.ozellik.parca]])],
  benzer: x => { const ks = karsilastirmalar([x.ornek, ...(x.tipler ?? []).map(t => t[3])]);
    return [el('h3', 'Buna benzer ama aynı değil'), kap('div', 'tipler', ...x.karisan.map(k => kap('figure', '', gorsel(k.cizim, k.ad), kap('figcaption', '', el('strong', k.ad), el('span', k.fark))))), el('p', TEMSILI, 'temsili'),
      ...ks.map(k => kap('section', 'karsi-acik', el('h3', k.baslik), karsilastirmaIci(k))), !ks.length && el('p', 'Bu eşya için ayrı bir karşılaştırma tablosu henüz yok.', 'muted')]; },
  karisan: x => [el('h3', 'Sık karıştırılanlar'), ...x.karisan.map(k => kap('section', 'karisan', kap('h4', '', k.ad + ' ', bag(noktali(k.kod), '?gtip=' + k.kod)), tanimListe([['Neden benziyor?', k.benzer], ['Neden farklı?', k.fark], ['Ne zaman başka GTİP?', k.baska]]))), el('h3', 'Tipik hatalar'), madde(x.hata)],
  muayene: x => [el('h3', 'Muayenede neye bakmalıyım?'), tanimListe([['Ne olduğu nasıl anlaşılır?', x.muayene.nasil], ['Fiziksel kontrol', x.muayene.fiziksel], ['Ambalaj ve etiket', x.muayene.etiket], ['Katalog ve teknik belge', x.muayene.katalog], ['Benzerinden ayrım', x.muayene.ayrim], ['Ticari ad yanıltır mı?', x.muayene.ticari], ['Fotoğraf yetmez', x.muayene.foto]])],
  dayanak: (x, gtip) => {
    const btb = kap('div', '', el('p', 'BTB kayıtları yükleniyor…', 'muted')), not = kap('div', ''); btbCiz(btb, gtip); notCiz(not, gtip);
    return [x && el('h3', 'Bu anlatımın dayanağı'), x && madde(x.dayanak), x?.kaynaklar && kap('p', '', 'Yabancı karar (Türkiye’de bağlayıcı değil): ', ...x.kaynaklar.flatMap(([ad, url], i) => [i ? ' · ' : '', bag(ad, url, true)])), el('h3', 'Bağlayıcı Tarife Bilgisi örnekleri'), btb, el('h3', 'Fasıl notları'), not];
  },
};
async function cetvelCiz(k, gtip) {
  try {
    const f = gtip.slice(0, 2), [agac, genel] = await Promise.all([json('agac/' + f + '.json'), json('genel.json')]), yol = cetvelYolu(agac.satirlar, gtip);
    if (!yol.length) { k.replaceChildren(el('p', noktali(gtip) + ' 2026 cetvelinde yok. Kodu kontrol et.')); return; }
    const bolum = genel.bolumler.find(b => b.fasillar.some(x => x.no === f)), o = el('ol', '', 'cetvel-yolu');
    o.append(kap('li', '', el('b', 'Fasıl ' + f), el('span', bolum?.fasillar.find(x => x.no === f)?.baslik ?? '')), ...yol.map((s, i) => { const li = kap('li', '', el('b', s.kod ? noktali(s.kod) : '—'), el('span', s.metin)); if (i === yol.length - 1) li.className = 'son'; return li; }));
    k.replaceChildren(el('h3', 'Cetveldeki yeri'), o);
  } catch { k.replaceChildren(el('p', 'Cetvel satırları yüklenemedi. Sayfayı yenile.')); }
}
async function btbCiz(k, gtip) {
  try {
    const idx = await btbIndexYukle(), f = gtip.slice(0, 2), var_ = Object.keys(idx.kodlar).some(c => c.startsWith(f)), s = btbOrnekleri(var_ ? await btbFasilYukle(f) : [], gtip);
    if (!s.toplam) { k.replaceChildren(el('p', 'Sitedeki listede bu alt pozisyon için geçerli BTB yok.', 'muted')); return; }
    k.replaceChildren(el('p', (s.duzey === 12 ? 'Aynı 12 haneli kodda ' : 'Aynı ' + s.duzey + ' haneli grupta ') + s.toplam + ' kayıt. Bu kayıtlar inceleme örneğidir. Geçerli Türk BTB’si, şartları karşılanırsa gümrük idaresini hak sahibine karşı tarife pozisyonu yönünden bağlar (GK m.9).', 'muted'),
      ...s.liste.map(([no, g, tarih, tanim, gerekce]) => kap('details', 'btb', el('summary', no + ' · ' + noktali(g)), el('p', tanim.length > 420 ? tanim.slice(0, 420) + '…' : tanim), el('p', 'Gerekçe: ' + gerekce, 'muted'), kap('p', '', tarih.split('-').reverse().join('.') + ' · ', bag('Bakanlıktaki görseli aç', resimUrl(idx, no), true)))));
  } catch { k.replaceChildren(el('p', 'BTB kayıtları yüklenemedi.')); }
}
async function notCiz(k, gtip) {
  try { const f = await json('fasil/' + gtip.slice(0, 2) + '.json'), d = kap('details', 'btb', el('summary', gtip.slice(0, 2) + '. fasıl notlarını aç (' + f.notlar.length + ' satır)')); d.append(...f.notlar.map(n => el('p', n))); k.replaceChildren(f.notlar.length ? d : el('p', 'Bu fasla ait not yok.', 'muted')); }
  catch { k.replaceChildren(el('p', 'Fasıl notları yüklenemedi.')); }
}

function sekmeAc(id, x, gtip, odak = false) {
  aktifSekme = id;
  for (const b of $('sekmeler').children) { const sec = b.dataset.sekme === id; b.setAttribute('aria-selected', String(sec)); b.tabIndex = sec ? 0 : -1; if (sec) { $('sekme-panel').setAttribute('aria-labelledby', b.id); if (odak) b.focus(); const s = $('sekmeler'); s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } }
  $('sekme-panel').replaceChildren(...PANEL[id](x, gtip).filter(Boolean));
}
function sekmeler(x, gtip) {
  const liste = SEKME.filter(([id]) => x || ['ozet', 'dayanak'].includes(id));
  if (!liste.some(s => s[0] === aktifSekme)) aktifSekme = 'ozet';
  $('sekmeler').replaceChildren(...liste.map(([id, ad]) => { const b = dugme(ad, () => sekmeAc(id, x, gtip)); b.id = 'sekme-' + id; b.dataset.sekme = id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'sekme-panel'); return b; }));
  $('sekmeler').onkeydown = e => { const i = liste.findIndex(s => s[0] === aktifSekme), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: liste.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); sekmeAc(liste[(n + liste.length) % liste.length][0], x, gtip, true); };
  sekmeAc(aktifSekme, x, gtip);
}
function kimlik(x, gtip) {
  const cevap = x && el('div', '', 'dort-cevap');
  if (x) for (const [s, c] of [['Neye benzer?', x.gorunum], ['Bu eşya nedir?', x.kisa], ['Neden bu sınıf?', x.neden], ['Neyle karışır?', x.karisan.map(k => k.ad).join(', ')]]) cevap.append(kap('div', '', el('strong', s), el('span', c)));
  const kaynak = pozisyonEsyalari(gtip);
  const diger = koddanEsya(gtip).filter(k => k !== x);
  const ayni = x && diger.length && kap('p', 'ayni-kod', 'Bu koda uyan başka anlatım: ', ...diger.flatMap((k, i) => [i ? ', ' : '', bag(k.ad, '?esya=' + k.id)]));
  const ornek = x ? { duzey: 0, liste: [] } : kodOrnekleri(gtip), [ilk, ...digerleri] = ornek.liste;
  const yok = !x && kap('div', '', ilk && el('p', (ornek.duzey === 12 ? 'Bu kodda örnek eşya: ' : 'Aynı alt pozisyonda (' + noktali(gtip.slice(0, 6)) + ') örnek eşya: ') + ornek.liste.map(k => k.ad).join(', ') + '.', 'ornek-ad'), el('p', ilk ? 'Ayrıntılı anlatımı henüz yok. Aşağıda cetveldeki yeri, fasıl notları ve varsa BTB örnekleri var.' : 'Bu kod için hazır anlatım ve çizim henüz yok. Aşağıda cetveldeki yeri, fasıl notları ve varsa BTB örnekleri var.'),
    digerleri.length && kap('div', 'ornekler', ...digerleri.map(k => kap('figure', '', hazirCizim(k.no), el('figcaption', k.ad)))), kaynak.length && kap('p', '', 'Aynı pozisyonda anlatılan eşya: ', ...kaynak.flatMap((k, i) => [i ? ', ' : '', bag(k.ad, '?esya=' + k.id)])));
  const h = el('h2', x ? x.ad : 'GTİP ' + noktali(gtip)); h.id = 'esya-ad'; h.tabIndex = -1;
  $('kimlik').replaceChildren(kap('div', 'kimlik-gorsel', x ? gorsel(x.cizim, x.ad + ', temsilî çizim') : ilk ? kap('figure', 'ilk-ornek', hazirCizim(ilk.no), el('figcaption', ilk.ad)) : bosGorsel(), (x || ilk) && el('p', TEMSILI, 'temsili')),
    kap('div', '', h, kap('p', 'kimlik-kod', el('span', noktali(gtip), 'num'), el('span', x && gtip === x.ornek ? 'örnek kod' : 'seçtiğin kod')), cevap, ayni, yok));
  $('uyari').hidden = !x && !ilk;
  $('gecisler').replaceChildren(...[['Vergi hesabı', '../hesap/?gtip=' + gtip, 'Bütün vergileri gör'], ['Saptırma riski', '../avci/?gtip=' + gtip, 'Tarife Karşılaştırma'], ['Muayene kontrol listesi', '../muayene-kontrol/?gtip=' + gtip, 'Belge ve denetim kalemleri'], ['Yolcu muayenesi', '../yolcu/', 'Yolcu beraberindeyse'], ['Araştırma', '../kart/?gtip=' + gtip, 'Önlemler ve kaynaklar'], ['Sörf', '../sorf/#' + gtip.slice(0, 4), 'Komşu satırlar']].map(([ad, url, not]) => { const a = bag('', url); a.append(el('strong', ad), el('span', not)); return a; }));
}

// ---- Gezinme: ?gtip=…, ?esya=…; geri tuşu çalışır.
function git(p, { gecmis = true, odak = true } = {}) {
  const benim = ++tur, d = rakam(p.gtip); let x = p.esya ? esyaBul(p.esya) : null, gtip = d;
  $('durum').textContent = '';
  if (!x && d.length === 12) x = koddanEsya(d)[0] ?? null;
  if (x && d.length !== 12) gtip = x.ornek;
  const acik = Boolean(x) || d.length === 12;
  if (!acik && d.length >= 2) { $('sorgu').value = noktali(d); oner(); }
  $('ana').hidden = acik; $('esya').hidden = !acik; oneriKapat(acik);
  if (gecmis) history.pushState(p, '', acik ? '?' + new URLSearchParams(p.esya && x ? { esya: x.id } : { gtip }) : location.pathname);
  document.title = (acik ? (x?.ad ?? noktali(gtip)) + ' · ' : '') + 'GTİP Tanıtım · sawmua';
  if (!acik || benim !== tur) return;
  aktifSekme = x ? 'nedir' : 'ozet'; kimlik(x, gtip); sekmeler(x, gtip);
  if (odak) { $('esya').scrollIntoView({ block: 'start' }); $('esya-ad').focus({ preventScroll: true }); }
}
document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="?"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return; e.preventDefault(); git(Object.fromEntries(new URLSearchParams(a.getAttribute('href')))); });
window.addEventListener('popstate', () => git(Object.fromEntries(new URLSearchParams(location.search)), { gecmis: false }));
$('vitrine').onclick = e => { e.preventDefault(); git({}); $('sorgu').focus(); };

// ---- Arama: hazır eşyalar hemen; cetvel satırları yüklenince eklenir.
let aramaNo = 0, bekle;
function oneriKapat(temizle) { $('oneriler').hidden = true; $('sorgu').setAttribute('aria-expanded', 'false'); if (temizle) $('sorgu').value = ''; }
function satir(ad, alt, p, resim) { const li = el('li'), a = bag('', '?' + new URLSearchParams(p)); if (resim) a.append(typeof resim === 'string' ? svg(cizim(resim), 'mini') : resim); a.append(kap('span', '', el('strong', ad), el('span', alt))); li.append(a); return li; }
async function oner() {
  const q = $('sorgu').value.trim(), no = ++aramaNo, kod = /^[\d.\s]+$/.test(q) ? rakam(q) : '', kutu = $('oneriler');
  if (kod ? kod.length < 4 : q.length < 2) { kutu.hidden = true; return; }
  const hazir = kod ? koddanEsya(kod) : esyaAra(q), bas = hazir.slice(0, 5).map(x => satir(x.ad, 'Hazır anlatım · ' + noktali(kod.length === 12 ? kod : x.ornek), kod.length === 12 ? { gtip: kod } : { esya: x.id }, x.cizim));
  const cizimli = hazirOneri(q, 6).map(x => satir(x.ad, 'Çizimli örnek · ' + x.gtip, { gtip: rakam(x.gtip) }, hazirCizim(x.no, 'mini'))); bas.push(...cizimli);
  const goster = ek => { kutu.replaceChildren(...bas, ...ek); kutu.hidden = false; $('sorgu').setAttribute('aria-expanded', 'true'); };
  goster([el('li', 'Cetvelde aranıyor…', 'muted')]);
  try {
    const idx = await cetvelIndeksi(); if (no !== aramaNo) return;
    const r = kod ? idx.filter(x => x.r[0].startsWith(kod)).slice(0, 8).map(x => ({ gtip: x.r[0], tanim: x.r[1], ust: x.r[2] ?? '' })) : adaGoreAra(idx, q, 8);
    goster(r.length ? r.map(x => satir(noktali(x.gtip), (x.ust ? kisa(x.ust) + ' › ' : '') + kisa(x.tanim), { gtip: x.gtip })) : bas.length ? [] : [el('li', 'Sonuç yok. Başka bir ad veya en az 4 hane dene.', 'muted')]);
  } catch { if (no === aramaNo) goster([el('li', 'Cetvel yüklenemedi; yalnız hazır anlatımlar gösteriliyor.', 'muted')]); }
}
const kisa = (m, n = 90) => m.length > n ? m.slice(0, n) + '…' : m;
$('sorgu').oninput = () => { clearTimeout(bekle); bekle = setTimeout(oner, 160); };
$('sorgu').onkeydown = e => { if (e.key === 'Escape') oneriKapat(); if (e.key === 'ArrowDown') { const a = $('oneriler').querySelector('a'); if (a) { e.preventDefault(); a.focus(); } } };
$('oneriler').onkeydown = e => { const l = [...$('oneriler').querySelectorAll('a')], i = l.indexOf(document.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); l[Math.min(i + 1, l.length - 1)]?.focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); (l[i - 1] ?? $('sorgu')).focus(); } if (e.key === 'Escape') { oneriKapat(); $('sorgu').focus(); } };
$('arama').onsubmit = async e => {
  e.preventDefault(); clearTimeout(bekle); const q = $('sorgu').value.trim(), kod = /^[\d.\s]+$/.test(q) ? rakam(q) : '';
  if (kod.length === 12) { git({ gtip: kod }); return; }
  if (kod && (kod.length < 4 || kod.length > 12)) { $('durum').textContent = 'GTİP 4 ile 12 hane arasında olmalı.'; return; }
  const x = !kod && esyaAra(q)[0]; if (x) { git({ esya: x.id }); return; }
  await oner(); $('oneriler').querySelector('a')?.focus();
};

// ---- Cetvelden seçim: fasıl → pozisyon → 12 hane
$('agac').addEventListener('toggle', async () => {
  if (!$('agac').open || $('sec-fasil').options.length > 1) return;
  try { const g = await json('genel.json'); $('sec-fasil').append(...g.bolumler.flatMap(b => b.fasillar).filter(f => f.dosya).map(f => new Option(f.no + ' · ' + kisa(f.baslik, 70), f.no))); } catch { $('agac-liste').replaceChildren(el('p', 'Cetvel yüklenemedi.')); }
});
$('sec-fasil').onchange = async () => {
  const f = $('sec-fasil').value; $('sec-poz').length = 1; $('sec-poz').disabled = !f; $('agac-liste').replaceChildren(); if (!f) return;
  try { const a = await json('agac/' + f + '.json'); if ($('sec-fasil').value !== f) return; const g = new Set(); for (const [k, d, m] of a.satirlar) if (d === 0 && k && !g.has(k.slice(0, 4))) { g.add(k.slice(0, 4)); $('sec-poz').append(new Option(noktali(k.slice(0, 4)) + ' · ' + kisa(m, 80), k.slice(0, 4))); } } catch { $('agac-liste').replaceChildren(el('p', 'Fasıl yüklenemedi.')); }
};
$('sec-poz').onchange = async () => {
  const p = $('sec-poz').value; if (!p) { $('agac-liste').replaceChildren(); return; }
  const a = await json('agac/' + p.slice(0, 2) + '.json'), u = el('ul', '', 'agac-kodlar');
  const son = a.satirlar.filter(s => s[0].length === 12 && s[0].startsWith(p));
  u.append(...son.map(s => { const y = cetvelYolu(a.satirlar, s[0]).slice(1, -1).map(z => z.metin).filter(m => m !== 'Diğerleri').at(-1); const li = kap('li', '', bag(noktali(s[0]), '?gtip=' + s[0]), el('span', (y ? kisa(y, 70) + ' › ' : '') + s[2])); if (koddanEsya(s[0]).length) li.append(el('em', 'görselli')); return li; }));
  $('agac-liste').replaceChildren(u);
};

vitrin();
git(Object.fromEntries(new URLSearchParams(location.search)), { gecmis: false, odak: false });
if (location.hash.startsWith('#karsi-')) { const d = document.getElementById(location.hash.slice(1)); if (d) { d.open = true; d.scrollIntoView(); } }
