// Ana sayfa başlığındaki yolculuk sahnesinin ekranı: WebGL2 çizimi, dokunma ve tam ekran.
// Hareketi azalt açıksa ya da WebGL2 yoksa hiç yüklenmez; yerinde yolculuk.webp durur.
import * as Y from './modules/yolculuk.js';

const kok = document.getElementById('yolculuk'), tuslar = kok.querySelector('.yol-tus'), secim = kok.querySelector('.yol-secim');
const tus = ad => kok.querySelector(`[data-yol="${ad}"]`);
const DONUSUM = 3.4, BEKLE = 5.5;   // saniye
const tuval = document.createElement('canvas');
tuval.setAttribute('role', 'img');
tuval.setAttribute('aria-label', 'Işık taneciklerinden bir çekici; altın renkli yük kutusu sırayla gemiye, uçağa ve trene geçer.');
const gl = tuval.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });

function program(vs, fs) {
  const p = gl.createProgram();
  for (const [tur, kaynak] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(tur); gl.shaderSource(s, kaynak); gl.compileShader(s); gl.attachShader(p, s); }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Sahne derlenemedi: ' + gl.getProgramInfoLog(p));
  const yer = {};
  for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const u = gl.getActiveUniform(p, i); yer[u.name] = [gl.getUniformLocation(p, u.name), u.type]; }
  return { p, yer };
}
function ver({ p, yer }, sayilar) {
  gl.useProgram(p);
  for (const ad in yer) {
    const v = sayilar[ad], [l, tur] = yer[ad];
    if (tur === gl.FLOAT) gl.uniform1f(l, v); else if (tur === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v);
    else gl[tur === gl.FLOAT_VEC2 ? 'uniform2fv' : tur === gl.FLOAT_VEC3 ? 'uniform3fv' : 'uniform4fv'](l, v);
  }
}
const tampon = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
function bagla(sira, b, adim = 16, bas = 0) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(sira); gl.vertexAttribPointer(sira, 4, gl.FLOAT, false, adim, bas); }

