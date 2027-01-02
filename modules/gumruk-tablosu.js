// 3350/3351 konsolide tablolarından üretilmiş “Diğer Ülkeler” oranları (yıl başına bir dosya: data/gumruk-YYYY.js).
// Oran, vergiye esas tarihi kapsayan yılın dosyasından gelir; bir yılın oranı başka yıla taşınmaz.
// Elle doğrulanmış kayıtlar (data/rates.js) her zaman önceliklidir; bu tablo yalnız onlarda olmayan GTİP'ler için kullanılır.
// Bilinmeyen oran sıfır sayılmaz: tabloda olmayan veya sayı olmayan (bileşik/maktu) GV için kayıt dönmez.
// İGV: 3351 eklerinde yer almayan eşyaya İGV uygulanmaz; bu durum ayrı bir “uygulanmaz” kaydıyla gösterilir
// (yalnız GTİP'in GV kaydı varsa, yani o tarihin rejiminde geçerli bir kod olduğu bilindiğinde).
import { EMY_9079_2027 } from '../data/emy-9079.js';
import { payMetni, tarimPayi } from './tarim-payi.js';
import { TON_EMY } from '../data/gumruk-2027-emy.js';
import { ozgulSatir } from './ozgul-gv.js';
import { DONEMLER as KAYITLAR } from '../data/donemler.js';
import { kodlariCoz } from './kod-paketi.js';

const DONEMLER = KAYITLAR.map(d => d.gumruk);

export const DIGER_ULKELER = 'Diğer Ülkeler';
const parsed = new Map();
// Sıkı biçim (dosyada SIKI = true, eski yıllar): kodun önceki kodla aynı olan baş haneleri yazılmaz; boş kaynak ya da satır,
// “önceki satırın kaynağı” ve “önceki satırın bir altı” demektir.
function parse(packed, siki) {
  const map = new Map();
  let kod = '', kaynak = 0, satir = 0;
  for (const line of packed.split(';')) {
    if (!line) continue;
    const [g, oran, k, s, dipnot, emy] = line.split('|');
    kod = siki ? kod.slice(0, 12 - g.length) + g : g;
    kaynak = siki && !k ? kaynak : +k;
    satir = siki && !s ? satir + 1 : +s;
    map.set(kod, { oran, kaynak, satir, dipnot: dipnot ? dipnot.split('.') : [], emy: emy || null });
  }
  return map;
}
function tables(donem) {
  if (!parsed.has(donem)) {
    const t = { GV: parse(donem.GV, donem.SIKI), 'İGV': parse(donem.IGV, donem.SIKI) };
    for (const [kind, ek] of Object.entries(donem.onceki?.ekDipnot ?? {})) for (const [n, kodlar] of Object.entries(ek)) for (const d of kodlar) t[kind].get(d)?.dipnot.push(n);
    // III sayılı liste (işlenmiş tarım ürünleri): Diğer Ülkeler oranı data/tarim-payi-YYYY.js içindedir; tarım payını modules/tarim-payi.js verir.
    for (const [d, s] of Object.entries(donem.tarimPayi?.satirlar ?? {})) {
      const [satir, oranlar, , dipnot] = s.split('|');
      t.GV.set(d, { oran: oranlar.split(',').at(-1), kaynak: TARIM, satir: +satir, dipnot: dipnot ? dipnot.split('.') : [], emy: null });
    }
    parsed.set(donem, t);
  }
  return parsed.get(donem);
}
const TARIM = 'tarim';
const metaOf = (donem, kind) => kind === 'GV' ? donem.META.gv : donem.META.igv;

const digits = gtip => String(gtip ?? '').replace(/\D/g, '');
const dotted = d => d.slice(0, 4) + '.' + d.slice(4).match(/../g).join('.');
// Konsolide tablonun tarihinden önceki günler `onceki` verisiyle (ör. data/gumruk-2026-onceki.js) kapsanır.
// Yılbaşı tablosundan sonraki değişiklikler ise `sonraki` verisindedir (ör. data/gumruk-2025-sonraki.js): satır, yazılı günden itibaren geçerlidir.
// `sonraki.yilbasi`: 1 Ocak’ta artan vergide eski oranın sürdüğü günler; satır `gun` tarihinden ÖNCE geçerlidir.
const yilIci = donem => donem.sonraki ?? donem.onceki;
export const ilkGun = (donem, kind) => yilIci(donem)?.ilkGun ?? metaOf(donem, kind).baslangic;
/** Dönemin Diğer Ülkeler GV tablosundaki kodlar. */
export const gvKodlari = donem => [...tables(donem).GV.keys()];
// Tarihi kapsayan dönem; pencereler çakışırsa yeni karar geçerlidir. Kapsayan dönem yoksa undefined.
const donemBul = (donemler, kind, date) => donemler.findLast(x => date >= ilkGun(x, kind) && date <= metaOf(x, kind).bitis);

