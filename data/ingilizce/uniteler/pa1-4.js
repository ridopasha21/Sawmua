export default {
  id: 'pa1-4', aksan: 'us',
  kelimeler: [
    ['from', '-den, -dan', 'frɒm', 'I am from Türkiye.', 'Türkiye’denim.', { n: 'Türkçedeki ek, İngilizcede ülkenin önüne gelen ayrı bir sözcüktür.' }],
    ['where', 'nerede, nereye; (from ile) nereden', 'weə', 'Where are you from?', 'Nerelisiniz?', { b: ['Where are you from? (Nerelisin?)'] }],
    ['country', 'ülke', 'ˈkʌntri', 'Türkiye is my country.', 'Türkiye benim ülkem.'],
    ['city', 'şehir', 'ˈsɪti', 'Ankara is a city.', 'Ankara bir şehirdir.', { e: ['town (daha küçük: kasaba)'] }],
    ['speak', 'konuşmak (dil)', 'spiːk', 'I speak Turkish.', 'Türkçe konuşurum.', { b: ['speak English (İngilizce konuşmak)'] }],
    ['language', 'dil', 'ˈlæŋɡwɪdʒ', 'English is a language.', 'İngilizce bir dildir.'],
    ['Turkish', 'Türk; Türkçe', 'ˈtɜːkɪʃ', 'I am Turkish.', 'Türküm.', { n: 'Ülke, dil ve milliyet adları her zaman büyük harfle başlar.' }],
    ['English', 'İngiliz; İngilizce', 'ˈɪŋɡlɪʃ', 'I speak a little English.', 'Biraz İngilizce konuşurum.'],
    ['a little', 'biraz', 'ə ˈlɪtl', 'I speak a little German.', 'Biraz Almanca konuşurum.'],
    ['and', 've', 'ænd', 'I speak Turkish and English.', 'Türkçe ve İngilizce konuşurum.', { n: 'Hızlı konuşmada /ən/ diye zayıflar.' }],
  ],
  dil: {
    konu: [
      { b: 'Nereliyim', p: '“I’m from” + ülke ya da şehir. “from” sözcüğü her zaman yerin önündedir.', o: [['I’m from Türkiye.', 'Türkiye’denim.'], ['I’m from Izmir.', 'İzmirliyim.'], ['Where are you from?', 'Nerelisin?']], h: [['I am Türkiye from.', 'I am from Türkiye.', 'Edat addan önce gelir; Türkçedeki ek sırası taşınmaz.'], ['Where you are from?', 'Where are you from?', 'Soruda “are” önce gelir.']] },
      { b: 'Hangi dili konuşurum', p: '“I speak” + dil. Araya “am” girmez: “speak” zaten fiildir.', o: [['I speak Turkish and a little English.', 'Türkçe ve biraz İngilizce konuşurum.'], ['Do you speak English?', 'İngilizce biliyor musunuz?']], h: [['I am speak English.', 'I speak English.', 'Bir cümlede “am” ile yalın fiil yan yana gelmez.'], ['I know English.', 'I speak English.', 'Dil bilmek için “speak” kullanılır.']] },
    ],
    alis: [
      { s: 'I am ___ Ankara.', c: ['from', 'of', 'speak'], a: 'Nereli olduğunu “from” ile söylersin.' },
      { s: '___ are you from?', c: ['Where', 'What', 'Who'], a: 'Yer sorusu “Where” ile başlar.' },
      { s: 'I ___ Turkish and English.', c: ['speak', 'am speak', 'from'], a: '“Speak” fiildir; önüne “am” gelmez.' },
      { s: 'Doğru yaz: i speak turkish.', d: ['I speak Turkish.'], harf: 1, a: '“I” ve dil adları büyük harfle yazılır.' },
      { s: '– Do you speak English? – Yes, ___ little.', c: ['a', 'am', 'is'], a: '“A little” kalıbı: biraz.' },
    ],
  },
  telaffuz: { b: 'w ve v: where, very', p: '“W” derken dudakların yuvarlanır, dişin dudağına değmez; “u” der gibi başla: where /weə/. “V” derken üst dişlerin alt dudağına değer: very /ˈveri/.', cift: [['west', 'vest', 'batı / yelek'], ['wine', 'vine', 'şarap / asma']] },
  oku: {
    b: 'New people in class', tur: 'Tanıtım kartları', metin: ['My name is Anna. I am from Germany. I speak German and English.', 'I am Kerem. I am from Izmir, in Türkiye. I speak Turkish and a little English.', 'Hi! I’m John. I’m from Canada. I speak English and French.'],
    tr: ['Adım Anna. Almanya’danım. Almanca ve İngilizce konuşurum.', 'Ben Kerem. Türkiye’den, İzmir’denim. Türkçe ve biraz İngilizce konuşurum.', 'Selam! Ben John. Kanada’danım. İngilizce ve Fransızca konuşurum.'],
    soru: [
      { t: 'ayrinti', s: 'Kim Almanca konuşuyor?', c: ['Anna', 'John', 'Kerem'], a: '“I speak German and English” cümlesi Anna’nın. German, Almanca demektir.' },
      { t: 'ayrinti', s: 'John nereli?', c: ['Kanadalı', 'Fransız', 'İngiliz'], a: '“I’m from Canada.” Fransızca konuşması onu Fransız yapmaz.' },
      { t: 'ana', s: 'Üç kartın ortak konusu ne?', c: ['İnsanlar kendilerini tanıtıyor', 'İnsanlar yol soruyor', 'İnsanlar bir şehri anlatıyor'], a: 'Her kartta ad, ülke ve dil var: kısa tanıtım.' },
      { t: 'cikarim', s: 'Üçü hangi dilde anlaşabilir?', c: ['İngilizce', 'Türkçe', 'Almanca'], a: 'Üçünün de listesinde İngilizce var; öbür diller ortak değil.' },
    ],
  },
  dinle: {
    b: 'On the bus', durum: 'Havaalanı otobüsünde iki yolcu tanışıyor.', kisi: { A: ['Emma', 'usk2'], B: ['Kerem', 'use'] },
    satir: [['A', 'Hello. Where are you from?', 'Merhaba. Nerelisiniz?'], ['B', 'I’m from Türkiye. And you?', 'Türkiye’denim. Ya siz?'], ['A', 'I’m from Spain. Do you speak Spanish?', 'İspanya’danım. İspanyolca biliyor musunuz?'], ['B', 'No, sorry. I speak Turkish and a little English.', 'Hayır, kusura bakmayın. Türkçe ve biraz İngilizce konuşurum.'], ['A', 'Your English is good!', 'İngilizceniz iyi!'], ['B', 'Thank you very much.', 'Çok teşekkür ederim.']],
    soru: [
      { t: 'ayrinti', s: 'Kadın nereli?', c: ['İspanyalı', 'Türkiyeli', 'İngiltereli'], a: '“I’m from Spain.” Spain, İspanya demektir.' },
      { t: 'ayrinti', s: 'Kerem hangi dilleri konuşuyor?', c: ['Türkçe ve biraz İngilizce', 'Türkçe ve İspanyolca', 'Yalnız İngilizce'], a: '“I speak Turkish and a little English.” İspanyolca sorusuna “No” diyor.' },
      { t: 'cikarim', s: 'Kadın, Kerem’in İngilizcesi için ne düşünüyor?', c: ['İyi buluyor', 'Anlamıyor', 'Zayıf buluyor'], a: '“Your English is good!” diye övüyor.' },
    ],
    bosluk: [['___ are you from?', 'Where'], ['I’m ___ Spain.', 'from'], ['I speak Turkish and a ___ English.', 'little']],
    dikte: ['Where are you from?', 'I speak a little English.'],
  },
  konus: {
    tekrar: ['Where are you from?', 'I’m from Türkiye.', 'Do you speak English?', 'Yes, a little.'], odak: '“Where” derken dudaklarını yuvarla; dişin dudağına değmesin.',
    rol: { durum: 'Otobüste yanındaki yolcuyla tanışıyorsun.', adim: [['Yolcu', 'Hello. Where are you from?'], [null, 'Nereli olduğunu söyle, sen de sor.', ['I’m from Türkiye. And you?', 'I’m from Türkiye. Where are you from?']], ['Yolcu', 'I’m from Italy. Do you speak Italian?'], [null, 'Hayır de; hangi dilleri konuştuğunu söyle.', ['No, sorry. I speak Turkish and a little English.', 'No. I speak Turkish and English.']], ['Yolcu', 'Your English is good!'], [null, 'Teşekkür et.', ['Thank you.', 'Thank you very much.']]] },
    soru: [['Where are you from?', 'Nerelisin?', ['I’m from Türkiye.', 'I’m from Ankara.']], ['What languages do you speak?', 'Hangi dilleri konuşuyorsun?', ['I speak Turkish and a little English.']]],
    gorsel: { sahne: 'harita', y: 'Kartlardaki kişileri birer cümleyle tanıt: Anna – Germany, John – Canada.', model: ['Anna is from Germany.', 'John is from Canada.'] },
  },
  yaz: {
    sirala: ['Where are you from?', 'I speak a little English.'],
    cumle: [
      { s: 'İzmir’denim.', d: ['I’m from Izmir.', 'I am from Izmir.', 'I’m from İzmir.', 'I am from İzmir.'], a: '“From” şehirden önce gelir.' },
      { s: 'İngilizce biliyor musunuz?', d: ['Do you speak English?', 'Can you speak English?'], a: 'Dil bilmek “speak” ile sorulur. İlk biçim daha kibardır.' },
      { s: 'Türkçe ve biraz İngilizce konuşurum.', d: ['I speak Turkish and a little English.'], a: '“A little” dilin önüne gelir.' },
    ],
    gorev: { y: 'Yabancı bir grupta kendini üç cümleyle tanıt: adın, nereli olduğun, konuştuğun diller.', enaz: 12, kalip: ['My name is …', 'I’m from …', 'I speak … and …'], gerek: [['ad', /\b(my name is|i am|i’m)\b/i], ['from', /\bfrom\b/i], ['dil', /\bspeak\b/i]], kontrol: ['“I am speak” yazmadım.', 'Ülke ve dil adları büyük harfle başlıyor.', 'Üç bilgi de var: ad, yer, dil.'], model: ['My name is Kerem. I’m from Izmir. I speak Turkish and a little English.', 'Hello! I’m Elif. I’m from Türkiye. I speak Turkish and a little German.'] },
  },
};
