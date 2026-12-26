import { paketOku, paketAdresi } from './cevrimdisi-depo.js';
import { paketIndir } from './cevrimdisi-indir.js';
export const cevrimdisiAraclar = new Set(['alkol-tutun', 'avci', 'egitim', 'gtip', 'hesap', 'kargo', 'karsilastir-tarih', 'kart', 'kemt', 'kiymet',
  'mense', 'mevzuat', 'muayene-kontrol', 'oyunlar', 'tanitim', 'tarife', 'tarife-yil', 'tasit', 'vergi', 'yolcu', '']);

const root = new URL('../', import.meta.url);
const ad = (globalThis.location?.pathname ?? '').slice(root.pathname.length).replace(/(?:^|\/)index\.html$/, '').replace(/\/$/, '');
const scope = new URL(ad ? ad + '/' : '', root).href;
const id = new URL(globalThis.location?.href ?? root).searchParams.get('offline');
const ana = globalThis.document?.querySelector('main');
const og = (tag, at = {}) => Object.assign(document.createElement(tag), at);

export async function offlineKontrol() {
  if (!location.pathname.startsWith(root.pathname) || !cevrimdisiAraclar.has(ad) || !ana) return;
  if (!('serviceWorker' in navigator) || !('caches' in globalThis)) return;
  let paket = await paketOku(scope, id).catch(() => null);
  const kutu = og('details', { className: 'panel no-print arac-cevrimdisi', open: Boolean(id) });
  kutu.setAttribute('aria-label', 'Çevrimdışı kullanım');
  const bas = og('summary', { textContent: 'Çevrimdışı kullanım' });
  const durum = og('p', { className: 'muted' }); durum.setAttribute('role', 'status');
  const indir = og('button', { type: 'button', textContent: 'Bu ekranı çevrimdışı kullanıma hazırla' });
  const ac = og('a', { className: 'arac-cevrimdisi-ac' });
  kutu.append(bas, durum, indir, ac);
  (ana.querySelector('.hero') ?? ana.firstElementChild)?.after(kutu);
  if (!kutu.isConnected) ana.prepend(kutu);
  const tarih = () => new Intl.DateTimeFormat('tr-TR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Istanbul' }).format(new Date(paket.downloadedAt));
  let yukleniyor = false;
  const boyutNotu = ['mevzuat', 'kart'].includes(ad) ? ' Mevzuat metinleri nedeniyle paket büyüktür; Wi-Fi önerilir.' : '';
  function ciz(mesaj) {
    durum.textContent = mesaj ?? (id
      ? paket ? 'Çevrimdışı kopya. İndirme: ' + tarih() + ' (Türkiye saati). Bu veri güncel olmayabilir; resmî işlemden önce doğrula. Canlı kurlar ve dış bağlantılar kullanılamaz.' : 'Çevrimdışı kopya bulunamadı.'
      : paket ? 'Bu cihazda hazır · İndirme: ' + tarih() + ' (Türkiye saati).'
        : 'Bağlantı varken bu ekranın paketini indir. Her ekran ayrı hazırlanır.' + boyutNotu);
    bas.textContent = id ? 'Çevrimdışı kopya etkin' : 'Çevrimdışı kullanım';
    indir.hidden = Boolean(id);
    indir.disabled = yukleniyor || !navigator.onLine;
    indir.textContent = paket ? 'Çevrimdışı kopyayı güncelle' : 'Bu ekranı çevrimdışı kullanıma hazırla';
    ac.hidden = !id && !paket;
    ac.textContent = id ? 'Canlı veriye dön' : 'Çevrimdışı kopyayı aç';
    ac.href = paketAdresi(scope, id ? null : paket?.id, location.href).href;
  }
  ciz();
  window.addEventListener('online', () => { if (!yukleniyor) ciz(); });
  window.addEventListener('offline', () => { if (!yukleniyor) ciz(!id && paket ? 'Bağlantı kesildi. Çevrimdışı kopyayı açabilirsin.' : undefined); });
  indir.addEventListener('click', async () => {
    yukleniyor = true;
    ciz('Paket indiriliyor… Bu sekmeyi açık bırak.' + boyutNotu);
    let mesaj;
    try {
      await navigator.serviceWorker.register(new URL('cevrimdisi-sw.js', root), { scope, type: 'module' });
      // Ana sayfa ve bu modülün kapsamı farklı olabilir: kendi çalışan sürümümüzü bekle.
      const son = performance.now() + 15000;
      for (;;) {
        const r = await navigator.serviceWorker.getRegistration(scope);
        if (r?.scope === scope && r.active?.state === 'activated') break;
        if (performance.now() > son) throw new Error('Çevrimdışı hizmet başlatılamadı.');
        await new Promise(r => setTimeout(r, 150));
      }
      const { aracPaketi } = await import('./cevrimdisi-araclar.js');
      const { ilk, ekler } = aracPaketi(ad);
      const hazirla = () => paketIndir(scope, ilk, ekler, n => { durum.textContent = 'Paket indiriliyor… ' + n + ' dosya alındı.'; });
      paket = navigator.locks ? await navigator.locks.request(scope + 'offline-install', hazirla) : await hazirla();
    } catch {
      mesaj = paket ? 'Güncelleme tamamlanamadı; önceki kopya kullanılabilir. Bağlantıyı ve depolama alanını kontrol edip yeniden dene.'
       : 'Paket tamamlanamadı. İnternet bağlantısını ve depolama alanını kontrol edip yeniden dene.';
    } finally {
      yukleniyor = false;
      ciz(mesaj);
    }
  });
}