const oncekiGun = gun => new Date(Date.parse(gun) - 864e5).toISOString().slice(0, 10);
const gunler = new Map();
const degisimGunleri = (o, kind) => {
  if (!gunler.has(o)) gunler.set(o, { GV: Object.keys(o.GV).sort(), 'İGV': Object.keys(o['İGV']).sort() });
  return gunler.get(o)[kind];
};
// Artan vergide eski oranın sürdüğü geçiş süresinin dayanağı. Yılbaşında süre dönemin ilk günüyle, yıl içinde kararın yayımıyla başlar.
const gecisMaddesi = (o, kind, bas, sonraki) => (bas === o.ilkGun) === (sonraki === Object.keys(o.gecis)[0]) ? o.gecis[sonraki]?.[kind] : undefined;
/** Kodun o günkü satırı. `eski` tanımsızsa konsolide tablodaki satır geçerlidir; null, 'elle' ya da satır metni olabilir. */
function gunlukDurum(donem, kind, d, date) {
  const o = yilIci(donem), meta = metaOf(donem, kind);
  if (!o) return { bas: meta.baslangic, bit: meta.bitis };
  const g = degisimGunleri(o, kind).filter(gun => d in o[kind][gun]);
  const bas = g.findLast(x => x <= date) ?? o.ilkGun, sonraki = g.find(x => x > date);
  if (donem.sonraki) {
    const y = o.yilbasi, ocak = y && d in y[kind];
    if (ocak && date < y.gun) return { bas: o.ilkGun, bit: oncekiGun(y.gun), eski: y[kind][d], gecis: y.gecis[kind] };
    if (ocak && bas === o.ilkGun) return { bas: y.gun, bit: sonraki ? oncekiGun(sonraki) : meta.bitis };
  }
  if (donem.sonraki) return { bas, bit: sonraki ? oncekiGun(sonraki) : meta.bitis, ...(g.includes(bas) ? { eski: o[kind][bas][d] } : {}) };
  return { bas, bit: sonraki ? oncekiGun(sonraki) : meta.bitis, ...(sonraki ? { eski: o[kind][sonraki][d], gecis: gecisMaddesi(o, kind, bas, sonraki) } : {}) };
}
/** “s.126” → “s. 126”; resmî Excel’deki satır (“satır 45”) olduğu gibi kalır. */
const sayfaYaz = sayfa => sayfa.replace(/^s\./, 's. ');
function eskiSatir(eski) {
  const [ulkeSayfa, sayfa, oranlar, dipnot, karar, kaynak] = eski.split('|');
  return { ulkeSayfa, sayfa, oranlar, oran: oranlar.split(',').at(-1), dipnot: dipnot ? dipnot.split('.') : [], karar, kaynak: +kaynak, emy: null };
}
const dipnotMetni = (donem, kind, kaynak, n) => (kaynak === TARIM ? donem.tarimPayi.dipnotlar[n] : n.includes('@') ? yilIci(donem).dipnotlar[n] : metaOf(donem, kind).dipnotlar[kaynak]?.[n] ?? '').replace(/^[:\s]+/, '');
const notlari = (donem, kind, row) => row.dipnot.map(n => ({ no: n.split('@')[0], metin: dipnotMetni(donem, kind, row.kaynak, n) }));

// Koşulsuz oran dipnotu: “Gümrük vergisi % 0 uygulanır.”, “Geçici bir süre için %0 uygulanır.” gibi.
// Ülke, kullanım veya ithalatçı koşulu taşıyan dipnotlar (“… için”, “… kaydıyla”) bu kalıba uymaz ve oranı değiştirmez.
const KOSULSUZ = /^[:\s]*(?:geçici bir süre için\s*)?(?:gümrük vergisi\s*)?%\s*(\d+(?:,\d+)?)\s*(?:olarak\s*)?uygulanır\.?\s*$/i;
export function kosulsuzDipnotOrani(notes) {
  const oranlar = [...new Set(notes.map(n => KOSULSUZ.exec(n.metin)?.[1]).filter(Boolean))];
  return oranlar.length === 1 ? oranlar[0].replace(',', '.') : null;   // iki farklı koşulsuz oran varsa karar verilmez
}

