import { agacKod, agacListesi } from '../modules/tarife-agaci.js';
import { dayanakMetni, gecislerYukle, kodDurumu, kodYollari, veriOku, yillarYukle } from '../modules/korelasyon.js';

const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const dis = (text, href) => Object.assign(el('a', text), { href, target: '_blank', rel: 'noopener noreferrer' });
const tr = s => s.split('-').reverse().join('.');
const kuyruk = (yol, n = 2) => yol.split(' › ').slice(-n).join(' › ');
const ROZET = { resmi: 'resmî eşleştirme', bolunen: 'bölündü', ayni: 'tanımı aynı', aday: 'aday', yok: 'karşılığı doğrulanmadı' };

let yillar = [], gecisler = [], yil = null, genel = null, kod = '', istek = 0;
const fasilAcilari = new Map();   // fasıl no → o faslı açan işlev (seçili yılın ağacında)
const agacOku = (y, fasil) => veriOku(y.agac + fasil + '.json').then(a => a.satirlar);
// 77. fasıl gibi saklı tutulan fasılların ağacı yoktur.
const agaciVar = f => f.dosya && !/saklı tutulmuştur/.test(f.baslik);
const fasilVar = (g, no) => g.bolumler.some(b => b.fasillar.some(f => f.no === no && agaciVar(f)));

// Yıl içi değişiklik o yılın ağacına işlenmiştir; yıldan yıla geçiş iki ağaç arasındadır.
const etiket = g => g.eski === g.yeni ? tr(g.yururluk) : String(g.yeni);
function isaret(k) {
  const m = [];
  for (const g of gecisler) {
    if (g.yeni === yil.yil && g.yeniler.has(k)) m.push(etiket(g) + ': yeni kod');
    if (g.eski === yil.yil && g.eski !== g.yeni && Object.hasOwn(g.kalkan, k)) m.push(etiket(g) + ': kod yok');
    if ((g.yeni === yil.yil || g.eski === yil.yil) && g.metni.has(k)) m.push(etiket(g) + ': tanım değişti');
  }
  return m.join(' · ');
}
const degisenSayisi = onek => {
  const s = new Set();
  for (const g of gecisler) {
    if (g.yeni === yil.yil) for (const k of [...g.yeniler, ...g.metni]) if (k.startsWith(onek)) s.add(k);
    if (g.eski === yil.yil && g.eski !== g.yeni) for (const k of [...Object.keys(g.kalkan), ...g.metni]) if (k.startsWith(onek)) s.add(k);
  }
  return s.size;
};
const rozet = n => n ? [el('span', n + ' değişiklik', 'agac-isaret')] : [];

function agacCiz() {
  fasilAcilari.clear();
  $('agac-baslik').textContent = yil.yil + ' tarife ağacı';
  const toplam = degisenSayisi('');
  $('agac-ozet').textContent = toplam ? toplam + ' kodda değişiklik işareti var.' : '';
  $('agac').replaceChildren(...genel.bolumler.map(b => {
    const li = el('li'), bd = el('details'), bs = el('summary'), fl = el('ul', '', 'yil-fasillar');
    const fasillar = b.fasillar.filter(agaciVar);
    bs.append(el('span', 'Bölüm ' + b.bolum, 'num agac-kod'), el('span', b.baslik, 'agac-metin'), ...rozet(fasillar.reduce((t, f) => t + degisenSayisi(f.no), 0)));
    for (const f of fasillar) {
      const fli = el('li'), fd = el('details'), fs = el('summary'), ic = el('div', '', 'yil-fasil-ic'), y = yil;
      fs.append(el('span', f.no, 'num agac-kod'), el('span', f.baslik, 'agac-metin'), ...rozet(degisenSayisi(f.no)));
      const doldur = async (secili = '', onek = '') => {
        ic.replaceChildren(el('p', 'Yükleniyor…', 'muted'));
        try {
          const s = await agacOku(y, f.no);
          ic.replaceChildren(agacListesi(s, { secili, onek, adres: k => '?yil=' + y.yil + '&gtip=' + k, tikla: k => kodAc(k), isaret }));
          ic.dataset.dolu = '1';
        } catch { ic.replaceChildren(el('p', 'Bu faslın ağacı yüklenemedi. Bağlantını kontrol edip yeniden aç.', 'muted')); delete ic.dataset.dolu; }
      };
      let acan = false;
      fd.addEventListener('toggle', () => { if (fd.open && !acan && !ic.dataset.dolu) doldur(); });
      fasilAcilari.set(f.no, async (secili, onek) => { acan = true; bd.open = true; fd.open = true; await doldur(secili, onek); acan = false; return ic; });
      fd.append(fs, ic); fli.append(fd); fl.append(fli);
    }
    bd.append(bs, fl); li.append(bd);
    return li;
  }));
}

