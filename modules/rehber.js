// Rehberler: içerik denetimi ve dayanak bağlantıları. Metinler data/rehber/, ekran rehber/app.js.

/** Mevzuat kitaplığındaki maddenin adresi. */
export const kitapAdresi = (belge, madde) => `../mevzuat/#belge=${encodeURIComponent(belge)}${madde ? '&m=' + encodeURIComponent(madde) : ''}`;

/** Dayanak: ['1.5.4458', '5'] ya da { ad, url }. Kitaplık belgesinin adı dizinden gelir. */
export function dayanak(d, adBul = i => i) {
  if (Array.isArray(d)) return { ad: adBul(d[0]) + (d[1] ? /^\d/.test(d[1]) ? ` m.${d[1]}` : ` ${d[1]}` : ''), url: kitapAdresi(d[0], d[1]), dis: false };
  return { ad: d.ad, url: d.url, dis: /^https:/.test(d.url) };
}

/** Dayanak yalnız resmî siteden ya da kitaplıktan olabilir. */
export const RESMI = /^https:\/\/([\w-]+\.)*(gov\.tr|tim\.org\.tr)\//;

/** Rehberdeki eksikler; boş liste sorunsuz demektir. maddeVar(belge, madde) kitaplığa bakar. */
export function rehberHatalari(r, maddeVar = () => true) {
  const h = [], gor = new Set();
  for (const k of ['id', 'baslik', 'ozet', 'kontrol']) if (!r[k]) h.push(k + ' yok');
  for (const b of r.bolumler ?? []) {
    if (gor.has(b.id)) h.push('yinelenen bölüm: ' + b.id); gor.add(b.id);
    if (!b.ad || !b.adimlar?.length) h.push('boş bölüm: ' + b.id);
    for (const a of b.adimlar ?? []) {
      const yer = `${b.id} › ${a.b}`;
      if (!a.b || !a.m?.length) h.push('boş adım: ' + yer);
      if (!a.d?.length) h.push('dayanak yok: ' + yer);
      for (const d of a.d ?? []) if (Array.isArray(d) ? !maddeVar(...d) : !d.ad || !RESMI.test(d.url)) h.push(`dayanak geçersiz: ${yer} ${JSON.stringify(d)}`);
    }
  }
  return h;
}
