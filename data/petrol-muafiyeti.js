// Türk Petrol Kanunu (6491) kapsamındaki ithalatta istisnalar: PETR1 (arama), PETR2 (üretim). Kontrol: 26.12.2026.
// Metinler resmî metnin kendisinden okundu; yalnız “kopya: true” olan yazıların Bakanlık sitesindeki aslı bulunamadı.
// sonuc: 'alinmaz' izin varsa alınmaz · 'odenir' · 'belirsiz' kaynaklar çelişiyor ya da susuyor; hiçbir zaman muaf sayılmaz.
const mevzuat = (no, tur) => 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=' + no + '&MevzuatTur=' + tur + '&MevzuatTertip=5';
const KARAR = 'https://karararama.danistay.gov.tr/';

export const KAYNAKLAR = Object.freeze({
  kanun: { ad: '6491 sayılı Türk Petrol Kanunu', url: mevzuat(6491, 1) },
  yonetmelik: { ad: 'Türk Petrol Kanunu Uygulama Yönetmeliği', url: mevzuat(19319, 7) },
  kdv: { ad: '3065 sayılı KDV Kanunu', url: mevzuat(3065, 1) },
  kdvTeblig: { ad: 'KDV Genel Uygulama Tebliği', url: mevzuat(19631, 9) },
  otv: { ad: '4760 sayılı ÖTV Kanunu', url: mevzuat(4760, 1) },
  otvTeblig: { ad: 'ÖTV (II) Sayılı Liste Uygulama Genel Tebliği', url: mevzuat(20695, 9) },
  damga: { ad: '488 sayılı Damga Vergisi Kanunu', url: mevzuat(488, 1) },
  damping: { ad: 'Danıştay 7. Daire, 11.12.2025, E.2025/948, K.2025/4328', url: KARAR },
  emy: { ad: 'Danıştay 7. Daire, 11.12.2025, E.2025/2511, K.2025/4324', url: KARAR },
  genelge: { ad: 'Genelge 2016/24', url: 'https://ticaret.gov.tr/data/5d483fb113b8762b40ceaef3/4cadfbd47a62afc2b247b7e2da272fd6.pdf' },
  yazi: { ad: 'Gümrükler Genel Müdürlüğü yazısı 103585928 (Aralık 2024)', kopya: true },
});

export const SATIRLAR = Object.freeze([
  { id: 'gv', ad: 'Gümrük vergisi', arama: 'alinmaz', uretim: 'alinmaz',
    metin: 'MAPEG’in petrol işlemi için onayladığı eşyada alınmaz.', dayanak: [['kanun', 'm.13/1']] },
  { id: 'igv', ad: 'İlave gümrük vergisi', arama: 'alinmaz', uretim: 'alinmaz',
    metin: 'Kanun yalnız “gümrük vergisi” diyor. Gümrük idaresi ilave gümrük vergisini de bu istisnanın içinde sayıyor; Danıştay kararında da bu konuda uyuşmazlık yok.', dayanak: [['kanun', 'm.13/1'], ['damping']] },
  { id: 'kdv', ad: 'KDV', arama: 'alinmaz', uretim: 'odenir',
    metin: 'İstisna yalnız arama yapana tanınır; ithalattan önce “ARAMA” ibareli izin alınır. Üretim, taşıma veya tasfiye yapan yararlanamaz.', dayanak: [['kdv', 'm.13/c, m.16/1-a'], ['kdvTeblig', 'II/B-3.1']] },
  { id: 'otv', ad: 'ÖTV', yalniz: ['8705'], arama: 'alinmaz', uretim: 'odenir',
    metin: 'ÖTV yalnız kayıt ve tescile tabi taşıtta doğar. Yalnız petrol aramada kullanılacak taşıt, MAPEG’in ön izniyle istisnadır; üretim için istisna yoktur.', dayanak: [['otv', 'm.7/3-c'], ['otvTeblig', 'petrol arama bölümü']] },
  { id: 'damping', ad: 'Dampinge karşı vergi', arama: 'belirsiz', uretim: 'belirsiz',
    gorusler: [['Gümrük idaresi', 'Ödenir. İstisna yalnız gümrük vergisi ve ilave gümrük vergisi içindir.'], ['Danıştay', 'Alınmaz. Oyçokluğuyla verilen karar, istisnanın bu vergiyi de kapsadığını söylüyor.']], dayanak: [['damping']] },
  { id: 'emy', ad: 'Ek mali yükümlülük', arama: 'belirsiz', uretim: 'belirsiz',
    gorusler: [['Gümrük idaresi', 'Ödenir. İstisnanın bunu kapsamadığını savundu.'], ['Danıştay', 'Alınmaz. Arama faturalı eşyada, oyçokluğuyla karar verdi.']], dayanak: [['emy']] },
  { id: 'kkdf', ad: 'KKDF', arama: 'belirsiz', uretim: 'belirsiz',
    metin: 'Petrol ithalatı için açık bir resmî istisna bulunamadı. Vadeli ödemede muaf sayma, gümrük idaresine sor.', dayanak: [] },
  { id: 'damga', ad: 'Damga vergisi ve harç', arama: 'alinmaz', uretim: 'alinmaz',
    metin: 'Düzenlenen kâğıtlar damga vergisinden, yapılan işlemler harçtan istisnadır.', dayanak: [['kanun', 'm.13/1'], ['damga', '(2) sayılı tablo IV/42']] },
]);

export const SARTLAR = Object.freeze([
  ['Kim', 'Petrol hakkı sahibi, temsilcisi ya da kabul edilmiş müteahhidi; kendi adına ithal eder.', [['kanun', 'm.13/1']]],
  ['Belge', '0867 TPS-MAPEG İthal İzin Belgesi. 23 haneli numarası beyannamenin 44 no.lu kutusuna yazılır.', [['genelge'], ['yazi']]],
  ['Kod', 'PETR1 yalnız “Arama Faaliyeti”, PETR2 yalnız “Üretim Faaliyeti” işaretli belgeyle kullanılır.', [['yazi']]],
  ['Süre', 'İzin, verildiği yılın sonuna kadar geçerlidir.', [['yonetmelik', 'm.35/7']]],
  ['Kapsam dışı', 'İdari işlerin ve bina tesislerinin malzemesi gümrük vergisi istisnasına girmez.', [['kanun', 'm.13/1']]],
  ['Sonrası', 'Girişten 10 yıl geçmeden petrol dışı işe satılır ya da devredilirse bütün vergiler alınır. Başka petrol hakkı sahibine devir izne bağlıdır.', [['kanun', 'm.13/3, m.13/4']]],
]);
