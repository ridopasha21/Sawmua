// Tarife Karşılaştırma motorunun ölçümü. Doğru cevap Ticaret Bakanlığının geçerli BTB kararıdır.
//   node scripts/avci-olcum.mjs                 bu depodaki motor
//   node scripts/avci-olcum.mjs /baska/depo     başka bir kopyadaki motor, aynı eşya ve aynı kodlarla (önce/sonra karşılaştırması)
// Kümeler: rastgele = BTB eşyası + aynı fasıldan yanlış kod; cift = BTB gerekçesinde doğru pozisyonla birlikte incelenen öbür pozisyon;
// ad = günlük ad (scripts/veri/avci-gunluk-adlar.json). Sınanan BTB ve ona çok benzeyenler motorun dizininden çıkarılır.
// Eşikler ve ağırlıklar numarası “çift” kümedeki kayıtlarla ayarlandı; ölçüm yalnız “tek” kümededir (fnv).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const TARIH = '2026-12-26';
const kokDizin = new URL('../', import.meta.url);
export const fnv = s => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0; return x; };
const okuyucu = kok => p => JSON.parse(readFileSync(new URL(p, kok), 'utf8'));

export async function motorKur(kok = kokDizin) {
  const J = okuyucu(kok), var_ = p => existsSync(new URL(p, kok));
  const { indeks } = await import(new URL('modules/gtip-ad-arama.js', kok)), { analiz } = await import(new URL('modules/avci.js', kok));
  const { TGTC_DEGISIKLIK } = await import(new URL('data/tgtc-degisiklik.js', kok));
  const satirlar = [...Array(10).keys()].flatMap(i => J('data/tgtc/' + i + '.json')), idx = indeks(satirlar), kodlar = satirlar.map(r => r[0]).filter(c => /^\d{12}$/.test(c)).sort();
  const tembel = klasor => { const d = {}; return new Proxy({}, { get: (_, n) => typeof n !== 'string' ? undefined : (d[n] ??= var_('data/tarife/' + klasor + '/' + n + '.json') ? J('data/tarife/' + klasor + '/' + n + '.json') : null) }); };
  const g = ad => J('data/gumruk/' + ad + '.json');
  const btb = readdirSync(new URL('data/btb/', kok)).filter(f => /^\d\d\.json$/.test(f)).flatMap(f => J('data/btb/' + f));
  const kaynak = { idx, kodlar, agaclar: tembel('agac'), fasillar: tembel('fasil'), genel: J('data/tarife/genel.json'), degisiklik: TGTC_DEGISIKLIK,
    veri: { gozetim: g('gozetim'), tpsa: g('tpsa'), ihtisas: g('ihtisas'), ugd: g('urun-guvenligi'), izin: g('ithalat-izin'), kontenjan: g('kontenjan'), kullanilmis: g('kullanilmis') } };
  let emsalModul = null;
  if (var_('modules/emsal-motoru.js')) {
    emsalModul = await import(new URL('modules/emsal-motoru.js', kok));
    const { hazirListe } = await import(new URL('modules/hazir-esya.js', kok));
    kaynak.emsal = emsalModul.dizinKur({ satirlar, karistirma: J('data/tarife/karistirma.json'), btb, hazir: hazirListe, cross: J('data/cross/kararlar.json').kararlar, ebti: J('data/ebti/index.json') });
  }
  return { analiz, kaynak, kodlar, btb, emsalModul };
}

