// GTİP Sörfü: tarife cetvelini satır satır gezme. Motor: modules/sorf.js
import { veriYukle, satirOzeti, fasilSatirlari, suz, tablo, noktali, ONLEMLER, VERGILER, DURUM_YAZI } from '../modules/sorf.js';
import { xlsxYaz } from '../modules/xlsx-mini.js';
import { kapsamUyarisi } from '../modules/veri-kapsami.js';
import { adaGoreAra, cetvelIndeksi } from '../modules/gtip-ad-arama.js';
import { tazelik, tazelikUyarisi, trTarih, ESKI_GUN } from '../modules/veri-tazelik.js';

const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const SAYFA = 50;
const bugun = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
const tarih = bugun();

const durum = { kapsam: 'fasil', fasil: '01', sayfa: 0, satirlar: [], hepsiHazir: false, is: 0 };
let veri = null, genel = null;
const agacOnbellek = new Map();
const agacYukle = f => agacOnbellek.get(f) ?? agacOnbellek.set(f, fetch(new URL(`../data/tarife/agac/${f}.json`, import.meta.url)).then(r => { if (!r.ok) throw new Error(f); return r.json(); })).get(f);

// ---- Süzgeç denetimleri
for (const o of ONLEMLER) {
  const l = el('label', '', 'sorf-cip'); const c = Object.assign(el('input'), { type: 'checkbox', value: o.id });
  l.append(c, ' ' + o.kisa); l.title = o.ad; $('onlem-secim').append(l);
}
const secim = () => ({
  secili: [...document.querySelectorAll('#onlem-secim input:checked')].map(x => x.value),
  metin: $('ara').value,
  olasiDahil: $('olasi').checked,
  vergi: $('vergi-suz').value ? { tur: $('vergi-suz').value.split(':')[0], durum: $('vergi-suz').value.split(':')[1] } : null,
});

// ---- Satır özetlerini parça parça hesapla (telefon donmasın)
const bekle = () => new Promise(r => setTimeout(r, 0));
async function ozetle(satirlar, is, ilerleme) {
  for (let i = 0; i < satirlar.length; i++) {
    if (is !== durum.is) return false;
    satirlar[i].ozet ??= satirOzeti(satirlar[i].gtip, tarih, veri);
    if (i % 60 === 59) { ilerleme?.(i + 1); await bekle(); }
  }
  return true;
}

async function fasilAc(f) {
  const is = ++durum.is; durum.fasil = f; durum.sayfa = 0; durum.kapsam = 'fasil';
  $('fasil').value = f; $('kapsam').value = 'fasil'; $('fasil-kutu').hidden = false;
  $('durum').textContent = 'Fasıl ' + f + ' yükleniyor…'; $('liste').replaceChildren();
  try {
    const satirlar = fasilSatirlari(await agacYukle(f));
    if (is !== durum.is) return;
    durum.satirlar = satirlar;
    const tamam = await ozetle(satirlar, is, n => { $('durum').textContent = 'Fasıl ' + f + ': ' + n + ' / ' + satirlar.length + ' satır hesaplandı…'; });
    if (!tamam) return;
    history.replaceState(null, '', '#' + f);
    ciz();
  } catch { if (is === durum.is) $('durum').textContent = 'Fasıl ' + f + ' yüklenemedi. Bağlantıyı kontrol edip yeniden dene.'; }
}

// Tüm cetvel: önce tanım ve kodla süz (hızlı), sonra yalnız kalanların özetini hesapla; önlem süzgeci varsa hepsini hesaplar.
async function hepsiAc() {
  const is = ++durum.is; durum.kapsam = 'hepsi'; durum.sayfa = 0; $('fasil-kutu').hidden = true;
  $('liste').replaceChildren();
  if (!durum.tumu) {
    $('durum').textContent = 'Cetvel yükleniyor…';
    try { durum.tumu = (await Promise.all(fasillar().map(f => agacYukle(f.no)))).flatMap(fasilSatirlari); }
    catch { if (is === durum.is) $('durum').textContent = 'Cetvel yüklenemedi. Bağlantıyı kontrol edip yeniden dene.'; return; }
    if (is !== durum.is) return;
  }
  const s = secim();
  let adaylar = suz(durum.tumu, { metin: s.metin });
  // Eşya adıyla aramada Araştırma'daki ad aramasını da kullan (eş anlamlılar: “cep telefonu” → akıllı telefonlar).
  const q = s.metin.trim();
  if (q && !/^[\d\s.]+$/.test(q)) {
    try {
      const bulunan = adaGoreAra(await cetvelIndeksi(), q, 150).map(x => x.gtip.replace(/\D/g, ''));
      if (is !== durum.is) return;
      const varOlan = new Set(adaylar.map(r => r.gtip)), harita = durum.harita ??= new Map(durum.tumu.map(r => [r.gtip, r]));
      adaylar = [...bulunan.filter(g => !varOlan.has(g)).map(g => harita.get(g)).filter(Boolean), ...adaylar];
    } catch { /* ad indeksi yüklenemezse yalnız sözcük eşleşmesi */ }
  }
  if (!s.metin.trim() && !s.secili.length && !s.vergi) {
    durum.satirlar = []; $('durum').textContent = 'Tüm cetvelde ' + durum.tumu.length.toLocaleString('tr-TR') + ' GTİP var. Bir kod öneki, eşya adı ya da önlem seç.'; $('sayfa-ust').replaceChildren(); $('sayfa-alt').replaceChildren(); return;
  }
  const tamam = await ozetle(adaylar, is, n => { $('durum').textContent = 'Tüm cetvel: ' + n.toLocaleString('tr-TR') + ' / ' + adaylar.length.toLocaleString('tr-TR') + ' satır hesaplandı…'; });
  if (!tamam) return;
  durum.satirlar = adaylar; ciz();
}

