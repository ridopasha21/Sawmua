// İngilizce bölümünü internet yokken de açar. Yalnız bu klasörün sayfasını yönetir; bağlantı varken önce ağdan okur, kopya yedektir.
const KASA = 'sawmua-ingilizce-1', D = '../data/ingilizce/';
const ILK = ['./', './style.css', './app.js', './bilesen.js', './dersler.js', './sahneler.js', '../panel.css', '../panel.js', '../modules/ingilizce.js', '../modules/ingilizce-ses.js', D + 'mufredat.js', D + 'sozluk.js', D + 'yerlestirme.js', D + 'ses/dizin.json', '../assets/marka/logo-koyu.svg', '../assets/marka/favicon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(KASA).then(k => k.addAll(ILK)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const x of await caches.keys()) if (x.startsWith('sawmua-ingilizce-') && x !== KASA) await caches.delete(x); await self.clients.claim(); })()));
// Ses dosyasının adresinde sürüm izi vardır: aynı iz değişmez, kopyadan okunur; iz değişince eskisi silinir.
async function sesAl(istek) {
  const k = await caches.open(KASA), var_ = await k.match(istek); if (var_) return var_;
  const r = await fetch(istek); if (r.ok) { for (const x of await k.keys(istek, { ignoreSearch: true })) await k.delete(x); await k.put(istek, r.clone()); } return r;
}
self.addEventListener('message', e => {
  if (e.data?.tur !== 'indir') return; const kapi = e.ports[0], L = [...e.data.uniteler.map(id => `${D}uniteler/${id}.js`), ...Object.entries(e.data.sesler).map(([id, iz]) => `${D}ses/${id}.mp3?v=${iz}`)];
  e.waitUntil((async () => { const k = await caches.open(KASA); let n = 0; try { for (const y of L) { if (y.includes('.mp3')) { const r = await sesAl(new Request(new URL(y, self.location))); if (!r.ok) throw new Error(y); } else { const r = await fetch(y, { cache: 'no-cache' }); if (!r.ok) throw new Error(y); await k.put(y, r); } kapi.postMessage({ n: ++n, t: L.length }); } } catch { kapi.postMessage({ n, t: L.length, hata: true }); } })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('.mp3')) return e.respondWith(sesAl(e.request));
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(KASA).then(c => c.put(e.request, k)).catch(() => {}); } return r; })
    .catch(async h => { const k = await caches.open(KASA), s = { ignoreSearch: true }; return (await k.match(e.request, s)) ?? (e.request.mode === 'navigate' ? (await k.match('./')) ?? Promise.reject(h) : Promise.reject(h)); }));
});
