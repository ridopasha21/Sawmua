// Türk Petrol Kanunu (6491) kapsamındaki ithalatta istisnalar: PETR1 (arama), PETR2 (üretim). Kontrol: 26.12.2026.
// Sonuç: 'alinmaz' şartları varsa alınmaz · 'odenir' · 'istisnayok' bu eşya için istisna yok · 'belirsiz' kaynaklar çelişiyor ya da susuyor;
// belirsiz satır hiçbir zaman muaf sayılmaz. once: o günden önceki işlemde satırın yerine geçen kayıt (yeni hüküm geriye yürütülmez).
// GİB görüşü, GİB sitesindeki resmî nüshadan okundu (26.12.2026).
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
  igv: { ad: '3351 sayılı Karar m.4/6 (11508 sayılı Karar, RG 11.07.2026/33307)', url: 'https://www.resmigazete.gov.tr/eskiler/2026/07/20260711-9.pdf' },
  gib: { ad: 'GİB özelgesi, 26.03.2015, 70903105-165.01.03[232]-E.29920', url: 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=MEVZUAT%2FUNIVERSAL%2F2025%2F26032015_29920.pdf' },
  kodlar: { ad: 'Ticaret Bakanlığı muafiyet kodları', url: 'https://ticaret.gov.tr/gumruk-islemleri/dijital-gumruk-uygulamalari/edi-xml-referans-mesajlari/muafiyet-kodlari' },
});

export const SATIRLAR = Object.freeze([
  { id: 'gv', ad: 'Gümrük vergisi', arama: 'alinmaz', uretim: 'alinmaz',
    metin: 'Eşya petrol hakkı sahibi adına ithal edilmeli, Türkiye’deki petrol işleminde kullanılmalı ve MAPEG’ce onaylanmış olmalı. Yerli üretimi olan eşyada Cumhurbaşkanı bir listeyle vergiyi geri getirebilir; Resmî Gazete’den ayrıca kontrol et.', dayanak: [['kanun', 'm.13/1']] },
  { id: 'igv', ad: 'İlave gümrük vergisi', arama: 'alinmaz', uretim: 'alinmaz',
    metin: 'Gümrük vergisi muafiyetinden yararlanılarak yapılan ithalatta uygulanmaz.', dayanak: [['igv']],
    once: { gun: '2026-07-11', arama: 'belirsiz', uretim: 'belirsiz', metin: 'Muafiyetli ithalatın tamamını kapsayan açık hüküm 11.07.2026’da geldi, eski işleme uygulanmaz.',
      gorusler: [['Gümrük idaresi', 'Bir davada, ilave gümrük vergisini de petrol istisnasının içinde saydı. Mahkeme bu konuda hüküm kurmadı.']], dayanak: [['damping']] } },
  { id: 'kdv', ad: 'KDV', arama: 'alinmaz', uretim: 'odenir',
    metin: 'İstisna yalnız petrol araması için yapılan ithalatadır; ithalattan önce “ARAMA” ibareli izin ve onaylı fatura gerekir. Üretim amacıyla yapılan ithalat bu istisnadan yararlanmaz.', dayanak: [['kdv', 'm.13/c, m.16/1-a'], ['kdvTeblig', 'II/B-3.1']] },
  { id: 'otv', ad: 'ÖTV', yalniz: ['870520'], arama: 'alinmaz', uretim: 'istisnayok',
    metin: 'Yalnız petrol aramasında kullanılacak 87.05 taşıtının ilk iktisabı, MAPEG’in ön izni ve istisna belgesiyle ÖTV’den istisnadır. (II) sayılı listede 87.05’in yalnız kayıt ve tescile tabi taşıtları var; bu taşıt listede değilse zaten bu vergiye girmez.', dayanak: [['otv', 'm.7/3-c'], ['otvTeblig', 'II/B-4']] },
  { id: 'damping', ad: 'Dampinge karşı vergi', arama: 'belirsiz', uretim: 'belirsiz',
    gorusler: [['Gümrük idaresi', 'Ödenir. İstisna yalnız gümrük vergisi ve ilave gümrük vergisi içindir.'], ['Danıştay', 'Bir petrol araması ithalatında alınamayacağına oyçokluğuyla karar verdi. Üretim için karar bulunamadı.']], dayanak: [['damping']] },
  { id: 'emy', ad: 'Ek mali yükümlülük', arama: 'belirsiz', uretim: 'belirsiz',
    gorusler: [['Gümrük idaresi', 'Ödenir. İstisnanın bunu kapsamadığını savundu.'], ['Danıştay', 'Bir petrol araması ithalatında, ABD menşeli eşyanın 22.09.2025’te kaldırılan ek yükümlülüğü için alınamayacağına oyçokluğuyla karar verdi. Bugünkü yükümlülüklere genellenemez.']], dayanak: [['emy']] },
  { id: 'kkdf', ad: 'KKDF', arama: 'belirsiz', uretim: 'belirsiz', metin: 'Petrol ithalatı için genel bir istisna bulunamadı. Muaf sayma; ödeme şekline ve eşyanın kendi hükümlerine bak.',
    gorusler: [['Gelir İdaresi', '6491 m.13 KKDF’yi kapsamaz; görüş sorulan arama malzemesinin vadeli ithalinde kesinti yapılır. Üretim için görüş bulunamadı.']], dayanak: [['gib']] },
  { id: 'damga', ad: 'Damga vergisi ve harç', arama: 'alinmaz', uretim: 'alinmaz',
    metin: 'Gümrük vergisindeki şartlarla: bu ithalat için düzenlenen kâğıtlar damga vergisinden, yapılan işlemler harçtan istisnadır. Arama ve üretim sözleşmeleri için ayrı bir istisna var.', dayanak: [['kanun', 'm.13/1'], ['damga', '(2) sayılı tablo IV/42']] },
]);

/** Satırın seçilen günde geçerli hâli. */
export const satirGunde = (s, tarih) => s.once && tarih < s.once.gun ? { ...s, ...s.once } : s;

export const SARTLAR = Object.freeze([
  ['Kim', 'Petrol hakkı sahibi, temsilcisi ya da kabul edilmiş müteahhidi; petrol hakkı sahibi adına ithal eder.', [['kanun', 'm.13/1']]],
  ['Belge', '29.04.2016’dan beri 0867 kodlu elektronik İthal İzin Belgesi. 23 haneli belge ve satır numarası beyannamenin 44 no.lu kutusuna yazılır.', [['genelge']]],
  ['Muafiyet kodu', 'Bakanlığın listesinde PETR1 “ARAMA”, PETR2 “İŞLEM” adıyla geçer. İzin belgesindeki seçenekle nasıl eşleştiği resmî metinle doğrulanamadı; beyandan önce gümrük idaresine sor.', [['kodlar']]],
  ['Süre', 'İzin, verildiği yılın sonuna kadar geçerlidir.', [['yonetmelik', 'm.35/7']]],
  ['Kapsam dışı', 'İdari işlerin ve bina tesislerinin malzemesi gümrük vergisi istisnasına girmez.', [['kanun', 'm.13/1']]],
  ['Sonrası', 'Girişten 10 yıl geçmeden petrol dışı iş için devredilirse, devir günündeki hükümlere göre bütün vergiler alınır. Başka petrol hakkı sahibine devir izne bağlıdır.', [['kanun', 'm.13/3, m.13/4']]],
]);
