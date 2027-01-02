// Araştırma › Ne sormalı? Pozisyonun ayrımlarını tek tek sorar; yalnız vergiyi, belgeyi veya önlemi değiştiren ayrım sorulur.
import { kodSonucu, pozisyonAgaci, sonrakiSoru } from '../modules/ayirt-edici.js';
import { noktali } from '../modules/gtip-karti.js';
import { gozetimYukle } from '../modules/gozetim.js';
import { tpsaYukle } from '../modules/tpsa.js';
import { ihtisasYukle } from '../modules/ihtisas.js';
import { ugdYukle } from '../modules/urun-guvenligi.js';
import { izinYukle } from '../modules/ithalat-izin.js';

const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const nokta4 = p => p.slice(0, 2) + '.' + p.slice(2);
const tl = v => (Math.round(v * 100) / 100).toLocaleString('tr-TR');
const KAYNAK = { gozetim: ['gözetim', gozetimYukle], tpsa: ['damping ve korunma', tpsaYukle], ihtisas: ['ihtisas gümrüğü', ihtisasYukle], ugd: ['ürün güvenliği', ugdYukle], izin: ['ithalat izni', izinYukle] };

export function soruKur(host, { agacYukle, kodaGit, tarih }) {
  let veriYili = '', poz = '', aday = [], arama = '', kok = null, yol = [], no = 0, veriSoz = null, onbellek = new Map();
  // İzin listesi yıllıktır: tarih başka yıla geçince listeler yeniden alınır.
  const veriYukle = () => { const t = tarih(), yil = String(t ?? '').slice(0, 4); if (yil !== veriYili) { veriYili = yil; veriSoz = null; onbellek = new Map(); } return veriSoz ??= Promise.all(Object.entries(KAYNAK).map(async ([k, [ad, f]]) => { try { return [k, await (k === 'izin' ? f(t) : f()), null]; } catch { return [k, null, ad]; } }))
    .then(l => { const eksik = l.filter(x => x[2]).map(x => x[2]); if (eksik.length) veriSoz = null; return { veri: Object.fromEntries(l.map(([k, v]) => [k, v])), eksik }; }); };

  async function ac(p, adaylar = [p], q = '') {
    poz = p; aday = adaylar; arama = q; kok = null; yol = [];
    const benim = ++no;
    host.replaceChildren(el('p', nokta4(p) + ' pozisyonu hazırlanıyor…', 'muted'));
    const [agac] = await Promise.all([agacYukle(p.slice(0, 2)), veriYukle()]);
    if (benim !== no) return;
    kok = agac ? pozisyonAgaci(agac.satirlar, p) : null;
    onbellek = new Map();
    if (!kok) { host.replaceChildren(el('p', nokta4(p) + ' pozisyonu cetvelde bulunamadı veya yüklenemedi.', 'muted')); return; }
    await ciz(false);
  }
  const vergiMetni = o => {
    if (o.vergiSonuclari === 1) return Object.entries(o.ornek.vergi).filter(([, v]) => !/^uygulanmaz/.test(v)).map(([t, v]) => t + ' ' + (v.length > 70 ? v.slice(0, 68) + '…' : v)).join(' · ') || 'Vergi uygulanmaz';
    if (o.bilinmeyen === o.kodlar.length) return 'Vergi kaydı eksik; TARA’dan kontrol et';
    return o.yuk ? '100 TL kıymette ' + tl(o.yuk[0]) + (o.yuk[1] - o.yuk[0] > 0.005 ? '–' + tl(o.yuk[1]) : '') + ' TL vergi' : 'Vergi sonraki cevaba göre değişir';
  };
  async function ciz(odakla = true) {
    const benim = no, { veri, eksik } = await veriYukle(); if (benim !== no) return;
    const t = tarih(), sonuc = kod => { if (!onbellek.has(kod)) onbellek.set(kod, kodSonucu(kod, t, veri)); return onbellek.get(kod); };
    const s = sonrakiSoru(yol.at(-1) ?? kok, sonuc), parca = [];
    if (aday.length > 1) {
      const p = el('p', (arama ? '“' + arama + '” için olası pozisyonlar: ' : 'Pozisyon: '), 'soru-aday');
      for (const a of aday) { const b = el('button', nokta4(a), 'num'); b.type = 'button'; b.setAttribute('aria-pressed', String(a === poz)); b.onclick = () => ac(a, aday, arama); p.append(b, ' '); }
      parca.push(p);
    }
    const bas = el('p', '', 'soru-poz'); bas.append(el('strong', nokta4(poz), 'num'), ' ', kok.metin); parca.push(bas);
    if (yol.length) {
      const ol = el('ol', '', 'soru-yol');
      yol.forEach((d, i) => { const li = el('li'), b = el('button', d.metin); b.type = 'button'; b.title = 'Bu cevabı değiştir'; b.onclick = () => { yol = yol.slice(0, i); ciz(); }; li.append(b); ol.append(li); });
      parca.push(ol);
    }
    const h = el('h3', '', 'soru-cumle'); h.tabIndex = -1;
    if (s.bitti) {
      h.textContent = yol.length ? 'Sorular bitti: sonuç değişmiyor' : 'Bu pozisyonda sorulacak ayrım yok';
      parca.push(h, el('p', s.kodlar.length > 1 ? 'Kalan ' + s.kodlar.length + ' kodun vergisi, belgesi ve önlemi aynı. Kodu yine de eşyanın tanımına göre seç.' : 'Bu cevaplar tek koda götürüyor.', 'muted'));
      parca.push(el('p', vergiMetni(s), 'soru-vergi num'));
      if (s.ornek.belge.length) { const ul = el('ul', '', 'soru-belge'); for (const b of s.ornek.belge) { const li = el('li'); li.append(el('strong', b.ad + ': '), b.metin); ul.append(li); } parca.push(ul); }
      const ul = el('ul', '', 'soru-kodlar'), ekle = l => { for (const [kod, metin] of l) { const li = el('li'), a = Object.assign(el('a', '', ''), { href: '?gtip=' + kod }); a.append(el('span', noktali(kod), 'num agac-kod'), ' ', metin); a.onclick = e => { e.preventDefault(); kodaGit(kod); }; li.append(a); ul.append(li); } };
      const adlar = []; (function gez(d, ust) { const ad = [...ust, d.metin]; if (d.kod.length === 12) adlar.push([d.kod, ad.slice(-2).join(' › ')]); d.cocuk.forEach(c => gez(c, ad)); })(s.dugum, []);
      ekle(adlar.slice(0, 12)); parca.push(ul);
      if (adlar.length > 12) { const b = el('button', 'Kalan ' + (adlar.length - 12) + ' kodu göster'); b.type = 'button'; b.onclick = () => { ekle(adlar.slice(12)); b.remove(); }; parca.push(b); }
    } else {
      h.textContent = s.soru;
      parca.push(el('p', s.kodlar.length + ' kod' + (s.bilinmeyen ? '; ' + s.bilinmeyen + ' kodda vergi kaydı eksik, bunlar aynı sayılmaz' : ', ' + s.sonuclar + ' farklı sonuç') + (s.yuk && s.yuk[1] - s.yuk[0] > 0.005 ? '. 100 TL kıymette vergi ' + tl(s.yuk[0]) + ' ile ' + tl(s.yuk[1]) + ' TL arasında' : '') + '.', 'muted'), h);
      if (s.yalnizBelge) parca.push(el('p', 'Vergi aynı; cevap belgeyi veya önlemi değiştirir.', 'muted'));
      else if (!s.tekBasina) parca.push(el('p', 'Bu cevap tek başına sonucu değiştirmez, sonraki soruya götürür.', 'muted'));
      const kap = el('div', '', 'soru-secenek');
      for (const o of s.secenekler) {
        const b = el('button'); b.type = 'button';
        const diger = /^diğer(leri)?[\s:;.]*$/i.test(o.dugum.metin.trim()) && s.secenekler.length > 1;
        const belge = [...new Set(o.kodlar.flatMap(k => sonuc(k).belge.map(x => x.ad)))];
        b.append(el('strong', diger ? 'Hiçbiri (Diğerleri)' : o.dugum.metin), el('span', vergiMetni(o), 'num'));
        if (belge.length) b.append(el('small', (o.sonuclar > 1 ? 'Olabilir: ' : '') + belge.join(', ')));
        b.onclick = () => { yol.push(o.dugum); ciz(); };
        kap.append(b);
      }
      parca.push(kap);
    }
    if (yol.length) {
      const d = el('div', '', 'buttons'), geri = el('button', 'Bir soru geri'), bas_ = el('button', 'Baştan başla');
      geri.type = bas_.type = 'button'; geri.onclick = () => { yol.pop(); ciz(); }; bas_.onclick = () => { yol = []; ciz(); }; d.append(geri, bas_); parca.push(d);
    }
    if (eksik.length) parca.push(el('p', 'Yüklenemediği için karşılaştırılmadı: ' + eksik.join(', ') + '. Fark yok anlamına gelmez.', 'degisim'));
    parca.push(el('p', 'Vergiler “Diğer Ülkeler” oranıyla, ' + t.split('-').reverse().join('.') + ' tarihine göre. Kaydı olmayan oran sıfır sayılmaz.', 'muted'));
    host.replaceChildren(...parca);
    if (odakla) h.focus();
  }
  return {
    ac,
    kod(d) { if (kok && poz === d.slice(0, 4)) return;
      poz = ''; kok = null; yol = []; no++;
      const b = el('button', nokta4(d.slice(0, 4)) + ' pozisyonunda ne sormalı?'); b.type = 'button'; b.onclick = () => ac(d.slice(0, 4)); host.replaceChildren(b);
    },
    yenile() { if (kok) { onbellek = new Map(); ciz(false); } },
  };
}

