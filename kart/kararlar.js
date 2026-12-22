// Araştırma › Kararlarım: eşyaya verilen kodları bu tarayıcıda hatırlar; farklı kod verilirse uyarır.
import { celisenKararlar, karardaAra, kararEkle, kararlar, kararSil } from '../modules/kararlar.js';
import { noktali } from '../modules/gtip-karti.js';

const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const tr = s => s.split('-').reverse().join('.');

/** Aynı eşyaya başka kod verilmişse uyarı kutusu; onaylanırsa devam eder. */
export function celiskiKutusu(liste, devam, vazgec) {
  const k = el('div', '', 'karar-uyari'); k.tabIndex = -1;
  k.append(el('strong', 'Benzer eşyaya başka kod vermiştin'));
  const ul = el('ul'); for (const x of liste.slice(0, 5)) ul.append(el('li', tr(x.tarih) + ' · ' + x.ad + ' · ' + noktali(x.gtip) + (x.neden ? ' · ' + x.neden : '')));
  const d = el('div', '', 'buttons'), e = el('button', 'Yine de sakla'), v = el('button', 'Vazgeç'); e.type = v.type = 'button'; e.onclick = devam; v.onclick = vazgec; d.append(e, v);
  k.append(ul, d); return k;
}

export function kararKur({ kodaGit, satirBul, bugun }) {
  let aktif = '';
  const durum = (...x) => $('karar-durum').replaceChildren(...x);
  function not_() {
    const kutu = $('karar-not'), l = aktif ? kararlar().filter(k => k.gtip === aktif) : [];
    kutu.hidden = !l.length;
    kutu.replaceChildren(...(l.length ? [el('strong', 'Bu kodu daha önce verdin: '), l.slice(0, 3).map(k => k.ad + ' (' + tr(k.tarih) + ')').join(', ') + (l.length > 3 ? ' ve ' + (l.length - 3) + ' eşya daha' : '')] : []));
  }
  function yenile() {
    const l = kararlar();
    $('karar-liste').replaceChildren(...(l.length ? l.map(k => {
      const li = el('li'), a = Object.assign(el('a'), { href: '?gtip=' + k.gtip }), s = el('button', 'Sil'); s.type = 'button'; s.setAttribute('aria-label', k.ad + ' kararını sil');
      a.append(el('span', noktali(k.gtip), 'num agac-kod'), ' ', k.ad); a.onclick = e => { e.preventDefault(); kodaGit(k.gtip); };
      s.onclick = () => { try { kararSil(k.id); durum('“' + k.ad + '” kararı silindi.'); } catch (e) { durum(e.message); } yenile(); };
      li.append(a, el('span', ' · ' + tr(k.tarih), 'muted')); if (k.neden) li.append(el('p', k.neden, 'muted')); li.append(s); return li;
    }) : [el('li', 'Henüz karar yok. Bir eşyanın kodunu kesinleştirince buraya yaz.', 'muted')]));
    not_();
  }
  async function sakla(onayli = false) {
    const g = { ad: $('karar-ad').value, gtip: $('karar-gtip').value.replace(/\D/g, ''), neden: $('karar-neden').value, tarih: bugun };
    try {
      if (g.gtip.length === 12 && !await satirBul(g.gtip)) throw new Error('Bu GTİP 2026 cetvelinde yok.');
      const c = onayli ? [] : celisenKararlar(g.ad, g.gtip, kararlar());
      if (c.length) { const k = celiskiKutusu(c, () => sakla(true), () => durum()); durum(k); k.focus(); return; }
      kararEkle(g); $('karar-ad').value = $('karar-neden').value = ''; durum('Karar saklandı.'); yenile();
    } catch (e) { durum(e.message); }
  }
  $('karar-form').addEventListener('submit', e => { e.preventDefault(); sakla(); });
  yenile();
  return {
    yenile,
    kod(d) { if (!$('karar-gtip').value || $('karar-gtip').value.replace(/\D/g, '') === aktif) $('karar-gtip').value = noktali(d); aktif = d; not_(); },
    oneriler(q, sec) {
      const l = karardaAra(q, kararlar());
      return l.length ? [el('li', 'Geçen sefer', 'oneri-grup'), ...l.map(k => {
        const li = el('li'), b = el('button'); b.type = 'button'; b.append(el('span', noktali(k.gtip), 'num agac-kod'), ' ', k.ad, el('small', tr(k.tarih) + (k.neden ? ' · ' + k.neden : ''))); b.onclick = () => sec(k.gtip); li.append(b); return li;
      })] : [];
    },
  };
}
