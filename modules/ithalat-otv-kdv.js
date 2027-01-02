import { gidaKdv2027 } from '../data/kdv-gida-2027.js';
import { tekstilKdv2027 } from '../data/kdv-tekstil-2027.js';
import { deriKdv2027 } from '../data/kdv-deri-2027.js';
import { sanayiKdv2027 } from '../data/kdv-sanayi-2027.js';
import { malzemeKdv2027 } from '../data/kdv-malzeme-2027.js';
import { tasitKdv2027 } from '../data/kdv-tasit-2027.js';
import { kimyaKdv2027 } from '../data/kdv-kimya-2027.js';
import { tarimKdv2027 } from '../data/kdv-tarim-2027.js';
import { KDV_2027_YENI_KOD } from '../data/kdv-yeni-kod-2027.js';
import { donemBul, donemKodlari } from './donem.js';
import { DONEMLER } from '../data/donemler.js';
import { KISMI_2027, KDV_2027_SATIR, OTV3_2027_DUZELTME, OTV4_2027_DUZELTME, TANIM_DEGISEN_2027 } from '../data/2027-kdv-otv-kismi.js';

// Tarih verilmezse bu iki verginin kendi son doğrulanmış dönemi kullanılır.
const sonKayit = DONEMLER.findLast(d => d.otvKdv.KONTROL.checkedThrough >= d.baslangic);
const listeDonemi = tarih => tarih ? donemBul(tarih) : sonKayit;

// Bütün 12 haneli GTİP'ler için ithalatta ÖTV ve KDV kararı.
// Durumlar: 'oran' (kesin, otomatik) · 'yok' (ÖTV listelerde yok → uygulanmaz) · 'secim' (GTİP tek başına yetmez;
// kullanıcı eşyanın niteliğine göre seçer) · 'ozel' (maktu, dilimli veya istisnalı; özel hesap ya da elle tutar).
// Her işlev isteğe bağlı tarih alır: o tarihin dönemindeki cetvel ve listeler kullanılır (tarih yoksa en yeni dönem).
// Kod o dönemin cetvelinde yoksa null döner; bilinmeyen oran asla 0 sayılmaz.

// Dört listenin güncel hâllerinin yayımlandığı GİB sayfası (“hiçbir listede yok” kararının kaynağı).
const OTV_LISTELERI = 'https://www.gib.gov.tr/yardim-ve-kaynaklar/yararli-bilgiler/ozel-tuketim-vergisi-oran-ve-tutarlari';
const digitsOf = code => String(code ?? '').replace(/\D/g, '');
// Ayrı kısmi 2027 doğrulaması; önceki yılın tüm satırlarını ve bütün (I)–(IV) listeleri açmaz.
const degisen2027 = new Set(TANIM_DEGISEN_2027);
const tarihGecerli = tarih => {
  if (typeof tarih !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(tarih)) return false;
  const gun = new Date(tarih + 'T00:00:00Z');
  return Number.isFinite(gun.valueOf()) && gun.toISOString().slice(0,10) === tarih;
};
// 2027 ÖTV kararı. null: doğrulanmadı (tek tek kapatılan kodlar). 'ozel' yalnız verginin türünü söyler; tutarın süresi kendi dosyasındadır.
function otv2027(d, tarih) {
  if (!donemKodlari(donemBul(tarih)).has(d)) return null;
  const s = duzeltme2027(d) ?? bul(liste(tarih).OTV, d);
  if (!s) return { durum:'yok', dayanak:'(I)–(IV) sayılı listelerin hiçbirinde yer almıyor', liste:null };
  const ad = s.liste ?? 'otv4';
  if (s.sonuc === null) return null;
  return { ...durum(s.sonuc), dayanak:s.dayanak, liste:ad };
}
let otvDuzeltme;
const duzeltme2027 = d => bul(otvDuzeltme ??= tablo([...OTV3_2027_DUZELTME, ...OTV4_2027_DUZELTME]), d);
const satirKdv2027 = d => tekstilKdv2027(d) ?? deriKdv2027(d) ?? sanayiKdv2027(d) ?? malzemeKdv2027(d) ?? tasitKdv2027(d) ?? kimyaKdv2027(d) ?? tarimKdv2027(d);
function kismi2027(kind, d, tarih) {
  if (!/^\d{12}$/.test(d) || !tarihGecerli(tarih) || tarih < KISMI_2027.start || tarih > KISMI_2027.checkedThrough) return null;
  if (kind === 'ÖTV') return otv2027(d, tarih);
  if (!donemKodlari(donemBul(tarih)).has(d)) return null;
  // Yeni ya da tanımı değişen kod, yalnız tek tek karşılaştırılmışsa açılır.
  if (!KDV_2027_YENI_KOD.has(d) && (!donemKodlari(donemBul('2026-12-31')).has(d) || degisen2027.has(d))) return null;
  if (kind === 'KDV') {
    const gida = gidaKdv2027(d);
    if (gida) return gida.oran ? { durum:'oran', ...gida } : null;
    const satir = satirKdv2027(d);
    if (satir) return satir.oran ? { durum:'oran', ...satir } : null;
  }
  if (kind === 'KDV') for (const [onekler,oran,dayanak,haric = []] of KDV_2027_SATIR) {
    if (onekler.split(' ').some(p => d.startsWith(p)) && !haric.some(p => d.startsWith(p))) return { durum:'oran', oran, dayanak };
  }
  return null;
}