// Tarihe bağlı oran dipnotu: “31 Ocak 2027 tarihine kadar (bu tarih dahil) gümrük vergisi %5 olarak (… hariç) uygulanır.” ya da
// “1 Ocak - 15 Haziran tarihleri arasında (bu tarihler dahil) … gümrük vergisi %12 olarak uygulanır.”
const AYLAR = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'];
const iki = n => String(n).padStart(2, '0');
const ayNo = ad => { const i = AYLAR.indexOf(ad.toLocaleLowerCase('tr')); return i < 0 ? null : iki(i + 1); };
const KADAR = /^[:\s]*(?:bu pozisyondaki eşyanın ithalatında\s*)?(\d{1,2})[\s/.]([^\s/.\d]+|\d{1,2})[\s/.](\d{4}) tarihine kadar \(bu tarih d[aâ]hil\)\s*(?:gümrük vergisi|İGV)\s*%\s*(\d+(?:,\d+)?) olarak\s*(?:\(([^)]*) hariç\)\s*)?uygulanır\s*(?:\([^)]* hariç\))?\.?\s*$/i;
const ARALIK = /(\d{1,2}) ([^\s\d]+)\s*-\s*(\d{1,2}) ([^\s\d]+) tarihleri arasında \(bu tarihler d[aâ]hil\)/gi;
const MEVSIM = /^[:\s]*(?:ve\s*)*gümrük vergisi\s*%\s*(\d+(?:,\d+)?) olarak uygulanır(?: \([^)]+ hariç\))?\.?\s*$/i;
export function tarihliDipnotOrani(notes, date) {
  const oranlar = new Set();
  for (const { metin } of notes) {
    const k = KADAR.exec(metin);
    if (k) {
      const ay = /^\d/.test(k[2]) ? iki(k[2]) : ayNo(k[2]);
      if (ay && date <= k[3] + '-' + ay + '-' + iki(k[1])) oranlar.add(k[4]);
      continue;
    }
    const m = MEVSIM.exec(metin.replace(ARALIK, ''));
    const araliklar = m ? [...metin.matchAll(ARALIK)].map(x => [ayNo(x[2]) + '-' + iki(x[1]), ayNo(x[4]) + '-' + iki(x[3])]) : [];
    if (araliklar.some(([a, b]) => date.slice(5) >= a && date.slice(5) <= b)) oranlar.add(m[1]);
  }
  return oranlar.size === 1 ? [...oranlar][0].replace(',', '.') : null;
}
// Dipnotun tablodaki oranın yerine geçirdiği oran; yoksa null.
const dipnotOrani = (kind, notes, date) => (kind === 'GV' ? kosulsuzDipnotOrani(notes) : null) ?? tarihliDipnotOrani(notes, date);

// “DTÖ üyesi olmayan ülkeler (Azerbaycan Cumhuriyeti hariç) için %20 uygulanır.” gibi dipnotlar; “… tarihinden itibaren” diyen yalnız
// o günden sonra sayılır. `oran` true ise dipnot oranı değiştirir, değilse yalnız ek mali yükümlülük getirir. Oran kendiliğinden yazılmaz.
const DTO = /^[:\s]*(?:(\d{2})\/(\d{2})\/(\d{4}) tarihinden \(bu tarih dahil\) itibaren,\s*)?DTÖ üyesi olmayan ülkeler/;
export function dtoDipnotu(notes, date) {
  const uyan = (notes ?? []).filter(n => { const m = DTO.exec(n.metin); return m && !(m[1] && date < m[3] + '-' + m[2] + '-' + m[1]); });
  return uyan.length ? { oran: uyan.some(n => !EMY_DIPNOT.test(n.metin)), metin: uyan.map(n => /^.*?uygulanır\./.exec(n.metin)?.[0] ?? n.metin).join(' ') } : null;
}
/** Oran menşenin DTÖ üyeliğine bağlıysa true: menşe ya da elle girilen oran olmadan işlem hesabında kullanılmaz (listeleme ve bilgi ekranında gösterilir). */
export const menseyeBagli = (rule, date) => Boolean(rule?.table && dtoDipnotu(rule.footnotes, date)?.oran);

