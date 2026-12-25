// Bavul Röntgeni görüntü motoru (DOM’suz).
// Eşyalar üç boyutlu katı cisimlerden kurulur. Işın her noktada içinden geçtiği malzemenin kalınlığı kadar zayıflar
// (Beer-Lambert). İki enerji için ayrı toplam tutulur; rengi bu ikisinin oranı, koyuluğu toplam zayıflama belirler.
// Sentetik eğitim görüntüsüdür: ışınlar paralel varsayılır, saçılma hesaplanmaz. Katsayılar temsilîdir, ölçüm değildir.

/** Malzeme: [düşük enerjide, yüksek enerjide] santimetre başına zayıflama. Oran büyüdükçe malzeme “ağır” görünür. */
export const MALZEME = Object.freeze({
  hava: [0, 0], kumas: [.052, .043], sunger: [.022, .018], kopuk: [.03, .025], deri: [.19, .152], kaucuk: [.27, .2], plastik: [.215, .18], sertplastik: [.25, .2],
  kagit: [.17, .14], karton: [.13, .107], ahsap: [.13, .107], sivi: [.215, .176], alkol: [.18, .15], yag: [.18, .152], gida: [.24, .196], toz: [.12, .098], seker: [.3, .235], cikolata: [.27, .215], krem: [.23, .185],
  tuz: [.62, .37], cam: [.74, .44], kristal: [1.7, .75], seramik: [.82, .48], tas: [.85, .49], devre: [.95, .5], cip: [1, .54], hap: [.42, .29], macun: [.46, .29], aluminyum: [.8, .45], pil: [1.35, .66], silikon: [.4, .28],
  titan: [3.2, .98], celik: [8.4, 2.15], demir: [8, 2.1], cinko: [10.5, 2.5], bakir: [12.5, 2.9], pirinc: [12, 2.8], ferrit: [4.6, 1.3], gumus: [40, 10], altin: [80, 32], kursun: [52, 27], manyet: [9.5, 2.6],
});

const PI2 = Math.PI * 2, { cos, sin, abs, sign } = Math;
const EKSEN = { z: (x, y, z) => [x, y, z], x: (x, y, z) => [z, x, y], y: (x, y, z) => [y, z, x] };
const carp = (a, b) => { const c = new Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) c[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0); return c; };
/** Önce x, sonra y, sonra z ekseninde döndürür, sonra taşır. */
export function donusum({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 } = {}) {
  const a = cos(rx), b = sin(rx), c = cos(ry), d = sin(ry), e = cos(rz), f = sin(rz);
  return [e * c * s, (e * d * b - f * a) * s, (e * d * a + f * b) * s, x, f * c * s, (f * d * b + e * a) * s, (f * d * a - e * b) * s, y, -d * s, c * b * s, c * a * s, z];
}
const BIRIM = donusum();

