import { vergiHaddi } from './vergi-haddi.js';
// GTİP Sörfü: tarife cetvelini satır satır gezmek için her 12 haneli GTİP'in tek satırlık özeti.
// Veriler sitenin resmî kaynaklı modüllerinden gelir (Araştırma ile aynı hesap); burada yalnız kısaltılır.
// Bilinmeyen oran sıfır sayılmaz: kayıt yoksa “kayıt yok” yazılır.
import { vergiOzeti, agacYolu } from './gtip-karti.js';
import { digerSatirlar, kosulluYukle, KKDF } from './vergi-onlem.js?v=sorf-emy';
import { kulturKesintisi } from './kultur-kesintisi.js';
import { kkdfRozeti } from './kkdf.js';
import { tpsaYukle } from './tpsa.js';
import { ihtisasYukle } from './ihtisas.js';
import { kontenjanYukle } from './kontenjan.js';
import { ugdYukle, ugdBul } from './urun-guvenligi.js';
import { kullanilmisYukle } from './kullanilmis.js';
import { listeOzeti } from './kullanilmis-rehber.js';
import { izinYukle } from './ithalat-izin.js';
import { ebtiEsle, ebtiYukle } from './ebti.js';
import { crossEsle, crossYukle } from './cross.js';
import { btbIndexYukle } from './btb.js';
import { donemDisi } from './liste-donemi.js';
import { gozetimYukle, gozetimBul, gozetimBelirsiz, esikMetni, yururlukDurumu } from './gozetim.js';

export const VERGILER = ['GV', 'İGV', 'ÖTV', 'KDV'];

// Önlem sütunları: kısa ad (rozet), uzun ad (süzgeç ve Excel başlığı).
export const ONLEMLER = Object.freeze([
  { id: 'emy', kisa: 'EMY', ad: 'Ek mali yükümlülük' },
  { id: 'trt', kisa: 'TRT', ad: 'TRT bandrol ücreti' },
  { id: 'kultur', kisa: 'Kültür kesintisi', ad: 'Kültür ve Turizm Bakanlığı kesintisi' },
  { id: 'gozetim', kisa: 'Gözetim', ad: 'Gözetim' },
  { id: 'damping', kisa: 'Damping', ad: 'Damping ve telafi edici vergi' },
  { id: 'korunma', kisa: 'Korunma', ad: 'Korunma önlemi' },
  { id: 'denetim', kisa: 'Ürün güv.', ad: 'Ürün güvenliği ve denetimi' },
  { id: 'ihtisas', kisa: 'İhtisas', ad: 'İhtisas gümrüğü' },
  { id: 'kota', kisa: 'Kontenjan', ad: 'Tarife kontenjanı' },
  { id: 'izin', kisa: 'İzin', ad: 'İthalatı izne tabi eşya' },
  { id: 'btb', kisa: 'BTB', ad: 'Bağlayıcı Tarife Bilgisi var' },
  { id: 'kullanilmis', kisa: 'Kullanılmış', ad: 'Kullanılmış eşya' },
  { id: 'askiya', kisa: 'V liste', ad: 'Askıya alma (V sayılı liste)' },
  { id: 'nihai', kisa: 'Nihai kul.', ad: 'Nihai kullanım (VI, VII)' },
]);

// KKDF filtre olarak var; işlem rozeti ve Excel sütunları kendi kapsamını korur.
export const SUZGEC_ONLEMLERI = Object.freeze([
  ...ONLEMLER.slice(0, 2),
  { id: 'kkdf', kisa: 'KKDF', ad: 'Genel vadeli ithalatta KKDF rozeti olanlar' },
  ...ONLEMLER.slice(2),
]);

/** Sörf için gereken bütün listeler; biri yüklenemezse o sütun “yüklenemedi” der (null). */
export async function veriYukle(tarih) {
  const al = p => p.catch(() => null);
  const [kosullu, tpsa, ihtisas, kontenjan, ugd, kullanilmis, gozetim, izin, btb, ebti, cross] = await Promise.all(
    [kosulluYukle(tarih), tpsaYukle(), ihtisasYukle(), kontenjanYukle(), ugdYukle(), kullanilmisYukle(tarih), gozetimYukle(), izinYukle(tarih), btbIndexYukle(), ebtiYukle(), crossYukle()].map(al));
  return { kosullu, tpsa, ihtisas, kontenjan, ugd, kullanilmis, gozetim, izin, btb, ebti, cross };
}

