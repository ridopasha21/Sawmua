// İthalatı izne, uygunluk yazısına veya belirli kurumlara bağlı eşya (2026 ve 2027 ithalat tebliğleri).
// Veri: data/gumruk/ithalat-izin.json ve ithalat-izin-2027.json (scripts/import-ithalat-izin.py). Ürün güvenliği tebliğleri ve kullanılmış eşya ayrı satırdadır.
import { TGTC_DEGISIKLIK } from '../data/arsiv/2026/tgtc-degisiklik.js';

const listeler = new Map();
/** Tarihin yılındaki liste; 2027 dışındaki her tarih 2026 listesini alır, dönem denetimini donemeGore ve donemDisi yapar. */
export function izinYukle(tarih = '') {
  const yil = String(tarih).slice(0, 4) === '2027' ? 2027 : 2026;
  const url = yil === 2027 ? new URL('../data/gumruk/ithalat-izin-2027.json', import.meta.url) : new URL('../data/gumruk/ithalat-izin.json', import.meta.url);
  if (!listeler.has(yil)) listeler.set(yil, fetch(url).then(r => { if (!r.ok) throw new Error(); return r.json(); }).catch(e => { listeler.delete(yil); throw e; }));
  return listeler.get(yil);
}

const rakam = g => String(g ?? '').replace(/\D/g, '');
export const KAYNAK = Object.freeze({ ad: 'Ticaret Bakanlığı · 2026 ithalat tebliğleri', url: 'https://ticaret.gov.tr/ithalat/ithalat-mevzuati/ithalat-rejimi-karari-igv-karari-ve-ithalat-tebligleri/4-ithalat-tebligleri-2026-yili' });
const RG_2027 = 'Resmî Gazete 31.12.2026/33477 (3. mükerrer)';
const KAYNAK_2027 = Object.freeze({ ad: 'İthalat tebliğleri 2027/1–19 · ' + RG_2027, url: 'https://www.resmigazete.gov.tr/fihrist?tarih=2026-12-31&mukerrer=3' });
const yili = veri => veri?.meta?.donem?.baslangic?.slice(0, 4) ?? '2026';
/** Listenin yılına ait genel kaynak. */
export const izinKaynagi = veri => yili(veri) === '2027' ? KAYNAK_2027 : KAYNAK;
// İthalat 2027/7 m.4 IMEI niteliğini esas alır; GTİP listesi yoktur. Ayrıntı yalnız 85.17'de, öteki kodlarda tek cümle görünür.
const IMEI_2027 = Object.freeze([
  'IMEI varsa serbest dolaşıma giriş veya geçici ithalat öncesinde beyan sahibi Tek Pencere Sistemi üzerinden BTK’ya başvurur. BTK, GSMA verileriyle marka ve model uyumunu, kayıp, çalıntı ve değiştirilmiş IMEI durumlarını kontrol eder.',
  'Olumlu sonuçta IMEI Numarası Kontrol Yazısı verilir. IMEI gümrük beyan sistemine girilir. Tescilde yazı elektronik olarak kontrol edilir. Uygun işlemden ithalatçı sorumludur. Yazı, ÜGD ve diğer mevzuatın gerektirdiği izin ve belgelerin yerine geçmez.',
  'Muayene görevinin sınırı (m.4/1) · IMEI beyan edilmediğinde gümrük idaresi eşyanın IMEI içerip içermediğini ayrıca araştırmaz. Bu bir beyan muafiyeti değildir. İthalatçının doğru beyan ve mevzuata uygun işlem sorumluluğu sürer.',
]);
const noktali = k => k.length === 12 ? k.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1.$2.$3.$4.$5') : k.length === 4 ? k.slice(0, 2) + '.' + k.slice(2) : k.replace(/^(\d{4})(\d{2})(\d*)$/, (_, a, b, c) => a + '.' + b + (c ? '.' + c.match(/\d{1,2}/g).join('.') : ''));

/** Bu GTİP'i kapsayan tebliğ satırları: [{ teblig, ek, ekAd, kod, tanim, dipnot, cas, eski }] */
export function izinBul(veri, gtip) {
  const d = rakam(gtip);
  if (!veri || d.length !== 12) return [];
  const eskiler = Object.keys(TGTC_DEGISIKLIK.kaldirilan).filter(o => TGTC_DEGISIKLIK.kaldirilan[o].includes(d));
  return veri.satirlar.filter(s => d.startsWith(s[0]) || (s[6] && eskiler.includes(s[0]))).map(([kod, i, ek, tanim, dipnot, cas, eski]) => {
    // ozel: tebliğin bazı kodlarda ayrı kurum ve belge araması (…/10'da 4907.00 yalnız SPK yazısına tabidir).
    const asil = veri.tebligler[i], oz = Object.keys(asil.ozel ?? {}).find(o => kod.startsWith(o)), t = oz ? { ...asil, ...asil.ozel[oz] } : asil;
    return { teblig: t, ek, ekAd: ek && t.ekler ? t.ekler[ek] ?? 'Ek-' + ek : null, kod, tanim, dipnot: dipnot && t.dipnot ? t.dipnot[dipnot] : null, cas, eski: eski ? noktali(eski) : null };
  });
}

