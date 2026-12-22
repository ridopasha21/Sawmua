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
 * Sayfanın içeriği. girdi: { esya, gtip, yol, deger, notlar, kurallar, emsaller, karsi: [{ gtip, ayrim, neden }], tarih }
 * Dönüş: { baslik, bolumler: [{ ad, satirlar }], eksik: [ekranda gösterilecek eksikler], metin }.
 */
export function gerekceKur(g) {
  const bolumler = [], eksik = [], ekle = (ad, satirlar) => { const s = satirlar.filter(Boolean); if (s.length) bolumler.push({ ad, satirlar: s }); };
  const yolYaz = y => y.map(b => b.metin.replace(/[\s:;]+$/, '')).join(' › ');
  ekle('Eşya', [String(g.esya ?? '').trim()]);
  if (!String(g.esya ?? '').trim()) eksik.push('Eşyanın tanımı yazılmadı.');
  ekle('Tarife pozisyonu', [noktali(g.gtip), yolYaz(g.yol ?? [])]);
  ekle('Değerlendirme', [String(g.deger ?? '').trim()]);
  if (!String(g.deger ?? '').trim()) eksik.push('Neden bu kod olduğu yazılmadı.');
  ekle('Bölüm ve fasıl notları', (g.notlar ?? []).map(n => n.kaynak + ': ' + n.metin));
  ekle('Genel yorum kuralları', (g.kurallar ?? []).map(k => 'Kural ' + k.no + ': ' + k.metin));
  if (!g.kurallar?.length) eksik.push('Yorum kuralı seçilmedi.');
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
