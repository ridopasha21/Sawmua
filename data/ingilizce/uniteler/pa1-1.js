// Ünite biçimi: docs/ingilizce.md. Çoktan seçmelide doğru cevap ilk yazılır; ekranda sıra karışır.
export default {
  id: 'pa1-1', aksan: 'gb',
  kelimeler: [
    ['name', 'ad, isim', 'neɪm', 'My name is Deniz.', 'Benim adım Deniz.', { b: ['first name (ad)', 'full name (ad ve soyad)'] }],
    ['surname', 'soyadı', 'ˈsɜːneɪm', 'My surname is Kaya.', 'Soyadım Kaya.', { e: ['last name', 'family name'], n: 'Amerikan İngilizcesinde ve çoğu formda “last name” yazar.' }],
    ['letter', 'harf; mektup', 'ˈletə', 'B is a letter.', 'B bir harftir.', { b: ['capital letter (büyük harf)'] }],
    ['spell', 'harf harf söylemek', 'spel', 'Please spell your name.', 'Lütfen adınızı harf harf söyleyin.', { b: ['How do you spell it? (Nasıl yazılır?)'] }],
    ['my', 'benim', 'maɪ', 'My name is Emma.', 'Benim adım Emma.', { n: 'Türkçedeki “-ım” eki yerine ayrı bir sözcüktür: adım → my name.' }],
    ['your', 'senin, sizin', 'jɔː', 'What is your name?', 'Adınız ne?', { n: 'Sen ve siz için aynı sözcük kullanılır.' }],
    ['what', 'ne', 'wɒt', 'What is your surname?', 'Soyadınız ne?'],
    ['please', 'lütfen', 'pliːz', 'Your name, please.', 'Adınız, lütfen.'],
    ['yes', 'evet', 'jes', 'Yes, my name is Tom.', 'Evet, adım Tom.'],
    ['no', 'hayır', 'nəʊ', 'No, my name is Sara.', 'Hayır, adım Sara.'],
  ],
  dil: {
    konu: [
      { b: 'Adını iki yolla söyle', p: 'Resmî ve günlük konuşmada “My name is …” ya da “I am …” dersin. Konuşurken “I am” kısalır: “I’m”.', o: [['My name is Selin.', 'Benim adım Selin.'], ['I am Selin.', 'Ben Selin.'], ['I’m Selin.', 'Ben Selin. (konuşma dili)']], h: [['My name Selin.', 'My name is Selin.', 'Türkçede “-dır” söylenmez; İngilizcede “is” atlanmaz.']] },
      { b: 'my ve your', p: 'Sahiplik ayrı bir sözcükle, adın önünde gösterilir. Ada ek gelmez.', o: [['my name', 'benim adım'], ['your name', 'senin adın / sizin adınız']], h: [['name my', 'my name', 'Sahiplik sözcüğü addan önce gelir.']] },
    ],
    alis: [
      { s: 'My name ___ Kerem.', c: ['is', 'am', 'my'], a: '“My name” tekil bir addır; yanına “is” gelir. “Am” yalnız “I” ile kullanılır.' },
      { s: 'I ___ Kerem.', c: ['am', 'is', 'name'], a: '“I” ile yalnız “am” kullanılır: I am.' },
      { s: 'What is ___ name?', c: ['your', 'you', 'yes'], a: '“Your” sahiplik bildirir: senin adın. “You” ise “sen” demektir.' },
      { s: '“I am” kısaltılınca nasıl yazılır?', d: ['I’m'], a: '“a” harfi düşer, yerine kesme işareti gelir: I’m. “I” her zaman büyük yazılır.' },
      { s: 'Hangisi doğru?', c: ['My surname is Kaya.', 'Surname my is Kaya.', 'My surname Kaya.'], a: 'Sıra: my + ad + is + bilgi. “Is” atlanmaz.' },
    ],
  },
  telaffuz: {
    b: 'Harflerin adı', p: 'Harfin adı ile sözcük içindeki sesi ayrı şeylerdir. Ad harflerken harfin adını söylersin. Türkçe konuşanlar en çok A, E ve I’yı karıştırır: A “ey”, E “i”, I “ay” gibi duyulur.',
    harf: [['A', 'eɪ'], ['B', 'biː'], ['C', 'siː'], ['D', 'diː'], ['E', 'iː'], ['F', 'ef'], ['G', 'dʒiː'], ['H', 'eɪtʃ'], ['I', 'aɪ'], ['J', 'dʒeɪ'], ['K', 'keɪ'], ['L', 'el'], ['M', 'em'], ['N', 'en'], ['O', 'əʊ'], ['P', 'piː'], ['Q', 'kjuː'], ['R', 'ɑː'], ['S', 'es'], ['T', 'tiː'], ['U', 'juː'], ['V', 'viː'], ['W', 'ˈdʌbljuː'], ['X', 'eks'], ['Y', 'waɪ'], ['Z', 'zed']],
    harfCift: [['A', 'E', 'A “ey”, E uzun “i”'], ['I', 'E', 'I “ay”, E uzun “i”'], ['G', 'J', 'G “ci”, J “cey”'], ['Y', 'I', 'Y “vay”, I “ay”'], ['V', 'B', 'V “vi”, B “bi”']],
    not: 'Z harfi İngiltere’de “zed”, Amerika’da “zee” /ziː/ diye okunur. Türkçe harfleri noktasıyla anlatmak gerekmez: Ş için “S”, Ç için “C” demek pasaporttaki yazıma uyar.',
  },
  oku: {
    b: 'Two name cards', tur: 'Ad kartı', metin: ['Hello. My name is Emma Brown. Emma is my first name. Brown is my surname.', 'Hello. I am Deniz Kaya. My first name is Deniz. My surname is Kaya. Please spell your name.'],
    sozluk: { brown: ['burada bir soyadı; renk adı olarak “kahverengi”', 'Her surname is Brown.'] },
    tr: ['Merhaba. Benim adım Emma Brown. Emma adım, Brown soyadım.', 'Merhaba. Ben Deniz Kaya. Adım Deniz. Soyadım Kaya. Lütfen adınızı harf harf söyleyin.'],
    soru: [
      { t: 'ayrinti', s: 'Emma’nın soyadı ne?', c: ['Brown', 'Kaya', 'Deniz'], a: 'Birinci kartta “Brown is my surname” yazıyor. Surname, soyadı demektir.' },
      { t: 'ayrinti', s: '“Deniz” hangisi?', c: ['First name', 'Surname', 'Letter'], a: 'İkinci kartta “My first name is Deniz” yazıyor.' },
      { t: 'anlam', s: '“First name” ne demek?', c: ['Ad', 'Soyadı', 'İlk harf'], a: '“First” ilk demektir; İngilizcede ad önce, soyadı sonra yazılır. Bu yüzden ada “first name” denir.' },
      { t: 'ayrinti', s: 'Deniz karşısındakinden ne istiyor?', c: ['Adını harf harf söylemesini', 'Telefonunu söylemesini', 'Beklemesini'], a: 'Son cümle: “Please spell your name.” Spell, harf harf söylemek demektir.' },
    ],
  },
  dinle: {
    b: 'At the desk', durum: 'Danışma masasında bir görevli, ziyaretçinin adını yazıyor.', kisi: { A: ['Görevli', 'gbk'], B: ['Tom', 'gbe'] },
    satir: [['A', 'Hello. What is your name, please?', 'Merhaba. Adınız ne, lütfen?'], ['B', 'My name is Tom Hill.', 'Adım Tom Hill.'], ['A', 'Please spell your surname.', 'Lütfen soyadınızı harf harf söyleyin.'], ['B', 'H, I, L, L.', 'H, I, L, L.'], ['A', 'Hill. Thank you, Tom.', 'Hill. Teşekkürler, Tom.']],
    soru: [
      { t: 'ayrinti', s: 'Ziyaretçinin adı ne?', c: ['Tom', 'Tim', 'Hill'], a: '“My name is Tom Hill.” Tom ad, Hill soyadı.' },
      { t: 'ayrinti', s: 'Soyadı nasıl yazılıyor?', c: ['HILL', 'HELL', 'HALL'], a: 'Harfler H, I, L, L. “I” harfi “ay” diye okunur; “i” diye duyduğun harf E’dir.' },
      { t: 'ana', s: 'Görevli ne yapıyor?', c: ['Ad ve soyadı alıyor', 'Telefon numarası alıyor', 'Yol tarif ediyor'], a: 'Yalnız ad ve soyadı soruyor, sonra teşekkür ediyor.' },
    ],
    bosluk: [['What is your ___, please?', 'name'], ['My name ___ Tom Hill.', 'is'], ['Please ___ your surname.', 'spell']],
    dikte: ['My name is Tom.', 'Please spell your name.'],
  },
  konus: {
    tekrar: ['Hello.', 'My name is Deniz.', 'What is your name?', 'Please spell your surname.'], odak: 'name ve my sözcüklerinde ses kayar: /neɪm/, /maɪ/. “Neym”, “may” gibi; tek düz ünlüyle söyleme.',
    rol: { durum: 'Bir ziyaretçi masana geldi. Adını öğren.', adim: [['Ziyaretçi', 'Hello.'], [null, 'Selam ver ve adını sor.', ['Hello. What is your name, please?', 'Hello. What is your name?']], ['Ziyaretçi', 'My name is Sara Green.'], [null, 'Soyadını harf harf söylemesini iste.', ['Please spell your surname.', 'How do you spell your surname?']], ['Ziyaretçi', 'G, R, E, E, N.'], [null, 'Teşekkür et.', ['Thank you, Sara.', 'Thank you.']]] },
    soru: [['What is your name?', 'Adın ne?', ['My name is Deniz.', 'I’m Deniz.']], ['How do you spell your name?', 'Adın nasıl yazılır?', ['D, E, N, I, Z.']]],
    gorsel: { sahne: 'kart', y: 'Ad kartını sesli oku: önce adı, sonra soyadını söyle.', model: ['My first name is Emma.', 'My surname is Brown.'] },
  },
  yaz: {
    sirala: ['My name is Selin.', 'What is your surname?'],
    cumle: [
      { s: 'Benim adım Ali.', d: ['My name is Ali.', 'I am Ali.', 'I’m Ali.'], a: 'Üçü de doğru. “I’m” konuşma diline yakındır.' },
      { s: 'Soyadınız ne?', d: ['What is your surname?', 'What’s your surname?', 'What is your last name?', 'What’s your last name?', 'What is your family name?', 'What’s your family name?'], a: 'Surname, last name ve family name aynı şeyi sorar.' },
      { s: 'Lütfen adınızı harf harf söyleyin.', d: ['Please spell your name.', 'Spell your name, please.', 'Can you spell your name, please?', 'Could you spell your name, please?'], a: '“Please” başta da sonda da olabilir; sonda önüne virgül gelir.' },
    ],
    gorev: { y: 'Ziyaretçi formu için kendini iki cümleyle yaz: adın ve soyadın. Gerçek adını yazman gerekmez.', enaz: 6, kalip: ['My first name is …', 'My surname is …'], gerek: [['ad', /\b(my (first )?name is|i am|i’m)\b/i], ['soyadı', /\b(surname|last name|family name)\b/i]], kontrol: ['Cümleler büyük harfle başlıyor, noktayla bitiyor.', 'Adım ve soyadım büyük harfle başlıyor.', '“is” sözcüğünü atlamadım.'], model: ['My first name is Deniz. My surname is Kaya.', 'I am Selin Demir. Selin is my first name. Demir is my surname.'] },
  },
};
