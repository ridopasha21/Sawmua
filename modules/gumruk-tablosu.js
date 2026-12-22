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
  if (!parsed.has(donem)) parsed.set(donem, { GV: parse(donem.GV), 'İGV': parse(donem.IGV) });
  return parsed.get(donem);
}
const metaOf = (donem, kind) => kind === 'GV' ? donem.META.gv : donem.META.igv;

const digits = gtip => String(gtip ?? '').replace(/\D/g, '');
const dotted = d => d.slice(0, 4) + '.' + d.slice(4).match(/../g).join('.');
// Tarihi kapsayan dönem; pencereler çakışırsa yeni karar geçerlidir. Kapsayan dönem yoksa undefined.
const donemBul = (donemler, kind, date) => donemler.findLast(x => date >= metaOf(x, kind).baslangic && date <= metaOf(x, kind).bitis);

// Koşulsuz oran dipnotu: “Gümrük vergisi % 0 uygulanır.”, “Geçici bir süre için %0 uygulanır.” gibi.
// Ülke, kullanım veya ithalatçı koşulu taşıyan dipnotlar (“… için”, “… kaydıyla”) bu kalıba uymaz ve oranı değiştirmez.
const KOSULSUZ = /^[:\s]*(?:geçici bir süre için\s*)?(?:gümrük vergisi\s*)?%\s*(\d+(?:,\d+)?)\s*(?:olarak\s*)?uygulanır\.?\s*$/i;
export function kosulsuzDipnotOrani(notes) {
  const oranlar = [...new Set(notes.map(n => KOSULSUZ.exec(n.metin)?.[1]).filter(Boolean))];
  return oranlar.length === 1 ? oranlar[0].replace(',', '.') : null;   // iki farklı koşulsuz oran varsa karar verilmez
}

// Ek mali yükümlülük dipnotları. Diğer Ülkeler için geçerli olanlar “Gümrük vergisi oranları ile birlikte …” ya da
// “Bu gümrük vergisine ilave olarak …” diye başlar (parantezdeki “hariç” ülkeler dışında herkese); “X için …” ve
// “DTÖ üyesi olmayan ülkeler …” dipnotları yalnız o ülkelere uygulanır. Tutar hesaplanmaz, metin olduğu gibi gösterilir.
const EMY_DIPNOT = /ek mali yükümlülük/i;
const DU_EMY = /^[:\s]*(?:gümrük vergisi oranları ile birlikte|bu gümrük vergisine ilave olarak)/i;
export function emyDipnotlari(notes) {
  const hepsi = (notes ?? []).filter(n => EMY_DIPNOT.test(n.metin)).map(n => ({ ...n, metin: n.metin.replace(/^[:\s]+/, '').trim() }));
  return { diger: hepsi.filter(n => DU_EMY.test(n.metin)), ulkeye: hepsi.filter(n => !DU_EMY.test(n.metin)) };
}

function record(m, kind, d, row) {
  const src = m.kaynaklar[row.kaynak];
  const notes = row.dipnot.map(n => ({ no: n, metin: (m.dipnotlar[row.kaynak]?.[n] ?? '').replace(/^[:\s]+/, '') }));
  const dip = kind === 'GV' ? kosulsuzDipnotOrani(notes) : null;
  const uygulanan = dip != null && dip !== row.oran ? dip : null;
  return Object.freeze({
    kind, gtip: dotted(d), percent: uygulanan ?? row.oran, source: m.url, column: DIGER_ULKELER,
    ...(uygulanan ? { tabloOrani: row.oran } : {}),
    authority: m.karar + ', ' + src.liste + ' · ' + src.sayfa + ' · satır ' + row.satir + (notes.length ? ' · dipnot ' + row.dipnot.join(', ') : '') +
      (uygulanan ? ' · tablodaki %' + row.oran.replace('.', ',') + ' yerine dipnot gereği %' + uygulanan.replace('.', ',') : '') +
      (row.emy ? ' · ayrıca Ek Mali Yükümlülük %' + row.emy.replace('.', ',') + ' (Diğer Ülkeler)' : ''),
    ...(row.emy ? { emy: row.emy } : {}),
    start: m.baslangic, checkedThrough: m.bitis, verifiedOn: m.kontrol, verificationOnly: true,
    table: true, sha256: m.sha256, footnotes: Object.freeze(notes),
  });
}

// Tablodan oran. Dönüş: kayıt, ya da null (kayıt yok / pencere dışı / 12 hane değil).
export function tabloOrani(kind, gtip, date, donemler = DONEMLER) {
  const d = digits(gtip);
  if (d.length !== 12 || !['GV', 'İGV'].includes(kind)) return null;
  const donem = donemBul(donemler, kind, date);
  if (!donem) return null;
  const meta = metaOf(donem, kind);
  const row = tables(donem)[kind].get(d);
  if (row) return record(meta, kind, d, row);
  const gvDonem = kind === 'İGV' ? donemBul(donemler, 'GV', date) : null;
  if (gvDonem && tables(gvDonem).GV.has(d)) {
    return Object.freeze({
      kind, gtip: dotted(d), percent: '0', source: meta.url, column: DIGER_ULKELER, notApplicable: true,
      authority: meta.karar + ' eklerinde (Ek-1, Ek-2, Ek-3) yer almıyor; İGV uygulanmaz',
      start: meta.baslangic, checkedThrough: meta.bitis, verifiedOn: meta.kontrol, verificationOnly: true,
      table: true, sha256: meta.sha256, footnotes: Object.freeze([]),
    });
  }
  return null;
}

// En yeni dönemin kapsamı
export const tabloKapsami = () => { const son = DONEMLER.at(-1), t = tables(son); return { GV: t.GV.size, 'İGV': t['İGV'].size, meta: son.META }; };
