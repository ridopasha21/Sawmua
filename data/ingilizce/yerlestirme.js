// Seviye tespit testi. Basamaklıdır: bir basamakta 6 sorudan 4’ü doğruysa bir sonrakine geçilir. Kabaca başlangıç yeri önerir; sınav sonucu ya da belge değildir.
// Doğru cevap ilk sıradadır, ekranda karışır. `ses` alanı okunur ve cevaptan önce yazısı gösterilmez.
export const BASAMAKLAR = Object.freeze([
  { seviye: 'pa1', aksan: 'gb',
    oku: [
      { m: 'OFFICE. Open: Monday to Friday, 9.00–17.00.', s: 'Ofis hangi gün kapalı?', c: ['Pazar', 'Salı', 'Cuma'], a: '“Monday to Friday” pazartesiden cumaya demektir; pazar bunun dışında.' },
      { m: 'My name is Lucy Stone. I am from Ireland. I speak English and a little Spanish.', s: 'Lucy’nin az bildiği dil hangisi?', c: ['İspanyolca', 'İngilizce', 'İrlandaca'], a: '“A little Spanish”: biraz İspanyolca.' },
    ],
    dinle: [
      { ses: 'My room number is fifteen.', kim: 'gbk', s: 'Oda numarası kaç?', c: ['15', '50', '5'], a: 'Fifteen: vurgu sonda, 15.' },
      { ses: 'Good evening. What is your surname, please?', kim: 'gbe', s: 'Senden ne isteniyor?', c: ['Soyadın', 'Telefonun', 'Yaşın'], a: 'Surname: soyadı.' },
    ],
    dil: [{ s: 'I ___ from Türkiye.', c: ['am', 'is', 'are'], a: 'I + am.' }, { s: 'This is ___ umbrella.', c: ['an', 'a', 'two'], a: 'Ünlü sesten önce an.' }] },
  { seviye: 'a1', aksan: 'us',
    oku: [
      { m: 'Hi Sam, I finish work at five today. Let’s meet at the café next to the bank at half past five. I can’t stay long because my sister is at my house. See you! Kate', s: 'Kate neden uzun kalamıyor?', c: ['Kız kardeşi evinde', 'Bankada işi var', 'İşi beşte başlıyor'], a: '“Because my sister is at my house.”' },
      { m: 'Shirts £20. Buy two and get one free! Only this weekend.', s: '40 sterline en çok kaç gömlek alırsın?', c: ['3', '2', '4'], a: 'İki gömlek 40 sterlin, üçüncüsü bedava.' },
    ],
    dinle: [
      { ses: 'Go straight and turn left at the bank. The hotel is opposite the park.', kim: 'usk', s: 'Otel nerede?', c: ['Parkın karşısında', 'Bankanın yanında', 'Parkın içinde'], a: 'Opposite: karşısında.' },
      { ses: 'I usually start at eight, but today I start at ten because I have a meeting in the evening.', kim: 'use', s: 'Konuşan kişi bugün kaçta başlıyor?', c: ['10’da', '8’de', 'Akşam'], a: '“But today I start at ten.”' },
    ],
    dil: [{ s: 'My sister ___ in a hospital.', c: ['works', 'work', 'is work'], a: 'She → works.' }, { s: '___ any milk in the fridge?', c: ['Is there', 'Are there', 'Has it'], a: 'Milk sayılmaz, tekil: Is there any milk?' }] },
  { seviye: 'a2', aksan: 'gb',
    oku: [
      { m: 'Dear Ms Allen, thank you for your order. Unfortunately, the brown chairs are out of stock until 12 May. We can send the same model in black this week, or you can wait for the brown ones. Please let us know before Friday.', s: 'Ms Allen ne yapmalı?', c: ['İki seçenekten birini cumadan önce bildirmeli', 'Sandalyeleri geri göndermeli', '12 Mayıs’ta mağazaya gitmeli'], a: 'Siyahını bu hafta almak ya da kahverengiyi beklemek: “Please let us know before Friday.”' },
      { m: 'The museum was smaller than we expected, but the guide was so interesting that we stayed for three hours.', s: 'Yazar için hangisi doğru?', c: ['Rehberi beğendi', 'Müzeyi fazla büyük buldu', 'Erken ayrıldı'], a: '“So interesting that we stayed for three hours.”' },
    ],
    dinle: [
      { ses: 'Passengers for flight two one four to Rome, please note that your gate has changed. Please go to gate nineteen. Boarding starts in twenty minutes.', kim: 'gbk2', s: 'Duyuru neyin değiştiğini söylüyor?', c: ['Kapının', 'Uçuş numarasının', 'Varış şehrinin'], a: '“Your gate has changed.”' },
      { ses: 'I was going to drive, but it started to snow, so I took the train instead.', kim: 'gbe', s: 'Konuşan kişi nasıl gitti?', c: ['Trenle', 'Arabayla', 'Gitmedi'], a: '“I took the train instead”: onun yerine trene bindi.' },
    ],
    dil: [{ s: 'I ___ him at the airport yesterday.', c: ['met', 'meet', 'have met'], a: 'Yesterday bitmiş zaman: past simple.' }, { s: 'This box is ___ than that one.', c: ['heavier', 'more heavy', 'heaviest'], a: 'İki şey karşılaştırılıyor: heavy → heavier.' }] },
  { seviye: 'b1', aksan: 'us',
    oku: [
      { m: 'Although the new system was supposed to save time, most employees say they now spend longer on simple tasks. Managers believe this will change once everyone has completed the training.', s: 'Yöneticilerin görüşü ne?', c: ['Eğitim tamamlanınca durum düzelecek', 'Sistem kaldırılmalı', 'Çalışanlar haksız yere yakınıyor'], a: '“This will change once everyone has completed the training.”' },
      { m: 'I’d be grateful if you could confirm whether the documents have been sent. We have not received anything so far, and the deadline is tomorrow.', s: 'Yazarın asıl amacı ne?', c: ['Belgelerin gönderilip gönderilmediğini öğrenmek', 'Süre uzatımı istemek', 'Belgelerin alındığını bildirmek'], a: '“If you could confirm whether the documents have been sent.”' },
    ],
    dinle: [
      { ses: 'We had already left the building when the alarm went off, so none of us actually heard it.', kim: 'use2', s: 'Alarm çaldığında konuşanlar neredeydi?', c: ['Dışarıda', 'Binanın içinde', 'Merdivende'], a: '“Had already left”: alarmdan önce çıkmışlardı.' },
      { ses: 'If I were you, I would call them first rather than send another e-mail. They hardly ever check their inbox.', kim: 'usk', s: 'Konuşan kişi ne öneriyor?', c: ['Telefon etmeyi', 'Bir e-posta daha göndermeyi', 'Beklemeyi'], a: '“I would call them first rather than send another e-mail.”' },
    ],
    dil: [{ s: 'The report ___ by the team last week.', c: ['was written', 'wrote', 'has written'], a: 'Rapor yazılır: edilgen, geçmiş.' }, { s: 'She asked me where ___.', c: ['I worked', 'did I work', 'do I work'], a: 'Dolaylı soruda düz cümle sırası.' }] },
  { seviye: 'b2', aksan: 'gb',
    oku: [
      { m: 'The committee stopped short of recommending an outright ban, arguing instead that stricter reporting requirements would address most of the concerns raised without placing an undue burden on smaller firms.', s: 'Kurul ne önerdi?', c: ['Daha sıkı bildirim yükümlülüğü', 'Tam yasak', 'Küçük firmalara muafiyet'], a: '“Stopped short of recommending an outright ban”: yasağa kadar gitmedi; “stricter reporting requirements” önerdi.' },
      { m: 'Had the supplier notified us earlier, the delay could have been avoided.', s: 'Cümleden ne anlaşılıyor?', c: ['Tedarikçi geç haber verdi', 'Gecikme yaşanmadı', 'Tedarikçi erken haber verdi'], a: '“Had … notified” = if … had notified: gerçekte erken haber verilmedi.' },
    ],
    dinle: [
      { ses: 'It’s not that the proposal is flawed as such. I just wonder whether we’ve given enough thought to what happens if demand drops.', kim: 'gbe', s: 'Konuşan kişinin tutumu ne?', c: ['Bir riske dikkat çekiyor', 'Öneriyi reddediyor', 'Öneriyi olduğu gibi destekliyor'], a: 'Öneriyi kusurlu bulmuyor; talep düşerse ne olacağını sorguluyor.' },
      { ses: 'By the time the results come out, we will have been working on this for almost a year, which, frankly, is longer than any of us had bargained for.', kim: 'gbk', s: 'Süre için ne düşünüyorlar?', c: ['Beklediklerinden uzun', 'Tam planlandığı gibi', 'Beklediklerinden kısa'], a: '“Longer than any of us had bargained for”: kimse bu kadarını beklemiyordu.' },
    ],
    dil: [{ s: 'He denied ___ the document.', c: ['having seen', 'to have seen', 'see'], a: '“Deny” fiilinden sonra -ing gelir.' }, { s: '___ the heavy traffic, they arrived on time.', c: ['Despite', 'Although', 'However'], a: 'Ardından isim öbeği geliyor: Despite.' }] },
  { seviye: 'c1', aksan: 'us',
    oku: [
      { m: 'While the author concedes that the data are suggestive, she is at pains to point out that correlation, however striking, falls well short of proof, and that the more sweeping claims made on its behalf should be treated accordingly.', s: 'Yazarın kapsamlı iddialara tutumu ne?', c: ['Temkinle karşılanmalı', 'Kanıtlanmış sayılmalı', 'Hiç yayımlanmamalı'], a: '“Should be treated accordingly”: kanıt olmadığına göre ihtiyatla ele alınmalı.' },
      { m: 'The minister’s carefully worded reply was notable less for what it said than for what it conspicuously left out.', s: 'Cümle neyi ima ediyor?', c: ['Yanıt bilerek bir konudan kaçındı', 'Yanıt fazla uzundu', 'Yanıt herkesi ikna etti'], a: '“Conspicuously left out”: göze çarpacak biçimde dışarıda bırakılan şey önemli.' },
    ],
    dinle: [
      { ses: 'I wouldn’t go so far as to call it a failure, but let’s just say nobody will be rushing to repeat the exercise.', kim: 'usk', s: 'Konuşan kişi ne düşünüyor?', c: ['İş kötü geçti', 'İş başarılıydı', 'İş hemen tekrarlanmalı'], a: 'Yumuşatılmış eleştiri: kimse tekrarlamak istemeyecek.' },
      { ses: 'Not until the audit was well under way did anyone think to question the original figures, by which point the damage had been done.', kim: 'use', s: 'Rakamlar ne zaman sorgulandı?', c: ['Denetim epey ilerledikten sonra', 'Denetim başlamadan önce', 'Hiç sorgulanmadı'], a: '“Not until the audit was well under way did anyone …”: ancak denetim ilerleyince.' },
    ],
    dil: [{ s: 'Seldom ___ such a clear explanation.', c: ['have I heard', 'I have heard', 'I heard'], a: 'Olumsuz zarf başa gelince devrik yapı kurulur.' }, { s: 'The proposal was rejected on the ___ that it lacked detail.', c: ['grounds', 'reasons', 'basis of'], a: 'Kalıp: on the grounds that …' }] },
]);

