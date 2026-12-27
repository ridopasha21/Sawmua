// Sesli anlatım: metni cihazın kendi Türkçe sesiyle okur. Ses dosyası yoktur; sayfa hiçbir yere metin göndermez.
// Kullanım: dugme.onclick = () => dinle(paragraflar, sira). Paragraf: { metin, el: öğe ya da öğeyi veren işlev, ad }.
import { HIZLAR, deger, okunus, olc, parcala } from './sesli-metin.js';

/** Okuma sırası ve durumu. Duraklatma ve hız değişimi, sesi kesip son sözcükten yeniden başlatır; tarayıcıların kendi duraklatması güvenilir değildir. */
export class Okuyucu {
  constructor({ synth, Soz, ses = () => null, apple = false, kayit = {}, saat = () => performance.now(), degisti = () => {}, kayitDegisti = () => {} }) {
    Object.assign(this, { synth, Soz, ses, apple, kayit, saat, degisti, kayitDegisti, hiz: 1, durum: 'kapali', no: 0, L: [], p: 0, c: 0, yer: 0, hata: '' });
  }
  ac(L, p = 0) { this.sus(); this.L = L; this.git(p, true); }
  git(p, oynat = this.durum === 'okuyor') {
    this.sus(); this.p = p; this.c = 0; this.yer = 0; this.parca = null;
    if (p >= this.L.length) { this.durum = 'bitti'; this.p = Math.max(0, this.L.length - 1); return this.degisti(); }
    if (oynat) this.oynat(); else { this.durum = 'durdu'; this.degisti(); }
  }
  sus() { this.no++; clearTimeout(this.bekleyen); if (this.synth?.speaking || this.synth?.pending) { this.synth.cancel(); return true; } return false; }
  duraklat(hata = '') { this.sus(); this.durum = 'durdu'; this.hata = hata; this.degisti(); }
  oynat() {
    if (this.durum === 'bitti') { this.p = 0; this.c = 0; this.yer = 0; this.parca = null; }
    const kesildi = this.sus(); this.durum = 'okuyor'; this.hata = ''; this.takilma = 0;
    this.degisti(); if (this.durum !== 'okuyor') return;
    // Safari, kesmenin hemen ardından gelen sözü yutabiliyor; ilk dokunuşta ise bekletmeden başlamak gerekir.
    if (kesildi) this.bekleyen = setTimeout(() => this.soyle(), 80); else this.soyle();
  }
  hizSec(h) { this.hiz = h; if (this.durum === 'okuyor') this.oynat(); else this.degisti(); }
  kapat() { this.sus(); this.durum = 'kapali'; this.hata = ''; this.L = []; this.degisti(); }
  soyle() {
    this.parca ??= parcala(okunus(this.L[this.p].metin));
    if (this.c >= this.parca.length) return this.git(this.p + 1, true);
    const no = ++this.no, bas = this.yer, metin = this.parca[this.c].slice(bas), ses = this.ses(), u = this.soz = new this.Soz(metin), anahtar = ses?.voiceURI ?? 'tr';
    let t0 = null; const hiz = this.hiz;
    u.lang = ses?.lang ?? 'tr-TR'; if (ses) u.voice = ses; u.rate = deger(this.kayit[anahtar], hiz, this.apple);
    this.basladi = false; this.sessiz = 0;
    u.onstart = () => { if (no === this.no) { t0 = this.saat(); this.basladi = true; } };
    u.onboundary = e => { if (no === this.no && (!e.name || e.name === 'word')) { this.yer = bas + e.charIndex; this.takilma = 0; this.sessiz = 0; } };
    u.onend = () => {
      if (no !== this.no) return;
      if (t0 !== null) { const k = olc(this.kayit[anahtar], { hiz, metin, saniye: (this.saat() - t0) / 1000, apple: this.apple }); if (k) { this.kayit[anahtar] = k; this.kayitDegisti(this.kayit); } }
      this.takilma = 0; this.yer = 0; this.c++; this.soyle();
    };
    u.onerror = e => {
      if (no !== this.no) return;
      this.duraklat(['interrupted', 'canceled'].includes(e.error) ? '' : e.error === 'not-allowed' ? 'Tarayıcı sesi başlatmadı. Oynat düğmesine yeniden dokun.' : 'Ses okunamadı. Oynat düğmesiyle yeniden dene; olmazsa cihazında Türkçe ses yüklü mü bak.');
    };
    this.synth.speak(u);
  }
  /** Saniyede bir çağrılır: ses hiç başlamadıysa söyler, sessizce koptuysa (ekran kilidi, arka plan) kaldığı yerden sürdürür. */
  yokla() {
    if (this.durum !== 'okuyor') return;
    if (!this.basladi) { if (++this.sessiz >= 6) this.duraklat('Ses başlamadı. Oynat düğmesine yeniden dokun; olmazsa cihazında Türkçe ses yüklü mü bak.'); return; }
    if (this.synth.speaking || this.synth.pending) { this.sessiz = 0; return; }
    if (++this.sessiz < 2) return;
    if (++this.takilma > 3) return this.duraklat('Ses kesildi. Oynat düğmesi kaldığı yerden sürdürür.');
    this.soyle();
  }
}

