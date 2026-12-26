// Bölüm geçişindeki dünya: yıldızlı uzay boşluğunda, hep aynı uzaklıkta döner; altın Türkiye baştan görünür, döndükçe ortaya gelir.
// Türkiye'den çıkan altın ticaret yolları bütün dünyayı sarar, bazılarında altın tanecikten küçük uçaklar sırayla gider ve gelir.
// Göz yormasın diye karalar soluk ve eşit aralıklı, kıpırtı az, parlak beyaz yok. Ay görünmez: gece yarısına bakıyoruz, ay bizim tarafımızda.
// Düz tuvale çizilir (sahnenin motorunu beklemez); değişmeyen gök ve küre zemini bir kez çizilir. Noktalar her karede doğrudan resmin sayılarına yazılır: on binlerce küçük kare çizmekten çok daha hafiftir.
import { KARA, TURKIYE } from './gecis-dunya-noktalari.js';

const RAD = Math.PI / 180, R = 2, EV = [35, 39], KAFES = 92000, YURT = .155, TANE = 430, UCAK_TANE = 420;
/** Uçağın boyunun yarısı (telefonda, ekran noktası). */
export const UCAK_BOY = 4.6;
/** Ticaret yollarının uzak uçları (boylam, enlem). Türkiye'den bakınca yönleri birbirinden ayrıdır, yan yana iki yol çift çizgi gibi görünmez; uzun yollar kenardan aşıp dünyanın arkasına dolanır. */
export const LIMAN = { anchorage: [-150, 61], honolulu: [-157.8, 21.3], yakutsk: [129.7, 62], novosibirsk: [82.9, 55], seul: [127, 37.5], sanghay: [121.5, 31.2], hongkong: [114.2, 22.3], delhi: [77.2, 28.6], sidney: [151.2, -33.9], perth: [115.9, -32], seyseller: [55.5, -4.6], antananarivo: [47, -19], kap: [18.4, -33.9], luanda: [13.2, -8.8], lagos: [3.4, 6.4], saopaulo: [-46.3, -24], dakar: [-17.4, 14.7], lima: [-77, -12], bogota: [-74, 4.6], havana: [-82.4, 23.1], newyork: [-74, 40.7], reykjavik: [-20, 64.5], losangeles: [-118, 34], vancouver: [-123, 49.3] };
/** Sahnenin kendi saati bu iki an arasında akar: hızlı başlar, gittikçe yavaşlayıp durur. Yollar ve uçaklar bu saate göredir. */
const SAAT = [1, 8.4];
/** Uçaklar: yön (1 Türkiye'den gider, -1 Türkiye'ye gelir) ve sahnenin saatiyle kalkış anı (SAAT'in başından küçükse sahne açıldığında yoldadır). Hepsi aynı hızla uçar, sırayla kalkar ve inerler. */
export const UCUS = { lagos: [-1, -.5], newyork: [-1, 0], seul: [-1, 1.4], delhi: [1, 1.8], reykjavik: [-1, 2.8], antananarivo: [1, 4.2] };
/** Uçakların yer üstündeki hızı (derece / sahne saati). */
export const HIZ = 8.5;
/** Yolun Türkiye'den uzunluğu (derece). */
export const uzunluk = p => Math.acos(ic(kure(...EV), kure(...p))) / RAD;