function kaynakCiz() {
  const k = genel.kaynak, ici = gecisler.filter(g => g.eski === yil.yil && g.yeni === yil.yil);
  $('kaynak').replaceChildren('Kaynak: ', dis(k.karar, k.url), ', Resmî Gazete ' + k.rg + ', yürürlük ' + tr(k.yururluk) + '.',
    ...ici.flatMap(g => [' Ağaca işlenen yıl içi değişiklik: ', dis(g.karar, g.url), ', ' + tr(g.yururluk) + '.']));
}

const kodDugmesi = k => { const b = el('button', agacKod(k), 'kod-dugme num'); b.type = 'button'; b.addEventListener('click', () => kodAc(k)); return b; };
function karsiliklar(g, r) {
  const ul = el('ul', '', 'yeni-kodlar');
  for (const n of r.y) { const li = el('li'); li.append('→ ', kodDugmesi(n), ' ', kuyruk(g.eklenen[n] ?? '', r.d === 'bolunen' ? 1 : 2)); ul.append(li); }
  return ul;
}
const dayanak = (g, r) => {
  const p = el('p', dayanakMetni(r), 'muted');
  if (r.d === 'resmi' && g.resmi) p.append(' ', dis(g.resmi.ad, g.resmi.url));
  return p;
};

async function kodKarti(k, no) {
  const kap = $('kod-kart');
  const varlik = await Promise.all(yillar.map(async y => {
    try { const g = await veriOku(y.genel); return { y, yol: fasilVar(g, k.slice(0, 2)) ? kodYollari(await agacOku(y, k.slice(0, 2))).get(k) ?? null : null }; }
    catch { return { y, hata: true }; }
  }));
  if (no !== istek) return false;
  const durumlar = gecisler.map(g => ({ g, r: kodDurumu(g, k) })).filter(x => x.r);
  const son = varlik.findLast(v => v.yol), burada = varlik.find(v => v.y === yil);
  kap.hidden = false;
  $('kod-baslik').textContent = agacKod(k);
  $('kod-tanim').textContent = (burada?.yol ?? son?.yol)?.join(' › ') ?? durumlar.find(x => x.r.tur === 'kalkan')?.r.t ?? 'Bu kod kayıtlı yılların cetvellerinde yok.';
  $('kod-yillar').replaceChildren(...varlik.map(v => {
    const li = el('li'); li.append(v.y.yil + ': ', el('span', v.hata ? 'yüklenemedi' : v.yol ? 'var' : 'yok', v.hata ? 'muted' : v.yol ? 'var' : 'yok'));
    if (v.yol && v.y !== yil) { const b = el('button', 'ağaçta aç', 'kod-dugme'); b.type = 'button'; b.addEventListener('click', () => yilSec(v.y.yil, k)); li.append(' · ', b); }
    return li;
  }));
  const kutular = durumlar.map(({ g, r }) => {
    const box = el('div', '', 'gecis-kutu');
    if (r.tur === 'kalkan') {
      box.append(el('h3', tr(g.yururluk) + ' tarihinde kaldırıldı'));
      if (r.y.length) box.append(el('p', 'Olası yeni kodlar:'), karsiliklar(g, r));
      box.append(dayanak(g, r));
    } else {
      box.append(el('h3', tr(g.yururluk) + (r.tur === 'eklenen' ? ' tarihinde açıldı' : ' tarihinde tanımı değişti')));
      if (r.tur === 'degisen') box.append(el('p', 'Önce: ' + (r.e || '(bu başlık yoktu)')), el('p', 'Sonra: ' + (r.y || '(bu başlık kalktı)')));
      if (r.eskiler.length) {
        const ul = el('ul', '', 'yeni-kodlar');
        for (const e of r.eskiler) { const li = el('li'); li.append(kodDugmesi(e.kod), ' ' + kuyruk(e.t)); ul.append(li); }
        box.append(el('p', r.eskiler.length > 1 ? 'Önceki kod şunlardan biri olabilir:' : 'Önceki kod olabilir:'), ul, dayanak(g, r.eskiler[0]));
      } else if (r.tur === 'eklenen') box.append(el('p', 'Kaldırılan bir kodla eşleşmedi; önceki yeri doğrulanmadı.', 'muted'));
    }
    const p = el('p', '', 'muted'); p.append(dis(g.karar, g.url), ', Resmî Gazete ' + g.rg); box.append(p);
    return box;
  });
  $('kod-gecisler').replaceChildren(...(kutular.length ? kutular : [el('p', 'Kayıtlı değişikliklerde bu kod geçmiyor.', 'muted')]));
  if (varlik.at(-1).yol) $('kod-gecisler').append(Object.assign(el('a', 'Araştırma’da vergileriyle aç →'), { href: '../kart/?gtip=' + k }));
  return true;
}

