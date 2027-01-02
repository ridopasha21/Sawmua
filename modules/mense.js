// Menşe ülkeye göre gümrük vergisi (3350 sayılı Karar, I, II ve IV sayılı listelerin bütün sütunları).
// Ülke grupları resmî “İçindekiler ve Kısaltmalar” belgesinden ve EK-1'den (GTS ülkeleri) alınmıştır.
// Tercihli oran yalnız geçerli dolaşım veya menşe belgesiyle uygulanır; belge yoksa Diğer Ülkeler oranı geçerlidir.

import { belgeyeGore, tarihliGruplar } from './ulke-gruplari.js';
import { payMetni, tarimPayi } from './tarim-payi.js';
import { duzOran, ozgulMetni, ozgulSatir } from './ozgul-gv.js';

export const GRUP_ADLARI = Object.freeze({
  S1: 'AB, EFTA ve serbest ticaret anlaşması ülkeleri (sanayi listesi 1. sütun)', KATAR: 'Katar (sanayi listesi 2. sütun)', BAE: 'Birleşik Arap Emirlikleri', UKR: 'Ukrayna',
  EAGÜ: 'En Az Gelişmiş Ülkeler (GTS)', ÖTDÜ: 'Özel Teşvik Düzenlemesi Ülkeleri (GTS)', GYÜ: 'Gelişme Yolundaki Ülkeler (GTS)', DÜ: 'Diğer Ülkeler',
  AB: 'Avrupa Birliği', BK: 'Birleşik Krallık', EFTA: 'EFTA', 'B-HER': 'Bosna-Hersek', 'F.ADA': 'Faroe Adaları', 'G.KORE': 'Güney Kore', MLZ: 'Malezya',
  KOS: 'Kosova', İRAN: 'İran', SNG: 'Singapur', VNZ: 'Venezuela', GÜR: 'Gürcistan', 'TPS-OIC': 'TPS-OIC (İİT tercihli ticaret sistemi)', 'D-8': 'D-8 (Gelişen Sekiz Ülke)',
});

const AB = ['Almanya', 'Avusturya', 'Belçika', 'Bulgaristan', 'Çekya', 'Danimarka', 'Estonya', 'Finlandiya', 'Fransa', 'Güney Kıbrıs Rum Yönetimi', 'Hırvatistan',
  'Hollanda', 'İrlanda', 'İspanya', 'İsveç', 'İtalya', 'Letonya', 'Litvanya', 'Lüksemburg', 'Macaristan', 'Malta', 'Polonya', 'Portekiz', 'Romanya', 'Slovakya', 'Slovenya', 'Yunanistan'];
const EAGU = ['Afganistan', 'Angola', 'Benin', 'Burkina Faso', 'Burundi', 'Butan', 'Çad', 'Cibuti', 'Ekvatoryal Gine', 'Eritre', 'Gambiya', 'Gine', 'Gine-Bissau',
  'Güney Sudan', 'Haiti', 'Kiribati', 'Komorlar', 'Kongo Demokratik Cumhuriyeti', 'Laos', 'Lesotho', 'Liberya', 'Madagaskar', 'Malavi', 'Mali', 'Moğolistan', 'Moritanya',
  'Mozambik', 'Myanmar', 'Nijer', 'Orta Afrika Cumhuriyeti', 'Ruanda', 'Sao Tome ve Principe', 'Senegal', 'Sierra Leone', 'Solomon Adaları', 'Somali', 'Sudan',
  'Tanzanya', 'Timor-Leste', 'Togo', 'Tuvalu', 'Uganda', 'Yemen', 'Zambiya'];
const GYU = ['Bolivya', 'Cape Verde', 'Cook Adaları', 'Filipinler', 'Kenya', 'Kırgızistan', 'Kongo', 'Mikronezya', 'Niue', 'Özbekistan', 'Tacikistan'];
const DIGER = ['ABD', 'Arjantin', 'Avustralya', 'Azerbaycan', 'Belarus', 'Brezilya', 'Çin', 'Hindistan', 'Hong Kong', 'Japonya', 'Kanada', 'Kazakistan',
  'Meksika', 'Paraguay', 'Rusya Federasyonu', 'Güney Afrika', 'Tayland', 'Tayvan', 'Türkmenistan', 'Ukrayna', 'Vanuatu', 'Vietnam', 'Yeni Zelanda', 'Irak', 'Lübnan', 'Suriye', 'Libya', 'Cezayir'];

