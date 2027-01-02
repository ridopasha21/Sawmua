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

/** Yapılan işe göre başlıklar (data/mevzuat/is.json). secim: “ithalat”, “ithalat/gecici” ya da “yok” (sınıflanmayan). */
export function isBasligi(veri) {
  const uyar = (id, secim) => {
    const s = veri.belgeler[id];
    return secim === 'yok' ? !s : !!s && s.some(k => k === '*' || k === secim || k.startsWith(secim + '/'));   // “*”: her başlıkta (Kanun ve Yönetmelik)
  };
  const bul = secim => {
    const [k, a] = secim.split('/'), b = veri.basliklar.find(x => x.k === k), alt = a && b?.alt.find(x => x.k === a);
    return secim === 'yok' ? { baslik: { k: 'yok', ad: 'Sınıflanmadı', alt: [] } } : b && (!a || alt) ? { baslik: b, alt: alt || null } : null;
  };
  return { basliklar: veri.basliklar, uyar, bul };
}

export function kutuphane(dizin, iliski) {
  const B = dizin.belgeler;
  const sira = new Map(B.map((b, i) => [b.i, i]));
  const cikan = new Map(), giren = new Map();
  const koy = (m, k, v) => { const a = m.get(k); if (a) a.push(v); else m.set(k, [v]); };
  for (const [a, tur, am, h, hm] of iliski) {
    koy(cikan, a, { tur, m: am, diger: h, dm: hm });
    koy(giren, h, { tur, m: hm, diger: a, dm: am });
  }
  const ad = B.map(b => ' ' + sade([b.a, b.n, b.n && b.t !== 'teblig' ? 'sayılı' : '', turAdi(b)].join(' ')).replace(/[^a-z0-9/]+/g, ' ') + ' ');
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

  // “gk 235”, “gk235”, “4458 m.235/1-c”, “gümrük yönetmeliği 181. madde”, “kaçakçılık kanunu 3”, “235. madde”
  const KISA = { gk: '1.5.4458', gy: '7.5.13472', kmk: '1.5.5607', otv: '1.5.4760', kdv: '1.5.3065', vuk: '1.4.213', aatuhk: '1.3.6183', tck: '1.5.5237', cmk: '1.5.5271', ttk: '1.5.6102', karar: '20.5.200915481' };
  const ISTEK = /^(.*?)[\s,.\-:]*\b(?:(gecici|ek|mukerrer)\s+)?(?:(?:m|md|mad|madde)\b\.?\s*)?(\d{1,4})(\s?\/\s?[a-z](?![a-z0-9]))?((?:\s?[/-]\s?(?:\d{1,2}|[a-z]))*)\s*\.?\s*(?:(?:nci|inci|uncu|ncu)?\s*(?:madde|maddesi|md)\b\.?)?$/;
  const TEK_HARF = /(?:^| )[a-z](?: |$)/;
  const adi = s => sade(s).replace(/[^a-z0-9/]+/g, ' ').trim();
  function belgeIstegi(a) {
    if (KISA[a] && sira.has(KISA[a])) return belgeBul(KISA[a]);
    const no = /^(\d{1,4}(?:\/\d+)?)(?: sayili)?(?: .*)?$/.exec(a);
    if (no) return B.find(b => ['kanun', 'khk', 'karar'].includes(b.t) && b.n === no[1] && b.x) ?? null;
    const aday = B.filter(b => b.x && durum(b)?.grup === 'var');
    const tam = aday.find(b => adi(b.a) === a);
    if (tam) return tam;
    // Kısaltılmış ad: “kaçakçılık kanunu”. Yalnız kanun ve yönetmelikte, tek belgeye uyuyorsa.
    const w = a.split(' '), son = w.at(-1);
    if (w.length < 2 || !/^(?:kanun|yonetmelig|yonetmelik)/.test(son)) return null;
    const kok = w.slice(0, -1).map(x => x.slice(0, KOK)), t = son.startsWith('kanun') ? 'kanun' : 'yonetmelik';
    const u = aday.filter(b => b.t === t && kok.every(k => (' ' + adi(b.a)).includes(' ' + k))).sort((x, y) => etki[sira.get(y.i)] - etki[sira.get(x.i)]);
    return u.length === 1 || (u.length > 1 && etki[sira.get(u[0].i)] > 5 * (1 + etki[sira.get(u[1].i)])) ? u[0] : null;
  }
  const belgeBul = id => B[sira.get(id)];
  /** Aranan yazı bir maddeyi gösteriyorsa: [{belge, madde}]. Belge adı yoksa Kanun ve Yönetmelik birlikte önerilir. */
  function maddeIstekleri(q) {
    const s = sade(q).trim(), m = ISTEK.exec(s.replace(/^(gk|gy|kmk|otv|kdv|vuk|tck|cmk|ttk)(?=\d)/, '$1 '));
    if (!m) return [];
    const on = { gecici: 'Geçici ', ek: 'Ek ', mukerrer: 'Mükerrer ' }[m[2]] ?? '';
    const harf = (m[4] ?? '').replace(/[\s/]/g, '').toUpperCase(), madde = on + m[3];
    const a = adi(m[1].replace(/\b(?:sayili)\b/g, ' ')).replace(/\s+/g, ' ');
    const secim = belge => ({ belge, madde: harf && harfliVar(belge, madde + '/' + harf) ? madde + '/' + harf : madde });
    if (!a) return /\bm(?:d|ad|adde(?:si)?)?\b/.test(s) || on ? ['1.5.4458', '7.5.13472'].filter(i => sira.has(i)).map(i => secim(belgeBul(i))) : [];
    const b = belgeIstegi(a);
    return b?.x && !(/^\d+$/.test(a) && /^\s*\d+\s*\/\s*\d+\s*$/.test(s)) ? [secim(b)] : [];
  }
  const maddeIstegi = q => maddeIstekleri(q)[0] ?? null;

  // --- madde araması (data/mevzuat/madde.json ve ara-madde/) ---
  let M = null, harfli = new Set();
  function maddeleriKoy(veri) {
    M = { ara: new Set(veri.ara), hepsi: [] };
    for (const [i, liste] of veri.belgeler) {
      const say = maddeSayilari(B[i].i);
      for (const [n, b, uz] of liste) { M.hepsi.push({ i, n, b, uz, baslik: ' ' + adi(b) + ' ', atif: say.get(n) ?? 0 }); if (n.includes('/')) harfli.add(B[i].i + ' ' + n); }
    }
  }
  const adlar = new Set(B.filter(b => /^(?:kanun|khk|yonetmelik|karar)$/.test(b.t)).map(b => adi(b.a)));
  const harfliVar = (b, n) => !M || !b || harfli.has(b.i + ' ' + n);
  // Muayenede en çok başvurulan metinler eşit uyan maddelerde öne geçer.
  const ONCELIK = { '1.5.4458': 5, '7.5.13472': 5, '20.5.200915481': 5, '1.5.5607': 4, '7.5.19689': 2, '1.5.4760': 2, '1.5.3065': 2 };
  const BOS = new Set(['sayili', 'numaral', 'madde', 'maddesi', 'kanun', 'kanunu', 'kanunun', 'hakkind']);
  /** Aranan sözcüklerin hepsini içeren maddeler. ara: { önEk: {kök: farklar} } (ara-madde/) */
  function maddeBul(q, { tur = null, konu = null, rejim = null, uygun = null, ara = {} } = {}) {
    // Bir belgenin adı ya da maddesi yazıldıysa aranan belli demektir.
    if (!M || maddeIstekleri(q).length || adlar.has(adi(q)) || TEK_HARF.test(adi(q))) return [];
    const en = new Map();
    for (const y of yazimlar(q)) {
      const kk = kokler(y).filter(k => !BOS.has(k)); if (!kk.length || kk.every(k => /^\d+$/.test(k))) continue;
      const bulunan = kesisim(kk, ara);
      for (const no of bulunan) {
        const m = M.hepsi[no]; if (!m) continue;
        const b = B[m.i];
        if ((tur && TURLER[b.t].ad !== tur) || (konu !== null && b.k !== konu) || (rejim !== null && !b.r?.includes(rejim)) || (uygun && !uygun(b.i))) continue;
        const baslikta = kk.filter(k => m.baslik.includes(' ' + k)).length / kk.length;
        const puan = 14 * baslikta + (baslikta === 1 ? 6 : 0) + (ONCELIK[b.i] ?? 0) + Math.log2(1 + m.atif) + .5 * Math.log2(1 + etki[m.i]) - 1.6 * Math.log2(1 + m.uz / 400);
        if (!(en.get(no)?.puan >= puan)) en.set(no, { belge: b, madde: m.n, baslik: m.b, puan, kokler: kk });
      }
    }
    return en.size > 900 ? [] : [...en.values()].sort((x, y) => y.puan - x.puan);   // çok genel sözcükte liste işe yaramaz
  }
  function kesisim(kk, ara) {
    let ortak = null;
    for (const k of kk) {
      const d = ara[k.slice(0, 2)], s = new Set();
      if (d) for (const [kok, fark] of Object.entries(d)) if (kok.startsWith(k)) { let n = 0; for (const f of fark) { n += f; s.add(n); } }
      ortak = ortak ? new Set([...ortak].filter(x => s.has(x))) : s;
    }
    return ortak ?? new Set();
  }

  /** Yürürlük durumu: {kod, grup, ad, dayanak}. grup: var, yok, ileri, ara (değişiklik metni, onay, doğrulanmadı). */
  const durum = b => {
    const d = dizin.yururluk?.[b.v];
    const e = b.ed && d?.dayanak.includes('{e}') ? { ...d, dayanak: d.dayanak.replace('{e}', b.ed.split('-').reverse().join('.')) } : d;
    return b.yk && e ? { ...e, dayanak: `${b.yk} ${e.dayanak}` } : e;   // bir kısmı sonra yürürlüğe giren belge
  };

  const sozcukler = q => sade(q).match(/[a-z0-9/]{2,}/g) ?? [];
  // Memurun kısaltması ile mevzuatın açık yazımı birlikte aranır.
  const ACILIM = { yys: 'yetkilendirilmiş yükümlü', diib: 'dahilde işleme izin belgesi', kkdf: 'kaynak kullanımını destekleme', igv: 'ilave gümrük vergisi', otv: 'özel tüketim vergisi', kdv: 'katma değer vergisi',
    btb: 'bağlayıcı tarife bilgisi', bmb: 'bağlayıcı menşe bilgisi', etgb: 'elektronik ticaret gümrük beyannamesi', ygm: 'yetkilendirilmiş gümrük müşaviri', sta: 'serbest ticaret anlaşması', gts: 'genelleştirilmiş tercihler sistemi', okk: 'ortaklık konseyi kararı' };
  /** Aranan yazının denenecek yazımları: kendisi ve kısaltması açılmış hâli. “eur1” → “eur 1”. */
  function yazimlar(q) {
    const a = sade(q).replace(/\beur[\s.-]*(?=1\b|med\b)/g, 'eur ').trim(), b = a.replace(/[a-z]+/g, w => ACILIM[w] ? sade(ACILIM[w]) : w);
    return a === b ? [a] : [a, b];
  }
  const kokler = q => [...new Set((sade(q).match(/[a-z0-9]{3,}/g) ?? []).map(w => w.slice(0, KOK).replace(/^(.{3,}[iu])g[iu]$/, '$1')))];   // “varlığı” ile “varlıklar” aynı kökten aranır
  const parcalar = q => [...new Set(yazimlar(q).flatMap(kokler).map(w => w.slice(0, 2)))].filter(p => dizin.ara.includes(p));
  const maddeParcalari = q => [...new Set(yazimlar(q).flatMap(kokler).map(w => w.slice(0, 2)))].filter(p => M?.ara.has(p));

  /** Ada göre ve (yüklendiyse) metne göre arama. ara: { önEk: {kök: farklar} } */
  function bul(q, { tur = null, konu = null, rejim = null, uygun = null, yururlukte = false, ara = {}, maddeler = [] } = {}) {
    const w = sozcukler(q), puan = new Map();
    const koyEnIyi = (i, p) => { if (!(puan.get(i) >= p)) puan.set(i, p); };
    if (!w.length) B.forEach((_, i) => puan.set(i, 0));
    else for (const y of yazimlar(q)) {
      const s = sozcukler(y), obek = ' ' + adi(y) + ' ';
      if (!s.length) continue;
      const tekHarf = TEK_HARF.test(obek.trim());   // “A.TR”: ad içinde bitişik geçmeli
      ad.forEach((h, i) => {
        let p = 0;
        if (tekHarf && !h.includes(obek)) return;
        for (const t of s) {
          let at = h.indexOf(' ' + t); if (at >= 0) at++; else if (t.length > 2) at = h.indexOf(t);   // iki harfli sözcük (“tr”) yalnız sözcük başında aranır
          if (at < 0) return;
          p += h[at - 1] === ' ' ? (/[^a-z0-9/]/.test(h[at + t.length]) ? 3 : 2) : .5;
        }
        if (B[i].n && s.includes(sade(B[i].n))) p += 8;
        koyEnIyi(i, 100 + 10 * p / s.length + (h.includes(obek) ? 12 : 0));
      });
      for (const i of kesisim(kokler(y), ara)) if (!puan.has(i)) puan.set(i, 0);
    }
    const enIyi = new Map(); for (const m of maddeler) if (!enIyi.has(m.belge)) enIyi.set(m.belge, m.puan);
    return [...puan].filter(([i]) => (!tur || TURLER[B[i].t].ad === tur) && (konu === null || B[i].k === konu) && (rejim === null || B[i].r?.includes(rejim)) && (!uygun || uygun(B[i].i)) && (!yururlukte || durum(B[i])?.grup === 'var'))
      .map(([i, p]) => {
        // Yalnız metninde geçen belge, çok anıldığı için değil en iyi maddesinin uyumuyla sıralanır.
        const metinde = w.length > 0 && p < 100, kok = metinde ? enIyi.get(B[i]) ?? 2 * Math.log2(1 + etki[i]) : p + 6 * Math.log2(1 + etki[i]);
        return { belge: B[i], i, metinde, puan: kok - TURLER[B[i].t].sira - (durum(B[i])?.grup === 'yok' ? 25 : 0) + (B[i].g ? (+B[i].g.slice(0, 4) - 2000) / 10 : 0) };
      })
      .sort((a, b) => (uygun && !w.length ? onde(a.belge) - onde(b.belge) : 0) || b.puan - a.puan || a.i - b.i);
  }
  /** Bir başlık açılınca önce yürürlükteki belgeler gelir. */
  const onde = b => ({ var: 0, ileri: 1, ara: 2 })[durum(b)?.grup] ?? 3;
  return { B, durum, sira, etki, gruplar, zincir, maddeSayilari, maddeIstegi, bul, parcalar, kokler, belge: id => B[sira.get(id)], maddeIstekleri, maddeleriKoy, maddeBul, maddeParcalari, yazimlar };
}

