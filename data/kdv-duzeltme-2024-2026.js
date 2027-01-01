// 2024, 2025 ve 2026 KDV kayıtlarının düzeltmeleri (02.01.2027). Kaynak ve karşılaştırma: kaynak/2026/kdv-duzeltme-2024-2026.md.
// Satır biçimi data/ithalat-otv-kdv.js ile aynıdır. Üç yılın listesine de eklenir; 2027 kayıtları ayrı dosyalardadır.
const secim = (not, etiket) => Object.freeze({ secim: [{ oran: '10', etiket }, { oran: '20', etiket: 'Genel oran (başka indirim veya istisna yoksa)' }], not });
const ozel = mesaj => Object.freeze({ ozel: mesaj });

// Özelgedeki ürün %10 seçeneğinin dışında tutulur.
const KORD = Object.freeze({ secim: [{ oran: '10', etiket: '(II) 4 kapsamı doğrulanmış, özelgedeki ürün dışındaki mensucat' }, { oran: '20', etiket: 'Kauçuk emdirilmiş otomobil lastiği kord bezi veya genel oran' }],
  not: 'GİB, otomobil lastiğinde kullanılan, kauçuk lateksi emdirilmiş polyester ve naylon kord bezini 01.03.2017 tarihli özelgesinde (II) 4 kapsamında saymadı ve genel orana tabi tuttu (%20). %10 yalnız (II) 4 şartlarını karşıladığı ayrıca doğrulanan başka mensucat içindir.' });
const HURDA = 'KDV Kanunu m.16/1-a ve m.17/4-g · KDV Genel Uygulama Tebliği II/F-4.7.2';
const ISTISNA = 'Metal hurda ve atığın ithali KDV’den istisnadır. ', ELLE = ' KDV’yi elle girin.';

export const KDV_DUZELTME = Object.freeze([
  ['410390', secim('Keçi ve oğlak ham derisi %10 KDV kapsamındadır. Yemen, Moğolistan ve Tibet keçi ve oğlakları ile diğer hayvanların ham derileri hariçtir.', 'Hariç tutulmayan keçi veya oğlak derisi'), '(II) 2'],
  ['420292150000', '20', 'm.1/1-a · KDV Sirküleri/60 5.8.6: müzik aleti mahfazaları hariç'],
  ['550340000011', '20', 'm.1/1-a · GİB özelgesi 30.05.2022, E-39044742-130-584658'],
  ['590210100000 590220100000', KORD, '(II) 4 · GİB özelgesi 01.03.2017, 39044742-130-59466'],
  // Hurdada indirimli oran değil istisna vardır: oran seçeneği sunulmaz, %0 da yazılmaz.
  ['7204 7404 7503 7602 7802 7902 8002 810197 810297 810330 810420 810530 810610100012 810610100013 810690100012 810690100013 810830 810931 810939 811020 811100190000 811213 811222 811231000012 811241100000 811252 811261 811292210000 811300400000',
    ozel(ISTISNA + 'Eşya hurda veya atık niteliğinde değilse ya da istisnadan vazgeçilmişse genel oran %20 uygulanır.' + ELLE), HURDA],
  ['810430', ozel(ISTISNA + 'Kalibrelenmiş torna döküntüsü ve granülün hurda niteliğini doğrulayın; hurda değilse genel oran %20 uygulanır.' + ELLE), HURDA],
  ['720450', '20', 'm.1/1-a · KDV Genel Uygulama Tebliği II/F-4.7.2: hurda metalden elde edilen külçenin ithali istisna değildir'],
  ['8549', ozel(ISTISNA + 'GİB, 30.04.2026 tarihli özelgesinde altın, gümüş, paladyum ve bakır içeren ve bu maddeleri ayrıştırılamayan hurda baskı devre kartını istisna dışında saydı. Bu görüş önceki tarihler için yalnız yorum örneğidir, esas olan işlem tarihindeki kanun hükmüdür. Eşyanın niteliğini doğrulayın; istisna yoksa genel oran %20 uygulanır.' + ELLE), HURDA + ' · GİB özelgesi 30.04.2026, E-84974990-130-262001'],
]);
