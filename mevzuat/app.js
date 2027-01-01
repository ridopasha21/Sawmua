import { BELGELER, DEGISIKLIKLER } from '../data/mevzuat.js';
import { REHBERLER } from '../data/rehberler.js';
import { ara, eskimis } from '../modules/mevzuat-search.js';
import { dinle, dinleDugmesi } from '../modules/sesli.js';
import { TUR_SIRASI, bolumler, enIyiMadde, isBasligi, kutuphane, resmiAdres, sade, turAdi, vurgula } from '../modules/mevzuat-kutuphane.js';
import { GECMISI_OLAN, guncelMi, oncekiGun, tarihSonucu } from '../modules/mevzuat-gecmis.js';

const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const link = (text, href) => Object.assign(el('a', text), { href, target: '_blank', rel: 'noopener noreferrer' });
const tr = d => d ? d.split('-').reverse().join('.') : '—';
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
const byId = new Map(BELGELER.map(b => [b.id, b]));

function kunye(b) {
  const parts = [];
  if (b.no) parts.push('Sayı ' + b.no);
  if (b.kabul) parts.push('Kabul ' + tr(b.kabul));
  if (b.rg) parts.push('RG ' + tr(b.rg.tarih) + (b.rg.sayi ? ' · ' + b.rg.sayi : '') + (b.rg.mukerrer ? ' (mükerrer)' : ''));
  if (b.yururluk) parts.push('Yürürlük ' + tr(b.yururluk));
  return parts.length ? parts.join(' · ') : 'Künye doğrulanmadı';
}
function maddeUrl(b, no) { return b.maddeler?.find(m => m.no === no)?.url ?? b.url; }
function refs(dayanak) {
  const p = el('p', '', 'refs');
  for (const d of dayanak) {
    const b = byId.get(d.belge);
    if (b) p.append(link((b.no ? b.no + ' ' : '') + (d.madde ? 'm.' + d.madde : b.ad), d.madde ? maddeUrl(b, d.madde) : b.url));
  }
  return p;
}
function checked(date) {
  const s = el('span', tr(date));
  if (eskimis(date, today)) { s.className = 'stale'; s.textContent += ' · yeniden kontrol et'; }
  return s;
}

function renderGuides() {
  const host = $('guides');
  for (const r of REHBERLER) {
    const box = el('details', '', 'guide'); box.id = 'rehber-' + r.id;
    const sum = el('summary'); sum.append(el('strong', r.baslik)); box.append(sum, el('p', r.ozet, 'muted'));
    const ol = el('ol');
    for (const a of r.adimlar) { const li = el('li', a.metin); li.append(refs(a.dayanak)); ol.append(li); }
    const meta = el('small'); meta.append('Son kontrol: ', checked(r.kontrol));
    box.append(ol, meta); host.append(box);
  }
}
function renderDocs() {
  const body = $('docs').tBodies[0];
  for (const b of BELGELER) {
    const row = el('tr'), name = el('td');
    name.append(link(b.ad, b.url));
    if (b.maddeler?.length) { const m = el('small'); for (const x of b.maddeler) m.append(link('m.' + x.no + ' · ' + x.konu, x.url), ' '); name.append(m); }
    if (b.fihrist) { const f = el('small'); f.append(link('Mevzuat Bilgi Sistemi kaydı', b.fihrist)); name.append(f); }
    row.append(name, el('td', b.tur), el('td', kunye(b)));
    const c = el('td'); c.append(checked(b.kontrol)); row.append(c); body.append(row);
  }
}
const degisiklikId = d => 'degisiklik-' + d.belge + '-' + d.tarih;
function renderChanges() {
  const host = $('changes');
  for (const d of [...DEGISIKLIKLER].sort((a, b) => b.tarih.localeCompare(a.tarih))) {
    const li = el('li'), b = byId.get(d.belge);
    li.id = degisiklikId(d);
    li.append(el('strong', tr(d.tarih) + ' · ' + (b?.ad ?? d.belge)), el('span', ' — ' + d.ozet));
    if (d.yururluk) {
      const info = el('small', 'Yürürlük: ' + tr(d.yururluk) + (d.yururluk > today ? ' · Henüz yürürlükte değil' : ''));
      li.append(info);
    }
    const s = el('small'); s.append(link('Resmî kaynak', d.url), ' · Uygulamada: ');
    if (d.durum) s.append(el('span', d.durum === 'kapsam-disi' ? 'İthalat kapsamı dışında' : 'Elle kontrol', 'kind'));
    s.append(d.uygulamada); li.append(s);
    if (d.gtipler?.length) li.append(el('small', 'İlgili GTİP: ' + d.gtipler.join(' · ')));
    host.append(li);
  }
}
// Rehberler, değişiklik kaydı ve hesap kaynakları: kütüphanede olmayan site notları.
function renderNotes() {
  const q = $('q').value, host = $('results'); host.replaceChildren();
  const hits = ara(q, { belgeler: BELGELER, rehberler: REHBERLER, degisiklikler: DEGISIKLIKLER }).filter(h => ['degisiklik', 'rehber', 'adim'].includes(h.tur)).slice(0, 8);
  for (const h of hits) {
    const li = el('li');
    if (h.tur === 'degisiklik') {
      const d = h.degisiklik, a = Object.assign(el('a', (h.belge?.ad ?? d.belge) + ' · değişiklik kaydı'), { href: '#' + degisiklikId(d) });
      a.onclick = () => { $('degisiklik-kutu').open = true; };
      li.append(el('span', 'Değişiklik', 'kind'), a, el('small', d.ozet));
    }
    else if (h.tur === 'rehber') { const a = Object.assign(el('a', h.rehber.baslik), { href: '#rehber-' + h.rehber.id }); a.onclick = () => { $('rehber-kutu').open = true; $('rehber-' + h.rehber.id).open = true; }; li.append(el('span', 'Rehber', 'kind'), a, el('small', h.rehber.ozet)); }
    else { li.append(el('span', 'Adım ' + h.sira, 'kind'), el('span', h.adim.metin), el('small', h.rehber.baslik), refs(h.adim.dayanak)); }
    host.append(li);
  }
  $('notlar').hidden = !hits.length;
}

