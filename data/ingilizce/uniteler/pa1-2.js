export default {
  id: 'pa1-2', aksan: 'us',
  kelimeler: [
    ['hello', 'merhaba', 'həˈləʊ', 'Hello, Anna.', 'Merhaba, Anna.', { e: ['hi'], n: '“Hi” daha samimidir; “hello” her yerde kullanılır.' }],
    ['good morning', 'günaydın', 'ˌɡʊd ˈmɔːnɪŋ', 'Good morning, Mr Hill.', 'Günaydın, Bay Hill.', { n: 'Öğlene kadar kullanılır.' }],
    ['good afternoon', 'iyi günler (öğleden sonra)', 'ˌɡʊd ˌɑːftəˈnuːn', 'Good afternoon, everyone.', 'Herkese iyi günler.', { n: 'Öğleden akşama kadar selam vermek içindir.' }],
    ['good evening', 'iyi akşamlar', 'ˌɡʊd ˈiːvnɪŋ', 'Good evening. Welcome.', 'İyi akşamlar. Hoş geldiniz.', { n: 'Akşam karşılaşınca söylenir.' }],
    ['good night', 'iyi geceler', 'ˌɡʊd ˈnaɪt', 'Good night. See you tomorrow.', 'İyi geceler. Yarın görüşürüz.', { n: 'Selam değil, vedadır: ayrılırken ya da yatarken söylenir.' }],
    ['goodbye', 'hoşça kal', 'ˌɡʊdˈbaɪ', 'Goodbye, Tom.', 'Hoşça kal, Tom.', { e: ['bye'], b: ['See you. (Görüşürüz.)'] }],
    ['thank you', 'teşekkür ederim', 'ˈθæŋk juː', 'Thank you very much.', 'Çok teşekkür ederim.', { e: ['thanks'], b: ['You’re welcome. (Rica ederim.)'] }],
    ['sorry', 'özür dilerim; pardon', 'ˈsɒri', 'Sorry, I am late.', 'Özür dilerim, geciktim.', { n: 'Kusurdan sonra söylenir.' }],
    ['excuse me', 'affedersiniz, bakar mısınız', 'ɪkˈskjuːz miː', 'Excuse me. What is your name?', 'Affedersiniz. Adınız ne?', { n: 'Dikkat çekmek ya da yol istemek için, baştan söylenir.' }],
    ['fine', 'iyi', 'faɪn', 'I’m fine, thank you.', 'İyiyim, teşekkür ederim.', { e: ['good', 'well', 'OK'] }],
  ],
  dil: {
    konu: [
      { b: 'Nasılsın? – İyiyim.', p: '“How are you?” sorusu kalıptır, bütün olarak öğren. Cevapta kısa konuş ve soruyu geri ver: “And you?”', o: [['How are you?', 'Nasılsın? / Nasılsınız?'], ['I’m fine, thank you. And you?', 'İyiyim, teşekkür ederim. Ya sen?'], ['I’m good, thanks.', 'İyiyim, sağ ol. (Amerika’da yaygın)']], h: [['How you are?', 'How are you?', 'Soruda “are”, “you”dan önce gelir.']] },
      { b: 'sorry ve excuse me', p: 'İkisi de “affedersiniz” diye çevrilebilir ama yerleri ayrıdır. Birini rahatsız etmeden önce “Excuse me”, bir kusurdan sonra “Sorry” dersin.', o: [['Excuse me. Are you Tom?', 'Affedersiniz. Siz Tom musunuz?'], ['Sorry, I’m late.', 'Özür dilerim, geciktim.']], h: [['Good night! (bir akşam selam verirken)', 'Good evening!', '“Good night” yalnız ayrılırken söylenir.']] },
    ],
    alis: [
      { s: 'How ___ you?', c: ['are', 'is', 'am'], a: '“You” ile her zaman “are” kullanılır.' },
      { s: 'Saat 09.00. Ne dersin?', c: ['Good morning.', 'Good night.', 'Good evening.'], a: 'Öğlene kadar “Good morning” denir.' },
      { s: 'Birine yanlışlıkla çarptın. Ne dersin?', c: ['Sorry!', 'Excuse me?', 'Fine!'], a: 'Kusurdan sonra “Sorry” denir. “Excuse me” dikkat çekmek ya da geçmek içindir.' },
      { s: '– Thank you. – You’re ___.', d: ['welcome'], a: '“You’re welcome” kalıbı, “rica ederim” demektir.' },
      { s: 'Gece 23.00, işten ayrılıyorsun. Ne dersin?', c: ['Good night.', 'Good evening.', 'Good afternoon.'], a: '“Good night” geceleyin veda sözüdür.' },
    ],
  },
  telaffuz: { b: 'th sesi: thank you, this', p: 'Türkçede bu ses yoktur. Dilinin ucunu üst dişlerine hafifçe değdir ve hava üfle. “thank” sözcüğünde ses titreşimsizdir /θ/; “this” sözcüğünde titreşimlidir /ð/. “Tenk yu” ya da “dis” yine anlaşılır, ama dil ucunu dişe götürmek farkı kapatır.', cift: [['thank', 'tank', 'teşekkür etmek / depo'], ['three', 'tree', 'üç / ağaç']] },
  oku: {
    b: 'Three short messages', tur: 'Mesajlaşma', metin: ['Good morning, Selin. How are you? – Tom', 'Hello, Tom. I’m fine, thank you. And you? – Selin', 'I’m fine, thanks. Sorry, I am late today. See you! – Tom'],
    tr: ['Günaydın, Selin. Nasılsın?', 'Merhaba, Tom. İyiyim, teşekkür ederim. Ya sen?', 'İyiyim, sağ ol. Özür dilerim, bugün geciktim. Görüşürüz!'],
    soru: [
      { t: 'ayrinti', s: 'Mesajlar günün hangi saatinde başlıyor?', c: ['Sabah', 'Akşam', 'Gece'], a: 'İlk mesaj “Good morning” ile başlıyor.' },
      { t: 'ayrinti', s: 'Selin nasıl?', c: ['İyi', 'Hasta', 'Geç kalmış'], a: 'Selin “I’m fine” yazıyor. Geciken kişi Tom.' },
      { t: 'ayrinti', s: 'Tom neden özür diliyor?', c: ['Geciktiği için', 'Selin’i tanımadığı için', 'Gelmeyeceği için'], a: '“Sorry, I am late today.” Late, geç kalmış demektir.' },
      { t: 'anlam', s: '“See you!” burada ne anlama geliyor?', c: ['Görüşürüz', 'Seni gördüm', 'Bak'], a: 'Sözcük sözcük “seni görürüm” olsa da veda kalıbıdır: görüşürüz.' },
    ],
  },
  dinle: {
    b: 'Morning at work', durum: 'İki iş arkadaşı sabah girişte karşılaşıyor.', kisi: { A: ['Anna', 'usk'], B: ['David', 'use'] },
    satir: [['A', 'Good morning, David.', 'Günaydın, David.'], ['B', 'Good morning, Anna. How are you?', 'Günaydın, Anna. Nasılsın?'], ['A', 'I’m fine, thank you. And you?', 'İyiyim, teşekkür ederim. Ya sen?'], ['B', 'I’m good, thanks. Sorry, I’m late.', 'İyiyim, sağ ol. Özür dilerim, geciktim.'], ['A', 'No problem. See you!', 'Sorun değil. Görüşürüz!'], ['B', 'Bye!', 'Hoşça kal!']],
    soru: [
      { t: 'ayrinti', s: 'Kim gecikmiş?', c: ['David', 'Anna', 'İkisi de'], a: '“Sorry, I’m late” diyen ikinci ses, David.' },
      { t: 'ayrinti', s: 'Anna, David’in özrüne ne diyor?', c: ['No problem.', 'Thank you.', 'Good night.'], a: '“No problem” sorun değil demektir.' },
      { t: 'ana', s: 'Bu konuşma ne?', c: ['Kısa bir sabah selamlaşması', 'Bir tanışma', 'Bir telefon görüşmesi'], a: 'Birbirlerinin adını zaten biliyorlar; selam verip ayrılıyorlar.' },
    ],
    bosluk: [['Good ___, David.', 'morning'], ['I’m ___, thank you. And you?', 'fine'], ['Sorry, I’m ___.', 'late']],
    dikte: ['How are you?', 'I’m fine, thank you.'],
  },
  konus: {
    tekrar: ['Good morning.', 'How are you?', 'I’m fine, thank you. And you?', 'See you tomorrow.'], odak: '“Thank you” derken dil ucun üst dişine değsin. “How are you?” tek nefeste, sonu alçalarak söylenir.',
    rol: { durum: 'Sabah iş arkadaşınla karşılaştın.', adim: [['Anna', 'Good morning.'], [null, 'Selam ver ve nasıl olduğunu sor.', ['Good morning. How are you?', 'Good morning, Anna. How are you?']], ['Anna', 'I’m fine, thank you. And you?'], [null, 'İyi olduğunu söyle, teşekkür et.', ['I’m fine, thank you.', 'I’m good, thanks.']], ['Anna', 'See you!'], [null, 'Vedalaş.', ['See you!', 'Goodbye, Anna.', 'Bye!']]] },
    soru: [['How are you?', 'Nasılsın?', ['I’m fine, thank you. And you?', 'I’m good, thanks.']], ['It is 8 in the evening. What do you say?', 'Akşam saat 8. Ne dersin?', ['Good evening.']]],
    gorsel: { sahne: 'gun', y: 'Resimde günün dört zamanı var. Her biri için doğru selamı ya da vedayı söyle.', model: ['Good morning.', 'Good afternoon.', 'Good evening.', 'Good night.'] },
  },
  yaz: {
    sirala: ['How are you today?', 'Thank you very much.'],
    cumle: [
      { s: 'İyiyim, teşekkür ederim. Ya sen?', d: ['I’m fine, thank you. And you?', 'I am fine, thank you. And you?', 'I’m fine, thanks. And you?', 'I’m good, thank you. And you?', 'I’m good, thanks. And you?', 'I’m well, thank you. And you?'], a: '“Fine”, “good” ve “well” burada aynı işi görür.' },
      { s: 'Affedersiniz. Adınız ne?', d: ['Excuse me. What is your name?', 'Excuse me. What’s your name?', 'Excuse me, what is your name?', 'Excuse me, what’s your name?'], a: 'Soruya geçmeden önce dikkat çektiğin için “Excuse me”.' },
      { s: 'İyi geceler. Yarın görüşürüz.', d: ['Good night. See you tomorrow.'], a: 'Ayrılırken söylendiği için “Good night”.' },
    ],
    gorev: { y: 'Sana yardım eden bir iş arkadaşına üç kısa cümlelik mesaj yaz: selam ver, teşekkür et, vedalaş.', enaz: 6, kalip: ['Hello …', 'Thank you …', 'See you …'], gerek: [['selam', /\b(hello|hi|good (morning|afternoon|evening))\b/i], ['teşekkür', /\b(thank you|thanks)\b/i], ['veda', /\b(see you|bye|goodbye|good night)\b/i]], kontrol: ['Günün saatine uyan selamı seçtim.', 'Her cümlenin sonunda nokta ya da ünlem var.', 'Kişinin adını büyük harfle yazdım.'], model: ['Good morning, Anna. Thank you very much. See you tomorrow!', 'Hi David. Thanks for your help! See you.'] },
  },
};
