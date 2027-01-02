// Gerekçe sayfası: memurun sınıflandırma kararını dayanaklarıyla tek sayfada toplar. Kararı memur verir;
// bu modül yalnız seçilen notları, kuralları ve emsalleri düzenler, sonuç cümlesi uydurmaz.
import { uyum } from './avci.js';
import { agacYolu, noktali } from './gtip-karti.js';

const rakam = g => String(g ?? '').replace(/\D/g, '');
const tr = s => String(s).split('-').reverse().join('.');

/** Kodun cetveldeki basamakları, yukarıdan aşağıya: [{ kod, metin }]. */
export function basamaklar(satirlar, kod) {
  const d = rakam(kod), i = satirlar.findIndex(r => r[0] === d);
  if (i < 0) return [];
  return [...agacYolu(satirlar, i)].sort((a, b) => a - b).map(j => ({ sira: j, kod: satirlar[j][0], metin: satirlar[j][2] }));
}
/** İki kodun ayrıldığı yer. Ortak basamak yoksa pozisyonlar ayrıdır (ortak: null). Fasıllar ayrıysa satır numaraları karşılaştırılmaz. */
export function ayrim(a, b, ayniFasil) {
  let i = 0;
  if (ayniFasil) while (i < a.length && i < b.length && a[i].sira === b[i].sira) i++;
  return { ortak: i ? a[i - 1] : null, secilen: a.slice(i), diger: b.slice(i) };
}

/** Kodun bölüm ve fasıl notları; fasıl dosyasındaki alt pozisyon ve ek notlar dahil: [{ kaynak, satirlar }]. cetvel: cetvelDonemi() sonucu. */
export function notKaynaklari(cetvel, kod) {
  const f = rakam(kod).slice(0, 2), b = cetvel.genel?.bolumler.find(x => x.fasillar.some(y => y.no === f));
  return [{ kaynak: 'Bölüm ' + b?.bolum + ' notu', satirlar: b?.notlar }, { kaynak: 'Fasıl ' + f + ' notu', satirlar: cetvel.fas?.notlar }].filter(x => x.satirlar?.length);
}
/** Genel yorum kurallarının resmî metni, numarasına göre: [{ no, metin }]. */
export function yorumKurallari(metinler) {
  const out = []; let ana = '';
  for (const s of metinler ?? []) {
    const n = /^(\d)\.\s*(?:\(([a-c])\)\s*)?/.exec(s), h = n ? null : /^\(?([a-c])\)\s*/.exec(s);
    if (n) { ana = n[1]; out.push({ no: ana + (n[2] ? ' (' + n[2] + ')' : ''), metin: s.slice(n[0].length) }); }
    else if (h && ana) out.push({ no: ana + ' (' + h[1] + ')', metin: s.slice(h[0].length) });
    else if (out.length) out.at(-1).metin += ' ' + s;
  }
  // Alt bentleri olan kuralın giriş cümlesi tek başına kural değildir.
  return out.filter(k => !out.some(x => x.no.startsWith(k.no + ' (')));
}

/**
 * Kural 1'in sonucu, sıradaki kuralları belirler. Kural 5 (mahfaza ve ambalaj) her durumda ayrıca seçilebilir;
 * 1 ve 6 yalnız kullanıcı kontrol ettiğini işaretleyince sayfaya yazılır.
 */
export const KURAL1 = [
  { id: 'tek', ad: 'Tek pozisyona götürüyor', kurallar: [] },
  { id: 'eksik', ad: 'Eşya bitmemiş, sökülmüş ya da karışık maddeden; yine tek pozisyona giriyor', kurallar: ['2 (a)', '2 (b)'] },
  { id: 'cok', ad: 'Birden çok pozisyona girebiliyor', kurallar: ['2 (a)', '2 (b)', '3 (a)', '3 (b)', '3 (c)'] },
  { id: 'hic', ad: 'Hiçbir pozisyona girmiyor', kurallar: ['2 (a)', '2 (b)', '4'] },
];
export const kuralSarti = { '3 (b)': '3 (a) sonuç vermezse', '3 (c)': '3 (a) ve 3 (b) sonuç vermezse', '4': '1, 2 ve 3 sonuç vermezse' };
export const acikKurallar = sonuc => [...(KURAL1.find(x => x.id === sonuc)?.kurallar ?? []), '5 (a)', '5 (b)'];
export const IZAHNAME_SONUC = [
  { id: 'destek', ad: 'Seçilen kodu destekliyor', metin: 'Pozisyon açıklaması seçilen kodu destekliyor.' },
  { id: 'ornekyok', ad: 'Eşya örneklerde yok', metin: 'Eşya örnekler arasında sayılmıyor. Bu, tek başına dışlama nedeni değildir.' },
  { id: 'celisiyor', ad: 'Seçilen kodla çelişiyor', metin: 'Pozisyon açıklaması seçilen kodla çelişiyor.' },
];
/**
 * Akışta atlanan adımlar. akis: { sonuc, notlar, alt, izahname }; secili: işaretlenen kural numaraları;
 * izahnameVar: faslın pozisyon açıklaması var mı; altVar: pozisyonun altında ayrım var mı.
 */