/** GTİP listesi olmayan ama bu koda ilişkin olabilecek tebliğler (ör. IMEI'li eşya için 85.17). */
export const izinGenel = (veri, gtip) => (veri?.genel ?? []).filter(g => g.onek?.some(o => rakam(gtip).startsWith(o)));

const IMEI_KISA = ' Eşya IMEI numarası taşıyorsa İthalat: 2027/7 kapsamındaki IMEI Numarası Kontrol Yazısını kontrol et.';
const rgKaynagi = t => ({ ad: 'İthalat ' + t.no + ' · ' + RG_2027, url: t.rg });

export function izinSatiri(veri, gtip) {
  const kaynak = izinKaynagi(veri), yil = yili(veri), y27 = yil === '2027';
  if (!veri) return { durum: 'bilgi', kaynak, metin: 'İthalat tebliğleri listesi yüklenemedi; tebliğlerden kontrol et.' };
  const x = izinBul(veri, gtip), genel = izinGenel(veri, gtip);
  const genelSatir = genel.map(g => 'İthalat ' + g.no + ' · ' + g.ad + ': ' + g.metin);
  if (y27 && genel.length) genelSatir.push(...IMEI_2027);
  if (!x.length) {
    return { durum: genel.length ? 'bilgi' : 'yok', ...(genel.length ? {} : { durumYazi: 'Listede yok' }), kaynak, ...(y27 && genel.length ? { kaynaklar: genel.map(rgKaynagi) } : {}), liste: genelSatir.length ? genelSatir : undefined,
      metin: 'Bu GTİP, GTİP listesi olan ' + veri.tebligler.length + ' ithalat tebliğinin (izin, uygunluk yazısı, kontrol belgesi) hiçbirinde yok.' +
        ' Bu, izin veya belge aranmadığı anlamına gelmez. Harita bilgisi içeren eşya serbest dolaşıma giriyorsa İthalat: ' + yil + '/5 kapsamındaki uygunluk belgesini kontrol et. İthalatçı 4734 sayılı Kanun m.2 kapsamındaki bir kamu kurumuysa serbest dolaşıma girişte İthalat: ' + yil + '/15 kapsamını ve m.5’teki istisnaları ayrıca incele.' +
        (y27 ? ' Aynı tebliğin Ek-2 Negatif Listesindeki eşyaya kural olarak izin belgesi düzenlenmez; istisnalar m.6’dadır.' + (genel.length ? '' : IMEI_KISA) : '') };
  }
  // Aynı tebliğden gelen satırlar birlikte yazılır.
  const gruplar = new Map();
  for (const s of x) { const k = s.teblig.no; if (!gruplar.has(k)) gruplar.set(k, []); gruplar.get(k).push(s); }
  const liste = [];
  for (const [no, ss] of gruplar) {
    const t = ss[0].teblig;
    liste.push('İthalat ' + no + ' · ' + t.ad + ' — ' + (t.tur === 'kurum' ? t.belge : t.kurum + ': ' + t.belge + (t.rejim ? '. Rejimler: ' + t.rejim.toLocaleLowerCase('tr-TR') : '')) + '.');
    for (const s of ss) liste.push((s.ekAd ? s.ekAd + ' · ' : '') + noktali(s.kod) + ': ' + s.tanim + (s.cas ? ' (CAS ' + s.cas + ')' : '') +
      (s.eski ? ' · Tebliğ bu kodu 11507 sayılı Kararla bölünmeden önceki hâliyle (' + s.eski + ') yazıyor.' : '') + (s.dipnot ? ' · Dipnot: ' + s.dipnot : ''));
    if (t.not) liste.push('Not (' + no + '): ' + t.not);
  }
  liste.push(...genelSatir);
  const adlar = [...gruplar.values()].map(ss => ss[0].teblig.ad.toLocaleLowerCase('tr-TR'));
  const tebligler = [...gruplar.values()].map(ss => ss[0].teblig);
  return { durum: 'var', ...(y27 ? { kaynak: rgKaynagi(tebligler[0]), ...(tebligler.length > 1 ? { kaynaklar: tebligler.slice(1).map(rgKaynagi) } : {}) }
    : { kaynak: { ad: 'İthalat ' + [...gruplar.keys()].join(', ') + ' · Mevzuat Bilgi Sistemi', url: x[0].teblig.url } }), liste,
    metin: 'Eşya tanımı uyuyorsa ithalatı izne veya belgeye bağlı: ' + adlar.join('; ') + '. Tebliğ satırındaki “yalnız” ve “hariç” koşullarına bak.' + (y27 && !genel.length ? IMEI_KISA : '') };
}