// [ülke, gruplar, GTS hariç sektörleri]
const LISTE = [
  ...AB.map(a => [a, ['AB', 'S1']]),
  ['Birleşik Krallık', ['BK', 'S1']],
  ...['İsviçre', 'Norveç', 'İzlanda', 'Lihtenştayn'].map(a => [a, ['EFTA', 'S1']]),
  ['Arnavutluk', ['S1']], ['Bosna-Hersek', ['B-HER', 'S1']], ['Faroe Adaları', ['F.ADA', 'S1']], ['Filistin', ['S1']], ['Gürcistan', ['GÜR', 'S1']],
  ['Güney Kore', ['G.KORE', 'S1']], ['İsrail', ['S1']], ['Karadağ', ['S1']], ['Kosova', ['KOS', 'S1']], ['Kuzey Makedonya', ['S1']], ['Mısır', ['S1']],
  ['Morityus', ['S1']], ['Moldova', ['S1']], ['Sırbistan', ['S1']], ['Singapur', ['SNG', 'S1']], ['Şili', ['S1']], ['Tunus', ['S1']], ['Venezuela', ['VNZ', 'S1']],
  ['Malezya', ['MLZ', 'S1', 'TPS-OIC', 'D-8']], ['Fas', ['S1', 'TPS-OIC']],
  ['Katar', ['KATAR', 'TPS-OIC']], ['Birleşik Arap Emirlikleri', ['BAE', 'TPS-OIC']],
  ...['Bahreyn', 'Kuveyt', 'Suudi Arabistan', 'Umman', 'Ürdün'].map(a => [a, ['TPS-OIC']]),
  ['İran', ['TPS-OIC', 'D-8', 'İRAN']], ['Endonezya', ['D-8']],
  ['Pakistan', ['TPS-OIC', 'D-8', 'GYÜ'], 'S-8b, S-11a, S-11b'], ['Bangladeş', ['TPS-OIC', 'D-8', 'EAGÜ'], 'S-11a, S-11b'],
  ['Nijerya', ['D-8', 'GYÜ']], ['Sri Lanka', ['GYÜ'], 'S-11b'],
  ...GYU.map(a => [a, ['GYÜ']]),
  ...EAGU.map(a => [a, ['EAGÜ'], { Etiyopya: 'S-11a (yalnız 5209.42)', Kamboçya: 'S-8b (yalnız 42. fasıl), S-11b, S-12a', Nepal: 'S-11a (yalnız 5509.21, 5509.22, 5509.51)' }[a]]),
  ['Etiyopya', ['EAGÜ'], 'S-11a (yalnız 5209.42)'], ['Kamboçya', ['EAGÜ'], 'S-8b (yalnız 42. fasıl), S-11b, S-12a'], ['Nepal', ['EAGÜ'], 'S-11a (yalnız 5509.21, 5509.22, 5509.51)'],
  ...DIGER.map(a => [a, []]),
];
export const ULKELER = Object.freeze([...new Map(LISTE.map(([ad, gruplar, haric]) => [ad, { ad, gruplar: ['DÜ', ...gruplar], haric: haric ?? null }])).values()]
  .sort((a, b) => a.ad.localeCompare(b.ad, 'tr')));
// DTÖ üyeliği doğrulanmamış ülkeler (gözlemciler ve üye olmayanlar). “DTÖ üyesi olmayan ülkeler … için %20” gibi dipnotu olan kodda bu
// ülkelere Diğer Ülkeler oranı yazılmaz, oran elle girilir. Azerbaycan dipnotlarda ayrıca hariç tutulduğu için, Faroe Adaları
// Danimarka’nın DTÖ üyeliği kapsamında sayıldığı için burada yoktur.
export const DTO_BELIRSIZ = new Set(['Belarus', 'Bosna-Hersek', 'Butan', 'Cezayir', 'Cook Adaları', 'Ekvatoryal Gine', 'Eritre', 'Etiyopya', 'Filistin',
  'Güney Sudan', 'Irak', 'İran', 'Kiribati', 'Kosova', 'Libya', 'Lübnan', 'Mikronezya', 'Niue', 'Özbekistan', 'Sao Tome ve Principe', 'Sırbistan', 'Somali', 'Sudan', 'Suriye',
  'Tuvalu', 'Türkmenistan']);
// Bir rejimin adı ve oranları: “TPS-OIC …: GV %25 + EMY %0”.
export const rejimAdi = p => p.dipnot ? 'Ülkeye özgü dipnot' : p.gvGruplar.map(g => GRUP_ADLARI[g] ?? g).join(', ');
export const rejimMetni = p => rejimAdi(p) + ': GV %' + p.gv.replace('.', ',') + (p.emy === null ? '' : ' + EMY %' + p.emy.replace('.', ','));
// Kartta aynı ülkenin öbür indirimli rejimleri; hesapta rejim seçtirilir (hesap-motoru.js, rejimUygula).
export const secenekMetni = (ulke, secenekler) => secenekler?.length
  ? ulke.ad + ' için başka rejim de var: ' + [...new Set(secenekler.map(rejimMetni))].join('; ') +
    '. Burada toplamı en düşük olan gösterilir; hangisinin uygulanacağı eldeki menşe belgesine bağlıdır. İki rejimin oranları birleştirilemez.'
  : '';
export const dtoMetni = (ulke, metin) => ulke.ad + ' DTÖ üyesi değilse tablo dipnotu uygulanır: “' + metin + '” Üyeliği kontrol edip elle gir.';
export const ulkeBul = ad => ULKELER.find(u => u.ad === ad) ?? null;

// Eldeki belgenin açtığı gruplar: 'ikili' (serbest ya da tercihli ticaret anlaşması), 'd8', 'tps', 'gts'; '' belge yok. Belge verilmediyse hepsi.
/** Ülkenin yalnız eldeki belgeyle yararlanabileceği hâli. Ülkeyi adıyla anan indirim dipnotları ikili anlaşmaya bağlıdır. */
export const belgeliUlke = (ulke, belge) => ulke && { ...ulke, belge, gruplar: belgeyeGore(ulke.gruplar, belge), adsiz: belge !== 'ikili' };

// Satırın yeri ve kaynağı. Yıl içinde değişmiş eski satır (modules/gumruk-tablosu.js, gunlukUlkeVerisi) o günkü karara bağlanır.
// `sutun`: oranın alındığı ülke grubu; sütunu yıl içinde bir karar değiştirdiyse o karar gösterilir.
const satirYeri = (veri, satir, karar, d, sutun = []) => {
  const s = sutun.map(g => veri.sutunKarar?.[g]).find(x => x?.kodlar.has(d)), sk = s && veri.kararlar?.[s.karar];
  if (sk) return { yer: sk.ad + ', RG ' + sk.rg, kaynak: sk.url };
  const k = karar ? veri.kararlar?.[karar] : null;
  return { yer: k ? k.ad + ', RG ' + k.rg + ' ' + satir.replace(/^s\./, 's. ') : 'satır ' + satir, kaynak: k?.url ?? veri.meta?.url };
};
// Ülkenin o yılki grupları: yıllık tablo farklı gruplama kullanıyorsa (meta.ulkeGruplari) o geçerlidir.
export const ulkeGruplari = (veri, ulke) => tarihliGruplar(ulke, veri?.tarih ?? veri?.meta?.baslangic, veri?.meta);
// ulkeler.json satırını çöz: [{gruplar, tur, oran}]
export function satirCoz(veri, gtip) {
  const d = String(gtip).replace(/\D/g, ''), s = veri?.satirlar?.[d];
  if (!s) return null;
  const [sayfa, satir, degerler, , karar] = s.split('|'), sema = veri.sayfalar[+sayfa], v = degerler.split(',');
  return { sayfa: sema, yerBul: sutun => satirYeri(veri, satir, karar, d, sutun), ...satirYeri(veri, satir, karar), sutunlar: sema.sutunlar.map((c, i) => ({ ...c, oran: v[i] || null })) };
}

