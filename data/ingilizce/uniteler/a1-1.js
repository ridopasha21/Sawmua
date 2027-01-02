export default {
  id: 'a1-1', aksan: 'gb',
  kelimeler: [
    ['job', 'iş, meslek', 'dʒɒb', 'I love my job.', 'İşimi seviyorum.', { b: ['a new job (yeni bir iş)'], n: '“Job” sayılır: a job. “Work” (iş, çalışma) sayılmaz: “a work” denmez.' }],
    ['work', 'çalışmak; iş', 'wɜːk', 'I work at an airport.', 'Bir havaalanında çalışıyorum.', { b: ['at work (işte)', 'go to work (işe gitmek)'] }],
    ['officer', 'memur, görevli', 'ˈɒfɪsə', 'She is a customs officer.', 'O, gümrük memuru.', { b: ['customs officer (gümrük memuru)', 'police officer (polis memuru)'] }],
    ['driver', 'şoför, sürücü', 'ˈdraɪvə', 'He is a lorry driver.', 'O, kamyon şoförü.', { n: 'Lorry İngiltere’de, truck Amerika’da kullanılır.' }],
    ['engineer', 'mühendis', 'ˌendʒɪˈnɪə', 'Are you an engineer?', 'Mühendis misiniz?', { n: 'Vurgu son hecede.' }],
    ['teacher', 'öğretmen', 'ˈtiːtʃə', 'My wife is a teacher.', 'Eşim öğretmen.'],
    ['airport', 'havaalanı', 'ˈeəpɔːt', 'The airport is big.', 'Havaalanı büyük.', { b: ['at the airport (havaalanında)'] }],
    ['colleague', 'iş arkadaşı', 'ˈkɒliːɡ', 'This is my colleague, Tom.', 'Bu, iş arkadaşım Tom.', { e: ['co-worker (Amerika)'], n: '“-ue” okunmaz.' }],
    ['new', 'yeni', 'njuː', 'He is new here.', 'O burada yeni.'],
    ['meet', 'tanışmak; buluşmak', 'miːt', 'Nice to meet you.', 'Tanıştığımıza memnun oldum.', { b: ['Nice to meet you, too. (Ben de memnun oldum.)'] }],
  ],
  dil: {
    konu: [
      { b: 'am, is, are', p: 'I am; he, she, it is; you, we, they are. Türkçede “o” hepsi içindir; İngilizcede erkek için he, kadın için she, eşya ve hayvan için it denir.', o: [['She is a teacher.', 'O (kadın) öğretmen.'], ['They are from Spain.', 'Onlar İspanya’dan.'], ['We’re colleagues.', 'Biz iş arkadaşıyız.']], h: [['Ayla is teacher. He is nice.', 'Ayla is a teacher. She is nice.', 'Meslekten önce a / an gelir; kadın için she kullanılır.']] },
      { b: 'Olumsuz ve soru', p: 'Olumsuzda fiilden sonra “not” gelir. Soruda fiil başa geçer; kısa cevap verilir.', o: [['He isn’t a driver.', 'O şoför değil.'], ['Are you an engineer? – Yes, I am. / No, I’m not.', 'Mühendis misiniz? – Evet. / Hayır.']], h: [['Yes, I’m.', 'Yes, I am.', 'Olumlu kısa cevapta kısaltma yapılmaz.'], ['I amn’t a driver.', 'I’m not a driver.', '“Amn’t” kullanılmaz.']] },
    ],
    alis: [
      { s: 'Maria is my colleague. ___ is from Italy.', c: ['She', 'He', 'It'], a: 'Maria kadın olduğu için she.' },
      { s: 'Tom and Anna ___ engineers.', c: ['are', 'is', 'am'], a: 'İki kişi: they are.' },
      { s: '– Are you a teacher? – No, I’m ___.', d: ['not'], a: 'Olumsuz kısa cevap: No, I’m not.' },
      { s: 'He is ___ engineer.', c: ['an', 'a', 'the a'], a: 'Meslek adı ünlü sesle başlıyor: an engineer.' },
      { s: 'Soruya çevir: She is from Ankara.', d: ['Is she from Ankara?'], a: '“Is” başa geçer, sonuna soru işareti gelir.' },
      { s: 'Hangisi doğru?', c: ['They aren’t drivers.', 'They not drivers.', 'They don’t are drivers.'], a: '“Be” fiili olumsuzluğu “not” ile yapar; do / don’t almaz.' },
    ],
  },
  telaffuz: { b: 'Kısaltmaları duymak', p: 'Konuşmada “I am” değil “I’m” duyarsın: I’m /aɪm/, he’s /hiːz/, she’s /ʃiːz/, they’re /ðeə/, isn’t /ˈɪznt/. Olumsuzu kaçırmamak için “-n’t”e kulak ver; yardımcı fiil vurgulanır: he ISN’T.', cift: [['he’s', 'his', 'o …-dır / onun'], ['we’re', 'were', 'biz …-iz / idi']] },
  oku: {
    b: 'Our new colleague', tur: 'Kurum içi e-posta', metin: ['Hello everyone,', 'Our new colleague is Elena Petrova. She is from Bulgaria, and she is an engineer. She speaks Bulgarian, English and a little Turkish. Her office is room 21, next to the meeting room.', 'Elena isn’t here today, but she is at work tomorrow at nine. Please say hello!', 'Best wishes, Tom'],
    tr: ['Herkese merhaba,', 'Yeni iş arkadaşımız Elena Petrova. Bulgaristan’dan ve mühendis. Bulgarca, İngilizce ve biraz Türkçe konuşuyor. Ofisi 21 numaralı oda, toplantı odasının yanında.', 'Elena bugün burada değil ama yarın dokuzda işte. Lütfen bir merhaba deyin!', 'İyi dileklerimle, Tom'],
    soru: [
      { t: 'ana', s: 'Tom bu e-postayı neden yazıyor?', c: ['Yeni gelen birini tanıtmak için', 'Toplantıya çağırmak için', 'Oda değişikliğini duyurmak için'], a: 'İlk cümle “Our new colleague is …” ve son istek “Please say hello!”.' },
      { t: 'ayrinti', s: 'Elena’nın mesleği ne?', c: ['Mühendis', 'Öğretmen', 'Şoför'], a: '“She is an engineer.”' },
      { t: 'ayrinti', s: 'Elena ne zaman işte olacak?', c: ['Yarın saat dokuzda', 'Bugün saat dokuzda', 'Gelecek hafta'], a: '“Isn’t here today, but she is at work tomorrow at nine.”' },
      { t: 'cikarim', s: 'Elena ile hangi dilde rahat konuşabilirsin?', c: ['İngilizce', 'Türkçe', 'Almanca'], a: 'Türkçeyi “a little” konuşuyor; İngilizceyi sınırlama olmadan sayıyor.' },
      { t: 'anlam', s: '“next to the meeting room” ne demek?', c: ['toplantı odasının yanında', 'toplantı odasının içinde', 'toplantıdan sonra'], a: '“Next to” yanında, bitişiğinde demektir.' },
    ],
  },
  dinle: {
    b: 'First day', durum: 'Kerem’in ilk iş günü. Emma onu bir iş arkadaşıyla tanıştırıyor.', kisi: { A: ['Emma', 'gbk'], B: ['Kerem', 'gbe'], C: ['Lucy', 'gbk2'] },
    satir: [['A', 'Lucy, this is Kerem. He’s our new colleague.', 'Lucy, bu Kerem. Yeni iş arkadaşımız.'], ['C', 'Nice to meet you, Kerem. Where are you from?', 'Memnun oldum, Kerem. Nerelisin?'], ['B', 'Nice to meet you, too. I’m from Mersin, in Türkiye.', 'Ben de memnun oldum. Türkiye’den, Mersin’denim.'], ['C', 'Are you an engineer?', 'Mühendis misin?'], ['B', 'No, I’m not. I’m a driver. And you?', 'Hayır, değilim. Şoförüm. Ya sen?'], ['C', 'I’m a teacher. I teach English here.', 'Öğretmenim. Burada İngilizce öğretiyorum.'], ['B', 'Great! My English isn’t very good.', 'Harika! İngilizcem pek iyi değil.'], ['C', 'No problem. My class is on Tuesday at six.', 'Sorun değil. Dersim salı günü altıda.']],
    soru: [
      { t: 'ayrinti', s: 'Kerem’in işi ne?', c: ['Şoför', 'Mühendis', 'Öğretmen'], a: 'Mühendis sorusuna “No, I’m not. I’m a driver.” diyor.' },
      { t: 'ayrinti', s: 'Lucy ne iş yapıyor?', c: ['İngilizce öğretiyor', 'Resepsiyonda çalışıyor', 'Kamyon kullanıyor'], a: '“I’m a teacher. I teach English here.”' },
      { t: 'ayrinti', s: 'İngilizce dersi ne zaman?', c: ['Salı, 6’da', 'Perşembe, 6’da', 'Salı, 2’de'], a: '“On Tuesday at six.” Tuesday salı, Thursday perşembedir.' },
      { t: 'cikarim', s: 'Lucy son cümleyi neden söylüyor?', c: ['Kerem derse gelebilir diye', 'Toplantıyı hatırlatmak için', 'Kerem’i uyarmak için'], a: 'Kerem İngilizcesinin iyi olmadığını söyleyince ders saatini veriyor: dolaylı bir davet.' },
    ],
    bosluk: [['He’s our new ___.', 'colleague'], ['Nice to ___ you.', 'meet'], ['My English ___ very good.', 'isn’t', 'is not']],
    dikte: ['She is my new colleague.', 'I’m not an engineer.'],
  },
  konus: {
    tekrar: ['Nice to meet you.', 'This is my colleague, Tom.', 'She’s an engineer.', 'He isn’t from here.'], odak: '“engineer” sözcüğünde vurgu sonda: en-gi-NEER. “an engineer” bağlanarak söylenir.',
    rol: { durum: 'Yeni gelen iş arkadaşınla tanışıyorsun.', adim: [['Anna', 'Hello. I’m Anna. I’m new here.'], [null, 'Adını söyle, memnun olduğunu belirt.', ['Hello, Anna. I’m Deniz. Nice to meet you.', 'Hi, I’m Deniz. Nice to meet you.']], ['Anna', 'Nice to meet you, too. What is your job?'], [null, 'Mesleğini söyle, onun mesleğini sor.', ['I’m a customs officer. What is your job?', 'I’m a driver. And you?']], ['Anna', 'I’m an engineer.'], [null, 'Uzaktaki iş arkadaşını tanıt: Tom, öğretmen.', ['That is Tom. He is a teacher.', 'That’s my colleague, Tom. He’s a teacher.']]] },
    soru: [['What is your job?', 'Mesleğin ne?', ['I’m a customs officer.', 'I work at an airport.']], ['Tell me about a colleague.', 'Bir iş arkadaşını anlat (ad, meslek, yer).', ['This is Elif. She is an engineer. She is from Konya.']]],
    gorsel: { sahne: 'kisiler', y: 'Resimde üç kişi var: öğretmen Sara, şoför Ali, mühendis John. Her birini tek cümleyle tanıt.', model: ['Sara is a teacher.', 'Ali is a driver.', 'John is an engineer.'] },
  },
  yaz: {
    sirala: ['She is not at work today.', 'Are you an engineer?'],
    cumle: [
      { s: 'O (kadın) mühendis değil.', d: ['She is not an engineer.', 'She’s not an engineer.', 'She isn’t an engineer.'], a: 'Üç yazım da doğru.' },
      { s: 'Onlar Almanya’dan.', d: ['They are from Germany.', 'They’re from Germany.'], a: 'Çoğul kişi: they are.' },
      { s: 'Bu, yeni iş arkadaşım.', d: ['This is my new colleague.', 'This is my new co-worker.'], a: 'Birini tanıştırırken “This is …” denir; “He is” ile başlamak bu durumda doğal değildir.' },
    ],
    gorev: { y: 'Bir iş arkadaşını tanıtan kısa bir mesaj yaz: adı, mesleği, nereli olduğu, hangi dilleri konuştuğu ve ofisi. Uydurma biri olabilir.', enaz: 25, kalip: ['This is …', 'He / She is a …', 'He / She is from …'], gerek: [['tanıtma', /\b(this is|our new|my (new )?colleague)\b/i], ['he ya da she', /\b(he|she)\b/i], ['yer', /\bfrom\b/i], ['meslek (a / an)', /\b(is|’s) an? \w+/i]], kontrol: ['Erkek için he / his, kadın için she / her kullandım.', 'Meslekten önce a ya da an var.', 'En az iki cümleyi and ya da but ile bağladım.'], model: ['Hello everyone. This is our new colleague, Ali. He is a driver. He is from Adana, and he speaks Turkish and Arabic. His office is room 8. Please say hello!', 'This is Sara, our new colleague. She is an engineer from Italy. Her English is very good, but her Turkish isn’t good. Her office is room 12.'] },
  },
};
