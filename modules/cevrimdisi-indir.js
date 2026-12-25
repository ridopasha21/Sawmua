import { depoAdi, paketOku, paketUrl } from './cevrimdisi-depo.js';

const kok = new URL('../', import.meta.url);
function cozumle(scope, path, base = scope) {
  const url = new URL(path, base);
  if (url.origin !== new URL(scope).origin || !url.pathname.startsWith(kok.pathname)) throw new Error('Paket kaynağı site dışında.');
  url.hash = '';
  return url;
}
function baglar(url, metin) {
  const ref = (re, grup) => Array.from(metin.matchAll(re), m => m[grup]).filter(x => x?.startsWith('.'));
  if (/\.html$/.test(url.pathname) || url.pathname.endsWith('/')) return [
    ...Array.from(metin.matchAll(/<(?:script\b[^>]*?\bsrc|link\b[^>]*?\bhref)=["']([^"']+)["']/gi), m => m[1]).filter(x => x.startsWith('.')),
  ];
  if (url.pathname.endsWith('.js')) return ref(/\b(?:from\s+|import\s*(?:\(\s*)?|new URL\(\s*)['"](\.[^'"]+)['"]/g, 1).filter(x => !x.endsWith('/') && /\.(?:js|json|svg)(?:\?|$)/.test(x));
  if (url.pathname.endsWith('.css')) return ref(/url\(\s*['"]?(\.[^\s'")]+)['"]?\s*\)/g, 1);
  return [];
}

// Paket yalnızca bütün dosyalar indirildikten sonra seçilebilir. Başarısız yenileme eski paketi bozmaz.
export async function paketIndir(scope, ilk, ekler, ilerle) {
  const id = crypto.randomUUID();
  const cache = await caches.open(depoAdi(scope, id));
  const onceki = await paketOku(scope).catch(() => null);
  const tamam = new Map();
  const stagedPaths = new Set();
  const al = async url => {
    const key = new URL(url); key.search = '';
    if (tamam.has(key.href)) return tamam.get(key.href);
    const istek = (async () => {
      const response = await fetch(url, { cache: 'no-cache', signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error(url.pathname + ' yüklenemedi (' + response.status + ').');
      const type = response.headers.get('content-type') ?? '';
      if (url.pathname.endsWith('.json') && !type.includes('json')) throw new Error('Veri dosyası geçerli değil: ' + url.pathname);
      if (url.pathname.endsWith('.js') && !/javascript|ecmascript/.test(type)) throw new Error('Uygulama dosyası geçerli değil: ' + url.pathname);
      const body = /\.(?:html|js|css|json)$/.test(url.pathname) || url.pathname.endsWith('/') ? await response.clone().text() : '';
      if (url.pathname.endsWith('.json')) JSON.parse(body);
      await cache.put(key, response);
      stagedPaths.add(key.href); ilerle?.(stagedPaths.size);
      return { url, body: url.pathname.endsWith('.json') ? '' : body };
    })();
    tamam.set(key.href, istek);
    return istek;
  };
  async function toplu(paths) {
    let q = [...new Map(paths.map(path => { const u = typeof path === 'string' ? cozumle(scope, path) : path; return [u.href, u]; })).values()];
    const gorulen = new Set();
    while (q.length) {
      const yeni = q.filter(u => !gorulen.has(u.href));
      yeni.forEach(u => gorulen.add(u.href));
      q = [];
      // Sınırlı paralellik; hata halinde devam eden yazımları da bekleyip temizle.
      for (let i = 0; i < yeni.length; i += 8) {
        const sonuc = await Promise.allSettled(yeni.slice(i, i + 8).map(al));
        const hata = sonuc.find(x => x.status === 'rejected');
        if (hata) throw hata.reason;
        for (const { value: { url, body } } of sonuc) q.push(...baglar(url, body).map(x => cozumle(scope, x, url)));
      }
    }
  }
  try {
    await toplu(ilk);
    const json = async path => {
      const u = cozumle(scope, path);
      await al(u);
      return (await cache.match(u, { ignoreSearch: true })).json();
    };
    await toplu(await ekler(json));
    const downloadedAt = new Date().toISOString();
    const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date(downloadedAt));
    const paket = { id, date, downloadedAt, dosya: stagedPaths.size };
    const yanit = () => new Response(JSON.stringify(paket), { headers: { 'Content-Type': 'application/json' } });
    await cache.put(paketUrl(scope), yanit());
    await (await caches.open(depoAdi(scope))).put(paketUrl(scope), yanit());
    // Açık eski kopyayı (bir önceki kuşak) koru, daha eski paketleri ve yarım kalmış dosyaları temizle.
    // Web Locks'ı desteklemeyen tarayıcıda başka sekmenin indirmesine dokunma.
    if (navigator.locks) {
      const adlar = await caches.keys().catch(() => []);
      await Promise.allSettled(adlar.filter(ad => ad.startsWith(depoAdi(scope, '')) && ad !== depoAdi(scope) &&
        ad !== depoAdi(scope, id) && ad !== depoAdi(scope, onceki?.id)).map(ad => caches.delete(ad)));
    }
    return paket;
  } catch (hata) {
    await caches.delete(depoAdi(scope, id));
    throw hata;
  }
}