// --- Kütüphane ---
const VERI = new URL('../data/mevzuat/', import.meta.url);
const getir = async yol => { const r = await fetch(new URL(yol, VERI)); if (!r.ok) throw new Error(yol + ' ' + r.status); return r.json(); };
const bellek = new Map();
const bir = yol => { if (!bellek.has(yol)) bellek.set(yol, getir(yol).catch(e => { bellek.delete(yol); throw e; })); return bellek.get(yol); };
const SAYFA = 20;
let K, D, I = null, is = null, tur = null, rejim = null, adet = SAYFA, istek = 0;
const araVeri = {}, maddeAra = {}, ILK_MADDE = 5; let maddeAdet = ILK_MADDE, listeYeri = 0;
const adres = (b, m) => '#belge=' + encodeURIComponent(b.i) + (m ? '&m=' + encodeURIComponent(m) : '');
const maddeYaz = m => /^\d/.test(m) ? 'm.' + m : m.replace(/^(\S+) /, '$1 m.');

const ESKI_GUN = 14;   // scripts/mevzuat-guncelle.py en geç 7 günde bir yeniler
function kunyeSatiri(b) {
  const p = [turAdi(b)];
  if (b.n && b.t !== 'teblig') p.push(b.n);
  if (b.g) p.push((b.t === 'genelge' || b.t === 'yazi' ? '' : 'RG ') + tr(b.g) + (b.s ? '/' + b.s : '') + (b.m ? (b.m > 1 ? ` (${b.m}. mükerrer)` : ' (mükerrer)') : ''));
  if (b.d) p.push(b.d);
  return p.join(' · ');
}
function durumu(b) {
  const d = K.durum(b); if (!d) return '';
  return Object.assign(el('span', d.ad + (b.vt && d.kod !== 'cikti' ? ` (${tr(b.vt)})` : ''), 'mvz-durumu d-' + d.grup), { title: d.dayanak });
}
function vurgulu(tag, metin, kokler, cls) {
  const n = el(tag, '', cls);
  for (const x of vurgula(metin, kokler)) n.append(x.v ? el('mark', x.t) : x.t);
  return n;
}
function belgeSatiri(b, m) {
  const a = Object.assign(el('a', b.a), { href: adres(b, m) });
  return a;
}

function turleriCiz() {
  const host = $('turler');
  for (const t of [null, ...TUR_SIRASI]) {
    const b = el('button', t ?? 'Tümü', 'mvz-cip'); b.type = 'button'; b.setAttribute('aria-pressed', String(t === tur)); b.dataset.tur = t ?? '';
    b.onclick = () => { tur = t; adet = SAYFA; for (const x of host.children) x.setAttribute('aria-pressed', String(x === b)); listele(); };
    host.append(b);
  }
}

/** Rejim düğmeleri: Gümrük Kanunu’nun rejim bölümleri. Seçili rejim adreste durur (#rejim=3). */
function rejimleriCiz() {
  D.rejimler.forEach((r, n) => {
    const b = el('button', r.kisa, 'mvz-cip'); b.type = 'button'; b.dataset.rejim = n; b.setAttribute('aria-pressed', 'false');
    b.append(' ', el('small', D.belgeler.filter(x => x.r?.includes(n)).length.toLocaleString('tr-TR')));
    b.onclick = () => { const yeni = rejim === n ? '#' : '#rejim=' + n; if (location.hash === yeni || (yeni === '#' && !location.hash)) rejimSec(rejim === n ? null : n); else location.hash = yeni; };
    $(r.diger ? 'diger-rejim' : 'rejimler').append(b);
  });
}
function rejimSec(n) {
  if (!D.rejimler[n]) n = null;
  const degisti = n !== rejim; rejim = n;
  for (const b of document.querySelectorAll('[data-rejim]')) b.setAttribute('aria-pressed', String(+b.dataset.rejim === n));
  const host = $('rejim-kutu'), r = D.rejimler[n]; host.hidden = !r; host.replaceChildren();
  if (r) {
    host.append(el('h2', r.ad)); const p = el('p', 'Maddeleri: ');
    r.yer.forEach(([i, a, z], x) => { const b = K.belge(i); if (x) p.append(' · '); p.append(Object.assign(el('a', `${YER_AD[i] ?? b.a} m.${a}–${z}`), { href: adres(b, String(a)) })); });
    host.append(p);
  }
  if (degisti) { adet = SAYFA; listele(); if (r && host.getBoundingClientRect().top > innerHeight - 160) host.scrollIntoView({ block: 'start' }); }
}
const YER_AD = { '1.5.4458': 'Gümrük Kanunu', '7.5.13472': 'Gümrük Yönetmeliği', '20.5.200915481': '2009/15481 sayılı Karar' };

/** Yapılan işe göre başlıklar. Seçim adreste durur (#is=ithalat, #is=ithalat/gecici, #is=yok). */
function isleriCiz() {
  const say = s => D.belgeler.filter(b => I.uyar(b.i, s)).length.toLocaleString('tr-TR'), host = $('isler');
  for (const b of I.basliklar) {
    const li = el('li'), a = Object.assign(el('a', '', 'mvz-is'), { href: '#is=' + b.k });
    a.append(el('strong', b.ad), el('span', b.aciklama), el('small', say(b.k) + ' belge')); li.append(a); host.append(li);
  }
  $('is-yok').append(Object.assign(el('a', say('yok') + ' belge sınıflanmadı'), { href: '#is=yok' }));
}
function isSec(s) {
  const x = I && s ? I.bul(s) : null; if (!x) s = null;
  const degisti = s !== is; is = s;
  const host = $('is-kutu'); host.hidden = !x; host.replaceChildren();
  if (x) {
    host.append(Object.assign(el('a', '‹ Bütün başlıklar', 'mvz-geri'), { href: '#' }), el('h2', x.baslik.ad));
    if (s === 'yok') host.append(el('p', 'Konusu adından, atıflarından ya da metninden kesin çıkmayan belgeler. Yanlış başlığa konmadı.', 'muted'));
    const alt = el('div', '', 'mvz-cipler'); alt.setAttribute('role', 'group'); alt.setAttribute('aria-label', 'Alt başlıklar');
    for (const a of x.baslik.alt.length ? [null, ...x.baslik.alt] : []) {
      const yol = x.baslik.k + (a ? '/' + a.k : ''), c = Object.assign(el('a', a?.ad ?? 'Hepsi', 'mvz-cip'), { href: '#is=' + yol });
      if (yol === s) c.setAttribute('aria-current', 'true');
      c.append(' ', el('small', D.belgeler.filter(b => I.uyar(b.i, yol)).length.toLocaleString('tr-TR'))); alt.append(c);
    }
    host.append(alt);
  }
  if (degisti) { adet = SAYFA; listele(); if (x && (host.getBoundingClientRect().top < 0 || host.getBoundingClientRect().top > innerHeight - 200)) host.scrollIntoView({ block: 'start' }); }
}

