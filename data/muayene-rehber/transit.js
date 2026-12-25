// Transit Muayenesi ve NCTS: ders, olay, soru ve kaynak dosyalarını sayfanın beklediği biçimde birleştirir.
import { NCTS_KAYNAK, NCTS_DERS } from './ncts-uygulama.js';
import { TRANSIT_KAYNAK, atifYaz } from './transit-kaynak.js';
import { TRANSIT_DERS } from './transit-dersler.js';
import { TRANSIT_OLAY } from './transit-olaylar.js';
import { TRANSIT_KARSILASTIRMA, TRANSIT_CIZELGE, TRANSIT_GOREV } from './transit-tablo.js';
import { TRANSIT_AGAC } from './transit-agac.js';
import { TRANSIT_VAKA } from './transit-vakalar.js';
import { TRANSIT_SSS, TRANSIT_SORU } from './transit-sss.js';
import { TRANSIT_DEGISIKLIK } from './transit-degisiklik.js';

const GRUP = [
  ['Temel bilgi', ['temel', 'beyan', 'teminat', 'muhur', 'sure']],
  ['Aşama aşama muayene', ['hareket', 'yol', 'varis', 'ibra', 'arastirma']],
  ['Fark ve usulsüzlük', ['kap-farki', 'cins-farki', 'usulsuzluk', 'adli']],
  ['TIR, basitleştirme ve sistem', ['tir', 'basitlestirme', 'ncts', 'bilge-ncts']],
];
const hepsi = new Map([...TRANSIT_DERS, ...NCTS_DERS].map(d => [d.id, d]));

/** Olay kaydını sayfadaki zincir biçimine çevirir. */
const zincir = o => ({ olay: o.olay, nitelik: o.nitelendirme, delil: o.deliller, makam: o.makam, islem: o.islem,
  dayanak: o.dayanak.map(([ref, ne]) => `${atifYaz(ref)}: ${ne}`) });

const KIM = ['Rejim hak sahibi', 'Hareket idaresi', 'Yol ve transit idaresi', 'Varış idaresi', 'Hareket idaresi'];
const SEMA = ['Beyanı, belgeleri ve teminatı verir', 'Kabul eder, kontrol eder, mühürler, serbest bırakır', 'Olayı ve sınır geçişini kaydeder', 'Mührü ve eşyayı kontrol eder, sonucu bildirir', 'Bilgileri karşılaştırır, ibra eder'];
const sutun = [['ulusal', 1], ['ortak', 2], ['tir', 3]];   // karşılaştırma tablosundaki sıra

const EK = {
  temel: { sema: KIM.map((kim, i) => [kim, SEMA[i]]),
    detay: [{ seviye: 1, baslik: TRANSIT_GOREV.baslik, p: [TRANSIT_GOREV.not],
      tablo: { ad: TRANSIT_GOREV.baslik, bas: ['Aşama', ...TRANSIT_GOREV.sutunlar], satir: TRANSIT_GOREV.satirlar.map(s => s.slice(0, 6)) } }] },
  teminat: { hesap: 'Teminat, doğabilecek vergilerin tamamını en yüksek oranla karşılamalıdır. Tercihli oranı ve A.TR’yi dikkate alma (Transit Tebliği m.4/4). Vergi Masası’ndaki sonucu ön hesap olarak kullan.' },
  ncts: { cizelge: TRANSIT_CIZELGE.adimlar.map(([an, mesaj, ne, ref]) => [an, `${mesaj}. ${ne} ${atifYaz(ref)}.`]) },
};

