// Bavul Röntgeni arayüzü: operatör ekranı, görüntü kontrolleri, üç seviye, tanıma soruları ve sonuç raporu.
// Görüntü motoru modules/xray-motor.js, bavul kurucu modules/xray-bavul.js, kurallar modules/xray-oyun.js içindedir.
import { ESYA } from '../data/xray/esyalar.js';
import { AYAR, boya, keskin, RENKLER, renkTablosu } from '../modules/xray-motor.js';
import { bavulKur, dokunulan, esya, hat, SEVIYE } from '../modules/xray-bavul.js';
import { cevapla, esyaPuani, kartBilgisi, rapor, secenekler, sureSiniri } from '../modules/xray-oyun.js';
import { gorulenler, gorulenYaz, rekorlar, rekorYaz } from '../modules/oyunlar.js';

const NOT = 'Görüntüler bilgisayarda üretilen eğitim görüntüsüdür, gerçek cihaz taraması değildir. Unvanlar oyuna özgüdür; cihaz operatörlüğü belgesi ya da resmî yeterlilik sağlamaz.';
const VURGU = [['hepsi', 'Hepsi'], ['organik', 'Organik'], ['orta', 'Cam, alüminyum'], ['metal', 'Metal']];
const dk = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

export function xrayKur({ alan, durum, pozisyon, el, dugme, gorsel, hareketsiz, muafiyet, menu, birak }) {
  const azalt = hareketsiz(); let kapali = false; const kapananlar = new Set(); birak(() => { kapali = true; kapananlar.forEach(f => f()); kapananlar.clear(); });
  const temizle = () => { kapananlar.forEach(f => f()); kapananlar.clear(); };
  const secenekGrubu = (ad, legend, liste, ilk) => { const f = el('fieldset', '', 'arena-secim'); f.append(el('legend', legend), ...liste.map(([deger, yazi]) => { const l = el('label'), i = el('input'); i.type = 'radio'; i.name = ad; i.value = deger; i.checked = deger === ilk; l.append(i, el('span', yazi)); return l; })); return f; };

  function giris() {
    temizle(); durum.textContent = ''; const en = rekorlar().xray, kap = el('div', '', 'x-giris'), kartlar = el('div', '', 'x-seviyeler');
    const ANLAT = { kolay: ['3–5 eşya, birbirinden ayrı', 'Aranan eşyanın adı yazar', '3 ipucu'], orta: ['6–10 eşya, kısmen üst üste', 'Adların yarısı gizli, dört seçenek', '2 ipucu'], zor: ['10–15 eşya, iç içe', 'Ad, liste ve işaret yok', 'Eşyanın adını sen yazarsın'] };
    const sure = secenekGrubu('xray-sure', 'Süre', [['yok', 'Süresiz'], ['var', 'Süreli']], 'yok');
    for (const [k, s] of Object.entries(SEVIYE)) { const b = dugme('', () => oyna(k, sure.querySelector(':checked').value === 'var'), 'x-seviye x-' + k); b.dataset.seviye = k; const ul = el('ul'); ul.append(...ANLAT[k].map(m => el('li', m)), el('li', s.bavul + ' bavul · süreli oyunda ' + dk(sureSiniri(k)))); b.append(el('strong', s.ad), el('span', s.alt), ul); kartlar.append(b); }
    kap.append(el('p', 'Bavul cihazdan geçer, sen ekrandaki görüntüden içindekileri tanırsın. Her bavul yeniden kurulur; aynı düzen bir daha gelmez.'), sure, kartlar);
    if (Number.isFinite(en)) kap.append(el('p', 'En iyi puanın: ' + en.toLocaleString('tr-TR'), 'arena-en'));
    const m = el('p', 'Miktar ve muafiyet sınırı çalışmak istersen: ', 'muted'); m.append(dugme('Muafiyet Turu', muafiyet, 'x-bag')); kap.append(m, el('p', NOT, 'muted x-not')); alan.replaceChildren(kap);
  }

  /** Görüntü ekranı: boyama, yakınlaştırma, kaydırma, dokunma. Oyunda ve sonuç incelemesinde aynı ekran kullanılır. */
  function ekranKur({ dokun = null, ustCizim = null }) {
    const kok = el('div', '', 'x-ekran'), tuval = el('canvas'), c = tuval.getContext('2d'), resim = document.createElement('canvas'), rc = resim.getContext('2d'), perde = el('div', '', 'x-perde'); let b = null, aci = 'ust', ayar = { ...AYAR, keskin: false }, z = 1, mx = 0, my = 0, W = 1, Y = 1, oran = 1, nisan = null, kare = 0, tablo = null, imza = null, tamponlar = {}, acilma = 1, acilis = 0, soluk = 0;
    tuval.tabIndex = 0; tuval.setAttribute('role', 'application'); tuval.setAttribute('aria-label', 'Röntgen ekranı. Ok tuşlarıyla nişanı gezdir, Enter ile seç, artı ve eksi ile yakınlaştır.'); kok.append(tuval, perde);
    const v = () => b?.acilar[aci], taban = () => { const g = v(); return g ? Math.min(W / g.w, Y / g.h) : 1; }, olcek = () => taban() * z;
    const sinirla = () => { const g = v(); if (!g) return; const s = olcek(), yarW = W / s / 2, yarH = Y / s / 2; mx = g.w <= yarW * 2 ? g.w / 2 : Math.max(yarW, Math.min(g.w - yarW, mx)); my = g.h <= yarH * 2 ? g.h / 2 : Math.max(yarH, Math.min(g.h - yarH, my)); tuval.style.touchAction = z > 1.01 ? 'none' : 'pan-y'; };
    const goruntuye = (px, py) => { const s = olcek(); return [(px - W / 2) / s + mx, (py - Y / 2) / s + my]; }, ekrana = (x, y) => { const s = olcek(); return [(x - mx) * s + W / 2, (y - my) * s + Y / 2]; };
    const boyat = () => { const g = v(); if (!g) return; const yeni = [ayar.parlak, ayar.kontrast, ayar.negatif, ayar.renk, ayar.vurgu].join(); if (yeni !== imza || !tablo) { tablo = renkTablosu(ayar); imza = yeni; } if (resim.width !== g.w || resim.height !== g.h) { resim.width = g.w; resim.height = g.h; } const t = tamponlar[aci] ??= {}, kaynak = ayar.keskin ? { koyu: t.k ??= keskin(g.koyu, g.w, g.h), mal: g.mal } : g; t.r ??= new ImageData(g.w, g.h); boya(kaynak, tablo, new Uint32Array(t.r.data.buffer)); rc.putImageData(t.r, 0, 0); };
    const ciz = () => {
      kare = 0; c.setTransform(oran, 0, 0, oran, 0, 0); c.fillStyle = ayar.negatif ? '#000' : '#fff'; c.fillRect(0, 0, W, Y); const g = v(); if (!g) return; const s = olcek(), [x0, y0] = ekrana(0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      if (acilma < 1) { const e = 1 - (1 - acilma) ** 2, kay = (1 - e) * W; c.save(); c.beginPath(); c.rect(kay, 0, W - kay, Y); c.clip(); c.drawImage(resim, x0 + kay, y0, g.w * s, g.h * s); c.restore(); c.fillStyle = '#1fb6a4'; c.fillRect(kay - 1, 0, 2, Y); const p = c.createLinearGradient(kay, 0, kay + 46, 0); p.addColorStop(0, '#1fb6a455'); p.addColorStop(1, '#1fb6a400'); c.fillStyle = p; c.fillRect(kay, 0, 46, Y); return; }
      c.drawImage(resim, x0, y0, g.w * s, g.h * s); ustCizim?.(c, { aci, ekrana, s, soluk });
      if (nisan && nisan.aci === aci) { const [x, y] = ekrana(nisan.x, nisan.y); for (const [w, r] of [[4, '#ffffffd0'], [1.6, '#0b2a30']]) { c.lineWidth = w; c.strokeStyle = r; c.beginPath(); c.arc(x, y, 13, 0, 7); for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(x + a * 8, y + d * 8); c.lineTo(x + a * 20, y + d * 20); } c.stroke(); } }
    };
    const iste = () => { if (!kare && !kapali) kare = requestAnimationFrame(ciz); };
    const yakinlas = (yeni, px = W / 2, py = Y / 2) => { const [ix, iy] = goruntuye(px, py); z = Math.max(1, Math.min(7, yeni)); const s = olcek(); mx = ix - (px - W / 2) / s; my = iy - (py - Y / 2) / s; sinirla(); iste(); };
    const olc = () => { const k = kok.getBoundingClientRect(); W = Math.max(1, k.width); Y = Math.max(1, k.height); oran = Math.min(2.5, devicePixelRatio || 1); tuval.width = Math.round(W * oran); tuval.height = Math.round(Y * oran); sinirla(); cancelAnimationFrame(kare); kare = 0; ciz(); };
    const izle = new ResizeObserver(olc); izle.observe(kok); kapananlar.add(() => { izle.disconnect(); cancelAnimationFrame(kare); cancelAnimationFrame(acilis); });
    // Tek parmak: yakınken kaydırır, kısa dokunuş seçer. İki parmak: yakınlaştırır.
    const parmak = new Map(); let bas = null, kistir = null; const yer = e => { const k = tuval.getBoundingClientRect(); return [e.clientX - k.left, e.clientY - k.top]; };
    const sec = (px, py, pay) => { if (!b || acilma < 1 || !dokun) return; const [x, y] = goruntuye(px, py), g = v(); if (x < 0 || y < 0 || x > g.w || y > g.h) return; dokun(aci, x, y, Math.min(22, pay / olcek())); };
    tuval.addEventListener('pointerdown', e => { if (e.button) return; try { tuval.setPointerCapture(e.pointerId); } catch { /* yapay olay */ } const p = yer(e); parmak.set(e.pointerId, p); if (parmak.size === 1) bas = { p, mx, my, oynadi: false }; if (parmak.size === 2) { const [a, d] = [...parmak.values()]; kistir = { u: Math.hypot(a[0] - d[0], a[1] - d[1]) || 1, z }; if (bas) bas.oynadi = true; } });
    tuval.addEventListener('pointermove', e => { if (!parmak.has(e.pointerId)) return; const p = yer(e); parmak.set(e.pointerId, p); if (parmak.size === 2 && kistir) { const [a, d] = [...parmak.values()]; yakinlas(kistir.z * Math.hypot(a[0] - d[0], a[1] - d[1]) / kistir.u, (a[0] + d[0]) / 2, (a[1] + d[1]) / 2); return; } if (!bas) return; const dx = p[0] - bas.p[0], dy = p[1] - bas.p[1]; if (!bas.oynadi && Math.hypot(dx, dy) < 8) return; bas.oynadi = true; if (z > 1.01) { const s = olcek(); mx = bas.mx - dx / s; my = bas.my - dy / s; sinirla(); iste(); } });
    const birakti = e => { if (!parmak.delete(e.pointerId)) return; if (parmak.size === 1) { bas = { p: [...parmak.values()][0], mx, my, oynadi: true }; kistir = null; return; } if (e.type === 'pointerup' && bas && !bas.oynadi) sec(...yer(e), e.pointerType === 'mouse' ? 7 : 13); bas = null; kistir = null; };
    tuval.addEventListener('pointerup', birakti); tuval.addEventListener('pointercancel', birakti);
    tuval.addEventListener('wheel', e => { if (!e.ctrlKey && z <= 1.01 && e.deltaY > 0) return; e.preventDefault(); yakinlas(z * Math.exp(-e.deltaY * .0018), ...yer(e)); }, { passive: false });
    tuval.addEventListener('keydown', e => { const ok = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (ok && b) { e.preventDefault(); const g = v(); if (!nisan || nisan.aci !== aci) nisan = { aci, x: mx, y: my }; const a = (e.shiftKey ? 50 : 14) / z; nisan.x = Math.max(0, Math.min(g.w, nisan.x + ok[0] * a)); nisan.y = Math.max(0, Math.min(g.h, nisan.y + ok[1] * a)); if (z > 1.01) { mx = nisan.x; my = nisan.y; sinirla(); } iste(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (nisan) sec(...ekrana(nisan.x, nisan.y), 7); } else if (e.key === '+' || e.key === '=') yakinlas(z * 1.4); else if (e.key === '-') yakinlas(z / 1.4); });
    return {
      kok, perde, tuval, get ayar() { return ayar; }, get aci() { return aci; }, get yakin() { return z; }, ekrana, iste, yakinlas,
      goster(yeni, { yavas = false, bitti = () => {} } = {}) { b = yeni; aci = 'ust'; z = 1; nisan = null; tamponlar = {}; boyat(); sinirla(); perde.hidden = true; cancelAnimationFrame(acilis); if (!yavas || azalt) { acilma = 1; olc(); bitti(); return; } const t0 = performance.now(); const adim = () => { acilma = Math.min(1, (performance.now() - t0) / 1250); ciz(); if (acilma < 1) acilis = requestAnimationFrame(adim); else bitti(); }; adim(); },
      ayarla(d) { ayar = { ...ayar, ...d }; boyat(); iste(); }, sifirla() { ayar = { ...AYAR, keskin: false }; z = 1; boyat(); sinirla(); iste(); },
      aciSec(a) { if (!b || a === aci) return; aci = a; z = 1; const g = v(); mx = g.w / 2; my = g.h / 2; boyat(); sinirla(); iste(); }, nisanla(n) { nisan = n; iste(); },
      odakla(m) { const g = v(); mx = m.x + m.w / 2; my = m.y + m.h / 2; z = Math.max(1, Math.min(4, .5 * Math.min(W / m.w, Y / m.h) / taban())); sinirla(); iste(); return g; },
      bekle() { b = null; perde.hidden = false; iste(); },
    };
  }

  /** Kontrol paneli: hepsi görüntüyü gerçekten yeniden işler. */
  function kontroller(ekran, konsol) {
    const kap = el('div', '', 'x-kontrol'), basili = (d, a) => { d.setAttribute('aria-pressed', String(a)); return d; }; kap.setAttribute('role', 'group'); kap.setAttribute('aria-label', 'Görüntü kontrolleri');
    const simge = (yazi, ad, is) => { const d = dugme(yazi, is, 'x-tus'); d.setAttribute('aria-label', ad); d.title = ad; return d; };
    const kaydir = (ad, k) => { const l = el('label', '', 'x-kaydir'), i = el('input'); i.type = 'range'; i.min = -100; i.max = 100; i.step = 5; i.value = 0; i.dataset.ayar = k; let bekliyor = 0; i.oninput = () => { cancelAnimationFrame(bekliyor); bekliyor = requestAnimationFrame(() => ekran.ayarla({ [k]: Number(i.value) })); }; l.append(el('span', ad), i); return [l, i]; };
    const [kl, ki] = kaydir('Kontrast', 'kontrast'), [pl, pi] = kaydir('Parlaklık', 'parlak');
    const neg = basili(dugme('Negatif', () => { basili(neg, !ekran.ayar.negatif); ekran.ayarla({ negatif: !ekran.ayar.negatif }); }, 'x-tus'), false), kes = basili(dugme('Keskinleştir', () => { basili(kes, !ekran.ayar.keskin); ekran.ayarla({ keskin: !ekran.ayar.keskin }); }, 'x-tus'), false);
    const secim = (ad, liste, k) => { const l = el('label', '', 'x-secim'), s = el('select'); s.dataset.ayar = k; s.append(...liste.map(([d, y]) => { const o = el('option', y); o.value = d; return o; })); s.onchange = () => ekran.ayarla({ [k]: s.value }); l.append(el('span', ad), s); return [l, s]; };
    const [vl, vs] = secim('Malzeme', VURGU, 'vurgu'), [rl, rs] = secim('Renk', Object.entries(RENKLER).map(([k, r]) => [k, r.ad]), 'renk');
    const acilar = el('div', '', 'x-acilar'), ab = [['ust', 'Üstten'], ['yan', 'Önden']].map(([k, ad]) => { const d = basili(dugme(ad, () => { ekran.aciSec(k); ab.forEach(q => basili(q, q === d)); }, 'x-tus'), k === 'ust'); d.dataset.aci = k; return d; }); acilar.append(...ab);
    const sifirla = dugme('Orijinal görüntü', () => { ekran.sifirla(); ki.value = pi.value = 0; vs.value = 'hepsi'; rs.value = 'a'; basili(neg, false); basili(kes, false); }, 'x-tus');
    const tam = dugme('Tam ekran', async () => { const acik = konsol.classList.toggle('x-tam'); tam.textContent = acik ? 'Küçült' : 'Tam ekran'; document.body.classList.toggle('x-kilit', acik); try { if (acik) await konsol.requestFullscreen?.(); else if (document.fullscreenElement) await document.exitFullscreen(); } catch { /* Desteklemeyen telefonda konsol yine ekranı kaplar. */ } }, 'x-tus');
    const cikti = () => { if (!document.fullscreenElement && konsol.classList.contains('x-tam')) { konsol.classList.remove('x-tam'); document.body.classList.remove('x-kilit'); tam.textContent = 'Tam ekran'; } }; document.addEventListener('fullscreenchange', cikti); const esc = e => { if (e.key === 'Escape' && !document.fullscreenElement) cikti(); }; document.addEventListener('keydown', esc); kapananlar.add(() => { document.removeEventListener('fullscreenchange', cikti); document.removeEventListener('keydown', esc); document.body.classList.remove('x-kilit'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); });
    const hizli = el('div', '', 'x-hizli'), ince = el('div', '', 'x-ince'); hizli.append(simge('−', 'Uzaklaştır', () => ekran.yakinlas(ekran.yakin / 1.5)), simge('+', 'Yakınlaştır', () => ekran.yakinlas(ekran.yakin * 1.5)), acilar, tam); ince.append(kl, pl, vl, rl, neg, kes, sifirla); kap.append(hizli, ince); return { kap, sifirAci() { ab.forEach(q => basili(q, q.dataset.aci === 'ust')); } };
  }
  const hatCiz = (c, { ekrana }, m, renk, kalin = 2, dolgu = '') => { m.hat ??= hat(m); if (dolgu) { const [x, y] = ekrana(m.x, m.y), [x2, y2] = ekrana(m.x + m.w, m.y + m.h); c.fillStyle = dolgu; c.fillRect(x, y, x2 - x, y2 - y); } c.beginPath(); for (const [a, b, d, e] of m.hat) { c.moveTo(...ekrana(a, b)); c.lineTo(...ekrana(d, e)); } c.lineCap = 'round'; c.lineWidth = kalin + 2; c.strokeStyle = '#ffffffb0'; c.stroke(); c.lineWidth = kalin; c.strokeStyle = renk; c.stroke(); };

  /** Eğitim kartı: tanıdıktan sonra ve sonuçta açılır. */
  function egitimKarti(id, { baslik = null, kisa = false } = {}) {
    const k = kartBilgisi(id, pozisyon), kap = el('div', '', 'x-kart'), bas = el('div', '', 'x-kart-bas'), dl = el('dl'), h = el('h3', k.ad); h.tabIndex = -1; const ref = gorsel(k.gorsel);
    if (ref) { const f = el('figure'); f.append(ref, el('figcaption', 'Temsilî çizim')); bas.append(f); } const y = el('div'); y.append(...[baslik && el('p', baslik, 'x-sonuc-yazi'), h, el('p', k.kategori, 'muted')].filter(Boolean)); bas.append(y);
    const satir = (ad, m, hedef = dl) => { for (const x of [m].flat()) if (x) { const d = el('div'); d.append(el('dt', ad), el('dd', x)); hedef.append(d); ad = ''; } }; satir('Görüntüde nasıl tanınır', k.ozellik); const ayrinti = kisa ? el('dl') : dl;
    satir('Ne işe yarar', k.kullanim, ayrinti); satir('Benzerinden farkı', k.fark, ayrinti); satir('Görüntüden anlaşılmayan', k.belirsiz, ayrinti); satir('Muayenede dikkat', k.gumruk, ayrinti); satir('Tarife', k.tarife, ayrinti); kap.append(bas, dl);
    if (kisa) { const d = el('details'); d.append(el('summary', 'Ayrıntılı bilgi'), ayrinti); kap.append(d); } if (k.poz) { const a = el('a', 'Araştırma’da aç'); a.href = '../kart/?q=' + k.poz; a.target = '_blank'; a.rel = 'noopener'; kap.append(a); } return kap;
  }

  function oyna(seviye, sureli) {
    temizle(); const S = SEVIYE[seviye], zor = seviye === 'zor', bitenler = [], son = [...(gorulenler().xray ?? [])], sinir = sureli ? sureSiniri(seviye) : 0; let b = null, kayit = [], no = 0, gecen = 0, baslangic = 0, isler = false, puan = 0, ipucu = S.ipucu, hedef = null, gosterilen = null, sonSecim = 0, vurus = null, bittiMi = false;
    const konsol = el('div', '', 'x-konsol'), ust = el('div', '', 'x-ust'), uAd = el('strong', S.ad), uBavul = el('span'), uSure = el('span', '', 'x-saat'), uPuan = el('span'), lamba = el('i', '', 'x-lamba'), gorev = el('div', '', 'x-gorev'), soru = el('div', '', 'x-soru'); soru.setAttribute('aria-live', 'polite'); lamba.setAttribute('aria-hidden', 'true'); ust.append(lamba, uAd, uBavul, uSure, uPuan);
    const ekran = ekranKur({ dokun, ustCizim(c, g) { for (const e of b.esyalar) if (kayit[e.no].bildi) hatCiz(c, g, e[g.aci], '#1d8a4a', 1.6); if (gosterilen?.kontur) hatCiz(c, g, gosterilen.e[g.aci], '#0f4f86', 2); if (vurus) { const m = vurus.e[g.aci], [x, y] = g.ekrana(m.x + m.w / 2, m.y + m.h / 2), r = Math.max(26, Math.max(m.w, m.h) * g.s * .62); c.lineWidth = 3; c.strokeStyle = '#c4871f'; c.setLineDash([9, 7]); c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.setLineDash([]); } } });
    const kontrol = kontroller(ekran, konsol), govde = el('div', '', 'x-govde'), yan = el('div', '', 'x-yan'), bitirTus = dugme('Bavulu bitir', () => { if (bitirTus.dataset.emin || kayit.every(k => k.bildi)) bavulBitti(); else { bitirTus.dataset.emin = '1'; bitirTus.textContent = 'Eminim, bitir'; } }, 'x-tus x-bitir'); yan.append(soru, gorev, bitirTus); const sol = el('div', '', 'x-sol'); sol.append(ekran.kok, kontrol.kap); govde.append(sol, yan); konsol.append(ust, govde); alan.replaceChildren(konsol, el('p', NOT, 'muted x-not'));
    const simdi = () => gecen + (isler ? (performance.now() - baslangic) / 1000 : 0), dur = () => { gecen = simdi(); isler = false; }, basla = () => { if (!isler) { baslangic = performance.now(); isler = true; } };
    const ustYaz = () => { uBavul.textContent = 'Bavul ' + Math.min(no + 1, S.bavul) + ' / ' + S.bavul; uPuan.textContent = puan.toLocaleString('tr-TR') + ' puan'; const s = simdi(); uSure.textContent = sinir ? dk(Math.max(0, Math.ceil(sinir - s))) : dk(s); uSure.classList.toggle('az', Boolean(sinir) && sinir - s < 20); };
    const saat = setInterval(() => { ustYaz(); if (sinir && isler && simdi() >= sinir) { dur(); gecen = sinir; bavulBitti(true); } }, 250); kapananlar.add(() => clearInterval(saat));
    const duyur = m => { durum.textContent = m; };
    const gorunmez = () => { if (document.hidden) { if (isler) { dur(); gorunmez.durdu = true; } } else if (gorunmez.durdu) { gorunmez.durdu = false; basla(); } }; document.addEventListener('visibilitychange', gorunmez); kapananlar.add(() => document.removeEventListener('visibilitychange', gorunmez));

    async function yeniBavul() {
      soru.replaceChildren(el('p', 'Bavul bantta ilerliyor.', 'x-yonerge')); gorev.replaceChildren(); bitirTus.hidden = true; kontrol.kap.inert = true; ekran.bekle(); lamba.classList.add('acik'); kontrol.sifirAci(); ustYaz(); duyur('Bavul taranıyor');
      const cubuk = el('div', '', 'x-ilerleme'), dolu = el('i'); cubuk.append(dolu); ekran.perde.replaceChildren(el('p', 'TARANIYOR'), cubuk, el('div', '', 'x-bant')); let once = performance.now();
      const yeni = await bavulKur(seviye, { son, bekle: p => { dolu.style.transform = 'scaleX(' + p + ')'; return performance.now() - once > 24 ? new Promise(r => setTimeout(() => { once = performance.now(); r(); })) : null; } }); if (kapali || !konsol.isConnected) return;
      b = yeni; kayit = b.esyalar.map(e => ({ no: e.no, id: e.id, bildi: false, yanlis: 0, ipucu: 0, secenekli: false, bakildi: false, sure: 0 })); son.push(...b.esyalar.map(e => e.id)); gosterilen = vurus = hedef = null; delete bitirTus.dataset.emin; bitirTus.textContent = 'Bavulu bitir';
      ekran.goster(b, { yavas: true, bitti() { if (kapali || !konsol.isConnected) return; lamba.classList.remove('acik'); kontrol.kap.inert = false; bitirTus.hidden = false; basla(); sonSecim = simdi(); gorevCiz(); bosSoru(); duyur('Bavul ' + (no + 1) + ' / ' + S.bavul + ' ekranda'); } });
    }
    function bosSoru() { gosterilen = null; ekran.nisanla(null); soru.replaceChildren(el('p', { kolay: 'Aranan eşyaya görüntüde dokun.', orta: 'Bir eşyaya dokun, ne olduğunu seç.', zor: 'Tanımak istediğin yere dokun.' }[seviye], 'x-yonerge'), el('p', zor ? 'Bavulda kaç eşya olduğunu söylemiyoruz. İşin bitince “Bavulu bitir” de.' : 'Yakınlaştır, kontrastı değiştir ya da önden bak.', 'muted')); }
    /** Zor seviyede liste yoktur; ortada adların yarısı gizlidir. */
    function gorevCiz() {
      const kalan = kayit.filter(k => !k.bildi); gorev.replaceChildren(); if (zor) { gorev.append(el('p', 'Tanınan: ' + (kayit.length - kalan.length), 'x-sayac')); return; }
      if (seviye === 'kolay' && (!hedef || hedef.bildi)) hedef = kalan[0] ?? null; const ul = el('ul', '', 'x-liste');
      const acik = k => seviye === 'kolay' || k.bildi || k.no % 2 === 0; ul.append(...kayit.map(k => { const li = el('li', '', k.bildi ? 'bildi' : k === hedef ? 'hedef' : ''); if (seviye === 'kolay' && !k.bildi) { const d = dugme(esya[k.id].ad, () => { hedef = k; vurus = null; gorevCiz(); bosSoru(); }); d.setAttribute('aria-pressed', String(k === hedef)); li.append(d); } else li.textContent = (k.bildi ? '✓ ' : '') + (acik(k) ? esya[k.id].ad : '?'); return li; }));
      gorev.append(el('p', seviye === 'kolay' ? 'Aranan: ' + (hedef ? esya[hedef.id].ad : '–') : 'Bavulda ' + kayit.length + ' eşya var', 'x-sayac'), ul); if (seviye === 'kolay' && hedef) { const d = dugme('İpucu (' + ipucu + ')', () => { if (!ipucu || !hedef) return; ipucu--; hedef.ipucu++; vurus = { e: b.esyalar[hedef.no] }; ekran.iste(); gorevCiz(); setTimeout(() => { vurus = null; ekran.iste(); }, 3500); }, 'x-tus'); d.disabled = !ipucu; gorev.append(d); }
    }
    function dokun(aci, x, y, pay) {
      if (!isler || bittiMi) return; const altta = dokunulan(b, aci, x, y, pay), acik = altta.filter(q => !kayit[q.no].bildi); ekran.nisanla({ aci, x, y });
      if (!acik.length) { gosterilen = null; soru.replaceChildren(el('p', altta.length ? 'Bu eşyayı zaten tanıdın: ' + esya[altta[0].id].ad + '.' : 'Burada tanınacak bir eşya yok; kumaş, bavulun kendisi ya da boşluk.', 'x-yonerge')); return; }
      if (seviye === 'kolay') { for (const q of acik) kayit[q.no].bakildi = true; if (acik.some(q => q.no === hedef.no)) return tanindi(hedef, 'Buldun'); if (!acik.some(q => q.tam)) return; hedef.yanlis++; gosterilen = null; sars(); soru.replaceChildren(el('p', 'Bu ' + esya[hedef.id].ad.toLocaleLowerCase('tr') + ' değil, yeniden bak.', 'x-yonerge x-hata')); duyur('Yanlış'); return; }
      // Aynı yere yeniden dokununca alttaki eşyaya geçilir.
      const ayni = gosterilen && Math.hypot(gosterilen.x - x, gosterilen.y - y) < pay * 2 && gosterilen.aci === aci, sira = ayni ? (gosterilen.sira + 1) % acik.length : 0, q = acik[sira]; kayit[q.no].bakildi = true;
      gosterilen = { e: b.esyalar[q.no], k: kayit[q.no], x, y, aci, sira, kontur: !zor, adaylar: acik.filter(p => p.tam || p.no === q.no).map(p => p.no) }; ekran.iste(); sorCiz();
    }
    const sars = () => { if (azalt) return; konsol.classList.remove('x-sars'); void konsol.offsetWidth; konsol.classList.add('x-sars'); };
    function sorCiz() {
      const { k, adaylar } = gosterilen, h = el('h3', 'Bu eşya nedir?', 'soru'), not = el('p', '', 'x-hata'); not.setAttribute('role', 'status'); const ids = adaylar.map(n => kayit[n].id); h.tabIndex = -1;
      const secenekCiz = adet => { const kap = el('div', '', 'x-secenek'); kap.append(...secenekler(k.id, adet, Math.random, ids).map(i => { const d = dugme(esya[i].ad, () => { if (i === k.id) return tanindi(k, 'Doğru'); k.yanlis++; d.disabled = true; d.classList.add('yanlis'); not.textContent = 'Değil. Yapısına yeniden bak.'; sars(); }); return d; })); return kap; };
      if (seviye === 'orta') { const kap = secenekCiz(4), d = dugme('İpucu (' + ipucu + ')', () => { if (!ipucu) return; ipucu--; k.ipucu++; d.replaceWith(el('p', esya[k.id].ozellik, 'x-ipucu')); }, 'x-tus'); d.disabled = !ipucu; soru.replaceChildren(h, kap, not, d); h.focus({ preventScroll: true }); return; }
      const form = el('form', '', 'x-form'), girdi = el('input'), gonder = el('button', 'Cevapla', 'primary'); girdi.type = 'text'; girdi.autocomplete = 'off'; girdi.spellcheck = false; girdi.maxLength = 60; girdi.placeholder = 'Eşyanın adını yaz'; girdi.setAttribute('aria-label', 'Eşyanın adı'); girdi.enterKeyHint = 'done'; form.append(girdi, gonder);
      form.onsubmit = e => { e.preventDefault(); const c = cevapla(girdi.value, ids); if (c.durum === 'dogru') { girdi.blur(); return tanindi(kayit[adaylar.find(n => kayit[n].id === c.id)], 'Doğru'); } if (c.durum === 'bos') { girdi.focus(); return; } if (c.durum === 'genel') { not.textContent = 'Doğru yoldasın, daha açık yaz. Bu cevap sayılmadı.'; return; } k.yanlis++; not.textContent = 'Değil. Yeniden deneyebilirsin.'; girdi.select(); sars(); };
      const bes = dugme('Beş seçenek göster (daha az puan)', () => { k.secenekli = true; bes.replaceWith(secenekCiz(5)); }, 'x-tus'); soru.replaceChildren(h, form, not, bes); if (k.secenekli) bes.click(); (matchMedia('(pointer:fine)').matches ? girdi : h).focus({ preventScroll: true });
    }
    function tanindi(k, baslik) {
      k.bildi = true; k.sure = Math.max(.1, simdi() - sonSecim); sonSecim = simdi(); vurus = gosterilen = null; const p = esyaPuani(seviye, k); puan += p; gorulenYaz('xray', k.id, true); ekran.nisanla(null); ustYaz(); gorevCiz();
      const kart = egitimKarti(k.id, { baslik: baslik + ', +' + p, kisa: true }), hepsi = kayit.every(q => q.bildi), d = dugme(hepsi ? 'Bavulu tamamla' : 'Devam', () => { if (hepsi) bavulBitti(); else bosSoru(); }, 'primary'); kart.append(d); soru.replaceChildren(kart); duyur('Doğru: ' + esya[k.id].ad); if (!azalt) { konsol.classList.remove('x-parla'); void konsol.offsetWidth; konsol.classList.add('x-parla'); } kart.querySelector('h3').focus({ preventScroll: true });
    }
    function bavulBitti(sureDoldu = false) {
      if (bittiMi || !b) return; dur(); bittiMi = true; for (const k of kayit) if (!k.bildi) gorulenYaz('xray', k.id, false); bitenler.push({ b, kayit }); no++; const bitti = sureDoldu || no >= S.bavul;
      if (bitti) { const v = rapor(seviye, bitenler.flatMap(x => x.kayit), { sure: gecen, sinir }); temizle(); sonuc(seviye, sureli, bitenler, v, sureDoldu); return; }
      b = null; bittiMi = false; ekran.kok.classList.add('x-git'); setTimeout(() => { ekran.kok.classList.remove('x-git'); if (!kapali && konsol.isConnected) yeniBavul().catch(hata); }, azalt ? 0 : 420);
    }
    const hata = () => { if (!kapali) alan.replaceChildren(el('p', 'Görüntü hazırlanamadı.'), dugme('Yeniden dene', () => oyna(seviye, sureli), 'primary')); };
    konsol.scrollIntoView({ block: 'start' }); yeniBavul().catch(hata);
  }

  function sonuc(seviye, sureli, bitenler, v, sureDoldu) {
    const yeni = rekorYaz('xray', v.puan), kap = el('div', '', 'x-rapor'), h = el('h3', 'BAVUL MUAYENESİ TAMAMLANDI'), rozetKap = el('div', '', 'x-rozet'), rozetIc = el('div'); h.tabIndex = -1; durum.textContent = ''; rozetKap.append(rozetIc); rozetIc.dataset.orta = '.5'; rozetKap.setAttribute('aria-hidden', 'true');
    const kutular = el('div', '', 'x-olcu'), kutu = (ad, deger, yaz = n => Math.round(n).toLocaleString('tr-TR')) => { const d = el('div'), s = el('strong', yaz(azalt ? deger : 0)); d.append(s, el('span', ad)); kutular.append(d); if (!azalt) { const t0 = performance.now() + kutular.children.length * 130; const adim = () => { if (!d.isConnected) return; const t = Math.max(0, Math.min(1, (performance.now() - t0) / 800)); s.textContent = yaz(deger * (1 - (1 - t) ** 3)); if (t < 1) requestAnimationFrame(adim); }; requestAnimationFrame(adim); } };
    kap.append(rozetKap, h, el('p', v.unvan.ad, 'x-unvan'), el('p', (sureDoldu ? 'Süre doldu. ' : '') + v.toplam + ' nesneden ' + v.dogru + '’' + ek(v.dogru) + ' doğru tanındı. ' + (v.yanlis ? v.yanlis + ' nesne yanlış tanındı. ' : '') + (v.bos ? v.bos + ' nesneye cevap verilmedi.' : ''), 'x-ozet'), kutular);
    kutu('başarı', v.yuzde, n => '%' + Math.round(n)); kutu('puan', v.puan); kutu('ortalama tanıma', v.ortalama ?? 0, n => v.ortalama === null ? '–' : n.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' sn'); kutu('süre', v.sure, dk); kutu('yanlış tahmin', v.tahmin); kutu('ipucu', v.ipucu); kutu('incelenen nesne', v.bakilan);
    const enIyi = rekorlar().xray; kap.append(el('p', yeni && v.puan ? 'Yeni en iyi puan.' : 'En iyi puanın: ' + (enIyi ?? v.puan).toLocaleString('tr-TR'), 'muted')); const kat = el('div', '', 'x-kategoriler'); const adlar = Object.fromEntries(ESYA.map(e => [e.kat, kartBilgisi(e.id).kategori]));
    if (v.zorlanilan.length) { kat.append(el('h4', 'En çok zorlandığın kategoriler'), ...v.zorlanilan.map(q => { const d = el('div'), m = el('meter'); m.max = q.toplam; m.value = q.dogru; m.setAttribute('aria-hidden', 'true'); d.append(el('span', adlar[q.kat]), m, el('span', q.dogru + ' / ' + q.toplam + ' doğru' + (q.yanlis ? ', ' + q.yanlis + ' yanlış tahmin' : ''))); return d; })); kap.append(kat); }
    // Görüntü üzerinde inceleme: sınırlar ve adlar ancak burada açılır
    let sirada = 0, secili = null; const RENK = { d: '#1d8a4a', y: '#c0392b', b: '#8a6414' }, tur = k => k.bildi ? 'd' : k.yanlis ? 'y' : 'b', konsol = el('div', '', 'x-konsol'), kart = el('div', '', 'x-soru'), liste = el('div', '', 'x-inceleme'), sekme = el('div', '', 'x-acilar');
    const ekran = ekranKur({ dokun(aci, x, y, pay) { const q = dokunulan(bitenler[sirada].b, aci, x, y, pay)[0]; if (q) sec(sirada, q.no, false); }, ustCizim(c, g) {
      const { b, kayit } = bitenler[sirada]; for (const e of b.esyalar) if (!secili || secili.no === e.no) hatCiz(c, g, e[g.aci], RENK[tur(kayit[e.no])], secili ? 3 : 2); c.font = '600 13px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const dolu = [];
      for (const e of b.esyalar) { if (secili && secili.no !== e.no) continue; const m = e[g.aci], ad = (e.no + 1) + (secili ? '. ' + esya[e.id].ad : ''), w = c.measureText(ad).width + 14; let [x, y] = g.ekrana(m.x + m.w / 2, m.y + m.h / 2); while (dolu.some(d => Math.abs(d[0] - x) < (d[2] + w) / 2 && Math.abs(d[1] - y) < 23)) y += 12; dolu.push([x, y, w]); c.fillStyle = RENK[tur(kayit[e.no])]; c.beginPath(); c.roundRect(x - w / 2, y - 11, w, 22, 11); c.fill(); c.fillStyle = '#fff'; c.fillText(ad, x, y + .5); } } });
    const kontrol = kontroller(ekran, konsol), sol = el('div', '', 'x-sol'), govde = el('div', '', 'x-govde'), yan = el('div', '', 'x-yan'); sol.append(...[bitenler.length > 1 && sekme, ekran.kok, kontrol.kap].filter(Boolean)); yan.append(kart); govde.append(sol, yan); konsol.append(govde);
    const bos = () => kart.replaceChildren(el('p', 'Numaraya ya da listedeki ada dokun; eğitim kartı burada açılır.', 'x-yonerge')); const bavulAc = i => { sirada = i; secili = null; ekran.goster(bitenler[i].b); kontrol.sifirAci(); [...sekme.children].forEach((d, n) => d.setAttribute('aria-pressed', String(n === i))); bos(); };
    const sec = (i, n, kaydir = true) => { if (i !== sirada) bavulAc(i); const e = bitenler[i].b.esyalar[n], k = bitenler[i].kayit[n]; secili = e; ekran.odakla(e[ekran.aci]); const kk = egitimKarti(e.id, { baslik: { d: 'Doğru tanıdın', y: 'Yanlış tanıdın', b: 'Cevap vermedin' }[tur(k)] }); kk.classList.add('x-' + tur(k)); kk.append(dugme('Bütün bavulu göster', () => { secili = null; ekran.yakinlas(1); bos(); }, 'x-tus')); kart.replaceChildren(kk); if (kaydir) konsol.scrollIntoView({ block: 'start', behavior: azalt ? 'auto' : 'smooth' }); kk.querySelector('h3').focus({ preventScroll: true }); };
    sekme.append(...bitenler.map((x, i) => dugme((i + 1) + '. bavul · ' + x.b.senaryo.ad, () => bavulAc(i), 'x-tus')));
    for (const [t, ad] of [['y', 'Yanlış tanıdıkların'], ['b', 'Cevap vermediklerin'], ['d', 'Doğru tanıdıkların']]) { const uy = bitenler.flatMap((x, i) => x.kayit.filter(k => tur(k) === t).map(k => ({ i, k }))); if (!uy.length) continue; const g = el('div', '', 'x-grup x-' + t); g.append(el('h4', ad + ' (' + uy.length + ')'), ...uy.map(({ i, k }) => { const d = dugme((k.no + 1) + '. ' + esya[k.id].ad, () => sec(i, k.no)); d.dataset.no = k.no; return d; })); liste.append(g); }
    const tus = el('div', '', 'buttons'); tus.append(dugme('Yeni bavul', () => oyna(seviye, sureli), 'primary'), dugme('Seviye seç', giris), dugme('Bütün oyunlar', menu)); kap.append(tus, el('h4', 'Görüntü üzerinde incele'), konsol, liste, el('p', NOT, 'muted x-not')); alan.replaceChildren(kap); bavulAc(0); h.focus({ preventScroll: true }); alan.closest('section').scrollIntoView({ block: 'start' });
    import('./3d/rozet.js').then(m => { if (kapali || !kap.isConnected) return; const r = m.rozetKur(rozetIc, v.unvan.kod, { azalt }); kapananlar.add(() => r.kapat()); if (azalt) r.bitir(); else r.oynat(); }).catch(() => { rozetKap.classList.add('simge'); rozetKap.replaceChildren(el('span', v.unvan.simge)); });
  }
  giris();
}
/** “12’si, 10’u” gibi iyelik eki */
function ek(n) { const b = n % 10, o = n % 100; if (!n) return 'ı'; if (b) return { 1: 'i', 2: 'si', 3: 'ü', 4: 'ü', 5: 'i', 6: 'sı', 7: 'si', 8: 'i', 9: 'u' }[b]; return { 10: 'u', 20: 'si', 30: 'u', 40: 'ı', 50: 'si', 60: 'ı' }[o] ?? 'ı'; }
