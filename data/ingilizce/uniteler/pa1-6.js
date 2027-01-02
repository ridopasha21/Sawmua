export default {
  id: 'pa1-6', aksan: 'us',
  kelimeler: [
    ['time', 'zaman, saat', 'taɪm', 'What time is it?', 'Saat kaç?', { b: ['on time (zamanında)'] }],
    ['day', 'gün', 'deɪ', 'Monday is the first day.', 'Pazartesi ilk gündür.', { b: ['every day (her gün)'] }],
    ['today', 'bugün', 'təˈdeɪ', 'Today is Friday.', 'Bugün cuma.'],
    ['tomorrow', 'yarın', 'təˈmɒrəʊ', 'See you tomorrow at nine.', 'Yarın dokuzda görüşürüz.'],
    ['Monday', 'pazartesi', 'ˈmʌndeɪ', 'The bank is open on Monday.', 'Banka pazartesi açık.', { n: 'Günler büyük harfle yazılır ve “on” ile kullanılır.' }],
    ['Sunday', 'pazar', 'ˈsʌndeɪ', 'We are closed on Sunday.', 'Pazar günü kapalıyız.'],
    ['open', 'açık; açmak', 'ˈəʊpən', 'The office is open.', 'Ofis açık.', { e: [], b: ['opening hours (açılış saatleri)'] }],
    ['closed', 'kapalı', 'kləʊzd', 'The door is closed.', 'Kapı kapalı.', { n: 'Zıddı: open.' }],
    ['office', 'ofis, büro', 'ˈɒfɪs', 'My office is in room six.', 'Ofisim altı numaralı odada.'],
    ['from … to', '-den … -e kadar', 'frɒm tuː', 'We are open from nine to five.', 'Dokuzdan beşe kadar açığız.'],
  ],
  dil: {
    konu: [
      { b: 'Saat kaç?', p: 'Saati “It’s” ile söylersin. Tam saatte “o’clock” eklenebilir. Dakikayı sayı olarak okumak yeterlidir: 9.30 → nine thirty.', o: [['What time is it?', 'Saat kaç?'], ['It’s ten o’clock.', 'Saat on.'], ['It’s nine thirty.', 'Saat dokuz buçuk.']], h: [['It’s nine thirty o’clock.', 'It’s nine thirty.', '“O’clock” yalnız tam saatte söylenir.'], ['Clock is ten.', 'It’s ten o’clock.', 'Cümle “It’s” ile başlar.']] },
      { b: 'at ve on', p: 'Saatin önünde “at”, günün önünde “on” kullanılır. Türkçedeki “-de” ikisini de karşılar; İngilizcede ayrı sözcüktür.', o: [['at ten o’clock', 'saat onda'], ['on Monday', 'pazartesi günü'], ['on Monday at ten', 'pazartesi saat onda']], h: [['in Monday', 'on Monday', 'Günlerle “on”.'], ['on ten o’clock', 'at ten o’clock', 'Saatlerle “at”.']] },
      { b: '20’den 100’e', p: 'twenty, thirty, forty, fifty, sixty, seventy, eighty, ninety, a hundred. Aradaki sayılar tireyle yazılır: twenty-one. “Forty” sözcüğünde “u” yoktur.', o: [['forty-five', '45'], ['a hundred', '100']] },
    ],
    alis: [
      { s: 'See you ___ Monday.', c: ['on', 'at', 'in'], a: 'Gün adlarıyla “on”.' },
      { s: 'The office is open ___ nine o’clock.', c: ['at', 'on', 'from to'], a: 'Saatle “at”.' },
      { s: '8.30 nasıl söylenir?', c: ['eight thirty', 'eight thirteen', 'eight thirty o’clock'], a: 'Otuz “thirty”dir; “o’clock” yalnız tam saatte söylenir.' },
      { s: 'We are open from nine ___ five.', d: ['to'], a: '“From … to …” kalıbı başlangıç ve bitişi verir.' },
      { s: 'Pazartesiden sonraki gün hangisi?', c: ['Tuesday', 'Thursday', 'Sunday'], a: 'Sıra: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.' },
    ],
  },
  telaffuz: { b: 'thirteen mi, thirty mi?', p: '13, 14, 15 … sözcüklerinde son hece uzundur: thir-TEEN. 30, 40, 50 … sözcüklerinde ilk hece vurguludur: THIR-ty. Gün adlarında da vurgu hep ilk hecededir: MON-day.', cift: [['fifteen', 'fifty', '15 / 50'], ['sixteen', 'sixty', '16 / 60']], gunler: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
  oku: {
    b: 'Signs on the door', tur: 'Kapı yazısı', metin: ['CITY OFFICE. Open: Monday to Friday, 9.00 to 17.00. Saturday: 10.00 to 13.00. Sunday: closed.', 'Sorry! The office is closed today. We are open tomorrow at 9 o’clock. Thank you.'],
    tr: ['ŞEHİR OFİSİ. Açık: Pazartesiden cumaya 9.00–17.00. Cumartesi: 10.00–13.00. Pazar: kapalı.', 'Özür dileriz! Ofis bugün kapalı. Yarın saat 9’da açığız. Teşekkürler.'],
    soru: [
      { t: 'ayrinti', s: 'Ofis hangi gün hiç açılmıyor?', c: ['Pazar', 'Cumartesi', 'Pazartesi'], a: '“Sunday: closed.” Cumartesi yarım gün açık.' },
      { t: 'ayrinti', s: 'Cumartesi saat 15.00’te gittin. Ofis açık mı?', c: ['Hayır', 'Evet', 'Yazmıyor'], a: 'Cumartesi 13.00’te kapanıyor.' },
      { t: 'anlam', s: '“Monday to Friday” ne demek?', c: ['Pazartesiden cumaya kadar her gün', 'Yalnız pazartesi ve cuma', 'Pazartesi ya da cuma'], a: '“To” burada “-e kadar” demektir; aradaki günler de içindedir.' },
      { t: 'ayrinti', s: 'İkinci yazı ne diyor?', c: ['Bugün kapalıyız, yarın açığız', 'Bugün açığız, yarın kapalıyız', 'Artık hiç açılmayacağız'], a: '“Closed today … open tomorrow at 9 o’clock.”' },
    ],
  },
  dinle: {
    b: 'What time?', durum: 'Bir kişi, ofisin açık olup olmadığını telefonda soruyor.', kisi: { A: ['Görevli', 'usk'], B: ['David', 'use'] },
    satir: [['A', 'Good morning. City Office.', 'Günaydın. Şehir Ofisi.'], ['B', 'Good morning. Are you open today?', 'Günaydın. Bugün açık mısınız?'], ['A', 'Yes, we are open from nine to five.', 'Evet, dokuzdan beşe kadar açığız.'], ['B', 'And on Saturday?', 'Peki, cumartesi?'], ['A', 'On Saturday, from ten to one.', 'Cumartesi ondan bire kadar.'], ['B', 'Thank you. See you on Saturday at ten thirty.', 'Teşekkürler. Cumartesi on buçukta görüşürüz.']],
    soru: [
      { t: 'ayrinti', s: 'Ofis bugün kaçta kapanıyor?', c: ['5’te', '9’da', '1’de'], a: '“From nine to five.” İkinci saat kapanıştır.' },
      { t: 'ayrinti', s: 'David ne zaman gidecek?', c: ['Cumartesi 10.30', 'Bugün 9.00', 'Cumartesi 1.00'], a: '“See you on Saturday at ten thirty.”' },
      { t: 'ana', s: 'David neden arıyor?', c: ['Açılış saatini öğrenmek için', 'Randevusunu iptal etmek için', 'Adres sormak için'], a: 'İki sorusu da ofisin açık olduğu zamanla ilgili.' },
    ],
    bosluk: [['We are ___ from nine to five.', 'open'], ['On Saturday, from ten to ___.', 'one'], ['See you ___ Saturday at ten thirty.', 'on']],
    dikte: ['What time is it?', 'We are closed on Sunday.'],
  },
  konus: {
    tekrar: ['What time is it?', 'It’s nine thirty.', 'We are open from nine to five.', 'See you on Monday at ten.'], odak: '“thirty” ve “thirteen” farkını vurguyla göster: THIR-ty, thir-TEEN.',
    rol: { durum: 'Ofiste telefona bakıyorsun. Ofis hafta içi 9–17 açık, pazar kapalı.', adim: [['Arayan', 'Good morning. Are you open today?'], [null, 'Evet de, saatleri söyle.', ['Yes, we are open from nine to five.', 'Yes. We are open from 9 to 5.']], ['Arayan', 'And on Sunday?'], [null, 'Özür dile, pazar kapalı olduğunuzu söyle.', ['Sorry, we are closed on Sunday.', 'No, sorry. We are closed on Sunday.']], ['Arayan', 'OK. See you tomorrow at ten.'], [null, 'Teşekkür et ve vedalaş.', ['Thank you. See you tomorrow.', 'Thank you. Goodbye.']]] },
    soru: [['What time is it now?', 'Şu an saat kaç?', ['It’s three o’clock.', 'It’s ten thirty.']], ['What day is it today?', 'Bugün günlerden ne?', ['It’s Saturday.', 'Today is Saturday.']]],
    gorsel: { sahne: 'saat', y: 'Üç saati sırayla söyle.', model: ['It’s three o’clock.', 'It’s nine thirty.', 'It’s six o’clock.'] },
  },
  yaz: {
    sirala: ['We are open on Saturday.', 'The office is closed today.'],
    cumle: [
      { s: 'Saat on.', d: ['It’s ten o’clock.', 'It is ten o’clock.', 'It’s ten.', 'It is ten.', 'It’s 10 o’clock.', 'It is 10 o’clock.'], a: 'Cümle “It’s” ile başlar.' },
      { s: 'Pazartesi saat dokuzda görüşürüz.', d: ['See you on Monday at nine.', 'See you on Monday at nine o’clock.', 'See you at nine on Monday.', 'See you at nine o’clock on Monday.', 'See you on Monday at 9.'], a: 'Günle “on”, saatle “at”. Sıra değişebilir.' },
      { s: 'Pazar günü kapalıyız.', d: ['We are closed on Sunday.', 'We’re closed on Sunday.', 'We are closed on Sundays.', 'We’re closed on Sundays.', 'On Sunday we are closed.'], a: 'Her pazar demek istersen “on Sundays” de doğrudur.' },
    ],
    gorev: { y: 'Bir ofis ya da dükkân için kapı yazısı hazırla: açık olduğun günler, saatler ve kapalı gün.', enaz: 10, kalip: ['We are open from … to …', 'We are closed on …'], gerek: [['açık saatler', /\bopen\b/i], ['from … to', /\bfrom\b.+\bto\b|\d.+\bto\b/i], ['kapalı gün', /\bclosed\b/i]], kontrol: ['Gün adları büyük harfle başlıyor.', 'Günün önünde on var.', 'Saatleri from … to ile yazdım.'], model: ['We are open from Monday to Saturday, from nine to six. We are closed on Sunday. Thank you.', 'Open: Monday to Friday, from 8.00 to 16.00. We are closed on Saturday and Sunday.'] },
  },
};