const adresYaz = () => history.replaceState(null, '', '?yil=' + yil.yil + (kod ? '&gtip=' + kod : ''));

/** Kodu (12 hane) ya da kodun başını (2–10 hane) seçili yılın ağacında açar. */
async function kodAc(k, { odak = true } = {}) {
  const no = ++istek; kod = k; adresYaz();
  $('kod').value = agacKod(k); $('durum').textContent = '';
  if (k.length === 12) { if (!await kodKarti(k, no)) return; }
  else $('kod-kart').hidden = true;
  const ac = fasilAcilari.get(k.slice(0, 2));
  if (!ac) { $('durum').textContent = k.slice(0, 2) + ' numaralı fasıl ' + yil.yil + ' cetvelinde yok.'; return; }
  const ic = await ac(k.length === 12 ? k : '', k.length >= 4 ? k.slice(0, 4) : '');
  if (no !== istek) return;
  const s = await agacOku(yil, k.slice(0, 2)).catch(() => null);
  if (no !== istek || !s) return;
  const sayi = s.filter(r => r[0].length === 12 && r[0].startsWith(k)).length;
  if (k.length === 12) $('durum').textContent = sayi ? '' : agacKod(k) + ' ' + yil.yil + ' ağacında yok. Aşağıda yıllara göre durumu var.';
  else $('durum').textContent = sayi ? agacKod(k) + ' altında ' + yil.yil + ' cetvelinde ' + sayi + ' kod var.' : agacKod(k) + ' ' + yil.yil + ' cetvelinde yok.';
  if (!odak) return;
  if (k.length === 12) $('kod-kart').scrollIntoView({ block: 'start' });
  else (ic.querySelector('.agac-pozlar>li>details[open]') ?? ic).scrollIntoView({ block: 'start' });
}

async function yilSec(y, k = kod) {
  const no = ++istek, secilen = yillar.find(x => x.yil === Number(y)) ?? yillar.at(-1);
  let g;
  try { g = await veriOku(secilen.genel); } catch { $('durum').textContent = secilen.yil + ' cetveli yüklenemedi. Bağlantını kontrol et.'; $('yil').value = yil?.yil ?? ''; return; }
  if (no !== istek) return;
  yil = secilen; genel = g; kod = k; $('yil').value = yil.yil;
  agacCiz(); kaynakCiz(); adresYaz();
  if (k) await kodAc(k);
}

