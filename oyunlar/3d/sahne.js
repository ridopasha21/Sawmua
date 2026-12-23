// “Kapı Nöbeti” sahnesi: rıhtımda bir gümrük kapısı. Maskot yoldan gelir, bariyerde durur, sorar; cevaba göre geçer ya da geri döner.
// Oyun sahneyi beklemez: her çağrı öncekinin yerine geçer. “Hareketi azalt” açıksa yalnız duruşlar çizilir.
import { BackSide, BoxGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Fog, Group, HemisphereLight, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PCFShadowMap, PerspectiveCamera, PlaneGeometry, RoundedBoxGeometry, Scene, SphereGeometry, SRGBColorSpace, WebGLRenderer } from './three.js';
import { MASKOTLAR } from './maskotlar.js';

const boya = (color, ek = {}) => new MeshStandardMaterial({ color, roughness: .8, ...ek });
const yumusak = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const ara = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t));
// Gündüzden geceye: [ilerleme, gök üstü, ufuk, güneş rengi, güneş gücü, ortam gücü]
const VAKIT = [[0, 0x5fb0d6, 0xdff1f2, 0xfff3dc, 2.7, 1.5], [.45, 0x4a8fc0, 0xffe3b8, 0xffe0ad, 2.6, 1.35], [.7, 0x56619c, 0xffb48c, 0xffc79c, 2.3, 1.2], [1, 0x0d1c33, 0x2c4a63, 0x9fc0ee, 1.25, .95]];

