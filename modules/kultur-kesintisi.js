import { TGTC_KODLARI } from '../data/tgtc-kodlari.js';
import { TGTC_DEGISIKLIK } from '../data/tgtc-degisiklik.js';
import { validDate } from '../hesaplama.js';

// 2187 sayılı Karar eki (satır 1–8), 10701 sayılı Kararla değişik.
export const KULTUR_KAYNAK = 'https://www.resmigazete.gov.tr/eskiler/2020/03/20200304-15.pdf';
export const KULTUR_DEGISIKLIK = 'https://www.resmigazete.gov.tr/eskiler/2025/12/20251219-10.pdf';
const KURALLAR = [
  { ek: 1, kodlar: ['8443'], oran: '1', haric: ['844391', '844399', '844332102000'] },
  { ek: 2, kodlar: ['8471'], oran: '1', haric: ['847160609000', '847160709011', '847160709012', '847160709013', '847160709014',
    // Bu kodların tanımı 2026 cetvelinde sivil hava taşıtlarıyla sınırlıdır.
    '847141001000', '847149001000', '847150001000', '847160601000', '847160701000', '847170201000', '847170301000', '847170501000', '847170701000', '847170801000', '847170981000'] },
  { ek: 3, kodlar: ['851713'], oran: '1,2', teknik: true },
  { ek: 4, kodlar: ['851981000000'], oran: '3', teknik: true },
  { ek: 5, kodlar: ['8521'], oran: '2', teknik: true },
  { ek: 6, kodlar: ['8523'], oran: '3', haric: ['852329190000', '852349', '852351900000', '852352', '852359900000', '852380900000'] },
  { ek: 7, kodlar: ['852713000000', '852721', '852791000000'], oran: '2', teknik: true },
  { ek: 8, kodlar: ['852872200000', '852871190011'], oran: '2', teknik: true },
];

const kapsananTarih=tarih=>validDate(tarih)&&tarih>='2026-01-03'&&tarih<='2026-12-31';
let cetvel;
export function kulturUygulanmaz(gtip,tarih) {
  if(!/^\d{12}$/.test(gtip)||!kapsananTarih(tarih))return false;
  cetvel??=new Set(TGTC_KODLARI.split('|').flatMap(g=>{
    const [bas,satir]=g.split(':');return satir.split(',').map(son=>bas+son);
  }));
  if(!cetvel.has(gtip))return false;
  if(tarih<TGTC_DEGISIKLIK.yururluk&&TGTC_DEGISIKLIK.eklenen.includes(gtip))return false;
  return kulturKesintisi(gtip,tarih)===null;
}

// Sörf yalnız 2026 cetvelini kullanır. Rozet, tahakkuk veya muafiyet kararı değildir.
export function kulturKesintisi(gtip, tarih) {
  if (!/^\d{12}$/.test(gtip) || !kapsananTarih(tarih)) return null;
  const uyuyor = k => gtip.startsWith(k);
  const k = KURALLAR.find(k => k.kodlar.some(uyuyor));
  if (!k || k.haric?.some(uyuyor)) return null;
  const kosul = k.teknik ? 'Kaydetme veya çoğaltma özelliği aranır. Bu özelliğin bulunmadığı beyannamenin ilgili kutusunda belirtilmezse mevcut kabul edilir.' : '';
  return { durum: kosul ? 'olasi' : 'var', etiket: '%' + k.oran, ek: k.ek,
    metin: ['Liste oranı %' + k.oran + ' (gümrük kıymeti üzerinden).', kosul, 'Karar m.1/3 kuruluş muafiyetini ayrıca kontrol et.'].filter(Boolean).join(' ') };
}