// Ek mali yükümlülük dipnotları. Diğer Ülkeler için geçerli olanlar “Gümrük vergisi oranları ile birlikte …” ya da
// “Bu gümrük vergisine ilave olarak …” diye başlar (parantezdeki “hariç” ülkeler dışında herkese); “X için …” ve
// “DTÖ üyesi olmayan ülkeler …” dipnotları yalnız o ülkelere uygulanır. Tutar hesaplanmaz, metin olduğu gibi gösterilir.
const EMY_DIPNOT = /ek mali yükümlülük/i;
const DU_EMY = /^[:\s]*(?:gümrük vergisi oranları ile birlikte|bu gümrük vergisine ilave olarak)/i;
export function emyDipnotlari(notes) {
  const hepsi = (notes ?? []).filter(n => EMY_DIPNOT.test(n.metin)).map(n => ({ ...n, metin: n.metin.replace(/^[:\s]+/, '').trim() }));
  return { diger: hepsi.filter(n => DU_EMY.test(n.metin)), ulkeye: hepsi.filter(n => !DU_EMY.test(n.metin)) };
}

function record(donem, kind, d, row, date, durum) {
  const m = metaOf(donem, kind), o = yilIci(donem), src = row.kaynak === TARIM ? donem.tarimPayi.meta : m.kaynaklar[row.kaynak], karar = row.karar ? o.kararlar[row.karar] : null;
  const notes = notlari(donem, kind, row), nolar = notes.map(n => n.no).join(', ');
  const tp = row.kaynak === TARIM ? tarimPayi(d, date) : null, payNotu = tp && !tp.pay.sifir ? ' · ayrıca tarım payı ' + payMetni(tp.pay) + ' (Diğer Ülkeler)' : '';
  const dip = tp?.gv ?? dipnotOrani(kind, notes, date), uygulanan = dip != null && dip !== row.oran ? dip : null;
  const yer = karar ? karar.ad + ', RG ' + karar.rg + ' ' + sayfaYaz(row.sayfa) : 'satır ' + row.satir;
  return Object.freeze({
    kind, gtip: dotted(d), percent: uygulanan ?? row.oran, source: karar?.url ?? m.url, column: DIGER_ULKELER,
    ...(uygulanan ? { tabloOrani: row.oran } : {}),
    authority: m.karar + ', ' + src.liste + ' · ' + src.sayfa + ' · ' + yer + (notes.length ? ' · dipnot ' + nolar : '') +
      (uygulanan ? ' · tablodaki %' + row.oran.replace('.', ',') + ' yerine dipnot gereği %' + uygulanan.replace('.', ',') : '') +
      (row.emy ? ' · ayrıca Ek Mali Yükümlülük %' + row.emy.replace('.', ',') + ' (Diğer Ülkeler)' : '') + payNotu +
      (durum.gecis ? ' · ' + durum.gecis + ': eski oran uygulanır' : ''),
    ...(row.emy ? { emy: row.emy } : {}),
    start: durum.bas, checkedThrough: durum.bit, verifiedOn: row.kaynak === TARIM ? src.kontrol : donem.onceki && date < m.baslangic ? o.kontrol : donem.META.kontrol, verificationOnly: true,
    table: true, sha256: m.sha256, footnotes: Object.freeze(notes),
  });
}
// O gün geçerli satır: { row, durum } (row null: kod tabloda yok; undefined: elle girilir)
function gunlukSatir(donem, kind, d, date) {
  const durum = gunlukDurum(donem, kind, d, date);
  if (durum.eski === undefined) {
    // Maktu ya da bileşik GV: kod cetveldedir, yüzde oranı yoktur (modules/ozgul-gv.js).
    if (kind === 'GV' && donem.ozgulGv?.satirlar[d]) return { durum, row: undefined };
    const row = tables(donem)[kind].get(d) ?? null, tarim = row?.kaynak === TARIM ? donem.tarimPayi : null, basla = tarim?.dipnotBaslangic[d];
    if (tarim && date < tarim.baslangic) return { durum, row: undefined };
    if (tarim && durum.bas < tarim.baslangic) durum.bas = tarim.baslangic;
    return { durum, row: basla ? { ...row, dipnot: row.dipnot.filter(n => !(date < basla[n])) } : row };
  }
  return { durum, row: durum.eski === 'elle' ? undefined : durum.eski && eskiSatir(durum.eski) };
}

