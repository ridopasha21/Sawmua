// Türk Petrol Kanunu (6491) kapsamındaki ithalatta istisnalar, arama ve üretim için ayrı ayrı. PETR kodlarının resmî adı için SARTLAR’a bak. Kontrol: 26.12.2026.
// Sonuç: 'alinmaz' şartları varsa alınmaz · 'istisnayok' bu istisna o işi kapsamaz · 'belirsiz' kaynaklar çelişiyor ya da susuyor;
// belirsiz satır hiçbir zaman muaf sayılmaz. once: o günden önceki işlemde satırın yerine geçen kayıt (yeni hüküm geriye yürütülmez).
// GİB görüşü, GİB sitesindeki resmî nüshadan okundu (26.12.2026).
const mevzuat = (no, tur) => 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=' + no + '&MevzuatTur=' + tur + '&MevzuatTertip=5';
// Karar sitesinin kendi “yeni sekmede aç” adresi. Sorgu kısmı olmadan ve eski getDokuman biçimiyle karar açılmıyor (26.12.2026).
const karar = id => 'https://karararama.danistay.gov.tr/karar/' + id + '?aranacakKelimeler=6491';

export const KAYNAKLAR = Object.freeze({
  kanun: { ad: '6491 sayılı Türk Petrol Kanunu', url: mevzuat(6491, 1) },
  yonetmelik: { ad: 'Türk Petrol Kanunu Uygulama Yönetmeliği', url: mevzuat(19319, 7) },
  kdv: { ad: '3065 sayılı KDV Kanunu', url: mevzuat(3065, 1) },
  kdvTeblig: { ad: 'KDV Genel Uygulama Tebliği', url: mevzuat(19631, 9) },
  otv: { ad: '4760 sayılı ÖTV Kanunu', url: mevzuat(4760, 1) },
  otvTeblig: { ad: 'ÖTV (II) Sayılı Liste Uygulama Genel Tebliği', url: mevzuat(20695, 9) },
  damga: { ad: '488 sayılı Damga Vergisi Kanunu', url: mevzuat(488, 1) },
  damping: { ad: 'Danıştay 7. Daire, 11.12.2025, E.2025/948, K.2025/4328', url: karar(1226252200) },
  emy: { ad: 'Danıştay 7. Daire, 11.12.2025, E.2025/2511, K.2025/4324', url: karar(1222127500) },
  emyKalkti: { ad: '10435 sayılı Karar (RG 22.09.2025)', url: 'https://www.mevzuat.gov.tr/MevzuatMetin/20.5.10435.pdf' },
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
  { id: 'kdv', ad: 'KDV', arama: 'alinmaz', uretim: 'istisnayok',
    metin: 'İstisna yalnız petrol araması için yapılan ithalatadır; ithalattan önce “ARAMA” ibareli ithal izni (EK: 7C) ve onaylı fatura gerekir. Üretim için yapılan ithalat bu istisnaya girmez; boru hattıyla taşımacılığın istisnası ayrıdır.', dayanak: [['kdv', 'm.13/c, m.16/1-a'], ['kdvTeblig', 'II/B-3.1.1, 3.1.2']] },
  { id: 'otv', ad: 'ÖTV', yalniz: ['870520'],
    // (II) sayılı liste, 87.05 satırı; 27.03.2018 tarihli 2018/11542 sayılı Kararla metne işlenen oran. Yalnız kayıt ve tescile tabi taşıt için.
    tescil: { oran: '4', baslangic: '2018-03-27' }, arama: 'alinmaz', uretim: 'istisnayok',
    metin: 'Yalnız petrol aramasında kullanılacak 87.05 taşıtının ilk iktisabı, MAPEG’in ön izni ve istisna belgesiyle ÖTV’den istisnadır. (II) sayılı listede 87.05’in yalnız kayıt ve tescile tabi taşıtları var ve oranı %4; bu taşıt listede değilse zaten bu vergiye girmez.', dayanak: [['otv', 'm.7/3-c, (II) sayılı liste'], ['otvTeblig', 'II/B-4']] },
  { id: 'damping', ad: 'Dampinge karşı vergi', arama: 'belirsiz', uretim: 'belirsiz',
    metin: 'Kanun bu vergiyi açıkça saymıyor. Aşağıdaki görüşler bir petrol araması ithalatı davasındandır; üretime veya başka önlemlere taşınamaz.',
    gorusler: [['Gümrük idaresi', 'Bu davada, istisnanın yalnız gümrük vergisi ve ilave gümrük vergisi için olduğunu, dampinge karşı verginin ödeneceğini savundu.'], ['Danıştay', 'İstisnanın bu vergiyi de kapsadığını kabul etti; tahakkuk ve cezanın iptalini oyçokluğuyla onadı. Eşyanın Kanun kapsamında ithal edildiği tartışmasızdı ve eşya, Cumhurbaşkanının vergiye tabi tuttukları arasında değildi.']], dayanak: [['damping']] },
  { id: 'emy', ad: 'Ek mali yükümlülük', arama: 'belirsiz', uretim: 'belirsiz',
    metin: 'Kanun bu yükümlülüğü açıkça saymıyor. Aşağıdaki görüşler, ABD menşeli bazı ürünlere ilişkin 2018/11973 sayılı Karardaki yükümlülük için açılan bir petrol araması ithalatı davasındandır. O yükümlülük 22.09.2025’te 10435 sayılı Kararla kaldırıldı; sonuç üretime veya bugünkü yükümlülüklere taşınamaz.',
    gorusler: [['Gümrük idaresi', 'Bu davada, istisnanın o yükümlülüğü kapsamadığını savundu.'], ['Danıştay', 'İstisnanın o yükümlülüğü de kapsadığını kabul etti; ek tahakkuk ve cezanın iptalini, alt mahkemeden farklı gerekçeyle ve oyçokluğuyla onadı. Eşyanın Kanun kapsamında ithal edildiği tartışmasızdı ve eşya, Cumhurbaşkanının vergiye tabi tuttukları arasında değildi.']], dayanak: [['emy'], ['emyKalkti']] },
  { id: 'kkdf', ad: 'KKDF', arama: 'belirsiz', uretim: 'belirsiz', metin: 'Petrol ithalatı için genel bir istisna bulunamadı. Muaf sayma; ödeme şekline ve eşyanın kendi hükümlerine bak.',
    gorusler: [['Gelir İdaresi', '6491 m.13 KKDF’yi kapsamaz; görüş sorulan arama malzemesinin vadeli ithalinde kesinti yapılır. Üretim için görüş bulunamadı.']], dayanak: [['gib']] },
  { id: 'damga', ad: 'Damga vergisi ve harç', arama: 'alinmaz', uretim: 'alinmaz',
    metin: 'Gümrük vergisindeki şartlarla: bu ithalat için düzenlenen kâğıtlar damga vergisinden, yapılan işlemler harçtan istisnadır. Arama ve üretim sözleşmeleri için ayrı bir istisna var.', dayanak: [['kanun', 'm.13/1'], ['damga', '(2) sayılı tablo IV/42']] },
]);

