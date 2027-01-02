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

// Kural 1'in sonucu sıradaki kuralları belirler. Hiçbir kural, kullanıcı o adımı tamamlamadan sayfaya yazılmaz.
export const KURAL1 = [
  { id: 'tek', ad: 'Tek pozisyona götürüyor' },
  { id: 'eksik', ad: 'Eşya bitmemiş, sökülmüş ya da karışık maddeden; yine tek pozisyona giriyor' },
  { id: 'cok', ad: 'Birden çok pozisyona girebiliyor' },
  { id: 'hic', ad: 'Hiçbir pozisyona girmiyor' },
];
export const KURAL3 = {
  k3a: [{ id: 'evet', ad: 'Seçilen pozisyon eşyayı daha özel tanımlıyor' }, { id: 'hayir', ad: 'Sonuç vermiyor; pozisyonlar eşit derecede özel' }],
  k3b: [{ id: 'evet', ad: 'Esas niteliği veren madde veya eşya seçilen pozisyonda' }, { id: 'hayir', ad: 'Sonuç vermiyor; esas nitelik belirlenemiyor' }],
};
export const IZAHNAME_SONUC = [
  { id: 'destek', ad: 'Seçilen kodu destekliyor', metin: 'Pozisyon açıklaması seçilen kodu destekliyor.' },
  { id: 'ornekyok', ad: 'Eşya örneklerde yok', metin: 'Eşya örnekler arasında sayılmıyor. Bu, tek başına dışlama nedeni değildir.' },
  { id: 'celisiyor', ad: 'Seçilen kodla çelişiyor', metin: 'Pozisyon açıklaması seçilen kodla çelişiyor.' },
];
export const BOS_AKIS = Object.freeze({ notlar: false, sonuc: '', k2a: false, k2b: false, k3a: '', k3b: '', k3c: false, k4: false, benzer: '', k5a: false, k5b: false, alt: false, izahname: '' });
// Bir adım değişince ona dayanan sonraki adımlar boşalır.
const SONRAKI = { notlar: ['sonuc', 'k2a', 'k2b', 'k3a', 'k3b', 'k3c', 'k4', 'benzer', 'k5a', 'k5b', 'alt', 'izahname'], sonuc: ['k2a', 'k2b', 'k3a', 'k3b', 'k3c', 'k4', 'benzer', 'alt', 'izahname'],
  k2a: ['k3a', 'k3b', 'k3c', 'k4', 'alt', 'izahname'], k2b: ['k3a', 'k3b', 'k3c', 'k4', 'alt', 'izahname'], k3a: ['k3b', 'k3c', 'alt', 'izahname'], k3b: ['k3c', 'alt', 'izahname'], k3c: ['alt', 'izahname'], k4: ['alt', 'izahname'], benzer: ['alt', 'izahname'],
  k5a: ['alt', 'izahname'], k5b: ['alt', 'izahname'], alt: ['izahname'] };
export const akisDegis = (akis, alan, deger) => ({ ...akis, ...Object.fromEntries((SONRAKI[alan] ?? []).map(k => [k, BOS_AKIS[k]])), [alan]: deger });

/** Pozisyonu belirleyen kural; adımlar tamamlanmadıysa ''. */
export function kararKurali(a) {
  if (!a.notlar) return '';
  if (a.sonuc === 'tek') return '1';
  if (a.sonuc === 'eksik') return a.k2a ? '2 (a)' : a.k2b ? '2 (b)' : '';
  if (a.sonuc === 'cok') return a.k3a === 'evet' ? '3 (a)' : a.k3a !== 'hayir' ? '' : a.k3b === 'evet' ? '3 (b)' : a.k3b === 'hayir' && a.k3c ? '3 (c)' : '';
  return a.sonuc === 'hic' && a.k4 && a.benzer.trim() ? '4' : '';
}
/** Tamamlanan adımlar, sırasıyla: [{ no, not }]. Denenip sonuç vermeyen kural da yazılır. */
export function akisKurallari(a) {
  const l = [], ekle = (kosul, no, not = '') => { if (kosul) l.push({ no, not }); }, yok = 'Denendi, sonuç vermedi.';
  ekle(a.notlar, '1'); ekle(a.k2a, '2 (a)'); ekle(a.k2b, '2 (b)');
  ekle(a.k3a, '3 (a)', a.k3a === 'hayir' ? yok : ''); ekle(a.k3b, '3 (b)', a.k3b === 'hayir' ? yok : ''); ekle(a.k3c, '3 (c)');
  ekle(a.k4, '4', a.benzer.trim() ? 'En çok benzeyen eşya: ' + a.benzer.trim() + '.' : '');
  ekle(a.k5a, '5 (a)'); ekle(a.k5b, '5 (b)'); ekle(a.alt, '6');
  return l;
}
/**
 * Akışta eksik kalanlar. adaylar: [{ kod, okundu }] (okundu: kod, tarihin cetvelinde bulundu); izahname: 'site' (pozisyon
 * açıklaması sitede), 'haricen' (sitede okunamadı, aslından bakılmalı) ya da 'disi' (izahnamede özel amaçlı fasıl); altVar: pozisyonun altında ayrım var mı.
 */