// ---- Çizim
function sayfala(kutu, toplam) {
  const n = Math.max(1, Math.ceil(toplam / SAYFA)); kutu.replaceChildren();
  if (n < 2) return;
  const dug = (y, s, ad) => { const b = el('button', y); b.type = 'button'; b.setAttribute('aria-label', ad); b.disabled = s === durum.sayfa || s < 0 || s >= n;
    b.onclick = () => { durum.sayfa = s; ciz(); $('durum').scrollIntoView({ block: 'start' }); }; return b; };
  kutu.append(dug('«', 0, 'İlk sayfa'), dug('‹', durum.sayfa - 1, 'Önceki sayfa'), el('span', 'Sayfa ' + (durum.sayfa + 1) + ' / ' + n), dug('›', durum.sayfa + 1, 'Sonraki sayfa'), dug('»', n - 1, 'Son sayfa'));
}

// Tüm cetvelde metin süzgeci adaylar seçilirken uygulandı (ad aramasıyla gelenler sözcüğü içermeyebilir).
const sonuc = () => suz(durum.satirlar, durum.kapsam === 'hepsi' ? { ...secim(), metin: '' } : secim());

function ciz() {
  const s = sonuc(), toplam = durum.satirlar.length;
  durum.gorunen = s;
  if (durum.sayfa * SAYFA >= s.length) durum.sayfa = 0;
  const yer = durum.kapsam === 'fasil' ? 'Fasıl ' + durum.fasil + ' (' + (fasilAdi(durum.fasil) ?? '') + ')' : 'Tüm cetvel';
  $('durum').textContent = yer + ': ' + toplam.toLocaleString('tr-TR') + ' GTİP' + (s.length !== toplam ? ', süzgece uyan ' + s.length.toLocaleString('tr-TR') : '') + '.';
  sayfala($('sayfa-ust'), s.length); sayfala($('sayfa-alt'), s.length);
  const liste = $('liste'); liste.replaceChildren();
  if (!s.length) { liste.append(el('p', 'Süzgece uyan GTİP yok.', 'muted')); return; }
  for (const r of s.slice(durum.sayfa * SAYFA, (durum.sayfa + 1) * SAYFA)) liste.append(satirCiz(r));
}

function satirCiz(r) {
  const d = el('details', '', 'sorf-satir'); const ozet = el('summary');
  const bas = el('div', '', 'sorf-bas');
  bas.append(el('span', noktali(r.gtip), 'sorf-kod'), el('span', r.tanim, 'sorf-tanim'));
  const yol = el('div', r.yol.join(' › '), 'sorf-yol');
  const vergi = el('div', '', 'sorf-vergiler');
  for (const t of VERGILER) { const x = r.ozet.vergi[t]; const c = el('span', '', 'sorf-vergi v-' + x.durum); c.append(el('b', t), ' ' + x.metin); if (x.durum === 'uygulanmaz') c.title = 'uygulanmaz'; vergi.append(c); }
  const rozet = el('div', '', 'sorf-rozetler');
  for (const o of ONLEMLER) {
    const x = r.ozet.onlem[o.id]; if (!['var', 'olasi', 'kontrol', 'yuklenemedi'].includes(x.durum)) continue;
    const c = el('span', o.kisa + (x.etiket ? ' ' + x.etiket : '') + (x.durum === 'var' ? '' : ' · ' + DURUM_YAZI[x.durum]), 'sorf-rozet r-' + x.durum);
    c.title = o.ad + ': ' + DURUM_YAZI[x.durum]; rozet.append(c);
  }
  ozet.append(bas, yol, vergi, rozet); d.append(ozet);
  d.addEventListener('toggle', () => { if (d.open && !d.dataset.dolu) { d.dataset.dolu = '1'; d.append(ayrinti(r)); } });
  return d;
}

function ayrinti(r) {
  const k = el('div', '', 'sorf-ayrinti');
  const a = Object.assign(el('a', 'Araştırma’da aç: bütün vergiler, önlemler ve kaynaklar', 'sorf-git'), { href: '../kart/?gtip=' + r.gtip });
  k.append(a);
  const ul = el('ul');
  for (const s of r.ozet.ayrinti) {
    if (s.durum === 'yok') continue;
    const li = el('li'); li.append(el('strong', s.ad + ': '), s.metin);
    if (s.liste?.length) { const alt = el('ul'); for (const x of s.liste.slice(0, 6)) alt.append(el('li', x)); if (s.liste.length > 6) alt.append(el('li', '… ' + (s.liste.length - 6) + ' satır daha (Araştırma’da)')); li.append(alt); }
    ul.append(li);
  }
  if (!ul.children.length) ul.append(el('li', 'Diğer vergi ve önlem listelerinde kayıt yok.'));
  k.append(ul);
  return k;
}

