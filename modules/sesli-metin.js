// Sesli anlatımın metin tarafı: yazıyı kulağa göre açar, kısa parçalara böler, cihazın gerçek hızını hesaplar. DOM kullanmaz.
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const HARF = { B: 'be', C: 'ce', Ç: 'çe', D: 'de', F: 'fe', G: 'ge', Ğ: 'yumuşak ge', H: 'he', J: 'je', K: 'ka', L: 'le', M: 'me', N: 'ne', P: 'pe', Q: 'kü', R: 're', S: 'se', Ş: 'şe', T: 'te', V: 've', W: 'çift ve', X: 'iks', Y: 'ye', Z: 'ze' };
const KISALTMA = { GTİP: 'gitip', AB: 'a be', ABD: 'a be de', ÖTV: 'ö te ve', İGV: 'i ge ve', TL: 'lira', YTL: 'yeni lira', EUR: 'avro', EURO: 'avro', USD: 'dolar', RG: 'Resmî Gazete', UGK: 'u ge ka', EMY: 'e me ye', KHK: 'ka he ka' };
const DUZ = new Set(['VE', 'EK', 'İLE', 'NO', 'İÇ', 'SU', 'YA', 'DA', 'DE', 'BU', 'BİR', 'İKİ', 'ÜÇ', 'ON']);
const ROMEN = { I: 1, V: 5, X: 10 };
const romen = r => /^X{0,3}(IX|IV|V?I{0,3})$/.test(r) && r ? [...r].reduce((t, h, i) => t + (ROMEN[r[i + 1]] > ROMEN[h] ? -ROMEN[h] : ROMEN[h]), 0) : null;
const kucuk = x => x.toLocaleLowerCase('tr');
const hane = x => x[0] === '0' && x.length > 1 ? 'sıfır ' + (x[1] === '0' ? 'sıfır' : x[1]) : x;
const kod = x => x.replace(/\./g, '').match(/\d{2}/g).map(hane).join(', ');
const ondalik = k => /^0/.test(k) ? [...k].map(x => x === '0' ? 'sıfır' : x).join(' ') : k;