function baslat() {
  const gok = program(Y.GOK_VS, Y.GOK_FS), yer = program(Y.YER_VS, Y.TANE_FS), tasit = program(Y.TASIT_VS, Y.TANE_FS);
  const tohum = tampon(Y.tohumlar()), zemin = tampon(Y.yerTanecikleri()), sekiller = [];
  const sekil = i => sekiller[i] ??= tampon(Y.sekil(i));
  sekil(0);
  const bos = gl.createVertexArray(), yerDizi = gl.createVertexArray(), tasitDizi = gl.createVertexArray();
  gl.bindVertexArray(yerDizi); bagla(0, zemin);

  let basili = null, a = 0, b = 0, m = 0, t = 0, kay = 0, bekle = 0, siradaki = -1, donus = 0, egim = 0, hizX = 0;
  let durgun = false, gorunur = true, tam = false, cerceve = 0, once = 0, suruyor = false, olcek = Math.min(devicePixelRatio || 1, 2), yavas = 0;

  function ciz() {
    const en = Math.max(1, Math.round(tuval.clientWidth * olcek)), boy = Math.max(1, Math.round(tuval.clientHeight * olcek));
    if (tuval.width !== en || tuval.height !== boy) { tuval.width = en; tuval.height = boy; }
    const genis = !tam && en / boy > 2.6;
    const k = Y.kare({ t, a, b, m, kay, en, boy, donus, egim, sag: genis ? .42 : 0, asagi: tam ? 0 : -.06 });
    gl.viewport(0, 0, en, boy);
    gl.disable(gl.BLEND); gl.bindVertexArray(bos); ver(gok, k); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(yerDizi); ver(yer, k); gl.drawArrays(gl.POINTS, 0, Y.YER + Y.YILDIZ);
    gl.bindVertexArray(tasitDizi);
    bagla(0, sekil(a), 32); bagla(1, sekil(a), 32, 16); bagla(2, sekil(b), 32); bagla(3, sekil(b), 32, 16); bagla(4, tohum);
    const kat = (uAyna, uDolgu) => { ver(tasit, { ...k, uAyna, uDolgu }); gl.drawArrays(gl.POINTS, 0, Y.TANE); };
    if (k.yansima > .02) kat(k.yansima, 0);
    kat(0, 1); kat(0, 0);
  }
  const isaretle = i => { for (const d of secim.children) d.setAttribute('aria-pressed', Number(d.dataset.tasit) === i); };
  function gec(i) {
    if (a !== b) { siradaki = i; isaretle(i); return; }   // dönüşüm sürerken seçilen, bitince oynar
    if (i === a) return;
    b = i; m = 0; isaretle(i); uyan();
  }
  function ilerle(s) {
    t += s; kay += s * Y.hiz(a, b, m);
    if (a !== b) {
      m += s / DONUSUM;
      if (m >= 1) { a = b; m = 0; bekle = 0; if (siradaki >= 0) { const i = siradaki; siradaki = -1; gec(i); } }
    } else if (!durgun) {
      bekle += s; sekil((a + 1) % 4);
      if (bekle > BEKLE) gec((a + 1) % 4);
    }
    if (!basili) { donus += hizX * s; hizX *= Math.exp(-s * 2.5); const geri = Math.exp(-s * .5); donus *= geri; egim *= geri; }
  }
  function dongu(simdi) {
    cerceve = 0;
    const gecen = (simdi - once) / 1000, s = Math.min(.05, gecen); once = simdi;
    // Cihaz yetişemiyorsa önce çözünürlük düşer, o da yetmezse sahne durur (düğmeyle yeniden oynar).
    yavas = gecen > (olcek > 1 ? .026 : .07) && gecen < 1 ? yavas + 1 : Math.max(0, yavas - 1);
    if (yavas > 40) { yavas = 0; if (olcek > 1) olcek = Math.max(1, olcek - .5); else durdur(true); }
    ilerle(s); ciz(); uyan();
  }
  // Ekranda değilken, sekme gizliyken ve durdurulmuşken kare çizilmez.
  function uyan() {
    const calis = (tam || gorunur) && !document.hidden && (!durgun || a !== b || basili);
    if (calis && !cerceve) { if (!suruyor) once = performance.now(); cerceve = requestAnimationFrame(dongu); }
    suruyor = calis;
    if (!calis && cerceve) { cancelAnimationFrame(cerceve); cerceve = 0; }
  }

    tuval.addEventListener('pointerdown', e => { if (e.button) return; basili = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; hizX = 0; tuval.setPointerCapture(e.pointerId); uyan(); });
  tuval.addEventListener('pointermove', e => {
    if (!basili) return;
    const dx = (e.clientX - basili.x) / 170;
    donus -= dx; hizX = -dx * 30; if (tam) egim = Math.min(.9, Math.max(-.08, egim + (e.clientY - basili.y) / 260));
    basili.x = e.clientX; basili.y = e.clientY;
  });
  tuval.addEventListener('pointerup', e => { if (!basili) return; const dokunus = Math.hypot(e.clientX - basili.x0, e.clientY - basili.y0) < 8; basili = null; if (dokunus) gec(((siradaki >= 0 ? siradaki : b) + 1) % 4); uyan(); });
  tuval.addEventListener('pointercancel', () => { basili = null; uyan(); });

  function durdur(d) { durgun = d; tus('durdur').setAttribute('aria-label', d ? 'Animasyonu oynat' : 'Animasyonu durdur'); kok.classList.toggle('durgun', d); uyan(); }
  tus('durdur').addEventListener('click', () => durdur(!durgun));
  function buyut(d) {
    if (tam === d) return;
    tam = d; kok.classList.toggle('tam', d); document.documentElement.classList.toggle('yol-acik', d); secim.hidden = !d;
    tus('buyut').setAttribute('aria-label', d ? 'Tam ekranı kapat' : 'Tam ekran aç');
    // Açıkken arkadaki sayfaya odak gitmesin.
    for (const e of [...document.body.children, ...kok.parentElement.children]) if (e !== kok && !e.contains(kok)) e.inert = d;
    egim = 0; ciz(); uyan();
  }
  tus('buyut').addEventListener('click', () => buyut(!tam));
  addEventListener('keydown', e => { if (e.key === 'Escape' && tam) { buyut(false); tus('buyut').focus(); } });
  secim.addEventListener('click', e => { const d = e.target.closest('[data-tasit]'); if (d) gec(Number(d.dataset.tasit)); });
  document.addEventListener('visibilitychange', uyan);
  new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; uyan(); }).observe(kok);
  new ResizeObserver(() => { if (!cerceve) ciz(); }).observe(tuval);
  tuval.addEventListener('webglcontextlost', () => { buyut(false); gorunur = false; durgun = true; uyan(); kok.classList.remove('canli'); tuslar.hidden = true; });

  kok.prepend(tuval); isaretle(0); ciz(); tuslar.hidden = false;
  requestAnimationFrame(() => { kok.classList.add('canli'); uyan(); });
  return { buyut };
}

export const sahne = gl ? baslat() : null;