/** Eşya kurucu. Ölçüler santimetre; k = -1 aynı malzemeden oyuk açar. */
export class Kurucu {
  constructor(r = Math.random) { this.r = r; this.kati = []; this.m = BIRIM; }
  /** a ile b arasında rastgele değer */
  a(a, b) { return a + (b - a) * this.r(); }
  sans(p) { return this.r() < p; }
  sec(...d) { return d[Math.floor(this.r() * d.length)]; }
  yer(d, is) { const eski = this.m; this.m = carp(eski, donusum(d)); is(this); this.m = eski; return this; }
  ekle(nokta, ucgen, mal, k = 1) {
    const m = this.m, n = nokta.length / 3, v = new Float64Array(n * 3), u = MALZEME[mal]; if (!u) throw new Error('malzeme: ' + mal);
    for (let i = 0; i < n; i++) { const x = nokta[i * 3], y = nokta[i * 3 + 1], z = nokta[i * 3 + 2]; for (let j = 0; j < 3; j++) v[i * 3 + j] = m[j * 4] * x + m[j * 4 + 1] * y + m[j * 4 + 2] * z + m[j * 4 + 3]; }
    this.kati.push({ v, u: Uint32Array.from(ucgen), l: u[0] * k, h: u[1] * k }); return this;
  }
  /** Halkalar arasını örer; ilk ve son halka kapatılır (kapali ise uçlar birbirine bağlanır). */
  org(halkalar, mal, k, kapali = false) {
    const n = halkalar[0].length, p = halkalar.flat(2), u = [], H = halkalar.length;
    for (let h = 0; h < (kapali ? H : H - 1); h++) for (let i = 0; i < n; i++) { const a = h * n + i, b = h * n + (i + 1) % n, c = ((h + 1) % H) * n + i, d = ((h + 1) % H) * n + (i + 1) % n; u.push(a, b, d, a, d, c); }
    if (!kapali) for (let i = 1; i < n - 1; i++) { u.push(0, i + 1, i); const t = (H - 1) * n; u.push(t, t + i, t + i + 1); }
    return this.ekle(p, u, mal, k);
  }
  /** Çokgeni kalınlaştırır. Noktalar saat yönünün tersine; içbükey olabilir. */
  levha(nokta, h, x, y, z, mal, { k = 1, eks = 'z' } = {}) { const e = EKSEN[eks]; return this.org([-h / 2, h / 2].map(t => nokta.map(([a, b]) => { const [p, q, s] = e(a, b, t); return [p + x, q + y, s + z]; })), mal, k); }
  kutu(w, d, h, x, y, z, mal, { r = 0, k = 1, eks = 'z' } = {}) { return this.levha(yuvarlak(w, d, r), h, x, y, z, mal, { k, eks }); }
  sil(r, h, x, y, z, mal, { eks = 'z', r2 = r, k = 1, n = r < .35 ? 10 : r < 1 ? 16 : r < 3 ? 26 : 40 } = {}) { return this.torna([[r, -h / 2], [r2, h / 2]], x, y, z, mal, { eks, k, n }); }
  boru(r, t, h, x, y, z, mal, o = {}) { this.sil(r, h, x, y, z, mal, o); return this.sil(r - t, h, x, y, z, mal, { ...o, r2: (o.r2 ?? r) - t, k: -(o.k ?? 1) }); }
  /** Profili eksen çevresinde döndürür: [[yarıçap, yükseklik], …] */
  torna(profil, x, y, z, mal, { eks = 'z', k = 1, n = 32 } = {}) { const e = EKSEN[eks]; return this.org(profil.map(([r, h]) => [...Array(n)].map((_, i) => { const [p, q, s] = e(cos(i / n * PI2) * r, sin(i / n * PI2) * r, h); return [p + x, q + y, s + z]; })), mal, k); }
  /** Yumuşak köşeli hacim; e küçüldükçe köşeleşir, 1 elipsoiddir. */
  yumru(rx, ry, rz, x, y, z, mal, { e = 1, e2 = e, k = 1, n = 28, m = 14 } = {}) {
    const g = (t, p) => sign(t) * abs(t) ** p, H = []; for (let j = 0; j <= m; j++) { const v = -Math.PI / 2 + j / m * Math.PI, c = g(cos(v), e2); H.push([...Array(n)].map((_, i) => [x + rx * c * g(cos(i / n * PI2), e), y + ry * c * g(sin(i / n * PI2), e), z + rz * g(sin(v), e2)])); } return this.org(H, mal, k);
  }
  /** Yol boyunca yuvarlak kesit: kablo, halka, kulp, yay. */
  tel(yol, r, mal, { kapali = false, n = 6, k = 1 } = {}) {
    const N = yol.length, H = []; let u = null;
    for (let i = 0; i < N; i++) {
      const a = yol[kapali ? (i - 1 + N) % N : Math.max(0, i - 1)], b = yol[kapali ? (i + 1) % N : Math.min(N - 1, i + 1)]; let t = [b[0] - a[0], b[1] - a[1], (b[2] ?? 0) - (a[2] ?? 0)]; const L = Math.hypot(...t) || 1; t = t.map(q => q / L);
      if (!u) u = abs(t[2]) < .9 ? [0, 0, 1] : [1, 0, 0]; const d = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = u.map((q, j) => q - d * t[j]); const U = Math.hypot(...u) || 1; u = u.map(q => q / U);
      const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], R = typeof r === 'function' ? r(i / (N - 1)) : r, [px, py, pz = 0] = yol[i];
      H.push([...Array(n)].map((_, j) => { const c = cos(j / n * PI2) * R, s = sin(j / n * PI2) * R; return [px + u[0] * c + w[0] * s, py + u[1] * c + w[1] * s, pz + u[2] * c + w[2] * s]; }));
    } return this.org(H, mal, k, kapali);
  }
  halka(R, r, x, y, z, mal, { eks = 'z', n = 40, m = 8, k = 1, ry = R } = {}) { const e = EKSEN[eks]; return this.tel([...Array(n)].map((_, i) => { const [p, q, s] = e(cos(i / n * PI2) * R, sin(i / n * PI2) * ry, 0); return [p + x, q + y, s + z]; }), r, mal, { kapali: true, n: m, k }); }
  /** Yay ya da sargı: eksen boyunca sarmal */
  yay(R, r, h, tur, x, y, z, mal, { eks = 'z', n = 14 } = {}) { const e = EKSEN[eks], N = Math.ceil(tur * n); return this.tel([...Array(N + 1)].map((_, i) => { const [p, q, s] = e(cos(i / n * PI2) * R, sin(i / n * PI2) * R, (i / N - .5) * h); return [p + x, q + y, s + z]; }), r, mal, { n: 5 }); }
}
/** Köşeleri yuvarlatılmış dikdörtgen */
export function yuvarlak(w, d, r = 0, n = 6) {
  r = Math.min(r, w / 2, d / 2); if (r <= 0) return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
  return [[1, -1, -1], [1, 1, 0], [-1, 1, 1], [-1, -1, 2]].flatMap(([a, b, c]) => [...Array(n + 1)].map((_, i) => { const t = (c + i / n) * Math.PI / 2; return [a * (w / 2 - r) + cos(t) * r, b * (d / 2 - r) + sin(t) * r]; }));
}