const kodVar = (d, tarih) => {
  const donem = listeDonemi(tarih);
  if (tarih && (tarih < donem.baslangic || tarih > donem.bitis || tarih > donem.otvKdv.KONTROL.checkedThrough)) return false;
  return donemKodlari(donem).has(d);
};

function tablo(rows) {
  const t = [];
  for (const [onekler, sonuc, dayanak, liste] of rows) for (const p of onekler.split(/\s+/).filter(Boolean)) t.push([p, { sonuc, dayanak, liste }]);
  return t.sort((a, b) => b[0].length - a[0].length);
}
const listeler = new Map();
function liste(tarih) {
  const { otvKdv: v } = listeDonemi(tarih);
  if (!listeler.has(v)) listeler.set(v, { KDV: tablo(v.KDV_SATIRLARI), OTV: tablo(v.OTV_SATIRLARI), KAYNAKLAR: v.KAYNAKLAR, KONTROL: v.KONTROL, GEC: v.OTV_YOK_GEC_FASILLAR });
  return listeler.get(v);
}
const bul = (t, d) => t.find(([p]) => d.startsWith(p))?.[1] ?? null;

function durum(sonuc) {
  if (typeof sonuc === 'string') return sonuc === 'yok' ? { durum: 'yok' } : { durum: 'oran', oran: sonuc };
  if (sonuc.secim) return { durum: 'secim', secenekler: sonuc.secim, not: sonuc.not, tibbi: Boolean(sonuc.tibbi) };
  return { durum: 'ozel', not: sonuc.ozel };
}

export function otvKarari(code, tarih) {
  const d = digitsOf(code);
  const kismi = kismi2027('ÖTV',d,tarih); if (kismi) return kismi;
  if (!/^\d{12}$/.test(d) || !kodVar(d, tarih)) return null;
  const s = bul(liste(tarih).OTV, d);
  if (!s) return { durum: 'yok', dayanak: '(I)–(IV) sayılı listelerin hiçbirinde yer almıyor', liste: null };
  return { ...durum(s.sonuc), dayanak: s.dayanak, liste: s.liste };
}

export function kdvKarari(code, tarih) {
  const d = digitsOf(code);
  const kismi = kismi2027('KDV',d,tarih); if (kismi) return kismi;
  if (!/^\d{12}$/.test(d) || !kodVar(d, tarih)) return null;
  const s = bul(liste(tarih).KDV, d);
  const k = s ? { ...durum(s.sonuc), dayanak: s.dayanak } : { durum: 'oran', oran: '20', dayanak: 'm.1/1-a: indirimli listelerde yer almayan mallar (genel oran)' };
  const otv = otvKarari(d, tarih);
  const otvVar = otv?.durum === 'oran' && Number(otv.oran) > 0;
  // m.1/3: (I) sayılı listenin A bölümündeki gıdalardan ÖTV'ye tabi olanlarda KDV %10.
  if (k.durum === 'oran' && k.oran === '1' && /^\(I\) A/.test(k.dayanak) && otvVar) return { durum: 'oran', oran: '10', dayanak: k.dayanak + ' · m.1/3: ÖTV’ye tabi gıda' };
  // (II) 22: ÖTV'ye tabi mallar tıbbi cihaz indiriminden yararlanmaz.
  if (k.durum === 'secim' && k.tibbi && otvVar) return { durum: 'oran', oran: '20', dayanak: '(II) 22: ÖTV’ye tabi mallar tıbbi cihaz indirimi dışında' };
  return k;
}

