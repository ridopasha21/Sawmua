// Each tool has an isolated Cache Storage namespace under its own Pages scope.
export const paketUrl = (scope, path = '.cevrimdisi-durum') => new URL(path, scope);
export const paketIdMi = id => /^[a-f0-9-]{36}$/.test(id ?? '');
export const depoAdi = (scope, id = 'durum') => 'sawmua-offline-v1:' + new URL(scope).pathname + ':' + id;
export async function paketOku(scope, id) {
  if (id && !paketIdMi(id)) return null;
  if (!(await caches.has(depoAdi(scope, id)))) return null;
  const cache = await caches.open(depoAdi(scope, id));
  const result = await cache.match(paketUrl(scope));
  const paket = result ? await result.json() : null;
  return paketIdMi(paket?.id) && (!id || id === paket.id) ? paket : null;
}
export function paketAdresi(scope, id, at = globalThis.location?.href ?? scope) {
  const url = new URL(at, scope);
  if (id) url.searchParams.set('offline', id); else url.searchParams.delete('offline');
  return url;
}