export function akisEksik(akis, { secili = [], gtip, karsi = '', izahnameVar = true, altVar = true }) {
  const e = [], k = no => secili.includes(no), poz = rakam(gtip).slice(0, 4), diger = rakam(karsi).slice(0, 4);
  if (!akis.notlar) e.push('Kural 1: pozisyon metni ve notlar kontrol edildi olarak işaretlenmedi.');
  if (!akis.sonuc) e.push('Kural 1’in sonucu seçilmedi.');
  if (akis.sonuc === 'eksik' && !k('2 (a)') && !k('2 (b)')) e.push('Kural 2’nin hangi bendi uygulandığı seçilmedi.');
  if (akis.sonuc === 'hic' && !k('4')) e.push('Kural 4 işaretlenmedi.');
  if (akis.sonuc === 'cok') {
    if (!diger || diger === poz) e.push('Eşyanın girebileceği öbür pozisyondan bir kod yazılmadı.');
    if (!['3 (a)', '3 (b)', '3 (c)'].some(k)) e.push('Kural 3’ün hangi bendiyle karar verildiği seçilmedi.');
    if (k('3 (c)') && diger > poz) e.push('Kural 3 (c) numara sırasına göre son pozisyonu seçer; ' + diger.slice(0, 2) + '.' + diger.slice(2) + ' daha sonra geliyor.');
  }
  if (altVar && !akis.alt) e.push('Kural 6: altpozisyonlar karşılaştırıldı olarak işaretlenmedi.');
  if (izahnameVar && !akis.izahname) e.push('İzahname sonucu seçilmedi.');
  return e;
}
/** Kural 6: seçilen kodun pozisyon altındaki her basamağı ve aynı düzeydeki öbür seçenekler. */
export function altAyrimlar(satirlar, kod) {
  const out = [];
  for (const b of basamaklar(satirlar, kod).slice(1)) {
    const d = satirlar[b.sira][1], diger = [];
    for (let i = b.sira - 1; i >= 0 && satirlar[i][1] >= d; i--) if (satirlar[i][1] === d) diger.unshift(satirlar[i]);
    for (let i = b.sira + 1; i < satirlar.length && satirlar[i][1] >= d; i++) if (satirlar[i][1] === d) diger.push(satirlar[i]);
    out.push({ kod: b.kod, metin: b.metin, diger: diger.map(r => ({ kod: r[0], metin: r[2] })) });
  }
  return out;
}

/** Eşya metniyle örtüşen ya da seçilen pozisyonları anan notlar; puanı yüksek olan önce. notlar: [{ kaynak, satirlar }]. */
export function notAdaylari(notlar, kokler, pozlar = [], limit = 8) {
  const out = [];
  for (const { kaynak, satirlar } of notlar) for (const [i, metin] of (satirlar ?? []).entries()) {
    if (metin.length < 25) continue;
    const u = uyum(kokler, metin), anar = pozlar.filter(p => new RegExp('(?:^|\\D)' + p.slice(0, 2) + '\\.' + p.slice(2) + '(?!\\d)').test(metin));
    const puan = u.eslesen.length * 2 + anar.length * 3;
    if (puan) out.push({ id: kaynak + '#' + i, kaynak, metin, puan, anar });
  }
  return out.sort((a, b) => b.puan - a.puan || a.metin.length - b.metin.length).slice(0, limit);
}

/**
 * Sayfanın içeriği. girdi: { esya, gtip, yol, deger, notlar, kurallar, emsaller, karsi: [{ gtip, ayrim, neden }], tarih, cetvel, izahname }
 * Dönüş: { baslik, bolumler: [{ ad, satirlar }], eksik: [ekranda gösterilecek eksikler], metin }.
 */
export function gerekceKur(g) {
  const bolumler = [], eksik = [], ekle = (ad, satirlar) => { const s = satirlar.filter(Boolean); if (s.length) bolumler.push({ ad, satirlar: s }); };
  const yolYaz = y => y.map(b => b.metin.replace(/[\s:;]+$/, '')).join(' › ');
  ekle('Eşya', [String(g.esya ?? '').trim()]);
  if (!String(g.esya ?? '').trim()) eksik.push('Eşyanın tanımı yazılmadı.');
  ekle('Tarife pozisyonu', [noktali(g.gtip), yolYaz(g.yol ?? []), g.cetvel]);
  ekle('Değerlendirme', [String(g.deger ?? '').trim()]);
  if (!String(g.deger ?? '').trim()) eksik.push('Neden bu kod olduğu yazılmadı.');
  ekle('Bölüm ve fasıl notları', (g.notlar ?? []).map(n => n.kaynak + ': ' + n.metin));
  ekle('Genel yorum kuralları', (g.kurallar ?? []).map(k => 'Kural ' + k.no + (k.metin ? ': ' + k.metin : '')));
  ekle('İzahname', [g.izahname]);
  ekle('Diğer kodun uygun olmamasının nedeni', (g.karsi ?? []).flatMap(k => {
    if (!String(k.neden ?? '').trim()) eksik.push(noktali(k.gtip) + ' için neden uygun olmadığı yazılmadı.');
    const a = k.ayrim;
    return [noktali(k.gtip) + (a ? ': ' + yolYaz(a.diger) : ''),
      a && (a.ortak ? 'Ayrım “' + a.ortak.metin.replace(/[\s:;]+$/, '') + '” altında: seçilen kod “' + (a.secilen[0]?.metin ?? '') + '”, diğeri “' + (a.diger[0]?.metin ?? '') + '”.' : 'Pozisyonlar ayrı: seçilen “' + (a.secilen[0]?.metin ?? '') + '”, diğeri “' + (a.diger[0]?.metin ?? '') + '”.'),
      String(k.neden ?? '').trim()];
  }));
  ekle('Emsal kararlar', (g.emsaller ?? []).map(e => e.kurum + ' ' + e.no + (e.tarih ? ' (' + tr(e.tarih) + ')' : '') + ', ' + e.kod + ': ' + e.tanim));
  const baslik = 'Tarife sınıflandırma gerekçesi', tarih = tr(g.tarih);
  return { baslik, tarih, bolumler, eksik, metin: [baslik, 'Tarih: ' + tarih, ...bolumler.flatMap(b => ['', b.ad, ...b.satirlar])].join('\n') };
}