/** Ekrandaki yazının okunacak hâli. Yalnız sese gider; sayfadaki metin değişmez. */
export function okunus(yazi) {
  let s = String(yazi ?? '').replace(/\u00ad/g, '').replace(/[\u00a0\u202f]/g, ' ').replace(/\s*\[\d+\]|\((?:…|\.{3})\)/g, '').replace(/(?<!\p{L})RG-(?=\d)/gu, 'Resmî Gazete, ').replace(/[.…_]{3,}|…/g, ', ').replace(/https?:\/\/\S+|www\.\S+/g, 'internet bağlantısı');
  s = s.replace(/(?<![\d./])(\d{1,2})([./])(\d{1,2})\2(\d{4})(?!\d)-?/g, (t, g, _, a, y) => +g > 0 && +g < 32 && AY[a - 1] ? `${+g} ${AY[a - 1]} ${y}${t.endsWith('-') ? ', ' : ''}` : t);
  s = s.replace(/(?<![\d.,])(\d{4}(?:\.\d{2}){1,4}|\d{12})(?![\d]|\.\d)/g, kod);
  s = s.replace(/(?<![\d.,])\d{1,3}(?:\.\d{3})+(?!\d|\.\d)/g, x => x.replace(/\./g, ''));
  s = s.replace(/(\d),(\d+)(?!\d)/g, (_, t, k) => `${t} virgül ${ondalik(k)}`);
  s = s.replace(/%\s?(?=\d)/g, 'yüzde ').replace(/(\d)\s?%/g, 'yüzde $1').replace(/‰\s?(?=\d)/g, 'binde ');
  s = s.replace(/(?<![\p{L}\d])m(?:d)?\.\s?(\d+)(?:\/([A-ZÇĞİÖŞÜ])(?!\p{L}))?(?:\/(\d+))?(?:-([a-zçğıöşü])(?!\p{L}))?/gu, (_, m, h, f, b) => `madde ${m}${h ? ' ' + h : ''}${f ? ', fıkra ' + f : ''}${b ? ', bent ' + b : ''}`);
  s = s.replace(/(\d+)\s?md\.?(?!\p{L})/gu, '$1. madde').replace(/(?<!\p{L})md\.(?!\p{L})/gu, 'madde');
  s = s.replace(/(\d)\s?[–—]\s?(?=\d)/g, '$1 ila ').replace(/(\d)\/(?=\d)/g, '$1 bölü ').replace(/(\d)\/(?=[A-ZÇĞİÖŞÜ](?!\p{L}))/gu, '$1 ');
  s = s.replace(/(?<!\p{L})(vb|vd|bkz|No|Nr|T\.C)\.(?!\p{L})/giu, (_, k) => ({ vb: 've benzeri', vd: 've devamı', bkz: 'bakınız', no: 'numara', nr: 'numara', 't.c': 'te ce' })[k.toLowerCase()]);
  s = s.replace(/(\d)\s?(kg|gr|g|km|cm|mm|m2|m²|m3|m³|lt|dk)(?![\p{L}\d])/gu, (_, n, b) => `${n} ${{ kg: 'kilogram', gr: 'gram', g: 'gram', km: 'kilometre', cm: 'santimetre', mm: 'milimetre', m2: 'metrekare', 'm²': 'metrekare', m3: 'metreküp', 'm³': 'metreküp', lt: 'litre', dk: 'dakika' }[b]}`);
  s = s.replace(/₺/g, ' lira').replace(/€/g, ' avro').replace(/\$/g, ' dolar').replace(/§/g, ' paragraf ').replace(/\s?→\s?/g, ', ').replace(/\s[·•|]\s/g, ', ').replace(/&/g, ' ve ');
  s = s.replace(/\(([IVX])\)/g, (_, r) => `(${romen(r)})`).replace(/(?<![\p{L}\d.])[IVX]{2,6}(?![\p{L}\d])/gu, r => romen(r) ?? r);
  s = s.replace(/(?<!\p{L})([A-ZÇĞİÖŞÜ]{2,})(?!\p{L})(?:['’](?=\p{Ll}))?/gu, (t, k) => {
    const ek = t.length > k.length;
    if (KISALTMA[k]) return KISALTMA[k];
    if (k.length < 6 && !/[AEIİOÖUÜ]/.test(k)) return [...k].map(h => HARF[h] ?? h).join(' ');
    return (k.length > 3 || DUZ.has(k) ? kucuk(k) : k) + (ek ? '’' : '');
  });
  return s.replace(/\s+([,.;:!?])/g, '$1').replace(/,(\s*,)+/g, ',').replace(/\s+/g, ' ').trim();
}

const EN_UZUN = 220, HEDEF = 150;
/** Okunacak yazıyı cümle sınırından böler. Kısa parça, tarayıcının uzun metni yarıda kesmesini önler ve hız değişince kaybı küçültür. */
export function parcala(s) {
  const cumle = []; let bas = 0;
  for (const m of s.matchAll(/[.!?;:]["”’)]*\s+(?=["“(]?[\p{Lu}\d])/gu)) {
    if (m[0][0] === '.' && /(?:^|[^\d])\d{1,3}$|(?:^|[^\p{L}])\p{L}$/u.test(s.slice(bas, m.index))) continue; // “2. fıkra”, “A. Genel”
    cumle.push(s.slice(bas, m.index + m[0].length).trim()); bas = m.index + m[0].length;
  }
  cumle.push(s.slice(bas).trim());
  const L = [];
  for (let c of cumle) {
    while (c.length > EN_UZUN) {
      const ilk = c.slice(0, EN_UZUN), v = Math.max(ilk.lastIndexOf(', '), ilk.lastIndexOf('; ')), n = v > 60 ? v + 1 : ilk.lastIndexOf(' ') > 0 ? ilk.lastIndexOf(' ') : EN_UZUN;
      L.push(c.slice(0, n).trim()); c = c.slice(n).trim();
    }
    if (!/[\p{L}\d]/u.test(c)) continue;
    if (L.length && L.at(-1).length + c.length < HEDEF) L[L.length - 1] += ' ' + c; else L.push(c);
  }
  return L;
}

// ---- Hız. iPhone ve Safari 1’in üstündeki değeri kat olarak uygulamaz: WebKit 2’yi Apple’ın en yüksek hızına çevirir.
// Bu yüzden orada küçük değerle başlanır (tahmin); her cümlenin süresi ölçülüp değer, seçilen kata yaklaştırılır.
export const HIZLAR = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const sinir = (x, a, b) => Math.min(b, Math.max(a, x));
export const agirlik = s => [...s].reduce((t, h) => t + (/\d/.test(h) ? 4 : 1), 0); // “2026” yazıda kısa, seste uzundur
export const ilkDeger = (hiz, apple) => apple && hiz > 1 ? 1 + (hiz - 1) * 0.2 : hiz;
export const deger = (k, hiz, apple) => hiz === 1 ? 1 : k?.d?.[hiz] ?? ilkDeger(hiz, apple);
/** Bitmiş bir parçanın süresinden kaydı günceller. `k`: { taban: 1x’te saniyedeki ağırlık, d: { hız: değer } }. */
export function olc(k, { hiz, metin, saniye, apple }) {
  const w = agirlik(metin); if (w < 50 || !(saniye > 0.5)) return k;
  const v = w / saniye; k = { taban: k?.taban ?? null, d: { ...k?.d } };
  if (hiz === 1) { k.taban = k.taban ? k.taban * 0.7 + v * 0.3 : v; return k; }
  if (!k.taban) return k;
  const simdi = deger(k, hiz, apple), gercek = v / k.taban; let yeni;
  if (apple && hiz > 1) yeni = gercek > 1.03 ? 1 + (simdi - 1) * (hiz - 1) / (gercek - 1) : 1 + (simdi - 1) * 1.6;
  else yeni = simdi * hiz / gercek;
  const [a, b] = apple && hiz > 1 ? [1.01, 2] : [hiz * 0.6, hiz * 1.6];
  k.d[hiz] = +sinir((simdi + sinir(yeni, a, b)) / 2, a, b).toFixed(3); return k;
}

/** Mülga açıklamasını yalnızca ses için ayıklar; kalan hüküm ve ekrandaki metin korunur. */
export function mevzuatSesSatiri(satir) {
  const not = /\(\s*[Mm][Üü][Ll][Gg][Aa](?=\s|:|\))[^()\n]*\)(?:\s*\[\d+\])?(?:[ \t]*\(\s*(?:…|\.{2,})\s*\)(?:[ \t]*\[\d+\])?)?/gu;
  const kaynak = satir.trim();
  if (/^mülga[. …]*$/iu.test(kaynak)) return '';
  const metin = kaynak.replace(not, '').replace(/\s{2,}/gu, ' ').trim();
  if (metin !== kaynak && /^(?:(?:\d+|[a-zçğıöşü])\s*[.)-]\s*|\((?:\d+|[a-zçğıöşü])\)\s*)?(?:…|\.{2,})?$/iu.test(metin)) return '';
  return metin;
}
