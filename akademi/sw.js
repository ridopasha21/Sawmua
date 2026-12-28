// Akademi'yi internet yokken de açar. Yalnız bu klasörün sayfasını yönetir; bağlantı varken önce ağdan okur, kopya yedektir.
const KASA = 'sawmua-akademi-59', D = '../data/akademi/', KAYIT = D + 'inen-dersler';
const ILK = ['./', './style.css', './app.js', './bilesen.js', '../panel.css', '../panel.js', '../modules/akademi.js', '../modules/sesli.js', '../modules/sesli-metin.js', '../modules/sesli.css', ...['dizin', 'kadrolar', 'cikmis', 'sozlu', 'askida', 'soru-gecmisi'].map(x => D + x + '.json')];
self.addEventListener('install', e => e.waitUntil(caches.open(KASA).then(k => k.addAll(ILK)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Dersler sayfa açıldıktan sonra tek tek iner; hepsi birden inerse yavaş bağlantıda sayfanın kendisi bekler. Yarıda kalırsa sonraki açılışta sürer.
let suren = null;
self.addEventListener('message', e => { if (e.data === 'dersleri-indir') e.waitUntil(suren ??= dersleriIndir().catch(() => {}).finally(() => { suren = null; })); });
async function dersleriIndir() {
  const k = await caches.open(KASA), al = async y => { const r = await fetch(y, { cache: 'no-cache' }); if (!r.ok) throw new Error(y); return r; };
  const { dersler } = await (await al(D + 'dizin.json')).json(), inen = await (await k.match(KAYIT))?.json() ?? {};
  for (const { id, iz } of dersler) {
    if (inen[id] === iz) continue; // İçeriği değişmeyen ders yeniden inmez.
    for (const y of [`${D}dersler/${id}.json`, `${D}sorular/${id}.json`]) await k.put(y, await al(y));
    inen[id] = iz; await k.put(KAYIT, new Response(JSON.stringify(inen)));
  }
  // Önceki sürümün kopyası ancak yenisi tamamlanınca silinir; arada internet giderse dersler yine açılır.
  for (const x of await caches.keys()) if (x.startsWith('sawmua-akademi-') && x !== KASA) await caches.delete(x);
}
const kopya = async istek => { const s = { ignoreSearch: true }; return await (await caches.open(KASA)).match(istek, s) ?? await caches.match(istek, s); };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.mp3')) return; // ses kayıtları büyük; internetten çalınır
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(KASA).then(c => c.put(e.request, k)).catch(() => {}); } return r; })
    .catch(async h => (await kopya(e.request)) ?? (e.request.mode === 'navigate' ? (await kopya('./')) ?? Promise.reject(h) : Promise.reject(h))));
});