function gecisCiz() {
  const g = gecisler.find(x => x.id === $('gecis').value), kalkan = Object.entries(g.kalkan), bagli = new Set(kalkan.flatMap(([, r]) => r.y));
  $('gecis-ozet').textContent = [kalkan.length + ' kod kaldırıldı', g.yeniler.size + ' kod açıldı', ...(g.metni.size ? [g.metni.size + ' kodun tanımı değişti'] : [])].join(', ') + '.';
  $('gecis-kaynak').replaceChildren(dis(g.karar, g.url), ', Resmî Gazete ' + g.rg + '. ', ...(g.resmi ? ['“Resmî eşleştirme” yazan satırların kaynağı: ', dis(g.resmi.ad, g.resmi.url), '. Diğerleri'] : ['Resmî bir eşleştirme tablosu bulunamadı. Karşılıklar']),
    ' iki cetvelin karşılaştırılmasıyla bulundu ve yalnız yol gösterir.');
  const fasillar = [...new Set([...Object.keys(g.kalkan), ...g.yeniler, ...g.metni].map(k => k.slice(0, 2)))].sort();
  $('gecis-liste').replaceChildren(...fasillar.map(f => {
    const de = el('details'), bu = k => k.startsWith(f);
    const kal = kalkan.filter(([k]) => bu(k)), yeni = [...g.yeniler].filter(bu), met = g.degisen.filter(x => bu(x.k[0]));
    de.append(el('summary', 'Fasıl ' + f + ' · ' + [...(kal.length ? [kal.length + ' kaldırılan'] : []), ...(yeni.length ? [yeni.length + ' açılan'] : []), ...(met.length ? [met.reduce((t, x) => t + x.k.length, 0) + ' tanımı değişen'] : [])].join(', ')));
    de.addEventListener('toggle', () => {
      if (!de.open || de.childElementCount > 1) return;
      const ul = el('ul', '', 'degisim-liste');
      for (const [k, r] of kal) {
        const li = el('li'); li.append(kodDugmesi(k), el('span', ROZET[r.d], 'agac-isaret'), el('p', kuyruk(r.t)), karsiliklar(g, r)); ul.append(li);
      }
      for (const k of yeni.filter(k => !bagli.has(k))) {
        const li = el('li'); li.append(kodDugmesi(k), el('span', 'yeni açılan', 'agac-isaret'), el('p', kuyruk(g.eklenen[k]))); ul.append(li);
      }
      for (const x of met) {
        const li = el('li'); li.append(...x.k.slice(0, 12).flatMap(k => [kodDugmesi(k), ' ']), ...(x.k.length > 12 ? ['ve ' + (x.k.length - 12) + ' kod daha '] : []), el('span', 'tanım değişti', 'agac-isaret'),
          el('p', 'Önce: ' + (x.e || '(bu başlık yoktu)')), el('p', 'Sonra: ' + (x.y || '(bu başlık kalktı)'))); ul.append(li);
      }
      de.append(ul);
    });
    return de;
  }));
}

$('secim').addEventListener('submit', e => {
  e.preventDefault();
  const d = $('kod').value.replace(/[.\s]/g, '');
  if (!/^\d{2,12}$/.test(d) || d.length === 11) { $('durum').textContent = 'En az 2, en çok 12 rakam yaz.'; return; }
  kodAc(d);
});
$('yil').addEventListener('change', () => yilSec($('yil').value));
$('gecis').addEventListener('change', gecisCiz);

try {
  const [l, g] = await Promise.all([yillarYukle(), gecislerYukle()]);
  yillar = l.yillar; gecisler = g.map(x => ({ ...x, yeniler: new Set(Object.keys(x.eklenen)), metni: new Set(x.degisen.flatMap(d => d.k)) }));
  $('yil').replaceChildren(...[...yillar].reverse().map(y => new Option(y.yil, y.yil)));
  $('gecis').replaceChildren(...[...gecisler].reverse().map(x => new Option(x.ad, x.id)));
  $('gecis-alan').hidden = gecisler.length < 2;
  const p = new URLSearchParams(location.search), k = (p.get('gtip') ?? '').replace(/\D/g, '');
  gecisCiz();
  await yilSec(p.get('yil'), k.length >= 2 && k.length <= 12 ? k : '');
} catch { $('durum').textContent = 'Tarife verisi yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'; }
