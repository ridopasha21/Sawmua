// İthalatı izne, uygunluk yazısına veya belirli kurumlara bağlı eşya (2026 ithalat tebliğleri).
// Veri: data/gumruk/ithalat-izin.json (scripts/import-ithalat-izin.py). Ürün güvenliği tebliğleri ve kullanılmış eşya ayrı satırdadır.
import { TGTC_DEGISIKLIK } from '../data/arsiv/2026/tgtc-degisiklik.js';

let soz = null;
export const izinYukle = (url = new URL('../data/gumruk/ithalat-izin.json', import.meta.url)) =>
  soz ??= fetch(url).then(r => { if (!r.ok) throw new Error(); return r.json(); }).catch(e => { soz = null; throw e; });

const rakam = g => String(g ?? '').replace(/\D/g, '');
export const KAYNAK = Object.freeze({ ad: 'Ticaret Bakanlığı · 2026 ithalat tebliğleri', url: 'https://ticaret.gov.tr/ithalat/ithalat-mevzuati/ithalat-rejimi-karari-igv-karari-ve-ithalat-tebligleri/4-ithalat-tebligleri-2026-yili' });
const noktali = k => k.length === 12 ? k.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1.$2.$3.$4.$5') : k.length === 4 ? k.slice(0, 2) + '.' + k.slice(2) : k.replace(/^(\d{4})(\d{2})(\d*)$/, (_, a, b, c) => a + '.' + b + (c ? '.' + c.match(/\d{1,2}/g).join('.') : ''));

/** Bu GTİP'i kapsayan tebliğ satırları: [{ teblig, ek, ekAd, kod, tanim, dipnot, cas, eski }] */
export function izinBul(veri, gtip) {
  const d = rakam(gtip);
  if (!veri || d.length !== 12) return [];
  const eskiler = Object.keys(TGTC_DEGISIKLIK.kaldirilan).filter(o => TGTC_DEGISIKLIK.kaldirilan[o].includes(d));
  return veri.satirlar.filter(s => d.startsWith(s[0]) || (s[6] && eskiler.includes(s[0]))).map(([kod, i, ek, tanim, dipnot, cas, eski]) => {
    const t = veri.tebligler[i];
    return { teblig: t, ek, ekAd: ek && t.ekler ? t.ekler[ek] ?? 'Ek-' + ek : null, kod, tanim, dipnot: dipnot && t.dipnot ? t.dipnot[dipnot] : null, cas, eski: eski ? noktali(eski) : null };
  });
}

/** GTİP listesi olmayan ama bu koda ilişkin olabilecek tebliğler (ör. IMEI'li eşya için 85.17). */
export const izinGenel = (veri, gtip) => (veri?.genel ?? []).filter(g => g.onek?.some(o => rakam(gtip).startsWith(o)));

export function izinSatiri(veri, gtip) {
  const kaynak = KAYNAK;
  if (!veri) return { durum: 'bilgi', kaynak, metin: 'İthalat tebliğleri listesi yüklenemedi; tebliğlerden kontrol et.' };
  const x = izinBul(veri, gtip), genel = izinGenel(veri, gtip);
  const genelSatir = genel.map(g => 'İthalat ' + g.no + ' · ' + g.ad + ': ' + g.metin);
  if (!x.length) {
    return { durum: genel.length ? 'bilgi' : 'yok', kaynak, liste: genelSatir.length ? genelSatir : undefined,
      metin: 'Bu GTİP, GTİP listesi olan ' + veri.tebligler.length + ' ithalat tebliğinin (izin, uygunluk yazısı, kontrol belgesi) hiçbirinde yok.' +
        ' Bu, izin veya belge aranmadığı anlamına gelmez. Harita bilgisi içeren eşya serbest dolaşıma giriyorsa İthalat: 2026/5 kapsamındaki uygunluk belgesini kontrol et. İthalatçı 4734 sayılı Kanun m.2 kapsamındaki bir kamu kurumuysa serbest dolaşıma girişte İthalat: 2026/15 kapsamını ve m.5’teki istisnaları ayrıca incele.' };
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
  return { durum: 'var', kaynak: { ad: 'İthalat ' + [...gruplar.keys()].join(', ') + ' · Mevzuat Bilgi Sistemi', url: x[0].teblig.url }, liste,
    metin: 'Eşya tanımı uyuyorsa ithalatı izne veya belgeye bağlı: ' + adlar.join('; ') + '. Tebliğ satırındaki “yalnız” ve “hariç” koşullarına bak.' };
}

// İthalat 2027/7 m.4 IMEI niteliğini esas alır. GTİP listesi veya ön ek filtresi yoktur.
export function izin2027Satiri(veri, gtip) {
  const eski = izinBul(veri, gtip);
  const onceki = [...new Set(eski.map(x => x.teblig.no))];
  return {
    durum: 'bilgi', donemDisi: eski.length ? 'olasi' : 'kontrol',
    kaynak: { ad: 'İthalat 2027/7 · Resmî Gazete 31.12.2026/33477 (3. mükerrer)', url: 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M3-15.pdf' },
    metin: 'İthalat 2027/7 yalnız IMEI numarası taşıyan eşyaya uygulanır. GTİP tek başına bu niteliği göstermez. Diğer 2027 ithalat izin tebliğleri doğrulanmadı.',
    liste: [
      'IMEI varsa serbest dolaşıma giriş veya geçici ithalat öncesinde beyan sahibi Tek Pencere Sistemi üzerinden BTK’ya başvurur. BTK, GSMA verileriyle marka ve model uyumunu, kayıp, çalıntı ve değiştirilmiş IMEI durumlarını kontrol eder.',
      'Olumlu sonuçta IMEI Numarası Kontrol Yazısı verilir. IMEI gümrük beyan sistemine girilir. Tescilde yazı elektronik olarak kontrol edilir. Uygun işlemden ithalatçı sorumludur. Yazı, ÜGD ve diğer mevzuatın gerektirdiği izin ve belgelerin yerine geçmez.',
      'Muayene görevinin sınırı (m.4/1) · IMEI beyan edilmediğinde gümrük idaresi eşyanın IMEI içerip içermediğini ayrıca araştırmaz. Bu bir beyan muafiyeti değildir. İthalatçının doğru beyan ve mevzuata uygun işlem sorumluluğu sürer.',
      '01.01.2027’de yürürlüğe girdi. İthalat 2026/7 kaldırıldı ve ona yapılan atıflar 2027/7’ye yöneltildi.',
      ...(onceki.length ? ['Yalnız 2026 karşılaştırması · İthalat ' + onceki.join(', ')] : []),
    ],
  };
}
