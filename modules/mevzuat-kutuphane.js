// Mevzuat kütüphanesi: künye dizini, belgeler arası ilişkiler ve metin araması. Tarayıcıdan bağımsızdır; testlenebilir.
// Veri: data/mevzuat/ (scripts/mevzuat-kur.py). İlişkiler belgelerin kendi metnindeki açık atıflardan ve resmî listelerden gelir.

const HARF = { İ: 'i', I: 'i', ı: 'i', Ç: 'c', ç: 'c', Ğ: 'g', ğ: 'g', Ö: 'o', ö: 'o', Ş: 's', ş: 's', Ü: 'u', ü: 'u', Â: 'a', â: 'a', Î: 'i', î: 'i', Û: 'u', û: 'u' };
/** Uzunluğu değiştirmeyen sadeleştirme (scripts/mevzuat-kur.py FOLD ile aynı). */
export const sade = s => String(s ?? '').replace(/[İIıÇçĞğÖöŞşÜüÂâÎîÛû]/g, c => HARF[c]).toLowerCase();
export const KOK = 7;

export const TURLER = Object.freeze({
  sozlesme: { ad: 'Uluslararası', tek: 'Uluslararası anlaşma', sira: 0 },
  kanun: { ad: 'Kanun', tek: 'Kanun', sira: 1 },
  khk: { ad: 'Kanun', tek: 'Kanun hükmünde kararname', sira: 1 },
  cbk: { ad: 'Kanun', tek: 'Cumhurbaşkanlığı kararnamesi', sira: 1 },
  karar: { ad: 'Karar', tek: 'Karar', sira: 2 },
  tuzuk: { ad: 'Yönetmelik', tek: 'Tüzük', sira: 3 },
  yonetmelik: { ad: 'Yönetmelik', tek: 'Yönetmelik', sira: 3 },
  teblig: { ad: 'Tebliğ', tek: 'Tebliğ', sira: 4 },
  cbgenelge: { ad: 'Genelge', tek: 'Cumhurbaşkanlığı genelgesi', sira: 5 },
  genelge: { ad: 'Genelge', tek: 'Genelge', sira: 5 },
  yazi: { ad: 'Tasarruflu yazı', tek: 'Tasarruflu yazı', sira: 6 },
});
export const TUR_SIRASI = Object.freeze(['Uluslararası', 'Kanun', 'Karar', 'Yönetmelik', 'Tebliğ', 'Genelge', 'Tasarruflu yazı']);

/** Belge türünün görünen adı; eski kararlar yıl/numara yazılır ve Bakanlar Kurulu kararıdır. */
export function turAdi(b) {
  if (b.t !== 'karar') return TURLER[b.t].tek;
  return /\//.test(b.n ?? '') ? 'Bakanlar Kurulu Kararı' : 'Cumhurbaşkanı Kararı';
}

/** Resmî adres. mevzuat.gov.tr belgelerinde kimlik “tür.tertip.no”dur. */
export function resmiAdres(b) {
  if (b.u) return b.u;
  const [t, ter, no] = b.i.split('.');
  return `https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=${no}&MevzuatTur=${t}&MevzuatTertip=${ter}`;
}

const GRUPLAR = [
  // [yön, tür, ad, süzgeç]
  ['cikan', 'd', 'Dayandığı mevzuat'],
  ['cikan', 'o', 'Onayladığı ya da uyguladığı anlaşma'],
  ['giren', 'k', 'Bunu yürürlükten kaldıran'],
  ['giren', 'g', 'Bunu değiştirenler'],
  ['giren', 'd', 'Buna dayanarak çıkarılanlar'],
  ['giren', 'o', 'Onay, ek ve ortak komite kararları'],
  ['giren', 'a', 'Uygulamasını anlatan genelge ve yazılar', b => b.t === 'genelge' || b.t === 'yazi'],
  ['giren', 'a', 'Buna atıf yapan diğer mevzuat', b => b.t !== 'genelge' && b.t !== 'yazi'],
  ['cikan', 'g', 'Değiştirdiği'],
  ['cikan', 'k', 'Yürürlükten kaldırdığı'],
  ['cikan', 'a', 'Atıf yaptığı mevzuat'],
];