/** Metinde aramayı en iyi karşılayan madde ve kısa alıntı. */
export function enIyiMadde(maddeler, kokler, uzunluk = 230) {
  let iyi = null;
  for (const x of maddeler) {
    const h = sade((x.b ?? '') + '\n' + (x.t ?? ''));
    const bas = (x.b ?? '').length + 1, yer = []; let p = 0;
    kokler.forEach((k, no) => {
      const hepsi = [...h.matchAll(new RegExp('(?<![a-z0-9])' + k, 'g'))];
      if (hepsi.length) p += 1 + (hepsi[0].index < bas - 1 ? .5 : 0);
      for (const m of hepsi) if (m.index >= bas) yer.push([m.index - bas, no]);
    });
    if (!p || (iyi && p <= iyi.p)) continue;
    // Alıntı, aranan sözcüklerin en çoğunun bir arada geçtiği yerden alınır.
    yer.sort((a, b) => a[0] - b[0]);
    let ilk = 0, cok = 0;
    for (const [at] of yer) { const c = new Set(yer.filter(y => y[0] >= at && y[0] < at + uzunluk - 80).map(y => y[1])).size; if (c > cok) { cok = c; ilk = at; } }
    iyi = { p, x, ilk };
  }
  if (!iyi) return null;
  const t = iyi.x.t ?? ''; let a = Math.max(0, iyi.ilk - 70); if (a) a = t.indexOf(' ', a) + 1;
  return { n: iyi.x.n ?? '', b: iyi.x.b ?? '', parca: (a ? '…' : '') + t.slice(a, a + uzunluk).replace(/\s+/g, ' ').trim() + (a + uzunluk < t.length ? '…' : '') };
}