// Yalnız Excel sütun düzeni; ekrandaki önlem kartlarının ve filtrelerin sırası değişmez.
const EXCEL_ONLEMLERI = ONLEMLER.filter(o => o.id !== 'denetim' && o.id !== 'gozetim');
const EXCEL_ILK_ONLEMLER = ['denetim', 'gozetim'].map(id => ONLEMLER.find(o => o.id === id));

function gozetimExcel(k, tarih) {
  const esik = esikMetni(k);
  return [k.teblig, esik ? (k.kiymet === 'CIF' ? 'Birim CIF eşiği: ' : 'Birim kıymet eşiği: ') + esik
    : k.tur === 'kayit' ? 'Kayda alma' : k.tur === 'belge' ? 'Gözetim belgesi (kıymet eşiği yok)' : 'Kıymet eşiği doğrulanmadı',
  k.kosul, k.merkez, yururlukDurumu(k, tarih)].filter(Boolean).join(' · ');
}

const OLASI_BILGI = new Set(['damping', 'korunma', 'trt', 'denetim']);
const VERI_ALANI = { damping: 'tpsa', korunma: 'tpsa', ihtisas: 'ihtisas', denetim: 'ugd', kota: 'kontenjan', kullanilmis: 'kullanilmis', izin: 'izin', btb: 'btb', askiya: 'kosullu', nihai: 'kosullu' };

/** Bir vergi özetinin kısa yazımı: “%6,5”, “seçimli”, “özel”, “kayıt yok”. */
export function vergiKisa(o) {
  if (!o) return { metin: 'kayıt yok', durum: 'yok' };
  if (o.durum === 'oran') return { metin: '%' + String(o.oran).replace('.', ','), durum: 'oran' };
  if (o.durum === 'uygulanmaz') return { metin: '–', durum: 'uygulanmaz' };
  if (o.durum === 'secim') return { metin: 'seçimli', durum: 'secim' };
  if (o.durum === 'ozel') return { metin: 'özel', durum: 'ozel', ...(o.neden ? { neden: o.neden } : {}), ...(o.ozelListe ? { ozelListe: o.ozelListe } : {}), ...(o.iii ? { detay: o.metin, ozelSatirlar: o.ozelSatirlar } : {}), ...(o.ithalNotu ? { ithalNotu: o.ithalNotu } : {}) };
  return { metin: 'kayıt yok', durum: 'yok' };
}

// Sörf menşe seçmez. DÜ dışındaki pozitif dipnotlar olası eşleşmedir; sıfır dipnotu asla yükümlülük değildir.
const DOLAR_BIRIM = /([1-9]\d*(?:\.\d{3})*(?:,\d+)?)\s*(?:\$|ABD Doları)\s*\/\s*(ton|adet)(?=\b|in\b)/giu;
function emyOzeti(s, durum) {
  const { oran, pay, dip, kaynaklar } = s.emyBilgisi;
  if (pay) return { durum, etiket: 'tarım payı ' + pay, metin: s.metin, kaynaklar, liste: s.liste ?? [] };
  const tutar = ({ metin }) => [...metin.matchAll(DOLAR_BIRIM)].map(m => m[1] + ' USD/' + m[2].toLowerCase());
  const ulkePozitif = dip.ulkeye.filter(n => tutar(n).length || /%\s*[1-9]\d*(?:[,.]\d+)?(?![\d.,])/u.test(n.metin));
  const olasi = durum === 'yok' && ulkePozitif.length > 0;
  const genelTutar = dip.diger.flatMap(tutar);
  const tekUlkeTutar = olasi ? ulkePozitif.flatMap(tutar) : [];
  const birlesik = dip.diger.some(n => /veya minimum/i.test(n.metin));
  const etiket = oran ? '%' + oran.replace('.', ',') + ' · Diğer Ülkeler'
    : birlesik ? 'bileşik · dipnot'
      : genelTutar[0] ? genelTutar[0] + ' · dipnot'
        : olasi ? (tekUlkeTutar.length === 1 ? tekUlkeTutar[0] + ' · menşeye bağlı' : 'menşeye bağlı') : undefined;
  const metin = olasi ? 'Yalnız dipnottaki menşe koşuluyla uygulanır; bu kartta menşe seçilmez.'
    : birlesik ? 'Gümrük vergisinden ayrı bileşik yükümlülük; oran, asgari tutar ve istisna dipnotta.'
      : s.metin;
  return { durum: olasi ? 'olasi' : durum, ...(etiket ? { etiket } : {}), metin, kaynaklar, liste: s.liste ?? [] };
}