/** Hazır kayıt çalar; `Okuyucu` ile aynı düğmelere cevap verir. `bas`: her paragrafın kayıttaki başlangıç saniyesi. */
export class KayitCalar {
  constructor({ ses, degisti = () => {} }) {
    Object.assign(this, { ses, degisti, hiz: 1, durum: 'kapali', L: [], bas: [], p: 0, hata: '' });
    ses.ontimeupdate = () => { if (this.durum !== 'okuyor' || ses.seeking) return; const p = this.sira(ses.currentTime); if (p !== this.p) { this.p = p; this.degisti(); } };
    ses.onended = () => { if (this.durum === 'okuyor') { this.durum = 'bitti'; this.degisti(); } };
    // Kilit ekranından ya da başka bir uygulama yüzünden durursa düğme de durmuş görünür.
    ses.onpause = () => { if (this.durum === 'okuyor' && !ses.ended) { this.durum = 'durdu'; this.degisti(); } };
    ses.onplay = () => { if (this.durum === 'durdu') { this.durum = 'okuyor'; this.degisti(); } };
    ses.onerror = () => { if (this.durum !== 'kapali') this.duraklat('Ses kaydı açılamadı. Bağlantını kontrol edip yeniden dene.'); };
  }
  sira(t) { let p = 0; while (p + 1 < this.bas.length && this.bas[p + 1] <= t + 0.05) p++; return p; }
  ac(L, p, { adres, bas }) { this.L = L; this.bas = bas; this.ses.src = adres; this.git(p, true); }
  git(p, oynat = this.durum === 'okuyor') { this.p = p; this.ses.currentTime = this.bas[p] ?? 0; if (oynat) this.oynat(); else { this.durum = 'durdu'; this.degisti(); } }
  oynat() {
    if (this.durum === 'bitti') { this.p = 0; this.ses.currentTime = 0; }
    this.durum = 'okuyor'; this.hata = ''; this.ses.defaultPlaybackRate = this.ses.playbackRate = this.hiz; this.degisti();
    this.ses.play()?.catch(e => { if (this.durum === 'okuyor' && e.name !== 'AbortError') this.duraklat('Ses kaydı başlamadı. Oynat düğmesine yeniden dokun.'); });
  }
  duraklat(hata = '') { this.durum = 'durdu'; this.hata = hata; this.ses.pause(); this.degisti(); }
  hizSec(h) { this.hiz = h; this.ses.defaultPlaybackRate = this.ses.playbackRate = h; this.degisti(); }
  kapat() { this.durum = 'kapali'; this.hata = ''; this.L = []; this.ses.pause(); this.degisti(); }
  yokla() {}
}
/** Paragrafın kayıttaki izi. Metin değişirse iz tutmaz ve eski kayıt çalınmaz. */
export const metinIzi = s => { let h = 0x811c9dc5; for (const c of s.replace(/\s+/g, ' ').trim()) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0; return h.toString(36); };
/** Kayıt bu paragrafların hepsini aynı sırayla içeriyorsa başlangıç saniyelerini verir, yoksa null. */
export function kayitSaniyeleri(L, parcalar) {
  const izler = parcalar.map(x => x[0]); if (izler.length !== L.length || L.some((x, i) => metinIzi(x.metin) !== izler[i])) return null;
  return parcalar.map(x => x[1]);
}

/** Türkçe seslerden en doğalı. Liste doluysa ve Türkçe yoksa null: metin yabancı sesle okunmaz. */
export function turkceSes(sesler) {
  const L = sesler.filter(v => /^tr\b/i.test(v.lang.replace('_', '-'))), iyi = v => (/natural|premium|enhanced|geliştirilmiş|neural/i.test(v.name) ? 2 : 0) + (v.default ? 1 : 0);
  return L.sort((a, b) => iyi(b) - iyi(a))[0] ?? null;
}

