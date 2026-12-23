// GTİP Arena arayüzü: giriş, on soruluk yarışma, unvan sahnesi, cevap inceleme ve paylaşılan sonuç kartı.
// Kurallar modules/oyunlar-arena.js, sorular data/oyun-arena.js, üç boyutlu rozetler 3d/rozet.js içindedir.
import { ADET, arenaSorulari, puanla, siradaki, SORU_SURESI, unvan, UNVANLAR, ZORLUK } from '../modules/oyunlar-arena.js';
import { TURLER } from '../data/oyun-arena.js';
import { gorulenler, gorulenYaz, kisalt, noktali4, rekorlar, rekorYaz } from '../modules/oyunlar.js';
import { cevapYaz } from '../modules/ustalik.js';

const RESMI_DEGIL = 'Unvanlar yalnız bu oyuna özgüdür; resmî rütbe ya da yeterlilik değildir.';
const buyukOnce = m => m.charAt(0).toLocaleUpperCase('tr') + m.slice(1);

export function arenaKur({ alan, durum, pozisyon, el, dugme, gorsel, belgeBagi, hareketsiz, bugunkuOyun, menu, birak }) {
  const azalt = hareketsiz(), rekorum = () => { const n = rekorlar().arena; return Number.isInteger(n) && n >= 0 && n <= ADET ? n : null; };
  const yaz = (s, x) => s.kod ? noktali4(x) : x;
  const bekle = (is, ms) => { const z = setTimeout(is, ms); birak(() => clearTimeout(z)); return z; };

  function giris() {
    birak(null); durum.textContent = '';
    const en = rekorum(), kap = el('div', '', 'arena-giris'), merdiven = el('ol', '', 'arena-merdiven');
    merdiven.append(...UNVANLAR.map((u, i) => { const li = el('li', '', 'u-' + u.kod), son = (UNVANLAR[i + 1]?.en ?? ADET + 1) - 1, var_ = en !== null && en >= u.en; if (var_) li.classList.add('alindi'); const s = el('span', u.simge, 'simge'); s.setAttribute('aria-hidden', 'true'); li.append(s, el('strong', u.ad), el('small', (u.en === son ? u.en : u.en + '–' + son) + ' doğru')); return li; }));
    const secenek = (ad, legend, liste, ilk) => { const f = el('fieldset', '', 'arena-secim'); f.append(el('legend', legend), ...liste.map(([deger, yazi]) => { const l = el('label'), i = el('input'); i.type = 'radio'; i.name = ad; i.value = deger; i.checked = deger === ilk; l.append(i, el('span', yazi)); return l; })); return f; };
    const form = el('div', '', 'arena-ayar'); form.append(secenek('arena-seviye', 'Zorluk', ['karisik', '1', '2', '3'].map(k => [k, ZORLUK[k]]), 'karisik'), secenek('arena-sure', 'Süre', [['yok', 'Süresiz'], ['var', 'Soru başına ' + SORU_SURESI + ' saniye']], 'yok'));
    const sec = ad => form.querySelector('[name=' + ad + ']:checked').value, sonraki = en !== null && siradaki(en);
    kap.append(el('p', '10 soru, dört seçenek, her doğru 1 puan. Cevapların açıklaması yarışma bitince gelir.'), merdiven);
    if (en !== null) kap.append(el('p', 'En iyi derecen: ' + unvan(en).ad + ' (' + en + '/10).' + (sonraki ? ' ' + sonraki.ad + ' için ' + sonraki.kalan + ' doğru daha gerekiyor.' : ' Zirvedesin.'), 'arena-en'));
    kap.append(form, dugme('Yarışmaya başla', () => yaris(sec('arena-seviye'), sec('arena-sure') === 'var'), 'primary arena-basla'), el('p', RESMI_DEGIL, 'muted'));
    alan.replaceChildren(kap);
  }

  function yaris(seviye, sureli) {
    const sorular = arenaSorulari(Object.keys(pozisyon), { seviye, gorulen: gorulenler().arena }), cevaplar = []; let i = 0;
    const ust = el('div', '', 'arena-ust'), cubuk = el('div', '', 'arena-cubuk'), dolu = el('span'), adimlar = el('ol', '', 'arena-adimlar'), kart = el('div', '', 'arena-kart');
    // Göstergeler ekran okuyucuya “Soru 3 / 10” satırıyla duyurulur.
    cubuk.append(dolu); cubuk.setAttribute('aria-hidden', 'true'); adimlar.setAttribute('aria-hidden', 'true'); adimlar.append(...sorular.map((_, n) => el('li', String(n + 1)))); ust.append(cubuk, adimlar); alan.replaceChildren(ust, kart);
    const duyur = m => { durum.textContent = 'Soru ' + Math.min(i + 1, ADET) + ' / ' + ADET + (m ? ' · ' + m : ''); };
    const goster = () => {
      const s = sorular[i], h = el('h3', s.soru, 'soru'), sec = el('div', '', 'arena-sec'), bas = el('div', '', 'arena-soru'), rozet = el('p', TURLER[s.tur] + ' · ' + ZORLUK[s.zorluk], 'arena-tur'), sure = el('div', '', 'sure'); let bitti = false; h.tabIndex = -1;
      dolu.style.transform = 'scaleX(' + (i + .35) / ADET + ')'; adimlar.children[i].classList.add('simdi'); duyur();
      const cevapla = (secim, b) => {
        if (bitti) return; bitti = true; const bildi = secim === s.dogru; cevaplar[i] = secim; gorulenYaz('arena', s.soru, bildi); if (s.kod) cevapYaz(s.dogru.slice(0, 2), bildi);
        for (const d of sec.children) d.disabled = true; b?.classList.add(bildi ? 'dogru' : 'yanlis'); sure.classList.add('dur');
        kart.classList.add(bildi ? 'bildi' : 'bilemedi'); adimlar.children[i].className = bildi ? 'bildi' : 'bilemedi'; dolu.style.transform = 'scaleX(' + (i + 1) / ADET + ')'; duyur(bildi ? 'Doğru' : secim === null ? 'Süre doldu' : 'Yanlış');
        bekle(() => { i++; if (i < ADET) { kart.classList.add('gidiyor'); bekle(goster, azalt ? 0 : 200); } else sonuc(sorular, cevaplar, seviye); }, bildi ? 750 : 950);
      };
      sec.append(...s.secenekler.map((x, n) => { const b = dugme('', () => cevapla(x, b)); b.dataset.deger = x; b.append(el('b', 'ABCD'[n]), el('strong', yaz(s, x))); if (s.kod) b.append(el('span', kisalt(buyukOnce(pozisyon[x]), 88))); return b; }));
      bas.append(...[gorsel(s.gorsel), h].filter(Boolean)); if (s.gorsel) bas.classList.add('gorselli');
      kart.className = 'arena-kart'; void kart.offsetWidth; kart.classList.add('geliyor'); kart.replaceChildren(...[rozet, sureli && sure, bas, sec].filter(Boolean));
      if (sureli) { sure.style.setProperty('--sure', SORU_SURESI + 's'); bekle(() => cevapla(null), SORU_SURESI * 1000); }
      h.focus({ preventScroll: true }); if (!i || ust.getBoundingClientRect().top < 0) ust.scrollIntoView({ block: 'start' });
    };
    goster();
  }

  /** Yarışma sonu: perde kararır, puan sayılır, unvan belirlenir, rozet gelir. Her an atlanabilir. */
  function sonuc(sorular, cevaplar, seviye) {
    const puan = puanla(sorular, cevaplar), u = unvan(puan), yeni = rekorYaz('arena', puan), ust = siradaki(puan); durum.textContent = '';
    const perde = document.createElement('dialog'), sahne = el('div', '', 'final-sahne'), tamam = el('p', 'MUAYENE TAMAMLANDI', 'final-tamam'), sayac = el('div', '', 'final-puan'), sayi = el('strong', '0'), halka = el('div', '', 'final-halka'), ibre = el('p', '', 'final-ibre'), kart = el('div', '', 'final-kart'), h = el('h2', u.ad), atla = dugme('Atla', () => bitir(), 'final-atla');
    perde.className = 'final u-' + u.kod; perde.setAttribute('aria-labelledby', 'final-ad'); h.id = 'final-ad'; h.tabIndex = -1; sahne.setAttribute('aria-hidden', 'true');
    halka.append(...sorular.map((_, n) => { const p = el('i'); p.style.setProperty('--n', n); return p; })); sayac.append(halka, sayi, el('small', '/ 10 doğru')); ibre.setAttribute('aria-hidden', 'true');
    const alt = u.kod === 'ridopasha' ? el('p', 'TARİFENİN EFENDİSİ', 'final-alt') : null, mesaj = el('p', u.kod === 'ridopasha' ? '10/10 KUSURSUZ SINIFLANDIRMA!' : u.mesaj, 'final-mesaj');
    const bilgi = el('p', [puan + '/10 doğru', yeni && puan ? 'Yeni rekor' : 'En iyi derecen: ' + unvan(rekorum() ?? puan).ad, ust && ust.ad + ' için ' + ust.kalan + ' doğru kaldı'].filter(Boolean).join(' · '), 'final-bilgi');
    const tus = el('div', '', 'final-tus'), paylas = dugme('Sonucu paylaş', () => paylasKart(), ''), not = el('p', '', 'final-not'); not.setAttribute('role', 'status');
    tus.append(dugme('Yeniden oyna', () => kapat(bugunkuOyun), 'primary'), dugme(puan < ADET ? 'Yanlışları incele' : 'Cevapları incele', () => kapat(() => incele(sorular, cevaplar, puan)), ''), paylas);
    kart.append(...[h, alt, mesaj, bilgi, tus, not, el('small', RESMI_DEGIL)].filter(Boolean)); perde.append(sahne, tamam, sayac, ibre, kart, atla); document.body.append(perde);

    let rozet = null, bitti = false, dosya = null; const zamanlar = []; const sonra = (ms, is) => zamanlar.push(setTimeout(is, ms));
    const temizle = () => { zamanlar.forEach(clearTimeout); rozet?.kapat(); rozet = null; perde.remove(); }; birak(temizle);
    const kapat = is => { birak(null); temizle(); is(); };
    perde.addEventListener('cancel', e => { e.preventDefault(); if (bitti) kapat(() => incele(sorular, cevaplar, puan)); else bitir(); });
    perde.dataset.asama = 'karar'; perde.showModal();
    // Rozet dosyası sayım sürerken yüklenir; üç boyutlu çizim yoksa unvanın simgesi gösterilir.
    const yuk = new Promise(r => requestAnimationFrame(() => setTimeout(r))).then(() => import('./3d/rozet.js')).then(m => { if (perde.isConnected) { rozet = m.rozetKur(sahne, u.kod, { azalt }); sahne.dataset.hazir = ''; } }).catch(() => { sahne.replaceChildren(el('span', u.simge, 'final-simge')); });
    const say = n => { sayi.textContent = n; [...halka.children].forEach((p, k) => p.classList.toggle('dolu', k < n)); };
    const bitir = () => {
      if (bitti) return; bitti = true; zamanlar.splice(0).forEach(clearTimeout); say(puan); perde.dataset.asama = 'son'; atla.remove(); h.focus({ preventScroll: true });
      yuk.then(() => { if (!perde.isConnected) return; rozet?.bitir(); setTimeout(() => { if (perde.isConnected) kartCiz(rozet?.resim(760), puan, u, seviye).then(b => { dosya = b; paylas.dataset.hazir = ''; }); }, azalt ? 0 : 500); });
    };
    if (azalt) bitir(); // sonuç çizimi beklemez
    else {
      sonra(1300, () => { perde.dataset.asama = 'puan'; for (let n = 1; n <= puan; n++) sonra(1450 + n * 150 - 1300 + n * n * 4, () => say(n)); }); // sayım sona doğru ağırlaşır
      const puanSonu = 2300 + puan * 190; let z = puanSonu;
      sonra(z, () => { perde.dataset.asama = 'unvan'; });
      // Unvanlar döner, yavaşlayarak durur
      const tur = [...UNVANLAR, ...UNVANLAR].slice(0, 5 + UNVANLAR.indexOf(u) + 1); tur.forEach((x, n) => { z += 85 + n * n * 3.2; sonra(z, () => { ibre.textContent = x.simge + ' ' + x.ad; ibre.classList.remove('vur'); void ibre.offsetWidth; ibre.classList.add('vur'); }); });
      sonra(z + 550, () => yuk.then(() => {
        if (bitti || !perde.isConnected) return; perde.dataset.asama = 'rozet'; rozet?.oynat();
        const s = (rozet?.sure ?? 1.4) * 1000; sonra(s * (u.kod === 'ridopasha' ? .36 : .5), () => { perde.dataset.asama = 'ad'; }); sonra(s + 250, bitir);
      }));
    }
    async function paylasKart() {
      not.textContent = ''; dosya ??= await kartCiz(rozet?.resim(760), puan, u, seviye); const f = new File([dosya], 'gtip-arena-' + puan + '.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: 'GTİP Arena', text: 'GTİP Arena: ' + puan + '/10, ' + u.ad }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = el('a'), url = URL.createObjectURL(dosya); a.href = url; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 9000); not.textContent = 'Sonuç kartı resim olarak indirildi.';
    }

  }

  /** Verilen cevap, doğru cevap, kısa açıklama, dayanak ve devamı. */
  function incele(sorular, cevaplar, puan) {
    birak(null); const kap = el('div', '', 'arena-incele'), h = el('h3', unvan(puan).simge + ' ' + unvan(puan).ad + ' · ' + puan + ' / 10 doğru'); h.tabIndex = -1; durum.textContent = '';
    const kart = (s, n) => {
      const bildi = cevaplar[n] === s.dogru, k = el('article', '', bildi ? 'bildi' : 'bilemedi'), tam = x => x == null ? 'Süre doldu, cevap yok' : yaz(s, x) + (s.kod ? ' · ' + kisalt(buyukOnce(pozisyon[x]), 90) : ''), dl = el('dl');
      const satir = (ad, v, sinif) => { const d = el('div', '', sinif); d.append(el('dt', ad), el('dd', v)); return d; };
      const soruBas = el('div', '', 'arena-soru'); soruBas.append(...[gorsel(s.gorsel), el('h4', (n + 1) + '. ' + s.soru)].filter(Boolean)); k.append(el('p', TURLER[s.tur] + ' · ' + ZORLUK[s.zorluk], 'arena-tur'), soruBas);
      if (!bildi) dl.append(satir('Senin cevabın', tam(cevaplar[n]), 'y')); dl.append(satir('Doğru cevap', tam(s.dogru), 'd')); k.append(dl, el('p', s.neden));
      if (s.alinti) k.append(el('blockquote', '“…' + s.alinti + '…”')); k.append(el('p', 'Dayanak: ' + s.dayanak, 'muted'));
      const bag = el('p', '', 'arena-bag'), a = (yazi, href) => { const b = el('a', yazi); b.href = href; b.target = '_blank'; b.rel = 'noopener'; bag.append(b); };
      if (s.belge) bag.append(belgeBagi(s.belge, s.madde, 'Mevzuatta oku'));
      if (s.gtip) { a('Araştırma’da aç', s.gtip.length === 12 ? '../kart/?gtip=' + s.gtip : '../kart/?q=' + s.gtip); a('Görsel anlatım', '../tanitim/?gtip=' + s.gtip); }
      if (/^GYK/.test(s.dayanak)) a('Genel Yorum Kuralları', '../tarife/#kurallar'); if (bag.children.length) k.append(bag); return k;
    };
    const no = [...sorular.keys()], yanlis = no.filter(n => cevaplar[n] !== sorular[n].dogru), dogru = no.filter(n => !yanlis.includes(n)); kap.append(h);
    if (yanlis.length) kap.append(el('p', 'Önce yanıldıkların. Bunlar sonraki yarışmalarda yeniden gelebilir.', 'muted'), ...yanlis.map(n => kart(sorular[n], n)));
    if (dogru.length) { const d = el('details'); d.open = !yanlis.length; d.append(el('summary', 'Bildiklerin (' + dogru.length + ')'), ...dogru.map(n => kart(sorular[n], n))); kap.append(d); }
    const tus = el('div', '', 'buttons'); tus.append(dugme('Yeniden oyna', bugunkuOyun, 'primary'), dugme('Bütün oyunlar', menu)); kap.append(tus); alan.replaceChildren(kap); h.focus({ preventScroll: true }); alan.closest('section').scrollIntoView({ block: 'start' });
  }
  giris();
}

const KART_RENK = { nisa: ['#2d5a4c', '#ffd96b'], stajyer: ['#1c5550', '#9fe0d2'], uzman: ['#123a6b', '#8cc6ff'], bas: ['#5a3d0e', '#ffd36b'], ridopasha: ['#7a4a05', '#ffdc72'] };
/** 1080 × 1350 sonuç kartı. rozet: üç boyutlu rozetin resmi, yoksa simge yazılır. */
async function kartCiz(rozet, puan, u, seviye) {
  const G = 1080, Y = 1350, t = document.createElement('canvas'), c = t.getContext('2d'), [ic, vurgu] = KART_RENK[u.kod], yazi = (m, y, boy, renk, kalin = 800, en = G - 130) => { do { c.font = kalin + ' ' + boy + 'px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'; boy -= 2; } while (c.measureText(m).width > en && boy > 20); c.fillStyle = renk; c.fillText(m, G / 2, y); };
  t.width = G; t.height = Y; c.textAlign = 'center'; const d = c.createRadialGradient(G / 2, 500, 60, G / 2, 560, 900); d.addColorStop(0, ic); d.addColorStop(1, '#081417'); c.fillStyle = d; c.fillRect(0, 0, G, Y);
  c.strokeStyle = vurgu; c.lineWidth = 5; c.globalAlpha = .75; c.beginPath(); c.roundRect(34, 34, G - 68, Y - 68, 44); c.stroke(); c.globalAlpha = 1;
  yazi('GTİP ARENA', 128, 58, '#fff'); yazi('sawmua' + (seviye === 'karisik' ? '' : ' · ' + ZORLUK[seviye].toLocaleLowerCase('tr') + ' sorular'), 176, 32, '#b9cfcb', 600);
  if (rozet) { // Huzmeler karenin kenarında kesilmesin diye kenarlar yumuşatılır
    const m = rozet.getContext('2d'); m.globalCompositeOperation = 'destination-in'; for (const [x, y] of [[760, 0], [0, 760]]) { const k = m.createLinearGradient(0, 0, x, y); k.addColorStop(0, '#0000'); k.addColorStop(.12, '#000'); k.addColorStop(.88, '#000'); k.addColorStop(1, '#0000'); m.fillStyle = k; m.fillRect(0, 0, 760, 760); }
    c.drawImage(rozet, (G - 720) / 2, 190, 720, 720);
  } else { c.font = '360px serif'; c.fillText(u.simge, G / 2, 690); }
  yazi(u.ad, 1010, 116, vurgu, 900); if (u.kod === 'ridopasha') { yazi('TARİFENİN EFENDİSİ', 1078, 50, '#fff'); yazi('10/10 KUSURSUZ SINIFLANDIRMA!', 1144, 40, '#fff0c4', 700); } else { yazi(puan + '/10 doğru', 1080, 54, '#fff'); yazi(u.mesaj, 1146, 38, '#e2ecea', 600); }
  yazi('ridopasha21.github.io/Sawmua/oyunlar', 1232, 30, '#b9cfcb', 600); yazi('Oyun içi unvandır, resmî rütbe değildir.', 1274, 24, '#8ea9a4', 500); return new Promise(ok => t.toBlob(ok, 'image/png'));
}