/**
 * Bir GTİP'in sörf satırı. v: veriYukle() sonucu.
 * Dönüş: { gtip, vergi: {GV: {metin,durum}, …}, onlem: {id: {durum: 'var'|'olasi'|'yok'|'bilgi'|'yuklenemedi', etiket?}}, ayrinti: digerSatirlar }
 */
export function satirOzeti(gtip, tarih, v) {
  const vo = vergiOzeti(gtip, tarih);
  const vergi = Object.fromEntries(VERGILER.map(t => [t, vergiKisa(vo?.[t])]));
  const dig = digerSatirlar(gtip, tarih, { kosullu: v.kosullu, tpsa: v.tpsa, ihtisas: v.ihtisas, kontenjan: v.kontenjan ?? undefined, ugd: v.ugd ?? undefined, kullanilmis: v.kullanilmis ?? undefined, izin: v.izin ?? undefined, btb: v.btb ?? undefined });
  const onlem = {};
  const kkdfRozet = kkdfRozeti(gtip, tarih, KKDF.oran);
  for (const s of dig) {
    if (s.id === 'kkdf') continue;
    const kaynakYok = !s.yil2027 && VERI_ALANI[s.id] && !v[VERI_ALANI[s.id]];
    // “bilgi”: damping, korunma, TRT ve ürün güvenliğinde olası eşleşme (cetvelde olmayan eski kod); ihtisas ve kullanılmışta “listede yok”;
    // EMY'de GV kaydı olmadığı için bakılamadı (sıfır sayılmaz).
    const bilgi = OLASI_BILGI.has(s.id) ? 'olasi' : (s.id === 'emy' || s.id === 'btb') ? 'kontrol' : 'yok';
    const durum = kaynakYok ? 'yuklenemedi' : s.donemDisi ? s.donemDisi : s.durum === 'bilgi' ? bilgi : s.durum;
    onlem[s.id] = s.id === 'emy' ? emyOzeti(s, durum) : { durum, ...(s.etiket ? { etiket: s.etiket } : {}), ...(durum === 'yok' && s.durumYazi ? { durumYazi: s.durumYazi } : {}) };
  }
  if (v.ugd && onlem.denetim && !donemDisi(v.ugd, tarih)) {
    const { kesin } = ugdBul(v.ugd, gtip, tarih);
    if (kesin.length) onlem.denetim.etiket = [...new Set(kesin.map(x => x.teblig.no))].join(', ');
  }
  if (v.kullanilmis && onlem.kullanilmis?.durum === 'var') {
    const sart = listeOzeti(v.kullanilmis, gtip, true); if (sart) onlem.kullanilmis.etiket = sart;
  }
  if (v.gozetim) {
    const g = gozetimBul(v.gozetim, gtip, tarih);
    onlem.gozetim = g.kesin.length ? { durum: 'var', etiket: [...new Set(g.kesin.map(k => k.teblig).filter(Boolean))].join(', '), excel: [...new Set(g.kesin.map(k => gozetimExcel(k, tarih)))].join(' | ') } : g.olasi.length || gozetimBelirsiz(g) ? { durum: 'olasi' } : { durum: 'yok' };
  } else onlem.gozetim = { durum: 'yuklenemedi' };
  const kultur = kulturKesintisi(gtip, tarih);
  onlem.kultur = kultur ?? { durum: 'yok' };
  for (const o of ONLEMLER) if (!onlem[o.id]) onlem[o.id] = { durum: 'yuklenemedi' };
  return { gtip, vergi, onlem, vergiHaddi: vergiHaddi(gtip, tarih), kkdfRozet, ebti: ebtiEsle(v.ebti, gtip), cross: crossEsle(v.cross, gtip).length, ayrinti: dig.filter(s => s.id !== 'kkdf').map(s => s.id === 'emy' ? { ...s, ...onlem.emy } : s) };
}

/** Fasıl ağacından 12 haneli satırlar: { gtip, tire, tanim, yol: [üst tanımlar] }. agac: data/tarife/agac/NN.json */
export function fasilSatirlari(agac) {
  const s = agac.satirlar, out = [], basliklar = new Map();
  s.forEach((r, i) => {
    if (r[0].length !== 12) return;
    const atalar = [...agacYolu(s, i)].filter(j => j !== i).sort((a, b) => a - b);
    const yol = atalar.map(j => s[j][2]);
    const araBasliklar = atalar.filter(j => s[j][0] === '' && s[j][2]?.trim()).map(j => {
      if (!basliklar.has(j)) basliklar.set(j, { tanim: s[j][2] });
      return basliklar.get(j);
    });
    out.push({ gtip: r[0], tire: Number.isInteger(r[1]) && r[1] >= 0 ? r[1] : null, tanim: r[2], yol, araBasliklar });
  });
  return out;
}

