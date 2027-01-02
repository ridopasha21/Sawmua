// Mesleki yol. Yalnız dil öğretir; usul ve mevzuat bilgisi vermez. Terimler: WCO Glossary of International Customs Terms (Haziran 2024).
export default {
  id: 'm-1', aksan: 'gb',
  kaynak: [['WCO Glossary of International Customs Terms (2024): Traveller, Personal effects', 'https://www.wcoomd.org/en/topics/facilitation/instrument-and-tools/tools/glossary-of-international-customs-terms.aspx']],
  kelimeler: [
    ['customs', 'gümrük', 'ˈkʌstəmz', 'Customs is on the left.', 'Gümrük solda.', { b: ['customs officer (gümrük memuru)', 'customs office (gümrük idaresi)'], n: '“Custom” (tekil) gelenek demektir; gümrük anlamında hep -s ile yazılır.' }],
    ['passenger', 'yolcu', 'ˈpæsɪndʒə', 'The passengers are here.', 'Yolcular burada.', { e: ['traveller'], n: 'WCO belgelerinde “traveller” terimi kullanılır.' }],
    ['passport', 'pasaport', 'ˈpɑːspɔːt', 'Can I see your passport, please?', 'Pasaportunuzu görebilir miyim, lütfen?'],
    ['luggage', 'bagaj', 'ˈlʌɡɪdʒ', 'Is this your luggage?', 'Bu sizin bagajınız mı?', { e: ['baggage (Amerika; resmî metinler)'], n: 'Sayılmaz: “luggages” yok; “two pieces of luggage” ya da “two bags”.' }],
    ['suitcase', 'bavul', 'ˈsuːtkeɪs', 'Please open your suitcase.', 'Lütfen bavulunuzu açın.', { e: ['case'] }],
    ['flight', 'uçuş, uçak seferi', 'flaɪt', 'What is your flight number?', 'Uçuş numaranız ne?', { b: ['flight number (uçuş numarası)'] }],
    ['trip', 'yolculuk, gezi', 'trɪp', 'Is this a business trip?', 'Bu bir iş seyahati mi?', { b: ['business trip (iş seyahati)'] }],
    ['stay', 'kalmak', 'steɪ', 'Please stay with your luggage.', 'Lütfen bagajınızın yanında kalın.', { n: 'Ad olarak da kullanılır: Stay: five days (kalış: beş gün).' }],
    ['alone', 'yalnız, tek başına', 'əˈləʊn', 'Are you travelling alone?', 'Yalnız mı seyahat ediyorsunuz?'],
    ['wait', 'beklemek', 'weɪt', 'Please wait here.', 'Lütfen burada bekleyin.', { b: ['wait for me (beni bekleyin)'] }],
  ],
  dil: {
    konu: [
      { b: 'Kibar istek: Can I see …?', p: 'Belge isterken “Give me your passport” emir gibi duyulur. “Can I see your passport, please?” hem açık hem naziktir. Yönergede de “please” kullan: Please open your suitcase.', o: [['Can I see your passport, please?', 'Pasaportunuzu görebilir miyim, lütfen?'], ['Please wait here.', 'Lütfen burada bekleyin.'], ['This way, please.', 'Bu taraftan, lütfen.']], h: [['Show passport!', 'Can I see your passport, please?', 'Kısa emir kaba duyulur; aynı işi kibar soru görür.'], ['Open your suitcase, you.', 'Please open your suitcase, sir.', 'Hitap: sir (erkek), madam / ma’am (kadın).']] },
      { b: 'Nereden, nereye', p: '“Where are you from?” kişinin nereli olduğunu, “Where are you coming from?” yolculuğun nereden başladığını sorar. Karıştırırsan yolcu ülkesini söyler, sen uçuşu sormuş olursun.', o: [['Where are you coming from?', 'Nereden geliyorsunuz?'], ['From London.', 'Londra’dan.'], ['Where are you going?', 'Nereye gidiyorsunuz?'], ['To Ankara.', 'Ankara’ya.']] },
    ],
    alis: [
      { s: 'Belge istemenin en uygun yolu hangisi?', c: ['Can I see your passport, please?', 'Give passport.', 'You show me passport!'], a: 'Kibar soru + please. Öbürleri kaba ve dil bilgisi yönünden eksik.' },
      { s: 'Yolculuğun başladığı yeri soruyorsun: Where are you ___ from?', c: ['coming', 'come', 'going'], a: '“Where are you coming from?” yolculuğu sorar.' },
      { s: 'Please ___ your suitcase. (açmak)', d: ['open'], a: 'Yönerge: please + yalın fiil.' },
      { s: 'I have two ___.', c: ['bags', 'luggages', 'luggage'], a: '“Luggage” sayılmaz; iki çanta için “two bags” ya da “two pieces of luggage”.' },
      { s: '“Gümrük” hangisi?', c: ['customs', 'custom', 'costume'], a: 'Customs (sonu -s) gümrük; custom gelenek; costume kostüm.' },
    ],
  },
  telaffuz: { b: 'customs, luggage, suitcase', p: '“Customs” KAS-tımz gibi; “kostüm” değil. “Luggage” LA-gic, son hece kısa. “Suitcase” SUUT-keys; “ui” uzun u okunur. “Passenger” PE-sin-cı, vurgu başta.', cift: [['customs', 'costumes', 'gümrük / kostümler'], ['bag', 'back', 'çanta / sırt, arka']] },
  oku: {
    b: 'A passenger card', tur: 'Öğretim amaçlı, uydurma yolcu kartı', metin: ['Name: Helen Carter. Nationality: British. Flight: XY 1234, from London to Ankara. Trip: business. Stay: five days. Luggage: one suitcase and one handbag.', 'Helen Carter is a teacher from Leeds. This is her first trip to Türkiye. She is here for an English course for teachers. Her suitcase is blue and her handbag is brown. She is travelling with a colleague, but his flight is tomorrow. Her hotel is near the train station.'],
    tr: ['Ad: Helen Carter. Uyruk: İngiliz. Uçuş: XY 1234, Londra’dan Ankara’ya. Yolculuk: iş. Kalış: beş gün. Bagaj: bir bavul ve bir el çantası.', 'Helen Carter, Leeds’ten bir öğretmen. Bu, Türkiye’ye ilk yolculuğu. Öğretmenler için bir İngilizce kursu için burada. Bavulu mavi, el çantası kahverengi. Bir iş arkadaşıyla seyahat ediyor ama onun uçağı yarın. Oteli tren istasyonunun yakınında.'],
    soru: [
      { t: 'ayrinti', s: 'Yolcunun kaç parça bagajı var?', c: ['2', '1', '5'], a: 'Bir bavul ve bir el çantası. Beş, kalacağı gün sayısı.' },
      { t: 'ayrinti', s: 'Uçak nereden geliyor?', c: ['Londra', 'Leeds', 'Ankara'], a: 'Uçuş “from London to Ankara”. Leeds, yolcunun memleketi.' },
      { t: 'cikarim', s: 'Helen Carter bugün havaalanında yalnız mı?', c: ['Evet', 'Hayır', 'Yazmıyor'], a: 'İş arkadaşının uçağı yarın; bugün tek başına.' },
      { t: 'ayrinti', s: 'Yolculuğun amacı ne?', c: ['İş (bir kurs)', 'Tatil', 'Aile ziyareti'], a: 'Kartta “Trip: business”, metinde “for an English course for teachers”.' },
      { t: 'anlam', s: '“handbag” ne demek?', c: ['el çantası', 'sırt çantası', 'bavul'], a: 'Hand (el) + bag (çanta). Uçağa alınan bagaj ise “hand luggage”dır.' },
    ],
  },
  dinle: {
    b: 'Welcome to Türkiye', durum: 'Gümrük memuru bir yolcuyla konuşuyor. (Yalnız dil örneğidir.)', kisi: { A: ['Memur', 'gbe'], B: ['Yolcu', 'gbk'] },
    satir: [['A', 'Good morning, madam. Can I see your passport, please?', 'Günaydın, hanımefendi. Pasaportunuzu görebilir miyim, lütfen?'], ['B', 'Yes, of course. Here you are.', 'Evet, tabii. Buyurun.'], ['A', 'Thank you. Where are you coming from?', 'Teşekkürler. Nereden geliyorsunuz?'], ['B', 'From Madrid, but I’m from Mexico.', 'Madrid’den, ama Meksikalıyım.'], ['A', 'I see. Is this your suitcase?', 'Anlıyorum. Bu sizin bavulunuz mu?'], ['B', 'The black suitcase is mine. The red one isn’t.', 'Siyah bavul benim. Kırmızı olan değil.'], ['A', 'Are you travelling alone?', 'Yalnız mı seyahat ediyorsunuz?'], ['B', 'No, my husband is over there, with our son.', 'Hayır, eşim orada, oğlumuzla birlikte.'], ['A', 'Thank you. Please wait here for a minute.', 'Teşekkürler. Lütfen burada bir dakika bekleyin.']],
    soru: [
      { t: 'ayrinti', s: 'Uçak nereden geliyor?', c: ['Madrid', 'Meksika', 'Yazmıyor'], a: '“From Madrid, but I’m from Mexico.” Yolculuk Madrid’den, kişi Meksikalı.' },
      { t: 'ayrinti', s: 'Yolcunun bavulu ne renk?', c: ['Siyah', 'Kırmızı', 'İkisi de onun'], a: '“The black suitcase is mine. The red one isn’t.”' },
      { t: 'ayrinti', s: 'Yolcu kiminle seyahat ediyor?', c: ['Kocası ve oğluyla', 'Yalnız', 'İş arkadaşıyla'], a: '“My husband is over there, with our son.”' },
      { t: 'ayrinti', s: 'Memur son olarak ne istiyor?', c: ['Beklemesini', 'Bavulu açmasını', 'Kocasını çağırmasını'], a: '“Please wait here for a minute.”' },
    ],
    bosluk: [['Can I ___ your passport, please?', 'see'], ['Where are you ___ from?', 'coming'], ['Please ___ here for a minute.', 'wait']],
    dikte: ['Is this your suitcase?', 'Please wait here.'],
  },
  konus: {
    tekrar: ['Can I see your passport, please?', 'Where are you coming from?', 'Is this your luggage?', 'This way, please.'], odak: '“please” sözcüğünü sıcak bir tonla, sesi hafif yükselterek söyle; düz ve sert söylenirse emir gibi duyulur.',
    rol: { durum: 'Yolcuyu karşıla; pasaportunu iste, nereden geldiğini ve bagajını sor.', adim: [['Yolcu', 'Good evening.'], [null, 'Selam ver, pasaportunu iste.', ['Good evening. Can I see your passport, please?', 'Good evening, sir. Can I see your passport, please?']], ['Yolcu', 'Here you are.'], [null, 'Teşekkür et, yolculuğun nereden başladığını sor.', ['Thank you. Where are you coming from?']], ['Yolcu', 'From Berlin.'], [null, 'Kaç çantası olduğunu sor.', ['How many bags do you have?', 'How many suitcases do you have?']], ['Yolcu', 'Just this suitcase.'], [null, 'Teşekkür et, yolu göster.', ['Thank you. This way, please.', 'Thank you. Have a nice day.']]] },
    soru: [['A passenger doesn’t understand you. What do you say?', 'Yolcu seni anlamadı. Ne dersin?', ['Do you speak English? I can say it again slowly.', 'One moment, please.']], ['Describe your luggage for a trip.', 'Yolculukta yanına aldığın bagajı anlat.', ['I have one small suitcase. It is grey.']]],
    gorsel: { sahne: 'bavul', y: 'Bagajları say, renklerini söyle; sonra sahibini sormak için bir soru kur.', model: ['There are two suitcases and a handbag.', 'One suitcase is blue and one is red.', 'Is this your suitcase?'] },
  },
  yaz: {
    sirala: ['Where are you coming from?', 'Can I see your passport, please?'],
    cumle: [
      { s: 'Lütfen bavulunuzu açın.', d: ['Please open your suitcase.', 'Open your suitcase, please.', 'Can you open your suitcase, please?', 'Could you open your suitcase, please?', 'Could you please open your suitcase?'], a: '“Could you …?” en kibar biçimdir.' },
      { s: 'Bu sizin bagajınız mı?', d: ['Is this your luggage?', 'Is this your baggage?'], a: 'Luggage sayılmaz, tekil: is this.' },
      { s: 'Lütfen burada bekleyin.', d: ['Please wait here.', 'Wait here, please.', 'Could you wait here, please?'], a: 'Yalın fiil + please.' },
    ],
    gorev: { y: 'Uydurma bir yolcu için üç dört cümlelik kısa bir kart yaz: kim, nereden geliyor, kaç gün kalıyor, bagajı ne. Gerçek kişi bilgisi yazma.', enaz: 25, kalip: ['The passenger is …', 'He / She is coming from …', 'He / She has …'], gerek: [['yolcu', /\b(passenger|he|she|traveller)\b/i], ['nereden', /\bfrom\b/i], ['bagaj', /\b(luggage|baggage|suitcases?|bags?|handbag)\b/i], ['süre', /\b(day|days|week|weeks)\b/i]], kontrol: ['Kişi ve belge bilgisi uydurma.', 'luggage sözcüğüne -s koymadım.', 'he / his ya da she / her tutarlı.'], model: ['The passenger is Mr Weber. He is from Germany, and his flight is from Munich. He is here for four days. His luggage is one black suitcase and a small bag. He is travelling alone.', 'The passenger is Ms Silva. She is coming from Lisbon with her daughter. They are here for two weeks. They have three suitcases and two handbags.'] },
  },
};
