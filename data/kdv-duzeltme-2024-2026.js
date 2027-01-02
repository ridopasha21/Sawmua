// 2024, 2025 ve 2026 KDV kayıtlarının düzeltmeleri (02.01.2027). Kaynak ve karşılaştırma: kaynak/2026/kdv-duzeltme-2024-2026.md.
// Satır biçimi data/ithalat-otv-kdv.js ile aynıdır. Üç yılın listesine de eklenir; 2027 kayıtları ayrı dosyalardadır.
const secim = (not, etiket) => Object.freeze({ secim: [{ oran: '10', etiket }, { oran: '20', etiket: 'Genel oran (başka indirim veya istisna yoksa)' }], not });
const ozel = mesaj => Object.freeze({ ozel: mesaj });

// Özelgedeki ürün %10 seçeneğinin dışında tutulur.
const KORD = Object.freeze({ secim: [{ oran: '10', etiket: '(II) 4 kapsamı doğrulanmış, özelgedeki ürün dışındaki mensucat' }, { oran: '20', etiket: 'Kauçuk emdirilmiş otomobil lastiği kord bezi veya genel oran' }],
  not: 'GİB, otomobil lastiğinde kullanılan, kauçuk lateksi emdirilmiş kord bezini 01.03.2017 tarihli özelgesinde (II) 4 kapsamında saymadı ve genel orana tabi tuttu (%20). %10 yalnız (II) 4 şartlarını karşıladığı ayrıca doğrulanan başka mensucat içindir.' });