let maddeHazir = false;
/** Aranan sözcüklerin geçtiği maddeler, belgelerden önce. */
function maddeSonuclari(L, no) {
  const kutu = $('madde-sonuc'), host = $('maddeler'); host.replaceChildren(); $('madde-devam').replaceChildren(); kutu.hidden = !L.length;
  if (!L.length) return;
  $('madde-say').textContent = L.length.toLocaleString('tr-TR') + ' madde';
  for (const x of L.slice(0, maddeAdet)) {
    const li = el('li', '', 'mvz-satir'), ust = el('div', '', 'mvz-satir-ust');
    ust.append(Object.assign(el('a', maddeYaz(x.madde) + (x.baslik ? ' ' + x.baslik.replace(/\s*\[\d+\]/g, '') : '')), { href: adres(x.belge, x.madde) }));
    li.append(ust, el('small', x.belge.a)); host.append(li);
    gorununce(li, async () => {
      try {
        const m = await bir(`metin/${x.belge.i}.json`); if (no !== istek) return;
        const e = enIyiMadde(m.filter(y => y.n === x.madde), x.kokler); if (!e) return;
        const p = el('p', '', 'mvz-alinti'); p.append(vurgulu('span', e.parca, x.kokler)); li.append(p);
      } catch {}
    });
  }
  if (L.length > maddeAdet) { const b = el('button', 'Daha fazla madde göster'); b.type = 'button'; b.onclick = () => { maddeAdet += 15; maddeSonuclari(L, no); }; $('madde-devam').append(b); }
}

async function listele() {
  suzOzeti();
  $('is-bolum').hidden = !I || !!is || rejim !== null || !!$('q').value.trim();   // aranırken sonuç kutunun hemen altında kalır
  if (!K) return;
  const no = ++istek, q = $('q').value.trim(), konu = $('konu').value === '' ? null : +$('konu').value;
  if (q && !maddeHazir) { try { K.maddeleriKoy(await bir('madde.json')); maddeHazir = true; } catch {} if (no !== istek) return; }
  const eksik = K.parcalar(q).filter(p => !araVeri[p]), eksikMadde = K.maddeParcalari(q).filter(p => !maddeAra[p]);
  const uygun = is ? id => I.uyar(id, is) : null;
  const ciz = tam => {
    const maddeler = tam ? K.maddeBul(q, { tur, konu, rejim, uygun, ara: maddeAra }) : [];
    const hits = K.bul(q, { tur, konu, rejim, uygun, yururlukte: $('yururlukte').checked, ara: araVeri, maddeler }), host = $('kutuphane'); bakan.disconnect(); host.replaceChildren(); maddeSonuclari(maddeler, no);
    const kokler = K.kokler(q);
    $('count').textContent = q ? (hits.length ? hits.length.toLocaleString('tr-TR') + ' belge' + (tam ? '' : ' · metinler aranıyor…') : tam ? 'Belge bulunamadı. Daha az ya da farklı sözcükle dene.' : 'Metinler aranıyor…')
      : hits.length.toLocaleString('tr-TR') + (is ? ` belge, ${hits.filter(h => K.durum(h.belge)?.grup === 'var').length.toLocaleString('tr-TR')} tanesi yürürlükte ve üstte` : ' belge, en çok anılanlar üstte');
    for (const h of hits.slice(0, adet)) {
      const li = el('li', '', 'mvz-satir'), ust = el('div', '', 'mvz-satir-ust');
      ust.append(belgeSatiri(h.belge), durumu(h.belge));
      li.append(ust, el('small', kunyeSatiri(h.belge)));
      if (K.etki[h.i]) li.append(el('span', K.etki[h.i].toLocaleString('tr-TR') + ' belge buna dayanıyor ya da atıf yapıyor', 'mvz-etki'));
      host.append(li);
      if (kokler.length && h.belge.x && tam) gorununce(li, () => alinti(li, h.belge, kokler, no));
    }
    const devam = $('devam'); devam.replaceChildren();
    if (hits.length > adet) { const b = el('button', 'Daha fazla göster'); b.type = 'button'; b.onclick = () => { adet += SAYFA; listele(); }; devam.append(b); }
  };
  const mad = $('maddeye'); mad.replaceChildren();
  for (const mi of q ? K.maddeIstekleri(q) : []) { const a = Object.assign(el('a', `${mi.belge.a}, madde ${mi.madde}`, 'mvz-maddeye'), { href: adres(mi.belge, mi.madde) }); a.append(el('span', 'Maddeyi ve ilişkilerini aç')); mad.append(a); }
  const bekleyen = [...eksik.map(async p => { araVeri[p] = await bir(`ara/${p}.json`); }), ...eksikMadde.map(async p => { maddeAra[p] = await bir(`ara-madde/${p}.json`); })];
  ciz(!bekleyen.length);
  if (bekleyen.length) {
    const r = await Promise.allSettled(bekleyen);
    if (no !== istek) return;
    ciz(true);
    if (r.some(x => x.status === 'rejected')) $('count').textContent += ' · bazı metinlerde arama yapılamadı, bağlantını kontrol et';
  }
}
// Alıntı için belge metni indirilir; yalnız ekrana gelen satırlarda, boşuna veri harcanmasın.
const bakan = new IntersectionObserver(L => { for (const x of L) if (x.isIntersecting) { bakan.unobserve(x.target); x.target.gorundu?.(); } }, { rootMargin: '200px' });
function gorununce(n, f) { n.gorundu = f; bakan.observe(n); }
async function alinti(li, b, kokler, no) {
  try {
    const m = await bir(`metin/${b.i}.json`); if (no !== istek) return;
    const e = enIyiMadde(m, kokler); if (!e) return;
    const p = el('p', '', 'mvz-alinti');
    if (e.n) p.append(Object.assign(el('a', maddeYaz(e.n) + (e.b ? ' ' + e.b : '')), { href: adres(b, e.n) }), ' ');
    p.append(vurgulu('span', e.parca, kokler)); li.append(p);
  } catch {}
}

