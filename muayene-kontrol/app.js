import { cezaKararRehberi } from '../modules/ceza-karar-rehberi.js';
import { kontrolGirdisi, muayeneKontrolListesi, USULLER, DURUM } from '../modules/muayene-kontrol.js';
import { izinYukle } from '../modules/ithalat-izin.js';
import { ugdYukle } from '../modules/urun-guvenligi.js';
import { kosulluYukle } from '../modules/vergi-onlem.js';
import { noktali } from '../modules/gtip-karti.js';

const $ = id => document.getElementById(id);
const form = $('kontrol-form'), gtip = $('kontrol-gtip'), tarih = $('kontrol-tarih'), usul = $('kontrol-usul');
const sonuc = $('kontrol-sonuc'), mesaj = $('kontrol-mesaj');
const el = (tag, metin, cls) => {
  const x = document.createElement(tag);
  if (metin) x.textContent = metin;
  if (cls) x.className = cls;
  return x;
};
function resmiLink(k) {
  try {
    const u = new URL(k.url);
    if (u.protocol !== 'https:' || u.username || u.password || !/(^|\.)(mevzuat\.gov\.tr|ticaret\.gov\.tr|gtb\.gov\.tr|gib\.gov\.tr|resmigazete\.gov\.tr)$/.test(u.hostname)) return null;
    return Object.assign(el('a', k.ad), { href: u.href, target: '_blank', rel: 'noopener noreferrer' });
  } catch { return null; }
}
function satirCiz(s) {
  const li = el('li', '', 'panel');
  li.dataset.kontrol = s.id;
  li.dataset.durum = s.durum;
  const bas = el('div', '', 'kontrol-satir-bas');
  bas.append(el('h3', s.ad), el('span', DURUM[s.durum], 'kontrol-etiket'));
  li.append(bas, el('p', s.metin));
  if (s.ayrinti.length) {
    const ul = el('ul', '', 'kontrol-ayrinti');
    for (const x of s.ayrinti) ul.append(el('li', x));
    li.append(ul);
  }
  const links = s.kaynaklar.map(resmiLink).filter(Boolean);
  if (links.length) {
    const div = el('div', '', 'kontrol-kaynaklar');
    div.append(...links);
    li.append(div);
  }
  return li;
}
let surum = 0;
async function hesapla() {
  const s = ++surum;
  const g = kontrolGirdisi(gtip.value, tarih.value, usul.value);
  sonuc.hidden = true;
  mesaj.toggleAttribute('data-hata', Boolean(g.hata));
  mesaj.textContent = g.hata || 'Kaynaklar kontrol ediliyor…';
  if (g.hata) {
    const a = g.kaynak && resmiLink(g.kaynak);
    if (a) mesaj.append(' ', a);
    return;
  }
  const veri = g.usul === 'ticari' && g.kapsandi
    ? await Promise.all([izinYukle(g.tarih), ugdYukle(), kosulluYukle(g.tarih)].map(p => p.catch(() => null)))
    : [];
  if (s !== surum) return;
  const satirlar = muayeneKontrolListesi(g, { izin: veri[0], ugd: veri[1], kosullu: veri[2] });
  const p = new URLSearchParams({ gtip: g.gtip, tarih: g.tarih, usul: g.usul });
  if (location.search.slice(1) !== p.toString()) history.replaceState(null, '', '?' + p + location.hash);
  $('kart-baglantisi').href = '../kart/?' + new URLSearchParams({ gtip: g.gtip, tarih: g.tarih });
  $('kontrol-baslik').textContent = noktali(g.gtip) + ' · ' + g.tarih.split('-').reverse().join('.') + ' · ' + USULLER[g.usul];
  $('yolcu-baglantisi').hidden = g.usul !== 'yolcu';
  $('kontrol-satirlar').replaceChildren(...satirlar.map(satirCiz));
  mesaj.textContent = satirlar.length + ' kontrol başlığı hazır.';
  sonuc.hidden = false;
}
form.addEventListener('submit', e => { e.preventDefault(); hesapla(); });
form.addEventListener('input', () => {
  ++surum;
  if (sonuc.hidden && !mesaj.textContent) return;
  sonuc.hidden = true;
  mesaj.removeAttribute('data-hata');
  mesaj.textContent = 'Girdiler değişti. Yeni listeyi oluşturun.';
});
const p = new URLSearchParams(location.search);
gtip.value = p.get('gtip') || '';
tarih.value = p.get('tarih') || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
if (Object.hasOwn(USULLER, p.get('usul'))) usul.value = p.get('usul');
if (gtip.value) hesapla();

cezaKararRehberi(document.querySelector('.kontrol-sayfa'), 'muayene');
