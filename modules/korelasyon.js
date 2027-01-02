// Yıllar arası kod değişikliği (korelasyon): iki tarife ağacı karşılaştırılır, kaldırılan kodun olası karşılığı aranır.
// Sayfa ve tarayıcı ile scripts/tarife-yili.mjs aynı kuralları kullanır. Eşleştirme tahmin edilmez: resmî tablo yoksa
// bulunan kodlar yalnız “aday” olarak, hangi ölçüyle bulunduğu yazılarak gösterilir.

const sade = s => s.replace(/\s+/g, ' ').replace(/[\s:;.,]+$/, '').trim().toLocaleLowerCase('tr');
export const kalintiMi = metin => /^diğer/.test(sade(metin));

// Yalnız yazım farkı metin değişikliği sayılmaz: kelime içine giren boşluk (“edil memiş”), kesme, tire ve noktalama,
// cetveldeki “I/l” karışıklığı (“DiğerIeri”), eksik işaretli harf (“capı”) ve satıra yapışan dipnot (“Diğerleri (1) …”).
// Sayıların içindeki virgül ve nokta korunur.
// “87.01.10” ile “8701.10” aynı alt pozisyondur.
const bosluksuz = s => sade(s.replace(/^(Diğerleri) \(\d\) .+$/, '$1').replace(/\s\(\d\)\s*$/, '')
  .replace(/(\d\d)\.\s+(?=\d\d)/g, '$1.').replace(/(\d\d)\.(\d\d)\.(?=\d\d)/g, '$1$2.'))
  .normalize('NFD').replace(/\p{M}/gu, '').replace(/[ıl]+/g, 'l').replace(/(?<!\d)[.,]|[.,](?!\d)|[\s'’"“”:;-]/g, '');
export const imza = yol => yol.map(bosluksuz).join('›');

/** Ağaç satırlarından 12 haneli kodlar: kod → [pozisyon metni, …, kendi metni]. satirlar: [[kod, tire, tanım], …] */
export function kodYollari(satirlar) {
  const ust = [], out = new Map();
  for (const [kod, tire, metin] of satirlar) {
    while (ust.length && ust.at(-1).tire >= tire) ust.pop();
    if (kod.length === 12) out.set(kod, [...ust.map(u => u.metin), metin]);
    ust.push({ tire, metin });
  }
  return out;
}

/** Ara başlıklar: pozisyon + metin yolu → altındaki 12 haneli kodlar. Aynı yol iki kez geçerse belirsizdir, null olur. */
function araBasliklar(satirlar) {
  const ust = [], out = new Map();
  satirlar.forEach(([kod, tire, metin], i) => {
    while (ust.length && ust.at(-1).tire >= tire) ust.pop();
    ust.push({ tire, metin });
    if (kod.length === 12) return;
    const alt = [];
    for (let j = i + 1; j < satirlar.length && satirlar[j][1] > tire; j++) if (satirlar[j][0].length === 12) alt.push(satirlar[j][0]);
    const a = (alt[0] ?? '').slice(0, 4) + imza(ust.map(u => u.metin));
    out.set(a, out.has(a) ? null : alt);
  });
  return out;
}

/**
 * Bir faslın eski ve yeni ağacını karşılaştırır.
 * Dönüş: kalkan { kod: { t: tanım yolu, d: durum, y: [yeni kodlar], h: ortak hane } }, eklenen { kod: tanım yolu },
 * degisen [{ e: eski metin, y: yeni metin, k: [kodlar] }] (kodu aynı kalıp kendisinin ya da üst başlığının metni değişenler).
 * Durumlar: resmi (resmî tablodan), bolunen (satırı aynı metinle ara başlık olmuş, altında yalnız yeni kodlar var),
 * ayni (aynı pozisyonda tanımı birebir aynı tek yeni kod), aday (aynı alt açılımdaki yeni ya da metni değişen kodlar),
 * yok (karşılığı doğrulanmadı).
 */
export function fasilKarsilastir(eskiSatirlar, yeniSatirlar, resmi = {}) {
  const eski = kodYollari(eskiSatirlar), yeni = kodYollari(yeniSatirlar);
  const eklenenler = [...yeni.keys()].filter(k => !eski.has(k)).sort();
  const kalkanlar = [...eski.keys()].filter(k => !yeni.has(k)).sort();
  const farkli = [...yeni.keys()].filter(k => eski.has(k) && imza(eski.get(k)) !== imza(yeni.get(k)));

  const gruplar = new Map();
  for (const k of farkli) {
    const a = eski.get(k), b = yeni.get(k);
    // Yolun farklı kalan parçası: baştan ve sondan aynı olan başlıklar atılır.
    let i = 0; while (i < a.length && i < b.length && bosluksuz(a[i]) === bosluksuz(b[i])) i++;
    let j = 0; while (j < a.length - i && j < b.length - i && bosluksuz(a.at(-1 - j)) === bosluksuz(b.at(-1 - j))) j++;
    const e = a.slice(i, a.length - j).join(' › '), y = b.slice(i, b.length - j).join(' › '), anahtar = k.slice(0, 4) + '|' + e + '|' + y;
    if (!gruplar.has(anahtar)) gruplar.set(anahtar, { e, y, k: [] });
    gruplar.get(anahtar).k.push(k);
  }

  const say = new Map();
  for (const k of kalkanlar) { const a = k.slice(0, 4) + imza(eski.get(k)); say.set(a, (say.get(a) ?? 0) + 1); }
  const havuz = [...new Set([...eklenenler, ...farkli])].sort();
  const basliklar = araBasliklar(yeniSatirlar), yeniler = new Set(eklenenler), kalkan = {};
  for (const k of kalkanlar) {
    const yol = eski.get(k), kayit = { t: yol.join(' › ') };
    const ayni = eklenenler.filter(n => n.slice(0, 4) === k.slice(0, 4) && imza(yeni.get(n)) === imza(yol));
    const alt = basliklar.get(k.slice(0, 4) + imza(yol));
    if (resmi[k]) Object.assign(kayit, { d: 'resmi', y: [...resmi[k]] });
    else if (alt?.length && alt.every(n => yeniler.has(n))) Object.assign(kayit, { d: 'bolunen', y: alt });
    // “Diğerleri” satırının metni aynı kalsa da kapsamı komşularına göre değişir; tek başına eşleşme sayılmaz.
    else if (ayni.length === 1 && say.get(k.slice(0, 4) + imza(yol)) === 1 && !kalintiMi(yol.at(-1))) Object.assign(kayit, { d: 'ayni', y: ayni });
    else {
      const hane = [10, 8, 6].find(h => havuz.some(n => n.startsWith(k.slice(0, h))));
      Object.assign(kayit, hane ? { d: 'aday', y: havuz.filter(n => n.startsWith(k.slice(0, hane))), h: hane } : { d: 'yok', y: [] });
    }
    kalkan[k] = kayit;
  }
  return { kalkan, eklenen: Object.fromEntries(eklenenler.map(k => [k, yeni.get(k).join(' › ')])), degisen: [...gruplar.values()] };
}

/** Bir kodun bir geçişteki durumu; geçişte adı geçmiyorsa null. */
export function kodDurumu(gecis, kod) {
  if (Object.hasOwn(gecis.kalkan, kod)) return { tur: 'kalkan', ...gecis.kalkan[kod] };
  const eskiler = Object.keys(gecis.kalkan).filter(e => gecis.kalkan[e].y.includes(kod)).map(e => ({ kod: e, ...gecis.kalkan[e] }));
  if (Object.hasOwn(gecis.eklenen, kod)) return { tur: 'eklenen', t: gecis.eklenen[kod], eskiler };
  const g = gecis.degisen.find(x => x.k.includes(kod));
  return g ? { tur: 'degisen', e: g.e, y: g.y, eskiler } : null;
}

/**
 * Kod hangi yılın cetvelinde var: seçili yılın ağacından yola çıkılır, geçişler ileri ve geri izlenir.
 * yillar ve gecisler eskiden yeniye sıralıdır; yıl içi değişiklik o yılın ağacına işlenmiştir. Dönüş: Map(yıl → var mı).
 */
export function kodunYillari(kod, yil, varMi, yillar, gecisler) {
  const out = new Map([[yil, varMi]]), sira = yillar.map(y => y.yil), i = sira.indexOf(yil);
  const olay = g => Object.hasOwn(g.kalkan, kod) ? 'kalkan' : Object.hasOwn(g.eklenen, kod) ? 'eklenen' : null;
  let v = varMi;
  for (const y of sira.slice(i + 1)) {
    for (const g of gecisler) if (g.yeni === y && olay(g)) v = olay(g) === 'eklenen';
    out.set(y, v);
  }
  v = varMi;
  for (let j = i; j > 0; j--) {
    for (const g of [...gecisler].reverse()) if (g.yeni === sira[j] && olay(g)) v = olay(g) === 'kalkan';
    out.set(sira[j - 1], v);
  }
  return out;
}

/** Yıl içinde açılan ya da kaldırılan kodun notu. Var/yok bilgisi yıl sonunundur; işlem tarihi yıl içindeyse bu not belirler. */
export function yilIciNotu(kod, yil, gecisler) {
  const gun = g => g.yururluk.split('-').reverse().join('.');
  return gecisler.filter(g => g.eski === yil && g.yeni === yil).flatMap(g => Object.hasOwn(g.kalkan, kod) ? [gun(g) + ' tarihinde kaldırıldı, öncesinde vardı']
    : Object.hasOwn(g.eklenen, kod) ? [gun(g) + ' tarihinde açıldı, öncesinde yoktu'] : []).join('; ');
}

/**
 * Kaldırılan kodun bugünkü cetveldeki olası karşılıkları: her geçişte kaldırılan kod yeni kodlarıyla değiştirilir.
 * Dönüş: { kodlar, kopan (karşılığı bulunamadığı için izi kaybolan ara kodlar), resmi (her adım resmî tablodan mı) }; kod hiç kalkmadıysa null.
 */
export function bugunkuKodlar(kod, gecisler) {
  let kodlar = [kod], resmi = true, adim = 0;
  const kopan = [];
  for (const g of gecisler) {
    const yeni = new Set();
    for (const k of kodlar) {
      const r = Object.hasOwn(g.kalkan, k) ? g.kalkan[k] : null;
      if (!r) { yeni.add(k); continue; }
      adim++; resmi &&= r.d === 'resmi';
      if (r.y.length) r.y.forEach(n => yeni.add(n)); else kopan.push(k);
    }
    kodlar = [...yeni];
  }
  return adim ? { kodlar: kodlar.sort(), kopan, resmi } : null;
}

/** Karşılığın neye dayandığı, ekranda gösterilen sözle. */
export function dayanakMetni(kayit) {
  if (kayit.d === 'resmi') return 'Resmî eşleştirme tablosundan.';
  if (kayit.d === 'bolunen') return 'Cetveldeki satırı duruyor, altı yeni kodlara ayrılmış. Resmî eşleştirme değildir; eşyaya uyanı seç.';
  if (kayit.d === 'ayni') return 'Tanımı birebir aynı olan yeni kod. Resmî eşleştirme değildir; iki cetvel karşılaştırılarak bulundu.';
  if (kayit.d === 'aday') return 'İlk ' + kayit.h + ' hanesi aynı olan yeni açılımlar. Resmî eşleştirme değildir; eşyaya uyanı seç.';
  return 'Karşılığı doğrulanmadı. Pozisyonun yeni hâline bak.';
}

// ---------- Veri ----------
// Yıl listesi data/tarife/yillar.json içindedir (scripts/tarife-yili.mjs yazar); yollar data/ klasörüne göredir.
const oku = yol => fetch(new URL('../data/' + yol, import.meta.url)).then(r => { if (!r.ok) throw new Error(yol + ' ' + r.status); return r.json(); });
const bellek = new Map();
export const veriOku = yol => {
  if (!bellek.has(yol)) bellek.set(yol, oku(yol).catch(e => { bellek.delete(yol); throw e; }));
  return bellek.get(yol);
};
export const yillarYukle = () => veriOku('tarife/yillar.json');
/** Bütün geçişler; fasıl verilirse yalnız o faslın kodları (küçük dosya, GTİP kartı için). */
export async function gecislerYukle(fasil) {
  const { gecisler, fasillar } = await yillarYukle();
  if (fasil) {
    const f = fasillar.includes(fasil) ? await veriOku('tarife/korelasyon/fasil/' + fasil + '.json') : {};
    return gecisler.map(g => ({ ...g, ...(f[g.id] ?? { resmi: null, kalkan: {}, eklenen: {}, degisen: [] }) }));
  }
  return Promise.all(gecisler.map(async g => ({ ...g, ...await veriOku(g.dosya) })));
}