const BLOK = 'h1,h2,h3,h4,p,li,dt,dd,tr,footer,caption', ATLA = 'button,select,input,textarea,nav,script,style,figure,small,[hidden],details:not([open]),[data-sessiz]';
const ATLA_IC = 'button,select,input,textarea'; // satırın içindeki düğme adı metin sayılmaz
/** Ekrandaki bir bölümün okunacak paragrafları; kapalı kutular, düğmeler ve şemalar atlanır. */
export function paragraflar(kok) {
  const L = [];
  const gez = n => {
    for (const x of n.children) {
      if (x.matches(ATLA)) continue;
      if (x.matches('tr') && x.closest('tbody')) L.push({ el: x, metin: [...x.cells].map((h, i) => (i && h.dataset.ad ? h.dataset.ad + ': ' : '') + h.textContent).join('. ') });
      else if (x.matches('thead')) continue;
      else if (!x.querySelector(BLOK)) { const k = x.cloneNode(true); k.querySelectorAll(ATLA_IC).forEach(y => y.remove()); const metin = k.textContent.trim().replace(/^[\d–]+\.\s+/, x.matches('h1,h2,h3,h4') ? '' : '$&'); if (metin) L.push({ el: x, metin }); }
      else gez(x);
    }
  };
  gez(kok); return L;
}

// ---- Oynatma çubuğu
const HIZ = 'sawmua-ses-hizi', OLCU = 'sawmua-ses-olcu';
const al = (k, y) => { try { return JSON.parse(localStorage.getItem(k)) ?? y; } catch { return y; } }, koy = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* gizli pencere: tercih saklanmaz */ } };
const IKON = { oynat: 'M8 5v14l11-7z', dur: 'M7 5h4v14H7zM13 5h4v14h-4z', geri: 'M6 5h2v14H6zM19 5v14L9 12z', ileri: 'M16 5h2v14h-2zM5 5v14l10-7z', kapat: 'M6.4 5L12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z', ses: 'M4 9v6h4l5 4V5L8 9zM15.5 8.5a5 5 0 0 1 0 7l1.4 1.4a7 7 0 0 0 0-9.8z' };
const ikon = ad => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), y = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); y.setAttribute('d', IKON[ad]); s.append(y); return s; };
const yap = (tag, sinif, ...c) => { const n = document.createElement(tag); n.className = sinif; n.append(...c); return n; };
const dugme = (ad, simge, is) => { const b = yap('button', 'sesli-tus', ikon(simge)); b.type = 'button'; b.setAttribute('aria-label', ad); b.title = ad; b.onclick = is; return b; };
const SES_YOK = 'Bu cihazda Türkçe ses yüklü değil. Telefonun ya da bilgisayarın ayarlarından Türkçe konuşma sesini indirip sayfayı yenile.';

