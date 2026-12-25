// Muayene Rehberi: metindeki madde atıflarını bulur ve resmî metnine bağlar.
// Kaynak metinler data/mevzuat/metin/, data/akademi/metin/ ve data/muayene-rehber/metin/ klasörlerindeki resmî metinlerdir.
const MBS = (no, tur) => `https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=${no}&MevzuatTertip=5&MevzuatTur=${tur}`;

/** kimlik → { dosya, ad, kisa, url, kalip }. kalip: atfın “m.” öncesindeki yazılışı. */
export const BELGELER = {
  GK: { dosya: '1.5.4458', ad: '4458 sayılı Gümrük Kanunu', kisa: 'GK', url: 'https://www.mevzuat.gov.tr/MevzuatMetin/1.5.4458.htm', kalip: '(?:GK|Gümrük Kanunu)' },
  GY: { dosya: '7.5.13472', ad: 'Gümrük Yönetmeliği', kisa: 'GY', url: MBS(13472, 7), kalip: '(?:GY|Gümrük Yönetmeliği)' },
  DIRT: { dosya: '9.5.10868', ad: 'Dahilde İşleme Rejimi Tebliği (İhracat: 2006/12)', kisa: 'DİR Tebliği', url: MBS(10868, 9), kalip: 'DİR Tebliği(?: \\(2006/12\\))?' },
  DIRK: { dosya: '../../muayene-rehber/metin/dir-karar', ad: 'Dahilde İşleme Rejimi Kararı (2005/8391)', kisa: 'DİR Kararı', url: 'https://ticaret.gov.tr/ihracat/mevzuat/dahilde-isleme-rejimi', kalip: 'DİR Kararı' },
  HIRT: { dosya: '9.5.11304', ad: 'Hariçte İşleme Rejimi Tebliği (İhracat: 2007/5)', kisa: 'HİR Tebliği', url: MBS(11304, 9), kalip: 'HİR Tebliği' },
  GIT: { dosya: '9.5.13084', ad: 'Gümrük Genel Tebliği (Hariçte İşleme, Geçici İhracat) Seri No: 1', kisa: 'Geçici İhracat Tebliği', url: MBS(13084, 9), kalip: 'Geçici İhracat Tebliği' },
  K15481: { dosya: '20.5.200915481', ad: '2009/15481 sayılı Karar', kisa: '2009/15481', url: MBS(200915481, 20), kalip: '2009/15481(?: sayılı Karar)?' },
  IHK: { dosya: '../../akademi/metin/bkk-1995-7623', ad: 'İhracat Rejimi Kararı (95/7623)', kisa: 'İhracat Rejimi Kararı', url: 'https://www.ticaret.gov.tr/ihracat/mevzuat/ihracat-rejimi', kalip: 'İhracat Rejimi Kararı' },
  IHY: { dosya: '7.5.10365', ad: 'İhracat Yönetmeliği', kisa: 'İhracat Yönetmeliği', url: MBS(10365, 7), kalip: 'İhracat Yönetmeliği' },
  BED: { dosya: '9.5.12254', ad: 'Bedelsiz İhracata İlişkin Tebliğ (İhracat: 2008/12)', kisa: 'Bedelsiz İhracat Tebliği', url: MBS(12254, 9), kalip: '(?:Bedelsiz İhracat Tebliği|2008/12)' },
  KAY: { dosya: '9.5.10371', ad: 'İhracı Kayda Bağlı Mallara İlişkin Tebliğ (İhracat: 2006/7)', kisa: 'Kayda Bağlı Mallar Tebliği', url: MBS(10371, 9), kalip: 'Kayda Bağlı Mallar Tebliği' },
  ISS: { dosya: '9.5.8791', ad: 'İhracat Sayılan Satış ve Teslimler Hakkında Tebliğ (İhracat: 2005/2)', kisa: 'İhracat Sayılan Satışlar Tebliği', url: MBS(8791, 9), kalip: 'İhracat Sayılan Satışlar Tebliği' },
  K5607: { dosya: '1.5.5607', ad: '5607 sayılı Kaçakçılıkla Mücadele Kanunu', kisa: '5607', url: 'https://www.mevzuat.gov.tr/MevzuatMetin/1.5.5607.htm', kalip: '5607(?: sayılı Kanun)?' },
  T4: { dosya: '9.5.23812', ad: 'Gümrük Genel Tebliği (Transit Rejimi) (Seri No: 4)', kisa: 'Transit Tebliği', url: MBS(23812, 9), kalip: 'Transit Tebliği' },
  TIRT: { dosya: '9.5.14635', ad: 'Gümrük Genel Tebliği (TIR İşlemleri) (Seri No: 1)', kisa: 'TIR Tebliği', url: MBS(14635, 9), kalip: 'TIR Tebliği' },
  T14: { dosya: '9.5.39137', ad: 'Gümrük Genel Tebliği (Transit Rejimi) (Seri No: 14)', kisa: 'İzinli Gönderici Tebliği', url: MBS(39137, 9), kalip: 'İzinli Gönderici Tebliği' },
  OTS: { dosya: 'soz-ortak-transit', ad: 'Ortak Transit Rejimine İlişkin Sözleşme', kisa: 'Ortak Transit Sözleşmesi', url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:21987A0813(01)', kalip: 'Ortak Transit Sözleşmesi' },
  TIR: { dosya: 'soz-tir', ad: 'TIR Sözleşmesi (1975)', kisa: 'TIR Sözleşmesi', url: 'https://unece.org/transport/documents/2023/01/standards/tir-handbook', kalip: 'TIR Sözleşmesi' },
};

const NO = '\\d{1,3}(?:/\\d{1,2}(?:-[a-zçğıöşü])?|/[a-zçğıöşü])?(?![\\d/\\p{L}])';
const KIMLIK = Object.keys(BELGELER);
// Belgesi yazılmayan “m.36/4”, aynı metinde en son anılan belgeye bağlanır; önünde tanınmayan bir belge adı varsa bağlanmaz.
const DESEN = new RegExp('(?:' + KIMLIK.map(k => `((?<![\\p{L}\\d/])${BELGELER[k].kalip} m\\.\\s?)`).join('|')
  + `|(?<![\\p{L}\\d])([mM]\\.\\s?))(${NO})((?:(?:, |[–-]| ve )(?:m\\.\\s?)?${NO}(?!\\.\\d| (?:gün|ay|yıl|kat|USD|kalem|adet|kg|nüsha)))*)|(\\d{4}/\\d{1,3})(?= sayılı Genelge)`, 'gu');
const YABANCI = /(?:Sözleşme(?:si)?|Ek(?: [IVX]+)?|Kanunu?|Kararı?|Tebliği?|Yönetmeliği?|Kararname(?:si)?|Protokolü?|Karnesi)\)?\s$/u;