// EK-1 hariç sektör metni → kurallar. "S-8b (yalnız 42. fasıl), S-11b" → [{sektor:'S-8b', yalniz:['42']}, {sektor:'S-11b', yalniz:null}]
export function haricCoz(metin) {
  if (!metin) return [];
  return [...metin.matchAll(/(S-\d+[a-z]?)(?:\s*\(yalnız\s*([^)]*)\))?/gi)].map(m => ({
    sektor: m[1].replace(/^s/, 'S'),
    yalniz: m[2] ? [...m[2].matchAll(/(\d{2})\.\s*fasıl|(\d{4}(?:\.\d{2})*)/gi)].map(x => x[1] ?? x[2].replace(/\D/g, '')) : null,
  }));
}

const ogeEslesir = (d, o) => {
  if (!o.includes('-')) return d.startsWith(o);
  const [a, b] = o.split('-'), p = d.slice(0, a.length);
  return p >= a && p <= b;
};

// Bu GTİP, ülkenin hariç sektörlerinden birine giriyorsa o GTS grubunun (GYÜ/EAGÜ) tercihi uygulanmaz.
// Sektörler 3350 EK-2 (GYÜ) ve EK-4 (EAGÜ) listelerinden gelir (ulkeler.json → gtsSektor).
// 12203 EK-1, ** ve *** yalnız II sayılı listede EAGÜ gümrük vergisini geri verir.
const BANGLADES_GV = new Set(['570299000011', '570390200000', '570390800000', '620339900000', '620439900000',
  '620449900000', '620590800018', '620690900011', '620690900012', '620690900013', '630510903000']);
export function gtsHaricGruplar(veri, gtip, ulke, tur = 'GV') {
  const d = String(gtip).replace(/\D/g, '');
  if (tur === 'GV' && ulke?.ad === 'Bangladeş' && veri?.meta?.baslangic?.startsWith('2027-') && BANGLADES_GV.has(d)) return [];
  const kurallar = haricCoz(ulke?.haric);
  if (!kurallar.length || !veri?.gtsSektor) return null;
  const out = [];
  for (const grup of ['GYÜ', 'EAGÜ']) {
    if (!ulkeGruplari(veri, ulke).includes(grup)) continue;
    const liste = veri.gtsSektor[grup] ?? {};
    const vuran = kurallar.filter(k => k.yalniz ? k.yalniz.some(p => d.startsWith(p)) : (liste[k.sektor] ?? []).some(o => ogeEslesir(d, o)));
    if (vuran.length) out.push({ grup, sektorler: vuran.map(k => k.sektor) });
  }
  return out;
}

// Ülkeye özgü GV dipnotları (“Şili Cumhuriyeti için gümrük vergisi %0 olarak uygulanır.” gibi). Ülke ya da grubu dipnotun öznesinde aranır;
// parantez içindeki “… hariç” ülkeler sayılmaz.
const OZNE = /^[:\s]*(.*?)\s(?:menşeli olanlar\s)?için(?=\s)\s*(.*)$/s;
const ozneUyar = (ozne, ulke, gruplar) => {
  const s = ozne.replace(/\([^)]*hariç[^)]*\)/g, '').replace(/[^,]*? hariç olmak üzere,?/, '');
  const adiyla = /^[:\s]*D-8/.test(ozne) ? gruplar.includes('D-8') : !ulke.adsiz; // Belge seçildiyse adıyla anılan indirim yalnız ikili anlaşmanın belgesiyle
  return (adiyla && new RegExp(ulke.ad + '(?![a-zçğıöşü])').test(s)) || (/EAGÜ/.test(s) && gruplar.includes('EAGÜ')) || (/EFTA üyesi ülkeler(?!den)/.test(s) && gruplar.includes('EFTA')) || (/AB üyesi ülkeler(?!den)/.test(s) && gruplar.includes('AB'));
};
const N = "%\\s*(\\d+(?:,\\d+)?)", EK = "\\s*['’]?\\s*[ıiuü]?s?[ıiuü]", SON = '\\s*(?:olarak\\s*)?uygulanır\\.?\\s*$';
const DU_GV = 'DÜ sütununda yer alan gümrük vergisinin', DU_EMY = 'ek mali yükümlülüğün';
const kalip = metin => new RegExp('^' + metin + SON);
const ORAN = kalip('(?:gümrük vergisi\\s*)?' + N), PAY = kalip(DU_GV + '\\s*' + N + EK), IKI_PAY = kalip(DU_GV + ' ve ' + DU_EMY + '\\s*' + N + EK),
  AYRI_PAY = kalip(DU_GV + '\\s*' + N + EK + ' ve DÜ sütununda yer alan ' + DU_EMY + '\\s*' + N + EK), EMY_PAY = kalip('DÜ sütununda yer alan ' + DU_EMY + '\\s*' + N + EK),
  EMY_ORAN = kalip('ek mali yükümlülük\\s*' + N), DU_KENDI = kalip('DÜ sütunundaki gümrük vergileri'), AB_KENDI = kalip("(?:AB['’]ye uygulanan gümrük vergisi|AB sütunundaki oran)");