// Tablodan oran. Dönüş: kayıt, ya da null (kayıt yok / pencere dışı / elle girilecek gün / 12 hane değil).
function temelOran(kind, gtip, date, donemler) {
  const d = digits(gtip);
  if (d.length !== 12 || !['GV', 'İGV'].includes(kind)) return null;
  const donem = donemBul(donemler, kind, date);
  if (!donem) return null;
  const { row, durum } = gunlukSatir(donem, kind, d, date);
  if (row) return record(donem, kind, d, row, date, durum);
  if (row === undefined) return null;
  const meta = metaOf(donem, kind), gvDonem = kind === 'İGV' ? donemBul(donemler, 'GV', date) : null;
  // GV satırı elle girilecek günde de kod cetveldedir; yalnız cetvelde olmayan kod için İGV kaydı verilmez.
  if (gvDonem && (gunlukSatir(gvDonem, 'GV', d, date).row !== null || (date.startsWith('2027-') && TON_EMY[d]))) {
    return Object.freeze({
      kind, gtip: dotted(d), percent: '0', source: meta.url, column: DIGER_ULKELER, notApplicable: true,
      authority: durum.gecis ? durum.gecis + ': artıştan önce İGV yoktu; ' + durum.bit.split('-').reverse().join('.') + ' dahil İGV uygulanmaz'
        : meta.karar + ' eklerinde (Ek-1, Ek-2, Ek-3) yer almıyor; İGV uygulanmaz',
      start: durum.bas, checkedThrough: durum.bit, verifiedOn: donem.onceki && date < meta.baslangic ? donem.onceki.kontrol : donem.META.kontrol, verificationOnly: true,
      table: true, sha256: meta.sha256, footnotes: Object.freeze([]),
    });
  }
  return null;
}

// 12203 ve 12204 geçici m.1. Aynı GTİP'in iki tarihte geçerli oranları karşılaştırılır.
// DÜ hesabında bir verginin artması diğer verginin indirimini ertelemez. Menşeli
// hesaplar kendi sütunlarıyla ayrıca karşılaştırılır (mense.js).
const oncekiKodlar = new Set(kodlariCoz(KAYITLAR.find(d => d.yil === 2026).kodlar));
const yeniAsgari = n => /^Bu sütunda yer alan İGV oranı veya minimum /i.test(n.metin);
const tonTutar = kayit => {
  const metin = emyDipnotlari(kayit.footnotes).diger[0]?.metin;
  const m = /birlikte ([\d.]+) (?:\$|ABD Doları)\/ton/.exec(metin ?? '');
  return m ? Number(m[1].replaceAll('.', '')) : null;
};
// KEMT’te yalnız DÜ sütunu kullanılır. Ülke istisnalarında kullanıcı 0 girebilir.
export function tonEmyVar(gtip, date) {
  const d = digits(gtip), satir = TON_EMY[d];
  if (!satir) return false;
  if (date?.startsWith('2026-')) {
    const gv = temelOran('GV', d, date, DONEMLER);
    return Boolean(gv && tonTutar(gv));
  }
  return Boolean(date?.startsWith('2027-') && satir[date <= '2027-01-31' ? 1 : 2]);
}

/**
 * Diğer Ülkeler’den alınan, yüzdesi olmayan ek mali yükümlülük (ton başına ya da adet başına en az tutar): KEMT’te EMY satırı boşken
 * otomatik KDV ve kesin toplam verilmez. Alınmıyorsa kullanıcı 0 yazar. Dönüş: eksik kalemin adı ya da null.
 * Ocak 2027’de eski oranı bilinmeyen yeni kodda yeni dipnot da bekletir; tutar yazılmaz.
 * Dipnot dışında kararla gelen yükümlülük de (7480, 10436 geçişi; `uyarilar`) bekletir. `ulkeAd` verilirse o kararın kapsam dışı ülkesi beklemez;
 * yalnız belli menşede doğan yükümlülüğü Vergi Masası menşe seçilince bekletir.
 */
export function emyBekleyen(gtip, date, ulkeAd = '') {
  if (tonEmyVar(gtip, date)) return 'ton başına EMY';
  const gv = date ? tabloOrani('GV', gtip, date) ?? temelOran('GV', gtip, date, DONEMLER) : null;
  const not = emyDipnotlari(gv?.footnotes).diger.find(n => /ABD Doları|\$/.test(n.metin));
  return not ? /\/ton/.test(not.metin) ? 'ton başına EMY' : 'en az tutarlı EMY'
    : date && donemUyarilari(gtip, date, ulkeAd).some(u => u.kodlar && !u.mense) ? 'EMY' : null;
}

