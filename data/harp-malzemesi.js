// MSB’nin 5201 sayılı Kanun m.4 listesi (2026 Yılı Kontrole Tâbi Malzeme Listesi, RG 30.06.2026/33296) ve Karar 11068 (RG 17.03.2026/33199).
// Liste GTİP yazmaz. Kodlar cetveldeki eşya adından bulundu; resmî eşleştirme değildir, hepsi “Doğrulanmadı” görünür. Dayanak: kaynak/ihracat-harp-malzemesi.md
export const MSB_LISTE_URL = 'https://www.resmigazete.gov.tr/eskiler/2026/06/20260630-2.htm';
export const KARAR_11068_URL = 'https://www.resmigazete.gov.tr/eskiler/2026/03/20260317-7.pdf';
export const MSB_KAYNAK = [['MSB listesi 2026 (RG 30.06.2026/33296)', MSB_LISTE_URL]];

/** [kodlar, listedeki bent, listedeki eşya ve sınırı] */
export const harp = [
  [['8710'], 'b/1–4', 'tanklar, zırhlı muharebe araçları ve personel taşıyıcıları, bunlara takılan zırh, kule ve namlular'],
  [['890610'], 'f/1', 'her tür ve sınıftaki savaş gemileri ve platformlar'],
  [['9301'], 'a/2–5', 'makineli ve keskin nişancı tüfekleri gibi yivli setli tüfekler, bombaatarlar, havanlar, toplar ve obüsler'],
  [['9302'], 'a/1', 'her çap ve model ateşli yivli setli tabanca'],
  [['930330'], 'a/2', 'yivli setli av tüfekleri; spor amaçlı ve nişancılık eğitiminde kullanılan tüfekler hariç'],
  [['930510'], 'a/1', 'tabancanın ana parçaları (susturucu, gövde, sürgü, namlu, mekanizma, tetik tertibatı) ve ateşleme iğnesi, tırnak gibi balistik önemi olan parçaları'],
  [['930520'], 'a/2', 'yivli setli tüfeğin ana parçaları ve balistik önemi olan parçaları; yivsiz av tüfeği, spor ve eğitim tüfeği parçaları ile yivli av tüfeği şarjörü hariç'],
  [['930591'], 'a/2–5', 'harp silahlarının ana parçaları (namlu, kama, mekanizma, tetik tertibatı, ateşleme iğnesi)'],
  [['930630101000', '930630109000', '930630300000', '930630900090'], 'c/1', 'listedeki silahların mühimmatı ve ana parçaları (kovan, çekirdek, kapsül, sevk maddesi); kurusıkı ve yivsiz av tüfeği fişekleri hariç'],
  [['930690100000'], 'c/1, 2, 6, 8 ve ç/1', 'mühimmat, tapa, bomba, mayın, dolanan mühimmat, roket, füze ve torpidolar ile ana parçaları'],
  [['360100000012', '360100000019'], 'c/1', 'topçu, hafif silah ve özel amaçlı sevk barutları; kara barut hariç'],
  [['3602'], 'c/3', 'askerî amaçlı kullanılan patlayıcılar ve karışımları'],
  [['3603'], 'c/3 ve 4', 'askerî amaçlı fitil, infilak fitili, kapsül, ateşleyici madde ve elektrikli infilak ettirici madde'],
  [['360490000011', '360490000013', '360490000019'], 'c/4', 'askerî maksatlı işaret fişeği, sis işareti, sis bombası ve piroteknik cihaz'],
  [['290420000023'], 'c/3', 'askerî amaçlı kullanılan trinitrotoluen (TNT)'],
  [['292090701915'], 'c/3', 'askerî amaçlı kullanılan pentaeritritol tetranitrat (PETN)'],
  [['292090701113', '292090701914'], 'c/7', 'askerî amaç için kullanılan nitrogliserin'],
  [['292990900022'], 'c/7', 'askerî amaç için kullanılan nitroguanidin'],
  [['391220'], 'c/7', 'askerî amaç için kullanılan nitroselüloz'],
  [['880400000000'], 'e/9', 'askerî kullanım için tasarlanmış ya da düzenlenmiş paraşüt ve yamaç paraşütü'],
  [['902000100000'], 'd/2', 'askerî amaçla kullanılan kimyasal, biyolojik, radyolojik ve nükleer koruyucu maske, süzgeç ve filtre'],
];
