// Açılış sahnesinin ekranı: tam ekran çizer, sonunda tanecikleri sayfadaki yazı ve kartların yerine götürüp kendini kaldırır.
// WebGL2 yoksa hiçbir şey yapmaz; dokunma, tuş ve kaydırma sahneyi geçer.
import * as Y from './modules/yolculuk.js';

const kok = document.documentElement;
const og = (tag, at) => Object.assign(document.createElement(tag), at);
let acik = false;

function cizici(tuval, gl) {
  const program = (vs, fs) => {
    const p = gl.createProgram(), yer = {};
    for (const [tur, kaynak] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(tur); gl.shaderSource(s, kaynak); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Sahne derlenemedi: ' + gl.getProgramInfoLog(p));
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const u = gl.getActiveUniform(p, i); yer[u.name] = [gl.getUniformLocation(p, u.name), u.type]; }
    return { p, yer };
  };
  const yaz = { [gl.FLOAT]: 'uniform1f', [gl.FLOAT_VEC2]: 'uniform2fv', [gl.FLOAT_VEC3]: 'uniform3fv', [gl.FLOAT_VEC4]: 'uniform4fv' };
  const ver = ({ p, yer }, k) => {
    gl.useProgram(p);
    for (const ad in yer) { const [l, tur] = yer[ad]; if (tur === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, k[ad]); else if (yaz[tur]) gl[yaz[tur]](l, k[ad]); }   // doku hep 0. birimde
  };
  const tampon = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const bagla = (sira, b, boy = 4, adim = 16, bas = 0) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(sira); gl.vertexAttribPointer(sira, boy, gl.FLOAT, false, adim, bas); };
  const gok = program(Y.GOK_VS, Y.GOK_FS), yer = program(Y.YER_VS, Y.TANE_FS), tasit = program(Y.TASIT_VS, Y.TANE_FS);
  const tohum = tampon(Y.tohumlar()), zemin = tampon(Y.yerTanecikleri()), sekiller = [];
  const bos = gl.createVertexArray(), yerDizi = gl.createVertexArray(), tasitDizi = gl.createVertexArray();
  gl.bindVertexArray(yerDizi); bagla(0, zemin);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [ad, d] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, ad, d);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([150, 148, 136, 255])); gl.generateMipmap(gl.TEXTURE_2D);
  return {
    sekil: i => sekiller[i] ??= tampon(Y.sekil(i)),
    ay(resim) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, resim); gl.generateMipmap(gl.TEXTURE_2D); },
    hedef(d) { gl.bindVertexArray(tasitDizi); const b = tampon(d); bagla(5, b, 2, 20); bagla(6, b, 3, 20, 8); },
    ciz(durum, olcek) {
      const en = Math.max(1, Math.round(tuval.clientWidth * olcek)), boy = Math.max(1, Math.round(tuval.clientHeight * olcek));
      if (tuval.width !== en || tuval.height !== boy) { tuval.width = en; tuval.height = boy; }
      const k = Y.kare({ ...durum, en, boy, nokta: 1.55 * olcek }), { a, b, son } = durum;
      gl.viewport(0, 0, en, boy);
      gl.disable(gl.BLEND); gl.bindVertexArray(bos); ver(gok, k); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (son < .4) { gl.bindVertexArray(yerDizi); ver(yer, k); gl.drawArrays(gl.POINTS, 0, Y.YER + Y.YILDIZ); }
      gl.bindVertexArray(tasitDizi);
      bagla(0, this.sekil(a), 4, 32); bagla(1, this.sekil(a), 4, 32, 16); bagla(2, this.sekil(b), 4, 32); bagla(3, this.sekil(b), 4, 32, 16); bagla(4, tohum);
      const kat = (uAyna, uDolgu) => { ver(tasit, { ...k, uAyna, uDolgu }); gl.drawArrays(gl.POINTS, 0, Y.TANE); };
      if (!son) { if (k.yansima > .02) kat(k.yansima, 0); kat(0, 1); }
      kat(0, 0);
    },
    birak() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

