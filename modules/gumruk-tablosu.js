// 3350/3351 konsolide tablolarından üretilmiş “Diğer Ülkeler” oranları (yıl başına bir dosya: data/gumruk-YYYY.js).
// Oran, vergiye esas tarihi kapsayan yılın dosyasından gelir; bir yılın oranı başka yıla taşınmaz.
// Elle doğrulanmış kayıtlar (data/rates.js) her zaman önceliklidir; bu tablo yalnız onlarda olmayan GTİP'ler için kullanılır.
// Bilinmeyen oran sıfır sayılmaz: tabloda olmayan veya sayı olmayan (bileşik/maktu) GV için kayıt dönmez.
// İGV: 3351 eklerinde yer almayan eşyaya İGV uygulanmaz; bu durum ayrı bir “uygulanmaz” kaydıyla gösterilir
// (yalnız GTİP'in GV kaydı varsa, yani o tarihin rejiminde geçerli bir kod olduğu bilindiğinde).
import { DONEMLER as KAYITLAR } from '../data/donemler.js';

const DONEMLER = KAYITLAR.map(d => d.gumruk);

export const DIGER_ULKELER = 'Diğer Ülkeler';
const parsed = new Map();
function parse(packed) {
  const map = new Map();
  for (const line of packed.split(';')) {
    if (!line) continue;
    const [gtip, oran, kaynak, satir, dipnot, emy] = line.split('|');
    map.set(gtip, { oran, kaynak: +kaynak, satir: +satir, dipnot: dipnot ? dipnot.split('.') : [], emy: emy || null });
  }
  return map;
}
function tables(donem) {
  if (!parsed.has(donem)) {
    const t = { GV: parse(donem.GV), 'İGV': parse(donem.IGV) };
    for (const [kind, ek] of Object.entries(donem.onceki?.ekDipnot ?? {})) for (const [n, kodlar] of Object.entries(ek)) for (const d of kodlar) t[kind].get(d)?.dipnot.push(n);
    parsed.set(donem, t);
  }
  return parsed.get(donem);
}
const metaOf = (donem, kind) => kind === 'GV' ? donem.META.gv : donem.META.igv;

const digits = gtip => String(gtip ?? '').replace(/\D/g, '');
const dotted = d => d.slice(0, 4) + '.' + d.slice(4).match(/../g).join('.');
// Konsolide tablonun tarihinden önceki günler `onceki` verisiyle (ör. data/gumruk-2026-onceki.js) kapsanır.
export const ilkGun = (donem, kind) => donem.onceki?.ilkGun ?? metaOf(donem, kind).baslangic;
// Tarihi kapsayan dönem; pencereler çakışırsa yeni karar geçerlidir. Kapsayan dönem yoksa undefined.
const donemBul = (donemler, kind, date) => donemler.findLast(x => date >= ilkGun(x, kind) && date <= metaOf(x, kind).bitis);