/** Ölçüm kümeleri. boy: rastgele kümedeki kayıt sayısı; yari: 1 ölçüm, 0 ayar (eşik ve ağırlık seçimi yalnız ayar yarısında yapılır). */
export async function kumeler({ boy = 200, yari = 1 } = {}) {
  const { kaynak, kodlar, btb, emsalModul: m } = await motorKur();
  const kelime = new Map(btb.map(b => [b[0], new Set(m.kokler(b[3]))]));
  const benzerleri = no => { const A = kelime.get(no), o = new Set([no]); for (const [n2, C] of kelime) { let n = 0; for (const k of A) if (C.has(k)) n++; if (n && (n / (A.size + C.size - n) >= 0.5 || n / Math.min(A.size, C.size) >= 0.8)) o.add(n2); } return o; };
  const pozKod = new Map(); for (const c of kodlar) { const p = c.slice(0, 4); pozKod.set(p, [...(pozKod.get(p) ?? []), c]); }
  const sec = (l, s) => l[fnv(s) % l.length], cetvelde = new Set(kodlar);
  const uygun = btb.filter(b => fnv(b[0]) % 2 === yari && cetvelde.has(b[1]) && b[3].length > 25).sort((a, b) => fnv(a[0] + 'x') - fnv(b[0] + 'x'));
  const rastgele = uygun.slice(0, boy).map(b => { const aday = kodlar.filter(c => c.slice(0, 2) === b[1].slice(0, 2) && c.slice(0, 4) !== b[1].slice(0, 4)); return aday.length ? { dogru: b[1], yanlis: sec(aday, b[0]), metin: b[3].slice(0, 500), haric: benzerleri(b[0]) } : null; }).filter(Boolean);
  const gorulen = new Set(), cift = [];
  for (const c of kaynak.emsal.ciftler) for (const y of c.birlikte) {
    const k = c.gtip.slice(0, 4) + y; if (gorulen.has(k) || fnv(c.no) % 2 !== yari || !cetvelde.has(c.gtip)) continue; gorulen.add(k);
    cift.push({ dogru: c.gtip, yanlis: sec(pozKod.get(y), c.no), metin: c.tanim.slice(0, 500), haric: benzerleri(c.no) });
  }
  const adVeri = JSON.parse(readFileSync(new URL('./veri/avci-gunluk-adlar.json', import.meta.url), 'utf8')), adKur = l => l
    .map(([ad, poz]) => { const f = poz[0].slice(0, 2), aday = kodlar.filter(c => c.slice(0, 2) === f && !poz.includes(c.slice(0, 4))); return { ad, poz, yanlis: aday.length ? sec(aday, ad) : null }; }).filter(x => x.yanlis);
  return { rastgele, cift, ad: adKur(adVeri.adlar), adYeni: adKur(adVeri.gorulmeyen) };
}

const yuzde = (a, f) => Math.round(1000 * a.filter(f).length / a.length) / 10;
const pozlar = s => [...new Set(s.alternatifler.map(a => a.kod.slice(0, 4)))];
export function olc({ analiz, kaynak }, { rastgele, cift, ad, adYeni = [] }) {
  const calis = (gtip, aciklama, haric) => analiz({ gtip, tarih: TARIH, aciklama }, { ...kaynak, haric });
  const kume = l => {
    const y = l.map(x => ({ x, s: calis(x.yanlis, x.metin, x.haric), b: calis(x.yanlis, undefined, x.haric), d: calis(x.dogru, x.metin, x.haric) })), poz = x => x.dogru.slice(0, 4);
    return { sayi: l.length, dogruIlk5: yuzde(y, ({ x, s }) => pozlar(s).includes(poz(x))), dogruIlk: yuzde(y, ({ x, s }) => s.alternatifler[0]?.kod.slice(0, 4) === poz(x)),
      yanlisKod: Object.fromEntries(['yuksek', 'orta', 'dusuk', 'tarama'].map(r => [r, yuzde(y, ({ s }) => s.risk.duzey === r)])),
      dogruKod: Object.fromEntries(['yuksek', 'orta', 'dusuk', 'tarama'].map(r => [r, yuzde(y, ({ d }) => d.risk.duzey === r)])),
      yalnizGtipDogru: yuzde(y, ({ x, b }) => pozlar(b).includes(poz(x))), yalnizGtipBaskaPozisyon: yuzde(y, ({ x, b }) => pozlar(b).some(p => p !== x.yanlis.slice(0, 4))) };
  };
  const adKume = l => { const a = l.map(x => { const s = calis(x.yanlis, x.ad), p = s.alternatifler.map(v => v.kod.slice(0, 4)); return { ad: x.ad, sonuc: p.some(v => x.poz.includes(v)) ? 'dogru' : s.desteksiz || s.zayif || !p.length ? 'soruldu' : 'yanlis', p }; });
    return { dokum: a, ozet: { sayi: a.length, dogru: yuzde(a, v => v.sonuc === 'dogru'), soruldu: yuzde(a, v => v.sonuc === 'soruldu'), yanlisAday: yuzde(a, v => v.sonuc === 'yanlis') } }; };
  const a = adKume(ad), y = adYeni.length ? adKume(adYeni) : null;
  return { rastgele: kume(rastgele), cift: kume(cift), ad: a.ozet, ...(y ? { adYeni: y.ozet } : {}), adDokum: a.dokum.concat(y?.dokum ?? []) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const kok = process.argv[2] && !process.argv[2].startsWith('-') ? pathToFileURL(process.argv[2].replace(/\/?$/, '/')) : kokDizin;
  const motor = await motorKur(kok), k = await kumeler({ boy: process.argv.includes('--hizli') ? 60 : 200 }), t = Date.now(), { adDokum, ...s } = olc(motor, k);
  const n = 3 * (k.rastgele.length + k.cift.length) + k.ad.length + k.adYeni.length;
  console.log(JSON.stringify({ ...s, analizBasinaMs: Math.round((Date.now() - t) / n) }, null, 1));
  if (process.argv.includes('--dokum')) for (const x of adDokum) console.log(x.sonuc.padEnd(10), x.ad, x.p.join(' '));
}