export function tabloOrani(kind, gtip, date, donemler = DONEMLER) {
  const yeni = temelOran(kind, gtip, date, donemler);
  if (!yeni || donemler !== DONEMLER || date < '2027-01-01' || date > '2027-12-31') return yeni;
  const d = digits(gtip), ocak = date <= '2027-01-31';
  // Bölünen kodlarda eski oran tahmin edilmez. Sıfır oran artmış olamaz.
  if (!oncekiKodlar.has(d)) {
    if (+yeni.percent === 0 && !yeni.emy && !emyDipnotlari(yeni.footnotes).diger.length) return yeni;
    return ocak ? null : Object.freeze({ ...yeni, start: '2027-02-01' });
  }
  const eski = temelOran(kind, d, '2026-12-31', donemler);
  if (!eski) return yeni;
  const artis = Number(yeni.percent) > Number(eski.percent);
  const emy = Number(yeni.emy ?? 0) > Number(eski.emy ?? 0);
  const ton = kind === 'GV' && tonTutar(yeni) > (tonTutar(eski) ?? 0);
  const asgari = kind === 'İGV' && yeni.footnotes.some(yeniAsgari) && !eski.footnotes.some(yeniAsgari);
  if (!artis && !emy && !ton && !asgari) return yeni;
  if (!ocak) return Object.freeze({ ...yeni, start: '2027-02-01' });
  const karar = kind === 'GV' ? '12203' : '12204';
  const sonuc = { ...yeni, checkedThrough: '2027-01-31', gecis: karar, oncekiKaynak: eski.source };
  const kalemler = [];
  if (artis) {
    sonuc.percent = eski.percent;
    sonuc.tabloOrani = yeni.percent;
    if (eski.notApplicable) sonuc.notApplicable = true;
    kalemler.push(eski.notApplicable ? 'önceden İGV yoktu' : kind + ' %' + eski.percent.replace('.', ','));
  }
  if (emy) {
    if (eski.emy) sonuc.emy = eski.emy;
    else delete sonuc.emy;
    kalemler.push('EMY %' + (eski.emy ?? '0').replace('.', ','));
  }
  if (ton || asgari) {
    const disla = new Set(emyDipnotlari(yeni.footnotes).diger.map(n => n.no));
    sonuc.footnotes = Object.freeze([...yeni.footnotes.filter(n => !(ton && disla.has(n.no)) && !(asgari && yeniAsgari(n))),
      ...(ton ? emyDipnotlari(eski.footnotes).diger : [])]);
    kalemler.push(ton ? 'önceki ton başına EMY' : 'yeni asgari tutar uygulanmaz');
  }
  sonuc.authority = karar + ' sayılı Karar, geçici m.1 · 31.01.2027 dahil tescillerde ' + kalemler.join(', ') + ' · 31.12.2026 kaydı · ' + eski.authority;
  sonuc.source = 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M3-' + (kind === 'GV' ? '1' : '2') + '.pdf';
  return Object.freeze(sonuc);
}

/**
 * Ülke tablosunun (data/gumruk/ulkeler.json, igv-ulkeler.json) istenen gündeki hâli. Tablo değişmez; o gün farklı olan satırlar
 * üstüne yazılır. Diğer Ülkeler oranını dipnot değiştiriyorsa, dipnottan yüksek olan sütunlar da o orana iner
 * (dipnotta “hariç” sayılan ülkelerin sütunu bu satırlarda zaten 0'dır; testle korunur). `dto`: kodun o gün geçerli “DTÖ üyesi olmayan
 * ülkeler” dipnotu; `gunDipnot`: yıl içinde değişen satırın dipnot metinleri; `gvDipnot`: GV satırının dipnotları (ülkeye özgü olanları modules/mense.js okur); `inen`: Diğer Ülkeler
 * oranının yerine geçen süreli ya da koşulsuz dipnot oranı; `gecici`: o gün süren geçici madde açıklaması (ikisini de modules/mense.js ve hesap motoru kullanır).
 */
