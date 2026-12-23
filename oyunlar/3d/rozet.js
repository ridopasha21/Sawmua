// GTİP Arena unvan rozetleri: civcivli yumurta, tarife kitabı, büyüteçli kalkan, altın yıldız ve taç. Hepsi kodla, sıfırdan kurulur.
// Bir rozet zamana bağlı tek bir işlevdir: guncelle(t) t saniyedeki duruşu verir. Atlama ve “hareketi azalt” son duruşu çizer.
import { ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, HemisphereLight, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, OctahedronGeometry, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, RoundedBoxGeometry, Scene, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, WebGLRenderer } from './three.js';
import { MASKOTLAR } from './maskotlar.js';

const PI2 = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const sinir = t => Math.min(1, Math.max(0, t)), ara = (a, b, t) => a + (b - a) * sinir(t);
const son = t => 1 - (1 - sinir(t)) ** 3, geri = t => { const s = sinir(t) - 1; return 1 + 2.4 * s ** 3 + 1.4 * s ** 2; }; // geri: hafif taşıp yerine oturur
const adim = (t, a, sure) => sinir((t - a) / sure);
const boya = (color, ek = {}) => new MeshStandardMaterial({ color, roughness: .6, ...ek });
const metal = (color, roughness = .24, ek = {}) => new MeshStandardMaterial({ color, metalness: 1, roughness, ...ek });
const ALTIN = 0xf2b632, KOYU_ALTIN = 0xc07f1c, CELIK = 0xc4d3dc, PETROL = 0x17706b;
const koy = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
const doku = (g, y, ciz) => { const c = document.createElement('canvas'); c.width = g; c.height = y; ciz(c.getContext('2d'), g, y); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
const YAZI = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const yazi = (metin, renk, zemin = null, g = 512, y = 128, boy = 78) => doku(g, y, c => { if (zemin) { c.fillStyle = zemin; c.fillRect(0, 0, g, y); } c.fillStyle = renk; c.font = '800 ' + boy + 'px ' + YAZI; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(metin, g / 2, y / 2 + 4); });
const yildiz = (uc, dis, ic, kalin, pah = .03) => { const s = new Shape(); for (let i = 0; i <= uc * 2; i++) { const a = i / uc * Math.PI + Math.PI / 2, r = i % 2 ? ic : dis; s[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } return new ExtrudeGeometry(s, { depth: kalin, bevelEnabled: true, bevelSize: pah, bevelThickness: pah, bevelSegments: 3 }); };
const disk = (r, kalin, mat, g, z = 0) => { const m = koy(g, new CylinderGeometry(r, r, kalin, 64), mat, 0, 0, z); m.rotation.x = Math.PI / 2; return m; };

/** 🐣 Yumurta sallanır, çatlar; civciv çıkar, kabuğun yarısı başında kalır. */
function nisa() {
  const g = new Group(), kabukMat = boya(0xfff3dd, { roughness: .42, side: DoubleSide }), R = .92;
  // Kabuk iki parçadır; aralarındaki çizgi testere dişi gibidir.
  const kabuk = ust => {
    const N = 90, M = 22, p = [], ix = [];
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = i / N * PI2 - Math.PI / 2, dis = Math.abs((i / N * 10) % 1 - .5) * 2, catlak = 1.36 + (dis - .5) * .3, f = ara(catlak, ust ? 0 : Math.PI, j / M), r = sin(f) * R; p.push(cos(a) * r, cos(f) * R * (cos(f) > 0 ? 1.34 : 1.02), sin(a) * r); }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(...(ust ? [a, b, a + 1, b, b + 1, a + 1] : [a, a + 1, b, b, a + 1, b + 1])); }
    const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(p, 3)); geo.setIndex(ix); geo.computeVertexNormals(); return new Mesh(geo, kabukMat);
  };
  const yumurta = new Group(), alt = kabuk(false), ust = kabuk(true); yumurta.add(alt, ust); yumurta.position.y = -.1; g.add(yumurta);
  const civciv = new Group(), sari = boya(0xffd23f, { roughness: .85 }), turuncu = boya(0xf08a24), kara = boya(0x1b2426, { roughness: .15 }), ak = boya(0xffffff, { emissive: 0xffffff, emissiveIntensity: .5 });
  koy(civciv, new SphereGeometry(.66, 32, 24), sari, 0, 0, 0).scale.set(1, .95, .95); koy(civciv, new SphereGeometry(.56, 32, 24), sari, 0, .72, .04);
  for (const x of [-.21, .21]) { koy(civciv, new SphereGeometry(.1, 20, 16), kara, x, .8, .53).scale.z = .5; koy(civciv, new SphereGeometry(.033, 10, 8), ak, x + .03, .84, .585); koy(civciv, new SphereGeometry(.09, 16, 12), boya(0xff9f6b, { roughness: .9 }), x * 1.7, .64, .46).scale.set(1, .6, .3); }
  const gaga = koy(civciv, new ConeGeometry(.11, .24, 20), turuncu, 0, .68, .66); gaga.rotation.x = Math.PI / 2; gaga.scale.z = .7;
  const kanatlar = [-1, 1].map(y => { const k = new Group(); koy(k, new SphereGeometry(.3, 24, 18), sari, y * .22, -.1, 0).scale.set(1.05, .7, .42); k.position.set(y * .52, .16, .06); civciv.add(k); return k; });
  yumurta.add(civciv);
  // Kaide: civcivin tarifedeki yeri (canlı kümes hayvanları)
  koy(g, new CylinderGeometry(.86, 1.02, .34, 64), boya(PETROL, { metalness: .35, roughness: .4 }), 0, -1.24, 0); koy(g, new TorusGeometry(.87, .04, 12, 64), metal(ALTIN), 0, -1.07, 0).rotation.x = Math.PI / 2;
  const etiket = koy(g, new PlaneGeometry(1.2, .3), new MeshBasicMaterial({ map: yazi('01.05', '#ffe9b0', null, 512, 128, 104), transparent: true }), 0, -1.24, .985); etiket.rotation.x = -.43;
  return { grup: g, bitis: 3.6, guncelle(t) {
    const sal = t > .9 && t < 1.9 ? sin((t - .9) * 26) * .13 * sin((t - .9) * Math.PI) : 0, c = adim(t, 1.9, .3), z = geri(adim(t, 2, .7)); yumurta.rotation.z = sal; yumurta.scale.y = 1 - sin(adim(t, 1.8, .25) * Math.PI) * .08;
    civciv.visible = t > 1.85; civciv.position.y = ara(-.5, .1, 1) * 1 + (z - 1) * .75 + Math.abs(sin(Math.max(0, t - 2.8) * 3.2)) * .05; const s = ara(.55, .98, z); civciv.scale.set(s, s, s);
    // Üst kabuk fırlar, döner ve civcivin başına oturur
    const u = adim(t, 1.9, 1.15), y = civciv.position.y + .98; ust.position.set(sin(u * Math.PI) * .5, c ? ara(0, y - .36, u) + sin(u * Math.PI) * .9 : 0, 0); ust.rotation.set(0, u * PI2, u < 1 ? -u * PI2 : 0); const k = ara(1, .62, u); ust.scale.set(k, k * .9, k); if (u === 1) ust.rotation.z = -.12 + sin(t * 3.2) * .03;
    const cirp = t > 2.3 ? Math.abs(sin((t - 2.3) * (t < 3.6 ? 15 : 4))) : 0; kanatlar.forEach((k, i) => { k.rotation.z = (i ? 1 : -1) * (.2 + cirp * (t < 3.6 ? .9 : .28)); }); civciv.rotation.z = sin(t * 2.1) * .03;
  } };
}
/** 📚 Kitap açılır, sayfaları döner; üstünden gümrük tarifesi yazan rozet yükselir. */
function stajyer() {
  const g = new Group(), kitap = new Group(), W = 1.5, H = 1.9;
  const sayfa = ters => doku(420, 532, (c, w, h) => { c.fillStyle = '#fbf5e4'; c.fillRect(0, 0, w, h); c.fillStyle = '#17706b'; c.font = '800 25px ' + YAZI; c.fillText(ters ? 'FASIL 85' : 'FASIL 84', 34, 52); c.fillRect(34, 66, w - 68, 3); const k = ters ? ['85.04', '85.07', '85.08', '85.13', '85.17', '85.18', '85.28', '85.44'] : ['84.14', '84.15', '84.18', '84.43', '84.52', '84.67', '84.71', '84.73']; k.forEach((x, i) => { const y = 108 + i * 52; c.fillStyle = '#12383b'; c.font = '700 22px ' + YAZI; c.fillText(x, 34, y); c.fillStyle = '#b9b7a4'; for (let n = 0; n < 2; n++) c.fillRect(122, y - 14 + n * 15, (w - 160) * (.62 + ((i * 7 + n * 5) % 10) / 26), 6); }); });
  const kapak = boya(PETROL, { roughness: .45 }), kagit = boya(0xf1e8cf), on = [boya(0xffffff, { map: sayfa(false) }), boya(0xffffff, { map: sayfa(true) })];
  const yari = yon => { const k = new Group(); koy(k, new RoundedBoxGeometry(W + .1, H + .16, .07, 3, .03), kapak, yon * (W + .1) / 2, 0, -.1); koy(k, new BoxGeometry(W, H, .14), kagit, yon * W / 2, 0, 0); koy(k, new PlaneGeometry(W, H), on[yon < 0 ? 0 : 1], yon * W / 2, 0, .072); kitap.add(k); return k; };
  const sol = yari(-1), sag = yari(1), yaprak = [0, 1, 2, 3].map(i => { const k = new Group(); koy(k, new PlaneGeometry(W * .97, H * .97), boya(0xffffff, { map: on[(i + 1) % 2].map, side: DoubleSide }), W * .97 / 2, 0, 0); kitap.add(k); return k; });
  kitap.position.set(0, -.62, -.1); kitap.rotation.x = -.62; g.add(kitap);
  const yan = [[-1.32, 0xb23b34, .34], [1.32, 0xd9803f, -.3]].map(([x, r, d]) => { const k = new Group(); koy(k, new RoundedBoxGeometry(.8, 1.12, .28, 3, .04), boya(r, { roughness: .5 })); koy(k, new BoxGeometry(.74, 1.14, .2), kagit, .05, 0, 0); koy(k, new BoxGeometry(.5, .06, .3), metal(ALTIN), -.06, .3, 0); koy(k, new BoxGeometry(.5, .06, .3), metal(ALTIN), -.06, -.3, 0); k.position.set(x, -.2, -.95); k.rotation.z = d * .5; g.add(k); return k; });
  // Rozet: kurdeleli madalyon, üzerinde cetvel satırları
  const rozet = new Group(), kurdele = boya(0xb23b34, { roughness: .5, side: DoubleSide }); for (const y of [-1, 1]) { const s = new Shape(); s.moveTo(-.17, 0); s.lineTo(.17, 0); s.lineTo(.17, -.82); s.lineTo(0, -.66); s.lineTo(-.17, -.82); const k = koy(rozet, new ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }), kurdele, y * .25, -.38, -.08); k.rotation.z = y * .24; }
  koy(rozet, yildiz(18, .78, .69, .08), metal(CELIK, .3)); disk(.6, .1, metal(ALTIN, .28), rozet, .09); const yuz = koy(rozet, new PlaneGeometry(1.04, 1.04), new MeshStandardMaterial({ roughness: .5, transparent: true, map: doku(420, 420, (c, w) => { c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 3, 0, PI2); c.fillStyle = '#17706b'; c.fill(); c.textAlign = 'center'; c.fillStyle = '#ffe9b0'; c.font = '800 44px ' + YAZI; c.fillText('GÜMRÜK', w / 2, 122); c.fillText('TARİFESİ', w / 2, 172); c.fillStyle = '#fff'; c.font = '700 33px ' + YAZI; ['8471.70.50', '6403.99.98', '9503.00.41'].forEach((x, i) => c.fillText(x, w / 2, 232 + i * 44)); }) }), 0, 0, .146); g.add(rozet);
  return { grup: g, bitis: 3.6, guncelle(t) {
    const a = son(adim(t, .9, .9)); sol.rotation.y = ara(1.5, .16, a); sag.rotation.y = ara(-1.5, -.16, a); kitap.scale.setScalar(ara(.8, 1, a));
    yaprak.forEach((y, i) => { const p = son(adim(t, 1.5 + i * .24, .75)); y.rotation.y = ara(-.2 - i * .01, -Math.PI + .2 + (3 - i) * .01, p); y.position.z = .09 + sin(p * Math.PI) * .03; y.visible = t > 1.4 && p < 1; });
    yan.forEach((y, i) => { const s = geri(adim(t, .5 + i * .18, .6)); y.scale.setScalar(Math.max(.001, s)); y.position.y = -.2 + sin(t * 1.5 + i * 2) * .03; });
    const r = geri(adim(t, 2.2, .8)); rozet.visible = t > 2.2; rozet.scale.setScalar(Math.max(.001, r) * 1.02); rozet.position.set(0, ara(-.4, .62, r) + sin(t * 1.7) * .035, .75); rozet.rotation.y = (1 - r) * Math.PI * 3 + sin(t * 1.1) * .16;
  } };
}
/** 🔎 Çelik kalkan, konteyner kabartması ve büyüteç. Üzerinden mavi ışık geçer. */
function uzman() {
  const g = new Group(), kalkan = o => { const s = new Shape(); s.moveTo(0, 1.32 * o); s.bezierCurveTo(.45 * o, 1.2 * o, .8 * o, 1.12 * o, 1.12 * o, 1.08 * o); s.bezierCurveTo(1.2 * o, .1 * o, .95 * o, -.95 * o, 0, -1.42 * o); s.bezierCurveTo(-.95 * o, -.95 * o, -1.2 * o, .1 * o, -1.12 * o, 1.08 * o); s.bezierCurveTo(-.8 * o, 1.12 * o, -.45 * o, 1.2 * o, 0, 1.32 * o); return s; };
  const cikinti = (o, d, p) => new ExtrudeGeometry(kalkan(o), { depth: d, bevelEnabled: true, bevelSize: p, bevelThickness: p, bevelSegments: 5, curveSegments: 28 });
  koy(g, cikinti(1.06, .16, .07), metal(CELIK, .2), 0, 0, -.12); const mavi = koy(g, cikinti(.9, .06, .03), new MeshStandardMaterial({ color: 0x12508f, metalness: .75, roughness: .28, emissive: 0x1f78ff, emissiveIntensity: .1 }), 0, 0, .1);
  // Kabartma: konteyner
  const kutu = new Group(), k1 = metal(0x9fc1d8, .3), k2 = metal(0x6d93ad, .35); koy(kutu, new RoundedBoxGeometry(1.24, .72, .16, 3, .04), k2); for (let i = 0; i < 9; i++) koy(kutu, new RoundedBoxGeometry(.055, .58, .07, 2, .02), k1, -.52 + i * .13, 0, .1); koy(kutu, new BoxGeometry(1.3, .07, .2), k1, 0, .36, .01); koy(kutu, new BoxGeometry(1.3, .07, .2), k1, 0, -.36, .01); kutu.position.set(-.16, .4, .22); g.add(kutu);
  const serit = koy(g, new RoundedBoxGeometry(1.3, .3, .1, 3, .05), metal(CELIK, .25), 0, -.52, .24); koy(serit, new PlaneGeometry(1.2, .23), new MeshBasicMaterial({ map: yazi('MUAYENE', '#0d2c4d', null, 512, 98, 74), transparent: true }), 0, 0, .056);
  const buy = new Group(); koy(buy, new TorusGeometry(.5, .075, 18, 56), metal(ALTIN, .2)); const cam = koy(buy, new SphereGeometry(.47, 36, 20), new MeshStandardMaterial({ color: 0xbfe6ff, metalness: .1, roughness: .03, transparent: true, opacity: .26 })); cam.scale.z = .16; koy(buy, new CylinderGeometry(.06, .06, .2, 20), metal(CELIK), 0, -.64, 0); koy(buy, new CylinderGeometry(.085, .11, .72, 24), boya(0x16252c, { roughness: .35 }), 0, -1.06, 0); koy(buy, new SphereGeometry(.115, 20, 14), metal(ALTIN), 0, -1.42, 0); g.add(buy);
  const isik = new PointLight(0x3f9bff, 0, 6, 1.4); isik.position.set(0, .2, 1.3); g.add(isik);
  const parilti = koy(g, new PlaneGeometry(.7, 3.6), new MeshBasicMaterial({ map: doku(64, 4, c => { const d = c.createLinearGradient(0, 0, 64, 0); d.addColorStop(0, '#0000'); d.addColorStop(.5, '#6db9ff'); d.addColorStop(1, '#0000'); c.fillStyle = d; c.fillRect(0, 0, 64, 4); }), transparent: true, blending: AdditiveBlending, depthWrite: false }), 0, 0, .5); parilti.rotation.z = -.35;
  return { grup: g, bitis: 3.4, guncelle(t) {
    const b = son(adim(t, 1.2, .9)), gez = t > 2.1 ? sin((t - 2.1) * 1.5) : 0; buy.position.set(ara(2.4, .74, b) + gez * .16, ara(-1.4, .36, b) + sin(t * 1.9) * .04, .74); buy.rotation.z = ara(1.6, .42, b) + gez * .06;
    const dalga = ((t - 1) % 3.2) / 1.25, gecer = t > 1 && dalga < 1; parilti.visible = gecer; parilti.position.x = ara(-1.7, 1.7, dalga); parilti.material.opacity = sin(sinir(dalga) * Math.PI) * .75; isik.position.x = gecer ? parilti.position.x : 0; isik.intensity = gecer ? 9 * sin(sinir(dalga) * Math.PI) : 1.2; mavi.material.emissiveIntensity = .14 + sin(t * 2.3) * .06 + (gecer ? .3 : 0);
  } };
}
/** 🏅 Altın rozet. Çevresindeki on parçanın dokuzu yanar, onuncusu bekler. */
function bas() {
  const g = new Group(), altin = metal(ALTIN, .2), koyu = metal(KOYU_ALTIN, .34);
  for (const y of [-1, 1]) { const s = new Shape(); s.moveTo(-.26, 0); s.lineTo(.26, 0); s.lineTo(.26, -1.15); s.lineTo(0, -.93); s.lineTo(-.26, -1.15); const k = koy(g, new ExtrudeGeometry(s, { depth: .04, bevelEnabled: false }), boya(PETROL, { roughness: .5 }), y * .36, -.6, -.2); k.rotation.z = y * .2; koy(k, new BoxGeometry(.09, .95, .02), metal(ALTIN), 0, -.45, .055); }
  const madalya = new Group(); g.add(madalya); koy(madalya, yildiz(24, 1.04, .93, .12, .04), altin); disk(.82, .1, koyu, madalya, .15); koy(madalya, new TorusGeometry(.82, .055, 14, 72), altin, 0, 0, .2);
  for (let i = 0; i < 40; i++) { const a = i / 40 * PI2; koy(madalya, new SphereGeometry(.024, 8, 6), altin, cos(a) * .72, sin(a) * .72, .21); }
  const orta = koy(madalya, yildiz(5, .56, .235, .1, .05), metal(0xffd564, .14), 0, -.02, .22);
  const parca = [...Array(10)].map((_, i) => { const m = koy(g, new TorusGeometry(1.33, .07, 12, 20, PI2 / 10 * .8), i < 9 ? metal(ALTIN, .2, { emissive: 0xffa51f, emissiveIntensity: 0 }) : boya(0x5a6a6c, { transparent: true, opacity: .55, emissive: 0xffd06b, emissiveIntensity: 0 })); m.rotation.z = Math.PI / 2 - (i + 1) * PI2 / 10 + PI2 / 100; return m; });
  const yildizlar = [-1, 0, 1].map(i => koy(g, yildiz(5, i ? .19 : .26, i ? .08 : .11, .06, .02), metal(0xffdf7e, .15), i * .52, 1.72 - Math.abs(i) * .12, .1));
  const kok = new Group(); g.position.y = -.16; kok.add(g);
  return { grup: kok, bitis: 3.8, guncelle(t) {
    parca.forEach((p, i) => { const s = adim(t, 1.1 + i * .16, .25); if (i < 9) { p.material.emissiveIntensity = s * (.18 + (1 - sinir((t - 1.1 - i * .16) / .7)) * 1.6); p.scale.setScalar(ara(.9, 1, geri(s))); p.material.color.set(s ? ALTIN : 0x5a6a6c); } else p.material.emissiveIntensity = t > 2.6 ? .25 + Math.max(0, sin(t * 3.2)) * .8 : 0; });
    yildizlar.forEach((y, i) => { const s = geri(adim(t, 2.5 + [.2, 0, .4][i], .5)); y.visible = s > 0; y.scale.setScalar(Math.max(.001, s)); y.rotation.y = (1 - s) * 6 + sin(t * 1.6 + i) * .35; });
    orta.rotation.z = sin(t * .9) * .05; madalya.rotation.y = sin(t * 1.2) * .1;
  } };
}
/** 👑 Taç yukarıdan iner; ışık huzmeleri açılır, altın parçacıklar saçılır, maskotlar kutlar. */
function ridopasha({ azalt }) {
  const g = new Group(), tac = new Group(), altin = metal(ALTIN, .17), parlak = metal(0xffd964, .12), DIS = 8; g.add(tac);
  // Duvar: tepeleri olan, yukarı doğru açılan halka
  const duvar = (ic) => { const N = 192, M = 14, p = [], ix = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = i / N * PI2, u = Math.abs((i / N * DIS) % 1 - .5) * 2, tepe = .42 + u ** 2.1 * .82, y = j / M * tepe, r = .98 + y * .2 + y * y * .1 - ic; p.push(sin(a) * r, y, cos(a) * r); } for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(p, 3)); geo.setIndex(ix); geo.computeVertexNormals(); return geo; };
  koy(tac, duvar(0), metal(ALTIN, .2, { side: DoubleSide })); koy(tac, duvar(.05), metal(KOYU_ALTIN, .3, { side: DoubleSide }));
  const bant = koy(tac, new LatheGeometry([[.93, -.2], [1.04, -.2], [1.08, -.15], [1.06, -.08], [1.045, 0], [1.06, .1], [1.09, .16], [1.05, .22], [.95, .22]].map(p => new Vector2(...p)), 96), parlak); bant.position.y = -.02;
  koy(tac, new SphereGeometry(.93, 40, 20, 0, PI2, 0, Math.PI / 2), boya(0x9c1226, { roughness: .95 }), 0, .05, 0).scale.y = .72;
  const mucevher = [0xe0163c, 0x12a56b, 0x2a6cf0, 0xe0163c].map(r => new MeshStandardMaterial({ color: r, metalness: .25, roughness: .06, emissive: r, emissiveIntensity: .28 }));
  for (let i = 0; i < DIS; i++) {
    const a = i / DIS * PI2, y = 1.24, r = .98 + y * .2 + y * y * .1; koy(tac, new SphereGeometry(.115, 24, 18), parlak, sin(a) * r, y + .07, cos(a) * r);
    const m = koy(tac, new OctahedronGeometry(.125), mucevher[i % 4], sin(a) * 1.09, .02, cos(a) * 1.09); m.scale.set(1, .82, .55); m.rotation.y = a; const n = koy(tac, new OctahedronGeometry(.09), mucevher[(i + 1) % 4], sin(a) * 1.13, .56, cos(a) * 1.13); n.scale.set(.8, 1.5, .5); n.rotation.y = a;
    for (const d of [-.26, -.13, .13, .26]) koy(tac, new SphereGeometry(.035, 12, 8), boya(0xfff7e6, { roughness: .2 }), sin(a + d) * 1.075, .02, cos(a + d) * 1.075);
  }
  tac.scale.setScalar(1.08); tac.rotation.x = .16;
  // Huzmeler
  const huzme = new Group(), isinDoku = doku(32, 128, c => { const d = c.createLinearGradient(0, 128, 0, 0); d.addColorStop(0, '#ffd76acc'); d.addColorStop(1, '#ffb52e00'); c.fillStyle = d; c.beginPath(); c.moveTo(16, 128); c.lineTo(0, 0); c.lineTo(32, 0); c.fill(); }), isinMat = new MeshBasicMaterial({ map: isinDoku, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  for (let i = 0; i < 16; i++) { const k = new Group(); koy(k, new PlaneGeometry(i % 2 ? .8 : 1.3, i % 2 ? 5.2 : 7), isinMat, 0, i % 2 ? 2.6 : 3.5, 0); k.rotation.z = i / 16 * PI2; huzme.add(k); } huzme.position.set(0, .45, -1.8); g.add(huzme);
  const hale = koy(g, new PlaneGeometry(6.4, 6.4), new MeshBasicMaterial({ map: doku(256, 256, c => { const d = c.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(0, '#ffe39acc'); d.addColorStop(.35, '#ffb02e55'); d.addColorStop(1, '#0000'); c.fillStyle = d; c.fillRect(0, 0, 256, 256); }), transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }), 0, .45, -1.7);
  // Altın parçacıklar
  const N = 240, tane = new InstancedMesh(new OctahedronGeometry(.045), metal(0xffd257, .18, { emissive: 0xffa51f, emissiveIntensity: .35 }), N), o = new Object3D(), yol = [...Array(N)].map((_, i) => { const n = k => { const x = sin(i * k + 1.7) * 43758.5; return x - Math.floor(x); }; return { a: n(12.99) * PI2, h: .6 + n(78.23) * 2.6, y: 1.6 + (i * .377 % 1) * 3.4, z: (i * .731 % 1) * 2 - 1.1, d: i * .137 % 1, s: .5 + (i * .283 % 1) }; }); tane.frustumCulled = false; g.add(tane);
  // Maskotlar kutlar
  const ekip = ['etiket', 'kopek', 'kase', 'konteyner'].map((ad, i) => { const m = MASKOTLAR[ad](); m.scale.setScalar(.4); m.position.set([-1.38, -.47, .47, 1.38][i], -1.95, .55); m.rotation.y = [.35, .12, -.12, -.35][i]; m.traverse(x => { x.castShadow = false; }); g.add(m); return m; });
  return { grup: g, bitis: 5, donus: false, guncelle(t) {
    const in1 = son(adim(t, .1, 1.5)), v = adim(t, 1.5, .5), vur = sin(v * Math.PI) * (1 - v); tac.position.y = ara(4.6, -.1, in1) - vur * .16 + sin(Math.max(0, t - 2) * 1.4) * .05; tac.scale.set(1.08 + vur * .1, 1.08 - vur * .14, 1.08 + vur * .1); tac.rotation.y = (1 - in1) * -9 + t * .42;
    const p = son(adim(t, 1.45, .8)); isinMat.opacity = p * (.42 + sin(t * 1.7) * .07); huzme.rotation.z = t * .13; huzme.scale.setScalar(.2 + p * .8); hale.material.opacity = p * (.8 + sin(t * 2.4) * .1) + vur;
    tane.visible = t > 1.5; if (tane.visible) { for (let i = 0; i < N; i++) { const y = yol[i], s = t - 1.5, patla = son(s / 1.4), dus = (s * .42 * y.s + y.d * 4.6) % 4.6, d = i % 3; // üçte biri patlar ve söner, kalanı yavaşça süzülür
      if (!d) { const r = patla * y.h * 1.25; o.position.set(cos(y.a) * r, .4 + sin(y.a) * r * .9 - s * s * .16, y.z + patla); o.scale.setScalar(Math.max(.001, (1 - adim(s, 1.4, 1.5)) * 1.5 * y.s)); } else { o.position.set(cos(y.a) * y.h * .95 + sin(s + i) * .1, 3 - dus, y.z); o.scale.setScalar(sinir(s * 1.4) * y.s * sin(sinir(dus / 4.6) * Math.PI)); }
      o.rotation.set(s * 2 * y.s + i, s * 2.6 + i, 0); o.updateMatrix(); tane.setMatrixAt(i, o.matrix); } tane.instanceMatrix.needsUpdate = true; }
    ekip.forEach((m, i) => { const s = geri(adim(t, 2.3 + i * .16, .55)), zip = t > 2.8 && !azalt ? Math.abs(sin((t - 2.8) * 4.2 + i * .9)) : 0, u = m.userData; m.visible = s > 0; m.position.y = ara(-3.4, -1.95, s) + zip * .16; u.solKol.rotation.set(-2.7, 0, -.35 - zip * .3); u.sagKol.rotation.set(-2.7, 0, .35 + zip * .3); u.agiz.userData.acik.visible = true; u.agiz.userData.gulus.visible = false; u.agiz.userData.acik.scale.y = .7; for (const [tur, e] of u.ek) if (tur === 'kuyruk') e.rotation.z = sin(t * 14) * .5; });
  } };
}
const ROZET = { nisa, stajyer, uzman, bas, ridopasha };

/** kap içine tam boy, saydam bir çizim koyar. oynat(): baştan; bitir(): son duruş ve hafif salınım; resim(boy): paylaşım kartı için kare çizim. */
export function rozetKur(kap, kod, { azalt = false } = {}) {
  const cizer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); let oran = Math.min(2, devicePixelRatio);
  cizer.setPixelRatio(oran); cizer.outputColorSpace = SRGBColorSpace; cizer.toneMapping = ACESFilmicToneMapping; cizer.toneMappingExposure = 1.05; cizer.domElement.setAttribute('aria-hidden', 'true'); kap.append(cizer.domElement);
  const sahne = new Scene(), kamera = new PerspectiveCamera(30, 1, .1, 80); kamera.position.z = 12;
  // Metalin yansıtacağı ortam: karanlık oda, birkaç parlak panel
  const oda = new Scene(), panel = (r, guc, x, y, z, a, b) => { const m = new Mesh(new PlaneGeometry(a, b), new MeshBasicMaterial({ color: new Color(r).multiplyScalar(guc), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); oda.add(m); }; oda.background = new Color(0x1a2a2e);
  panel(0xffffff, 7, 0, 6, 3, 7, 3); panel(0xfff0d0, 5, -6, 1.5, 4, 2, 6); panel(0xcfe8ff, 4, 6, 1, 3, 2, 6); panel(0xffffff, 3, 0, -5, 5, 8, 1.4); panel(0xffd9a0, 3, 0, 1, -7, 10, 4); panel(0xfff1d6, 1.5, 0, 2.2, 8, 9, 5);
  const pmrem = new PMREMGenerator(cizer), ortam = pmrem.fromScene(oda, .035); sahne.environment = ortam.texture; pmrem.dispose();
  const gunes = new DirectionalLight(0xfff4e0, 2.2); gunes.position.set(-3, 5, 6); sahne.add(gunes, new HemisphereLight(0xffffff, 0x40555a, .9));
  const rozet = ROZET[kod]({ azalt }), ic = new Group(); ic.add(rozet.grup); sahne.add(ic);
  let t = 0, son0 = 0, kare = 0, acik = true, yavas = 0, agir = 0, duragan = azalt, G = 1, Y = 1;
  const yerles = (g, y, orta, pay) => { const boy = kod === 'ridopasha' ? 4.9 : 3.7, piksel = Math.min(y * pay, g * .98 * (boy / (kod === 'ridopasha' ? 4 : 3.5))), gorunen = boy * y / piksel; kamera.aspect = g / y; kamera.position.z = gorunen / 2 / Math.tan(Math.PI / 12); kamera.setViewOffset(g, y, 0, (.5 - orta) * y, g, y); kamera.updateProjectionMatrix(); };
  const durus = () => {
    const k = azalt ? 1 : son(adim(t, 0, 1.2)); if (rozet.donus !== false) { ic.rotation.y = (1 - k) * Math.PI * 4 + (azalt ? 0 : sin(t * .8) * .16); ic.scale.setScalar(Math.max(.001, ara(.15, 1, geri(k)))); }
    rozet.guncelle(t); const s = azalt ? 1 : son(adim(t, rozet.bitis - 1.2, 1.1)); yerles(G, Y, ara(.44, kap.dataset.orta ? Number(kap.dataset.orta) : .26, s), ara(.6, .47, s));
  };
  const ciz = () => { durus(); cizer.render(sahne, kamera); };
  const dongu = z => {
    if (!acik) return; kare = requestAnimationFrame(dongu); const g = (z - son0) / 1000 || 0; son0 = z; if (document.hidden) return;
    // Yavaş telefonda çözünürlük bir kez düşürülür; hareket akıcı kalır.
    // Çok zayıf cihazda (saniyede dörtten az kare) sahne durağan son haline geçer; düğmeler donmaz.
    if (g > .25 && g < 10 && ++agir > 3) { cancelAnimationFrame(kare); kare = 0; duragan = true; t = Math.max(t, rozet.bitis + .4); ciz(); return; }
    if (oran > 1 && g > .034 && g < .5 && ++yavas > 14) { oran = 1; cizer.setPixelRatio(1); cizer.setSize(G, Y); }
    t += Math.min(.05, g); ciz();
  };
  const olc = () => { G = kap.clientWidth || 1; Y = kap.clientHeight || 1; cizer.setSize(G, Y); ciz(); };
  const izle = new ResizeObserver(olc); if (azalt) t = rozet.bitis + .4; olc(); izle.observe(kap);
  return {
    sure: rozet.bitis,
    oynat() { cancelAnimationFrame(kare); if (duragan) return; t = 0; son0 = 0; kare = requestAnimationFrame(dongu); },
    bitir() { t = Math.max(t, rozet.bitis); if (duragan) ciz(); else if (!kare) kare = requestAnimationFrame(dongu); },
    resim(boy) {
      const c = document.createElement('canvas'), e = [t, G, Y]; c.width = c.height = boy; t = rozet.bitis + .4; cizer.setPixelRatio(1); cizer.setSize(boy, boy, false); rozet.guncelle(t); const d = ic.rotation.y, o = ic.scale.x; ic.rotation.y = 0; ic.scale.setScalar(1); yerles(boy, boy, .5, .94); cizer.render(sahne, kamera); c.getContext('2d').drawImage(cizer.domElement, 0, 0);
      [t, G, Y] = e; ic.rotation.y = d; ic.scale.setScalar(o); cizer.setPixelRatio(oran); cizer.setSize(G, Y); ciz(); return c;
    },
    /** Yalnız deneme ve video için: belirli bir andaki duruş. */
    an(x) { cancelAnimationFrame(kare); kare = 0; t = x; ciz(); },
    kapat() { acik = false; cancelAnimationFrame(kare); izle.disconnect(); for (const s of [sahne, oda]) s.traverse(x => { x.geometry?.dispose(); x.material?.map?.dispose(); x.material?.dispose(); }); ortam.dispose(); cizer.dispose(); cizer.forceContextLoss(); cizer.domElement.remove(); },
  };
}