/** Satırın seçilen günde geçerli hâli. */
export const satirGunde = (s, tarih) => s.once && tarih < s.once.gun ? { ...s, ...s.once } : s;
/** Bu kodda (altı hane) seçilen günde gösterilecek satırlar. */
export const petrolSatirlari = (onek, tarih) => SATIRLAR.filter(s => !s.yalniz || s.yalniz.some(o => onek.startsWith(o))).map(s => satirGunde(s, tarih));
/** Arama ile üretim: sonucu ayrılan satırlar ve ikisinde de aynı olanlar, sonuca göre toplu. Yeni hüküm içermez, satırlardan türer. */
export function petrolFarki(satirlar) {
  const ayni = new Map();
  for (const s of satirlar) if (s.arama === s.uretim) ayni.set(s.arama, [...(ayni.get(s.arama) ?? []), s.ad]);
  return { farkli: satirlar.filter(s => s.arama !== s.uretim), ayni: [...ayni] };
}

export const SARTLAR = Object.freeze([
  ['Kim', 'Petrol hakkı sahibi, temsilcisi ya da kabul edilmiş müteahhidi; petrol hakkı sahibi adına ithal eder.', [['kanun', 'm.13/1']]],
  ['Belge', '29.04.2016’dan beri 0867 kodlu elektronik İthal İzin Belgesi. 23 haneli belge ve satır numarası beyannamenin 44 no.lu kutusuna yazılır.', [['genelge']]],
  ['Muafiyet kodu', 'Bakanlığın listesinde PETR1 “ARAMA”, PETR2 “İŞLEM” adıyla geçer. İzin belgesindeki seçenekle nasıl eşleştiği resmî metinle doğrulanamadı; beyandan önce gümrük idaresine sor.', [['kodlar']]],
  ['Süre', 'İzin, verildiği yılın sonuna kadar geçerlidir.', [['yonetmelik', 'm.35/7']]],
  ['Kapsam dışı', 'İdari işlerin ve bina tesislerinin malzemesi gümrük vergisi istisnasına girmez.', [['kanun', 'm.13/1']]],
  ['Sonrası', 'Girişten 10 yıl geçmeden petrol dışı iş için devredilirse, devir günündeki hükümlere göre bütün vergiler alınır. Başka petrol hakkı sahibine devir izne bağlıdır.', [['kanun', 'm.13/3, m.13/4']]],
]);
