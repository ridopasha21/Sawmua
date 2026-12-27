// Rehberler: ekran. Liste data/rehber/dizin.js, metinler data/rehber/<id>.js. Adres: rehber/?konu=<id>#<bölüm>
import { REHBERLER } from '../data/rehber/dizin.js?v=261226';
import { dayanak } from '../modules/rehber.js?v=261226';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const trTarih = s => s.split('-').reverse().join('.');
const konu = REHBERLER.find(r => r.id === new URLSearchParams(location.search).get('konu'));

const kart = r => `<a class="rehber-kart" href="?konu=${r.id}"${r === konu ? ' aria-current="page"' : ''}><strong>${esc(r.ad)}</strong>${konu ? '' : `<span>${esc(r.ozet)}</span>`}</a>`;
$('#rehber-secim').innerHTML = REHBERLER.map(kart).join('');
$('#rehber-secim').classList.toggle('dar', Boolean(konu));
// Tek rehber varken üstte seçim göstermenin anlamı yok.
$('#rehber-secim').hidden = Boolean(konu) && REHBERLER.length < 2;

const bag = (d, adBul) => { const x = dayanak(d, adBul); return `<a href="${esc(x.url)}"${x.dis ? ' target="_blank" rel="noopener"' : ''}>${esc(x.ad)}</a>`; };
const adim = (a, i, adBul) => `<li class="rehber-adim"><h3><span class="sayi" aria-hidden="true">${i + 1}</span>${esc(a.b)}</h3>${a.m.map(p => `<p>${esc(p)}</p>`).join('')}
  ${a.uyari ? `<div class="dikkat"><strong>Dikkat</strong><p>${esc(a.uyari)}</p></div>` : ''}${a.dogrulanmadi ? `<div class="dogrulanmadi"><strong>Doğrulanmadı</strong><p>${esc(a.dogrulanmadi)}</p></div>` : ''}
  <p class="rehber-dayanak"><span>Dayanak:</span> ${a.d.map(d => bag(d, adBul)).join(' · ')}</p></li>`;

if (konu) {
  document.title = konu.ad + ' · sawmua';
  try {
    const [{ REHBER: r }, dizin] = await Promise.all([import(`../data/rehber/${konu.id}.js?v=261226`), fetch('../data/mevzuat/dizin.json').then(y => y.json()).catch(() => ({ belgeler: [] }))]);
    const adlar = new Map(dizin.belgeler.map(b => [b.i, b.a])), adBul = i => r.kisaAd?.[i] ?? adlar.get(i) ?? 'Mevzuat metni';
    $('#rehber-baslik').textContent = r.baslik; $('#rehber-ozet').textContent = r.ozet;
    $('#kontrol-gunu').textContent = 'Kaynaklar son kontrol: ' + trTarih(r.kontrol);
    $('#rehber-icerik').innerHTML = `<nav class="rehber-bolumler no-print" aria-label="Bölümler">${r.bolumler.map(b => `<a href="#${b.id}">${esc(b.ad)}</a>`).join('')}</nav>`
      + r.bolumler.map(b => `<section class="panel rehber-bolum" id="${b.id}" tabindex="-1"><h2>${esc(b.ad)}</h2>${b.giris ? `<p class="muted">${esc(b.giris)}</p>` : ''}<ol>${b.adimlar.map((a, i) => adim(a, i, adBul)).join('')}</ol>${b.git?.length ? `<p class="rehber-git">${b.git.map(d => bag(d, adBul)).join('')}</p>` : ''}</section>`).join('');
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  } catch { $('#rehber-icerik').innerHTML = '<p class="sonuc-kutu">Rehber yüklenemedi. Bağlantını kontrol edip sayfayı yenile.</p>'; }
}