const pencere = (start, { KONTROL }) => ({ start, ...KONTROL, verificationOnly: true });
const ici = (date, start, { KONTROL }) => typeof date === 'string' && date >= start && date <= KONTROL.checkedThrough;
const otvBaslangic = (d, ad, { KAYNAKLAR, GEC }) => ad ? KAYNAKLAR[ad].baslangic
  : GEC.includes(d.slice(0, 2)) ? KAYNAKLAR.otv1.baslangic : KAYNAKLAR.otv4.baslangic;

// Liste yıl içinde yenilendiyse (`sonraki`) o tarihteki belge gösterilir.
const listeKaynagi = (k, date) => k.sonraki && date >= k.sonraki.baslangic ? listeKaynagi(k.sonraki, date) : k;

// Otomatik doldurulabilen kayıt (yalnız 'oran' ve ÖTV 'yok' durumları). Diğer durumlar için null.
export function reviewedImportRate(kind, code, date) {
  const d = digitsOf(code), L = liste(date), { KAYNAKLAR } = L;
  const kismi = kismi2027(kind,d,date);
  if (kismi && !['oran','yok'].includes(kismi.durum)) return null;
  if (kismi) {
    const { kdv, ...pencere2027 } = KISMI_2027;
    return { kind, gtip: code, method:'nispi', percent:kismi.durum === 'yok' ? '0' : kismi.oran, ...(kismi.durum === 'yok' ? {notApplicable:true} : {}), source:kind === 'KDV' ? kdv : kismi.durum === 'yok' && !kismi.liste ? OTV_LISTELERI : KAYNAKLAR[kismi.liste].url,
      authority:(kind === 'KDV' ? '2007/13033 sayılı Karar · ' : '4760 sayılı Kanun · ') + kismi.dayanak, ...pencere2027 };
  }
  if (kind === 'KDV') {
    const k = kdvKarari(d, date), start = KAYNAKLAR.kdv.baslangic;
    if (k?.durum !== 'oran' || !ici(date, start, L)) return null;
    return { kind, gtip: code, method: 'nispi', percent: k.oran, source: KAYNAKLAR.kdv.url,
      authority: '2007/13033 sayılı Karar · ' + k.dayanak, ...pencere(start, L) };
  }
  if (kind !== 'ÖTV') return null;
  const o = otvKarari(d, date);
  if (!o || !['oran', 'yok'].includes(o.durum)) return null;
  const start = otvBaslangic(d, o.durum === 'yok' && !o.liste ? null : o.liste, L);
  if (!ici(date, start, L)) return null;
  const kaynak = listeKaynagi(KAYNAKLAR[o.liste || 'otv4'], date);
  if (o.durum === 'yok') return { kind, gtip: code, method: 'nispi', percent: '0', notApplicable: true, source: o.liste ? kaynak.url : OTV_LISTELERI,
    authority: '4760 sayılı Kanun · ' + o.dayanak, ...pencere(start, L) };
  return { kind, gtip: code, method: 'nispi', percent: o.oran, source: kaynak.url, authority: '4760 sayılı Kanun · ' + o.dayanak, ...pencere(start, L) };
}

// Seçim veya özel durum için kullanıcıya gösterilecek rehber. choices: [{percent,label}]; 'yok' seçeneği 0 olarak yazılır.
export function exciseGuidance(code, date) {
  const d = digitsOf(code), o = otvKarari(d, date), L = liste(date), { KAYNAKLAR } = L;
  if (!o || !['secim', 'ozel'].includes(o.durum)) return null;
  const ilk = KAYNAKLAR[o.liste] ?? KAYNAKLAR.otv4, kaynak = listeKaynagi(ilk, date);
  if (!kismi2027('ÖTV',d,date) && !ici(date, ilk.baslangic, L)) return null;
  const base = { source: kaynak.url, authority: 'GİB · ÖTV ' + o.dayanak };
  if (o.durum === 'ozel') return { ...base, message: o.not, liste: o.liste };
  return { ...base, message: o.not + ' GTİP tek başına yeterli değil; eşyanın niteliğine göre seç.',
    choices: o.secenekler.map(s => ({ percent: s.oran === 'yok' ? '0' : s.oran, label: s.etiket + (s.oran === 'yok' ? ' · ÖTV uygulanmaz' : '') })) };
}