// --- Belge ekranı ---
function dugum(b, dm, m) {
  const li = el('li'), a = belgeSatiri(b, dm?.length === 1 ? dm[0] : null); li.append(a);
  if (['yok', 'ileri'].includes(K.durum(b)?.grup)) li.append(' ', durumu(b));
  li.append(el('small', kunyeSatiri(b)));
  if (dm?.length || m?.length) {
    const p = el('small', '', 'mvz-maddeler');
    if (m?.length) p.append('Bu belgede: ', m.slice(0, 12).map(maddeYaz).join(', ') + (m.length > 12 ? ' …' : ''));
    if (dm?.length) { if (m?.length) p.append(' · '); p.append('İlgili madde: '); dm.slice(0, 12).forEach((x, i) => p.append(i ? ', ' : '', Object.assign(el('a', maddeYaz(x)), { href: adres(b, x) }))); if (dm.length > 12) p.append(' …'); }
    li.append(p);
  }
  return li;
}
function grupKutusu(g, acik) {
  const d = el('details', '', 'mvz-grup g-' + g.yon + '-' + g.tur); d.open = acik;
  const s = el('summary'); s.append(el('b', g.liste.length.toLocaleString('tr-TR')), el('span', g.ad)); d.append(s);
  const ul = el('ul'); d.append(ul);
  let n = 0;
  const ekle = () => {
    for (const x of g.liste.slice(n, n + 25)) ul.append(dugum(x.belge, x.dm, x.m));
    n += 25; d.querySelector('button')?.remove();
    if (n < g.liste.length) { const b = el('button', `Kalan ${g.liste.length - n} belgeyi göster`); b.type = 'button'; b.onclick = ekle; d.append(b); }
  };
  if (acik) ekle(); else d.addEventListener('toggle', () => { if (!n) ekle(); }, { once: true });
  return d;
}
/** Dayanak haritası: üstte belgenin dayandıkları, ortada kendisi, altta ona dayananlar. */
function harita(b) {
  const g = K.gruplar(b.i), kat = K.zincir(b.i), aciklar = b.t === 'genelge' || b.t === 'yazi';
  const anilan = aciklar && !kat.length ? (g.find(x => x.yon === 'cikan' && x.tur === 'a')?.liste ?? []).map(x => x.belge).filter(x => x.t !== 'genelge' && x.t !== 'yazi') : [];
  const box = el('section', '', 'mvz-harita'); box.setAttribute('aria-label', 'İlişki haritası');
  box.append(el('h2', 'Neye dayanıyor, neyi destekliyor'));
  if (!g.length) { box.append(el('p', 'Bu belge için metinlerde açık bir bağ bulunamadı.', 'muted')); return box; }
  const seri = el('div', '', 'mvz-katlar');
  if (anilan.length) { box.append(el('p', 'Üstte, bu yazının uygulamasını anlattığı ya da andığı mevzuat var.', 'muted mvz-not')); kat.push(anilan); }
  for (const k of kat) {
    const r = el('div', '', 'mvz-katman');
    for (const x of k.slice(0, 4)) { const a = belgeSatiri(x); a.className = 'mvz-dugum'; a.prepend(el('small', turAdi(x))); r.append(a); }
    if (k.length > 4) r.append(el('small', `ve ${k.length - 4} belge daha`, 'muted'));
    seri.append(r);
  }
  const ben = el('div', '', 'mvz-katman'), o = el('div', '', 'mvz-dugum mvz-ben'); o.append(el('small', turAdi(b)), b.a); ben.append(o); seri.append(ben);
  box.append(seri);
  const kutu = (liste, cls, baslik) => {
    if (!liste.length) return;
    const r = el('div', '', cls); if (baslik) r.append(el('h3', baslik));
    for (const x of liste) r.append(grupKutusu(x, x.liste.length <= 6 && (x.tur !== 'a' || aciklar)));
    box.append(r);
  };
  kutu(g.filter(x => x.yon === 'giren'), 'mvz-alt');
  kutu(g.filter(x => x.yon === 'cikan'), 'mvz-ust', 'Bu belgenin andıkları');
  return box;
}

/** Kaldıran belge, maddesi, günü ve geçiş hükmü (data/mevzuat-kaldiran.json). */
async function kaldiranYaz(host, id) {
  let x; try { x = (await bir('../mevzuat-kaldiran.json'))[id]; } catch { host.textContent = 'Kaldıran belgenin bilgisi yüklenemedi.'; return; }
  if (!x) return;
  if (x.d) { const p = el('p', x.g); if (x.a) p.append(' Yenisi: ', link(x.a, x.u)); host.append(p); return; }
  const p = el('p', tr(x.t) + ' tarihinde kalktı. Kaldıran: '); p.append(link(x.a, x.u), `, madde ${x.m}.`); host.append(p);
  if (!x.g) return;
  const d = el('details', '', 'mvz-gecis'); d.append(el('summary', 'Geçiş hükmü: eski tebliğ hangi işlemde uygulanır?'), ...x.g.split('\n').map(t => el('p', t)), el('p', '“Bu Tebliğ” burada yukarıdaki kaldıran tebliğdir.', 'muted'));
  host.append(d);
}