export function kutuphane(dizin, iliski) {
  const B = dizin.belgeler;
  const sira = new Map(B.map((b, i) => [b.i, i]));
  const cikan = new Map(), giren = new Map();
  const koy = (m, k, v) => { const a = m.get(k); if (a) a.push(v); else m.set(k, [v]); };
  for (const [a, tur, am, h, hm] of iliski) {
    koy(cikan, a, { tur, m: am, diger: h, dm: hm });
    koy(giren, h, { tur, m: hm, diger: a, dm: am });
  }
  const ad = B.map(b => ' ' + sade([b.a, b.n, turAdi(b)].join(' ')).replace(/[^a-z0-9/]+/g, ' ') + ' ');
  const etki = B.map((_, i) => new Set((giren.get(i) ?? []).map(x => x.diger)).size);

  const madSira = m => { const x = /(\d+)/.exec(m); return (/^Geçici/.test(m) ? 1e5 : /^Ek/.test(m) ? 1e4 : 0) + (x ? +x[1] : 0); };
  /** Aynı belgenin birden çok maddesindeki bağlar tek satırda toplanır. */
  function topla(liste) {
    const g = new Map();
    for (const x of liste) {
      const e = g.get(x.diger) ?? { belge: B[x.diger], m: new Set(), dm: new Set() };
      if (x.m) e.m.add(x.m);
      if (x.dm) e.dm.add(x.dm);
      g.set(x.diger, e);
    }
    return [...g.values()].map(e => ({ belge: e.belge, m: [...e.m].sort((a, b) => madSira(a) - madSira(b)), dm: [...e.dm].sort((a, b) => madSira(a) - madSira(b)) }))
      .sort((a, b) => TURLER[a.belge.t].sira - TURLER[b.belge.t].sira || (b.belge.g ?? b.belge.n ?? '').localeCompare(a.belge.g ?? a.belge.n ?? ''));
  }
  /** Belgenin (madde verilirse yalnız o maddenin) ilişkileri: [{ad, yon, tur, liste}] */
  function gruplar(id, madde = null) {
    const i = sira.get(id);
    const al = (m, yon) => (m.get(i) ?? []).filter(x => (madde === null || x.m === madde) && x.diger !== i).map(x => ({ ...x, yon }));
    let hepsi = [...al(cikan, 'cikan'), ...al(giren, 'giren')];
    if (madde !== null) {   // maddede bir belge, daha güçlü bağı varsa ayrıca “atıf” olarak sayılmaz
      const guclu = new Set(hepsi.filter(x => x.tur !== 'a').map(x => x.yon + x.diger));
      hepsi = hepsi.filter(x => x.tur !== 'a' || !guclu.has(x.yon + x.diger));
    }
    return GRUPLAR.map(([yon, tur, adi, suz]) => ({
      ad: adi, yon, tur, liste: topla(hepsi.filter(x => x.yon === yon && x.tur === tur && (!suz || suz(B[x.diger])))),
    })).filter(g => g.liste.length);
  }
  /** Dayanak zinciri: belgenin üstündeki mevzuat, kat kat (en üst ilk). Her belge bir kez yazılır. */
  function zincir(id) {
    const kat = []; const gorulen = new Set([sira.get(id)]);
    let sinir = [sira.get(id)];
    while (sinir.length && kat.length < 4) {
      const ust = [];
      for (const i of sinir) for (const x of cikan.get(i) ?? []) if ((x.tur === 'd' || x.tur === 'o') && !gorulen.has(x.diger)) { gorulen.add(x.diger); ust.push(x.diger); }
      if (ust.length) kat.unshift(ust.map(i => B[i]).sort((a, b) => TURLER[a.t].sira - TURLER[b.t].sira));
      sinir = ust;
    }
    return kat;
  }
  const maddeSayilari = id => {
    const out = new Map();
    for (const x of giren.get(sira.get(id)) ?? []) if (x.m) { const s = out.get(x.m) ?? new Set(); s.add(x.diger); out.set(x.m, s); }
    return new Map([...out].map(([m, s]) => [m, s.size]));
  };

  // “gk 235”, “4458 m.235”, “gümrük yönetmeliği 181. madde”
  const KISA = { gk: '1.5.4458', gy: '7.5.13472', kmk: '1.5.5607', otv: '1.5.4760', kdv: '1.5.3065', vuk: '1.4.213', aatuhk: '1.3.6183' };
  function maddeIstegi(q) {
    const m = /^(.{2,}?)[\s,.-]*(?:m\.|md\.?|madde|mad\.)?\s*(\d{1,3}(?:\/[a-zçğıöşü])?)\s*\.?\s*(?:maddesi|madde|md\.?)?$/i.exec(q.trim());
    if (!m) return null;
    const a = sade(m[1]).replace(/[^a-z0-9/]+/g, ' ').trim();
    let i = KISA[a] ? sira.get(KISA[a]) : undefined;
    if (i === undefined) i = B.findIndex(b => (b.t === 'kanun' || b.t === 'karar') && b.n === a && b.x);
    if (i < 0 || i === undefined) { const s = B.findIndex(b => b.x && sade(b.a).replace(/[^a-z0-9/]+/g, ' ').trim() === a); i = s; }
    return i >= 0 && B[i].x ? { belge: B[i], madde: m[2].toUpperCase() } : null;
  }

  /** Yürürlük durumu: {kod, grup, ad, dayanak}. grup: var, yok, ileri, ara (değişiklik metni, onay, doğrulanmadı). */
  const durum = b => dizin.yururluk?.[b.v];

  const sozcukler = q => sade(q).match(/[a-z0-9/]{2,}/g) ?? [];
  const kokler = q => [...new Set((sade(q).match(/[a-z0-9]{3,}/g) ?? []).map(w => w.slice(0, KOK)))];
  const parcalar = q => [...new Set(kokler(q).map(w => w.slice(0, 2)))].filter(p => dizin.ara.includes(p));

  /** Ada göre ve (yüklendiyse) metne göre arama. ara: { önEk: {kök: farklar} } */
  function bul(q, { tur = null, konu = null, rejim = null, yururlukte = false, ara = {} } = {}) {
    const w = sozcukler(q);
    const puan = new Map();
    if (!w.length) B.forEach((_, i) => puan.set(i, 0));
    else {
      ad.forEach((h, i) => {
        let p = 0;
        for (const t of w) { const at = h.indexOf(t); if (at < 0) return; p += h[at - 1] === ' ' ? (/[^a-z0-9/]/.test(h[at + t.length]) ? 3 : 2) : .5; }
        if (B[i].n && w.includes(sade(B[i].n))) p += 8;
        puan.set(i, 100 + 10 * p / w.length);
      });
      let ortak = null;
      for (const k of kokler(q)) {
        const d = ara[k.slice(0, 2)]; const s = new Set();
        if (d) for (const [kok, fark] of Object.entries(d)) if (kok.startsWith(k)) { let n = 0; for (const f of fark) { n += f; s.add(n); } }
        ortak = ortak ? new Set([...ortak].filter(x => s.has(x))) : s;
      }
      for (const i of ortak ?? []) if (!puan.has(i)) puan.set(i, 0);
    }
    return [...puan].filter(([i]) => (!tur || TURLER[B[i].t].ad === tur) && (konu === null || B[i].k === konu) && (rejim === null || B[i].r?.includes(rejim)) && (!yururlukte || durum(B[i])?.grup === 'var'))
      .map(([i, p]) => ({ belge: B[i], i, metinde: w.length > 0 && p < 100,
        puan: p + 6 * Math.log2(1 + etki[i]) - TURLER[B[i].t].sira - (durum(B[i])?.grup === 'yok' ? 12 : 0) + (B[i].g ? (+B[i].g.slice(0, 4) - 2000) / 10 : 0) }))
      .sort((a, b) => b.puan - a.puan || a.i - b.i);
  }
  return { B, durum, sira, etki, gruplar, zincir, maddeSayilari, maddeIstegi, bul, parcalar, kokler, belge: id => B[sira.get(id)] };
}