/** Metni parçalar: { metin }, { metin, ref } ya da { metin, genelge }. */
export function atifParcala(yazi) {
  yazi = String(yazi ?? '');
  const out = []; let son = 0, belge = null;
  const duz = t => { if (t) out.push({ metin: t }); };
  const n = KIMLIK.length;
  for (const m of yazi.matchAll(DESEN)) {
    if (m[n + 4]) { duz(yazi.slice(son, m.index)); out.push({ metin: m[0], genelge: 'gnl-' + m[n + 4].replace('/', '-') }); son = m.index + m[0].length; continue; }
    const i = KIMLIK.findIndex((_, j) => m[1 + j] !== undefined);
    if (i >= 0) belge = KIMLIK[i];
    else if (YABANCI.test(yazi.slice(0, m.index))) { belge = null; continue; }
    if (!belge) continue;
    duz(yazi.slice(son, m.index));
    out.push({ metin: (i >= 0 ? m[1 + i] : m[n + 1]) + m[n + 2], ref: `${belge}:m.${m[n + 2]}` });
    for (const e of (m[n + 3] ?? '').matchAll(new RegExp(`(, |[–-]| ve )((?:m\\.\\s?)?)(${NO})`, 'gu'))) { duz(e[1]); out.push({ metin: e[2] + e[3], ref: `${belge}:m.${e[3]}` }); }
    son = m.index + m[0].length;
  }
  duz(yazi.slice(son));
  return out;
}

export const refAdi = ref => { const [b, no] = ref.split(':'); return `${BELGELER[b]?.ad ?? b} ${no}`; };
/** Metindeki atıfların madde anahtarları: “GK:235”. */
export const maddeAnahtarlari = (...metin) => [...new Set(metin.flatMap(t => atifParcala(t)).filter(p => p.ref).map(p => p.ref.replace(/:m\.(\d+).*/, ':$1')))];
