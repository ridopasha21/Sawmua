import { validDate } from '../hesaplama.js';
import { ULKELER, ulkeBul } from '../modules/mense.js';
import { tpsaYukle } from '../modules/tpsa.js';
import { gozetimYukle } from '../modules/gozetim.js';
import { tarihKarsilastir, KAPSAM_NOTU } from './degisim.js';

const $ = id => document.getElementById(id);
const el = (tag, metin = '', cls = '') => {
  const n = document.createElement(tag);
  if (metin) n.textContent = metin;
  if (cls) n.className = cls;
  return n;
};
const tr = s => s.split('-').reverse().join('.');
const params = new URLSearchParams(location.search);
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
const ilkTarih = s => {
  const d = new Date(s + 'T00:00Z'); d.setUTCDate(d.getUTCDate() - 7);
  return d.toISOString().slice(0, 10);
};
for (const { ad } of ULKELER) $('mense').add(new Option(ad, ad));
$('mense').value = ulkeBul(params.get('mense'))?.ad ?? '';
const queryGtip = params.get('gtip') ?? '';
if (/^[\d.\s]{1,20}$/.test(queryGtip)) $('gtip').value = queryGtip;
$('sonra').value = validDate(params.get('tarih')) ? params.get('tarih') : today;
$('once').value = validDate(params.get('once')) ? params.get('once') : ilkTarih($('sonra').value);
$('kapsam').textContent = KAPSAM_NOTU;
let istek = 0;
function tarihliGeriDon() {
  const url = new URL('../kart/', location.href), d = $('gtip').value.replace(/[.\s]/g, '');
  if (/^\d{12}$/.test(d)) url.searchParams.set('gtip', d);
  if (validDate($('sonra').value)) url.searchParams.set('tarih', $('sonra').value);
  if ($('mense').value) url.searchParams.set('mense', $('mense').value);
  $('tarifeye-don').href = url.href;
}
function kaynakEkle(kap, kaynaklar) {
  const farkli = [...new Map(kaynaklar.filter(k => /^https:\/\//.test(k.url ?? '')).map(k => [k.url, k])).values()];
  if (!farkli.length) return;
  const p = el('p', 'Kaynak: ', 'muted');
  farkli.forEach((k, i) => {
    if (i) p.append(' · ');
    const a = el('a', k.ad || 'Resmî kaynak');
    a.href = k.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; p.append(a);
  });
  kap.append(p);
}
function ciz(sonuc, once, sonra) {
  const farklar = $('farklar'), notlar = $('kapsam-uyarilari');
  farklar.replaceChildren();
  const not = [...sonuc.notlar];
  if (sonuc.eksikVergi.length) not.unshift('Karşılaştırılamayan vergiler: ' + sonuc.eksikVergi.join(', ') + '. Eksik kayıt sıfır veya değişiklik sayılmaz.');
  notlar.replaceChildren(...not.map(x => el('li', x))); notlar.hidden = !not.length;
  if (sonuc.hata) { $('sonuc-durum').textContent = sonuc.hata; return; }
  $('sonuc-durum').textContent = sonuc.satirlar.length
    ? tr(once) + ' – ' + tr(sonra) + ': doğrulanabilen ' + sonuc.satirlar.length + ' fark.'
    : 'Karşılaştırılabilir kayıtlarda doğrulanmış fark bulunmadı. Bu sonuç tüm mevzuatın aynı kaldığını göstermez.';
  for (const grup of ['Vergi', 'Belge ve izin', 'Önlem']) {
    const satirlar = sonuc.satirlar.filter(r => r.grup === grup);
    if (!satirlar.length) continue;
    const bolum = el('section', '', 'tarih-grup');
    bolum.append(el('h3', grup));
    for (const r of satirlar) {
      const kart = el('article', '', 'tarih-fark'), dl = el('dl', '', 'tarih-degerler');
      kart.append(el('h4', r.ad));
      for (const [etiket, deger] of [[tr(once), r.once], [tr(sonra), r.sonra]]) {
        const alan = el('div'); alan.append(el('dt', etiket), el('dd', deger)); dl.append(alan);
      }
      kart.append(dl);
      if (r.kosul) kart.append(el('p', r.kosul, 'muted'));
      kaynakEkle(kart, r.kaynaklar);
      bolum.append(kart);
    }
    farklar.append(bolum);
  }
}
async function hesapla() {
  const no = ++istek, gtip = $('gtip').value, once = $('once').value, sonra = $('sonra').value;
  const ulke = ulkeBul($('mense').value);
  tarihliGeriDon();
  $('farklar').replaceChildren(); $('kapsam-uyarilari').hidden = true;
  $('sonuc-durum').textContent = 'Kayıtlar karşılaştırılıyor…';
  const [tpsa, gozetim] = await Promise.all([tpsaYukle().catch(() => null), gozetimYukle().catch(() => null)]);
  if (no !== istek) return;
  ciz(tarihKarsilastir(gtip, once, sonra, { ulke, tpsa, gozetim }), once, sonra);
}
$('tarih-form').addEventListener('submit', e => { e.preventDefault(); hesapla(); });
$('tarih-form').addEventListener('input', () => {
  ++istek; tarihliGeriDon();
  $('farklar').replaceChildren(); $('kapsam-uyarilari').hidden = true;
  $('sonuc-durum').textContent = 'Yeni girdiler için “Değişiklikleri karşılaştır”ı seç.';
});
tarihliGeriDon();
if ($('gtip').value) hesapla();
