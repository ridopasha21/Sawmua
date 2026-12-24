// Akademi'yi internet yokken de açar. Yalnız bu klasörün sayfasını yönetir; bağlantı varken önce ağdan okur, kopya yedektir.
const KASA = 'sawmua-akademi-14', D = '../data/akademi/', DERS = ['657', '4458', 'gy', '5607', 'anayasa', '2577', '4982', '3071', '4483', '5018', '3628', '5176', '6698', '7201', '6245', '6331', 'yazisma', 'cimer', 'cbk1', 'tasra', '6183', 'ikramiye', '3218', 'tasinir', 'onodeme', '4734', '4735', '474', '2976', 'uzlasma', 'gyy', 'mutemet', 'adlikolluk', 'elkoyma', 'kapilar', '3065', '4760', 'gsm', 'tasfiye', 'sinirtic', 'muafiyet', 'kolay', 'konteyner', 'ithalat', 'khk640', '5326', 'disiplin', 'hastalik', 'ilan', 'sonkontrol', 'ihracatyon', 'musavirlik', 'varisoncesi', 'nihai', 'gecicihrac', 'kontrolalti', 'ygm', 'onaylanmis', 'hizlikargo', 'atakarnesi', 'btb', 'tahsilat', 'karatasitlari', 'transit', 'tir'];
const ILK = ['./', './style.css', './app.js', './bilesen.js', '../panel.css', '../panel.js', '../modules/akademi.js', ...['kadrolar', 'cikmis', 'sozlu', 'askida'].map(x => D + x + '.json'), ...DERS.flatMap(x => [`${D}dersler/${x}.json`, `${D}sorular/${x}.json`])];
self.addEventListener('install', e => e.waitUntil(caches.open(KASA).then(k => k.addAll(ILK)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(x => x.startsWith('sawmua-akademi-') && x !== KASA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(KASA).then(c => c.put(e.request, k)).catch(() => {}); } return r; })
    .catch(async h => (await caches.match(e.request, { ignoreSearch: true })) ?? (e.request.mode === 'navigate' ? (await caches.match('./')) ?? Promise.reject(h) : Promise.reject(h))));
});
