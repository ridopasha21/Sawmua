import { tevAnapara } from '../modules/tev.js';
import { kurAlani } from '../modules/kur.js';

const $ = id => document.getElementById(id);
const form = $('tev-form'), satirlar = $('tev-satirlar'), durum = $('tev-durum');
const tl = s => {
  const [tam, kurus] = s.split('.');
  return tam.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + kurus;
};
function temizSonuc() {
  for (const td of satirlar.querySelectorAll('[data-tev-tutar]')) td.textContent = '—';
  $('tev-toplam').textContent = '—';
  durum.textContent = '';
}
const alanlar = [
  ['ad', 'İthal girdi veya GTİP', 'text'],
  ['kiymet', 'Kullanılan kıymet (USD)', 'decimal'],
  ['oran', 'Uygulanacak GV (%)', 'decimal'],
  ['fon', 'TKF (TL; yoksa 0)', 'decimal']
];
function silmeDurumu() {
  for (const [i, tr] of Array.from(satirlar.rows).entries()) {
    for (const [anahtar, ad] of alanlar) tr.querySelector('[name=' + anahtar + ']').setAttribute('aria-label', (i + 1) + '. satır: ' + ad);
    const sil = tr.querySelector('button');
    sil.setAttribute('aria-label', (i + 1) + '. satırı sil');
    sil.disabled = satirlar.rows.length === 1;
  }
  $('tev-ekle').disabled = satirlar.rows.length >= 100;
}
function ekle(odak = false) {
  if (satirlar.rows.length >= 100) return;
  const tr = satirlar.insertRow();
  for (const [anahtar, , kip] of alanlar) {
    const input = document.createElement('input');
    input.name = anahtar;
    input.inputMode = kip;
    input.maxLength = kip === 'text' ? 100 : 24;
    tr.insertCell().append(input);
  }
  const sonuc = tr.insertCell();
  sonuc.dataset.tevTutar = '';
  const sil = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Sil' });
  sil.addEventListener('click', () => {
    tr.remove();
    silmeDurumu();
    temizSonuc();
    $('tev-ekle').focus();
  });
  tr.insertCell().append(sil);
  silmeDurumu();
  temizSonuc();
  if (odak) tr.querySelector('input').focus();
}
// Tescil tarihi seçilince o tarihte geçerli TCMB USD satış kuru gelir; elle yazılan kur ezilmez.
const kur = kurAlani({ alan: $('tev-kur'), not: $('tev-kur-not'), birim: () => 'USD', tarih: () => $('tev-tarih').value, degisti: temizSonuc });
$('tev-tarih').addEventListener('change', () => kur.guncelle());
$('tev-ekle').addEventListener('click', () => ekle(true));
form.addEventListener('input', temizSonuc);
form.addEventListener('reset', () => { satirlar.replaceChildren(); ekle(); setTimeout(() => kur.guncelle()); });
form.addEventListener('submit', e => {
  e.preventDefault();
  temizSonuc();
  const veri = Array.from(satirlar.rows, tr => Object.fromEntries(
    Array.from(tr.querySelectorAll('input'), input => [input.name, input.value])
  ));
  try {
    const s = tevAnapara($('tev-kur').value, veri);
    s.satirlar.forEach((v, i) => { satirlar.rows[i].querySelector('[data-tev-tutar]').textContent = tl(v); });
    $('tev-toplam').textContent = tl(s.toplam);
    durum.textContent = 'TEV anapara: ' + tl(s.toplam) + ' TL. Girilen oran ve kur esas alındı.';
  } catch (hata) {
    durum.textContent = hata.message + ' Sonucun çıkması için bu alanı düzeltip yeniden hesaplayın.';
  }
});
ekle();
