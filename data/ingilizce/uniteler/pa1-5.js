export default {
  id: 'pa1-5', aksan: 'gb',
  kelimeler: [
    ['this', 'bu', 'ðɪs', 'This is my bag.', 'Bu benim çantam.', { n: 'Yakındaki tek şey için.' }],
    ['that', 'şu, o', 'ðæt', 'That is your coat.', 'Şu sizin paltonuz.', { n: 'Uzaktaki tek şey için.' }],
    ['bag', 'çanta, torba', 'bæɡ', 'It is a black bag.', 'Siyah bir çanta.', { b: ['handbag (el çantası)', 'plastic bag (poşet)'] }],
    ['book', 'kitap', 'bʊk', 'This is an English book.', 'Bu bir İngilizce kitabı.'],
    ['pen', 'tükenmez kalem', 'pen', 'That is a blue pen.', 'Şu mavi bir kalem.', { b: ['pencil (kurşun kalem)'] }],
    ['umbrella', 'şemsiye', 'ʌmˈbrelə', 'Is this your umbrella?', 'Bu sizin şemsiyeniz mi?', { n: 'Ünlü sesle başlar: an umbrella.' }],
    ['red', 'kırmızı', 'red', 'This is a red pen.', 'Bu kırmızı bir kalem.'],
    ['blue', 'mavi', 'bluː', 'My bag is blue.', 'Çantam mavi.'],
    ['black', 'siyah', 'blæk', 'That phone is black.', 'Şu telefon siyah.'],
    ['white', 'beyaz', 'waɪt', 'It is a white cup.', 'Beyaz bir fincan.'],
  ],
  dil: {
    konu: [
      { b: 'this ve that', p: 'Elini uzatıp dokunabildiğin şey için “this”, uzaktaki için “that”. Soruda “is” öne geçer.', o: [['This is a book.', 'Bu bir kitap.'], ['That is a phone.', 'Şu bir telefon.'], ['What is this?', 'Bu ne?'], ['Is that your bag?', 'Şu sizin çantanız mı?']], h: [['This my bag.', 'This is my bag.', '“Is” yine atlanmaz.']] },
      { b: 'a ve an', p: 'Sayılabilen tek bir şeyin adı yalın bırakılmaz; önüne “a” gelir. Sözcük ünlü sesle başlıyorsa “an” olur. Yazıya değil sese bakılır.', o: [['a pen, a bag', 'bir kalem, bir çanta'], ['an umbrella, an apple', 'bir şemsiye, bir elma']], h: [['This is pen.', 'This is a pen.', 'Türkçede “bu kalem” denir; İngilizcede “a” gerekir.'], ['a apple', 'an apple', 'Ünlü sesten önce “an”.']] },
      { b: 'Renk önce', p: 'Renk, Türkçedeki gibi addan önce gelir ve çoğul eki almaz.', o: [['a red bag', 'kırmızı bir çanta'], ['two red bags', 'iki kırmızı çanta']], h: [['two reds bags', 'two red bags', 'Çoğul -s yalnız ada gelir.']] },
    ],
    alis: [
      { s: 'This is ___ umbrella.', c: ['an', 'a', 'two'], a: '“Umbrella” ünlü sesle (/ʌ/) başlar: an umbrella.' },
      { s: 'Elindeki kalemi gösteriyorsun: ___ is my pen.', c: ['This', 'That', 'What'], a: 'Yakındaki şey için “this”.' },
      { s: 'Hangisi doğru?', c: ['a blue bag', 'a bag blue', 'blue a bag'], a: 'Sıra: a + renk + ad.' },
      { s: '___ is that? – It is a phone.', d: ['What'], a: 'Eşyayı “What” ile sorarsın.' },
      { s: 'I have two ___.', c: ['black pens', 'blacks pens', 'black pen'], a: 'Renk değişmez; çoğul eki ada gelir: pens.' },
    ],
  },
  telaffuz: { b: 'an_umbrella ve /æ/', p: '“An” kendinden sonraki sözcüğe bağlanır: “ə-nʌm-BRE-lə”. “bag, black, that” sözcüklerindeki /æ/, Türkçe “e” ile “a” arasındadır; ağzını “a” kadar aç, “e” de. “Beg” dersen “yalvarmak” duyulur.', cift: [['bag', 'beg', 'çanta / yalvarmak'], ['pan', 'pen', 'tava / kalem']] },
  oku: {
    b: 'Lost and found', tur: 'Kayıp eşya notu', metin: ['Lost and Found: Room 5. This is a small black bag. In the bag: an English book, a red pen and a white phone.', 'Is this your bag? Please call Maria. Her number is 0161 496 0155.'],
    tr: ['Kayıp Eşya: 5 numaralı oda. Bu, küçük siyah bir çanta. Çantada bir İngilizce kitabı, bir kırmızı kalem ve bir beyaz telefon var.', 'Bu çanta sizin mi? Lütfen Maria’yı arayın. Numarası 0161 496 0155.'],
    soru: [
      { t: 'ana', s: 'Bu notun amacı ne?', c: ['Çantanın sahibini bulmak', 'Çanta satmak', 'Yeni bir oda duyurmak'], a: 'Başlık “Lost and Found” (kayıp eşya) ve soru “Is this your bag?”.' },
      { t: 'ayrinti', s: 'Çantanın rengi ne?', c: ['Siyah', 'Kırmızı', 'Beyaz'], a: '“A small black bag.” Kırmızı olan kalem, beyaz olan telefon.' },
      { t: 'ayrinti', s: 'Çantada hangisi yok?', c: ['Şemsiye', 'Kitap', 'Telefon'], a: 'Listede kitap, kalem ve telefon var; şemsiye geçmiyor.' },
      { t: 'ayrinti', s: 'Çanta senin. Ne yaparsın?', c: ['Maria’yı ararsın', '5 kişiye sorarsın', 'Kitabı alırsın'], a: '“Please call Maria.” Call, telefon etmek.' },
    ],
  },
  dinle: {
    b: 'What is this?', durum: 'Kayıp eşya masasında görevli, masadaki eşyaları soruyor.', kisi: { A: ['Görevli', 'gbk2'], B: ['Tom', 'gbe'] },
    satir: [['A', 'Hello. Is this your bag?', 'Merhaba. Bu sizin çantanız mı?'], ['B', 'Yes, this is my bag.', 'Evet, bu benim çantam.'], ['A', 'And what is that?', 'Peki, şu ne?'], ['B', 'That is an umbrella. It is not my umbrella.', 'Şu bir şemsiye. Benim şemsiyem değil.'], ['A', 'Is the blue book your book?', 'Mavi kitap sizin mi?'], ['B', 'No. My book is red.', 'Hayır. Benim kitabım kırmızı.']],
    soru: [
      { t: 'ayrinti', s: 'Tom’un olan hangisi?', c: ['Çanta', 'Şemsiye', 'Mavi kitap'], a: '“This is my bag.” Şemsiye ve mavi kitap için “not my / No” diyor.' },
      { t: 'ayrinti', s: 'Tom’un kitabı ne renk?', c: ['Kırmızı', 'Mavi', 'Siyah'], a: '“My book is red.”' },
      { t: 'cikarim', s: 'Şemsiye Tom’a yakın mı, uzak mı?', c: ['Uzak', 'Yakın', 'Elinde'], a: 'İkisi de şemsiye için “that” diyor; “that” uzaktaki şeyi gösterir.' },
    ],
    bosluk: [['Is ___ your bag?', 'this'], ['That is ___ umbrella.', 'an'], ['My book is ___.', 'red']],
    dikte: ['This is my black bag.', 'What is that?'],
  },
  konus: {
    tekrar: ['What is this?', 'This is a red pen.', 'That is an umbrella.', 'Is this your bag?'], odak: '“This” ve “that” derken dil ucu dişte, ses titreşimli: /ð/.',
    rol: { durum: 'Kayıp eşya masasındasın. Masada siyah bir çanta var.', adim: [['Kadın', 'Hello. I have a question.'], [null, 'Selam ver, çantanın onun olup olmadığını sor.', ['Hello. Is this your bag?']], ['Kadın', 'No. My bag is blue.'], [null, 'Uzaktaki mavi çantayı gösterip sor.', ['Is that your bag?', 'Is that blue bag your bag?']], ['Kadın', 'Yes! Thank you.'], [null, 'Rica ederim de.', ['You’re welcome.']]] },
    soru: [['What is this? (Elindeki bir eşyayı göster.)', 'Bu ne?', ['This is a pen.', 'It is my phone.']], ['What colour is your bag?', 'Çantan ne renk?', ['My bag is black.', 'It is black.']]],
    gorsel: { sahne: 'masa', y: 'Masadaki eşyaları renkleriyle söyle.', model: ['This is a red bag.', 'That is a white cup.', 'This is a blue book.'] },
  },
  yaz: {
    sirala: ['This is my blue bag.', 'Is that your umbrella?'],
    cumle: [
      { s: 'Bu kırmızı bir kalem.', d: ['This is a red pen.', 'It is a red pen.', 'It’s a red pen.'], a: 'Sıra: a + red + pen.' },
      { s: 'Şu ne?', d: ['What is that?', 'What’s that?'], a: 'Uzaktaki şey için “that”.' },
      { s: 'Şu benim şemsiyem değil.', d: ['That is not my umbrella.', 'That’s not my umbrella.', 'That isn’t my umbrella.'], a: 'Olumsuzda “not”, “is”ten sonra gelir.' },
    ],
    gorev: { y: 'Kaybettiğin bir çanta için kısa not yaz: çantanın rengi, içinde ne var, hangi numarayı arasınlar (uydurma numara).', enaz: 12, kalip: ['My bag is …', 'In the bag: …', 'Please call …'], gerek: [['renk', /\b(red|blue|black|white|green|brown|grey|gray|yellow)\b/i], ['bir ya da daha çok eşya', /\b(an?|my|two|three) \w+/i], ['arama isteği', /\bcall\b/i]], kontrol: ['Tek eşyanın önüne a ya da an koydum.', 'Renk addan önce.', 'Gerçek numaramı yazmadım.'], model: ['My bag is blue. In the bag: a book, an umbrella and a black phone. Please call 0161 496 0111. Thank you.', 'This is my bag: it is small and red. In the bag: two keys and a pen. Please call me: 0161 496 0122.'] },
  },
};