// Başlıklar yalnız görünür GTİP'lerden türetilir. Yeni sayfa üst yolu tekrar gösterir.
export function* sayfaGruplari(satirlar) {
  let onceki = [];
  for (const satir of satirlar) {
    const yol = satir.araBasliklar ?? [];
    let ortak = 0;
    while (ortak < yol.length && yol[ortak] === onceki[ortak]) ortak++;
    const basliklar = yol.slice(ortak).map((x, i) => ({ ...x, derinlik: ortak + i }));
    yield { satir, basliklar };
    onceki = yol;
  }
}

export const katla = s => String(s ?? '').normalize('NFC').toLocaleLowerCase('tr-TR').replaceAll('ı', 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * Süzme. secili: önlem kimlikleri (hepsi “var” ya da “olası” olmalı); metin: kod öneki ya da tanım sözcükleri;
 * vergi: { tur, durum } (ör. { tur: 'ÖTV', durum: 'ozel' }).
 */
export function suz(satirlar, { secili = [], metin = '', olasiDahil = true, vergi = null } = {}) {
  const q = String(metin).trim(), rakam = q.replace(/[\s.]/g, '');
  const kodMu = /^\d+$/.test(rakam) && rakam.length > 0;
  const sozler = kodMu ? [] : katla(q).split(/\s+/).filter(Boolean);
  return satirlar.filter(r => {
    if (kodMu && !r.gtip.startsWith(rakam)) return false;
    if (sozler.length) { const t = katla(r.tanim + ' ' + r.yol.join(' ')); if (!sozler.every(w => t.includes(w))) return false; }
    if (vergi && r.ozet.vergi[vergi.tur].durum !== vergi.durum) return false;
    return secili.every(id => {
      if (id === 'cross') return (r.ozet?.cross ?? 0) > 0;
      if (id === 'ebti') return (r.ozet?.ebti?.adet ?? 0) > 0;
      if (id === 'kkdf') return Boolean(r.ozet.kkdfRozet);
      const d = r.ozet.onlem[id]?.durum;
      return d === 'var' || (olasiDahil && d === 'olasi');
    });
  });
}

export const noktali = d => d.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1.$2.$3.$4.$5');
export const DURUM_YAZI = { var: 'var', olasi: 'olası', yok: '', kontrol: 'kontrol et', islenmedi: 'işlenmedi', yuklenemedi: 'yüklenemedi' };

function excelOnlem(o, x) {
  if (o.id === 'gozetim' && x.excel) return x.excel;
  if (o.id === 'emy') {
    if (x.durum === 'kontrol') return 'Doğrulanmadı; ' + x.metin;
    if (x.durum === 'yok') return '';
    return [x.etiket, x.metin, ...x.liste, ...x.kaynaklar.map(k => k.authority + ' (' + k.source + '); doğrulama: ' + k.start + ' – ' + k.checkedThrough)].filter(Boolean).join(' | ');
  }
  // Listede olmamak izin aranmadığı anlamına gelmez; boş hücre yerine açıkça yazılır.
  if (x.durumYazi) return x.durumYazi.toLocaleLowerCase('tr-TR') + '; genel hükümleri kontrol et';
  return DURUM_YAZI[x.durum] + (x.etiket ? ' (' + x.etiket + ')' : '');
}

/** Excel tablosu: başlık + satırlar (dizi dizisi). */
export function tablo(satirlar) {
  const bas = ['GTİP', 'Üst tanımlar', 'Eşyanın tanımı', ...EXCEL_ILK_ONLEMLER.map(o => o.ad),
    ...VERGILER, ...EXCEL_ONLEMLERI.map(o => o.ad), '474 vergi haddi', '474 vergi haddi kaynağı'];
  return [bas, ...satirlar.map(r => [
    noktali(r.gtip), r.yol.join(' › '), r.tanim, ...EXCEL_ILK_ONLEMLER.map(o => excelOnlem(o, r.ozet.onlem[o.id])),
    ...VERGILER.map(t => r.ozet.vergi[t].durum === 'uygulanmaz' ? 'uygulanmaz' : (r.ozet.vergi[t].detay ?? r.ozet.vergi[t].metin)),
    ...EXCEL_ONLEMLERI.map(o => excelOnlem(o, r.ozet.onlem[o.id])),
    r.ozet.vergiHaddi?.metin ?? 'Doğrulanmadı',
    r.ozet.vergiHaddi?.kaynak ?? '',
  ])];
}