// 7216’daki 31 kodda TPS-OIC oranı sütunda değil dipnottadır: “TPS-OIC … (PRETAS) kapsamında, gümrük vergisi %15 uygulanır.”
const TPS_DIPNOT = /^[:\s]*TPS-OIC .* kapsamında,\s*gümrük vergisi\s*%\s*(\d+(?:,\d+)?) uygulanır\.?\s*$/s;
const carp = (oran, pay) => oran === null ? null : String(Math.round(Number(oran) * Number(pay.replace(',', '.')) * 1e4) / 1e6);

/**
 * Ülkeye özgü dipnotların sonucu: { gv, emy, tam, notlar }. gv/emy tanımsızsa sütundaki oran geçerlidir, null ise oran elle girilir.
 * Yalnız bir ürüne ya da kullanıma verilen indirim (“yalnızca deve sütünde …”) uygulanmaz; metni gösterilir.
 * `tam`: dipnot, ülkeyi Diğer Ülkeler oranına bağlıyor (sütundan yüksek olsa da geçerli). duIndi: Diğer Ülkeler oranını o gün başka bir
 * dipnot değiştirmişse payın hangi orandan alınacağı belirsizdir.
 */
export function ulkeDipnotu(notes, ulke, gruplar, { du = null, duEmy = null, ab = null, duIndi = false } = {}) {
  const out = { notlar: [] }, koy = (k, v) => { out[k] = k in out && out[k] !== v ? null : v; };
  for (const n of notes ?? []) {
    const tps = TPS_DIPNOT.exec(n.metin);
    if (tps && gruplar.includes('TPS-OIC')) { out.notlar.push(n); koy('gv', tps[1].replace(',', '.')); continue; }
    const m = OZNE.exec(n.metin);
    if (!m || /^(?:gümrük vergisi oranları ile birlikte|bu gümrük vergisine)/i.test(m[1]) || !ozneUyar(m[1], ulke, gruplar)) continue;
    const s = m[2].trim(), oku = r => r.exec(s);
    out.notlar.push(n);
    let x;
    if ((x = oku(ORAN))) koy('gv', x[1].replace(',', '.'));
    else if ((x = oku(PAY))) koy('gv', duIndi ? null : carp(du, x[1]));
    else if ((x = oku(IKI_PAY))) { koy('gv', duIndi ? null : carp(du, x[1])); koy('emy', carp(duEmy, x[1])); }
    else if ((x = oku(AYRI_PAY))) { koy('gv', duIndi ? null : carp(du, x[1])); koy('emy', carp(duEmy, x[2])); }
    else if ((x = oku(EMY_PAY))) koy('emy', carp(duEmy, x[1]));
    else if ((x = oku(EMY_ORAN))) koy('emy', x[1].replace(',', '.'));
    else if (oku(DU_KENDI)) { koy('gv', du); out.tam = true; }
    else if (oku(AB_KENDI)) koy('gv', ab);
    else if (/^(?:yalnız|.*?haricindeki)/.test(s)) continue;
    else if (/ek mali yükümlülük/.test(s)) koy('emy', null);
    else koy('gv', null);
  }
  return out.notlar.length ? out : null;
}

const kucuk = (a, b) => a === null ? b : b === null ? a : (Number(b.oran) < Number(a.oran) ? b : a);

export const gtsDisiMetni = (ulke, gtsDisi) => gtsDisi?.length
  ? 'Bu GTİP ' + ulke.ad + ' için GTS hariç sektöründe (' + gtsDisi.map(h => h.sektorler.join(', ') + ' · ' + h.grup).join('; ') + '): bu grubun indirimi uygulanmadı.'
  : '';

// Yalnız bir ülke sütununda duran dipnotlar (ulkeler.json → sutunDipnot): sanayi listesinin 1. sütunundaki “Mısır için bu oran yerine,
// Diğer Ülkeler sütununda belirtilen …”, “Venezuela … için % 3,5 uygulanır” gibi. Dönüş: { du } | { oran } | { elle } | { bilgi } ya da null (ilgisiz).
const S1_UYE = [[/AB Üyesi Ülkeler/, 'AB'], [/EFTA Üyesi Ülkeler/, 'EFTA'], [/Birleşik Krallığı/, 'BK']];
const adiGecer = (metin, ulke, gruplar) => new RegExp(ulke.ad + '(?![a-zçğıöşü])').test(metin) || S1_UYE.some(([r, g]) => r.test(metin) && gruplar.includes(g));
export function sutunDipnotu(metin, ulke, gruplar) {
  const DU = /Diğer Ülkeler sütununda belir(?:tilen|lenen) gümrük vergisi/;
  let m;
  if (/7480 sayılı/.test(metin)) return null;      // 01.02.2026’da kalktı; önceki günleri data/emy-7480.js taşır
  if (/^A\.TR/.test(metin)) return (/DTÖ üyesi olmayan/.test(metin) ? DTO_BELIRSIZ.has(ulke.ad) : !gruplar.includes('AB')) ? { bilgi: true } : null;
  if ((m = /^Bu \(1 Nolu\) sütunda yer alan ülkelerden; (.*) dışında kalanlar için bu oran yerine/.exec(metin)) && DU.test(metin)) return adiGecer(m[1], ulke, gruplar) ? null : { du: true };
  if ((m = /^(.*?) (?:için|menşeli eşya için) /.exec(metin))) {
    if (!adiGecer(m[1], ulke, gruplar)) return null;
    const oran = /için % ?(\d+(?:,\d+)?) uygulanır\.$/.exec(metin);
    return DU.test(metin) ? { du: true } : oran ? { oran: oran[1].replace(',', '.') } : { elle: true };
  }
  const oran = /^Gümrük Vergisi % ?(\d+(?:,\d+)?) uygulanır\.$/.exec(metin);
  return oran ? { oran: oran[1].replace(',', '.') } : { bilgi: true };
}
function sutunDipnotlariniUygula(veri, d, ulke, gruplar, sutunlar) {
  const notlar = [], kayit = veri.sutunDipnot?.kodlar[d];
  if (!kayit) return { sutunlar, notlar };
  const yeni = sutunlar.map(s => ({ ...s }));
  for (const [grup, i] of kayit.split(';').map(x => x.split(':'))) {
    if (!gruplar.includes(grup)) continue;
    const metin = veri.sutunDipnot.metinler[+i], x = sutunDipnotu(metin, ulke, gruplar), s = yeni.find(c => c.tur === 'GV' && c.gruplar.includes(grup));
    if (!x || !s) continue;
    notlar.push({ no: grup === 'S1' ? 'sütun 1' : grup, metin });
    if (x.du) s.kapali = true;
    else if (x.oran) s.oran = x.oran;
    else if (x.elle) s.elle = true;
  }
  // “Bu oran yerine Diğer Ülkeler” diyen dipnotta ülke o sütundan yararlanmaz.
  return { sutunlar: yeni.map(s => s.kapali || s.elle ? { ...s, oran: null } : s), notlar, elle: yeni.some(s => s.elle) };
}