const oncekiGun = gun => new Date(Date.parse(gun) - 864e5).toISOString().slice(0, 10);
const gunler = new Map();
const degisimGunleri = (o, kind) => {
  if (!gunler.has(o)) gunler.set(o, { GV: Object.keys(o.GV).sort(), 'İGV': Object.keys(o['İGV']).sort() });
  return gunler.get(o)[kind];
};
/** Kodun o günkü satırı. `eski` tanımsızsa konsolide tablodaki satır geçerlidir; null, 'elle' ya da satır metni olabilir. */
function gunlukDurum(donem, kind, d, date) {
  const o = donem.onceki, meta = metaOf(donem, kind);
  if (!o) return { bas: meta.baslangic, bit: meta.bitis };
  const g = degisimGunleri(o, kind).filter(gun => d in o[kind][gun]);
  const bas = g.findLast(x => x <= date) ?? o.ilkGun, sonraki = g.find(x => x > date);
  return { bas, bit: sonraki ? oncekiGun(sonraki) : meta.bitis, ...(sonraki ? { eski: o[kind][sonraki][d], gecis: sonraki === o.gecis.gun && date >= bas && bas !== o.ilkGun } : {}) };
}
function eskiSatir(eski) {
  const [ulkeSayfa, sayfa, oranlar, dipnot, karar, kaynak] = eski.split('|');
  return { ulkeSayfa, sayfa: sayfa.slice(2), oranlar, oran: oranlar.split(',').at(-1), dipnot: dipnot ? dipnot.split('.') : [], karar, kaynak: +kaynak, emy: null };
}
const dipnotMetni = (donem, kind, kaynak, n) => (n.includes('@') ? donem.onceki.dipnotlar[n] : metaOf(donem, kind).dipnotlar[kaynak]?.[n] ?? '').replace(/^[:\s]+/, '');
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
const ARALIK = /(\d{1,2}) ([^\s\d]+)\s*-\s*(\d{1,2}) ([^\s\d]+) tarihleri arasında \(bu tarihler dahil\)/gi;
const MEVSIM = /^[:\s]*(?:ve\s*)*gümrük vergisi\s*%\s*(\d+(?:,\d+)?) olarak uygulanır\.?\s*$/i;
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
  const m = metaOf(donem, kind), o = donem.onceki, src = m.kaynaklar[row.kaynak], karar = row.karar ? o.kararlar[row.karar] : null;
  const notes = notlari(donem, kind, row), nolar = notes.map(n => n.no).join(', ');
  const dip = dipnotOrani(kind, notes, date), uygulanan = dip != null && dip !== row.oran ? dip : null;
  const yer = karar ? karar.ad + ', RG ' + karar.rg + ' s. ' + row.sayfa : 'satır ' + row.satir;
  return Object.freeze({
    kind, gtip: dotted(d), percent: uygulanan ?? row.oran, source: karar?.url ?? m.url, column: DIGER_ULKELER,
    ...(uygulanan ? { tabloOrani: row.oran } : {}),
    authority: m.karar + ', ' + src.liste + ' · ' + src.sayfa + ' · ' + yer + (notes.length ? ' · dipnot ' + nolar : '') +
      (uygulanan ? ' · tablodaki %' + row.oran.replace('.', ',') + ' yerine dipnot gereği %' + uygulanan.replace('.', ',') : '') +
      (row.emy ? ' · ayrıca Ek Mali Yükümlülük %' + row.emy.replace('.', ',') + ' (Diğer Ülkeler)' : '') +
      (durum.gecis ? ' · ' + o.gecis[kind] + ': eski oran uygulanır' : ''),
    ...(row.emy ? { emy: row.emy } : {}),
    start: durum.bas, checkedThrough: durum.bit, verifiedOn: o && date < m.baslangic ? o.kontrol : donem.META.kontrol, verificationOnly: true,
    table: true, sha256: m.sha256, footnotes: Object.freeze(notes),
  });
}
// O gün geçerli satır: { row, durum } (row null: kod tabloda yok; undefined: elle girilir)
function gunlukSatir(donem, kind, d, date) {
  const durum = gunlukDurum(donem, kind, d, date);
  if (durum.eski === undefined) return { durum, row: tables(donem)[kind].get(d) ?? null };
  return { durum, row: durum.eski === 'elle' ? undefined : durum.eski && eskiSatir(durum.eski) };
}

// Tablodan oran. Dönüş: kayıt, ya da null (kayıt yok / pencere dışı / elle girilecek gün / 12 hane değil).
export function tabloOrani(kind, gtip, date, donemler = DONEMLER) {
  const d = digits(gtip);
  if (d.length !== 12 || !['GV', 'İGV'].includes(kind)) return null;
  const donem = donemBul(donemler, kind, date);
  if (!donem) return null;
  const { row, durum } = gunlukSatir(donem, kind, d, date);
  if (row) return record(donem, kind, d, row, date, durum);
  if (row === undefined) return null;
  const meta = metaOf(donem, kind), gvDonem = kind === 'İGV' ? donemBul(donemler, 'GV', date) : null;
  // GV satırı elle girilecek günde de kod cetveldedir; yalnız cetvelde olmayan kod için İGV kaydı verilmez.
  if (gvDonem && gunlukSatir(gvDonem, 'GV', d, date).row !== null) {
    return Object.freeze({
      kind, gtip: dotted(d), percent: '0', source: meta.url, column: DIGER_ULKELER, notApplicable: true,
      authority: meta.karar + ' eklerinde (Ek-1, Ek-2, Ek-3) yer almıyor; İGV uygulanmaz' + (durum.gecis ? ' (' + donem.onceki.gecis[kind] + ')' : ''),
      start: durum.bas, checkedThrough: durum.bit, verifiedOn: donem.onceki && date < meta.baslangic ? donem.onceki.kontrol : donem.META.kontrol, verificationOnly: true,
      table: true, sha256: meta.sha256, footnotes: Object.freeze([]),
    });
  }
  return null;
}