/** Metinde aramayı en iyi karşılayan madde ve kısa alıntı. */
export function enIyiMadde(maddeler, kokler, uzunluk = 230) {
  let iyi = null;
  for (const x of maddeler) {
    const h = sade((x.b ?? '') + '\n' + (x.t ?? ''));
    let p = 0, ilk = -1;
    for (const k of kokler) { const m = new RegExp('(?<![a-z0-9])' + k).exec(h); if (m) { p += 1 + (m.index < (x.b ?? '').length ? .5 : 0); if (ilk < 0 || m.index < ilk) ilk = m.index; } }
    if (p && (!iyi || p > iyi.p)) iyi = { p, x, ilk: Math.max(0, ilk - (x.b ?? '').length - 1) };
  }
  if (!iyi) return null;
  const t = iyi.x.t ?? ''; let a = Math.max(0, iyi.ilk - 70); if (a) a = t.indexOf(' ', a) + 1;
  return { n: iyi.x.n ?? '', b: iyi.x.b ?? '', parca: (a ? '…' : '') + t.slice(a, a + uzunluk).replace(/\s+/g, ' ').trim() + (a + uzunluk < t.length ? '…' : '') };
}

/** Metni, aranan köklerle başlayan sözcüklere göre böler: [{t, v}] (v: vurgulu). */
export function vurgula(metin, kokler) {
  if (!kokler.length) return [{ t: metin, v: false }];
  const h = sade(metin), d = new RegExp('(?<![a-z0-9])(?:' + kokler.join('|') + ')[a-z0-9]*', 'g');
  const out = []; let son = 0;
  if (h.length !== metin.length) return [{ t: metin, v: false }];
  for (const m of h.matchAll(d)) { if (m.index > son) out.push({ t: metin.slice(son, m.index), v: false }); out.push({ t: metin.slice(m.index, m.index + m[0].length), v: true }); son = m.index + m[0].length; }
  if (son < metin.length) out.push({ t: metin.slice(son), v: false });
  return out;
}