async function belgeAc(id, madde, gun) {
  const b = K.belge(id), host = $('belge-gorunum');
  if (!$('liste-gorunum').hidden) listeYeri = scrollY;
  $('liste-gorunum').hidden = true; host.hidden = false; host.replaceChildren();
  const geri = Object.assign(el('a', '‹ Mevzuat listesi', 'mvz-geri'), { href: is ? '#is=' + is : rejim === null ? '#' : '#rejim=' + rejim });
  if (!b) { host.append(geri, el('p', 'Bu belge dizinde yok. Bağlantı eski olabilir; listeden ara.')); return; }
  document.title = b.a + ' · sawmua';
  const bas = el('header', '', 'mvz-bas');
  bas.append(el('p', D.konular[b.k], 'eyebrow'), el('h1', b.a));
  bas.append(el('p', kunyeSatiri(b), 'muted'));
  const d = K.durum(b);
  if (d) {
    const p = el('p', '', 'mvz-yururluk'); p.append(durumu(b), ' ', d.dayanak);
    const kaldiran = K.gruplar(b.i).find(x => x.yon === 'giren' && x.tur === 'k' && d.kod === 'kalkti')?.liste[0];
    if (b.kl) { const yer = el('div', '', 'mvz-yururluk'); bas.append(p, yer); kaldiranYaz(yer, b.i); } else {
      if (kaldiran) p.append(' Kaldıran: ', belgeSatiri(kaldiran.belge));
      bas.append(p);
    }
  }
  if (b.r && b.r.length <= 4) { const p = el('p', '', 'mvz-cipler mvz-rejim-bag'); for (const n of b.r) p.append(Object.assign(el('a', D.rejimler[n].ad), { href: '#rejim=' + n })); bas.append(p); }
  const eylem = el('p', '', 'mvz-eylem'); eylem.append(link(b.u?.includes('resmigazete') ? 'Resmî Gazete’de aç' : 'Resmî metni aç', resmiAdres(b)));
  (b.e ?? []).forEach((u, i) => eylem.append(link('Ek ' + (i + 1), u)));
  for (const [ad, u] of b.ek ?? []) eylem.append(link(ad, u));
  bas.append(eylem);
  const govde = el('div', '', 'mvz-govde'), metin = el('section', '', 'mvz-metin'), yan = harita(b);
  metin.setAttribute('aria-label', 'Belge metni');
  govde.append(yan, metin); host.append(geri, bas, govde);
  if (!madde) scrollTo(0, 0);
  if (!b.x) { metin.append(el('h2', 'Metin'), el('p', b.o ? 'Bu genelgenin üzerinde “Hizmete özel” yazıyor. Bakanlık belgeyi kendi sitesinde yayımlıyor; metni burada tutulmuyor, yukarıdaki düğmeyle resmî kaynağından aç.' : 'Bu belgenin metni sitede yok; resmî kaynaktan aç.', 'muted')); return; }
  metin.append(el('p', 'Metin yükleniyor…', 'muted'));
  let m, G = null; const belirtec = location.hash;
  try { [m, G] = await Promise.all([bir(`metin/${b.i}.json`), GECMISI_OLAN.includes(b.i) ? bir(`../mevzuat-gecmis/${b.i}.json`).catch(() => null) : null]); } catch { metin.replaceChildren(el('p', 'Metin yüklenemedi. Bağlantını kontrol edip yeniden dene ya da resmî metni aç.')); return; }
  if (belirtec !== location.hash) return;
  metinCiz(metin, b, m, madde, G, gun);
}

/** Maddenin eski hâli: işlem tarihi yazılınca o gün yürürlükte olan metin, dönemi ve Resmî Gazete kaynağıyla. */
function eskiHali(b, x, G, gun, maddeye) {
  const L = G.maddeler[x.n], d = el('details', '', 'mvz-bag mvz-eski'), id = 'eski-' + x.n, guncel = guncelMi(L, x.t);
  // İlk kaydı boş olan madde sonradan eklenmiştir. `maddeye` yoksa madde bugünkü metinde bulunmaz.
  const ek = L[0].t === null, kez = L.length - 1 - ek, olaylar = G.olaylar?.[x.n] ?? [], mahkeme = o => o.kaynak.some(([k]) => k === 'dipnot');
  d.id = 'eski-m-' + x.n; d.append(el('summary', [/^\d/.test(x.n) ? '* Madde ' + x.n : '* ' + x.n.replace(' ', ' Madde '), ek && `${tr(L[1].bas)} günü eklendi`, kez && `${kez} kez değişti`, olaylar.some(mahkeme) && 'mahkeme kararı var', !maddeye && 'bugünkü metinde yok'].filter(Boolean).join(' · ')));
  const kur = () => {
    const satir = el('div', '', 'mvz-eski-tarih'), et = el('label', 'İşlem tarihi'), g = Object.assign(el('input'), { type: 'date', id, min: L[0].bas, max: today });
    et.htmlFor = id; satir.append(et, g);
    const donem = el('div', '', 'mvz-cipler'), sonuc = el('div', '', 'mvz-eski-metin'); donem.setAttribute('role', 'group'); donem.setAttribute('aria-label', 'Yürürlük dönemleri'); sonuc.setAttribute('aria-live', 'polite');
    L.forEach((s, i) => { const c = el('button', tr(s.bas) + (L[i + 1] ? ' – ' + tr(oncekiGun(L[i + 1].bas)) : guncel ? ' – bugün' : ' sonrası: doğrulanmadı'), 'mvz-cip'); c.type = 'button'; c.onclick = () => { g.value = s.bas; goster(true); }; donem.append(c); });
    const goster = yaz => {
      const s = tarihSonucu(L, g.value, { bugun: today, guncel }); sonuc.replaceChildren();
      [...donem.children].forEach((c, i) => c.setAttribute('aria-pressed', String(i === s.sira)));
      if (yaz) history.replaceState(history.state, '', adres(b, x.n) + (s.sira >= 0 ? '&t=' + g.value : ''));
      if (s.kod === 'bos') { sonuc.append(el('p', 'İşlem tarihini yaz ya da bir dönem seç.', 'muted')); return; }
      if (s.kod === 'gelecek') { sonuc.append(el('p', 'Bu tarih henüz gelmedi. Bugün ya da daha eski bir tarih yaz.', 'warning')); return; }
      if (s.kod === 'once') { sonuc.append(el('p', G.kismi ? `Maddenin ${tr(L[0].bas)} gününden önceki metni burada yok. Daha eski tarih için resmî metne bak.` : `Bu ${b.t === 'kanun' ? 'Kanun' : 'Yönetmelik'} ${tr(L[0].bas)} tarihinde yürürlüğe girdi. Daha eski tarihin metni burada yok.`, 'warning')); return; }
      if (s.kod === 'dogrulanmadi') { sonuc.append(el('p', `Doğrulanmadı: Madde ${tr(s.bas)} gününden sonra yeniden değişti, bu değişiklik buraya henüz işlenmedi. Bu tarihte hangi metnin yürürlükte olduğu için resmî metne bak.`, 'warning')); return; }
      const olan = olaylar.filter(o => o.gun && o.gun <= g.value), gunsuz = olaylar.filter(o => !o.gun);
      const uyari = s.uyari && !(s.uyari.bit < g.value) ? s.uyari : null, donemi = s.bit ? `${tr(s.bas)} ile ${tr(s.bit)} arasında` : `${tr(s.bas)} gününden beri`;
      sonuc.append(el('p', s.kod === 'yok' ? 'Bu dönemde madde yürürlükte değildi.'
        : uyari ? 'Doğrulanmadı: Bu tarihte hangi metnin yürürlükte olduğu kesin değil, iki resmî kaynak ayrılıyor. Bu dönem için yazılan metin:'
        : olan.some(mahkeme) ? 'Bu tarihten önce verilmiş mahkeme kararı var; hangi gün uygulanmaya başladığı doğrulanmadı. Metni aşağıdaki kararla birlikte oku.' + (s.kod === 'bugunku' ? ' Yazılı metin bugünkü metinle aynı.' : ` ${donemi} yazılı olan metin:`)
        : s.kod === 'bugunku' ? s.fark ? 'Bu tarihteki metin bugünkü resmî metinden yalnız bir yerde ayrılıyor.' : 'Bu tarihte bugünkü metin yürürlükteydi.' : `${donemi} yürürlükte olan metin:`, 'mvz-eski-donem'));
      if (s.ek) { const k = el('p', 'Bu dönemin eki: '); k.append(link(...s.ek)); sonuc.append(k); }
      if (s.kod === 'bugunku' && s.fark) sonuc.append(el('p', s.fark[2] + (uyari ? '' : ' Resmî Gazete’den kurulan metin:')));
      if (s.kod === 'eski' || s.kod === 'bugunku' && (s.fark || uyari)) { const k = el('blockquote'); if (s.b) k.append(el('p', s.b, 'mvz-eski-baslik')); for (const p of s.t.split('\n')) k.append(el('p', p)); sonuc.append(k); }
      const kayit = (yazi, kaynak) => {
        const k = el('p', yazi + ' Kaynak: ', 'muted');
        kaynak.forEach(([ad, md], i) => { const r = G.kaynaklar[ad]; k.append(i ? ', ' : '', link(r.ad + (md && ad !== '4458' ? ' m.' + md : ''), r.url), r.rg ? ` (RG ${tr(r.rg)}/${r.sayi})` : ''); });
        sonuc.append(k);
      };
      kayit(s.ozet, s.kaynak);
      if (uyari) kayit(uyari.ozet, uyari.kaynak);
      for (const o of olan) kayit(`${tr(o.gun)}: ${o.ozet}`, o.kaynak);
      if (gunsuz.length) {   // günü bilinmeyen karar seçilen tarihin sonucuna katılmaz
        sonuc.append(el('p', 'Günü bilinmeyen mahkeme kararı', 'mvz-eski-donem'), el('p', 'Kararın günü resmî metinde yazmıyor; seçtiğin tarihe etkisi doğrulanmadı.', 'muted'));
        for (const o of gunsuz) kayit(o.ozet, o.kaynak);
      }
    };
    g.oninput = () => goster(true);
    d.append(satir, donem, sonuc);
    d.append(el('p', 'Yalnız o gün yürürlükte olan metin gösterilir. Geçiş hükümleri ve lehe uygulama ayrıca değerlendirilir.', 'muted'));
    if (maddeye) { const don = el('button', 'Bugünkü metne git'); don.type = 'button'; don.onclick = maddeye; d.append(don); }
    if (gun) g.value = gun;
    goster(false);
  };
  d.addEventListener('toggle', () => { if (d.children.length < 2) kur(); });
  if (gun) d.open = true;
  return d;
}