/**
 * Ülke tablosunun (data/gumruk/ulkeler.json, igv-ulkeler.json) istenen gündeki hâli. Tablo değişmez; o gün farklı olan satırlar
 * üstüne yazılır. Diğer Ülkeler oranını dipnot değiştiriyorsa, dipnottan yüksek olan sütunlar da o orana iner
 * (dipnotta “hariç” sayılan ülkelerin sütunu bu satırlarda zaten 0'dır; testle korunur). `dto`: kodun o gün geçerli “DTÖ üyesi olmayan
 * ülkeler” dipnotu; `gecici`: o gün süren geçici madde açıklaması (ikisini de modules/mense.js ve hesap motoru kullanır).
 */
export function gunlukUlkeVerisi(veri, kind, date, donemler = DONEMLER) {
  const donem = donemler.find(x => metaOf(x, kind).sha256 === veri.meta.sha256);
  if (!donem) return veri;
  const meta = { ...veri.meta, baslangic: ilkGun(donem, kind) };
  if (!(date >= meta.baslangic && date <= meta.bitis)) return { ...veri, meta };
  const o = donem.onceki, dto = {}, satirlar = Object.create(veri.satirlar), dusur = (satir, oran) => {
    const [s, yer, degerler, ...kalan] = satir.split('|'), sutun = veri.sayfalar[+s].sutunlar;
    return [s, yer, degerler.split(',').map((v, i) => sutun[i].tur !== 'EMY' && v !== '' && Number(v) > Number(oran) ? oran : v).join(','), ...kalan].join('|');
  };
  for (const [d, row] of tables(donem)[kind]) {
    if (!row.dipnot.length || !veri.satirlar[d]) continue;
    const notes = notlari(donem, kind, row), oran = dipnotOrani(kind, notes, date);
    dto[d] = dtoDipnotu(notes, date);
    if (oran != null) satirlar[d] = dusur(veri.satirlar[d], oran);
    // Ülke tablosu, oranın yanına yazılan A.TR dipnotlarını (21, 22) taşımaz; satırın dipnotlarına eklenir.
    const atr = kind === 'İGV' ? row.dipnot.filter(n => o?.atrDipnot.includes(n)) : [];
    if (atr.length) { const p = satirlar[d].split('|'); p[3] = [p[3], ...atr].filter(Boolean).join(','); satirlar[d] = p.join('|'); }
  }
  const gecti = new Set();
  for (const gun of o ? degisimGunleri(o, kind).filter(g => g > date) : []) for (const [d, eski] of Object.entries(o[kind][gun])) {
    if (gecti.has(d)) continue;
    gecti.add(d);
    dto[d] = null;
    if (!eski || eski === 'elle') { satirlar[d] = eski === 'elle' && kind === 'İGV' ? 'elle' : undefined; continue; }
    const row = eskiSatir(eski), notes = notlari(donem, kind, row), oran = dipnotOrani(kind, notes, date);
    dto[d] = dtoDipnotu(notes, date);
    const satir = [row.ulkeSayfa, 's.' + row.sayfa, row.oranlar, row.dipnot.map(n => n.split('@')[0]).join(','), row.karar].join('|');
    satirlar[d] = oran != null ? dusur(satir, oran) : satir;
  }
  return { ...veri, satirlar, dto, gecici: o && date <= o.gecici.bitis ? o.gecici.metin : null, kararlar: o?.kararlar, meta };
}

// En yeni dönemin kapsamı
export const tabloKapsami = () => { const son = DONEMLER.at(-1), t = tables(son); return { GV: t.GV.size, 'İGV': t['İGV'].size, meta: son.META }; };
