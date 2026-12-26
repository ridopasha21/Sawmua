// TCMB döviz satış kurlarını yıl dosyalarına ekler: node scripts/kur-guncelle.mjs <klasör>
// Kaynak: https://www.tcmb.gov.tr/kurlar/YYYYAA/GGAAYYYY.xml. Bülten olmayan gün (tatil) 404 verir.
// Başka bir hata olursa durur ve “kontrol” gününü ilerletmez; eksik gün tatil sayılmaz.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const BIRIMLER = ['USD', 'EUR', 'GBP', 'CHF', 'CNY', 'JPY'];
const ILK_BULTEN = '2024-12-23'; // 2025’in ilk işlem gününden önceki bültenler için
const gunEkle = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

/** Bülteni okur; tarih, numara ya da ana kurlardan biri tutmazsa hata verir. JPY gibi 100 birimlik kur 1 birime çevrilir. */
export function bultenOku(xml, gun) {
  const kok = xml.match(/<Tarih_Date\b[^>]*>/)?.[0] ?? '', no = kok.match(/Bulten_No="([^"]+)"/)?.[1], t = kok.match(/\bTarih="(\d{2})\.(\d{2})\.(\d{4})"/);
  if (!no || !t || `${t[3]}-${t[2]}-${t[1]}` !== gun) throw new Error(gun + ': bülten tarihi ya da numarası uyuşmadı.');
  const kayit = { no };
  for (const b of BIRIMLER) {
    const blok = xml.match(new RegExp(`<Currency\\b[^>]*\\bCurrencyCode="${b}"[^>]*>([\\s\\S]*?)</Currency>`))?.[1];
    const birim = blok?.match(/<Unit>\s*(\d+)\s*<\/Unit>/)?.[1], satis = blok?.match(/<ForexSelling>\s*(\d+(?:\.\d+)?)\s*<\/ForexSelling>/)?.[1];
    if (!satis || !/^10*$/.test(birim ?? '') || !Number(satis)) { if (['USD', 'EUR', 'GBP'].includes(b)) throw new Error(gun + ': ' + b + ' döviz satış kuru okunamadı.'); continue; }
    const s = birim.length - 1; // 10’un kuvveti: virgül kaydırılır, yuvarlama olmaz
    const [tam, kesir = ''] = satis.split('.');
    const d = tam.padStart(s + 1, '0');
    kayit[b] = s ? d.slice(0, d.length - s) + '.' + d.slice(d.length - s) + kesir : satis;
  }
  return kayit;
}

export async function guncelle(klasor, bugun, getir) {
  mkdirSync(klasor, { recursive: true });
  const dosya = yil => join(klasor, yil + '.json'), yillar = new Map();
  const oku = yil => { if (!yillar.has(yil)) yillar.set(yil, existsSync(dosya(yil)) ? JSON.parse(readFileSync(dosya(yil), 'utf8')) : { kontrol: '', kurlar: {} }); return yillar.get(yil); };
  let son = ''; for (let y = Number(ILK_BULTEN.slice(0, 4)); y <= Number(bugun.slice(0, 4)); y++) if (existsSync(dosya(y))) son = [son, oku(y).kontrol].sort().at(-1);
  let eklenen = 0;
  try {
    for (let g = son ? gunEkle(son, 1) : ILK_BULTEN; g <= bugun; g = gunEkle(g, 1)) {
      const xml = await getir(g), v = oku(Number(g.slice(0, 4)));
      if (xml) { v.kurlar[g] = bultenOku(xml, g); eklenen++; }
      else if (g === bugun) break; // Bugünün bülteni 15.30’dan sonra çıkabilir; tatil olduğu ancak yarın kesinleşir.
      v.kontrol = g;
    }
  } finally {
    for (const [yil, v] of yillar) if (v.kontrol) writeFileSync(dosya(yil), JSON.stringify(v, null, 1) + '\n');
  }
  return eklenen;
}

async function tcmb(gun) {
  const [y, a, g] = gun.split('-'), adres = `https://www.tcmb.gov.tr/kurlar/${y}${a}/${g}${a}${y}.xml`;
  if ([0, 6].includes(new Date(gun + 'T00:00:00Z').getUTCDay())) return null;
  await new Promise(r => setTimeout(r, 150));
  let r;
  for (let i = 1; !r; i++) try { r = await fetch(adres, { signal: AbortSignal.timeout(20000) }); } catch (e) { if (i === 3) throw e; await new Promise(b => setTimeout(b, 3000 * i)); }
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(adres + ': ' + r.status);
  return r.text();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  setDefaultAutoSelectFamilyAttemptTimeout(10000); // Varsayılan 250 ms, GitHub sunucusundan TCMB’ye yetmiyor.
  const bugun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
  console.log(await guncelle(process.argv[2] ?? 'kur-verisi', bugun, tcmb) + ' bülten eklendi.');
}
