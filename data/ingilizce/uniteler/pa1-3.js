export default {
  id: 'pa1-3', aksan: 'gb',
  kelimeler: [
    ['number', 'sayı, numara', 'ˈnʌmbə', 'What is your phone number?', 'Telefon numaranız ne?', { b: ['phone number (telefon numarası)', 'room number (oda numarası)'] }],
    ['phone', 'telefon', 'fəʊn', 'My phone is new.', 'Telefonum yeni.', { e: ['telephone', 'mobile (cep telefonu, İngiltere)', 'cell phone (cep telefonu, Amerika)'] }],
    ['one', 'bir', 'wʌn', 'I have one bag.', 'Bir çantam var.', { n: '“w” sesiyle başlar: /wʌn/.' }],
    ['two', 'iki', 'tuː', 'Two rooms, please.', 'İki oda, lütfen.', { n: '“w” okunmaz.' }],
    ['three', 'üç', 'θriː', 'It is room three.', 'Üç numaralı oda.'],
    ['five', 'beş', 'faɪv', 'I have five keys.', 'Beş anahtarım var.'],
    ['ten', 'on', 'ten', 'Ten people are here.', 'Burada on kişi var.'],
    ['twelve', 'on iki', 'twelv', 'My room number is twelve.', 'Oda numaram on iki.'],
    ['room', 'oda', 'ruːm', 'This is room ten.', 'Burası on numaralı oda.', { b: ['meeting room (toplantı odası)'] }],
    ['key', 'anahtar', 'kiː', 'Here is your key.', 'Buyurun, anahtarınız.'],
  ],
  dil: {
    konu: [
      { b: '0’dan 20’ye sayılar', p: 'zero, one, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen, twenty. 13’ten 19’a kadar sayılar “-teen” ile biter ve vurgu sondadır. Telefonda 0 İngiltere’de çoğunlukla “oh” diye söylenir; “zero” da doğrudur.', o: [['My number is 0207 946 0135.', 'Numaram 0207 946 0135. (Rakamlar tek tek okunur.)'], ['double five', 'iki tane beş (İngiltere’de yaygın)']] },
      { b: 'Birden çok: -s', p: 'Ad çoğul olunca sonuna -s gelir. Sayı söylediğinde de bu ek düşmez; Türkçede “beş anahtar” deriz, İngilizcede “five keys”.', o: [['one key – two keys', 'bir anahtar – iki anahtar'], ['one room – three rooms', 'bir oda – üç oda']], h: [['five key', 'five keys', 'Birden büyük her sayıdan sonra ad çoğuldur.']] },
    ],
    alis: [
      { s: 'I have two ___. (key)', d: ['keys'], a: 'İki tane olduğu için çoğul: keys.' },
      { s: 'What is your phone ___?', c: ['number', 'numbers', 'name'], a: 'Tek bir numara soruluyor: phone number.' },
      { s: '“15” hangisi?', c: ['fifteen', 'fifty', 'five'], a: 'Fifteen 15, fifty 50, five 5. Fifteen’de vurgu sondadır.' },
      { s: '“8” sayısını yazıyla yaz.', d: ['eight'], a: 'Eight /eɪt/ diye okunur; “gh” ses vermez.' },
      { s: 'Hangisi doğru?', c: ['three rooms', 'three room', 'rooms three'], a: 'Sayı önce gelir, ad çoğul olur.' },
    ],
  },
  telaffuz: { b: 'three ve tree, thirteen ve thirty', p: '“Three” derken dil ucu dişe değer; değmezse “tree” (ağaç) duyulur. “Thirteen”de ikinci hece uzun ve vurguludur; “thirty”de vurgu baştadır. Emin olamazsan rakamları tek tek söylet: one three, three zero.', cift: [['three', 'tree', 'üç / ağaç'], ['thirteen', 'thirty', '13 / 30']] },
  oku: {
    b: 'A contact card', tur: 'İletişim kartı', metin: ['City Office. Name: Maria Rossi. Room: 12. Phone number: 0161 496 0148.', 'Hello, Ali. My new room is number twelve. Here is my phone number. Please call me. Thank you. Maria'],
    tr: ['Şehir Ofisi. Ad: Maria Rossi. Oda: 12. Telefon: 0161 496 0148.', 'Merhaba, Ali. Yeni odam on iki numara. Telefon numaram burada. Lütfen beni ara. Teşekkürler. Maria'],
    soru: [
      { t: 'ayrinti', s: 'Maria’nın oda numarası kaç?', c: ['12', '20', '2'], a: 'Kartta “Room: 12”, notta “number twelve” yazıyor; twelve 12’dir.' },
      { t: 'ayrinti', s: 'Maria, Ali’den ne istiyor?', c: ['Telefon etmesini', 'Oda değiştirmesini', 'Anahtar getirmesini'], a: '“Please call me.” Call, telefon etmek demektir.' },
      { t: 'cikarim', s: 'Maria daha önce hangi odadaydı?', c: ['Yazmıyor', '12', '16'], a: 'Yalnız yeni odasının 12 olduğu yazıyor. Eski odası için bilgi yok; metinde olmayanı tahmin etmeyiz.' },
      { t: 'anlam', s: '“Here is my phone number” ne demek?', c: ['Telefon numaram burada, buyur', 'Telefonum bozuk', 'Telefonun nerede?'], a: 'Bir şeyi verirken ya da gösterirken “Here is …” denir.' },
    ],
  },
  dinle: {
    b: 'Your number, please', durum: 'Otel resepsiyonunda bir konuk kayıt yaptırıyor.', kisi: { A: ['Resepsiyonist', 'gbe'], B: ['Sara', 'gbk'] },
    satir: [['A', 'Good evening. What is your phone number, please?', 'İyi akşamlar. Telefon numaranız ne, lütfen?'], ['B', 'It is oh one six one, four nine six, oh one seven three.', '0161 496 0173.'], ['A', 'Thank you. Your room number is fourteen.', 'Teşekkürler. Oda numaranız on dört.'], ['B', 'Forty?', 'Kırk mı?'], ['A', 'No, fourteen. One, four. Here are your two keys.', 'Hayır, on dört. Bir, dört. Buyurun, iki anahtarınız.'], ['B', 'Thank you.', 'Teşekkür ederim.']],
    soru: [
      { t: 'ayrinti', s: 'Oda numarası kaç?', c: ['14', '40', '4'], a: 'Konuk “Forty?” diye soruyor, görevli “No, fourteen. One, four.” diye düzeltiyor.' },
      { t: 'ayrinti', s: 'Konuk kaç anahtar alıyor?', c: ['2', '1', '4'], a: '“Here are your two keys.”' },
      { t: 'ayrinti', s: 'Telefonun son dört rakamı ne?', c: ['0173', '0137', '1073'], a: 'Son grup “oh one seven three”: 0-1-7-3.' },
      { t: 'cikarim', s: 'Görevli neden “One, four” diyor?', c: ['Yanlış anlaşılan sayıyı açıklamak için', 'İki oda vermek için', 'Anahtarları saymak için'], a: 'Fourteen ile forty karışınca rakamları tek tek söylemek en güvenli yoldur.' },
    ],
    bosluk: [['What is your phone ___, please?', 'number'], ['Your room number is ___.', 'fourteen', '14'], ['Here are your two ___.', 'keys']],
    dikte: ['My room number is twelve.', 'Here are your keys.'],
  },
  konus: {
    tekrar: ['What is your phone number?', 'My room number is fourteen.', 'One, two, three, four, five.', 'Here is your key.'], odak: '“fourteen” derken ikinci heceyi uzat: four-TEEN.',
    rol: { durum: 'Otelde konuğu kaydediyorsun.', adim: [['Konuk', 'Good evening.'], [null, 'Selam ver, telefon numarasını sor.', ['Good evening. What is your phone number, please?']], ['Konuk', 'It is oh one six one, four nine six, oh one one two.'], [null, 'Oda numarasının on altı olduğunu söyle.', ['Your room number is sixteen.', 'Your room is number sixteen.']], ['Konuk', 'Sixty?'], [null, 'Düzelt: on altı; rakamları tek tek söyle.', ['No, sixteen. One, six.']]] },
    soru: [['What is your room number?', 'Oda numaran kaç? (Hayalî bir numara söyle.)', ['My room number is eleven.', 'It is eleven.']], ['How many keys?', 'Kaç anahtar? (Resimdekileri say.)', ['Three keys.']]],
    gorsel: { sahne: 'anahtar', y: 'Resimdeki eşyaları say ve söyle.', model: ['Three keys.', 'Two phones.', 'One bag.'] },
  },
  yaz: {
    sirala: ['What is your phone number?', 'My room number is ten.'],
    cumle: [
      { s: 'Üç anahtar, lütfen.', d: ['Three keys, please.', '3 keys, please.'], a: 'Sayıdan sonra ad çoğul: keys.' },
      { s: 'Oda numaram on iki.', d: ['My room number is twelve.', 'My room number is 12.'], a: 'Room number birlikte kullanılır.' },
      { s: 'Buyurun, telefon numaram.', d: ['Here is my phone number.', 'Here’s my phone number.'], a: 'Verirken “Here is …”.' },
    ],
    gorev: { y: 'Bir iş arkadaşına not bırak: odanın numarası ve (uydurma) telefon numaran. İki üç cümle yeter.', enaz: 10, kalip: ['My room number is …', 'My phone number is …'], gerek: [['oda', /\broom\b/i], ['numara', /\b(number|phone)\b/i], ['rakam ya da sayı', /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty)\b/i]], kontrol: ['Notta gerçek numaramı yazmadım.', 'Sayılardan sonra çoğul -s koydum (gerekiyorsa).', 'Notun başında ad, sonunda teşekkür var.'], model: ['Hello Ali. My room number is ten. My phone number is 0161 496 0120. Thank you.', 'Hi Maria. I am in room 15. Here is my number: 0161 496 0199. Please call me.'] },
  },
};