function metinCiz(host, b, m, madde, G, gun) {
  host.replaceChildren(el('h2', 'Metin'));
  if (b.x === 2) host.append(el('p', 'Bu metin taranmış belgeden okundu; harf hataları olabilir. Resmî belgeyle karşılaştır.', 'warning'));
  const sayi = K.maddeSayilari(b.i), numarali = m.filter(x => x.n);
  if (m.length > 6 || JSON.stringify(m).length > 9000) {
    const ara = el('div', '', 'mvz-ic-ara'), l = el('label', numarali.length > 6 ? 'Belge içinde ara ya da madde numarası yaz' : 'Belge içinde ara'), i = el('input'); i.type = 'search'; i.id = 'ic-ara'; l.htmlFor = 'ic-ara';
    const s = el('p', '', 'muted'); s.setAttribute('role', 'status');
    i.oninput = () => suz(i.value.trim(), s); ara.append(l, i, s); host.append(ara);
  }
  /** Süzgeçte görünen metin, `ilk` maddeden başlayarak okunur. */
  const oku = ilk => {
    const L = []; let sira = 0;
    for (const e of kutular) {
      if (e.k.hidden) continue; if (e === ilk) sira = L.length;
      const ad = e.x.n ? maddeYaz(e.x.n) : '';
      for (const s of e.ust ?? []) L.push({ metin: s, ad, el: () => e.k });
      if (e.x.n) L.push({ metin: (/^\d/.test(e.x.n) ? 'Madde ' + e.x.n : e.x.n.replace(' ', ' Madde ')) + (e.x.b ? '. ' + e.x.b : ''), ad, el: () => { doldur(e); return e.k.querySelector('h3'); } });
      (e.x.t ?? '').split('\n').filter(Boolean).forEach((s, i) => L.push({ metin: s, ad, el: () => { doldur(e); return e.g.children[i]; } }));
    }
    dinle(L, sira);
  };
  host.append(dinleDugmesi('Metni dinle', () => oku()));
  const eskiler = [], kutular = [], B = bolumler(m), once = new Map(B.baslik.map(b => [b.sira, b.satirlar])), devreden = new Set(B.baslik.filter(b => b.devir).map(b => b.sira));
  if (numarali.length > 20) host.append(icindekiler(b, m, B.baslik));
  for (const [no, asil] of m.entries()) {
    const x = { ...asil, t: B.metin[no], b: devreden.has(no) ? '' : asil.b };
    if (once.has(no)) { const h = el('div', '', 'mvz-bolum'); for (const s of once.get(no)) h.append(el('p', s)); host.append(h); }
    const k = el('section', '', 'mvz-madde');
    if (x.n) {
      k.id = 'm-' + x.n; const h = el('h3'); h.append(Object.assign(el('a', /^\d/.test(x.n) ? 'Madde ' + x.n : x.n.replace(' ', ' Madde ')), { href: adres(b, x.n) })); if (x.b) h.append(' ' + x.b); k.append(dinleDugmesi('Dinle', () => oku(kutular.find(e => e.k === k)), maddeYaz(x.n) + ' metninden başlayarak dinle'), h);
    }
    const g = el('div', '', 'mvz-yazi');
    const yaz = kokler => { g.replaceChildren(); for (const p of (x.t ?? '').split('\n')) if (p) g.append(vurgulu('p', p, kokler)); };
    kutular.push({ k, x, g, yaz, ust: once.get(no), dolu: false });
    if (x.n) {
      const gr = K.gruplar(b.i, x.n);
      if (gr.length) {
        const d = el('details', '', 'mvz-bag'), n = sayi.get(x.n) ?? 0;
        const kac = gr.filter(y => y.yon === 'cikan').reduce((t, y) => t + y.liste.length, 0);
        d.append(el('summary', [n && `Bu maddeyi ${n} belge anıyor`, kac && `${n ? 'bu madde' : 'Bu madde'} ${kac} belgeye bağlanıyor`].filter(Boolean).join(' · ')));
        d.addEventListener('toggle', () => { if (d.children.length < 2) for (const y of gr) d.append(grupKutusu(y, gr.length < 3)); });
        if (x.n === madde) d.open = true;
        k.append(d);
      }
    }
    k.append(g); host.append(k);
    if (x.n && G?.maddeler[x.n] && !eskiler.some(d => d.id === 'eski-m-' + x.n)) {   // değiştiren belgenin geçici maddesi aynı numarayı taşıyabilir
      const d = eskiHali(b, x, G, x.n === madde ? gun : null, () => maddeyeKay(k)), tek = G.maddeler[x.n].length < 2, git = el('button', tek ? '* Mahkeme kararı' : '* Değişik', 'mvz-eski-git'); git.type = 'button'; git.setAttribute('aria-label', tek ? `Madde ${x.n} hakkındaki mahkeme kararına git` : `Madde ${x.n} değişik, eski hâline git`);
      git.onclick = () => { d.open = true; maddeyeKay(d); };
      k.querySelector('h3 a').after(' ', git); eskiler.push(d);
    }
  }
  if (eskiler.length) {   // Belgenin en altında: maddelerin önceki metinleri
    const isaretli = eskiler.length, no = d => /^eski-m-\d/.test(d.id) ? parseInt(d.id.slice(7), 10) : Infinity;
    // Resmî birleştirilmiş metnin artık göstermediği maddeler numara sırasıyla araya girer.
    for (const n of Object.keys(G.maddeler).filter(n => !m.some(x => x.n === n))) {
      const d = eskiHali(b, { n, t: '' }, G, n === madde ? gun : null, null), i = eskiler.findIndex(e => no(e) > no(d));
      eskiler.splice(i < 0 ? eskiler.length : i, 0, d);
    }
    const kalkan = eskiler.length - isaretli;
    const s = el('section', '', 'mvz-eskiler'); s.setAttribute('aria-label', 'Maddelerin eski hâli');
    s.append(el('h2', 'Maddelerin eski hâli'), el('p', `Yukarıda * ile işaretli ${isaretli} madde${kalkan ? ` ve bugünkü metinde artık bulunmayan ${kalkan} madde` : ''}. Ötekilerin metni ${tr(Object.values(G.maddeler)[0][0].bas)} ile ${tr(G.kontrol)} arasında değişmedi.`, 'muted'), ...eskiler); host.append(s);
  }
  // Uzun belgede yazı, görünür olmaya yaklaşınca basılır.
  const doldur = e => { if (!e.dolu) { e.dolu = true; e.yaz([]); } };
  if (kutular.length < 60) kutular.forEach(doldur);
  else {
    const io = new IntersectionObserver(L => { for (const x of L) if (x.isIntersecting) { doldur(kutular.find(e => e.k === x.target)); io.unobserve(x.target); } }, { rootMargin: '1200px' });
    kutular.forEach(e => { e.k.style.setProperty('--boy', Math.round((e.x.t ?? '').length / 3) + 'px'); io.observe(e.k); });
  }
  function suz(q, s) {
    const no = /^(?:m\.?|madde)?\s*(\d{1,3}(?:\/[a-z])?)$/i.exec(q), kokler = K.kokler(q); let n = 0;
    for (const e of kutular) {
      const v = !q || (no ? e.x.n === no[1].toUpperCase() : kokler.length > 0 && kokler.every(x => new RegExp('(?<![a-z0-9])' + x).test(sadeMetin(e))));
      e.k.hidden = !v; if (v) { n++; e.dolu = true; e.yaz(no ? [] : kokler); }
    }
    s.textContent = q ? (n ? n + (numarali.length ? ' maddede' : ' bölümde') + ' bulundu' : 'Bu belgede bulunamadı.') : '';
  }
  if (madde) {
    const e = kutular.find(y => y.x.n === madde), eski = !e && eskiler.find(d => d.id === 'eski-m-' + madde);
    if (eski && gun) maddeyeKay(eski);
    else if (e) { doldur(e); e.k.classList.add('mvz-secili'); maddeyeKay(gun && eskiler.find(d => d.id === 'eski-m-' + madde) || e.k); }
    else {
      // Resmî birleştirilmiş metin, kaldırılan bölümün maddelerini göstermez: komşu maddeden sonrası boşsa öyle söylenir.
      const sira = +madde, var_ = kutular.filter(y => /^\d+$/.test(y.x.n ?? '')), once = var_.filter(y => +y.x.n < sira).at(-1), sonra = var_.find(y => +y.x.n > sira);
      const p = el('p', /^\d+$/.test(madde) && once && sonra ? `Resmî metinde ${maddeYaz(once.x.n)} ile ${maddeYaz(sonra.x.n)} arasındaki maddeler yok; kaldırılmış olabilir. Madde ${madde} için resmî kaynağa bak.` : `Madde ${madde} bu belgede bulunamadı; belgenin tümü gösteriliyor.`, 'warning');
      if (eski) { const d = el('button', 'Eski metnini gör', 'mvz-eski-git'); d.type = 'button'; d.onclick = () => { eski.open = true; maddeyeKay(eski); }; p.append(' ', d); }
      if (once && sonra) { sonra.k.before(p); p.style.scrollMarginTop = '110px'; doldur(once); doldur(sonra); maddeyeKay(p); } else host.prepend(p);
    }
  }
}
/** Uzun belgede kısım ve bölümlerden maddeye geçiş. */
function icindekiler(b, m, basliklar) {
  const d = el('details', '', 'mvz-icindekiler panel'); d.append(el('summary', 'İçindekiler'));
  const kur = () => {
    const sinir = basliklar.length ? basliklar : [{ sira: m.findIndex(x => x.n), parca: [{ kat: 'Maddeler', ad: '' }] }];
    if (sinir[0].sira > m.findIndex(x => x.n)) sinir.unshift({ sira: m.findIndex(x => x.n), parca: [{ kat: 'Baştaki maddeler', ad: '' }] });
    sinir.forEach((s, i) => {
      const L = m.slice(s.sira, sinir[i + 1]?.sira ?? m.length).filter(x => x.n); if (!L.length) return;
      const g = el('details'), su = el('summary'), yaz = p => (p.kat + (p.ad ? ': ' + p.ad : '')).replace(/\[\d+\]/g, '');
      for (const p of s.parca.slice(0, -1)) d.append(el('p', yaz(p)));
      su.append(el('span', yaz(s.parca.at(-1))), el('small', maddeYaz(L[0].n) + (L.length > 1 ? ' – ' + maddeYaz(L.at(-1).n) : '')));
      const ul = el('ul');
      for (const x of L) { const li = el('li'); li.append(Object.assign(el('a', maddeYaz(x.n) + (x.b ? ' ' + x.b.replace(/\s*\[\d+\]/g, '') : '')), { href: adres(b, x.n) })); ul.append(li); }
      g.append(su, ul); d.append(g);
    });
  };
  d.addEventListener('toggle', () => { if (d.children.length < 2) kur(); });
  return d;
}
/** Üstteki maddeler yazıldıkça sayfa boyu değişir; kullanıcı dokunana kadar madde yerinde tutulur. */
function maddeyeKay(k) {
  let n = 0, dur = false; const kes = () => { dur = true; };
  for (const o of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(o, kes, { once: true, passive: true });
  const adim = () => { if (dur || !k.isConnected || n++ > 14) return; k.scrollIntoView({ block: 'start' }); setTimeout(adim, 60); };
  requestAnimationFrame(adim);
}
const sadeBellek = new WeakMap();
function sadeMetin(e) { if (!sadeBellek.has(e.x)) sadeBellek.set(e.x, sade((e.x.b ?? '') + ' ' + (e.x.t ?? ''))); return sadeBellek.get(e.x); }

function yon() {
  const h = new URLSearchParams(location.hash.slice(1)), id = h.get('belge');
  if (id && K) { belgeAc(id, h.get('m'), h.get('t')); return; }
  if (id) return;
  const donus = !$('belge-gorunum').hidden;
  $('belge-gorunum').hidden = true; $('liste-gorunum').hidden = false; document.title = 'Mevzuat · sawmua';
  if (I) isSec(h.get('is'));
  if (D) rejimSec(h.has('rejim') ? +h.get('rejim') : null);
  if (donus) scrollTo(0, listeYeri);   // okunan belgeden listedeki yerine dönülür
  const hedef = /^#(rehber|degisiklik)-/.test(location.hash) && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (hedef) { hedef.closest('.mvz-kat').open = true; if (hedef.tagName === 'DETAILS') hedef.open = true; hedef.scrollIntoView({ block: 'center' }); }
}

function suzOzeti() {
  const L = [tur, rejim !== null && D ? D.rejimler[rejim].kisa : null, $('konu').value ? $('konu').selectedOptions[0].textContent.replace(/ \(\d+\)$/, '') : null, $('yururlukte').checked ? 'yürürlükte' : null].filter(Boolean);
  $('suz-ozet').textContent = L.length ? L.join(' · ') : 'tür, rejim, konu, yürürlük';
}
renderGuides(); renderDocs(); renderChanges(); turleriCiz();
let bekle;
/** Aranan yazı adreste durur; sayfa yenilenince ya da bağlantı paylaşılınca arama kaybolmaz. */
function aramayiYaz() {
  const u = new URL(location.href), q = $('q').value.trim(); if (q) u.searchParams.set('q', q.slice(0, 100)); else u.searchParams.delete('q');
  history.replaceState(history.state, '', u);
}
$('q').addEventListener('input', () => { adet = SAYFA; maddeAdet = ILK_MADDE; renderNotes(); aramayiYaz(); clearTimeout(bekle); bekle = setTimeout(listele, 180); });
$('konu').addEventListener('change', () => { adet = SAYFA; listele(); });
$('yururlukte').addEventListener('change', () => { adet = SAYFA; listele(); });
addEventListener('hashchange', yon);
const initial = new URLSearchParams(location.search).get('q');
if (initial) $('q').value = initial.slice(0, 100);
renderNotes(); yon();
try {
  const [d, i] = await Promise.all([getir('dizin.json'), getir('iliski.json')]), isler = await getir('is.json').catch(() => null);   // başlıklar yüklenmezse liste ve arama yine çalışır
  D = d; K = kutuphane(d, i);
  const say = d.konular.map((_, n) => d.belgeler.filter(b => b.k === n).length);
  d.konular.forEach((k, n) => $('konu').append(new Option(`${k} (${say[n]})`, n)));
  $('kapsam-tarih').textContent = `Belgeler ${tr(d.kontrol)} günü resmî sitelerden alındı: ${d.belgeler.length.toLocaleString('tr-TR')} künye, ${d.belgeler.filter(b => b.x).length.toLocaleString('tr-TR')} tam metin, ${i.length.toLocaleString('tr-TR')} ilişki. Resmî Gazete’de anlaşma taraması ${tr(d.rg[0])} ile ${tr(d.rg[1])} arasını kapsar; daha eski onay kararları eksik olabilir. Rejim ayrımı belge adından, rejim maddelerine yapılan atıftan ve genelgelerin metninden otomatik çıkarıldı. İş başlıkları da aynı yolla ayrıldı; bir belge birden çok başlıkta olabilir, konusu belli olmayan “sınıflanmadı” diye görünür.`;
  const yas = Math.floor((Date.now() - Date.parse(d.kontrol)) / 864e5), g = $('guncel');
  g.textContent = `Son güncelleme: ${tr(d.kontrol)}` + (yas > ESKI_GUN ? `. ${yas} gündür güncellenmedi; yeni bir değişiklik olabilir, resmî metne de bak.` : '');
  g.classList.toggle('stale', yas > ESKI_GUN);
  if (isler) { I = isBasligi(isler); isleriCiz(); }
  rejimleriCiz(); yon(); listele();
} catch (e) {
  $('count').textContent = 'Mevzuat dizini yüklenemedi. Bağlantını kontrol edip sayfayı yenile.';
  if (location.hash.startsWith('#belge=')) { $('liste-gorunum').hidden = false; }
}