const duSutunu = sutunlar => sutunlar.find(s => s.gruplar.length === 1 && s.gruplar[0] === 'DÜ') ?? null;
const dusuk = (oran, du) => oran !== null && du !== null && Number(oran) < Number(du);
const toplam = p => Number(p.gv) + Number(p.emy ?? 0);
// Ülkenin girdiği her rejim için o rejimin GV ve EMY çifti. İki rejimin oranı aynı beyanda birleştirilmez; EMY sütunu
// olmayan rejimde Diğer Ülkeler EMY’si geçerlidir.
function rejimPaketleri(sutunlar, gruplar) {
  const gv = sutunlar.filter(s => s.tur === 'GV' && s.oran !== null), emy = sutunlar.filter(s => s.tur === 'EMY');
  return gv.flatMap(s => s.gruplar.filter(g => gruplar.includes(g)).map(g => {
    const e = emy.find(x => x.oran !== null && x.gruplar.includes(g)) ?? duSutunu(emy);
    return { gv: s.oran, gvGruplar: s.gruplar, emy: e?.oran ?? null, emyGruplar: e?.gruplar ?? [] };
  }));
}

// İşlenmiş tarım ürünü (III sayılı liste): GV oranı ve tarım payı modules/tarim-payi.js’ten; pay orana çevrilmez, `tarimPayi` içinde döner.
const islenmisTarim = (p, ulke) => ({
  GV: { oran: p.gv, gruplar: p.dipnotla ? [] : [p.gvGrup], digerUlkeler: p.digerGv, tercihli: dusuk(p.gv, p.digerGv), dipnot: p.dipnotla },
  dto: null, tercihli: dusuk(p.gv, p.digerGv) || payMetni(p.pay) !== payMetni(p.digerPay), secenekler: [], ozelNotlar: p.notlar, liste: p.liste, sayfa: p.sayfa,
  yer: 'satır ' + p.satir, kaynak: p.url, karar: p.karar, gtsHaric: null, gtsDisi: null, tarimdaSutunYok: p.sutunYok, tarimPayi: p,
});

// Maktu ya da bileşik GV (modules/ozgul-gv.js): ülkenin kendi sütunu, yoksa Diğer Ülkeler; ülkeye özgü dipnot ikisinin de yerine geçer.
// Oran yüzdeyse `oran`, değilse `ifade` doludur; ikisi de boşsa elle girilir. İki ayrı ifade miktar bilinmeden karşılaştırılamaz: ülkenin
// Diğer Ülkeler’den başka birden çok sütunu varsa (listede yok, testle korunur) sonuç verilmez.
function ozgulMense(veri, oz, d, ulke, c) {
  const haric = gtsHaricGruplar(veri, d, ulke), disla = new Set((haric ?? []).map(h => h.grup)), gruplar = ulkeGruplari(veri, ulke).filter(g => !disla.has(g));
  // Yıl içinde bir kararla değişen sütun (sutunDegisim) ülke tablosunda sayı olarak durur ve listedeki hücrenin yerine geçer.
  const sd = sutunDipnotlariniUygula(veri, d, ulke, gruplar, c.sutunlar.map((s, i) => ({ ...s, oran: s.oran ?? oz.oranlar[i] ?? null })));
  const gv = sd.sutunlar.filter(s => s.tur === 'GV'), kendi = gv.filter(s => s.oran !== null && s.gruplar.some(g => g !== 'DÜ' && gruplar.includes(g)));
  const du = oz.diger, dto = DTO_BELIRSIZ.has(ulke.ad) ? veri.dto?.[d] ?? null : null;
  let deger = sd.elle || kendi.length > 1 ? null : kendi[0]?.oran ?? du, grup = kendi[0]?.gruplar ?? ['DÜ'], dipnot = false;
  const ozel = ulkeDipnotu(oz.notlar, ulke, gruplar, { du, ab: gv.find(s => s.gruplar.includes('AB'))?.oran ?? null });
  if (ozel && 'gv' in ozel) { deger = ozel.gv; grup = []; dipnot = true; }
  if (dto?.oran && deger === du) deger = null;
  const tercihli = deger !== null && deger !== du;
  return { GV: { oran: duzOran(deger) ? deger : null, ifade: deger === null || duzOran(deger) ? null : deger, gruplar: grup, digerUlkeler: null, digerIfade: ozgulMetni(du), tercihli, dipnot },
    dto, tercihli, secenekler: [], ozelNotlar: [...sd.notlar, ...(ozel?.notlar ?? [])], liste: oz.liste, sayfa: oz.sayfa, yer: 'satır ' + oz.satir, kaynak: oz.url, karar: oz.karar,
    gtsHaric: null, gtsDisi: haric?.length ? haric : null,
    tarimdaSutunYok: !gv.some(s => s.gruplar.includes('S1')) && ulkeGruplari(veri, ulke).length > 1 && !dipnot && !gv.some(s => s.gruplar.some(g => g !== 'DÜ' && gruplar.includes(g))) };
}