const ara = (a, b, k) => a + (b - a) * k, sik = k => Math.min(1, Math.max(0, k)), yumusak = (a, b, x) => { const k = sik((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], birim = a => { const u = Math.hypot(...a) || 1; return a.map(v => v / u); };
const kure = (boylam, enlem) => { const a = boylam * RAD, b = enlem * RAD; return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; };
const rastgele = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const sabitHiz = (x, a = .16) => x < a ? x * x / (2 * a * (1 - a)) : x > 1 - a ? 1 - (1 - x) ** 2 / (2 * a * (1 - a)) : (x - a / 2) / (1 - a);   // kalkışta ve inişte yumuşak, arada aynı hız
const renk = (r, g, b, k = 1) => `rgb(${[r, g, b].map(v => Math.round(255 * sik(v * k))).join()})`;
// Uçağın üstten görünüşü (burnu +x): gövde, geriye kırık kanatlar, kuyruk
const kalin = (x, y, x0, y0, x1, y1, a, b) => { const k = sik(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2)); return Math.hypot(x - ara(x0, x1, k), y - ara(y0, y1, k)) < ara(a, b, k); };
const ucakta = (x, y, z = Math.abs(y)) => kalin(x, y, -.88, 0, .84, 0, .075, .10) || kalin(x, z, .20, .05, -.30, .92, .17, .055) || kalin(x, z, -.74, .03, -.94, .36, .09, .04);

const RENK = [[.21, .43, .44], [.44, .42, .32], [.95, .67, .27]].map(l => l.map(v => v * 255 * 1.25));   // kara, kent ışığı, Türkiye
let N = 0, yer, sans, tur, zemin, ucakResmi, yollar, isler;
/** Noktaları ve küre zeminini bir kez kurar. Kısa adımlara bölünmüştür: sayfa boştayken her çağrı bir adım yapar, iş bitince true döner. */
export const adim = () => !!(isler ??= kur()).next().done;
/** Kalan adımları hemen bitirir. */
export function hazirla() { while (!adim()); }
function* kur() {
  const r = rastgele(3), bit = (d, n) => d.charCodeAt(n >> 3) >> (n & 7) & 1, k = atob(KARA), t = atob(TURKIYE), l = [], ekle = (p, c, a, b) => l.push([p, c, a, b]);
  const turk = (bo, en) => { const x = Math.floor((bo - 25.5) * 20), y = Math.floor((42.5 - en) * 20); return x >= 0 && y >= 0 && x < 390 && y < 140 && bit(t, y * 390 + x); };
  // Eşit aralıklı kafes (ayçiçeği dizilişi), hafifçe dağıtılmış: rastgele serpilen noktalar gibi öbekleşmez
  const kafes = function* (n, dagit, f) { for (let i = 0; i < n; i++) { if (i % 12000 === 11999) yield; const z = 1 - 2 * (i + .5) / n, bo = (i * 137.50776405 % 360) - 180, en = Math.asin(z) / RAD, a = (r() - .5) * dagit; f(bo + a / Math.max(.15, Math.cos(en * RAD)), en + (r() - .5) * dagit); } };
  yield* kafes(KAFES, .55, (bo, en) => { if (en > -60 && bit(k, ((90 - en) * 2 | 0) * 720 + ((bo + 540) % 360 * 2 | 0)) && !turk(bo, en)) ekle(kure(bo, en).map(v => v * R), r() < .05 ? 1 : 0, r(), r()); });
  for (let en = 35.5, s = 0; en < 42.5; en += YURT, s++) for (let bo = 25.5 + s % 2 * YURT * .64; bo < 45; bo += YURT * 1.28) { const x = bo + (r() - .5) * YURT * 1.1, y = en + (r() - .5) * YURT * .85; if (turk(x, y)) ekle(kure(x, y).map(v => v * R * 1.002), 2, r(), r()); }
  yield;
  // Yollar küreye yakın büyük çemberlerdir, bu yüzden kıvrılmış görünmez. Tanecik altı sayıdır: yoldaki yeri (0..1), dünyadaki yeri (3), parlaklığı, boyu; kareden kareye değişmez
  const ev = kure(...EV);
  yollar = Object.entries(LIMAN).map(([ad, p]) => {
    const b = kure(...p), w = Math.acos(ic(ev, b)), yan = birim(carp(ev, b)), nokta = u => { const h = R * (1.003 + .005 * Math.sin(u * Math.PI)) / Math.sin(w), m = Math.sin((1 - u) * w) * h, n = Math.sin(u * w) * h; return ev.map((v, i) => v * m + b[i] * n); };
    let tane = []; for (let i = 0, n = TANE * w | 0; i < n; i++) { const u = (i + r()) / n, q = nokta(u), en = Math.asin(q[1] / Math.hypot(...q)) / RAD, bo = Math.atan2(q[0], q[2]) / RAD, kay = (r() + r() + r() - 1.5) * .0045; if (!turk(bo, en)) tane.push(u, ...q.map((v, e) => v + yan[e] * kay), .35 + .65 * r(), .55 + .6 * r() ** 2); } tane = new Float32Array(tane);
    return { nokta, tane, w, iz: Array.from({ length: 41 }, (_, i) => nokta(i / 40)), ucus: UCUS[ad] && [...UCUS[ad], uzunluk(p) / HIZ] };
  });
  yield; N = l.length; yer = new Float32Array(N * 3); sans = new Float32Array(N * 2); tur = new Uint8Array(N);
  l.forEach(([p, c, a, b], i) => { yer.set(p, i * 3); tur[i] = c; sans[i * 2] = a; sans[i * 2 + 1] = b; });
  ucakResmi = document.createElement('canvas'); ucakResmi.width = ucakResmi.height = 128; const u = ucakResmi.getContext('2d'); 
  for (let i = 0; i < UCAK_TANE;) { const x = r() * 2 - 1, y = r() * 2 - 1; if (!ucakta(x, y)) continue; const a = r(), b = 1.5 + 1.7 * r(); u.fillStyle = `rgba(255,${176 + a * 52 | 0},${72 + a * 78 | 0},${.7 + .3 * a})`; u.beginPath(); u.arc(64 + x * 60, 64 + y * 60, b, 0, 7); u.fill(); i++; }
  // Küre ve çevresindeki parıltı: ışık kameraya bağlı olduğundan dönünce değişmez
  const E = 480, g = new ImageData(E, E), D = g.data, G = 9, sinir = R / Math.sqrt(G * G - R * R), [lx, ly, lz] = birim([-.12, .3, 1]);
  for (let y = 0, o = 0; y < E; y++) { if (y % 60 === 0) yield; for (let x = 0; x < E; x++, o += 4) {
    const a = (x + .5) / E * 3.4 - 1.7, b = 1.7 - (y + .5) / E * 3.4, m = Math.sqrt(a * a + b * b); if (m > 1.7) continue;
    const u = a * sinir, v = b * sinir, k = 1 / Math.sqrt(u * u + v * v + 1), dis = G * G * k * k - G * G + R * R, dolu = sik((1 - m) * E / 3.4 + .5); let r0 = 0, g0 = 0, b0 = 0, al = 0;
    if (dolu < 1) { const h = Math.sqrt(Math.max(0, G * G - G * G * k * k)) - R, p = Math.exp(-h * 11) * .55, q = Math.exp(-h * 3) * .35 * sik((1.68 - m) * 3); r0 = .05 * p + .03 * q; g0 = .22 * p + .12 * q; b0 = .23 * p + .14 * q; al = Math.max(g0, b0); }
    if (dolu > 0) {
      const s = G * k - Math.sqrt(Math.max(0, dis)), nx = u * k * s / R, ny = v * k * s / R, nz = (G - k * s) / R, is = Math.max(0, nx * lx + ny * ly + nz * lz), yuz = Math.max(0, nz * k - nx * u * k - ny * v * k), ke = (1 - yuz) ** 3.2 * (.35 + is), z = .35 + 1.1 * is;
      r0 += (.008 * z + .04 * ke - r0) * dolu; g0 += (.030 * z + .14 * ke - g0) * dolu; b0 += (.038 * z + .15 * ke - b0) * dolu; al += (1 - al) * dolu;
    }
    if (al < .004) continue; const f = 255 / al; D[o] = r0 * f; D[o + 1] = g0 * f; D[o + 2] = b0 * f; D[o + 3] = 255 * al;
  } }
  zemin = document.createElement('canvas'); zemin.width = zemin.height = E; zemin.getContext('2d').putImageData(g, 0, 0);
}
// Uzay: koyu zemin; yıldızlar ayrı katmandadır, dünya dönerken ağır ağır kayar
function gokCiz(c, en, boy) {
  const d = c.createRadialGradient(en / 2, boy / 2, 0, en / 2, boy / 2, boy * .8);
  for (let i = 0; i <= 12; i++) { const p = Math.exp(-i / 12 * 1.44); d.addColorStop(i / 12, renk(.008 + .016 * p, .022 + .058 * p, .032 + .066 * p)); }
  c.fillStyle = d; c.fillRect(0, 0, en, boy);
}
function yildizCiz(c, en, boy, kat) {
  const r = rastgele(21), n = Math.round(en * boy / kat / kat / 420);
  for (let i = 0; i < n; i++) { const x = r() * en, y = r() * boy, a = r(); c.fillStyle = `rgba(${a < .12 ? '255,232,196' : '206,236,240'},${.16 + .70 * r() ** 3})`; c.beginPath(); c.arc(x, y, (.42 + .8 * r() ** 4) * kat, 0, 7); c.fill(); }
}
/** Tuvali hazırlar; dönen işlev geçişin başından o kadar saniye sonrasını çizer. son: her şeyin birlikte yavaşlayıp durduğu an (sn); sayfa bu durgunlukta değişir. */
export function dunya(tuval, en, boy, kat = 1, son = 1.2) {
  hazirla(); tuval.width = en * kat; tuval.height = boy * kat;
  const c = tuval.getContext('2d'), gok = document.createElement('canvas'), dik = yumusak(1.25, .6, en / boy), tan = ara(.36, .5, dik), Y = tuval.height / 2, X = tuval.width / 2, F = Y / tan;
  gok.width = tuval.width; gok.height = tuval.height; gokCiz(gok.getContext('2d'), gok.width, gok.height);
  const yildiz = document.createElement('canvas'), pay = Math.ceil(24 * kat); yildiz.width = tuval.width + pay; yildiz.height = tuval.height; yildizCiz(yildiz.getContext('2d'), yildiz.width, yildiz.height, kat);
  const uzak = ara(6.6, 9.3, dik), ufuk = R * R / uzak, kenar = R / Math.sqrt(uzak * uzak - R * R) * F;   // uzaklık değişmez
  const z2 = Math.round(kenar * 1.7), kure0 = document.createElement('canvas'), k0 = kure0.getContext('2d'); kure0.width = kure0.height = z2 * 2; k0.imageSmoothingQuality = 'high'; k0.drawImage(zemin, 0, 0, z2 * 2, z2 * 2);
  // Noktaların resmi: dünyayı çevreleyen kare. Kare biçimli nokta, kapladığı ekran noktalarına kapladığı kadar yazılır; kayarken titremez.
  const B = 2 * Math.ceil(kenar * 1.02 + 3 * kat), nk = document.createElement('canvas'); nk.width = nk.height = B; const nc = nk.getContext('2d'), resim = nc.createImageData(B, B), D = resim.data, D32 = new Uint32Array(D.buffer), bx = Math.round(X) - B / 2, by = Math.round(Y) - B / 2;
  const yaz = (x, y, b, r, g, m) => {
    x -= bx + b / 2; y -= by + b / 2; const x1 = x + b, y1 = y + b, i0 = Math.floor(x), j0 = Math.floor(y); if (i0 < 0 || j0 < 0 || x1 >= B || y1 >= B) return;
    for (let j = j0; j < y1; j++) { const h = Math.min(y1, j + 1) - Math.max(y, j); for (let i = i0, o = (j * B + i0) * 4; i < x1; i++, o += 4) { const k = h * (Math.min(x1, i + 1) - Math.max(x, i)); D[o] += r * k; D[o + 1] += g * k; D[o + 2] += m * k; D[o + 3] = 255; } }
  };
  let yavasAn = Infinity, yavas = 0;   // zayıf cihazda karaların yarısı sönerek çekilir; birden eksilmez, sıçrama görünmez
  return gecen => {
    // Uzaklık değişmez. Dönüş açısı süreyle orantılıdır: süre kısalınca dünya savrulmaz, daha az döner; her şey birlikte yavaşlayıp durur (x: 0..1; s: sahnenin saati)
    const t0 = performance.now(), x = 1 - (1 - sik(gecen / son)) ** 1.5, s = ara(...SAAT, x), boylam = 27 - 22.8 * son * (1 - x), enlem = 33 - 4.8 * son * (1 - x);
    const geri = kure(boylam, enlem), sag = birim(carp([0, 1, 0], geri)), yuk = carp(geri, sag), lamba = birim(geri.map((v, i) => v - sag[i] * .12 + yuk[i] * .3)), [gx, gy, gz] = geri, [sx, sy, sz] = sag, [ux, uy, uz] = yuk, [lx, ly, lz] = lamba;
    // Ekrandaki yer; öbür yüzde kalan nokta null
    const izdus = (p, ek = 0) => { const d = ic(p, geri), z = uzak - d, a = ic(p, sag), b = ic(p, yuk); if (!ek && d < ufuk && Math.hypot(a, b) / z < R / Math.sqrt(uzak * uzak - R * R)) return null; return [X + a / z * F, Y - b / z * F, z]; };
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.drawImage(gok, 0, 0); c.drawImage(yildiz, -Math.min(pay, s * 1.6 * kat), 0);
    c.drawImage(kure0, Math.round(X) - z2, Math.round(Y) - z2); c.globalAlpha = 1;
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = renk(.3, .9, .85, .02); c.lineWidth = kat * .8; c.beginPath();
    for (let i = -5; i < 18; i++) { let kalem = false; for (let j = 0; j <= 48; j++) { const p = (i < 6 ? kure(j * 7.5, i * 15) : kure((i - 6) * 30 + (j > 24 ? 15 : 0), (j > 24 ? 36 - j : j - 12) * 7.5)).map(v => v * R), q = ic(p, geri) > ufuk && izdus(p); if (q) kalem ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); kalem = !!q; } }
    c.stroke(); D32.fill(0);
    const seyrek = yumusak(0, 1, s - yavasAn), yurt = .95;
    for (let i = 0; i < N; i++) {
      const T = tur[i], tek = T < 2 && i & 1; if (tek && seyrek === 1) continue;
      const a = sans[i * 2], b = sans[i * 2 + 1], x = yer[i * 3], y = yer[i * 3 + 1], z = yer[i * 3 + 2], d = x * gx + y * gy + z * gz; if (d < ufuk) continue;
      const yuz = (d * uzak / R - R) / Math.sqrt(uzak * uzak - 2 * uzak * d + R * R), w = uzak - d, u = x * sx + y * sy + z * sz, v = x * ux + y * uy + z * uz;
      let g = [1.2, 1.15, yurt * (.45 + .55 * yuz)][T] * (.55 + .45 * (Math.max(0, (x * lx + y * ly + z * lz) / R) + .12)) * (.96 + .04 * Math.sin(s * (.6 + a * .8) + b * 50)) * Math.min(1, yuz * 7.2 + .05), boyu = (T === 2 ? .0074 : .0100) * .7 * F / w * (T < 2 && !tek ? 1 + .4 * seyrek : 1); if (tek) g *= 1 - seyrek;
      if (boyu < .9) { g *= boyu * boyu / .81; boyu = .9; }
      const l = RENK[T]; g = Math.min(1, g); yaz(X + u / w * F, Y - v / w * F, boyu, l[0] * g, l[1] * g, l[2] * g);
    }
    // Boş yollar Türkiye'den dışarı uzar. Uçaklı yolda çizgi yalnız uçağın ardındadır: uçuşun başladığı yerden uçağa kadar, uçak gittikçe uzar; önünde çizgi yoktur.
    const e0 = Math.max(1, Math.min(en, boy) / 390 * .85) * kat, uclar = [], cizgi = Array.from({ length: 12 }, () => []), kenarda = d => d < ufuk * 1.01 ? 0 : (.5 + .5 * yumusak(ufuk, ufuk + .3 * R, d));
    for (const [n, { nokta, tane, w, iz, ucus }] of yollar.entries()) {
      let alt = tane[0], ust = 1.12 * yumusak(0, 1.5 + w * 1.2, s - .3 - n * 7 % 24 * .1), q = -9, isik = 0;
      if (ucus) {
        const [yon, ta, sure] = ucus, giden = yon > 0, x = sik((s - ta) / sure); if (!x) continue;
        q = giden ? sabitHiz(x) : 1 - sabitHiz(x); const y = nokta(q), O = izdus(y), G = izdus(nokta(q + yon * .015));
        isik = yumusak(0, .12, x) * yumusak(1, .9, x); if (giden) ust = q; else alt = Math.max(alt, q), ust = 1;
        const gor = isik * yumusak(tane[0] * .8, tane[0] + .06, q) * kenarda(ic(y, geri)); if (O && G && gor > .01) uclar.push([O, G, gor]);
      }
      if (ust <= alt) continue;
      // Boş yolun ilerleyen ucu yumuşaktır; uçaklı yolun uzak ucu yumuşak, uçağa değen ucu keskindir
      const ucu = u => ucus ? (q === ust ? yumusak(alt, alt + .1, u) : yumusak(ust, ust - .1, u)) * .75 + .25 : yumusak(ust, ust - .12, u);
      // Taneciklerin altında onları bir arada tutan ince, soluk çizgi; dünyanın kenarına kıvrılmadan söner
      const ara0 = [alt, ...Array.from({ length: 41 }, (_, i) => i / 40).filter(u => u > alt && u < ust), Math.min(1, ust)];
      let once = null; for (const u of ara0) { const y = Number.isInteger(u * 40) ? iz[u * 40] : nokta(u), g = .26 * ucu(u) * kenarda(ic(y, geri)), O = g > .01 && izdus(y, 1); if (O && once) cizgi[Math.min(11, g / .27 * 12 | 0)].push(once, O); once = O || null; }
      for (let i = 0; i < tane.length; i += 6) {
        const u = tane[i]; if (u < alt) continue; if (u > ust) break; const x = tane[i + 1], y = tane[i + 2], z0 = tane[i + 3], d = x * gx + y * gy + z0 * gz; if (d < ufuk * 1.01) continue;
        const z = uzak - d, par = tane[i + 4] * (.46 + .8 * isik * Math.exp(-Math.abs(u - q) * 9)) * ucu(u) * yumusak(1, .94, u) * kenarda(d); if (par < .03) continue;
        const m = Math.min(1, par); yaz(X + (x * sx + y * sy + z0 * sz) / z * F, Y - (x * ux + y * uy + z0 * uz) / z * F, Math.max(1, .8 * e0 * tane[i + 5]), 255 * m, (186 + 30 * m) * m, (84 + 45 * m) * m);
      }
    }
    c.lineWidth = .8 * e0; for (const [i, l] of cizgi.entries()) { if (!l.length) continue; c.strokeStyle = `rgba(255,190,88,${(i + .5) / 12 * .27})`; c.beginPath(); let son; for (let j = 0; j < l.length; j += 2) { if (l[j] !== son) c.moveTo(l[j][0], l[j][1]); son = l[j + 1]; c.lineTo(son[0], son[1]); } c.stroke(); }
    nc.putImageData(resim, 0, 0); c.drawImage(nk, bx, by);
    c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'high';
    for (const [O, G, gor] of uclar) { const dx = G[0] - O[0], dy = G[1] - O[1], b = UCAK_BOY * e0 * 64 / 60 / (Math.hypot(dx, dy) || 1); c.globalAlpha = gor; c.setTransform(dx * b, dy * b, -dy * b, dx * b, O[0], O[1]); c.drawImage(ucakResmi, -1, -1, 2, 2); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    if (performance.now() - t0 > 14 && ++yavas === 4) yavasAn = s;
  };
}