/** Cismi döndürüp verilen açıdan izdüşürür. acilar: 'ust' (yukarıdan) ya da 'yan' (önden). Sonuç: kendi kırpılmış iki enerji haritası.
 *  Kapalı yüzeylerde ön yüz derinliği eklenip arka yüz derinliği çıkarılınca o noktadaki malzeme kalınlığı kalır. */
export function izdusur(kati, donus, aci, olcek) {
  const m = donus, P = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of kati) {
    const n = s.v.length / 3, p = new Float64Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = s.v[i * 3], b = s.v[i * 3 + 1], c = s.v[i * 3 + 2], X = m[0] * a + m[1] * b + m[2] * c + m[3], Y = m[4] * a + m[5] * b + m[6] * c + m[7], Z = m[8] * a + m[9] * b + m[10] * c + m[11];
      const u = X * olcek, v = (aci === 'ust' ? Y : -Z) * olcek; p[i * 3] = u; p[i * 3 + 1] = v; p[i * 3 + 2] = aci === 'ust' ? Z : Y;
      if (s.l > 0) { if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
    } P.push(p);
  }
  const X0 = Math.floor(x0) - 1, Y0 = Math.floor(y0) - 1, w = Math.ceil(x1) - X0 + 2, h = Math.ceil(y1) - Y0 + 2, L = new Float32Array(w * h), H = new Float32Array(w * h);
  kati.forEach((s, j) => kalinlik(P[j], s.u, s.l, s.h, L, H, w, h, X0, Y0));
  for (let i = 0; i < L.length; i++) { if (L[i] < 1e-4) L[i] = 0; if (H[i] < 1e-4) H[i] = 0; }
  return { x: X0, y: Y0, w, h, L, H };
}
function kalinlik(p, u, kl, kh, L, H, w, h, X0, Y0) {
  let hacim = 0; const T = u.length;
  for (let t = 0; t < T; t += 3) { const a = u[t] * 3, b = u[t + 1] * 3, c = u[t + 2] * 3; hacim += ((p[b] - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (p[b + 1] - p[a + 1])) * (p[a + 2] + p[b + 2] + p[c + 2]); }
  const yon = hacim < 0 ? -1 : 1;
  for (let t = 0; t < T; t += 3) {
    let a = u[t] * 3, b = u[t + 1] * 3, c = u[t + 2] * 3; const ax = p[a], ay = p[a + 1], az = p[a + 2], alan = (p[b] - ax) * (p[c + 1] - ay) - (p[c] - ax) * (p[b + 1] - ay); if (abs(alan) < 1e-9) continue;
    const gx = ((p[b + 2] - az) * (p[c + 1] - ay) - (p[c + 2] - az) * (p[b + 1] - ay)) / alan, gy = ((p[c + 2] - az) * (p[b] - ax) - (p[b + 2] - az) * (p[c] - ax)) / alan, s = (alan > 0 ? 1 : -1) * yon;
    const lo = Math.min(az, p[b + 2], p[c + 2]), hi = Math.max(az, p[b + 2], p[c + 2]);
    // Köşeler y sırasına dizilir; komşu üçgenler ortak kenarı birebir aynı hesapla böler, piksel ne açıkta kalır ne iki kez sayılır.
    let q; if (once(p, b, a)) { q = a; a = b; b = q; } if (once(p, c, a)) { q = a; a = c; c = q; } if (once(p, c, b)) { q = b; b = c; c = q; }
    const y0 = p[a + 1], y1 = p[b + 1], y2 = p[c + 1], bas = Math.max(0, Math.ceil(y0 - Y0 - .5)), son = Math.min(h - 1, Math.ceil(y2 - Y0 - .5) - 1);
    for (let y = bas; y <= son; y++) {
      const yc = y + Y0 + .5, xa = p[a] + (yc - y0) * (p[c] - p[a]) / (y2 - y0), xb = yc < y1 ? p[a] + (yc - y0) * (p[b] - p[a]) / (y1 - y0) : p[b] + (yc - y1) * (p[c] - p[b]) / (y2 - y1);
      const sol = Math.max(0, Math.ceil(Math.min(xa, xb) - X0 - .5)), sag = Math.min(w - 1, Math.ceil(Math.max(xa, xb) - X0 - .5) - 1); let z = az + gx * (sol + X0 + .5 - ax) + gy * (yc - ay), i = y * w + sol;
      for (let x = sol; x <= sag; x++, i++, z += gx) { const d = s * (z < lo ? lo : z > hi ? hi : z); L[i] += d * kl; H[i] += d * kh; }
    }
  }
}
const once = (p, a, b) => p[a + 1] < p[b + 1] || (p[a + 1] === p[b + 1] && p[a] < p[b]);

/** Görüntüde kullanılan tek “koyuluk” değeri */
export const KOYU = (l, h) => .3 * l + .7 * h;

/** Yarıçapı küçük bulanıklık: gerçek dedektör de keskin kenarı yayar. Yerinde çalışır. */
export function yay(d, w, h, s) {
  const k = [s * .25, 1 - s * .5], t = new Float32Array(Math.max(w, h));
  for (let y = 0; y < h; y++) { const o = y * w; for (let x = 0; x < w; x++) t[x] = d[o + x]; for (let x = 1; x < w - 1; x++) d[o + x] = (t[x - 1] + t[x + 1]) * k[0] + t[x] * k[1]; }
  for (let y = 1, once_ = d.slice(0, w); y < h - 1; y++) { const o = y * w; for (let x = 0; x < w; x++) { const c = d[o + x]; d[o + x] = (once_[x] + d[o + w + x]) * k[0] + c * k[1]; once_[x] = c; } }
}

/** Ham iki enerji haritasını dedektörden geçmiş gibi işler: yayılma, foton gürültüsü, dedektör çizgisi. Sonuç: 0–1023 koyuluk ve 0–63 malzeme sınıfı. */
export function algila(L, H, w, h, r = Math.random) {
  yay(L, w, h, 1); yay(H, w, h, 1); yay(L, w, h, .5); yay(H, w, h, .5);
  const koyu = new Uint16Array(w * h), mal = new Uint8Array(w * h), N = 4096, g = new Float32Array(N); for (let i = 0; i < N; i++) g[i] = (r() + r() + r() + r() - 2) * 1.2;
  let s = Math.floor(r() * 1e9) | 1;
  for (let y = 0; y < h; y++) {
    const cizgi = g[(y * 7) & (N - 1)] * .004;
    for (let x = 0, i = y * w; x < w; x++, i++) {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5; const l = L[i], u = H[i], n1 = g[s & (N - 1)], n2 = g[(s >>> 12) & (N - 1)], c = KOYU(l, u), gur = .0085 * Math.exp(Math.min(c, 7) * .42);
      const cc = Math.max(0, c + (n1 * gur) + cizgi); koyu[i] = Math.min(1023, Math.round(KODLA(cc)));
      const R = (l + .012 + n2 * gur * .6) / (u + .01); mal[i] = Math.max(0, Math.min(63, Math.round((R - 1.1) * 32)));
    }
  } // malzeme sınıfındaki tek tek noktalar yumuşatılır
  const m2 = mal.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) mal[i] = (m2[i] * 4 + (m2[i - 1] + m2[i + 1] + m2[i - w] + m2[i + w]) * 2 + m2[i - w - 1] + m2[i - w + 1] + m2[i + w - 1] + m2[i + w + 1] + 8) >> 4;
  return { koyu, mal };
}
// Koyuluk karekökle saklanır: açık tonlarda ayrıntı kaybolmasın.
const EN = 9, KODLA = c => Math.sqrt(Math.min(c, EN) / EN) * 1023, COZ = i => (i / 1023) ** 2 * EN;