// Seçilen ülke için GV ve EMY: rejimlerden toplamı en düşük olan; Diğer Ülkeler ve öbür rejimler (`secenekler`) ayrıca verilir.
function yillikMenseOrani(veri, gtip, ulke) {
  const islenmis = ulke && veri?.tarih ? tarimPayi(gtip, veri.tarih, ulke) : null;
  if (islenmis) return islenmisTarim(islenmis, ulke);
  const c = satirCoz(veri, gtip);
  if (!c || !ulke) return null;
  const oz = veri.tarih ? ozgulSatir(gtip, veri.tarih) : null;
  if (oz) return ozgulMense(veri, oz, String(gtip).replace(/\D/g, ''), ulke, c);
  const sonuc = {}, dto = DTO_BELIRSIZ.has(ulke.ad) ? veri.dto?.[String(gtip).replace(/\D/g, '')] ?? null : null;
  // GTS hariç sektörü: sektör listeleri varsa çözülür, o grup bu GTİP için hesaba katılmaz
  const haric = gtsHaricGruplar(veri, gtip, ulke);
  const disla = new Set((haric ?? []).map(h => h.grup));
  const gruplar = ulkeGruplari(veri, ulke).filter(g => !disla.has(g));
  const sd = sutunDipnotlariniUygula(veri, String(gtip).replace(/\D/g, ''), ulke, gruplar, c.sutunlar);
  const paketler = sd.elle ? [] : rejimPaketleri(sd.sutunlar, gruplar), secilen = paketler.reduce((a, p) => a && toplam(a) <= toplam(p) ? a : p, null);
  for (const [tur, alan] of [['GV', 'gv'], ['EMY', 'emy']]) {
    const sutun = c.sutunlar.filter(s => s.tur === tur);
    if (!sutun.length) continue;
    const du = duSutunu(sutun)?.oran ?? null, oran = secilen?.[alan] ?? null;
    sonuc[tur] = { oran, gruplar: secilen?.[alan + 'Gruplar'] ?? [], digerUlkeler: du, tercihli: dusuk(oran, du) };
  }
  const kod = String(gtip).replace(/\D/g, ''), duGv = sonuc.GV?.digerUlkeler ?? null;
  const ozel = ulkeDipnotu(veri.gvDipnot?.[kod], ulke, gruplar, { du: duGv, duEmy: sonuc.EMY?.digerUlkeler ?? null, duIndi: veri.inen?.[kod] != null,
    ab: c.sutunlar.find(s => s.tur === 'GV' && s.gruplar.includes('AB'))?.oran ?? null });
  if (ozel && sonuc.GV) {
    // Dipnottaki GV ve EMY birlikte, ülkenin sütunundaki GV ve EMY ile karşılaştırılır; toplamı düşük olan uygulanır.
    // “DÜ sütunundaki vergiler uygulanır” diyen dipnot (`tam`) sütunun yerine geçer. Oranı okunamayan dipnotta oran elle girilir.
    const g = sonuc.GV, e = sonuc.EMY ?? { oran: null, gruplar: [], digerUlkeler: null, tercihli: false }, say = x => Number(x ?? 0);
    const gv = 'gv' in ozel ? ozel.gv : ozel.emy === null ? g.oran : duGv, emy = 'emy' in ozel ? ozel.emy : e.digerUlkeler;
    if (ozel.tam) paketler.length = 0;
    if (gv !== null && (emy !== null || !('emy' in ozel))) paketler.push({ dipnot: true, gv, emy });
    if (gv === null || emy === null && 'emy' in ozel || ozel.tam || say(gv) + say(emy) < say(g.oran) + say(e.oran)) {
      if ('gv' in ozel || ozel.emy !== null) Object.assign(g, { oran: gv, gruplar: [], dipnot: true, tercihli: dusuk(gv, duGv) });
      if ('emy' in ozel || sonuc.EMY) sonuc.EMY = { ...e, oran: emy, tercihli: dusuk(emy, e.digerUlkeler), elle: 'emy' in ozel && emy === null, dipnot: true };
    }
  }
  if (dto?.oran && sonuc.GV && !sonuc.GV.tercihli) sonuc.GV.oran = null;
  const gts = ['EAGÜ', 'ÖTDÜ', 'GYÜ'], ayni = p => p.gv === (sonuc.GV?.oran ?? null) && Number(p.emy ?? 0) === Number(sonuc.EMY?.oran ?? 0);
  return { ...sonuc, dto, tercihli: Boolean(sonuc.GV?.tercihli || sonuc.EMY?.tercihli),
    // Seçilenden başka, Diğer Ülkeler’den düşük rejimler: hangisinin uygulanacağı eldeki menşe belgesine bağlıdır.
    secenekler: sonuc.GV?.oran == null ? [] : paketler.filter(p => !ayni(p) && (duGv === null || toplam(p) < toplam({ gv: duGv, emy: sonuc.EMY?.digerUlkeler }))), ozelNotlar: [...sd.notlar, ...(ozel?.notlar ?? [])], liste: c.sayfa.liste, sayfa: c.sayfa.sayfa, ...c.yerBul(sonuc.GV?.gruplar), karar: veri.meta.karar,
    // Sektör listesi yoksa (eski veri) eski davranış: uyarı ver, GV'yi otomatik doldurma
    gtsHaric: haric === null && ulke.haric && sonuc.GV?.gruplar.some(g => gts.includes(g)) ? ulke.haric : null,
    gtsDisi: haric?.length ? haric : null,
    tarimdaSutunYok: c.sayfa.liste !== 'II sayılı Liste' || !c.sayfa.sutunlar.some(s => s.gruplar.includes('S1')) ?
      ulkeGruplari(veri, ulke).length > 1 && !c.sutunlar.some(s => s.gruplar.some(g => g !== 'DÜ' && gruplar.includes(g))) : false };
}

