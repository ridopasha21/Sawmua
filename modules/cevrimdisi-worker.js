import { depoAdi, paketAdresi, paketIdMi, paketOku } from './cevrimdisi-depo.js';

// Scope is a single module directory; no global navigation hooks or personal form data.
export function cevrimdisiWorker(scope) {
  const giris = new URL(scope);
  self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
  self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
  const webYok = () => new Response('Çevrimdışı kopya bu cihazda bulunamadı. İnternete bağlanıp bu sayfadaki çevrimdışı paketi yeniden indir.', {
    status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
  const kayit = async (url, id) => {
    if (!paketIdMi(id) || !(await caches.has(depoAdi(scope, id)))) return undefined;
    return (await caches.open(depoAdi(scope, id))).match(url, { ignoreSearch: true });
  };
  self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== giris.origin) return;
    if (request.mode === 'navigate') {
      if (url.pathname !== giris.pathname && url.pathname !== giris.pathname + 'index.html') return;
      event.respondWith((async () => {
        if (url.searchParams.has('offline')) return (await kayit(giris, url.searchParams.get('offline'))) ?? webYok();
        try { return await fetch(request, { cache: 'no-store' }); }
        catch {
          const paket = await paketOku(scope).catch(() => null);
          return paket ? Response.redirect(paketAdresi(scope, paket.id, url), 302) : webYok();
        }
      })());
      return;
    }
    if (!event.clientId) return;
    event.respondWith((async () => {
      const client = await self.clients.get(event.clientId);
      const adres = client && new URL(client.url);
      const ayniEkran = adres && [giris.pathname, giris.pathname + 'index.html'].includes(adres.pathname);
      const id = ayniEkran && adres.searchParams.get('offline');
      if (id) return (await kayit(url, id)) ?? webYok();
      return fetch(request);
    })());
  });
}