export function akisEksik(a, { gtip, adaylar = [], izahname = 'site', altVar = true }) {
  const e = [], poz = rakam(gtip).slice(0, 4), diger = [...new Set(adaylar.filter(x => x.okundu).map(x => rakam(x.kod).slice(0, 4)))].filter(p => p !== poz).sort();
  for (const x of adaylar) if (!x.okundu) e.push('Aday kod ' + x.kod + ' cetvelde doğrulanmadı.');
  if (!a.notlar) e.push('Kural 1: pozisyon metni ve notlar kontrol edildi olarak işaretlenmedi.');
  if (!a.sonuc) e.push('Kural 1’in sonucu seçilmedi.');
  if (a.sonuc === 'eksik' && !a.k2a && !a.k2b) e.push('Kural 2’nin hangi bendi uygulandığı seçilmedi.');
  if (a.sonuc === 'cok') {
    if (!diger.length) e.push('Eşyanın girebileceği öbür pozisyondan bir kod yazılmadı.');
    if (!a.k3a) e.push('Kural 3 (a) değerlendirilmedi.');
    else if (a.k3a === 'hayir' && !a.k3b) e.push('Kural 3 (b) değerlendirilmedi.');
    else if (a.k3a === 'hayir' && a.k3b === 'hayir' && !a.k3c) e.push('Kural 3 (c) uygulanmadı.');
    if (a.k3c && diger.at(-1) > poz) e.push('Kural 3 (c) numara sırasına göre son pozisyonu seçer; ' + diger.at(-1).slice(0, 2) + '.' + diger.at(-1).slice(2) + ' daha sonra geliyor.');
  }
  if (a.sonuc === 'hic') {
    if (!a.k4) e.push('Kural 4’ten önce 1, 2 ve 3’ün sonuç vermediği işaretlenmedi.');
    if (!a.benzer.trim()) e.push('Kural 4 için en çok benzeyen eşya yazılmadı.');
  }
  if (altVar && !a.alt) e.push('Kural 6: altpozisyonlar karşılaştırıldı olarak işaretlenmedi.');
  if (izahname === 'haricen') e.push('İzahname açıklaması sitede okunamadı; ' + (a.izahname ? 'haricen kontrol edildiği belirtildi, sitede doğrulanmadı.' : 'aslından kontrol edilmedi, doğrulanmadı.'));
  else if (izahname === 'site' && !a.izahname) e.push('İzahname sonucu seçilmedi.');
  if (izahname !== 'disi' && a.izahname === 'celisiyor') e.push('İzahname seçilen kodla çelişiyor; kodu yeniden değerlendir.');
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
 * Sayfanın içeriği. girdi: { esya, gtip, yol, deger, notlar, kurallar, emsaller, karsi: [{ gtip, ayrim, neden, kural }], tarih, cetvel, izahname, ekEksik }
 * Eksik varsa “Durum” bölümü çıktının başında durur: önizleme, yazdırma ve kopya aynı metni taşır.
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
  ekle('Genel yorum kuralları', (g.kurallar ?? []).map(k => 'Kural ' + k.no + (k.metin ? ': ' + k.metin : '') + (k.not ? ' ' + k.not : '')));
  ekle('İzahname', [g.izahname]);
  ekle('Diğer kodun uygun olmamasının nedeni', (g.karsi ?? []).flatMap(k => {
    if (!String(k.neden ?? '').trim()) eksik.push(noktali(k.gtip) + ' için neden uygun olmadığı yazılmadı.');
    const a = k.ayrim;
    return [noktali(k.gtip) + (a ? ': ' + yolYaz(a.diger) : ''),
      a && (a.ortak ? 'Ayrım “' + a.ortak.metin.replace(/[\s:;]+$/, '') + '” altında: seçilen kod “' + (a.secilen[0]?.metin ?? '') + '”, diğeri “' + (a.diger[0]?.metin ?? '') + '”.' : 'Pozisyonlar ayrı: seçilen “' + (a.secilen[0]?.metin ?? '') + '”, diğeri “' + (a.diger[0]?.metin ?? '') + '”.'),
      k.kural && 'Eleme kuralı: Kural ' + k.kural + '.',
      String(k.neden ?? '').trim()];
  }));
  ekle('Emsal kararlar', (g.emsaller ?? []).map(e => e.kurum + ' ' + e.no + (e.tarih ? ' (' + tr(e.tarih) + ')' : '') + ', ' + e.kod + ': ' + e.tanim));
  eksik.push(...(g.ekEksik ?? []));
  if (eksik.length) bolumler.unshift({ ad: 'Durum: tamamlanmadı', satirlar: eksik });
  const baslik = 'Tarife sınıflandırma gerekçesi', tarih = tr(g.tarih);
  return { baslik, tarih, bolumler, eksik, metin: [baslik, 'Tarih: ' + tarih, ...bolumler.flatMap(b => ['', b.ad, ...b.satirlar])].join('\n') };
}