// 12203 ve 12204, geçici m.1. 31 Ocak dahil eski ve yeni sütunlar aynı ülke ve
// aynı belgeyle ayrı ayrı okunur. Sütun sırası ve GTS üyeliği yılla değişebilir.
const ocak = v => v?.oncekiYil && v.tarih >= '2027-01-01' && v.tarih <= '2027-01-31';
const artis = (yeni, eski) => yeni != null && eski != null && Number(yeni) > Number(eski);
const duseniAl = (yeni, eski) => artis(yeni, eski) ? eski : yeni;
const gecisNotu = (karar, tur) => ({ no: karar + ' geçici m.1', metin: tur + ' için 31 Ocak 2027 dahil tescillerde 1 Ocak öncesi tutar veya oran uygulanır.' });

export function menseOrani(veri, gtip, ulke) {
  const yeni = yillikMenseOrani(veri, gtip, ulke);
  if (!yeni?.GV || !ocak(veri)) return yeni;
  const eski = yillikMenseOrani(veri.oncekiYil, gtip, ulke);
  if (!eski?.GV) {
    // Ayrılan ve birleştirilen GTİP'lerde eski kodu tahmin etmiyoruz.
    return { ...yeni, GV: { ...yeni.GV, oran: null, ifade: null }, EMY: undefined, secenekler: [],
      ozelNotlar: [{ no: '12203 geçici m.1', metin: '2026 karşılığı doğrulanamadı. GV ve varsa EMY tutarını elle doğrula.' }] };
  }
  const gv = artis(yeni.GV.oran, eski.GV.oran);
  const emy = !eski.EMY?.elle && artis(yeni.EMY?.oran, eski.EMY?.oran ?? '0');
  const sonuc = { ...yeni };
  for (const [tur, artan] of [['GV', gv], ['EMY', emy]]) {
    if (!yeni[tur]) continue;
    const du = duseniAl(yeni[tur].digerUlkeler, eski[tur]?.digerUlkeler ?? (tur === 'EMY' ? '0' : null));
    const secim = artan ? eski[tur] ?? { oran: '0', gruplar: [] } : yeni[tur];
    sonuc[tur] = { ...secim, digerUlkeler: du, tercihli: dusuk(secim.oran, du) || Boolean(secim.ifade && secim.tercihli) };
  }
  if (!gv && !emy) return sonuc;
  const tur = [gv && 'GV', emy && 'EMY'].filter(Boolean).join(' ve ');
  const not = gecisNotu(12203, tur);
  return { ...sonuc, tercihli: Boolean(sonuc.GV.tercihli || sonuc.EMY?.tercihli),
    ...(gv ? { yer: eski.yer + ' · ' + not.no, kaynak: eski.kaynak, gtsDisi: eski.gtsDisi } : {}),
    ...(yeni.tarimPayi ? { tarimPayi: { ...yeni.tarimPayi, gv: sonuc.GV.oran } } : {}),
    ozelNotlar: [...yeni.ozelNotlar, not] };
}

// Ülke tabloları tek dönemliktir: vergiye esas tarih tablonun doğrulama aralığı dışındaysa oran gösterilmez, başka yıla taşınmaz.
export const tablodaGecerli = (veri, tarih) => Boolean(veri?.meta && tarih >= veri.meta.baslangic && tarih <= veri.meta.bitis);
export const aralikDisiMetni = veri => 'Ülke tablosu ' + [veri.meta.baslangic, veri.meta.bitis].map(t => t.split('-').reverse().join('.')).join(' – ') +
  ' için doğrulandı; vergiye esas tarih bu aralığın dışında olduğundan oran gösterilmez. Oranı o tarihte yürürlükteki karardan kontrol et.';

// V (askıya alınan), VI ve VII (nihai kullanım) sayılı listeler: eşya tanımına veya kullanıma bağlı uyarılar.
// İGV (3351 Ek-1/2/3): seçilen ülke için uyan sütunlardan en düşük oran; GTS hariç sektörü GV'deki gibi dışlanır.
// Satırdaki dipnot (Pakistan, Azerbaycan, DTÖ üyesi olmayanlar gibi ülkeye özgü oranlar) otomatik uygulanmaz, metniyle döner.
function yillikMenseIgv(igvVeri, gvVeri, gtip, ulke) {
  const d = String(gtip).replace(/\D/g, ''), s = igvVeri?.satirlar?.[d];
  if (!s || !ulke) return null;
  // Oranın otomatik verilmediği gün (geçiş maddesinin yoruma açık günü ya da eski kodu tek olmayan yeni kod)
  if (s === 'elle') return { oran: null, elle: true, gruplar: [], digerUlkeler: null, dipnotlar: [], tercihli: false };
  const [sayfa, satir, degerler, dipnot, karar] = s.split('|'), sema = igvVeri.sayfalar[+sayfa], v = degerler.split(',');
  const sutun = sema.sutunlar.map((c, i) => ({ ...c, oran: v[i] || null }));
  const disla = new Set((gtsHaricGruplar(gvVeri, gtip, ulke, 'İGV') ?? []).map(h => h.grup));
  const gruplar = ulkeGruplari(igvVeri, ulke).filter(g => !disla.has(g));
  const du = sutun.find(c => c.gruplar.length === 1 && c.gruplar[0] === 'DÜ') ?? null;
  let en = sutun.filter(c => c.oran !== null && c.gruplar.some(g => gruplar.includes(g))).reduce((a, c) => kucuk(a, c), null);
  const dipnotlar = (dipnot || '').split(/[,;.]/).map(x => x.replace(/[()]/g, '').trim()).filter(Boolean)
    .map(n => ({ no: n, metin: igvVeri.gunDipnot?.[d]?.[n] ?? igvVeri.dipnotlar?.[sayfa]?.[n] ?? null }));
  // Oranın yanında duran not bütün satıra değil yalnız o sütuna aittir.
  const hucre = igvVeri.oranDipnotlari?.[d];
  let emyElle = '', asgari = '';
  for (const grup of en?.gruplar ?? []) for (const no of hucre?.[grup] ?? []) {
    const metin = igvVeri.dipnotlar[sayfa][no];
    if (/Venezuela Cumhuriyeti için Diğer Ülkeler/.test(metin)) {
      if (ulke.ad !== 'Venezuela') continue;
      en = du;
    }
    if (/DTÖ üyesi olmayan/.test(metin) && !DTO_BELIRSIZ.has(ulke.ad)) continue;
    if (/^A[.]TR/.test(metin) && gruplar.includes('AB')) continue;
    if (/veya minimum/.test(metin)) {
      // Bu asgari yükümlülük 2027'de ihdas edildi (12204 geçici m.1).
      if (ocak(igvVeri) && igvVeri.oncekiYil.satirlar[d]) {
        dipnotlar.push(gecisNotu(12204, 'Asgari EMY'));
        continue;
      }
      asgari = metin;
    }
    if (/^[0-9].+ek mali yükümlülük/.test(metin)) emyElle = metin;
    dipnotlar.push({ no, metin });
  }
  // Dipnot ülkeyi adıyla anıyorsa (“Pakistan İslam Cumhuriyeti menşeli olanlar için %19,09 uygulanır”) o oran uygulanır.
  const ozel = ulkeDipnotu(dipnotlar.filter(x => x.metin), ulke, gruplar)?.gv ?? null;
  if (ozel !== null) return { oran: ozel, gruplar: [], dipnotUygulandi: true, digerUlkeler: du?.oran ?? null, ek: sema.liste, ...satirYeri(igvVeri, satir, karar), dipnotlar,
    tercihli: Boolean(du && Number(ozel) < Number(du.oran)) };
  const tercihli = Boolean(en && du && en !== du && Number(en.oran) < Number(du.oran)), dto = DTO_BELIRSIZ.has(ulke.ad) ? igvVeri.dto?.[d] ?? null : null;
  return { ...(emyElle && { emyElle }), ...(asgari && { asgari }), oran: dto?.oran && !tercihli ? null : en?.oran ?? null, gruplar: en?.gruplar ?? [], digerUlkeler: du?.oran ?? null, ek: sema.liste, ...satirYeri(igvVeri, satir, karar, d, en?.gruplar), dipnotlar, dto, tercihli };
}

