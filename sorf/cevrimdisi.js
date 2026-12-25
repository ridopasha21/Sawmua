import { paketOku, paketAdresi } from '../modules/cevrimdisi-depo.js';
import { paketIndir } from '../modules/cevrimdisi-indir.js';

const scope = new URL('./', import.meta.url).href;
const ilk = ['./', '../data/tarife/genel.json', '../data/ebti/index.json', '../data/ebti/fotograf.json', '../oyunlar/gorsel.svg'];
async function ekler(json) {
  const [genel, ebti] = await Promise.all([json('../data/tarife/genel.json'), json('../data/ebti/index.json')]);
  const fasillar = genel.bolumler.flatMap(b => b.fasillar).filter(f => f.dosya && !/saklı tutulmuştur/.test(f.baslik));
  if (fasillar.length < 90 || !ebti.meta?.adet) throw new Error('Tarife veya emsal dizini eksik.');
  return [
    ...fasillar.map(f => '../data/tarife/agac/' + f.no + '.json'),
    ...Array.from({ length: 10 }, (_, i) => '../data/tgtc/' + i + '.json'),
    ...Array.from({ length: 20 }, (_, i) => '../data/ebti/kart-' + String(i * 5).padStart(2, '0') + '.json'),
  ];
}
export async function sorfCevrimdisi() {
  const durum = document.getElementById('cevrimdisi-durum');
  const indir = document.getElementById('cevrimdisi-indir');
  const ac = document.getElementById('cevrimdisi-ac');
  const id = new URL(location.href).searchParams.get('offline');
  if (!('serviceWorker' in navigator) || !('caches' in globalThis)) {
    durum.textContent = 'Bu tarayıcıda çevrimdışı paket desteği yok.';
    return { id };
  }
  let paket = await paketOku(scope, id).catch(() => null);
  const zaman = () => paket ? new Intl.DateTimeFormat('tr-TR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Istanbul' }).format(new Date(paket.downloadedAt)) : '';
  function ciz(mesaj) {
    durum.textContent = mesaj ?? (id
      ? (paket ? 'Çevrimdışı kopya: ' + zaman() + ' (Türkiye saati). Güncel mevzuat kontrol edilmedi; resmî işlemden önce doğrula.' : 'Çevrimdışı kopya bulunamadı.')
      : paket ? 'Bu cihazda hazır · İndirme: ' + zaman() + ' (Türkiye saati).' : 'Bağlantı varken indir. Sörf, arama, filtre ve Excel çalışır; dış bağlantılar internet ister.');
    indir.hidden = Boolean(id);
    indir.disabled = !navigator.onLine;
    if (paket && !id) indir.textContent = 'Çevrimdışı kopyayı güncelle';
    ac.hidden = !id && !paket;
    ac.textContent = id ? 'Canlı veriye dön' : 'Çevrimdışı kopyayı aç';
    ac.href = paketAdresi(scope, id ? null : paket?.id, location.href).href;
  }
  ciz();
  window.addEventListener('online', () => ciz());
  window.addEventListener('offline', () => ciz(paket && !id ? 'Bağlantı kesildi. Çevrimdışı kopyayı açabilirsin.' : undefined));
  indir.addEventListener('click', async () => {
    indir.disabled = true;
    try {
      durum.textContent = 'Çevrimdışı paket indiriliyor… Bu sekmeyi açık bırak.';
      await navigator.serviceWorker.register('./sw.js', { type: 'module' });
      await Promise.race([navigator.serviceWorker.ready, new Promise((_, reject) => setTimeout(() => reject(new Error('Çevrimdışı hizmet başlatılamadı.')), 15000))]);
      const hazirla = () => paketIndir(scope, ilk, ekler, n => { durum.textContent = 'Paket indiriliyor… ' + n + ' dosya alındı.'; });
      paket = navigator.locks ? await navigator.locks.request(scope + 'offline-install', hazirla) : await hazirla();
      ciz();
    } catch {
      ciz(paket ? 'Güncelleme tamamlanamadı; önceki çevrimdışı kopya kullanılabilir. Bağlantıyı ve depolama alanını kontrol edip yeniden dene.'
        : 'Paket tamamlanamadı. İnternet bağlantısını ve depolama alanını kontrol edip yeniden dene.');
    }
  });
  return { id, date: paket?.date };
}