let O = null, cihaz, calar, cubuk, oynatTus, ad, uyari, hizSec, isaretli = null, uyanik = null;
const synth = () => globalThis.speechSynthesis;
synth()?.getVoices(); // Liste geç gelir; dokunuştan önce istenir.
function kur() {
  const ua = navigator.userAgent, apple = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg\//.test(ua);
  cihaz = O = new Okuyucu({ synth: synth(), Soz: globalThis.SpeechSynthesisUtterance, ses: () => turkceSes(synth().getVoices()), apple, kayit: al(OLCU, {}), degisti: ciz, kayitDegisti: k => koy(OLCU, k) });
  calar = new KayitCalar({ ses: Object.assign(new Audio(), { preload: 'none', preservesPitch: true }), degisti: ciz });
  const h = al(HIZ, 1); calar.hiz = HIZLAR.includes(h) ? h : 1; O.hiz = HIZLAR.includes(h) ? h : 1;
  oynatTus = dugme('Duraklat', 'dur', () => O.durum === 'okuyor' ? O.duraklat() : O === calar ? O.oynat() : baslat(() => O.oynat()));
  ad = yap('span', 'sesli-ad'); uyari = yap('p', 'sesli-uyari'); uyari.setAttribute('role', 'status');
  hizSec = yap('select', 'sesli-hiz', ...HIZLAR.map(x => new Option(String(x).replace('.', ',') + 'x', x))); hizSec.setAttribute('aria-label', 'Okuma hızı'); hizSec.value = O.hiz;
  hizSec.onchange = () => { koy(HIZ, +hizSec.value); cihaz.hiz = calar.hiz = +hizSec.value; O.hizSec(+hizSec.value); };
  cubuk = yap('section', 'sesli-cubuk no-print', uyari, yap('div', 'sesli-sira', dugme('Önceki paragraf', 'geri', () => O.git(Math.max(0, O.p - 1))), oynatTus, dugme('Sonraki paragraf', 'ileri', () => O.git(Math.min(O.L.length - 1, O.p + 1))), ad, hizSec, dugme('Sesli anlatımı kapat', 'kapat', () => O.kapat())));
  cubuk.setAttribute('aria-label', 'Sesli anlatım'); cubuk.hidden = true; document.body.append(cubuk);
  const alt = document.querySelector('.mobile-nav'), boy = () => cubuk.style.setProperty('--alt', (alt?.offsetHeight ?? 0) + 'px');
  boy(); if (alt) new ResizeObserver(boy).observe(alt);
  setInterval(() => O.yokla(), 1000);
  addEventListener('hashchange', () => O.kapat()); addEventListener('pagehide', () => O.kapat());
  document.addEventListener('visibilitychange', () => { if (!document.hidden && O.durum === 'okuyor') uyanikTut(true); });
}
async function uyanikTut(ac) {
  if (!ac) { uyanik?.release().catch(() => {}); uyanik = null; return; }
  if (uyanik && !uyanik.released) return;
  try { const k = await navigator.wakeLock.request('screen'); if (O.durum === 'okuyor') uyanik = k; else k.release(); } catch { /* desteklenmiyorsa ekran kendi süresinde kapanır */ }
}
const gorunur = n => { const r = n.getBoundingClientRect(); return r.bottom > 60 && r.top < innerHeight - 170; };
function ciz() {
  const acik = O.durum !== 'kapali', x = O.L[O.p]; let n = acik ? typeof x?.el === 'function' ? x.el() : x?.el : null;
  if (n && !n.isConnected) return O.kapat(); // Okunan bölüm ekrandan kalktı.
  if (n !== isaretli) {
    const takip = !isaretli || gorunur(isaretli); isaretli?.classList.remove('sesli-okunan'); n?.classList.add('sesli-okunan');
    // Kişi sayfada başka yere gittiyse ekran geri çekilmez.
    if (n && takip && !gorunur(n)) n.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    isaretli = n;
  }
  cubuk.hidden = !acik; document.body.classList.toggle('sesli-acik', acik);
  const okuyor = O.durum === 'okuyor'; oynatTus.replaceChildren(ikon(okuyor ? 'dur' : 'oynat')); oynatTus.setAttribute('aria-label', okuyor ? 'Duraklat' : 'Oynat'); oynatTus.title = okuyor ? 'Duraklat' : 'Oynat';
  ad.textContent = !acik ? '' : O.durum === 'bitti' ? 'Bitti' : x?.ad || `${O.p + 1}/${O.L.length}`;
  uyari.textContent = O.hata; uyari.hidden = !O.hata; uyanikTut(okuyor);
}
function baslat(is) {
  const s = synth(), sesler = s?.getVoices() ?? [];
  const engel = !s || !globalThis.SpeechSynthesisUtterance ? 'Bu tarayıcı sesli okumayı desteklemiyor. Sayfayı Safari, Chrome ya da Edge ile aç.' : sesler.length && !turkceSes([...sesler]) ? SES_YOK : '';
  if (!engel) return is();
  O.durum = 'durdu'; O.hata = engel; ciz();
}
/** Paragrafları `sira`dan başlayarak okur; çubuğu açar. `kayit` ({ adres, parcalar }) metne uyuyorsa hazır ses çalar, yoksa cihazın sesi okur. */
export function dinle(L, sira = 0, kayit = null) {
  if (!O) kur(); if (!L.length) return;
  const bas = kayit && kayitSaniyeleri(L, kayit.parcalar), yeni = bas ? calar : cihaz;
  if (O !== yeni) { O.kapat(); O = yeni; }
  if (bas) return O.ac(L, sira, { adres: kayit.adres, bas });
  baslat(() => O.ac(L, sira)); if (O.durum !== 'okuyor' && !O.L.length) { O.L = L; O.p = sira; ciz(); }
}
export function dinleDugmesi(metin, is, etiket = '') {
  const b = yap('button', 'sesli-dinle no-print', ikon('ses'), metin); b.type = 'button'; if (etiket) b.setAttribute('aria-label', etiket); b.onclick = is; return b;
}

/** Sekme görünmez olduğunda önceki rehberin sesini durdur. */
export function sesliKapat() { O?.kapat(); }
