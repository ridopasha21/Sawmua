// Mesleki yol. Yalnız dil öğretir; muafiyet, miktar ya da vergi bilgisi vermez. Terimler: WCO Glossary of International Customs Terms (Haziran 2024).
export default {
  id: 'm-2', aksan: 'us',
  kaynak: [['WCO Glossary of International Customs Terms (2024): Examination of goods, Personal effects', 'https://www.wcoomd.org/en/topics/facilitation/instrument-and-tools/tools/glossary-of-international-customs-terms.aspx']],
  kelimeler: [
    ['goods', 'eşya, mal', 'ɡʊdz', 'Whose goods are these?', 'Bu eşya kimin?', { n: 'Gümrük dilinde eşyanın karşılığıdır; hep çoğul kullanılır: goods are. “Good” (iyi) ile karıştırma.' }],
    ['gift', 'hediye', 'ɡɪft', 'It is a gift for my friend.', 'Arkadaşıma hediye.', { e: ['present'] }],
    ['personal use', 'kişisel kullanım', 'ˌpɜːsənl ˈjuːs', 'They are for personal use.', 'Bunlar kişisel kullanım için.', { n: '“use” ad iken /juːs/, fiil iken /juːz/ okunur.' }],
    ['box', 'kutu, koli', 'bɒks', 'What is in this box?', 'Bu kutuda ne var?', { b: ['a box of pens (bir kutu kalem)'] }],
    ['empty', 'boş', 'ˈempti', 'The bag is empty.', 'Çanta boş.', { n: 'Zıddı: full (dolu).' }],
    ['heavy', 'ağır', 'ˈhevi', 'This box is very heavy.', 'Bu kutu çok ağır.', { n: 'Zıddı: light (hafif).' }],
    ['perfume', 'parfüm', 'ˈpɜːfjuːm', 'There are two bottles of perfume.', 'İki şişe parfüm var.'],
    ['medicine', 'ilaç', 'ˈmedsn', 'This is my medicine.', 'Bu benim ilacım.', { n: '“Drug” ilaç anlamına da gelir ama çoğu zaman uyuşturucu anlaşılır; yolcuya “medicine” de.' }],
    ['whose', 'kimin', 'huːz', 'Whose bag is this?', 'Bu kimin çantası?', { n: '“Who’s” (who is) ile aynı okunur, yazımı ve anlamı farklıdır.' }],
    ['invoice', 'fatura', 'ˈɪnvɔɪs', 'Do you have an invoice?', 'Faturanız var mı?', { n: 'Bill (hesap, fatura), receipt (fiş), invoice (ticari fatura).' }],
  ],
  dil: {
    konu: [
      { b: 'Eşyayı sormak', p: 'Tek eşya: What is this? Birden çok: What are these? İçini sorarken “in” kullan: What is in the box?', o: [['What is this?', 'Bu ne?'], ['What are these?', 'Bunlar ne?'], ['What’s in the box?', 'Kutuda ne var?'], ['What is it for?', 'Bu ne işe yarar?']], h: [['What is these?', 'What are these?', 'Çoğulda are.'], ['In the box what is?', 'What is in the box?', 'Soru sözcüğü başta.']] },
      { b: 'How many, whose, for', p: 'Sayıyı “How many + çoğul ad”, sahibi “Whose …?”, kimin için olduğunu “Who is it for?” sorar. Sayılmayan eşyada “How much” kullanılır.', o: [['How many phones do you have?', 'Kaç telefonunuz var?'], ['Whose box is this? – It’s mine.', 'Bu kimin kutusu? – Benim.'], ['Who is it for? – It’s for my sister.', 'Kimin için? – Kız kardeşim için.']], h: [['How many perfume?', 'How many bottles of perfume?', 'Sayılmayan eşya kabıyla sayılır.']] },
    ],
    alis: [
      { s: 'What ___ these?', c: ['are', 'is', 'do'], a: 'These çoğul: are.' },
      { s: 'How ___ watches do you have?', c: ['many', 'much', 'old'], a: 'Saat sayılır: How many watches.' },
      { s: '– ___ bag is this? – It’s mine.', c: ['Whose', 'Who', 'Who’s'], a: 'Sahip sorusu: Whose. “Who’s” = who is.' },
      { s: 'It is a gift ___ my brother.', d: ['for'], a: 'Kimin için: for.' },
      { s: 'The goods ___ in the box.', c: ['are', 'is', 'has'], a: '“Goods” çoğul kullanılır.' },
      { s: 'Yolcu “It’s for personal use” diyor. Ne demek?', c: ['Kendi kullanımım için', 'Satmak için', 'Başkasının eşyası'], a: 'Personal use: kişisel kullanım.' },
    ],
  },
  telaffuz: { b: 'goods, use, whose', p: '“Goods” /ɡʊdz/ kısa u ile; “guuds” değil. “Use” ad iken s ile /juːs/ (personal use), fiil iken z ile /juːz/ (I use it) biter. “Medicine” çoğunlukla iki hece: MED-sn.', cift: [['gift', 'give', 'hediye / vermek'], ['full', 'fool', 'dolu / aptal']] },
  oku: {
    b: 'What is in the boxes?', tur: 'Öğretim amaçlı, uydurma eşya notu', metin: ['There are three boxes on the table. Box 1 is small and light. There are two watches and a bottle of perfume in it. They are gifts for the passenger’s parents.', 'Box 2 is big and heavy. There are twelve phones in it. The phones are new, and they are all the same. There isn’t an invoice in the box.', 'Box 3 is open. There is some medicine in it, with the passenger’s name on the label. He says, “This is my medicine. It is for personal use.”'],
    tr: ['Masada üç kutu var. 1. kutu küçük ve hafif. İçinde iki kol saati ve bir şişe parfüm var. Yolcunun anne ve babasına hediye.', '2. kutu büyük ve ağır. İçinde on iki telefon var. Telefonlar yeni ve hepsi aynı. Kutuda fatura yok.', '3. kutu açık. İçinde, etiketinde yolcunun adı yazan ilaç var. Yolcu “Bu benim ilacım. Kişisel kullanım için” diyor.'],
    soru: [
      { t: 'ayrinti', s: 'Hediyeler hangi kutuda?', c: ['1. kutu', '2. kutu', '3. kutu'], a: '“They are gifts for the passenger’s parents” cümlesi 1. kutuyu anlatıyor.' },
      { t: 'ayrinti', s: 'Telefonlar için hangisi doğru?', c: ['On iki tane ve hepsi aynı', 'İki tane ve eski', 'On iki tane ve hepsi farklı'], a: '“Twelve phones … new, and they are all the same.”' },
      { t: 'cikarim', s: 'Bu nota göre memur 2. kutu için hangi soruyu sorabilir?', c: ['What are these phones for?', 'Is this your medicine?', 'Who are your parents?'], a: 'Çok sayıda aynı, yeni eşya var ve fatura yok; ne için olduklarını sormak doğal. Kararı mevzuat verir; burada yalnız soruyu çalışıyoruz.' },
      { t: 'ayrinti', s: 'İlacın yolcuya ait olduğunu ne gösteriyor?', c: ['Etiketteki ad', 'Kutunun rengi', 'Fatura'], a: '“With the passenger’s name on the label.” Label: etiket.' },
      { t: 'anlam', s: '“they are all the same” ne demek?', c: ['hepsi aynı', 'hepsi benim', 'hepsi yeni'], a: 'Same: aynı.' },
    ],
  },
  dinle: {
    b: 'Can you open this box, please?', durum: 'Memur, yolcuya kutudaki eşyayı soruyor. (Yalnız dil örneğidir.)', kisi: { A: ['Memur', 'usk'], B: ['Yolcu', 'use2'] },
    satir: [['A', 'Hello, sir. Whose box is this?', 'Merhaba, beyefendi. Bu kimin kutusu?'], ['B', 'It’s mine.', 'Benim.'], ['A', 'Can you open it, please? What is in it?', 'Açabilir misiniz, lütfen? İçinde ne var?'], ['B', 'There are some books and a coffee machine.', 'Birkaç kitap ve bir kahve makinesi var.'], ['A', 'Is the coffee machine new?', 'Kahve makinesi yeni mi?'], ['B', 'Yes, it is. It’s a gift for my sister.', 'Evet. Kız kardeşime hediye.'], ['A', 'Do you have a receipt?', 'Fişiniz var mı?'], ['B', 'Yes. Here it is. It’s eighty-nine euros.', 'Evet. İşte. Seksen dokuz avro.'], ['A', 'Thank you. And how many books are there?', 'Teşekkürler. Peki kaç kitap var?'], ['B', 'Six. They’re old, and they’re for personal use.', 'Altı. Eski kitaplar, kişisel kullanım için.']],
    soru: [
      { t: 'ayrinti', s: 'Kahve makinesi kimin için?', c: ['Yolcunun kız kardeşi', 'Yolcunun kendisi', 'Yolcunun eşi'], a: '“It’s a gift for my sister.”' },
      { t: 'ayrinti', s: 'Makinenin fiyatı ne?', c: ['89 avro', '98 avro', '80 avro'], a: '“Eighty-nine euros”: 80 + 9.' },
      { t: 'ayrinti', s: 'Kitaplar nasıl?', c: ['Altı tane, eski', 'Altı tane, yeni', 'On altı tane, eski'], a: '“Six. They’re old.”' },
      { t: 'ana', s: 'Memurun sorularının ortak amacı ne?', c: ['Kutuda ne olduğunu ve kimin için olduğunu öğrenmek', 'Yolcuya eşya satmak', 'Yolcunun uçuşunu bulmak'], a: 'Sahip, içerik, yeni–eski, fiş ve adet soruları hep eşyayı tanımak için.' },
    ],
    bosluk: [['___ box is this?', 'Whose'], ['It’s a ___ for my sister.', 'gift'], ['How ___ books are there?', 'many']],
    dikte: ['What is in this box?', 'It is a gift for my mother.'],
  },
  konus: {
    tekrar: ['What is in the box?', 'Whose bag is this?', 'How many phones do you have?', 'Do you have a receipt?'], odak: '“What’s in the box?” birleşik söylenir: wots-in-dı-boks. “whose” z ile biter.',
    rol: { durum: 'Masada büyük bir çanta var. Sahibini, içindekini ve kimin için olduğunu sor.', adim: [['Yolcu', 'Hello.'], [null, 'Çantanın kimin olduğunu sor.', ['Hello. Whose bag is this?', 'Hello. Is this your bag?']], ['Yolcu', 'It’s mine.'], [null, 'Açmasını rica et, içinde ne olduğunu sor.', ['Can you open it, please? What is in it?', 'Could you open it, please? What is in the bag?']], ['Yolcu', 'There are some clothes and a new camera.'], [null, 'Kameranın kimin için olduğunu sor.', ['Who is the camera for?', 'Is the camera for you?']], ['Yolcu', 'It’s a gift for my son.'], [null, 'Fişi olup olmadığını sor.', ['Do you have a receipt?', 'Can I see the receipt, please?']]] },
    soru: [['Describe the things in your bag now.', 'Şu an çantanda ne var?', ['There is a phone, a book and some water in my bag.']], ['What is a good gift from your city?', 'Şehrinden iyi bir hediye ne olur?', ['Turkish delight is a good gift.']]],
    gorsel: { sahne: 'kutu', y: 'Kutudaki eşyaları say ve anlat; sonra iki soru sor.', model: ['There are three phones and two bottles in the box.', 'Whose box is this?', 'What are these for?'] },
  },
  yaz: {
    sirala: ['What is in this box?', 'How many phones do you have?'],
    cumle: [
      { s: 'Bu kimin çantası?', d: ['Whose bag is this?', 'Whose is this bag?'], a: 'İkisi de doğru; ilki daha yaygın.' },
      { s: 'Kutuda üç şişe var.', d: ['There are three bottles in the box.', 'There are 3 bottles in the box.'], a: 'Yerde bulunma: there are.' },
      { s: 'Faturanız var mı?', d: ['Do you have an invoice?', 'Have you got an invoice?', 'Do you have the invoice?'], a: 'An invoice: ünlü sesle başlar.' },
    ],
    gorev: { y: 'Uydurma bir bavulun içini anlatan kısa bir not yaz: en az üç eşya, sayıları, biri hediye, biri kişisel kullanım için.', enaz: 30, kalip: ['There is / are … in the suitcase.', '… is a gift for …', '… is for personal use.'], gerek: [['there is / are', /\bthere (is|are)\b/i], ['sayı', /\b(two|three|four|five|six|seven|eight|nine|ten|twelve|\d+)\b/i], ['hediye', /\b(gifts?|presents?)\b/i], ['kişisel kullanım', /\bpersonal use\b/i]], kontrol: ['Tekilde there is, çoğulda there are.', 'Eşyayı yazdım, sonuç ya da karar yazmadım.', 'Gerçek kişi bilgisi yok.'], model: ['There are some clothes and two pairs of shoes in the suitcase. They are for personal use. There is also a new camera. It is a gift for the passenger’s brother. There are three books. The suitcase is heavy.', 'The bag is small. There is a laptop in it, and it is for personal use. There are four bottles of perfume. Two bottles are gifts. There is a receipt in the bag.'] },
  },
};
