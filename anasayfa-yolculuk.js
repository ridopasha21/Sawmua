// Görüntü önceden çizilir (scripts/acilis). Cihaz tek akış çözer.
// Son plandaki vektör logo her çözünürlükte net kalır; ana sayfanın metni yerinde kalır.
import { sahneOynar } from './modules/animasyon.js';

const og = (tag, at) => Object.assign(document.createElement(tag), at);
const kok = document.documentElement;
const FINAL = 6.54; // uçaktan sonra kameranın yükselişi ve yumuşak logo açılışı
let acik = false;

function hafif(video) {
  const ag = navigator.connection;
  return ag?.saveData || ['slow-2g', '2g', '3g'].includes(ag?.effectiveType)
    || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2
    || !video.canPlayType('video/webm; codecs="vp9"');
}

export function oynat({ kapat }) {
  kok.classList.remove('acilis');
  if (acik || !sahneOynar() || document.hidden) return;
  const kutu = og('div', { className: 'yolculuk' });
  const video = og('video', { muted: true, playsInline: true, disablePictureInPicture: true, ariaHidden: 'true' });
  const marka = og('div', { className: 'yolculuk-marka', ariaHidden: 'true' });
  // Final bir reklam metni değil, yalın marka imzasıdır.
  marka.append(og('img', { src: './assets/marka/logo-koyu.svg', alt: 'sawmua' }));
  const tuslar = og('div', { className: 'yolculuk-tuslar' });
  const sus = og('button', { type: 'button', textContent: 'Animasyonları kapat' });
  const gec = og('button', { type: 'button', textContent: 'Geç' });
  gec.setAttribute('aria-label', 'Açılış animasyonunu geç');
  tuslar.append(sus, gec);
  kutu.append(video, marka, tuslar);

  const dinleyici = new AbortController();
  const { signal } = dinleyici;
  let bekle, son, finalBasi;
  function bitir(hizli = true) {
    if (signal.aborted) return;
    dinleyici.abort();
    clearTimeout(bekle);
    clearTimeout(son);
    acik = false;
    video.pause();
    if (kutu.contains(document.activeElement)) document.querySelector('.animasyon-tusu').focus({ preventScroll: true });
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
  function baslik() {
    if (signal.aborted || finalBasi !== undefined) return;
    finalBasi = performance.now();
    kutu.classList.add('final');
  }
  function kare(_, bilgi) {
    if (signal.aborted) return;
    if (bilgi.mediaTime >= FINAL) baslik();
    if (!video.ended) video.requestVideoFrameCallback?.(kare);
  }
  function kisa() {
    if (signal.aborted || kutu.classList.contains('kisa')) return;
    clearTimeout(bekle);
    clearTimeout(son);
    video.pause();
    video.removeAttribute('src');
    video.load();
    kutu.classList.add('kisa');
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
  if (hafif(video)) return kisa();

  // Ağ veya kod çözücü durursa ekran beklemez. Film ilerlemeden başlık başlamaz.
  video.addEventListener('playing', () => clearTimeout(bekle), { signal });
  video.addEventListener('waiting', () => {
    clearTimeout(bekle);
    bekle = setTimeout(video.currentTime ? atla : kisa, 900);
  }, { signal });
  video.addEventListener('timeupdate', () => {
    if (video.currentTime >= FINAL) baslik();
    const q = video.getVideoPlaybackQuality?.();
    if (q?.totalVideoFrames >= 48 && q.droppedVideoFrames > q.totalVideoFrames * .4) kisa();
  }, { signal });
  video.addEventListener('ended', () => {
    // Yavaş bir görüntü güncellemesinde logo en son kareye sıkışmasın.
    // Atlama hâlâ anında çalışır; bu tutma yalnızca doğal film bitişindedir.
    baslik();
    clearTimeout(son);
    son = setTimeout(() => bitir(false), Math.max(0, 550 - (performance.now() - finalBasi)));
  }, { signal });
  video.addEventListener('error', kisa, { signal });
  bekle = setTimeout(kisa, 900);
  son = setTimeout(atla, 9000);
  const dikey = innerWidth < innerHeight * 1.22;
  kutu.classList.toggle('dikey', dikey);
  video.src = dikey ? './assets/acilis/dikey.webm' : './assets/acilis/yatay.webm';
  video.requestVideoFrameCallback?.(kare);
  video.play().catch(kisa);
}
