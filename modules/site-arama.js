// Site araması: yazılan isteği bölüme, sekmeye, soruya, GTİP’e ya da mevzuat belgesine bağlar. Tarayıcıdan bağımsızdır; testlenebilir.
// Yeni bir tarife ya da mevzuat motoru değildir: eşya adını gtip-ad-arama.js, belgeyi mevzuat-kutuphane.js arar; ayrıntılı arama Araştırma ve Mevzuat sayfalarındadır.
import { ARAMA_DISI, HEDEFLER, SORU_SAYFALARI } from '../data/site-arama.js';
import { kutuphane, sade, turAdi } from './mevzuat-kutuphane.js';

export { ARAMA_DISI, HEDEFLER, SORU_SAYFALARI };
export const EN_COK = 7;
const GUCLU = .8, YAKIN = .7;   // güçlü karşılık varken yalnız yakın olanlar listelenir

// Aramaya anlam katmayan sözler; soru yalnız bunlardan oluşuyorsa olduğu gibi aranır.
const BOS = new Set('acaba ama bana ben bir bu cok da daha de diye en gibi gerek gereken gerekir gerekiyor gerekli hakkinda hangi icin ile ilgili istiyorum isteyen kac kadar lazim m mi mu nasil ne neden nedir nereden nerede nereye o olan olur sey su var ve veya ya yapilir yapmali yapmaliyim yapmak yapacagim yapiyorum'.split(' '));
export const sozler = q => sade(q).replace(/[’'`]/g, '').match(/[a-z0-9]+(?:[/.-][a-z0-9]+)*/g) ?? [];
const anlamli = q => { const w = sozler(q), a = w.filter(x => !BOS.has(x)); return a.length ? a : w; };

/** Bir harf ekleme, silme, değiştirme ya da yer değiştirme sayısı; sinir aşılınca durur. */
export function uzaklik(a, b, sinir = 2) {
  if (Math.abs(a.length - b.length) > sinir) return sinir + 1;
  let once2 = [], once = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const s = [i];
    for (let j = 1; j <= b.length; j++) {
      s[j] = Math.min(once[j] + 1, s[j - 1] + 1, once[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) s[j] = Math.min(s[j], once2[j - 2] + 1);
    }
    if (Math.min(...s) > sinir) return sinir + 1;
    once2 = once; once = s;
  }
  return once[b.length];
}
// Türkçe ek başlangıçları: “sigara” → “sigaranın” aynı sözdür, “kota” → “kotan pantolon” değildir.
const EK = /^(?:y?[iu]|y?[ea]|n?[iu]n|n?d[ea]n?|t[ea]n?|l[ae]r|l[iu]k?|s[iu]|y?l[ae]|[iu]?m|c[iu]|m[ae]k?|d[iu]|[iu]?r|[iu]?yor|[ae]c[ae]|c[ae])/;
const YUMUSAK = { b: 'p', d: 't', g: 'k' };
/** Yazılan söz (a) ile listedeki söz (b) ne kadar aynı: 1 tam, 0 ilgisiz. son: kullanıcı bu sözü hâlâ yazıyor olabilir. */
export function ayniSoz(a, b, son = false) {
  if (a === b) return 1;
  if (/\d/.test(a) || /\d/.test(b)) return a.replace(/[./-]/g, '') === b.replace(/[./-]/g, '') ? 1 : son && b.startsWith(a) && a.length > 1 ? .8 : 0;
  a = a.replace(/[.-]/g, ''); b = b.replace(/[.-]/g, '');   // a.tr = atr
  if (a === b) return 1;
  if (b.startsWith(a) && (EK.test(b.slice(a.length)) && a.length >= 3)) return .95;
  if (son && b.startsWith(a) && a.length >= 2) return .7 + .25 * a.length / b.length;
  if (a.startsWith(b) && b.length >= 3 && EK.test(a.slice(b.length))) return .95;
  const n = Math.min(a.length, b.length);
  let i = 0; while (i < n && a[i] === b[i]) i++;
  if (i >= 3 && i < n && ((YUMUSAK[a[i]] === b[i]) || (YUMUSAK[b[i]] === a[i]))) return .93;   // kitap, kitabı
  if (i >= 4 && EK.test(a.slice(i)) && EK.test(b.slice(i))) return .9;   // getirmek, getireceğim
  if (n < 4) return 0;
  const sinir = n >= 8 ? 2 : 1, d = Math.min(uzaklik(a, b, sinir), a.length > b.length && b.length >= 5 && EK.test(a.slice(b.length)) ? uzaklik(a.slice(0, b.length), b, sinir) : 9, son && a.length >= 5 && b.length > a.length ? uzaklik(a, b.slice(0, a.length), sinir) : 9);
  return d <= sinir ? .85 - .05 * d : 0;
}
/** Sözlerin ne kadarı karşılık buldu: [yazılanın, listedekinin] payı. */
function ortusme(w, p) {
  let yazilan = 0; const vuran = new Set();
  w.forEach((a, i) => {
    let en = 0, yer = -1;
    p.forEach((b, j) => { const v = ayniSoz(a, b, i === w.length - 1); if (v > en) { en = v; yer = j; } });
    yazilan += en; if (yer >= 0) vuran.add(yer);
  });
  return [yazilan / w.length, vuran.size / p.length];
}

const DIZIN = HEDEFLER.map((h, sira) => ({ ...h, sira, obekler: h.sozler.map(anlamli), torba: [...new Set(anlamli([h.ad, h.yer, ...h.sozler].join(' ')))] }));
/** Bölüm, sekme ve hesaplar. En yüksek puan önce; eşitlikte listedeki sıra (hesap yapan önce). */
export function hedefAra(q, enAz = .5) {
  const w = anlamli(q); if (!w.length) return [];
  return DIZIN.map(h => {
    let puan = 0;
    for (const p of h.obekler) { const [y, l] = ortusme(w, p); puan = Math.max(puan, y < .6 ? 0 : y * (.62 + .38 * l)); }
    const [t] = ortusme(w, h.torba); puan = Math.max(puan, t < .6 ? 0 : t * .72);
    return { ...h, puan };
  }).filter(h => h.puan >= enAz).sort((a, b) => b.puan - a.puan || a.sira - b.sira);
}

/** Yazılan sözlerden biri tek başına bir bölümün adıysa (“kargo iade” → kargo) o bölümü yakın sonuç sayar. */
const tekSoz = q => { const w = anlamli(q); return w.length < 2 ? [] : w.flatMap(a => a.length < 3 ? [] : hedefAra(a, .95).slice(0, 2)).map(h => ({ ...h, puan: .61 })); };
const YOLCU = DIZIN.find(h => h.yol === 'yolcu/');
/** Belge arama: numarası “2020/3350” gibi yazılıp bulunamayan karar, ikinci sayıyla aranır; adı aynen yazılan belge öne gelir. */
function belgeAra(dizin, q) {
  const k = kutuphaneAl(dizin); let l = k.bul(q).filter(b => !b.metinde);
  const no = !l.length && q.match(/\b\d{4}\/(\d{2,5})\b/)?.[1]; if (no) l = k.bul(no).filter(b => !b.metinde && String(b.belge.n) === no);
  const ad = sade(q); return [...l.filter(b => sade(b.belge.a) === ad), ...l.filter(b => sade(b.belge.a) !== ad)];
}

/** sorular: [{ sayfa, yer, id, s }]. Yalnız bütün sözleri sorunun kendisinde geçenler gelir. */
export function soruAra(q, sorular, enCok = 3, enAz = .84) {
  const w = anlamli(q); if (!w.length || w.join('').length < 3) return [];
  return sorular.map(x => { const [y, l] = ortusme(w, x.w ??= anlamli(x.s)); return { x, y, l }; }).filter(r => r.y >= enAz && (w.join('').length > 3 || w.every(a => r.x.w.includes(a))))
    .sort((a, b) => (b.y + b.l * .5) - (a.y + a.l * .5)).slice(0, enCok)
    .map(({ x, y, l }) => ({ yol: `${x.sayfa}/#sss-${x.id}`, ad: x.s, yer: x.yer + ' › Soru', puan: y * (.6 + .3 * l), tur: 'soru' }));
}

/** Yalnız rakam ve noktadan oluşan, 4–12 haneli yazı GTİP sayılır; dört haneliler kanun numarası da olabilir. */
export function kodOku(q) {
  const s = String(q ?? '').trim(); if (!/^[\d.\s]+$/.test(s)) return '';
  const d = s.replace(/\D/g, ''); return d.length >= 4 && d.length <= 12 ? d : '';
}
const noktali = d => [d.slice(0, 4), ...(d.slice(4).match(/.{1,2}/g) ?? [])].join('.');
export const belgeSorusu = q => /\d{3,}/.test(q) || sozler(q).some(w => /^(?:kanun|karar|teblig|yonetmeli|genelge|sozlesme|anlasma|sayili|protokol|kararname)/.test(w));

const arastir = q => ({ yol: 'kart/?q=' + encodeURIComponent(q.slice(0, 100)), ad: `“${q}” için GTİP ara`, yer: 'Araştırma', tur: 'esya', puan: 0 });
const mevzuatta = q => ({ yol: 'mevzuat/?q=' + encodeURIComponent(q.slice(0, 100)), ad: `“${q}” mevzuatta ara`, yer: 'Mevzuat', tur: 'mevzuat', puan: 0 });
// Aynı adres bir kez, aynı sayfadan en çok üç satır: tek bölüm listeyi doldurmaz.
const ayikla = l => { const g = new Set(), say = new Map(); return l.filter(x => { const s = x.yol.split('#')[0], n = say.get(s) ?? 0; if (g.has(x.yol) || (n >= 3 && x.tur !== 'esya')) return false; g.add(x.yol); say.set(s, n + 1); return true; }); };

/** Ağ beklemeden, yalnız bölüm listesinden ilk sonuçlar. */
export function hizliAra(ham) {
  const q = String(ham ?? '').trim().replace(/\s+/g, ' ');
  if (q.length < 2) return { q, sonuc: [], bulundu: true, kesin: true };
  const ham1 = hedefAra(q), guclu = (ham1[0]?.puan ?? 0) >= GUCLU, h = guclu ? ham1.filter(x => x.puan >= YAKIN) : ham1.slice(0, 3);
  return { q, sonuc: ayikla([...h, arastir(q)]).slice(0, EN_COK), bulundu: guclu || h.length > 0, kesin: guclu && !kodOku(q) && !belgeSorusu(q) };
}

/**
 * Tam arama. kaynak: { sorular(), mevzuat(), cetvel(rakam), esya() } gerektikçe çağrılan yükleyiciler; biri yüklenemezse o tür atlanır.
 * bulundu: false ise hiçbir kaynakta karşılık yoktur; sonuç yalnız arama seçenekleri ve en yakın bölümlerdir.
 */
export async function siteAra(ham, kaynak) {
  const q = String(ham ?? '').trim().replace(/\s+/g, ' ');
  if (q.length < 2) return { q, sonuc: [], bulundu: true };
  const al = async f => { try { return await f(); } catch { return null; } };
  const kod = kodOku(q), hedef = hedefAra(q), guclu = hedef.filter(h => h.puan >= GUCLU);
  const [sorular, dizin, satirlar] = await Promise.all([kod ? null : al(kaynak.sorular), belgeSorusu(q) ? al(kaynak.mevzuat) : null, kod ? al(() => kaynak.cetvel(kod[0])) : null]);
  const belge = dizin ? belgeAra(dizin, q).slice(0, kod ? 1 : 3).map(({ belge: b }) => ({ yol: 'mevzuat/#belge=' + encodeURIComponent(b.i), ad: b.a, yer: 'Mevzuat › ' + turAdi(b), tur: 'belge', tam: b.n && sozler(q).includes(sade(b.n)), kanun: b.t === 'kanun', puan: .7 })) : [];
  if (kod) {
    const uyan = satirlar?.filter(r => String(r[0]).replace(/\D/g, '').startsWith(kod)) ?? [], tek = kod.length === 12;
    const adi = uyan.length ? (tek ? uyan[0][1] : uyan.length + ' kod') : satirlar ? 'güncel cetvelde yok, eski yıllara bakılır' : '';
    const satir = { yol: tek ? 'kart/?gtip=' + kod : 'kart/?q=' + noktali(kod), ad: 'GTİP ' + noktali(kod) + (adi ? ': ' + adi : ''), yer: 'Araştırma: vergi, önlem ve belgeler', tur: 'kod' };
    // Noktasız dört hane bir kanunun numarasıysa (5607, 4458) kanun önce gelir; aynı numaralı pozisyon hemen altındadır.
    const kanun = belge.filter(b => b.tam), once = kod.length === 4 && !q.includes('.') && kanun.some(b => b.kanun), masa = { yol: 'hesap/?gtip=' + kod, ad: noktali(kod) + ' için vergi hesapla', yer: 'Vergi Masası', tur: 'kod' };
    const sonuc = ayikla([...(uyan.length && !once ? [satir, ...kanun] : [...kanun, satir]), ...(uyan.length ? [masa] : []), ...guclu, mevzuatta(q)]).slice(0, EN_COK);
    return { q, sonuc, bulundu: uyan.length > 0 || kanun.length > 0 || guclu.length > 0 };
  }
  const soru = sorular ? soruAra(q, sorular, 3, guclu.length ? .93 : .84) : [];
  const kesinBelge = belge.filter(b => b.tam || !guclu.length), obur = belge.filter(b => !kesinBelge.includes(b));
  // Bölüm listesinde güçlü karşılık yoksa yazılan bir eşya adı olabilir: resmî cetvelde geçiyorsa Araştırma öne çıkar.
  let esya = false;
  if (!guclu.length && !kesinBelge.some(b => b.tam)) { const l = await al(() => kaynak.esya(q)); esya = Boolean(l?.length && l[0].tam); }
  // Eşya adı yolculukla birlikte yazıldıysa (“bilgisayar getirmek”) önce yolcu rehberi, sonra eşyanın kendisi.
  const yolculuk = esya && sozler(q).some(w => w.startsWith('getir')) ? [YOLCU] : [];
  if (!guclu.length && !esya && !(hedef[0]?.puan > .6)) hedef.push(...tekSoz(q));
  const enIyiSoru = (soru[0]?.puan ?? 0) > (hedef[0]?.puan ?? 0) ? soru : [], a = arastir(q);
  if (esya) a.ad = `“${q}”: GTİP, vergi ve belgeler`;
  const sirali = guclu.length ? [...kesinBelge, ...guclu, ...soru, ...hedef.filter(h => h.puan >= YAKIN), ...obur, a, mevzuatta(q)]
    : esya ? [...yolculuk, a, ...soru, ...hedef, ...belge, mevzuatta(q)]
      : [...belge, ...enIyiSoru, ...hedef.sort((a, b) => b.puan - a.puan || a.sira - b.sira).slice(0, 3), ...soru, a, mevzuatta(q)];
  const bulundu = guclu.length > 0 || esya || belge.length > 0 || soru.length > 0 || hedef.some(h => h.puan >= .6);
  const son = [a, mevzuatta(q)], liste = ayikla(sirali), ust = liste.filter(x => !son.some(s => s.yol === x.yol));
  if (!bulundu) return { q, sonuc: ayikla([a, mevzuatta(q), ...hedefAra(q, .3).slice(0, 3)]), bulundu };
  // Eşya araması her zaman listede kalır; uzun listede en alttaki bölüm onun yerini alır.
  return { q, sonuc: esya ? liste.slice(0, EN_COK) : [...ust.slice(0, EN_COK - 1), a], bulundu };
}
const KUTUPHANE = new WeakMap();
const kutuphaneAl = d => { if (!KUTUPHANE.has(d)) KUTUPHANE.set(d, kutuphane(d, [])); return KUTUPHANE.get(d); };

/** Tarayıcıdaki yükleyiciler: hiçbiri sayfa açılışında inmez, her dosya bir kez alınır. */
export function tarayiciKaynagi(kok = new URL('../', import.meta.url)) {
  const bellek = new Map();
  const bir = (ad, f) => { if (!bellek.has(ad)) bellek.set(ad, f().catch(e => { bellek.delete(ad); throw e; })); return bellek.get(ad); };
  const json = yol => bir(yol, () => fetch(new URL(yol, kok)).then(r => { if (!r.ok) throw new Error(yol); return r.json(); }));
  return {
    sorular: () => bir('sorular', () => sorulariTopla(s => import(new URL(`data/${s}/sss.js`, kok)))),
    mevzuat: () => json('data/mevzuat/dizin.json'),
    cetvel: hane => json(`data/tgtc/${hane}.json`),
    esya: async q => { const m = await import('./gtip-ad-arama.js'); return m.adaGoreAra(await m.cetvelIndeksi(), q, 1); },
  };
}
export async function sorulariTopla(yukle) {
  const l = await Promise.all(SORU_SAYFALARI.map(async ([sayfa, yer]) => (await yukle(sayfa)).SORULAR.map(x => ({ sayfa, yer, id: x.id, s: x.s }))));
  return l.flat();
}