const sayilar = renk => (renk.match(/[\d.]+/g) ?? [0, 0, 0]).map(Number);
/** Görünen yazıların ve kutuların taneciklere düşen yeri ve rengi: x, y (-1..1), kırmızı, yeşil, mavi. */
function hedefler() {
  const en = innerWidth, boy = innerHeight, d = new Float32Array(Y.TANE * 5);
  const katman = ciz => {
    const c = og('canvas', { width: en, height: boy }).getContext('2d', { willReadFrequently: true }); ciz(c);
    const p = c.getImageData(0, 0, en, boy).data, yer = [];
    for (let i = 3; i < p.length; i += 4) if (p[i] > 100) yer.push(i - 3);
    return { p, yer };
  };
  const gorunen = r => r.width > 0 && r.bottom > 0 && r.top < boy && r.right > 0 && r.left < en;
  const yazi = kokler => katman(c => {
    const oku = document.createRange();
    for (const k of kokler) for (let gez = document.createTreeWalker(k, NodeFilter.SHOW_TEXT), n; (n = gez.nextNode());) {
      if (!n.data.trim() || !n.parentElement.getClientRects().length || !gorunen(n.parentElement.getBoundingClientRect())) continue;
      const s = getComputedStyle(n.parentElement); if (s.visibility === 'hidden' || s.opacity === '0') continue;
      c.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; c.fillStyle = s.color;
      for (const w of n.data.matchAll(/\S+/g)) {
        oku.setStart(n, w.index); oku.setEnd(n, w.index + w[0].length);
        const r = oku.getBoundingClientRect(); if (!gorunen(r)) continue;
        const o = c.measureText(w[0]);
        c.fillText(s.textTransform === 'uppercase' ? w[0].toLocaleUpperCase('tr') : w[0], r.left, r.top + (r.height + o.fontBoundingBoxAscent - o.fontBoundingBoxDescent) / 2);
      }
    }
  });
  const baslik = document.querySelector('.hero h1');
  const metin = yazi(document.querySelectorAll('.sidebar,.topbar,.home-section,.masa-giris,.mobile-nav,.arac-cevrimdisi'));
  const kutu = katman(c => {
    for (const e of document.querySelectorAll('.sidebar,.mobile-nav,.panel,.masa-giris,.mark,.theme-control,.masa-giris input,.masa-giris button,.ikon')) {
      const r = e.getBoundingClientRect(); if (!e.getClientRects().length || !gorunen(r)) continue;
      const s = getComputedStyle(e), ikon = e.matches('.ikon');
      c.strokeStyle = ikon ? s.color : parseFloat(s.borderTopWidth) ? s.borderTopColor : s.backgroundColor; c.lineWidth = ikon ? 2 : 1.5;
      c.beginPath(); c.roundRect(r.left + .5, r.top + .5, r.width - 1, r.height - 1, ikon ? r.width / 2 : parseFloat(s.borderTopLeftRadius) || 0); c.stroke();
    }
  });
  const ad = yazi(baslik ? [baslik] : []);
  const koy = (i, { p, yer }) => {
    const j = yer[Math.floor(Math.random() * yer.length)], x = j / 4 % en, y = Math.floor(j / 4 / en);
    d.set([(x + Math.random()) / en * 2 - 1, 1 - (y + Math.random()) / boy * 2, p[j] / 255, p[j + 1] / 255, p[j + 2] / 255], i * 5);
  };
  const sec = (...adaylar) => adaylar.find(k => k.yer.length);
  for (let i = 0; i < Y.TANE; i++) {
    const k = i >= Y.GOVDE ? sec(ad, metin, kutu) : i % 10 < 6 ? sec(metin, kutu) : sec(kutu, metin);   // altın kutu başlığı yazar
    if (k) koy(i, k);
  }
  return d;
}

