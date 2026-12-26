// Akademi derslerini, kartlarını ve sorularını yayın ölçütlerine ve mevzuatın güncel metnine göre denetler.
//   node scripts/akademi-denetle.mjs            yalnız rapor (sorun varsa çıkış kodu 1)
//   node scripts/akademi-denetle.mjs --askiya   metni değişen maddenin sorularını ve kartlarını yayından çeker (data/akademi/askida.json)
//   node scripts/akademi-denetle.mjs --onayla   içerik yeni metne göre elden geçirildikten sonra parmak izlerini yeniler, askıyı kaldırır
// Maddenin herhangi bir yerinin değişmesi yeter: açıklama alıntının dışındaki bir hükme de dayanabilir.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dizinMetni } from './akademi-dizin.mjs';
import { BELGELER, cikmisSorunlari, DERSLER, DESTELER, duzMetin, soruSorunlari, sorulariAc } from '../modules/akademi.js';

const yol = y => new URL('../data/' + y, import.meta.url);
export const oku = y => JSON.parse(readFileSync(yol(y), 'utf8'));
/** Belge → (madde no → düz metin). */
export function maddeleriOku() {
  return Object.fromEntries(Object.entries(BELGELER).map(([i, b]) => {
    const ham = oku(b.metin), m = new Map();
    for (const { n, t } of ham.maddeler ?? ham) if (n) m.set(n, ((m.get(n) ?? '') + ' ' + duzMetin(t)).trim());
    return [i, m];
  }));
}
export const icerikOku = () => ({
  dersler: DERSLER.map(d => oku(`akademi/dersler/${d}.json`)), sorular: DERSLER.flatMap(d => sorulariAc(oku(`akademi/sorular/${d}.json`))),
  sozlu: oku('akademi/sozlu.json'), kadrolar: oku('akademi/kadrolar.json'), cikmis: oku('akademi/cikmis.json'),
});
/** "1.5.4458/35/A" → [belge, madde]; madde numarasında da eğik çizgi olabilir. */
const ayir = a => { const i = a.indexOf('/'); return [a.slice(0, i), a.slice(i + 1)]; };
const iz = metin => createHash('sha256').update(metin).digest('hex').slice(0, 12);
/** İçeriğin dayandığı bütün maddeler: "belge/madde". */
export function dayanaklar({ dersler, sorular, sozlu }) {
  const x = new Set([...sorular, ...sozlu].map(s => s.dayanak.belge + '/' + s.dayanak.madde));
  for (const d of dersler) for (const k of d.konular) for (const m of [...k.maddeler, ...k.kartlar.map(c => c.m), ...k.kritik.map(c => c.m), ...k.analiz.map(c => c.m), ...(k.anlatim ?? []).flatMap(c => c.m)]) if (m) x.add((k.belge ?? d.belge) + '/' + m);
  return [...x].sort();
}
export const parmaklar = (icerik, metin) => Object.fromEntries(dayanaklar(icerik).map(a => { const [b, m] = ayir(a), t = metin[b]?.get(m); return [a, t === undefined ? null : iz(t)]; }));
/** Kayıtlı izi tutmayan ya da metinden kalkan maddeler. */
export const degisenler = (kayitli, simdi) => Object.keys(simdi).filter(a => simdi[a] === null || kayitli[a] !== simdi[a]);

