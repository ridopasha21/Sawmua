// Pre-A1 seviye sonu değerlendirmesi. Resmî sınav değildir; puanlanan bölümler kesin cevaplıdır, konuşma ve serbest yazma puanlanmaz.
export default {
  id: 'pa1-son', tip: 'degerlendirme', seviye: 'pa1', aksan: 'gb',
  dil: { alis: [
    { s: 'My name ___ Elif.', c: ['is', 'are', 'am'], a: '“My name” + is.' },
    { s: 'I ___ from Türkiye.', c: ['am', 'is', 'speak'], a: '“I” + am.' },
    { s: '___ are you from?', c: ['Where', 'What', 'How'], a: 'Yer sorusu: Where.' },
    { s: 'This is ___ umbrella.', c: ['an', 'a', 'my an'], a: 'Ünlü sesten önce an.' },
    { s: 'I have three ___. (key)', d: ['keys'], a: 'Sayıdan sonra çoğul.' },
    { s: 'See you ___ Friday ___ ten.', c: ['on / at', 'at / on', 'in / on'], a: 'Günle on, saatle at.' },
    { s: 'Hangisi doğru?', c: ['I speak English.', 'I am speak English.', 'I speaks English.'], a: '“Speak” yalın fiildir, önüne am gelmez.' },
    { s: '– Thank you. – You’re ___.', d: ['welcome'], a: 'Rica ederim: You’re welcome.' },
  ] },
  oku: {
    b: 'A note for Selin', tur: 'Not', metin: ['Hello Selin. My name is Peter Wood. I am from Canada. I speak English and a little Turkish.', 'Your black bag is in my office. My office is room 15. I am here today from ten to four. Tomorrow is Sunday and the office is closed. Please call me. My number is 0161 496 0180. Thank you. Peter'],
    tr: ['Merhaba Selin. Adım Peter Wood. Kanada’danım. İngilizce ve biraz Türkçe konuşurum.', 'Siyah çantanız benim ofisimde. Ofisim 15 numaralı oda. Bugün ondan dörde kadar buradayım. Yarın pazar ve ofis kapalı. Lütfen beni arayın. Numaram 0161 496 0180. Teşekkürler. Peter'],
    soru: [
      { t: 'ana', s: 'Peter neden yazıyor?', c: ['Selin’in çantası onda olduğu için', 'Selin’le tanışmak istediği için', 'Ofisini taşıdığı için'], a: '“Your black bag is in my office.”' },
      { t: 'ayrinti', s: 'Ofis hangi odada?', c: ['15', '50', '5'], a: '“Room 15.”' },
      { t: 'cikarim', s: 'Bugün günlerden ne?', c: ['Cumartesi', 'Pazar', 'Cuma'], a: 'Yarın pazarsa (“Tomorrow is Sunday”) bugün cumartesidir.' },
      { t: 'ayrinti', s: 'Peter bugün saat kaça kadar ofiste?', c: ['4', '10', '5'], a: '“From ten to four.”' },
      { t: 'ayrinti', s: 'Peter hangi dili az biliyor?', c: ['Türkçe', 'İngilizce', 'Fransızca'], a: '“A little Turkish.”' },
    ],
  },
  dinle: {
    b: 'At the hotel', durum: 'Bir konuk otele giriş yapıyor.', kisi: { A: ['Resepsiyonist', 'gbk2'], B: ['Konuk', 'gbe'] },
    satir: [['A', 'Good afternoon. What is your surname, please?', 'İyi günler. Soyadınız ne, lütfen?'], ['B', 'It is Lane. L, A, N, E.', 'Lane. L, A, N, E.'], ['A', 'Thank you, Mr Lane. Where are you from?', 'Teşekkürler, Bay Lane. Nerelisiniz?'], ['B', 'I am from Australia.', 'Avustralya’danım.'], ['A', 'Your room is number thirty. Here is your key.', 'Odanız otuz numara. Buyurun, anahtarınız.'], ['B', 'Thank you. Is that my bag?', 'Teşekkürler. Şu benim çantam mı?'], ['A', 'The blue bag? Yes, it is. Breakfast is from seven to ten.', 'Mavi çanta mı? Evet. Kahvaltı yediden ona kadar.']],
    soru: [
      { t: 'ayrinti', s: 'Konuğun soyadı nasıl yazılıyor?', c: ['LANE', 'LINE', 'LENA'], a: 'L, A (“ey”), N, E (“i”).' },
      { t: 'ayrinti', s: 'Konuk nereli?', c: ['Avustralyalı', 'Avusturyalı', 'Amerikalı'], a: 'Australia Avustralya’dır; Avusturya “Austria”.' },
      { t: 'ayrinti', s: 'Oda numarası kaç?', c: ['30', '13', '3'], a: 'Thirty: vurgu başta, son hece kısa.' },
      { t: 'ayrinti', s: 'Çanta ne renk?', c: ['Mavi', 'Siyah', 'Kırmızı'], a: '“The blue bag? Yes, it is.”' },
      { t: 'ayrinti', s: 'Kahvaltı kaçta bitiyor?', c: ['10’da', '7’de', '9’da'], a: '“From seven to ten.”' },
    ],
    bosluk: [], dikte: ['Where are you from?', 'My room number is thirty.'],
  },
  yaz: {
    sirala: [],
    cumle: [
      { s: 'Türkiye’denim ve biraz İngilizce konuşurum.', d: ['I’m from Türkiye and I speak a little English.', 'I am from Türkiye and I speak a little English.', 'I’m from Turkey and I speak a little English.', 'I am from Turkey and I speak a little English.'], a: 'İki cümle “and” ile bağlanır. Ülkenin resmî İngilizce adı Türkiye’dir; Turkey de yaygın kullanılır.' },
      { s: 'Bu benim kırmızı çantam.', d: ['This is my red bag.'], a: 'My + renk + ad.' },
      { s: 'Cumartesi dokuzdan bire kadar açığız.', d: ['We are open on Saturday from nine to one.', 'We’re open on Saturday from nine to one.', 'We are open from nine to one on Saturday.', 'We’re open from nine to one on Saturday.', 'On Saturday we are open from nine to one.', 'On Saturday, we are open from nine to one.'], a: 'Gün ile saat aralığının yeri değişebilir.' },
    ],
    gorev: { y: 'Kendini tanıtan kısa bir not yaz: adın, nereli olduğun, konuştuğun diller ve hangi gün, saat kaçta buluşabileceğiniz.', enaz: 20, kalip: [], gerek: [['ad', /\b(my name is|i am|i’m)\b/i], ['nereli', /\bfrom\b/i], ['dil', /\bspeak\b/i], ['gün ya da saat', /\b(on \w+day|at \w+|tomorrow|today)\b/i]], kontrol: ['Dört bilgi de var.', 'Her cümlede fiil var (am, is, speak …).', 'Özel adlar ve günler büyük harfle başlıyor.'], model: ['Hello. My name is Elif. I am from Bursa, in Türkiye. I speak Turkish and a little English. See you on Monday at ten o’clock.'] },
  },
  konus: {
    tekrar: [], odak: '',
    soru: [['What is your name? Please spell your surname.', 'Adını söyle, soyadını harfle.', ['My name is Deniz Kaya. K, A, Y, A.']], ['Where are you from? What languages do you speak?', 'Nerelisin, hangi dilleri konuşuyorsun?', ['I’m from Türkiye. I speak Turkish and a little English.']], ['What is this? What colour is it?', 'Yanındaki bir eşyayı göster: ne ve ne renk?', ['This is my phone. It is black.']]],
  },
};