export function gunlukUlkeVerisi(veri, kind, date, donemler = DONEMLER) {
  const donem = donemler.find(x => metaOf(x, kind).sha256 === veri.meta.sha256);
  if (!donem) return veri;
  const meta = { ...veri.meta, baslangic: ilkGun(donem, kind) };
  if (!(date >= meta.baslangic && date <= meta.bitis)) return { ...veri, meta };
  const o = yilIci(donem), dto = {}, inecek = {}, gunDipnot = {}, gvDipnot = {}, satirlar = Object.create(veri.satirlar);
  for (const [d, row] of tables(donem)[kind]) {
    if (!row.dipnot.length || !veri.satirlar[d]) continue;
    const notes = notlari(donem, kind, row);
    if (kind === 'GV') gvDipnot[d] = notes;
    dto[d] = dtoDipnotu(notes, date);
    inecek[d] = dipnotOrani(kind, notes, date);
    // Ülke tablosu, oranın yanına yazılan A.TR dipnotlarını (21, 22) taşımaz; satırın dipnotlarına eklenir.
    const atr = kind === 'İGV' ? row.dipnot.filter(n => o?.atrDipnot?.includes(n)) : [];
    if (atr.length) { const p = veri.satirlar[d].split('|'); p[3] = [p[3], ...atr].filter(Boolean).join(','); satirlar[d] = p.join('|'); }
  }
  if (kind === 'GV') for (const d of Object.keys(donem.ozgulGv?.satirlar ?? {})) { gvDipnot[d] = ozgulSatir(d, date).notlar; dto[d] = dtoDipnotu(gvDipnot[d], date); }
  // O gün geçerli olan yıl içi satır: `onceki` için sonraki ilk değişiklik, `sonraki` için son değişiklik.
  const ocak = o?.yilbasi && date < o.yilbasi.gun ? [o.yilbasi[kind]] : [];
  const gecti = new Set(), gunleri = !o ? [] : donem.sonraki ? degisimGunleri(o, kind).filter(g => g <= date).reverse() : degisimGunleri(o, kind).filter(g => g > date);
  for (const gunun of [...ocak, ...gunleri.map(g => o[kind][g])]) for (const [d, eski] of Object.entries(gunun)) {
    if (gecti.has(d)) continue;
    gecti.add(d);
    dto[d] = null; inecek[d] = null; delete gvDipnot[d];
    if (!eski || eski === 'elle') { satirlar[d] = eski === 'elle' && kind === 'İGV' ? 'elle' : undefined; continue; }
    const row = eskiSatir(eski), notes = notlari(donem, kind, row);
    dto[d] = dtoDipnotu(notes, date);
    inecek[d] = dipnotOrani(kind, notes, date);
    if (kind === 'GV') gvDipnot[d] = notes;
    gunDipnot[d] = Object.fromEntries(notes.map(n => [n.no, n.metin]));
    satirlar[d] = [row.ulkeSayfa, row.sayfa, row.oranlar, row.dipnot.map(n => n.split('@')[0]).join(','), row.karar].join('|');
  }
  const { sayfalar, sutunKarar } = sutunlariDegistir(veri, satirlar, date);
  // Yılbaşında sütun dipnotuyla artan vergide eski dipnot (`yilbasi.sutunDipnot`: { grup, metin, kodlar })
  let { sutunDipnot } = veri;
  for (const x of ocak.length && kind === 'GV' ? o.yilbasi.sutunDipnot ?? [] : []) sutunDipnot = { metinler: [...sutunDipnot.metinler, x.metin],
    kodlar: { ...sutunDipnot.kodlar, ...Object.fromEntries(x.kodlar.map(d => [d, x.grup + ':' + sutunDipnot.metinler.length])) } };
  for (const [d, oran] of Object.entries(inecek)) if (oran != null) {
    const [s, yer, degerler, ...kalan] = satirlar[d].split('|'), sutun = sayfalar[+s].sutunlar;
    satirlar[d] = [s, yer, degerler.split(',').map((v, i) => sutun[i].tur !== 'EMY' && v !== '' && Number(v) > Number(oran) ? oran : v).join(','), ...kalan].join('|');
  }
  return { ...veri, tarih: date, sayfalar, satirlar, sutunDipnot, sutunKarar, gunDipnot, gvDipnot, inen: inecek, dto, gecici: o?.gecici && date <= o.gecici.bitis ? o.gecici.metin : null, kararlar: o?.kararlar, meta };
}

/**
 * Yıl içinde bir ülke sütununun tamamını değiştiren ya da yeni ülke getiren kararlar (ulkeler.json → sutunDegisim):
 *   { gun, karar, grup, turler: ['GV', 'EMY'], oranlar: { '25|0': kod listesi } } · oran sırası `turler` ile aynıdır; boş oran değişmez.
 * Grubun sayfada sütunu yoksa sayfaya eklenir; kararda sayılmayan kodun o sütunu boş kalır, ülke Diğer Ülkeler oranını alır.
 */