export const TRANSIT = {
  id: 'transit',
  title: 'Transit Muayenesi ve NCTS',
  intro: 'Ulusal transit, ortak transit ve TIR işlemlerini hareketten ibraya kadar adım adım öğren. Rehber eğitim ve dosya kontrolü içindir, resmî sisteme bağlı değildir.',
  sources: [
    ...TRANSIT_KAYNAK,
    ...NCTS_KAYNAK,
    { id: 'ct', title: 'Ortak Transit Rejimine İlişkin Sözleşme (EUR-Lex)', url: 'https://eur-lex.europa.eu/eli/convention/1987/415/2025-02-01/eng',
      provision: 'Ek I m.8, 33–53', scope: 'Bağlantı, Ortak Transit Sözleşmesi’nin 01.02.2025 tarihli birleştirilmiş metnine gider. İşlem tarihinde geçerli metni, resmî değişiklik kararlarıyla karşılaştır.', checked: '2026-12-25' },
    { id: 'ct-g', title: 'Ortak Transit Rejimine İlişkin Sözleşme (EUR-Lex)', url: 'https://eur-lex.europa.eu/eli/convention/1987/415/2025-02-01/eng',
      provision: 'Ek I m.10, 18–23, 55 ve 74–85', scope: 'Ortak transit teminatı ve basitleştirme koşulları; işlem tarihine göre sonraki kararları ayrıca kontrol et.', checked: '2026-12-25' },
    { id: 'ct-p6', title: 'Ortak Transit Ortak Komitesi Kararı 1/2024', url: 'https://eur-lex.europa.eu/eli/dec/2025/137/oj/eng',
      provision: 'Ek I ve Ek IIIa değişiklikleri', scope: 'NCTS Faz-6 ile ilgili hukukî/teknik değişiklikler; ulusal üretim ortamı geçiş kanıtı değildir.', checked: '2026-12-25' },
    { id: 'n5', title: 'Ticaret Bakanlığı · NCTS Faz-5/6', url: 'https://ticaret.gov.tr/gumruk-islemleri/dijital-gumruk-uygulamalari/ncts-faz-5',
      provision: 'Faz geçiş duyurusu ve teknik belgeler', scope: 'Faz-5 geçişi 17.11.2024. Bu sayfa Faz-6 için 01.06.2026’yı tahmini verir; gerçekleşen yerel yayına tek başına kanıt değildir.', checked: '2026-12-25' },
    { id: 'ens', title: 'Ticaret Bakanlığı · Avrupa karayolu ENS duyurusu', url: 'https://ticaret.gov.tr/duyurular/ulkemizden-avrupaya-yapilan-karayolu-tasimalarinda-ens-yukumlulugune-iliskin-bilgilendirme',
      provision: 'Güzergâh örnekleri ve 01.06.2026 Bulgaristan', scope: 'AB giriş/yeniden girişte emniyet ve güvenlik beyanını rota bazında kontrol et. Türkiye ulusal üretim ekranı sürümü kanıtı değildir.', checked: '2026-12-25' },
    { id: 'opt', title: 'Polonya maliye idaresi · PUESC geçiş sunumu', url: 'https://puesc.gov.pl/documents/d/guest/prezentacja-ncts2-plus-faza-6-ics2-webinar-15-05-2026#page=6',
      provision: '15.05.2026 sunumu, slayt 6 (07.04.2026 planı)', scope: 'Türkiye için 31.05 opt-out planını gösterir. Plan, 25.12.2026’daki opt-in durumunu veya üretim ekranını doğrulamaz.', checked: '2026-12-25' },
    { id: 'ssf', title: 'Ticaret Bakanlığı · Ortak Transit ve NCTS SSS', url: 'https://www.ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/ticari/ortak-transit-rejimi-ve-ncts',
      provision: 'Ortak transit, teminat ve basitleştirmeler', scope: 'Rehber niteliğindedir. Kanunun veya sözleşmenin yerine geçmez.', checked: '2026-12-25' },
    { id: 'tir', title: 'UNECE · 1975 TIR Sözleşmesi', url: 'https://unece.org/fileadmin/DAM/tir/handbook/english/newtirhand/TIR-6Rev10EN_Convention.pdf',
      provision: 'm.4–5, 8, 19, 21–22, 25 ve 28', scope: 'Sözleşme el kitabı metni; güncel ulusal elektronik ekranı veya teminat limitini göstermez.', checked: '2026-12-25' },
    { id: 'tir-sss', title: 'Ticaret Bakanlığı · TIR SSS', url: 'https://www.ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/ticari/tir',
      provision: 'TIR uygulamasına ilişkin SSS', scope: 'TIR hamil, karne ve araç kontrolleri; talimat değişikliklerini işlem günü karşılaştır.', checked: '2026-12-25' },
    { id: 'kmk', title: '5607 sayılı Kaçakçılıkla Mücadele Kanunu', url: 'https://www.mevzuat.gov.tr/MevzuatMetin/1.5.5607.htm',
      provision: 'm.3 ve m.9', scope: 'Adlî süreç, ihlalin olguları ve kanuni unsurlarıyla ayrı değerlendirilir.', checked: '2026-12-25' },
  ],
  lessons: GRUP.flatMap(([grup, idler]) => idler.map(id => ({ ...hepsi.get(id), ...EK[id], grup }))),
  olaylar: TRANSIT_OLAY.map(o => ({ title: o.title, ders: o.ders, adli: o.adli, hata: o.hata, zincir: zincir(o) })),
  agac: TRANSIT_AGAC,
  karsilastirma: {
    ilk: ['ulusal', 'ortak'],
    sutunlar: sutun.map(([id, i]) => ({ id, ad: TRANSIT_KARSILASTIRMA.sutunlar[i - 1] })),
    satirlar: TRANSIT_KARSILASTIRMA.satirlar.map(s => ({ ad: s[0], hucre: Object.fromEntries(sutun.map(([id, i]) => [id, s[i]])) })),
  },
  sureler: [
    { ad: 'Ulusal transitte eksik veya fazla: ispat', bas: 'Uyuşmazlık bildiriminin tarihi', gun: 28, dayanak: 'Gümrük Yönetmeliği m.239/1-a', not: 'Süre dolmadan yazılı başvuruyla 28 gün daha uzar.' },
    { ad: 'Aynı ispat süresi, uzatılmışsa', bas: 'Uyuşmazlık bildiriminin tarihi', gun: 56, dayanak: 'Gümrük Yönetmeliği m.239/1-a', not: 'Yalnız uzatma kabul edildiyse geçerlidir.' },
    { ad: 'TIR’da eksik veya fazla: ispat', bas: 'Hamile bildirim tarihi', ay: 3, dayanak: 'TIR Tebliği m.34/2', not: 'Talep üzerine üç ay, haklı sebeple bir ay daha uzatılabilir.' },
    { ad: 'Kefile ibra edilmeme bildirimi', bas: 'Eşyanın varışa sunulması gereken tarih', ay: 9, dayanak: 'Transit Tebliği m.53/1', not: 'Ortak transitte bildirim yapılmazsa kefil kurtulur, rejim hak sahibi kurtulmaz.' },
    { ad: 'Ön beyanda eşyanın geldiğini bildirme', bas: 'Beyanın sunulduğu tarih', gun: 30, dayanak: 'Transit Tebliği m.17/3' },
    { ad: 'İdari para cezasına itiraz', bas: 'Kararın tebliğ tarihi', gun: 15, dayanak: 'Gümrük Kanunu m.242' },
  ],
  degisiklik: TRANSIT_DEGISIKLIK,
  faq: TRANSIT_SSS,
  sorular: TRANSIT_SORU,
  cases: TRANSIT_VAKA,
  terimler: [
    ['TRB', 'Transit refakat belgesi. Eşyayla birlikte taşınır, üzerinde MRN bulunur. Ulusal ve ortak transitte kullanılır.'],
    ['LRN, MRN, GRN', 'LRN gönderilen beyanın geçici numarasıdır. MRN kabul edilen beyanın numarasıdır. GRN teminatın numarasıdır.'],
    ['Rejim hak sahibi', 'Transit beyanını veren ve eşyayı süresinde, eksiksiz sunmayı üstlenen kişi. Kanunda “asıl sorumlu” diye geçer.'],
    ['Şartlı ibra', 'TIR’da eksik veya fazla eşya için ispat beklenirken karneye ve programa düşülen kayıt.'],
    ['Volet-2', 'TIR karnesinin varış veya çıkış idaresince işlenen yaprağı.'],
  ],
};
