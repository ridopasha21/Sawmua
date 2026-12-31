// Görüntü önceden çizilir (scripts/acilis). Cihaz tek akış çözer.
// Son plandaki vektör logo her çözünürlükte net kalır.
import { sahneOynar } from './modules/animasyon.js';

const og = (tag, at) => Object.assign(document.createElement(tag), at);
const kok = document.documentElement;
const FINAL = 7.95; // saniye, uçak yazı alanından çıktığında
let acik = false;

// Düşük donanım veya belirsiz mobil donanım filmi iptal etmez.
function kaynak(video, dikey) {
  if (navigator.connection?.saveData) return null;
  const vp9 = video.canPlayType('video/webm; codecs="vp9"');
  const h264 = video.canPlayType('video/mp4; codecs="avc1.64001E"');
  const hafif = !vp9 || ['slow-2g', '2g', '3g'].includes(navigator.connection?.effectiveType)
    || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2
    || (matchMedia('(pointer: coarse)').matches && navigator.deviceMemory == null);
  const ad = dikey ? 'dikey' : 'yatay';
  if (hafif && h264) return './assets/acilis/' + ad + '-hafif.mp4';
  if (vp9) return './assets/acilis/' + ad + '.webm';
  return h264 ? './assets/acilis/' + ad + '-hafif.mp4' : null;
}

export function oynat({ kapat }) {
  kok.classList.remove('acilis');
  if (acik || !sahneOynar() || document.hidden) return;
  const kutu = og('div', { className: 'yolculuk' });
  const video = og('video', { muted: true, defaultMuted: true, playsInline: true, disablePictureInPicture: true, ariaHidden: 'true' });
  const marka = og('div', { className: 'yolculuk-marka', ariaHidden: 'true' });
  marka.append(og('img', { src: './assets/marka/logo-koyu.svg', alt: 'sawmua' }));
  const tuslar = og('div', { className: 'yolculuk-tuslar' });
  const sus = og('button', { type: 'button', textContent: 'Animasyonları kapat' });
  const gec = og('button', { type: 'button', textContent: 'Geç' });
  gec.setAttribute('aria-label', 'Açılış animasyonunu geç');
  tuslar.append(sus, gec);
  kutu.append(video, marka, tuslar);

  const dinleyici = new AbortController();
  const { signal } = dinleyici;
  let bekle, son, ilerleme = 0;
  function bitir(hizli = true) {
    if (signal.aborted) return;
    dinleyici.abort();
    clearTimeout(bekle);
    clearTimeout(son);
    acik = false;
    video.pause();
    if (kutu.contains(document.activeElement)) document.querySelector('.animasyon-tusu')?.focus({ preventScroll: true });
    kutu.inert = true;
    kutu.classList.add('bitti');
    if (hizli) kutu.classList.add('atlandi');
    setTimeout(() => {
      kutu.remove();
      video.removeAttribute('src');
      video.load();
    }, hizli ? 150 : 580);
  }
  const atla = () => bitir();
  function baslik() { kutu.classList.add('final'); }
  function kisa() {
    if (signal.aborted || kutu.classList.contains('kisa')) return;
    clearTimeout(bekle);
    clearTimeout(son);
    kutu.classList.add('kisa');
    video.pause();
    video.removeAttribute('src');
    video.load();
    baslik();
    son = setTimeout(() => bitir(false), 1250);
  }
  kutu.addEventListener('click', e => {
    if (e.target === sus) kapat();
    atla();
  }, { signal });
  addEventListener('keydown', e => {
    if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
    if ([' ', 'Enter'].includes(e.key)) {
      if (tuslar.contains(e.target)) return;
      e.preventDefault();
    }
    atla();
  }, { signal });
  addEventListener('wheel', atla, { passive: true, signal });
  addEventListener('touchmove', atla, { passive: true, signal });
  addEventListener('pagehide', atla, { signal });
  document.addEventListener('visibilitychange', atla, { signal });
  matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', atla, { signal });
  addEventListener('animasyon-tercihi', () => { if (!sahneOynar()) atla(); }, { signal });

  acik = true;
  document.body.append(kutu);
  const dikey = innerWidth < innerHeight * 1.22;
  kutu.classList.toggle('dikey', dikey);
  const secilen = kaynak(video, dikey);
  if (!secilen) return kisa();

  // Kısa tamponlama filmi kesmez. Zaman gerçekten ilerlemezse güvenli çıkış.
  function izleIlerleme() {
    if (signal.aborted || kutu.classList.contains('kisa')) return;
    clearTimeout(bekle);
    const t = video.currentTime;
    bekle = setTimeout(() => {
      if (video.currentTime > t + .03) izleIlerleme();
      else kisa();
    }, 5000);
  }
  video.addEventListener('playing', izleIlerleme, { signal });
  // timeupdate seyrek gelebilir. Yalnız logo yaklaşırken ekrana gelen kareyi izle.
  let kare;
  function izle(_, { mediaTime }) {
    if (signal.aborted || kutu.classList.contains('final')) return;
    if (mediaTime >= FINAL) baslik();
    else kare = video.requestVideoFrameCallback(izle);
  }
  signal.addEventListener('abort', () => {
    if (kare !== undefined) video.cancelVideoFrameCallback(kare);
  });
  video.addEventListener('timeupdate', () => {
    if (video.currentTime >= FINAL) baslik();
    else if (video.currentTime > FINAL - 1 && kare === undefined && video.requestVideoFrameCallback) {
      kare = video.requestVideoFrameCallback(izle);
    }
    if (video.currentTime > ilerleme + .03) {
      ilerleme = video.currentTime;
      izleIlerleme();
    }
  }, { signal });
  video.addEventListener('ended', () => bitir(false), { signal });
  video.addEventListener('error', kisa, { signal });
  izleIlerleme();
  son = setTimeout(atla, 22000); // Başlangıç ve kısa tamponlamalar dahil mutlak sınır.
  video.src = secilen;
  video.play().catch(kisa);
}