function sutunlariDegistir(veri, satirlar, date) {
  const degisim = (veri.sutunDegisim ?? []).filter(x => x.gun <= date);
  if (!degisim.length) return { sayfalar: veri.sayfalar, sutunKarar: null };
  const sayfalar = veri.sayfalar.map(s => ({ ...s, sutunlar: [...s.sutunlar] })), sutunKarar = {};
  for (const x of degisim) {
    const kodlar = new Set();
    for (const [oranlar, paket] of Object.entries(x.oranlar)) for (const d of kodlariCoz(paket)) {
      if (!satirlar[d] || satirlar[d] === 'elle') continue;
      const p = satirlar[d].split('|'), v = p[2].split(','), sutunlar = sayfalar[+p[0]].sutunlar;
      oranlar.split('|').forEach((oran, i) => {
        if (oran === '') return;
        const tur = x.turler[i];
        let yer = sutunlar.findIndex(s => s.tur === tur && s.gruplar.includes(x.grup));
        if (yer < 0) yer = sutunlar.push({ gruplar: [x.grup], tur }) - 1;
        while (v.length < yer) v.push('');
        v[yer] = oran;
      });
      p[2] = v.join(','); satirlar[d] = p.join('|'); kodlar.add(d);
    }
    sutunKarar[x.grup] = { karar: x.karar, kodlar };
  }
  return { sayfalar, sutunKarar };
}

/**
 * Oranı tabloda olmayan, ama o gün ayrıca bakılması gereken yükümlülükler (`uyarilar`): { bas, bit, mense, haric, kodlar, metin }.
 * `mense` (ülke adı ya da adlar) yazılıysa yalnız o ülke için döner; menşe seçilmemişse `menseBos` true olur. `haric` yazılıysa o ülkeler dışında döner. `kodlar` önek listesidir, yoksa bütün kodlar.
 */
export function donemUyarilari(gtip, date, ulkeAd = '', donemler = DONEMLER) {
  const d = digits(gtip), donem = donemBul(donemler, 'GV', date);
  if (donem && date.startsWith('2027-') && TON_EMY[d]) {
    const [satir, onceki, yeni] = TON_EMY[d], ocak = date <= '2027-01-31';
    const miktar = ocak ? onceki : yeni;
    // Dolar/ton satırı 2027'de yüzde GV taşımıyor. Geçici m.1 uyarısında
    // her kodun 31.12.2026 tarihindeki gerçek DÜ GV'sini göster, tahmin etme.
    const eskiGv = ocak ? temelOran('GV', d, '2026-12-31', donemler)?.percent : null;
    const gvMetni = ocak ? (eskiGv == null ? 'GV doğrulanmadı; ' : 'GV %' + eskiGv.replace('.', ',') + '; ') : '';
    return [{ bas: ocak ? '2027-01-01' : '2027-02-01', bit: ocak ? '2027-01-31' : '2027-12-31',
      menseBos: false, metin: '12203 sayılı Karar, I sayılı liste, 8. fasıl, satır ' + satir +
        (ocak ? ' · geçici m.1, 31 Ocak dahil' : '') + ' · Diğer Ülkeler için ' + gvMetni +
        (miktar ? 'EMY ' + miktar + ' USD/ton.' : 'yeni EMY henüz uygulanmaz.') +
        ' Menşe sütununu, GV ve EMY tutarını ayrı doğrula.' }];
  }
  const uyarilar = donem ? [...new Set([...(yilIci(donem)?.uyarilar ?? []), ...EMY_9079_2027])] : [];
  return uyarilar.filter(u => date >= u.bas && date <= u.bit && (!u.mense || !ulkeAd || [u.mense].flat().includes(ulkeAd)) && !u.haric?.includes(ulkeAd) && (!u.kodlar || u.kodlar.some(k => d.startsWith(k))))
    .map(u => ({ ...u, menseBos: Boolean(u.mense && !ulkeAd) }));
}
/** Uyarının ekrandaki metni; menşe seçilmemişse hangi menşede geçerli olduğu yazılır. */
export const uyariMetni = u => (u.menseBos ? 'Menşe ' + [u.mense].flat().join(', ') + ' ise: ' : '') + u.metin;

// En yeni dönemin kapsamı
export const tabloKapsami = () => { const son = DONEMLER.at(-1), t = tables(son); return { GV: t.GV.size, 'İGV': t['İGV'].size, meta: son.META }; };