export function oynat() {
  if (acik) return false;
  const tuval = og('canvas', { ariaHidden: 'true' }), gl = tuval.getContext('webgl2', { alpha: false, antialias: false, depth: false });
  if (!gl) { kok.classList.remove('acilis'); return false; }
  acik = true;
  const kutu = og('div', { className: 'yolculuk' }), gec = og('button', { type: 'button', textContent: 'Geç' });
  gec.setAttribute('aria-label', 'Açılış animasyonunu geç');
  kutu.append(tuval, gec);
  let sahne, t = 0, kay = 0, son = 0, sonHizi = 0, once = 0, olcek = Math.min(devicePixelRatio || 1, 2), yavas = 0, zemin = [0, 0, 0], cerceve = 0, bitti = false;
  const kapat = () => {
    if (bitti) return; bitti = true;
    cancelAnimationFrame(cerceve); removeEventListener('keydown', atla); removeEventListener('wheel', atla);
    kok.classList.remove('acilis', 'acilis-canli'); kutu.classList.add('bitti');
    setTimeout(() => { kutu.remove(); sahne?.birak(); acik = false; }, 500);
  };
  function sayfayaDon(sure) {
    if (sonHizi) { sonHizi = Math.max(sonHizi, 1 / sure); return; }
    sonHizi = 1 / sure; gec.hidden = true;
    kok.classList.remove('acilis-canli'); kutu.classList.add('donuyor');   // sayfa bu andan sonra dokunulabilir
    zemin = sayilar(getComputedStyle(document.body).backgroundColor).slice(0, 3).map(v => v / 255);
    sahne.hedef(hedefler());
  }
  function atla(e) { if (e?.type === 'keydown' && ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; sayfayaDon(1.1); }
  function dongu(simdi) {
    const gecen = once ? (simdi - once) / 1000 : 0, s = Math.min(.05, gecen); once = simdi;
    // Cihaz yetişemiyorsa önce çözünürlük düşer, o da yetmezse sahne doğrudan sayfaya bırakır.
    yavas = gecen > (olcek > 1 ? .026 : .09) && gecen < 1 ? yavas + 1 : Math.max(0, yavas - 1);
    if (yavas > 24) { yavas = 0; if (olcek > 1) olcek = Math.max(1, olcek - .5); else return kapat(); }
    t += s; const d = Y.an(t); kay += s * Y.hiz(d.a, d.b, d.m);
    if (!sonHizi && t >= Y.SAYFA) sayfayaDon(Y.SON);
    son = Math.min(1, son + s * sonHizi);
    if (d.a === d.b && d.a < 3) sahne.sekil(d.a + 1);   // sıradaki taşıt beklerken hazırlanır
    sahne.ciz({ ...d, t, kay, son, zemin }, olcek);
    if (son >= 1) return kapat();
    cerceve = requestAnimationFrame(dongu);
  }
  document.body.append(kutu);
  try { sahne = cizici(tuval, gl); sahne.sekil(0); sahne.hedef(new Float32Array(Y.TANE * 5)); sahne.ciz({ ...Y.an(0), t: 0, kay: 0, son: 0, zemin }, olcek); } catch (e) { console.warn(e.message); kapat(); return false; }
  scrollTo(0, 0);
  kok.classList.add('acilis-canli'); kok.classList.remove('acilis');
  tuval.addEventListener('webglcontextlost', kapat, { once: true });
  tuval.addEventListener('click', atla); gec.addEventListener('click', atla); addEventListener('keydown', atla); addEventListener('wheel', atla, { passive: true });
  const ay = new Image(); ay.src = new URL('./ay.webp', import.meta.url).href;
  Promise.race([ay.decode().then(() => sahne.ay(ay)).catch(() => {}), new Promise(r => setTimeout(r, 500))]).then(() => { cerceve = requestAnimationFrame(dongu); });
  return true;
}