// Saklı tutulan fasıllarda (77) satır yok; listeye alınmaz.
const fasillar = () => genel.bolumler.flatMap(b => b.fasillar).filter(f => f.dosya && !/saklı tutulmuştur/.test(f.baslik));
const fasilAdi = f => genel && fasillar().find(x => x.no === f)?.baslik;

// ---- Olaylar
let zaman = 0;
const yenile = () => { clearTimeout(zaman); zaman = setTimeout(() => { durum.sayfa = 0; if (durum.kapsam === 'hepsi') hepsiAc(); else ciz(); }, 250); };
$('ara').addEventListener('input', () => {
  // Fasıl kapsamında başka fasıldan bir kod yazılırsa o fasla geç.
  const r = $('ara').value.replace(/[\s.]/g, '');
  if (durum.kapsam === 'fasil' && /^\d{2,}/.test(r) && r.slice(0, 2) !== durum.fasil && fasilAdi(r.slice(0, 2))) { clearTimeout(zaman); fasilAc(r.slice(0, 2)); return; }
  yenile();
});
for (const id of ['olasi', 'vergi-suz']) $(id).addEventListener('change', yenile);
$('onlem-secim').addEventListener('change', yenile);
$('kapsam').addEventListener('change', () => $('kapsam').value === 'hepsi' ? hepsiAc() : fasilAc(durum.fasil));
$('fasil').addEventListener('change', () => fasilAc($('fasil').value));
const kaydir = adim => { const o = [...$('fasil').options].map(x => x.value); const i = o.indexOf(durum.fasil) + adim; if (i >= 0 && i < o.length) fasilAc(o[i]); };
$('fasil-onceki').onclick = () => kaydir(-1); $('fasil-sonraki').onclick = () => kaydir(1);
$('excel').addEventListener('click', () => {
  const s = durum.gorunen ?? []; if (!s.length) return;
  const ad = 'gtip-sorfu-' + (durum.kapsam === 'fasil' ? 'fasil-' + durum.fasil : 'cetvel') + '-' + tarih + '.xlsx';
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([xlsxYaz(tablo(s), 'GTİP sörfü')], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })), download: ad });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
});

// ---- Veri güncelliği
const DURUM_ADI = { guncel: 'güncel', eski: 'kontrol et', 'suresi-gecti': 'aralık bitti', yuklenemedi: 'yüklenemedi' };
function tazelikCiz() {
  const satirlar = tazelik(veri, tarih), uyari = tazelikUyarisi(satirlar);
  const t = el('table', '', 'sorf-tazelik-tablo'), bas = el('tr');
  for (const h of ['Liste', 'Liste tarihi', 'Son kontrol', 'Durum']) bas.append(el('th', h));
  t.append(el('thead'), el('tbody')); t.tHead.append(bas);
  for (const r of satirlar) {
    const tr = el('tr', '', 't-' + r.durum);
    tr.append(el('td', r.ad + (r.not ? ' · ' + r.not : '')), el('td', trTarih(r.liste) || '–'), el('td', r.kontrol ? trTarih(r.kontrol) + (r.yas != null ? ' (' + r.yas + ' gün)' : '') : '–'), el('td', DURUM_ADI[r.durum]));
    t.tBodies[0].append(tr);
  }
  const k = $('tazelik-icerik'); k.replaceChildren(t,
    el('p', 'Her sabah otomatik takip Resmî Gazete’yi ve Bakanlığın damping, korunma, ihtisas ve kontenjan sayfalarını tarar; yeni karar veya liste çıkınca kayıt açılır ve veri yenilenir. ' + ESKI_GUN + ' günden uzun süre kontrol edilmeyen liste “kontrol et” olarak işaretlenir.', 'muted'));
  if (uyari) { $('tazelik').open = true; $('tazelik').before(el('p', uyari, 'warning')); }
}

// ---- Başlangıç
(async () => {
  $('durum').textContent = 'Listeler yükleniyor…';
  const uyari = kapsamUyarisi(tarih); if (uyari) $('durum').before(el('p', uyari, 'warning'));
  [veri, genel] = await Promise.all([veriYukle(), fetch(new URL('../data/tarife/genel.json', import.meta.url)).then(r => r.json())]);
  for (const f of fasillar()) $('fasil').append(Object.assign(el('option', f.no + ' · ' + f.baslik), { value: f.no }));
  tazelikCiz();
  const eksik = Object.entries(veri).filter(([, v]) => !v).map(([k]) => k);
  if (eksik.length) $('durum').before(el('p', 'Şu listeler yüklenemedi, ilgili sütunlar “yüklenemedi” der: ' + eksik.join(', ') + '.', 'warning'));
  const h = location.hash.slice(1);
  fasilAc(/^\d{2}$/.test(h) && fasilAdi(h) ? h : '01');
})();
