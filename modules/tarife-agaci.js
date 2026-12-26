// Tarife ağacının görünümü: resmî cetveldeki satır sırası ve tire düzeyi (data/tarife/agac, scripts/import-tarife-agac.py).
// Araştırma (kart/) ve Yıllara göre tarife (tarife-yil/) aynı ağacı çizer; stil modules/tarife-agaci.css içinde.
import { noktali, agacYolu } from './gtip-karti.js';

const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
export const agacKod = k => k.length === 4 ? k.slice(0, 2) + '.' + k.slice(2) : k.length === 12 ? noktali(k) : k.replace(/^(\d{4})(\d+)$/, (m, a, b) => a + '.' + b.match(/.{1,2}/g).join('.'));

/**
 * Bir faslın pozisyonları. satirlar: [[kod, tire, tanım], …]; secili: 12 haneli kod (pozisyonu açık, yolu vurgulu gelir).
 * adres(kod): bağlantının adresi; tikla(kod): dokununca yapılacak iş; onek: bu 4 haneyle başlayan pozisyon da açık gelir;
 * isaret(kod): kodun yanında gösterilecek kısa not ya da boş. İşaretli kodların sayısı kapalı pozisyonun başlığında yazar.
 */
export function agacListesi(satirlar, { secili = '', adres = kod => '?gtip=' + kod, tikla, onek = '', isaret = () => '' } = {}) {
  const s = satirlar, sec = s.findIndex(r => r[0] === secili), yol = sec >= 0 ? agacYolu(s, sec) : new Set();
  const rozet = metin => metin ? [' ', el('span', metin, 'agac-isaret')] : [];
  // Alt açılımlar iç içe gruplar: her tire düzeyi kendi rengindeki kenar çizgisi ve zemin tonuyla ayrılır.
  const grup = (a, b, duzey) => {
    const ul = el('ul', '', 'agac-kodlar' + (duzey ? ' agac-grup agac-d' + Math.min(duzey, 5) : ''));
    let k = a;
    while (k < b) {
      const [kod, tire, metin] = s[k];
      let e = k + 1; while (e < b && s[e][1] > tire) e++;
      const li = el('li', '', 'agac-d' + Math.min(Math.max(tire, 1), 5) + (yol.has(k) ? ' agac-yol' : ''));
      const ic = [...(kod ? [el('span', agacKod(kod), 'num agac-kod'), ' '] : []), el('span', metin, 'agac-yazi')];
      if (kod.length === 12) {
        const a2 = Object.assign(el('a'), { href: adres(kod) }); a2.append(...ic, ...rozet(isaret(kod)));
        if (kod === secili) a2.setAttribute('aria-current', 'true');
        a2.addEventListener('click', ev => { ev.preventDefault(); tikla(kod); });
        li.append(a2);
      } else { const sp = el('span', '', 'agac-ara'); sp.append(...ic); li.append(sp); }
      if (e > k + 1) li.append(grup(k + 1, e, s[k + 1][1]));
      ul.append(li);
      k = e;
    }
    return ul;
  };

  const liste = el('ul', '', 'agac-pozlar');
  // Pozisyon grupları tire 0 satırlarından başlar; pozisyon satırı cetvelde yazılmamışsa ilk kodlu satır grubun başıdır.
  let i = 0;
  while (i < s.length) {
    let j = i + 1; while (j < s.length && s[j][1] !== 0) j++;
    const bas = i, son = j, item = el('li');
    i = j;
    if (s[bas][0].length === 12 && son === bas + 1) { item.append(grup(bas, son, 0)); liste.append(item); continue; }
    const det = el('details');
    det.open = (sec >= bas && sec < son) || Boolean(onek && s[bas][0].startsWith(onek));
    const sayi = s.slice(bas, son).filter(r => r[0].length === 12 && isaret(r[0])).length;
    const sum = el('summary'), metin = el('span', s[bas][2], 'agac-metin');
    sum.append(el('span', agacKod(s[bas][0]), 'num agac-kod'), metin, ...(sayi ? [el('span', sayi + ' değişiklik', 'agac-isaret')] : [])); sum.title = s[bas][2];
    det.append(sum);
    const doldur = () => { if (det.childElementCount === 1) det.append(grup(bas + 1, son, 0)); };
    det.addEventListener('toggle', () => { if (det.open) doldur(); });
    if (det.open) doldur();
    item.append(det); liste.append(item);
  }
  return liste;
}
