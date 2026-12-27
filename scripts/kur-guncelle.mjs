// TCMB döviz satış kurlarını yıl dosyalarına ekler: node scripts/kur-guncelle.mjs <klasör>
// Kaynak: https://www.tcmb.gov.tr/kurlar/YYYYAA/GGAAYYYY.xml. Bülten olmayan gün 404 verir;
// tatil olduğu bülten numarasından ya da today.xml’den doğrulanır. Doğrulanmazsa durur ve “kontrol” gününü ilerletmez.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const BIRIMLER = ['USD', 'EUR', 'GBP', 'CHF', 'CNY', 'JPY'];
const ILK_BULTEN = '2023-12-25'; // 2024’ün ilk işlem gününden önceki bültenler için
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

/** Bülten numaraları atlamıyorsa aradaki günlerde bülten yoktur. Yeni yılın ilk numarası yalnız o yılın günlerini kesinleştirir. */
function ardisik(onceki, no, bekleyen) {
  const [y, n] = no.split('/').map(Number), [oy, on] = (onceki ?? '').split('/').map(Number);
  return y === oy ? n === on + 1 : n === 1 && y === oy + 1 && bekleyen.every(g => Number(g.slice(0, 4)) === y);
}

/**
 * getir(gun): o günün XML’i ya da null (404). sonBulten(): TCMB’nin en son bülteni (today.xml), { gun, no }.
 * Hafta içi 404 tek başına tatil sayılmaz: sonraki bültenin numarası ya da TCMB’nin en son bülteni doğrulamalı.
 */
export async function guncelle(klasor, bugun, getir, sonBulten, ilk = ILK_BULTEN) {
  mkdirSync(klasor, { recursive: true });
  const dosya = yil => join(klasor, yil + '.json'), yillar = new Map();
  const oku = yil => { if (!yillar.has(yil)) yillar.set(yil, existsSync(dosya(yil)) ? JSON.parse(readFileSync(dosya(yil), 'utf8')) : { kontrol: '', kurlar: {} }); return yillar.get(yil); };
  let son = '', sonGun = '', sonNo = null, eklenen = 0, bekleyen = [];
  for (let y = Number(ilk.slice(0, 4)); y <= Number(bugun.slice(0, 4)); y++) if (existsSync(dosya(y))) {
    const v = oku(y), g = Object.keys(v.kurlar).sort().at(-1);
    if (v.kontrol > son) son = v.kontrol;
    if (g) { sonGun = g; sonNo = v.kurlar[g].no; }
  }
  const kesinlestir = () => { for (const g of bekleyen) oku(Number(g.slice(0, 4))).kontrol = g; bekleyen = []; };
  try {
    for (let g = son ? gunEkle(son, 1) : ilk; g <= bugun; g = gunEkle(g, 1)) {
      const haftaSonu = [0, 6].includes(new Date(g + 'T00:00:00Z').getUTCDay()), xml = haftaSonu ? null : await getir(g);
      if (!xml) {
        if (g === bugun) break; // Bugünün bülteni 15.30’dan sonra çıkabilir.
        bekleyen.push(g); if (haftaSonu && bekleyen.length === 1) kesinlestir();
        continue;
      }
      const kayit = bultenOku(xml, g);
      if (sonNo && !ardisik(sonNo, kayit.no, bekleyen)) throw new Error(`${g}: bülten numarası ${sonNo} sonrasında ${kayit.no}; arada okunamayan bülten var.`);
      kesinlestir(); const v = oku(Number(g.slice(0, 4)));
      v.kurlar[g] = kayit; v.kontrol = g; sonGun = g; sonNo = kayit.no; eklenen++;
    }
    if (bekleyen.length) {
      const t = await sonBulten();
      if (t.gun !== sonGun || t.no !== sonNo) throw new Error(`${bekleyen[0]}: bülten okunamadı, ama TCMB’nin son bülteni ${t.gun} (${t.no}). Gün tatil sayılmadı.`);
      kesinlestir();
    }
  } finally {
    for (const [yil, v] of yillar) if (v.kontrol) writeFileSync(dosya(yil), JSON.stringify(v, null, 1) + '\n');
  }
  return eklenen;
}

async function indir(adres) {
  await new Promise(r => setTimeout(r, 150));
  let r;
  for (let i = 1; !r; i++) try { r = await fetch(adres, { signal: AbortSignal.timeout(20000) }); } catch (e) { if (i === 5) throw e; await new Promise(b => setTimeout(b, 5000 * i)); }
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(adres + ': ' + r.status);
  return r.text();
}
const tcmb = gun => { const [y, a, g] = gun.split('-'); return indir(`https://www.tcmb.gov.tr/kurlar/${y}${a}/${g}${a}${y}.xml`); };
async function tcmbSon() {
  const xml = await indir('https://www.tcmb.gov.tr/kurlar/today.xml'), t = xml?.match(/\bTarih="(\d{2})\.(\d{2})\.(\d{4})"/);
  if (!t) throw new Error('TCMB’nin son bülteni okunamadı.');
  const gun = `${t[3]}-${t[2]}-${t[1]}`; return { gun, no: bultenOku(xml, gun).no };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  setDefaultAutoSelectFamilyAttemptTimeout(10000); // Varsayılan 250 ms, GitHub sunucusundan TCMB’ye yetmiyor.
  const bugun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
  console.log(await guncelle(process.argv[2] ?? 'kur-verisi', bugun, tcmb, tcmbSon) + ' bülten eklendi.');
}
