export default {
  id: 'a1-4', aksan: 'us',
  kelimeler: [
    ['menu', 'menü', 'ˈmenjuː', 'Can I see the menu, please?', 'Menüyü görebilir miyim, lütfen?'],
    ['order', 'sipariş; sipariş vermek', 'ˈɔːdə', 'Are you ready to order?', 'Sipariş vermeye hazır mısınız?', { b: ['take an order (sipariş almak)'] }],
    ['water', 'su', 'ˈwɔːtə', 'Some water, please.', 'Biraz su, lütfen.', { b: ['a bottle of water (bir şişe su)', 'still / sparkling water (sade / gazlı su)'] }],
    ['bread', 'ekmek', 'bred', 'I don’t want any bread.', 'Ekmek istemiyorum.', { n: 'Sayılmaz: “a bread” değil, “some bread” ya da “a slice of bread”.' }],
    ['soup', 'çorba', 'suːp', 'The soup is hot.', 'Çorba sıcak.', { n: '“Soap” /səʊp/ sabundur.' }],
    ['chicken', 'tavuk', 'ˈtʃɪkɪn', 'I’d like the chicken salad.', 'Tavuklu salata istiyorum.'],
    ['cheese', 'peynir', 'tʃiːz', 'Is there any cheese in it?', 'İçinde peynir var mı?'],
    ['bill', 'hesap (lokantada)', 'bɪl', 'The bill, please.', 'Hesap, lütfen.', { e: ['check (Amerika)'] }],
    ['hungry', 'aç', 'ˈhʌŋɡri', 'I’m not very hungry.', 'Pek aç değilim.', { b: ['thirsty (susamış)'] }],
    ['without', '-siz, olmadan', 'wɪˈðaʊt', 'Coffee without sugar, please.', 'Şekersiz kahve, lütfen.', { n: 'Zıddı: with (ile, -li).' }],
  ],
  dil: {
    konu: [
      { b: 'I’d like …', p: 'Sipariş verirken “I want” kaba durabilir; “I’d like” (I would like) kibar biçimdir. Soru: Would you like …?', o: [['I’d like a tea, please.', 'Bir çay istiyorum, lütfen.'], ['Would you like some water?', 'Su ister misiniz?'], ['Can I have the bill, please?', 'Hesabı alabilir miyim, lütfen?']], h: [['I like a tea, please.', 'I’d like a tea, please.', '“I like tea” çay severim demektir; istek için “I’d like”.']] },
      { b: 'Sayılan ve sayılmayan', p: 'Sayılan: an apple, two apples. Sayılmayan: water, bread, cheese, rice; a / an almaz, çoğul olmaz. Ölçüyle sayarsın: a bottle of water, a cup of coffee.', o: [['a glass of milk', 'bir bardak süt'], ['two cups of tea', 'iki fincan çay']], h: [['two breads', 'two slices of bread', 'Ekmek sayılmaz; dilim sayılır. Kafede “two coffees” (iki kahve) ise doğaldır.']] },
      { b: 'some ve any', p: 'Olumlu cümlede ve ikramda “some”, olumsuzda ve çoğu soruda “any”.', o: [['I have some bread.', 'Biraz ekmeğim var.'], ['We don’t have any soup today.', 'Bugün çorbamız yok.'], ['Is there any milk?', 'Süt var mı?'], ['Would you like some tea?', 'Çay ister misiniz? (ikram: some)']] },
    ],
    alis: [
      { s: 'I’d ___ a chicken salad, please.', c: ['like', 'want', 'likes'], a: '“I’d like” kalıptır: istiyorum (kibar).' },
      { s: 'We don’t have ___ cheese.', c: ['any', 'some', 'a'], a: 'Olumsuz cümlede any.' },
      { s: 'Would you like ___ coffee?', c: ['some', 'any', 'two'], a: 'İkram ederken soru olsa da some kullanılır.' },
      { s: 'a ___ of water (şişe)', d: ['bottle'], a: 'Sayılmayan su, şişeyle sayılır: a bottle of water.' },
      { s: 'Hangisi sayılmaz?', c: ['bread', 'apple', 'egg'], a: 'Elma ve yumurta sayılır; ekmek sayılmaz.' },
      { s: 'Lokantada hesabı nasıl istersin?', c: ['Can I have the bill, please?', 'Give me money, please.', 'I like the bill.'], a: '“Can I have …, please?” kibar istektir.' },
    ],
  },
  telaffuz: { b: 'I’d like, would you', p: '“I’d like” derken /d/ çok kısadır, neredeyse duyulmaz: “ayd layk”. “Would you” konuşmada “wud-yu”, hızlıda “wuju” olur. “l” harfi “would”da okunmaz. “coffee” sözcüğünün başındaki ünlü kısadır.', cift: [['soup', 'soap', 'çorba / sabun'], ['chicken', 'kitchen', 'tavuk / mutfak']] },
  oku: {
    b: 'Harbor Café', tur: 'Menü ve not', metin: ['HARBOR CAFÉ – LUNCH MENU. Soup of the day (tomato): $6. Chicken salad: $11. Cheese sandwich: $8. Fish and rice: $14. Apple pie: $5. Tea or coffee: $3. Water: $2.', 'Lunch special, Monday to Friday, 12.00 to 14.00: soup, a sandwich and a drink for $14.', 'Please note: there are nuts in our apple pie. We don’t have any fish on Mondays. Our sandwiches come with or without cheese. Just ask!'],
    tr: ['HARBOR KAFE – ÖĞLE MENÜSÜ. Günün çorbası (domates): 6 dolar. Tavuklu salata: 11 dolar. Peynirli sandviç: 8 dolar. Balık ve pilav: 14 dolar. Elmalı turta: 5 dolar. Çay ya da kahve: 3 dolar. Su: 2 dolar.', 'Öğle fırsatı, pazartesiden cumaya 12.00–14.00: çorba, sandviç ve içecek 14 dolar.', 'Lütfen dikkat: Elmalı turtamızda kuruyemiş var. Pazartesileri balığımız yok. Sandviçlerimiz peynirli ya da peynirsiz olabilir. Sormanız yeterli!'],
    soru: [
      { t: 'ayrinti', s: 'Çarşamba 13.00’te çorba, sandviç ve çay alıyorsun. En az ne ödersin?', c: ['14 dolar', '17 dolar', '11 dolar'], a: 'Ayrı ayrı 6 + 8 + 3 = 17 dolar; öğle fırsatıyla 14 dolar.' },
      { t: 'ayrinti', s: 'Kuruyemişe alerjisi olan biri neyi yememeli?', c: ['Elmalı turta', 'Domates çorbası', 'Tavuklu salata'], a: '“There are nuts in our apple pie.” Nuts: kuruyemiş (fındık, ceviz gibi).' },
      { t: 'ayrinti', s: 'Pazartesi ne bulamazsın?', c: ['Balık', 'Çorba', 'Kahve'], a: '“We don’t have any fish on Mondays.”' },
      { t: 'anlam', s: '“Just ask!” ne demek?', c: ['Sormanız yeterli', 'Az önce sordu', 'Sormayın'], a: '“Just” burada “yalnızca, yeter ki” anlamında.' },
      { t: 'cikarim', s: 'Öğle fırsatı cumartesi geçerli mi?', c: ['Hayır', 'Evet', 'Yalnız akşam'], a: '“Monday to Friday” yazıyor; hafta sonu yok.' },
    ],
  },
  dinle: {
    b: 'Are you ready to order?', durum: 'Kafede garson sipariş alıyor.', kisi: { A: ['Garson', 'use'], B: ['Müşteri', 'usk'] },
    satir: [['A', 'Hi there. Are you ready to order?', 'Merhaba. Sipariş vermeye hazır mısınız?'], ['B', 'Yes. I’d like the soup, please. Is there any meat in it?', 'Evet. Çorba istiyorum, lütfen. İçinde et var mı?'], ['A', 'No, it’s tomato soup. Would you like some bread with it?', 'Hayır, domates çorbası. Yanında ekmek ister misiniz?'], ['B', 'Yes, please. And a cheese sandwich without tomato.', 'Evet, lütfen. Bir de domatessiz peynirli sandviç.'], ['A', 'Sure. Anything to drink?', 'Tabii. İçecek bir şey?'], ['B', 'Just water, please. A small bottle.', 'Yalnız su, lütfen. Küçük şişe.'], ['A', 'Would you like some apple pie? It’s very good.', 'Elmalı turta ister misiniz? Çok güzeldir.'], ['B', 'No, thank you. Can I have the check, please? I don’t have much time.', 'Hayır, teşekkürler. Hesabı alabilir miyim? Fazla vaktim yok.']],
    soru: [
      { t: 'ayrinti', s: 'Çorbada ne var?', c: ['Domates', 'Et', 'Tavuk'], a: 'Et sorusuna “No, it’s tomato soup” diyor.' },
      { t: 'ayrinti', s: 'Müşteri sandviçi nasıl istiyor?', c: ['Domatessiz', 'Peynirsiz', 'Ekmeksiz'], a: '“A cheese sandwich without tomato.” Without: -siz.' },
      { t: 'ayrinti', s: 'Müşteri hangisini istemiyor?', c: ['Elmalı turta', 'Ekmek', 'Su'], a: 'Turta için “No, thank you”; ekmek için “Yes, please” diyor.' },
      { t: 'cikarim', s: 'Müşteri hesabı neden hemen istiyor?', c: ['Acelesi var', 'Yemeği beğenmedi', 'Parası yok'], a: '“I don’t have much time.”' },
    ],
    bosluk: [['___ you like some bread with it?', 'Would'], ['A cheese sandwich ___ tomato.', 'without'], ['Is there ___ meat in it?', 'any']],
    dikte: ['I’d like some water, please.', 'Can I have the bill, please?'],
  },
  konus: {
    tekrar: ['I’d like a tea, please.', 'Would you like some bread?', 'Without sugar, please.', 'Can I have the bill, please?'], odak: '“I’d like” ile “I like” farkını duyur: /d/ kısa ama orada.',
    rol: { durum: 'Kafede sipariş veriyorsun: çorba, tavuklu salata ve su istiyorsun; tatlı istemiyorsun.', adim: [['Garson', 'Hello. Are you ready to order?'], [null, 'Çorba ve tavuklu salata iste.', ['Yes, I’d like the soup and a chicken salad, please.', 'Yes. Can I have the soup and a chicken salad, please?']], ['Garson', 'Sure. Anything to drink?'], [null, 'Bir şişe su iste.', ['A bottle of water, please.', 'I’d like some water, please.']], ['Garson', 'Would you like some apple pie?'], [null, 'Kibarca reddet, hesabı iste.', ['No, thank you. Can I have the bill, please?', 'No, thanks. The bill, please.']]] },
    soru: [['What do you usually have for breakfast?', 'Kahvaltıda genellikle ne yersin?', ['I usually have bread, cheese and tea.']], ['What food don’t you like?', 'Hangi yiyeceği sevmezsin?', ['I don’t like fish.']]],
    gorsel: { sahne: 'kafe', y: 'Masada ne var, ne yok? some ve any kullan.', model: ['There is some bread on the table.', 'There is a cup of tea.', 'There isn’t any water.'] },
  },
  yaz: {
    sirala: ['I’d like some water, please.', 'We don’t have any soup today.'],
    cumle: [
      { s: 'Şekersiz bir kahve istiyorum, lütfen.', d: ['I’d like a coffee without sugar, please.', 'I would like a coffee without sugar, please.', 'Can I have a coffee without sugar, please?', 'A coffee without sugar, please.', 'I’d like a cup of coffee without sugar, please.'], a: 'Kafede “a coffee” doğaldır; bir fincan kahve demektir.' },
      { s: 'Ekmeğimiz yok.', d: ['We don’t have any bread.', 'We do not have any bread.', 'We have no bread.'], a: 'Olumsuzda any; “We have no bread” de doğrudur.' },
      { s: 'Çay ister misiniz?', d: ['Would you like some tea?', 'Would you like a tea?', 'Would you like a cup of tea?'], a: 'İkramda “Would you like some …?”' },
    ],
    gorev: { y: 'Bir kafeye öğle siparişi mesajı yaz: iki kişilik yemek ve içecek, bir “-siz” isteği, geliş saatin.', enaz: 30, kalip: ['We’d like …', '… without …', 'We can come at …'], gerek: [['kibar istek', /(’d like|would like|can (i|we) have)/i], ['içecek', /\b(water|tea|coffee|juice|milk|cola)\b/i], ['without', /\bwithout\b/i], ['saat', /\bat (\d|\w+)/i], ['rica', /\b(please|thank)/i]], kontrol: ['“I want” yerine “I’d like” ya da “Can we have” kullandım.', 'Sayılmayan yiyeceğe a / an koymadım.', 'Saat ve kişi sayısı açık.'], model: ['Hello. We’d like lunch for two people at half past twelve, please: one chicken salad, one cheese sandwich without tomato, two soups and a bottle of water. Can we have some bread, too? Thank you. Selin', 'Hi, can we have lunch for two people, please? We’d like two plates of fish and rice, one tea without sugar and one coffee. We can come at one o’clock. Thank you, Ali'] },
  },
};