export function sahneKur(kap, { azalt = false } = {}) {
  const cizer = new WebGLRenderer({ antialias: true, powerPreference: 'low-power' }); // WebGL yoksa hata verir; oyun sahnesiz sürer
  cizer.setPixelRatio(Math.min(2, devicePixelRatio)); cizer.outputColorSpace = SRGBColorSpace; cizer.shadowMap.enabled = true; cizer.shadowMap.type = PCFShadowMap;
  cizer.domElement.setAttribute('aria-hidden', 'true'); kap.append(cizer.domElement);
  const sahne = new Scene(), kamera = new PerspectiveCamera(34, 1, .1, 120), ortam = new HemisphereLight(0xffffff, 0x8a9a92, 1.5), gunes = new DirectionalLight(0xffffff, 2.6);
  gunes.position.set(-5, 9, 7); gunes.castShadow = true; gunes.shadow.mapSize.set(1024, 1024); gunes.shadow.radius = 4; gunes.shadow.bias = -.0006; gunes.shadow.normalBias = .03;
  Object.assign(gunes.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 1, far: 30 }); sahne.add(ortam, gunes);
  sahne.fog = new Fog(0xdff1f2, 22, 60);
  // Gök: iki renkli geçiş, kubbenin içine
  const gok = document.createElement('canvas'); gok.width = 4; gok.height = 128; const gokDoku = new CanvasTexture(gok); gokDoku.colorSpace = SRGBColorSpace;
  sahne.add(new Mesh(new SphereGeometry(70, 24, 16), new MeshBasicMaterial({ map: gokDoku, side: BackSide, fog: false })));
  const koy = (geo, mat, x, y, z, golge = true) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = golge; m.receiveShadow = true; sahne.add(m); return m; };
  const yatay = (g, d, mat, x, y, z) => { const m = koy(new PlaneGeometry(g, d), mat, x, y, z, false); m.rotation.x = -Math.PI / 2; return m; };
  yatay(140, 60, boya(0x3f95a3, { roughness: .35 }), 0, -.35, -46); yatay(60, 34, boya(0xb9c4be), 0, 0, -1); yatay(4.6, 34, boya(0x6f7f7d), 0, .01, -1);
  for (let i = 0; i < 9; i++) for (const x of [-2.1, 2.1]) yatay(.12, 1.1, boya(0xf3efe0), x, .02, 4 - i * 2);
  koy(new BoxGeometry(60, .5, .4), boya(0xe0b04a), 0, .05, -17.6);
  // Konteyner yığınları
  const renkler = [0x2a8f86, 0xd9803f, 0x5b7fc0, 0xb23b34, 0xe0b04a, 0x7f9a55], kt = new RoundedBoxGeometry(2.6, 1.25, 1.25, 2, .05), yigin = new InstancedMesh(kt, boya(0xffffff, { roughness: .65 }), 40), o = new Object3D(); let n = 0;
  const diz = (x, z, kat, i) => { for (let y = 0; y < kat; y++) { o.position.set(x + (y % 2) * .06, .63 + y * 1.27, z); o.rotation.y = x < 0 ? .1 : -.1; o.updateMatrix(); yigin.setMatrixAt(n, o.matrix); yigin.setColorAt(n++, new Color(renkler[(i * 5 + y * 2) % 6])); } };
  [[-5.4, -4.2, 2], [-5.9, -7, 3], [-6.6, -10.5, 4], [-9, -5.6, 3], [5.5, -4.6, 3], [6, -7.6, 2], [6.9, -10.8, 4], [9.2, -6, 2], [-9.8, -11, 3], [10.4, -11.4, 3]].forEach(([x, z, k], i) => diz(x, z, k, i)); yigin.count = n; yigin.castShadow = yigin.receiveShadow = true; sahne.add(yigin);
  // Rıhtım vinci ve gemi
  const vinc = new Group(), sari = boya(0xe0913a); const kiris = (g, y, d, ...p) => { const m = new Mesh(new BoxGeometry(g, y, d), sari); m.position.set(...p); vinc.add(m); return m; };
  kiris(.3, 8, .3, -1.6, 4, 0); kiris(.3, 8, .3, 1.6, 4, 0); kiris(9, .35, .35, 1, 8, 0); kiris(3.4, .25, .25, 0, 5.4, 0); kiris(.25, 3, .25, 0, 9.4, 0); kiris(.05, 2.6, .05, 4.2, 6.6, 0); vinc.position.set(-3.6, 0, -16); sahne.add(vinc);
  const gemi = new Group(), g1 = new Mesh(new RoundedBoxGeometry(15, 2.2, 3, 3, .4), boya(0x25484f)), g2 = new Mesh(new BoxGeometry(2, 3, 2), boya(0xf4f1e6)); g1.position.y = .6; g2.position.set(5.4, 3, 0); gemi.add(g1, g2);
  for (let i = 0; i < 4; i++) for (let y = 0; y < 2; y++) { const c = new Mesh(kt, boya(renkler[(i * 2 + y * 3) % 6])); c.position.set(-5.4 + i * 2.75, 2.35 + y * 1.27, 0); gemi.add(c); } gemi.position.set(5, 0, -26); sahne.add(gemi);
  // Kulübe, lamba ve bariyer
  koy(new RoundedBoxGeometry(1.5, 2.3, 1.5, 3, .08), boya(0xf4f1e6), -3.35, 1.15, -.5); koy(new RoundedBoxGeometry(1.9, .2, 1.9, 3, .08), boya(0x1f7f78), -3.35, 2.36, -.5); koy(new BoxGeometry(1.05, .85, .06), boya(0x7fc4d0, { roughness: .15, emissive: 0xffd58a, emissiveIntensity: 0 }), -3.35, 1.5, .27); const cam = sahne.children.at(-1);
  koy(new CylinderGeometry(.06, .08, 4.2, 12), boya(0x3b5558), 3.4, 2.1, -1.4); const lamba = koy(new SphereGeometry(.24, 20, 14), new MeshStandardMaterial({ color: 0xfff2cf, emissive: 0xffd58a, emissiveIntensity: 0 }), 3.4, 4.3, -1.4, false);
  koy(new RoundedBoxGeometry(.4, .7, .4, 3, .06), boya(0x1f7f78), -2.15, .35, 1.5);
  const kol = new Group(); for (let i = 0; i < 8; i++) { const m = new Mesh(new BoxGeometry(.53, .13, .1), boya(i % 2 ? 0xfaf7ee : 0xc8433a, { roughness: .5 })); m.position.x = .27 + i * .53; m.castShadow = true; kol.add(m); } kol.position.set(-2.1, .46, 1.5); sahne.add(kol);
  const isik = koy(new SphereGeometry(.13, 18, 12), new MeshStandardMaterial({ color: 0xf0c674, emissive: 0xf0c674, emissiveIntensity: .8 }), -2.15, .84, 1.5, false);
  // Konfeti
  const KN = 70, konfeti = new InstancedMesh(new PlaneGeometry(.1, .15), new MeshBasicMaterial({ side: DoubleSide }), KN), uc = []; for (let i = 0; i < KN; i++) konfeti.setColorAt(i, new Color([0xf0c674, 0x2a8f86, 0xc8433a, 0x5b8cec, 0xfaf7ee][i % 5])); konfeti.visible = false; konfeti.frustumCulled = false; sahne.add(konfeti);
  const alt = new Mesh(new CircleGeometry(.01), new MeshBasicMaterial()); alt.visible = false; sahne.add(alt);

  const hazir = {}; let kim = null, durum = 'bos', t0 = 0, t = 0, vakit = 0, hedefVakit = 0, bariyer = 0, konusSon = 0, konfetiT = -9, kare = 0, acik = true;
  const isikRenk = r => { isik.material.color.set(r); isik.material.emissive.set(r); };
  function goguBoya() {
    const i = Math.min(VAKIT.length - 2, VAKIT.findLastIndex(v => v[0] <= vakit)), a = VAKIT[i], b = VAKIT[i + 1], k = (vakit - a[0]) / (b[0] - a[0]), renk = n => new Color(a[n]).lerp(new Color(b[n]), k);
    const c = gok.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 128), ufuk = renk(2); g.addColorStop(.16, '#' + renk(1).getHexString()); g.addColorStop(.52, '#' + ufuk.getHexString()); g.addColorStop(1, '#' + ufuk.getHexString()); c.fillStyle = g; c.fillRect(0, 0, 4, 128); gokDoku.needsUpdate = true;
    sahne.fog.color.copy(ufuk); gunes.color.copy(renk(3)); gunes.intensity = ara(a[4], b[4], k); ortam.intensity = ara(a[5], b[5], k);
    const gece = Math.max(0, (vakit - .55) / .45); lamba.material.emissiveIntensity = gece * 2.2; cam.material.emissiveIntensity = gece * 1.1;
  }
  /** Maskotun o andaki duruşu. e: olayın başından beri geçen saniye. */
  function durus(e) {
    const u = kim.userData, g = u.govde, konusuyor = t < konusSon, yuru = (hiz, gen) => { const s = Math.sin(e * hiz); u.solBacak.rotation.x = s * gen; u.sagBacak.rotation.x = -s * gen; u.solKol.rotation.x = -s * gen * .8; g.position.y = Math.abs(Math.cos(e * hiz)) * .07; g.rotation.z = s * .05; };
    u.solBacak.rotation.x = u.sagBacak.rotation.x = 0; g.position.y = 0; g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); kim.position.y = 0; u.solKol.rotation.set(0, 0, -.28); u.sagKol.rotation.set(-2.35, 0, .42);
    if (durum === 'gel') { const s = Math.min(1, e / 1.7); kim.position.set(ara(.9, 0, yumusak(s)), 0, ara(-11, 0, 1 - (1 - s) ** 1.7)); kim.rotation.y = ara(-.12, 0, s); if (s < 1) yuru(11, .7); else { durum = 'sor'; t0 = t; } }
    if (durum === 'sor') { kim.position.set(0, 0, 0); kim.rotation.y = Math.sin(e * .9) * .07; const n = Math.sin(e * 2.4); g.scale.set(1 - n * .008, 1 + n * .012, 1); u.sagKol.rotation.z = .42 + Math.sin(e * 1.7) * .09; if (konusuyor) { g.rotation.z = Math.sin(e * 5) * .035; u.solKol.rotation.set(-1.15 + Math.sin(e * 6) * .3, 0, -.35); } }
    if (durum === 'dogru') {
      if (e < 1.05) { const s = e / 1.05, h = Math.abs(Math.sin(s * Math.PI * 2)); kim.position.y = h * .55; g.scale.set(1.05 - h * .09, .93 + h * .12, 1); kim.rotation.y = s > .5 ? yumusak((s - .5) * 2) * Math.PI * 2 : 0; u.solKol.rotation.set(-2.7, 0, -.4); u.sagKol.rotation.set(-2.7, 0, .4); }
      else { const s = Math.min(1, (e - 1.05) / 1.7); kim.position.set(ara(0, 3.4, s * s), 0, ara(0, 6.4, s)); kim.rotation.y = ara(0, .55, s * 3); yuru(12, .75); if (s === 1) kim.visible = false; }
    }
    if (durum === 'yanlis') {
      if (e < 1.1) { kim.rotation.y = Math.sin(e * 15) * .3 * (1 - e / 1.1); g.scale.set(1.03, .95, 1); u.solKol.rotation.set(-.5, 0, -.9); u.sagKol.rotation.set(-.7, 0, .5); }
      else { const s = Math.min(1, (e - 1.1) / 2.4); kim.rotation.y = ara(0, Math.PI, s * 5); g.rotation.x = .13; u.sagKol.rotation.set(-.2, 0, .3); if (s > .2) { kim.position.z = ara(0, -11, (s - .2) / .8); yuru(8, .5); } if (s === 1) kim.visible = false; }
    }
    // Yüz: göz kırpma, bakış, konuşan ağız
    const kirp = (t % 3.7) < .13 ? .08 : 1, uzgun = durum === 'yanlis'; for (const z of u.gozler) { z.scale.y = kirp * (uzgun ? .7 : 1); z.userData.bebek.position.set(durum === 'sor' && !konusuyor ? Math.sin(t * .7) * .025 : 0, uzgun ? -.035 : -.01, 0); }
    const ag = u.agiz.userData; ag.acik.visible = konusuyor && durum !== 'yanlis' || durum === 'dogru' && e < 1.1; ag.gulus.visible = !ag.acik.visible; ag.acik.scale.y = durum === 'dogru' ? .8 : .25 + Math.abs(Math.sin(t * 13)) * .6; ag.gulus.rotation.z = uzgun ? Math.PI * .14 : Math.PI * 1.14; ag.gulus.position.y = uzgun ? -.1 : .09;
    for (const [tur, p] of u.ek) { if (tur === 'sarkac') p.rotation.z = Math.sin(t * 3) * .22; if (tur === 'kuyruk') p.rotation.z = Math.sin(t * (uzgun ? 2 : 14)) * (uzgun ? .1 : .5); if (tur === 'kulak') p.rotation.x = Math.sin(t * 6) * (durum === 'gel' ? .16 : .03); }
  }
  function ciz(dt) {
    t += dt; if (Math.abs(vakit - hedefVakit) > .001) { vakit = azalt ? hedefVakit : ara(vakit, hedefVakit, dt * 1.4); goguBoya(); }
    if (kim) durus(t - t0);
    const acilsin = durum === 'dogru' && t - t0 > .75 && t - t0 < 2.9 ? 1 : 0; bariyer = azalt ? (durum === 'dogru' ? 1 : 0) : ara(bariyer, acilsin, dt * 6); kol.rotation.z = bariyer * 1.35;
    gemi.position.y = Math.sin(t * .8) * .08; gemi.position.x = 5 - (t * .06) % 9;
    const ks = t - konfetiT; konfeti.visible = ks < 2.2; if (konfeti.visible) { for (let i = 0; i < KN; i++) { const p = uc[i]; o.position.set(p[0] * ks, 1.9 + p[1] * ks - 3.4 * ks * ks, .6 + p[2] * ks); o.rotation.set(ks * p[3], ks * p[4], i); o.updateMatrix(); konfeti.setMatrixAt(i, o.matrix); } konfeti.instanceMatrix.needsUpdate = true; }
    cizer.render(sahne, kamera);
  }
  let son = 0; const dongu = z => { if (!acik) return; kare = requestAnimationFrame(dongu); const dt = Math.min(.05, (z - son) / 1000 || 0); son = z; if (!document.hidden) ciz(dt); };
  const duragan = () => { if (azalt && acik) ciz(.0001); };
  const olc = () => { const g = kap.clientWidth, y = kap.clientHeight; if (!g || !y) return; cizer.setSize(g, y); kamera.aspect = g / y; const dar = Math.max(0, 1.5 - kamera.aspect); kamera.position.set(0, 1.95, 7 + dar * 2.2); kamera.lookAt(0, 1.2, 0); kamera.updateProjectionMatrix(); if (azalt) duragan(); };
  const izle = new ResizeObserver(olc); izle.observe(kap); goguBoya(); olc(); if (!azalt) kare = requestAnimationFrame(dongu);

  return {
    /** Yeni maskot yoldan gelir ve saniye kadar konuşur. */
    gel(ad, saniye = 2.4) { if (kim) kim.visible = false; kim = hazir[ad] ??= MASKOTLAR[ad](); if (!kim.parent) sahne.add(kim); kim.visible = true; kim.rotation.set(0, 0, 0); durum = azalt ? 'sor' : 'gel'; t0 = t; konusSon = azalt ? 0 : t + 1.5 + saniye; isikRenk(0xf0c674); duragan(); },
    tepki(dogru) { if (!kim) return; kim.position.set(0, 0, 0); durum = azalt ? 'sor' : dogru ? 'dogru' : 'yanlis'; t0 = t; konusSon = 0; isikRenk(dogru ? 0x4fbf6b : 0xd6453b); if (dogru && !azalt) { konfetiT = t; for (let i = 0; i < KN; i++) uc[i] = [(Math.random() - .5) * 5, 2 + Math.random() * 3.4, (Math.random() - .3) * 3, Math.random() * 9, Math.random() * 9]; } duragan(); },
    /** 0 sabah, 1 gece. */
    vakit(v) { hedefVakit = Math.min(1, Math.max(0, v)); duragan(); },
    kapat() { acik = false; cancelAnimationFrame(kare); izle.disconnect(); sahne.traverse(x => { x.geometry?.dispose(); x.material?.dispose(); }); gokDoku.dispose(); cizer.dispose(); cizer.forceContextLoss(); cizer.domElement.remove(); },
  };
}