const HURDA = 'KDV Kanunu m.16/1-a ve m.17/4-g · KDV Genel Uygulama Tebliği II/F-4.7.2';
const KANUN = 'KDV Kanunu m.16/1-a ve m.17/4-g';
const CURUF = KANUN + ' · KDV Genel Uygulama Tebliği I/C-2.1.3.3.3.2';
const ISTISNA = 'Metal hurda ve atığın ithali KDV’den istisnadır. ', ELLE = ' KDV’yi elle girin.';
const CURUF_NOT = 'Metal cürufu “hurda metal” sayılır, metal hurda ve atığın ithali KDV’den istisnadır. ';
const DEMIR_SON = 'Bu nitelik yoksa, işlem sonucunda hurda/atık niteliğini kaybedip mamul niteliğinde hammaddeye dönüşmüşse ya da istisnadan vazgeçilmişse genel oran %20 uygulanır.';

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
  // Plastik, kauçuk, kâğıt, cam ve kıymetli metal hurdası. Kaynak ve karşılaştırma: kaynak/2026/kdv-hurda-2024-2026.md.
  ['3915', ozel('Plastik hurda ve atığın ithali KDV’den istisnadır. GİB, 39.15 pozisyonunu bu kapsamda saydı. Eşya işlenip hurda niteliğini kaybetmişse (ör. granül) ya da istisnadan vazgeçilmişse genel oran %20 uygulanır.' + ELLE), KANUN + ' · GİB özelgesi 26.12.2013, 45404237-130-338'],
  ['400400000019', ozel('Lastik ve kauçuk hurda ve atığının ithali KDV’den istisnadır. Eşya hurda veya atık niteliğinde değilse ya da istisnadan vazgeçilmişse genel oran %20 uygulanır.' + ELLE), KANUN],
  ['400400000013', ozel('Lastik ve kauçuk hurda ve atığının ithali KDV’den istisnadır. İşlem sonucunda hurda niteliğini kaybedip mamul niteliğinde hammaddeye dönüşmüş toz ve granülde ya da istisnadan vazgeçilmişse genel oran %20 uygulanır. Hurdanın yalnız boyutunun küçültülmesi istisnayı kaldırmaz.' + ELLE), KANUN + ' · KDV Genel Uygulama Tebliği I/C-2.1.3.3.4'],
  ['4707', ozel('Kâğıt ve karton hurda ve atığının ithali KDV’den istisnadır. GİB ayıklanmış hurda kâğıdı da bu kapsamda saydı. Eşya hurda veya atık niteliğinde değilse ya da istisnadan vazgeçilmişse genel oran %20 uygulanır.' + ELLE), KANUN + ' · GİB özelgesi 21.11.2011, 2010-701-53-95'],
  // Külçe cam (7001.00.91 ve .99) hurda değildir, genel oranda kalır.
  ['700100100000', ozel('Cam hurda ve atığının ithali KDV’den istisnadır. İşlem sonucunda hurda niteliğini kaybedip hammaddeye dönüşmüş camda ya da istisnadan vazgeçilmişse genel oran %20 uygulanır.' + ELLE), KANUN + ' · GİB özelgesi 23.09.2024, E-36062021-130-107581'],
  ['7112', ozel('Metal hurda ve atığın ithali KDV’den istisnadır. Bu pozisyon için ayrı bir GİB görüşü bulunamadı. Kül, karışık atık ve ayrıştırılamayan maddelerde istisna uygulanmayabilir; eşyanın niteliğini doğrulayın. İstisna yoksa ya da istisnadan vazgeçilmişse oran ile matrah ayrı incelenir: genel oran %20’dir; külçe bedeli kendiliğinden düşülmez, ziynet, sikke veya gümüş eşya için özel matrah koşullarını kontrol edin.' + ELLE), HURDA + ' · özel matrah için m.23/e ve KDV Genel Uygulama Tebliği III/A-4.2'],
  // 26.20 · metal içeren cüruf, kül ve kalıntı. Kaynak ve karşılaştırma: kaynak/2026/kdv-2620-2024-2026.md.
  ['262019000000', ozel('GİB, başlıca muhtevası çinko olan bu cüruf, kül ve kalıntıların ithalini, hangi işlemle elde edildiğine bakmadan KDV’den istisna saydı. Eşya işlem sonrası artık atık niteliğinde değilse GTİP’i ve istisna koşullarını yeniden belirleyin; yalnız işlem türüne bakarak %20 uygulanmaz. İstisnadan vazgeçilmişse genel oran %20’dir.' + ELLE), CURUF + ' · GİB özelgesi 08.04.2014, 84974990-130-336'],
  ['2620', ozel('Metal cürufu “hurda metal” sayılır, metal hurda ve atığın ithali KDV’den istisnadır. Kül, tortu ve diğer kalıntıda bu GTİP için ayrı bir GİB görüşü bulunamadı; eşyanın metal atığı niteliğini doğrulayın. Bu nitelik yoksa, işlem sonucunda hurda/atık niteliğini kaybedip mamul niteliğinde hammaddeye dönüşmüşse ya da istisnadan vazgeçilmişse genel oran %20 uygulanır.' + ELLE), CURUF],
  // 26.18 ve 26.19 · demir-çelik cürufu, tufal ve döküntü. Kaynak ve karşılaştırma: kaynak/2026/kdv-2618-2619-2024-2026.md.
  ['261800000000', ozel(CURUF_NOT + 'Granüle cürufta bu GTİP için ayrı bir GİB görüşü bulunamadı; eşyanın metal atığı niteliğini ve granülasyonla mamul hammaddeye dönüşüp dönüşmediğini doğrulayın. Granülasyon tek başına istisnayı kaldırmaz. ' + DEMIR_SON + ELLE), CURUF],
  ['261900970011 261900970012', ozel(CURUF_NOT + 'Bu GTİP için ayrı bir GİB görüşü bulunamadı; eşyanın metal atığı niteliğini doğrulayın. ' + DEMIR_SON + ELLE), CURUF + ' · yorum için GİB özelgesi 08.09.2025, E-88033016-010.99[2025]-104223'],
  ['2619', ozel('Metal hurda ve atığın ithali KDV’den istisnadır. Tebliğ, imalat sırasında çıkan metal kırpıntı, döküntü ve talaşı ve metal cürufunu bu kapsamda sayar. Tufal ve tozu adıyla anmaz, bu GTİP için ayrı bir GİB görüşü de bulunamadı; eşyanın metal döküntüsü veya atığı niteliğini doğrulayın. ' + DEMIR_SON + ELLE), CURUF + ' ve II/F-4.7.2'],
  // 23. fasıl · yem istisnası (m.13/ı). Kaynak ve karşılaştırma: kaynak/2026/kdv-yem-2024-2026.md.
  ['230310 230330', '20', 'm.1/1-a · KDV Kanunu m.13/ı bu kodu yem istisnasından adıyla çıkarır · GİB özelgesi 29.03.2017, 84412373-130[KDV 13/ı Md.]-30'],
  ['2307', '20', 'm.1/1-a · şarap tortusu ve ham tartar KDV Kanunu m.13/ı’da adıyla sayılmaz'],
  ['230690110000 230690190000', Object.freeze({ secim: [{ oran: '1', etiket: 'Zeytin küspesi, m.13/ı yem istisnası yoksa' }], not: 'Zeytin küspesi (I) A/19’da %1 KDV kapsamındadır. Hayvan yemi olarak ithal edilen küspe ise KDV’den istisnadır; istisna koşullarını doğrulayın.' }), '(I) A/19, dipnot 51 · KDV Kanunu m.13/ı'],
  ['230990', ozel('Fenni karma yem KDV Kanunu m.13/ı ile istisnadır. Hayvana doğrudan yedirilmeyen premiks ile flake 01.02.2026’dan itibaren karma yem sayılmaz ve istisna dışındadır; bu tarihten sonraki ithalatta genel oran %20 uygulanır. Daha önceki işlemde o tarihte geçerli hükmü doğrulayın. Küspe ve benzeri yemde istisna koşullarını ayrıca kontrol edin.' + ELLE), 'KDV Kanunu m.13/ı · KDV Genel Uygulama Tebliği II/B-11.3; 57 seri no.lu Tebliğ m.1 ve m.9 (RG 31.01.2026, 33154)'],
]);