const BOLUM = /^(?:[A-ZÇĞİÖŞÜ]+\s+)?(?:KİTAP|KISIM|BÖLÜM|AYIRIM)(?![A-ZÇĞİÖŞÜa-zçğıöşü])/;
/**
 * Maddeler arasındaki kısım ve bölüm başlıkları. Resmî metinde başlık, önceki maddenin son satırlarında kalır.
 * → { metin: maddenin başlıksız metni [sıra], baslik: [{ sira: başlığın önünde durduğu madde sırası, satirlar }] }
 */
export function bolumler(maddeler) {
  const metin = maddeler.map(x => x.t ?? ''), baslik = [];
  maddeler.forEach((x, i) => {
    if (i + 1 >= maddeler.length || !maddeler[i + 1].n) return;
    const s = metin[i].split('\n'); let ilk = -1;
    for (let k = s.length - 1; k >= 0 && s.length - k < 14; k--) {
      if (BOLUM.test(s[k])) ilk = k;
      else if (s[k].length > 170 || (/[.;:,|]$/.test(s[k]) && !/^\(/.test(s[k]))) break;
    }
    if (ilk < 0) return;
    const L = s.slice(ilk).filter(Boolean);
    // Başlığın adı sonraki maddenin başlığı sanılmışsa geri alınır (Gümrük Kanunu'nda maddelerin ayrı başlığı yoktur).
    if (BOLUM.test(L.at(-1)) && maddeler[i + 1].b) L.push(maddeler[i + 1].b);
    const parca = []; for (const y of L) { if (BOLUM.test(y) || !parca.length) parca.push([y]); else if (!/^\(/.test(y)) parca.at(-1).push(y); }
    baslik.push({ sira: i + 1, satirlar: L, parca: parca.map(([k, ...ad]) => ({ kat: k, ad: ad.join(' ') })), devir: L.at(-1) === maddeler[i + 1].b }); metin[i] = s.slice(0, ilk).join('\n');
  });
  return { metin, baslik };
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
