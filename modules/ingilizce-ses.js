// İngilizce bölümünün sesi: hazır kayıt çalma, cihaz sesi yedeği, mikrofonla kayıt ve yalnız cihazda çalışan konuşma tanıma.
// Mikrofon kaydı bellekte durur; diske yazılmaz, hiçbir yere gönderilmez ve ekran değişince silinir.
import { sesOlc } from './ingilizce.js';

export const KISILER = Object.freeze({ gbk: ['İngiliz aksanı, kadın', 'en-GB'], gbe: ['İngiliz aksanı, erkek', 'en-GB'], gbk2: ['İngiliz aksanı, kadın', 'en-GB'], usk: ['Amerikan aksanı, kadın', 'en-US'], use: ['Amerikan aksanı, erkek', 'en-US'], usk2: ['Amerikan aksanı, kadın', 'en-US'], use2: ['Amerikan aksanı, erkek', 'en-US'] });
export const HIZLAR = Object.freeze([.6, .8, 1, 1.2]);
/** Cihazdaki İngilizce sesler. `localService: false` olan ses metni sunucuya gönderir; o yüzden kullanılmaz. */
export function ingilizceSes(sesler, dil = 'en-GB') {
  const L = sesler.filter(v => /^en\b/i.test(v.lang.replace('_', '-')) && v.localService !== false), puan = v => (v.lang.replace('_', '-').toLowerCase() === dil.toLowerCase() ? 4 : 0) + (/natural|premium|enhanced|neural/i.test(v.name) ? 2 : 0) + (v.default ? 1 : 0);
  return L.sort((a, b) => puan(b) - puan(a))[0] ?? null;
}

export class Calar {
  /** `al(yol)`: veri klasöründen Response döndürür. */
  constructor({ ses, al, synth = null, Soz = null, adres = b => URL.createObjectURL(b) }) { Object.assign(this, { ses, al, synth, Soz, adres, dizin: null, dosya: new Map(), acik: null, no: 0, hiz: 1 }); }
  async dizinAl() { return this.dizin ??= await this.al('ses/dizin.json').then(r => r.json()).catch(() => null) ?? {}; }
  /** Ünitenin kaydını önceden indirir; düğmeye basınca ses beklemeden başlasın diye ders açılırken çağrılır. */
  async hazirla(id) {
    const x = (await this.dizinAl())[id]; if (!x) return false;
    if (!this.dosya.has(id)) this.dosya.set(id, this.al(`ses/${id}.mp3?v=${x.iz}`).then(r => r.blob()).then(this.adres).catch(() => { this.dosya.delete(id); return null; }));
    const u = await this.dosya.get(id); if (!u) return false;
    if (this.acik !== id) { this.dur(); this.acik = id; this.ses.src = u; this.ses.load?.(); }
    return true;
  }
  yer(id, kim, metin) { return this.dizin?.[id]?.L[kim + '|' + metin] ?? null; }
  /** Bu satır nasıl okunacak: 'kayit', 'cihaz' ya da 'yok'. */
  kaynak(id, kim, metin) { return this.acik === id && this.yer(id, kim, metin) ? 'kayit' : this.Soz && ingilizceSes(this.synth?.getVoices() ?? [], KISILER[kim]?.[1]) ? 'cihaz' : 'yok'; }
  dur() { this.no++; clearInterval(this.bekci); this.ses.pause?.(); if (this.synth?.speaking || this.synth?.pending) this.synth.cancel(); this.bitir?.(false); this.bitir = null; }
  /** Satırı çalar; sonuna kadar çalındıysa true, kesildiyse false döner. Ses yoksa hata verir. */
  cal(id, kim, metin, hiz = this.hiz) {
    this.dur(); const no = this.no, k = this.kaynak(id, kim, metin); if (k === 'yok') return Promise.reject(new Error('ses-yok'));
    return new Promise((tamam, hata) => {
      const son = d => { if (no !== this.no) return; clearInterval(this.bekci); this.bitir = null; this.ses.pause?.(); tamam(d); }; this.bitir = d => { clearInterval(this.bekci); tamam(d); };
      if (k === 'kayit') {
        const [bas, sure] = this.yer(id, kim, metin); this.ses.currentTime = Math.max(0, bas - .06); this.ses.defaultPlaybackRate = this.ses.playbackRate = hiz; this.ses.preservesPitch = true;
        this.ses.play().then(() => { if (no !== this.no) return; this.bekci = setInterval(() => { if (this.ses.currentTime >= bas + sure + .08 || this.ses.ended) son(true); else if (this.ses.paused) son(false); }, 30); }, e => { if (no === this.no) { this.bitir = null; e.name === 'AbortError' ? tamam(false) : hata(e); } });
      } else {
        const [, dil] = KISILER[kim], v = ingilizceSes(this.synth.getVoices(), dil), u = new this.Soz(metin); u.voice = v; u.lang = v.lang; u.rate = hiz; u.onend = () => son(true); u.onerror = e => ['interrupted', 'canceled'].includes(e.error) ? son(false) : no === this.no && hata(new Error('ses-yok')); this.synth.speak(u);
      }
    });
  }
}

