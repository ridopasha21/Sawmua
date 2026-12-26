// Açılış sahnesinin ekranı: tam ekran çizer, sonunda tanecikleri sayfadaki yazı ve kartların yerine götürüp kendini kaldırır.
// WebGL2 yoksa hiçbir şey yapmaz. Dokununca, tuşa basınca ya da kaydırınca sahne olduğu yerden sayfaya dönüşür.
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
  const gok = program(Y.GOK_VS, Y.GOK_FS), yer = program(Y.YER_VS, Y.TANE_FS), tasit = program(Y.TASIT_VS, Y.TANE_FS), govde = program(Y.AG_VS, Y.AG_FS);
  const tohum = tampon(Y.tohumlar()), zemin = tampon(Y.yerTanecikleri()), sekiller = [];
  let yerler = null;
  const bos = gl.createVertexArray(), yerDizi = gl.createVertexArray(), tasitDizi = gl.createVertexArray();
  gl.bindVertexArray(yerDizi); bagla(0, zemin);
  // Gövde tamponu: yer (3 sayı), teker merkezi (2 sayı), yön ve malzeme (4 küçük tam sayı)
  const yukle = ({ d, ag, govde, kutu }) => {
    const dizi = gl.createVertexArray(), toz = tampon(d); gl.bindVertexArray(dizi);
    const b = tampon(ag); bagla(0, b, 3, 24); bagla(1, b, 2, 24, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.BYTE, false, 24, 20);
    return { dizi, toz, govde, kutu };
  };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [ad, d] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, ad, d);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([150, 148, 136, 255])); gl.generateMipmap(gl.TEXTURE_2D);
  return {
    sekil: (i, hazir) => sekiller[i] ??= yukle(hazir ?? Y.sekil(i)),
    ay(resim) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, resim); gl.generateMipmap(gl.TEXTURE_2D); },
    hedef(d) { gl.bindVertexArray(tasitDizi); gl.deleteBuffer(yerler); yerler = tampon(d); bagla(5, yerler, 2, 20); bagla(6, yerler, 3, 20, 8); },
    ciz(durum, olcek) {
      const en = Math.max(1, Math.round(tuval.clientWidth * olcek)), boy = Math.max(1, Math.round(tuval.clientHeight * olcek));
      if (tuval.width !== en || tuval.height !== boy) { tuval.width = en; tuval.height = boy; }
      const k = Y.kare({ ...durum, en, boy, nokta: 1.55 * olcek }), { a, b, m, son } = durum, A = this.sekil(a), B = this.sekil(b);
      const parca = (s, bas, adet, ek, uAyna) => { gl.bindVertexArray(s.dizi); ver(govde, { ...k, ...ek, uAyna }); gl.drawArrays(gl.TRIANGLES, bas, adet); };
      const govdeler = ayna => {
        if (a !== b || !m) parca(A, 0, A.govde, k.agA, ayna);
        if (m) parca(B, 0, B.govde, k.agB, ayna);
        parca(A, A.govde, A.kutu, k.agK, ayna);
      };
      gl.viewport(0, 0, en, boy);
      gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(bos); ver(gok, k); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (son < .85) {
        if (k.yansima > .02 && son < .3) {   // yansıma: önce derinlik, sonra renk; arka yüzler üst üste binmesin
          gl.colorMask(false, false, false, false); govdeler(k.yansima); gl.colorMask(true, true, true, true);
          gl.depthFunc(gl.LEQUAL); govdeler(k.yansima); gl.depthFunc(gl.LESS);
        }
        govdeler(0);
      }
      gl.depthMask(false);
      if (son < .5) { gl.bindVertexArray(yerDizi); ver(yer, k); gl.drawArrays(gl.POINTS, 0, Y.YER + Y.YILDIZ); }
      gl.bindVertexArray(tasitDizi);
      bagla(0, A.toz, 4, 32); bagla(1, A.toz, 4, 32, 16); bagla(2, B.toz, 4, 32); bagla(3, B.toz, 4, 32, 16); bagla(4, tohum);
      ver(tasit, k); gl.drawArrays(gl.POINTS, 0, Y.TANE);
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
  const kapali = e => e.closest('details:not([open])>:not(summary)');   // kapalı bölümün içi yer kaplar ama görünmez
  const gorunen = r => r.width > 0 && r.bottom > 0 && r.top < boy && r.right > 0 && r.left < en;
  const yazi = kokler => katman(c => {
    const oku = document.createRange();
    for (const k of kokler) for (let gez = document.createTreeWalker(k, NodeFilter.SHOW_TEXT), n; (n = gez.nextNode());) {
      if (!n.data.trim() || kapali(n.parentElement) || !n.parentElement.getClientRects().length || !gorunen(n.parentElement.getBoundingClientRect())) continue;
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
      const r = e.getBoundingClientRect(); if (kapali(e) || !e.getClientRects().length || !gorunen(r)) continue;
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

/** kapat: ziyaretçi animasyonları buradan kapatırsa çağrılır. */
export function oynat({ kapat: animasyonlariKapat } = {}) {
  if (acik) return false;
  const tuval = og('canvas', { ariaHidden: 'true' }), gl = tuval.getContext('webgl2', { alpha: false, antialias: true, depth: true });
  if (!gl) { kok.classList.remove('acilis'); return false; }
  acik = true;
  const kutu = og('div', { className: 'yolculuk' }), gec = og('button', { type: 'button', textContent: 'Geç' });
  gec.setAttribute('aria-label', 'Açılış animasyonunu geç');
  const sus = og('button', { type: 'button', textContent: 'Animasyonları kapat' }), tuslar = og('div', { className: 'yolculuk-tuslar' }); tuslar.append(sus, gec); if (!animasyonlariKapat) sus.remove();
  kutu.append(tuval, tuslar);
  let sahne, isci, t = 0, kay = 0, son = 0, sonHizi = 0, once = 0, olcek = Math.min(devicePixelRatio || 1, 2), yavas = 0, zemin = [0, 0, 0], cerceve = 0, bitti = false, yeniDuzen = false, olcu = '';
  // Sayfanın yerleşimi önceden ölçülür; dokunulduğu anda hesap beklenmez.
  const ekran = () => innerWidth + 'x' + innerHeight + ' ' + document.body.offsetWidth + 'x' + document.body.offsetHeight + ' ' + scrollY;
  const olc = () => { yeniDuzen = false; olcu = ekran(); zemin = sayilar(getComputedStyle(document.body).backgroundColor).slice(0, 3).map(v => v / 255); sahne.hedef(hedefler()); };
  const izle = new ResizeObserver(() => { yeniDuzen = ekran() !== olcu; });
  const kapat = () => {
    if (bitti) return; bitti = true;
    cancelAnimationFrame(cerceve); izle.disconnect(); isci?.terminate(); removeEventListener('keydown', atla); removeEventListener('wheel', atla);
    kok.classList.remove('acilis', 'acilis-canli'); kutu.classList.add('bitti');
    setTimeout(() => { kutu.remove(); sahne?.birak(); acik = false; }, 750);
  };
  function sayfayaDon(sure) {
    if (sonHizi) { sonHizi = Math.max(sonHizi, 1 / sure); return; }
    sonHizi = 1 / sure; tuslar.inert = true;
    kok.classList.remove('acilis-canli'); kutu.classList.add('donuyor');   // sayfa bu andan sonra dokunulabilir
    if (ekran() !== olcu) olc();
  }
  function atla(e) { if (e?.type === 'keydown' && ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; sayfayaDon(Y.DOKUN); }
  function dongu(simdi) {
    const gecen = once ? (simdi - once) / 1000 : 0, s = Math.min(.05, gecen); once = simdi;
    // Düşük güç modunda telefon saniyede 30 kare verir; bu yavaşlık sayılmaz. Cihaz yetişemiyorsa önce çözünürlük düşer, o da yetmezse sahne erkenden sayfaya döner.
    yavas = gecen > (olcek > 1 ? .042 : .09) && gecen < 1 ? yavas + 1 : Math.max(0, yavas - 1);
    if (yavas > 24) { yavas = 0; if (olcek > 1) olcek = Math.max(1, olcek - .5); else if (!sonHizi) sayfayaDon(Y.DOKUN); }
    t += s; const d = Y.an(t); kay += s * Y.hiz(d.a, d.b, d.m);
    if (!sonHizi && t >= Y.SAYFA) sayfayaDon(Y.SON);
    son = Math.min(1, son + Math.min(.15, gecen) * sonHizi);
    if (yeniDuzen && !sonHizi && d.a === d.b && !d.m) olc();   // taşıt dururken; dönüşüm takılmaz
    sahne.ciz({ ...d, t, kay, son, zemin }, olcek);
    if (son >= 1) return kapat();
    cerceve = requestAnimationFrame(dongu);
  }
  document.body.append(kutu);
  try { sahne = cizici(tuval, gl); sahne.sekil(0); olc(); sahne.ciz({ ...Y.an(0), t: 0, kay: 0, son: 0, zemin }, olcek); } catch (e) { console.warn(e.message); kapat(); return false; }
  // Sıradaki taşıtlar arka planda hazırlanır; gelmezse çizim sırasında burada yapılır.
  try { isci = new Worker(new URL('./modules/yolculuk-isci.js', import.meta.url), { type: 'module' }); isci.onerror = () => {}; isci.onmessage = ({ data: [i, s] }) => { if (!bitti) sahne.sekil(i, s); }; isci.postMessage([1, 2, 3]); } catch {}
  izle.observe(document.body);
  kok.classList.add('acilis-canli'); kok.classList.remove('acilis');
  tuval.addEventListener('webglcontextlost', kapat, { once: true });
  tuval.addEventListener('click', atla); gec.addEventListener('click', atla); sus.addEventListener('click', () => { animasyonlariKapat(); kapat(); }); addEventListener('keydown', atla); addEventListener('wheel', atla, { passive: true });
  const ay = new Image(); ay.src = new URL('./ay.webp', import.meta.url).href;
  Promise.race([ay.decode().then(() => sahne.ay(ay)).catch(() => {}), new Promise(r => setTimeout(r, 500))]).then(() => { cerceve = requestAnimationFrame(dongu); });
  return true;
}