export function menseIgv(igvVeri, gvVeri, gtip, ulke) {
  const yeni = yillikMenseIgv(igvVeri, gvVeri, gtip, ulke);
  if (!yeni || yeni.oran == null || !ocak(igvVeri)) return yeni;
  const d = String(gtip).replace(/\D/g, '');
  const eski = yillikMenseIgv(igvVeri.oncekiYil, gvVeri?.oncekiYil, d, ulke);
  const bilinen = gvVeri?.oncekiYil?.satirlar[d] || tarimPayi(d, '2026-12-31');
  if (eski ? eski.oran == null : !bilinen) return { ...yeni, oran: null, elle: true, tercihli: false };
  const oran = eski?.oran ?? '0', du = duseniAl(yeni.digerUlkeler, eski?.digerUlkeler ?? '0');
  if (!artis(yeni.oran, oran)) return { ...yeni, digerUlkeler: du, tercihli: dusuk(yeni.oran, du) };
  const not = gecisNotu(12204, 'İGV');
  return { ...(eski ?? yeni), oran, digerUlkeler: du, tercihli: dusuk(oran, du),
    yer: (eski?.yer ?? '2026 eklerinde yer almıyor') + ' · ' + not.no,
    kaynak: igvVeri.oncekiYil.meta.url, dipnotlar: [...(eski?.dipnotlar ?? []), not] };
}

// Bütün ülkeler için GV, İGV ve EMY; aynı oranları alan ülkeler bir satırda toplanır (en düşük toplam önce).
/** ek(ulke): oranı aynı olsa da ayrı satırda durması gereken ülkeler için ayırıcı metin (modules/ulke-tutar.js). */
export function menseTablosu(gvVeri, igvVeri, gtip, ek = () => '') {
  const satirlar = new Map();
  for (const u of ULKELER) {
    const m = menseOrani(gvVeri, gtip, u), i = menseIgv(igvVeri, gvVeri, gtip, u);
    const gv = m?.GV?.oran ?? null, gvIfade = m?.GV?.ifade ? ozgulMetni(m.GV.ifade) : null, emy = m?.EMY?.oran ?? null, igv = i ? i.oran : (igvVeri ? '0' : null), pay = m?.tarimPayi ? payMetni(m.tarimPayi.pay) : null;
    const anahtar = [gv, igv, emy, pay, gvIfade, ek(u)].join('|');
    if (!satirlar.has(anahtar)) satirlar.set(anahtar, { gv, igv, emy, ...(pay === null ? {} : { pay }), ...(gvIfade ? { gvIfade } : {}), ulkeler: [], tercihli: false, gtsDisi: [], dto: false });
    const s = satirlar.get(anahtar);
    s.ulkeler.push(u.ad);
    s.tercihli ||= Boolean(m?.tercihli || i?.tercihli);
    s.dto ||= Boolean(m?.dto || i?.dto);
    if (m?.gtsDisi?.length) s.gtsDisi.push(u.ad);
  }
  const top = s => (s.gv === null ? 999 : Number(s.gv)) + Number(s.igv ?? 0) + Number(s.emy ?? 0) + (s.pay && s.pay !== 'yok' ? 0.001 : 0);
  return [...satirlar.values()].sort((a, b) => top(a) - top(b));
}

export function kosulluUyarilar(kosullu, gtip) {
  const d = String(gtip).replace(/\D/g, '');
  if (!kosullu?.onekler || d.length !== 12) return [];
  const out = [];
  for (const [onek, kayitlar] of Object.entries(kosullu.onekler)) if (d.startsWith(onek)) out.push(...kayitlar.map(k => ({ ...k, onek })));
  return out.sort((a, b) => b.onek.length - a.onek.length);
}
