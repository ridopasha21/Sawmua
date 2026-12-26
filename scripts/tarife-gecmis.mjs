// Geçmiş yılların tarife ağaçlarını (data/arsiv/<yıl>/tarife/) ve yıldan yıla kod değişikliklerini üretir. Tekrar çalıştırılabilir.
//   1. Her yılın resmî paketi import-tarife-agac.py ile <girdi>/<yıl>/ altına ağaca çevrilir. Yalnız taranmış PDF'i olan 2021
//      scripts/veri/tgtc-gecmis/2021.json.gz içindedir (nasıl okunduğu: docs/veri-betikleri.md).
//      2026 için yıl başı ağacı gerekir: 11507 işlenmeden önceki data/tarife/agac (7b4c6d0^).
//   2. node scripts/tarife-gecmis.mjs <girdi>
// Yılların kaynağı ve yıl içi değişiklik kararları scripts/veri/tgtc-gecmis/ içindedir. Ağaca yıl içi kararlar işlenmiş hâli yazılır;
// yıldan yıla geçiş, eski yılın son hâliyle yeni yılın yıl başı hâli arasındadır.
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { dipnotAyir, dur, fasilDizini, json, karsilastir, liste, veri, yaz } from './tarife-karsilastir.mjs';

const [girdi] = process.argv.slice(2);
if (!girdi) dur('Ağaç klasörlerinin bulunduğu yolu yaz: node scripts/tarife-gecmis.mjs <girdi>');
const klasor = fileURLToPath(new URL('./veri/tgtc-gecmis/', import.meta.url)), kaynak = f => json(join(klasor, f));
const { yillar, eksik } = kaynak('yillar.json'), araKararlar = kaynak('ara-kararlar.json'), guncel = json(join(veri, 'tarife/genel.json'));

const oku = dizin => new Map(readdirSync(dizin).filter(f => /^\d\d\.json$/.test(f)).sort().map(f => [f.slice(0, 2), json(join(dizin, f)).satirlar]));
const paket = y => existsSync(join(klasor, y + '.json.gz')) ? new Map(Object.entries(JSON.parse(gunzipSync(readFileSync(join(klasor, y + '.json.gz'))))).sort()) : oku(join(girdi, String(y)));
// Son satıra yapışan dipnot tanımdan ayrılır; ağaçla birlikte gösterilir.
const yilBasi = y => { const agac = new Map(), dipnot = new Map(); for (const [f, s] of paket(y)) { const a = dipnotAyir(s); agac.set(f, a.satirlar); if (a.dipnot) dipnot.set(f, a.dipnot); } return { agac, dipnot }; };
const gecici = mkdtempSync(join(tmpdir(), 'tarife-gecmis-'));
const birak = (ad, agac) => { const d = join(gecici, ad); for (const [f, satirlar] of agac) yaz(join(d, f + '.json'), { fasil: f, satirlar }); return d; };

/** Kararın “yeniden düzenlenmiştir” dediği bölümü (ilk ve son satırı dahil) Karardaki satırlarla değiştirir. */
function isle(agac, d) {
  const s = agac.get(d.fasil), i = s.findIndex(r => r[0] === d.ilk), j = s.findIndex(r => r[0] === d.son);
  if (i < 0 || j < i) dur(`${d.ilk}–${d.son} ${d.fasil}. fasılda bulunamadı.`);
  return new Map(agac).set(d.fasil, [...s.slice(0, i), ...d.satirlar, ...s.slice(j + 1)]);
}

const kayit = [], gecisler = [];
let onceki = null;
const gecis = (id, ad, eski, yeni, k, a, b) => {
  const dosya = `tarife/korelasyon/${id}.json`;
  process.stdout.write(ad + ': '); karsilastir(a, b, join(veri, dosya));
  gecisler.push({ id, ad, eski, yeni, yururluk: k.yururluk, karar: k.karar, rg: k.rg, url: k.url, dosya });
};
const baslikDosyasi = y => ({ bolumler: guncel.bolumler.map(b => ({ bolum: b.bolum, baslik: y.basliklar?.['B' + b.bolum] ?? b.baslik,
  fasillar: b.fasillar.map(f => ({ no: f.no, baslik: y.basliklar?.[f.no] ?? f.baslik, dosya: f.dosya })) })) });

try {
  for (const y of yillar) {
    let { agac, dipnot } = yilBasi(y.yil), dizin = birak(y.yil + '-basi', agac);
    if (onceki) gecis(`${onceki.yil}-${y.yil}`, `${onceki.yil} → ${y.yil}`, onceki.yil, y.yil, y, onceki.dizin, dizin);
    for (const k of araKararlar.filter(k => k.yil === y.yil)) {
      for (const d of k.degisiklik) agac = isle(agac, d);
      const sonra = birak(k.id, agac);
      gecis(k.id, `${y.yil} içinde, ${k.yururluk.split('-').reverse().join('.')}`, y.yil, y.yil, k, dizin, sonra);
      dizin = sonra;
    }
    const hedef = `arsiv/${y.yil}/tarife/`;
    for (const [f, satirlar] of agac) yaz(join(veri, hedef, 'agac', f + '.json'), { fasil: f, satirlar, ...(dipnot.has(f) ? { dipnot: dipnot.get(f) } : {}) });
    yaz(join(veri, hedef, 'genel.json'), { kaynak: { karar: y.karar, rg: y.rg, yururluk: y.yururluk, url: y.url, ...(y.rgUrl ? { rgUrl: y.rgUrl } : {}), sha256: y.sha256 }, ...baslikDosyasi(y) });
    kayit.push({ yil: y.yil, agac: hedef + 'agac/', genel: hedef + 'genel.json', ...(y.not ? { not: y.not } : {}) });
    onceki = { yil: y.yil, dizin };
  }
  const l = json(liste), ilk = l.yillar.find(y => y.yil > onceki.yil), k = json(join(veri, ilk.genel)).kaynak;
  gecis(`${onceki.yil}-${ilk.yil}`, `${onceki.yil} → ${ilk.yil}`, onceki.yil, ilk.yil, k, onceki.dizin, birak(ilk.yil + '-basi', yilBasi(ilk.yil).agac));
  l.yillar = [...kayit, ...l.yillar.filter(y => y.yil >= ilk.yil)];
  l.eksik = eksik;
  l.gecisler = [...gecisler, ...l.gecisler.filter(g => g.eski >= ilk.yil)];
  yaz(liste, l, 1); fasilDizini();
} finally { rmSync(gecici, { recursive: true, force: true }); }