/** Konuşma ve yazma testle ölçülemez; kişi kendini değerlendirir. Art arda “yapabilirim” denen son basamak alınır. */
export const OZ = Object.freeze({
  konus: [['pa1', 'Adımı, ülkemi ve telefonumu söyleyebilirim.'], ['a1', 'İşimi ve günümü basit cümlelerle anlatabilirim.'], ['a2', 'Dün yaptıklarımı ve planımı anlatabilir, kısa işlemleri yürütebilirim.'], ['b1', 'Bir olayı sırasıyla anlatıp görüşümü gerekçesiyle söyleyebilirim.'], ['b2', 'İş görüşmesinde ya da toplantıda akıcı biçimde tartışabilirim.'], ['c1', 'Karmaşık bir konuyu ayrıntılı ve nüanslı biçimde savunabilirim.']],
  yaz: [['pa1', 'Bir forma adımı, ülkemi ve numaramı yazabilirim.'], ['a1', 'Birbirine bağlı beş altı basit cümle yazabilirim.'], ['a2', 'Kısa bir iş e-postası yazabilirim.'], ['b1', 'Olay özeti ya da gerekçeli paragraf yazabilirim.'], ['b2', 'Düzenli bir rapor ya da görüş yazısı yazabilirim.'], ['c1', 'Karmaşık konuda okura göre ayarlanmış uzun metin yazabilirim.']],
});