/** Renk düzenleri: her sınıfın kırmızı, yeşil, mavi ışığı ne kadar yuttuğu. Üreticilere göre değişir; bunlar yaygın görünen iki örnektir. */
export const RENKLER = Object.freeze({
  a: { ad: 'Renk düzeni 1', o: [.24, .98, 2.6], i: [1.7, .66, 1.5], m: [2.35, 1.4, .56] },
  b: { ad: 'Renk düzeni 2', o: [.5, 1.35, 2.3], i: [2.1, .72, .95], m: [1.75, 1.75, .72] },
  gri: { ad: 'Siyah beyaz', o: [1.4, 1.4, 1.4], i: [1.4, 1.4, 1.4], m: [1.4, 1.4, 1.4] },
});
const gecis = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** Malzeme sınıfı payları: organik, orta (cam, alüminyum, devre), metal */
export const sinif = m => { const R = 1.1 + m / 32, o = 1 - gecis(1.36, 1.62, R), me = gecis(2, 2.6, R); return [o, Math.max(0, 1 - o - me), me]; };

export const AYAR = Object.freeze({ parlak: 0, kontrast: 0, negatif: false, renk: 'a', vurgu: 'hepsi' });
/** Koyuluk × malzeme → renk tablosu. Kontrol panelindeki her ayar gerçekten bu tabloyu değiştirir. */
export function renkTablosu({ parlak = 0, kontrast = 0, negatif = false, renk = 'a', vurgu = 'hepsi' } = {}) {
  const t = new Uint32Array(1024 * 64), b = new Uint8ClampedArray(4), b32 = new Uint32Array(b.buffer), R = RENKLER[renk], us = 2 ** (kontrast / 60), carpan = 2 ** (-parlak / 28);
  for (let m = 0; m < 64; m++) {
    const [o, i, me] = sinif(m), secili = vurgu === 'hepsi' ? 1 : { organik: o, orta: i, metal: me }[vurgu];
    for (let k = 0; k < 1024; k++) {
      const c = COZ(k) * carpan, A = (c / .55) ** us * .55, solgun = Math.exp(-A * .55) * 255;
      for (let q = 0; q < 3; q++) { const y = 255 * Math.exp(-A * (R.o[q] * o + R.i[q] * i + R.m[q] * me)); b[q] = secili === 1 ? y : (150 + solgun * .41) * (1 - secili) + y * secili; }
      if (negatif) { const s = 255 - Math.max(b[0], b[1], b[2]) - Math.min(b[0], b[1], b[2]); for (let q = 0; q < 3; q++) b[q] += s; }
      b[3] = 255; t[m * 1024 + k] = b32[0];
    }
  } return t;
}
/** Kenar belirginleştirme: koyuluk haritasının yumuşatılmışıyla farkı eklenir. */
export function keskin(koyu, w, h, guc = 1.6) {
  const y = Float32Array.from(koyu); yay(y, w, h, 1); yay(y, w, h, 1); yay(y, w, h, 1); const c = new Uint16Array(koyu.length);
  for (let i = 0; i < c.length; i++) c[i] = Math.max(0, Math.min(1023, koyu[i] + (koyu[i] - y[i]) * guc)); return c;
}
export function boya({ koyu, mal }, tablo, cikis) { for (let i = 0; i < koyu.length; i++) cikis[i] = tablo[mal[i] * 1024 + koyu[i]]; return cikis; }