export function gorselSorunlari(g) {
  if (!g) return ['görsel yok'];
  const dolu = l => Array.isArray(l) && l.length >= 2;
  if (g.tip === 'piramit') return dolu(g.katlar) ? [] : ['piramit katları eksik'];
  if (g.tip === 'akis') return dolu(g.adimlar) ? [] : ['akış adımları eksik'];
  if (g.tip === 'cizelge') return dolu(g.olaylar) ? [] : ['zaman çizelgesi eksik'];
  if (g.tip === 'harita') return dolu(g.gruplar) && g.gruplar.every(x => x.ogeler?.length) ? [] : ['harita eksik'];
  if (g.tip === 'agac') {
    const h = [], gorulen = new Set(), git = k => { if (gorulen.has(k)) return; gorulen.add(k); const n = g.dugumler[k]; if (!n) h.push('karar ağacında olmayan adım: ' + k); else if (n.soru) { if (!dolu(n.secenek)) h.push('seçeneksiz adım: ' + k); (n.secenek ?? []).forEach(x => git(x[1])); } else if (!n.sonuc) h.push('sonuçsuz adım: ' + k); };
    git(g.bas); for (const k of Object.keys(g.dugumler)) if (!gorulen.has(k)) h.push('ulaşılamayan adım: ' + k);
    return h;
  }
  return ['bilinmeyen görsel türü'];
}
/** Bütün içerik için "kimlik: sorun" listesi. */
export function denetle(icerik, metin) {
  const h = [], kimlik = new Set(), tek = id => { if (kimlik.has(id)) h.push(id + ': kimlik iki kez var'); kimlik.add(id); }, var_ = (b, m) => metin[b]?.has(m);
  const konular = new Set(icerik.dersler.flatMap(d => d.konular.map(k => d.id + '-' + k.id)));
  for (const s of icerik.sorular) {
    tek(s.id); if (!konular.has(s.ders + '-' + s.konu)) h.push(s.id + ': konusu ders içinde yok');
    h.push(...soruSorunlari(s, metin[s.dayanak?.belge]?.get(s.dayanak?.madde)).map(x => s.id + ': ' + x));
  }
  for (const s of icerik.sozlu) { tek(s.id); if (!duzMetin(metin[s.dayanak.belge]?.get(s.dayanak.madde)).includes(duzMetin(s.dayanak.alinti))) h.push(s.id + ': alıntı maddede geçmiyor'); if (!konular.has(s.ders + '-' + s.konu)) h.push(s.id + ': konusu ders içinde yok'); if (!(s.iskelet?.length >= 3)) h.push(s.id + ': cevap iskeleti eksik'); }
  for (const d of icerik.dersler) for (const k of d.konular) {
    const ad = d.id + '-' + k.id, n = icerik.sorular.filter(s => s.ders === d.id && s.konu === k.id).length;
    for (const x of ['amac', 'temel', 'sinav', 'analiz', 'uzman', 'kritik', 'kartlar', 'hafiza', 'tuzak', 'maddeler']) if (!k[x]?.length) h.push(ad + ': ' + x + ' bölümü boş');
    if (n < 5) h.push(ad + ': konuda beşten az soru var');
    for (const m of k.maddeler) if (!var_(k.belge ?? d.belge, m)) h.push(ad + ': madde metinde yok ' + m);
    if (k.anlatim && k.anlatim.length < 4) h.push(ad + ': öğretmen anlatımı eksik');
    for (const x of k.anlatim ?? []) { if (!x.b || !x.p?.length || !x.p.every(Boolean) || !x.m?.length) h.push(ad + ': anlatım parçası eksik ' + x.b); for (const m of x.m ?? []) if (!var_(k.belge ?? d.belge, m)) h.push(ad + ': anlatımın maddesi metinde yok ' + m); }
    for (const x of k.kritik) if (!duzMetin(metin[k.belge ?? d.belge]?.get(x.m)).includes(duzMetin(x.alinti))) h.push(ad + ': kritik hüküm alıntısı maddede geçmiyor ' + x.m);
    for (const t of k.uzman) if (t.satirlar.some(r => r.length !== t.basliklar.length)) h.push(ad + ': karşılaştırma tablosunun sütunları tutmuyor');
    for (const c of k.kartlar) { tek(c.id); if (!DESTELER[c.deste]) h.push(c.id + ': deste tanımsız'); if (!c.on || !c.arka) h.push(c.id + ': boş yüz'); if (c.m && !var_(k.belge ?? d.belge, c.m)) h.push(c.id + ': madde metinde yok ' + c.m); }
    h.push(...gorselSorunlari(k.gorsel).map(x => ad + ': ' + x));
  }
  for (const x of icerik.cikmis.kayitlar) h.push(...cikmisSorunlari(x).map(y => 'çıkmış ' + x.id + ': ' + y));
  for (const i of icerik.kadrolar.ilanlar) for (const x of i.kadrolar) if (!x.konular?.length) h.push(i.id + '/' + x.id + ': konu listesi boş');
  return h;
}

const ASKI = 'akademi/askida.json', PARMAK = 'akademi/parmak.json', DIZIN = 'akademi/dizin.json';
const yaz = (y, x) => writeFileSync(yol(y), JSON.stringify(x, null, 1) + '\n');
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const icerik = icerikOku(), metin = maddeleriOku(), simdi = parmaklar(icerik, metin), kayitli = existsSync(yol(PARMAK)) ? oku(PARMAK) : {}, askida = existsSync(yol(ASKI)) ? oku(ASKI) : { maddeler: [], kayitlar: [] };
  const sorunlar = [...denetle(icerik, metin), ...existsSync(yol(DIZIN)) && readFileSync(yol(DIZIN), 'utf8') === dizinMetni() ? [] : ['ders dizini güncel değil: node scripts/akademi-dizin.mjs']], degisen = degisenler(kayitli, simdi);
  if (process.argv.includes('--onayla')) {
    if (sorunlar.length) { console.log(sorunlar.join('\n')); console.log('Sorunlar giderilmeden onaylanamaz.'); process.exit(1); }
    yaz(PARMAK, simdi); yaz(ASKI, { maddeler: [], kayitlar: askida.kayitlar }); console.log(Object.keys(simdi).length + ' maddenin izi yazıldı.'); process.exit(0);
  }
  if (process.argv.includes('--askiya')) {
    const eski = new Map(askida.maddeler.map(x => [x.belge + '/' + x.madde, x])), gun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
    yaz(ASKI, { ...askida, maddeler: degisen.map(a => eski.get(a) ?? { belge: ayir(a)[0], madde: ayir(a)[1], tarih: gun }) });
    console.log(degisen.length ? 'Akademi: metni değişen maddeler askıya alındı: ' + degisen.join(', ') : 'Akademi: değişen madde yok.'); process.exit(0);
  }
  console.log([...sorunlar, ...degisen.map(a => a + ': madde metni değişmiş; içerik yeniden doğrulanmalı')].join('\n') || `Sorun yok: ${icerik.sorular.length} soru, ${icerik.dersler.length} ders, ${Object.keys(simdi).length} madde.`);
  process.exit(sorunlar.length || degisen.length ? 1 : 0);
}