export function vatGuidance(code, date) {
  const d = digitsOf(code), k = kdvKarari(d, date), L = liste(date), { KAYNAKLAR } = L;
  if (tarihGecerli(date) && date >= KISMI_2027.start && date <= KISMI_2027.checkedThrough && donemKodlari(donemBul(date)).has(d)) {
    const gida = gidaKdv2027(d);
    if (gida?.message) return { source:KISMI_2027.kdv, authority:'2007/13033 sayılı Karar · ' + gida.dayanak, message:gida.message, ...(gida.choices ? { choices:gida.choices } : {}) };
    const satir = satirKdv2027(d), authority = '2007/13033 sayılı Karar · ' + satir?.dayanak;
    if (satir?.kaynak) return { source:satir.kaynak, authority:satir.dayanak, message:satir.not };
    if (satir?.not) return { source:KISMI_2027.kdv, authority, message:satir.not + ' GTİP tek başına yeterli değil.', choices:satir.secenekler };
    if (satir && !kismi2027('KDV',d,date)) return { source:KISMI_2027.kdv, authority, message:'Bu kod 2027’de açıldı veya tanımı değişti. Önceki kodla eşleşmesi doğrulanmadı.' };
  }
  if (!k || !['secim', 'ozel'].includes(k.durum) || !ici(date, KAYNAKLAR.kdv.baslangic, L)) return null;
  const base = { source: KAYNAKLAR.kdv.url, authority: 'GİB · 2007/13033 sayılı Karar · ' + k.dayanak };
  if (k.durum === 'ozel') return { ...base, message: k.not };
  return { ...base, message: k.not, choices: k.secenekler.map(s => ({ percent: s.oran, label: s.etiket })) };
}

// Yalnız KEMT: tarife kaydında külçe düşümü işaretli, tek genel oranlı satırlar.
export function kulceDusumluKdv(code,date){
  const L=liste(date), {KAYNAKLAR}=L;
  const gtip=String(code??'').trim(), d=gtip.replaceAll('.',''), start=KAYNAKLAR.kdv.baslangic;
  if(!/^\d{12}$/.test(d)||!kodVar(d,date)||!ici(date,start,L))return null;
  const s=bul(L.KDV,d), choices=s?.sonuc?.secim;
  if(!s?.sonuc?.kulceDusumu||choices?.length!==1)return null;
  return {kind:'KDV',gtip,method:'nispi',percent:choices[0].oran,source:KAYNAKLAR.kdv.url,
    authority:'2007/13033 sayılı Karar · '+s.dayanak,kulceDusumu:true,...pencere(start, L)};
}

// Tek oranlı standart matrah zinciriyle hesaplanmaması gereken ÖTV aileleri (maktu, dilimli, asgari maktu).
// Listede açıkça “özel” işaretli satırlar: alkol, tütün, akaryakıt, taşıtlar, cep telefonu.
export const requiresSpecialExcise = (code, tarih) => {
  const d = digitsOf(code), yeni = tarih >= KISMI_2027.start && tarih <= KISMI_2027.checkedThrough ? duzeltme2027(d) : null;
  return Boolean((yeni?.sonuc ? yeni : bul(liste(tarih).OTV, d))?.sonuc?.ozel);
};

// Kapsam raporu (test ve belgeler için): her durumda kaç GTİP var.
export function kapsam(tarih) {
  const donem = listeDonemi(tarih);
  const known = tarih && (tarih < donem.baslangic || tarih > donem.otvKdv.KONTROL.checkedThrough) ? new Set() : donemKodlari(donem);
  const say = { KDV: {}, ÖTV: {} };
  for (const d of known) {
    const k = kdvKarari(d, tarih).durum, o = otvKarari(d, tarih).durum;
    say.KDV[k] = (say.KDV[k] ?? 0) + 1; say.ÖTV[o] = (say.ÖTV[o] ?? 0) + 1;
  }
  return { toplam: known.size, ...say };
}