// ---- Mikrofon
export const mikrofonVar = () => !!(globalThis.navigator?.mediaDevices?.getUserMedia && globalThis.MediaRecorder);
export const IZIN = Object.freeze({ NotAllowedError: 'Mikrofon izni verilmedi. İstersen tarayıcının site ayarlarından açabilirsin; mikrofonsuz çalışma da aynı dersi tamamlar.', NotFoundError: 'Bu cihazda mikrofon bulunamadı. Mikrofonsuz çalışmayla devam edebilirsin.', NotReadableError: 'Mikrofonu başka bir uygulama kullanıyor. Onu kapatıp yeniden dene.' });
export class Kaydedici {
  constructor({ enCok = 60 } = {}) { this.enCok = enCok; }
  async basla(bitti = () => {}) {
    this.akis = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const tur = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported?.(t)); this.k = new MediaRecorder(this.akis, tur ? { mimeType: tur } : {}); this.parca = [];
    this.k.ondataavailable = e => { if (e.data.size) this.parca.push(e.data); }; this.k.start(); this.sayac = setTimeout(bitti, this.enCok * 1000); return this.akis.getAudioTracks()[0];
  }
  async bitir() {
    clearTimeout(this.sayac); const k = this.k; if (!k || k.state === 'inactive') return null;
    await new Promise(r => { k.onstop = r; k.stop(); }); this.birak(); const blob = new Blob(this.parca, { type: k.mimeType }); this.parca = [];
    let olcum = null; try { const c = new (globalThis.AudioContext ?? globalThis.webkitAudioContext)(), b = await c.decodeAudioData(await blob.arrayBuffer()); olcum = sesOlc(b.getChannelData(0), b.sampleRate); c.close(); } catch { /* ölçülemeyen kayıt yine dinlenir */ }
    return { url: URL.createObjectURL(blob), olcum };
  }
  birak() { this.akis?.getTracks().forEach(t => t.stop()); this.akis = null; }
  iptal() { clearTimeout(this.sayac); try { if (this.k?.state === 'recording') this.k.stop(); } catch { /* zaten durmuş */ } this.birak(); this.parca = []; }
}

// ---- Konuşmayı yazıya çevirme. Yalnız `processLocally` ile, yani ses cihazdan çıkmadan yapılabiliyorsa açılır.
const Tanima = () => globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
/** 'hazir' | 'indirilebilir' | 'iniyor' | 'yok'. Cihazda çalışmayan tanıma (sesi sunucuya gönderen) 'yok' sayılır. */
export async function tanimaDurumu(dil = 'en-US', T = Tanima()) {
  if (!T || typeof T.available !== 'function' || !('processLocally' in T.prototype)) return 'yok';
  try { return { available: 'hazir', downloadable: 'indirilebilir', downloading: 'iniyor' }[await T.available({ langs: [dil], processLocally: true })] ?? 'yok'; } catch { return 'yok'; }
}
export const tanimaIndir = (dil = 'en-US', T = Tanima()) => T.install({ langs: [dil], processLocally: true }).catch(() => false);
/** Kayıtla aynı anda dinler; `bitir()` duyduğu metni verir. Hata olursa boş metin döner. */
export function tani(iz, dil = 'en-US', T = Tanima()) {
  const t = new T(); t.lang = dil; t.processLocally = true; t.continuous = true; t.interimResults = false; let metin = '', son; const bitti = new Promise(r => { son = r; });
  t.onresult = e => { metin = [...e.results].filter(r => r.isFinal).map(r => r[0].transcript).join(' ').trim(); }; t.onerror = () => son(); t.onend = () => son();
  try { iz ? t.start(iz) : t.start(); } catch { son(); }
  return { async bitir() { try { t.stop(); } catch { /* başlamamış */ } await Promise.race([bitti, new Promise(r => setTimeout(r, 4000))]); return metin; } };
}
