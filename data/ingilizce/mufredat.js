// İngilizce müfredatı: Pre-A1–C1 genel yol ve ayrı mesleki yol. Hedefler, CEFR Companion Volume (Avrupa Konseyi, 2020) ölçeklerine göre kendi cümlelerimizle yazıldı; tanımlayıcı metinleri kopyalanmadı.
// Dersi yazılmamış ünite `HAZIR` listesinde yoktur; sayfa onu “hazırlanıyor” diye gösterir. Liste, uniteler/ klasörüyle aynı olmalıdır (tests/ingilizce.test.js).
export const KAYNAK = Object.freeze({
  ad: 'Common European Framework of Reference for Languages: Learning, teaching, assessment – Companion volume (Avrupa Konseyi, 2020)',
  adres: 'https://rm.coe.int/16809ea0d4',
  olcek: { okuma: ['Overall reading comprehension'], dinleme: ['Overall oral comprehension'], konusma: ['Overall oral production', 'Overall oral interaction', 'Phonological control'], yazma: ['Overall written production', 'Overall written interaction'], dil: ['General linguistic range', 'Vocabulary range', 'Grammatical accuracy'] },
  // 2020 cildinde bu ölçeklerin Pre-A1 satırı yok; oradaki hedefler A1’e hazırlık olarak bizim seçimimizdir.
  preA1Yok: ['Vocabulary range', 'Phonological control'],
});

export const HAZIR = Object.freeze(['pa1-1', 'pa1-2', 'pa1-3', 'pa1-4', 'pa1-5', 'pa1-6', 'pa1-son', 'a1-1', 'a1-2', 'a1-3', 'a1-4', 'a1-5', 'a1-6', 'm-1', 'm-2']);

const S = (id, ad, ozet, turkce, hedef, son) => ({ id, ad, ozet, turkce, hedef, son });
export const SEVIYELER = Object.freeze([
  S('pa1', 'Pre-A1', 'Harfler, sesler, sayılar ve ilk kalıplar', 'Bütün açıklama ve yönergeler Türkçe; her cümlenin çevirisi var.', {
    okuma: 'Tabela, form ve çok kısa mesajda bildiğim sözcükleri tanırım.', dinleme: 'Yavaş ve tane tane söylenen ad, sayı, saat ve selamı anlarım.', konusma: 'Adımı, ülkemi ve telefonumu hazır kalıplarla söylerim.', yazma: 'Adımı ve temel bilgilerimi bir forma yazarım; örneğe bakarak tek cümle kurarım.',
  }, 'Kısa form ve mesaj okuma, yavaş diyalog, dil soruları, dikte ve form doldurma; üç konuşma görevi.'),
  S('a1', 'A1', 'Kendini tanıtma ve günlük ihtiyaçlar', 'Açıklamalar Türkçe; örneklerin çevirisi dokununca açılır.', {
    okuma: 'Kısa mesaj, menü, ilan ve basit tanıtım yazısından aradığım bilgiyi bulurum.', dinleme: 'Yavaş ve açık konuşulan günlük diyalogda kim, ne, nerede, ne zaman sorularını cevaplarım.', konusma: 'Kendimi, ailemi, işimi anlatır; fiyat, yer ve saat sorarım.', yazma: 'Birbirine and, but ile bağlı beş altı basit cümle yazarım.',
  }, 'İki kısa metin, iki diyalog, dil soruları, dikte, 40–50 sözcüklük mesaj; dört konuşma görevi.'),
  S('a2', 'A2', 'Günlük konuşma, seyahat ve temel iş İngilizcesi', 'Yönergeler iki dilde; dil bilgisi açıklaması Türkçe.', {
    okuma: 'Kısa iş e-postası, ilan, yönerge ve basit haberin ana fikrini ve ayrıntısını bulurum.', dinleme: 'Bildiğim konuda, açık bir konuşmanın ana noktasını ve kısa duyuruyu yakalarım.', konusma: 'Geçmiş bir olayı ve planımı birkaç cümleyle anlatır, kısa işlemleri yürütürüm.', yazma: 'because, so, when ile bağlı kısa paragraf ve rutin e-posta yazarım.',
  }, 'Üç metin, üç kayıt, dil soruları, dikte, 70–90 sözcüklük e-posta; karşılıklı rol ve anlatım görevi.'),
  S('b1', 'B1', 'Bağımsız iletişim, iş yazışması ve olay anlatımı', 'Yönergeler İngilizce; zor noktada Türkçe ipucu açılır.', {
    okuma: 'İş yazışması, haber ve kısa raporda düşünceyi izler, yazarın amacını belirlerim.', dinleme: 'Normal hıza yakın, açık konuşulan iş ve günlük konuşmanın ana noktalarını izlerim.', konusma: 'Bir olayı sırayla anlatır, görüşümü gerekçesiyle söyler, beklenmedik soruya cevap veririm.', yazma: 'Giriş, gelişme ve sonucu olan paragraf, e-posta ve olay özeti yazarım.',
  }, 'Üç metin, üç kayıt, dil soruları, 120–150 sözcüklük yazı; olay anlatımı ve hazırlıksız görüşme.'),
  S('b2', 'B2', 'Akıcı iletişim, mesleki görüşme ve ayrıntılı metin', 'Ders İngilizce; Türkçe yalnız sözlükte ve karşılaştırma notunda.', {
    okuma: 'Uzun rapor, makale ve yönetmelik özetinde bilgiyi tarar, farklı görüşleri ayırırım.', dinleme: 'Doğal hızda toplantı, sunum ve haberin akışını izlerim.', konusma: 'Görüşmede akıcı konuşur, öneri ve itirazımı gerekçelendirir, uzlaşma ararım.', yazma: 'Rapor, görüş yazısı ve resmî yazışmayı uygun üslupla yazarım.',
  }, 'Üç uzun metin, üç kayıt, dil soruları, 200–250 sözcüklük rapor ya da görüş yazısı; sunum ve tartışma.'),
  S('c1', 'C1', 'İleri mesleki ve akademik iletişim', 'Ders bütünüyle İngilizce.', {
    okuma: 'Uzun ve karmaşık metinde örtük anlamı, tonu ve yazarın tutumunu saptarım.', dinleme: 'Yapısı belirgin olmayan uzun konuşmayı, farklı aksanlarla izlerim.', konusma: 'Karmaşık konuyu ayrıntılı ve nüanslı anlatır, tartışmayı yönetirim.', yazma: 'Karmaşık konuda düzenli, kaynaklı ve okura göre ayarlanmış rapor ve deneme yazarım.',
  }, 'Üç karmaşık metin, üç kayıt, dil soruları, 300–350 sözcüklük rapor; sunum, soru-cevap ve aracılık görevi.'),
]);

// Ünite: [kimlik, ad, hedef (ölçülebilir), dil bilgisi, kelime alanı, telaffuz, okuma, dinleme, konuşma, yazma]
const U = (id, ad, hedef, dil, kelime, ses, oku, dinle, konus, yaz) => ({ id, seviye: id.split('-')[0], ad, hedef, dil, kelime, ses, oku, dinle, konus, yaz });
export const UNITELER = Object.freeze([
  U('pa1-1', 'Harfler ve adın', 'Adını ve soyadını harf harf söyler, duyduğun adı yazarsın.', 'My name is … / I am …; my, your', 'ad, soyad, harf, rica', '26 harfin adı; A–E–I karışıklığı', 'Ad kartı', 'Danışmada ad harfletme', 'Adını söyleme ve harfleme', 'Ad formu'),
  U('pa1-2', 'Selam ve kibar sözler', 'Günün saatine göre selam verir, hâl hatır sorar, teşekkür ve rica edersin.', 'How are you? / I’m fine.; hazır kalıplar', 'selam, veda, teşekkür, özür', '/θ/ ve /ð/: thank, this', 'Kısa mesajlaşma', 'Sabah karşılaşması', 'Selamlaşma ve vedalaşma', 'Kısa teşekkür mesajı'),
  U('pa1-3', 'Sayılar ve telefon', '0–20 arası sayıları ve telefon numarasını söyler, duyunca yazarsın.', 'What is your …? It is …; çoğul -s', 'sayılar, telefon, oda, yaş', 'three–tree, thirteen vurgusu', 'İletişim kartı', 'Telefon numarası alma', 'Numara sorma ve söyleme', 'İletişim formu'),
  U('pa1-4', 'Ülke ve dil', 'Nereli olduğunu ve hangi dilleri konuştuğunu söyler, karşındakine sorarsın.', 'I’m from … / I speak …; where', 'ülke, milliyet, dil', '/w/ ve /v/: where, very', 'Tanıtım kartları', 'Otobüste tanışma', 'Ülke ve dil sorma', 'Üç cümlelik tanıtım'),
  U('pa1-5', 'Çevremdeki eşya', 'Yakındaki ve uzaktaki eşyanın adını ve rengini söyler, “Bu ne?” diye sorarsın.', 'this / that; a / an; sıfatın yeri', 'eşya, renk', 'a–an bağlaması; /æ/: bag', 'Kayıp eşya notu', 'Masadaki eşyalar', 'Eşya ve renk söyleme', 'Eşya etiketi'),
  U('pa1-6', 'Saat, gün ve işaretler', 'Saati, günü ve açılış kapanış saatini anlar ve söylersin.', 'It’s … o’clock; at / on', 'gün, saat, tabela', 'thirteen–thirty; gün adlarında vurgu', 'Kapıdaki yazılar', 'Saat ve gün sorma', 'Randevu saati söyleme', 'Açılış saati notu'),

  U('a1-1', 'Tanışma ve meslek', 'Kendini ve bir başkasını ad, meslek, ülke ve şehirle tanıtırsın.', 'am / is / are; he, she; olumsuz ve soru', 'meslek, iş yeri', 'kısaltmalar: I’m, he’s, isn’t', 'Yeni iş arkadaşı', 'İlk gün tanışması', 'Birini tanıtma', 'Tanıtım mesajı'),
  U('a1-2', 'Aile ve ev', 'Aileni ve evini anlatır, kaç kişi ve kaç oda olduğunu sorarsın.', 'have / has; my, his, her, our; çoğul', 'aile, oda, eşya', 'çoğul -s: /s/, /z/, /ɪz/', 'Aile e-postası', 'Fotoğrafa bakarak konuşma', 'Fotoğraf betimleme', 'Ailem paragrafı'),
  U('a1-3', 'Günlük düzen ve vardiya', 'Gündüz ve gece vardiyasında günün nasıl geçtiğini saatleriyle anlatırsın.', 'present simple; do / does; always, usually, never', 'günlük işler, vardiya', '3. tekil -s: works, finishes', 'Vardiya yazısı', 'İş düzeni üzerine konuşma', 'Gününü anlatma', 'Bir günüm'),
  U('a1-4', 'Yiyecek, içecek, sipariş', 'Kafede sipariş verir, ne istediğini ve istemediğini söylersin.', 'I’d like …; some / any; sayılabilen–sayılamayan', 'yiyecek, içecek, menü', 'would like: /wʊd/; /ɒ/ ve /əʊ/', 'Kafe menüsü', 'Kafede sipariş', 'Sipariş verme', 'Sipariş mesajı'),
  U('a1-5', 'Alışveriş ve fiyat', 'Fiyat, beden ve renk sorar, söylenen fiyatı anlarsın.', 'How much …?; this / these; 100–1000', 'giyim, para, beden', '/ʃ/ ve /s/; -teen ve -ty', 'Mağaza duyurusu', 'Mağazada', 'Ürün sorma', 'Ürün sorusu e-postası'),
  U('a1-6', 'Yer ve yön', 'Bir yerin nerede olduğunu sorar, basit yol tarifini anlar ve verirsin.', 'there is / are; in, on, next to, opposite; emir', 'şehir, bina, yön', 'soru tonlaması; /r/', 'Otel yol tarifi', 'Yol sorma', 'Yol tarif etme', 'Yol tarifi mesajı'),
  U('a1-7', 'Şu anda ne oluyor?', 'O anda yapılan işi anlatır, telefonda ne yaptığını söylersin.', 'present continuous; şimdi–genelde ayrımı', 'eylemler, hava', '-ing sesi /ŋ/', 'Canlı mesaj akışı', 'Telefon konuşması', 'Resimde olanı anlatma', 'Anlık durum mesajı'),
  U('a1-8', 'Beceri, izin ve rica', 'Ne yapabildiğini söyler, izin ister, basit ricada bulunursun.', 'can / can’t; Can I …? Could you …?', 'beceri, iş gereçleri', 'can /kən/ ve can’t', 'İş ilanı', 'Ofiste rica', 'İzin isteme', 'Kısa başvuru notu'),
  U('a1-9', 'Planlar', 'Hafta sonu ve tatil planını anlatır, davet eder ve daveti cevaplarsın.', 'going to; Let’s …; zaman sözleri', 'boş zaman, mevsim, giyim', 'going to akışı', 'Davet mesajı', 'Plan yapma', 'Davet etme', 'Davete cevap'),
  U('a1-10', 'Sağlık ve ihtiyaç', 'Kendini nasıl hissettiğini söyler, eczanede derdini anlatırsın.', 'have to, need, should (giriş)', 'vücut, rahatsızlık, ilaç', '/h/: head, hand', 'İlaç etiketi', 'Eczanede', 'Yardım isteme', 'İzin mesajı'),
  U('a1-11', 'Dün ne yaptın?', 'Dün ve geçen hafta yaptıklarını kısa cümlelerle anlatırsın.', 'was / were; past simple (düzenli, sık düzensizler)', 'geçmiş zaman sözleri', '-ed: /t/, /d/, /ɪd/', 'Seyahat günlüğü', 'Hafta sonu sohbeti', 'Dünü anlatma', 'Kısa günlük'),
  U('a1-12', 'Ulaşım ve bilet', 'Bilet alır, kalkış saatini ve peronu sorar, tarifeyi okursun.', 'zaman edatları: at, on, in, from … to', 'ulaşım, bilet, tarife', 'saat ve platform sayıları', 'Tren tarifesi', 'Gişede', 'Bilet alma', 'Buluşma mesajı'),

  U('a2-1', 'Seni biraz tanıyayım', 'Geçmişini, ilgi alanını ve işini ayrıntıyla anlatırsın.', 'past simple tekrar; used to', 'eğitim, hobi', 'used to /juːstə/', 'Çalışan profili', 'Tanışma söyleşisi', 'Kendi hikâyen', 'Kısa özgeçmiş'),
  U('a2-2', 'Havaalanı ve uçuş', 'Uçuş işlemini yapar, duyuruyu anlar, gecikmeyi sorarsın.', 'will (anlık karar); present simple ile tarife', 'uçuş, bagaj', 'duyuru vurgusu', 'Uçuş bilgi sayfası', 'Kapı duyurusu', 'Kontuarda konuşma', 'Gecikme mesajı'),
  U('a2-3', 'Otel ve konaklama', 'Oda ayırtır, sorunu söyler, çözüm istersin.', 'Could I …? / would like to; too, enough', 'otel, oda, sorun', 'kibar tonlama', 'Otel yorumu', 'Resepsiyonda', 'Sorun bildirme', 'Rezervasyon e-postası'),
  U('a2-4', 'Karşılaştırma', 'İki ürünü, yeri ya da seçeneği karşılaştırıp seçersin.', 'comparative, superlative; as … as', 'sıfatlar, ürün özelliği', '/ə/ ve than', 'Ürün karşılaştırması', 'Karar konuşması', 'Seçim yapma', 'Öneri mesajı'),
  U('a2-5', 'Telefon ve mesaj', 'Telefonda kendini tanıtır, not alır, mesaj bırakırsın.', 'can, could; yer tutan it, there', 'telefon kalıpları', 'harf ve sayı teyidi', 'Telefon notları', 'Sesli mesaj', 'Arama yapma', 'Telefon notu'),
  U('a2-6', 'Temel iş e-postası', 'Bilgi isteyen ve bilgi veren kısa e-posta yazarsın.', 'istek kalıpları; because, so', 'e-posta sözleri', 'bağlama: send it', 'İki iş e-postası', 'E-posta hakkında görüşme', 'İstek bildirme', 'Bilgi isteme e-postası'),
  U('a2-7', 'Toplantı ayarlama', 'Gün ve saat önerir, değiştirir, teyit edersin.', 'present continuous (gelecek); prepositions of time', 'takvim, toplantı', 'gün ve ay vurgusu', 'Takvim yazışması', 'Randevu değiştirme', 'Saat önerme', 'Teyit e-postası'),
  U('a2-8', 'Anlatılan bir olay', 'Başından geçen kısa bir olayı sırayla anlatırsın.', 'past continuous; when, while; then, after that', 'olay, yol, hava', 'duraklama ve sıra sözleri', 'Kısa haber', 'Başa gelen olay', 'Olay anlatma', 'Olay paragrafı'),
  U('a2-9', 'Kurallar ve uyarılar', 'İş yerindeki kuralı ve uyarıyı anlar ve anlatırsın.', 'must, mustn’t, have to, should', 'güvenlik, tabela', 'mustn’t /ˈmʌsnt/', 'Güvenlik yönergesi', 'Kural açıklama', 'Uyarma', 'Kural listesi'),
  U('a2-10', 'Deneyimler', 'Yaptığın ve yapmadığın şeylerden söz edersin.', 'present perfect; ever, never, already, yet', 'deneyim, iş', 'I’ve, he’s', 'Deneyim yazısı', 'Görüşme parçası', 'Deneyim sorma', 'Deneyim paragrafı'),
  U('a2-11', 'Sorun ve çözüm', 'Küçük bir arızayı ya da hatayı bildirir, çözüm önerirsin.', 'first conditional; because of', 'arıza, gecikme', 'olumsuzda vurgu', 'Destek yazışması', 'Yardım hattı', 'Çözüm önerme', 'Şikâyet e-postası'),
  U('a2-12', 'Basit haber ve görüş', 'Kısa haberin ana fikrini söyler, tek cümleyle görüş bildirirsin.', 'I think / I agree; both, neither', 'haber, şehir, çevre', 'düşünce birimleri', 'Yerel haber', 'Kısa radyo haberi', 'Görüş bildirme', 'Haber özeti'),

  U('b1-1', 'İş hayatım', 'Görevini, sorumluluğunu ve iş akışını açıkça anlatırsın.', 'present perfect ve past simple ayrımı', 'görev, sorumluluk', 'cümle vurgusu', 'Görev tanımı', 'Mesleki söyleşi', 'İşini anlatma', 'Görev özeti'),
  U('b1-2', 'Olay anlatımı', 'Bir olayı arka planı, sırası ve sonucuyla anlatırsın.', 'narrative tenses; past perfect', 'olay, tanık', 'zayıf heceler', 'Olay haberi', 'Tanık anlatımı', 'Olayı aktarma', 'Olay özeti'),
  U('b1-3', 'İş yazışması', 'Resmî ve samimi e-postayı ayırır, uygun açılış ve kapanış kullanırsın.', 'dolaylı soru; formal–informal', 'yazışma kalıpları', 'rica tonlaması', 'E-posta zinciri', 'Yazışma üzerine görüşme', 'Telefonda açıklama', 'Cevap ve takip e-postası'),
  U('b1-4', 'Görüş ve gerekçe', 'Görüşünü iki gerekçeyle savunur, karşı görüşe kibarca cevap verirsin.', 'because, although, however', 'görüş sözleri', 'karşıtlık vurgusu', 'Okur mektubu', 'Kısa tartışma', 'Görüş savunma', 'Görüş paragrafı'),
  U('b1-5', 'Süreç anlatma', 'Bir işlemin adımlarını sırasıyla açıklarsın.', 'passive (present, past); sequencing', 'işlem, belge', 'passive’de zayıf be', 'Süreç metni', 'Eğitim kaydı', 'Adım adım anlatma', 'Süreç yazısı'),
  U('b1-6', 'Koşullar ve olasılık', 'Koşula göre ne olacağını söyler, seçenekleri tartışırsın.', 'first ve second conditional; might, may', 'risk, seçenek', 'if cümlesi tonu', 'Öneri yazısı', 'Plan görüşmesi', 'Seçenek tartışma', 'Öneri e-postası'),
  U('b1-7', 'Aktarma', 'Başkasının söylediğini ve sorduğunu doğru aktarırsın.', 'reported speech; say–tell', 'aktarma fiilleri', 'that /ðət/', 'Toplantı notu', 'Mesaj iletme', 'Söyleneni aktarma', 'Toplantı özeti'),
  U('b1-8', 'Tanımlama', 'Eşyayı, yeri ve kişiyi işleviyle tanımlarsın.', 'relative clauses; used for', 'malzeme, biçim, işlev', 'isim öbeği vurgusu', 'Ürün tanıtımı', 'Kayıp eşya bürosu', 'Eşya tanımlama', 'Ürün açıklaması'),
  U('b1-9', 'Rakam ve grafik', 'Basit tablo ve grafikteki değişimi anlatırsın.', 'increase, fall + by / to; yaklaşık sayı', 'oran, artış', 'büyük sayılar', 'Kısa istatistik', 'Sunum parçası', 'Grafik yorumlama', 'Veri paragrafı'),
  U('b1-10', 'Sorun çözme', 'Anlaşmazlıkta dinler, sorar ve çözüm önerirsin.', 'modal + have to; should have (giriş)', 'şikâyet, çözüm', 'yumuşatma tonu', 'Şikâyet yazışması', 'Müşteri görüşmesi', 'Uzlaşma', 'Özür ve çözüm e-postası'),
  U('b1-11', 'Haber ve medya', 'Haberin ana fikrini, kaynağını ve amacını belirlersin.', 'başlık dili; quantifiers', 'medya, toplum', 'haber ritmi', 'İki haber', 'Radyo haberi', 'Haberi özetleme', 'Haber yorumu'),
  U('b1-12', 'Kısa sunum', 'Üç dakikalık düzenli bir sunum yapar, soruları cevaplarsın.', 'signposting; linking words', 'sunum kalıpları', 'duraklama ve vurgu', 'Sunum metni', 'Örnek sunum', 'Kendi sunumun', 'Sunum notları'),

  U('b2-1', 'Mesleki görüşme', 'Hazırlıksız soruda akıcı ve düzenli konuşursun.', 'tense review; cleft sentences', 'yetkinlik, deneyim', 'vurgu kaydırma', 'Görüşme rehberi', 'İş görüşmesi', 'Görüşme canlandırma', 'Ön yazı'),
  U('b2-2', 'Rapor okuma', 'Uzun raporda bulgu, kanıt ve öneriyi ayırırsın.', 'noun phrases; passive reporting', 'bulgu, öneri', 'çok heceli sözcük vurgusu', 'Denetim raporu', 'Rapor sunumu', 'Bulguyu özetleme', 'Yönetici özeti'),
  U('b2-3', 'Müzakere', 'Teklif, karşı teklif ve taviz dilini kullanırsın.', 'conditionals (unless, provided that)', 'teklif, şart', 'ikna tonu', 'Müzakere yazışması', 'Fiyat görüşmesi', 'Müzakere', 'Teklif yazısı'),
  U('b2-4', 'Neden ve sonuç', 'Karmaşık bir sorunun nedenlerini ve sonuçlarını açıklarsın.', 'due to, as a result, leading to', 'ekonomi, ticaret', 'düşünce grupları', 'Analiz yazısı', 'Uzman görüşü', 'Neden–sonuç anlatma', 'Neden–sonuç yazısı'),
  U('b2-5', 'Resmî üslup', 'Aynı içeriği resmî, yarı resmî ve samimi yazarsın.', 'nominalisation; hedging', 'resmî sözler', 'yazı dili–konuşma dili', 'Resmî mektup', 'Telefonla teyit', 'Üslup değiştirme', 'Dilekçe'),
  U('b2-6', 'Toplantı yönetme', 'Gündemi açar, söz verir, kararı toplarsın.', 'softening; modal perfect', 'toplantı, karar', 'söz alma tonu', 'Toplantı tutanağı', 'Ekip toplantısı', 'Toplantı yönetme', 'Tutanak'),
  U('b2-7', 'Karşılaştırmalı görüş', 'İki görüşü dengeli aktarıp kendi yerini belirtirsin.', 'whereas, despite, while', 'kanıt, karşı görüş', 'karşıtlık ezgisi', 'İki görüş yazısı', 'Panel', 'Tartışma', 'Görüş yazısı'),
  U('b2-8', 'Hata, risk ve uyum', 'Uyumsuzluğu nesnel dille bildirir, önlem önerirsin.', 'past modals; wish / if only', 'risk, uyum', 'nesnel ton', 'Uyum bülteni', 'Risk değerlendirmesi', 'Risk açıklama', 'Risk raporu'),
  U('b2-9', 'Teknoloji ve iş', 'Yeni bir sistemin yararını ve sakıncasını tartışırsın.', 'future forms; causative', 'yazılım, veri', 'teknik terim vurgusu', 'Uzun makale', 'Podcast', 'Sistem tanıtma', 'Değerlendirme yazısı'),
  U('b2-10', 'Kültürler arası iletişim', 'Dolaylı anlatımı fark eder, yanlış anlamayı onarırsın.', 'indirectness; idioms', 'deyim, nezaket', 'ironi ve ima tonu', 'Kültür yazısı', 'Yanlış anlama', 'Onarma', 'Açıklama e-postası'),
  U('b2-11', 'Sunum ve soru-cevap', 'Ayrıntılı sunum yapar, zor soruyu karşılarsın.', 'emphasis; rhetorical devices', 'veri, grafik', 'vurgu ve sessizlik', 'Sunum değerlendirmesi', 'Konferans parçası', 'Sunum', 'Sunum özeti'),
  U('b2-12', 'Uzun metin yazma', 'Planlı, tutarlı ve kaynak gösteren uzun yazı yazarsın.', 'cohesion; reference words', 'akademik sözler (giriş)', 'sesli okuma', 'Örnek rapor', 'Yazı geri bildirimi', 'Yazını savunma', 'Uzun rapor'),

  U('c1-1', 'Nüans ve kesinlik', 'Kesinlik derecesini ve tutumunu incelikle ayarlarsın.', 'hedging and boosting; stance adverbs', 'tutum, derece', 'tutum ezgisi', 'Köşe yazısı', 'Derin söyleşi', 'Nüanslı görüş', 'Tutum yazısı'),
  U('c1-2', 'Akademik okuma', 'Savı, yöntemi ve sınırlılığı ayırıp eleştirirsin.', 'complex noun phrases; reduced clauses', 'akademik sözcükler', 'akademik sözcük vurgusu', 'Araştırma makalesi', 'Ders kaydı', 'Makaleyi tartışma', 'Eleştirel özet'),
  U('c1-3', 'Rapor ve tavsiye', 'Karar vericiye açık, gerekçeli tavsiye raporu yazarsın.', 'inversion; formal passives', 'politika, tavsiye', 'yoğun cümlede duraklama', 'Politika notu', 'Komisyon oturumu', 'Tavsiyeyi savunma', 'Tavsiye raporu'),
  U('c1-4', 'Tartışma yönetme', 'Görüşleri birbirine bağlar, gerilimi yönetir, sonucu toplarsın.', 'discourse markers; concession', 'uzlaşma, itiraz', 'söz kesme ve sürdürme', 'Tartışma dökümü', 'Zor toplantı', 'Oturum yönetme', 'Uzlaşı metni'),
  U('c1-5', 'Örtük anlam', 'İma, ironi ve satır arasını yakalarsın.', 'ellipsis, substitution; cleft', 'deyim, çağrışım', 'ironi tonu', 'Deneme', 'Hızlı sohbet', 'İmayı açıklama', 'Ton değiştirme'),
  U('c1-6', 'Aracılık', 'Uzun metni ya da konuşmayı başka bir okura uygun aktarırsın.', 'paraphrase; summarising', 'aktarma, özet', 'aktarma ritmi', 'Teknik rapor', 'Uzman anlatımı', 'Yalınlaştırarak aktarma', 'Uyarlanmış özet'),
  U('c1-7', 'İkna ve savunma', 'Kanıt zinciri kurar, karşı savı çürütürsün.', 'conditional inversion; emphasis', 'kanıt, sav', 'retorik duraklama', 'Savunma yazısı', 'Panel tartışması', 'Savını savunma', 'İkna yazısı'),
  U('c1-8', 'Akademik yazma', 'Sav cümlesi, kaynak ve tutarlı yapıyla deneme yazarsın.', 'cohesion; reporting verbs', 'kaynak gösterme', 'bildiri okuma', 'Örnek deneme', 'Yazım semineri', 'Bildiri sunma', 'Deneme'),
  U('c1-9', 'Uluslararası ortam', 'Farklı aksanları izler, toplantıda sözünü duyurursun.', 'register shift; diplomatic language', 'diplomasi, iş birliği', 'aksan çeşitliliği', 'Ortak bildiri', 'Çok aksanlı oturum', 'Heyet görüşmesi', 'Diplomatik yazı'),
  U('c1-10', 'Bütünleştirme', 'Dört beceriyi tek projede birleştirirsin: okur, dinler, yazar, sunarsın.', 'kişisel hata çözümlemesi', 'kendi alanın', 'sunum kaydı çözümlemesi', 'Kaynak dosyası', 'Uzman paneli', 'Proje sunumu', 'Proje raporu'),
]);

// Mesleki yol genel müfredatın yerine geçmez; her ünite, yanında yazan genel seviyeden sonra önerilir.
const M = (no, seviye, ad, hedef, dil, kelime, kaynak) => ({ id: 'm-' + no, seviye, ad, hedef, dil, kelime, kaynak });
export const MESLEKI = Object.freeze([
  M(1, 'a1', 'Yolcuyla ilk temas', 'Yolcuyu karşılar, belgesini ister, bagajını ve yolculuğunu sorarsın.', 'Can I see …?; where from / to; kısa cevaplar', 'yolcu, pasaport, bagaj, yolculuk', 'WCO Glossary (Traveller, Personal effects)'),
  M(2, 'a1', 'Bu eşya nedir?', 'Çantadaki eşyayı, sayısını, sahibini ve kullanımını sorarsın.', 'What is this?; How many …?; Whose …? for', 'eşya, adet, hediye, kişisel kullanım', 'WCO Glossary (Examination of goods)'),
  M(3, 'a2', 'Beyan: kırmızı ve yeşil hat', 'Hat seçimini ve beyanı açıklar, yolcunun cevabını anlarsın.', 'have to, must; If you have …', 'beyan, hat, nakit, hediye', 'Gözden geçirilmiş Kyoto Sözleşmesi, Özel Ek J Bölüm 1; WCO’nun hava limanı yolcularına ilişkin tavsiyesi'),
  M(4, 'a2', 'Eşyanın teknik özellikleri', 'Malzeme, ölçü, güç ve kullanım amacını sorar, cevabı not edersin.', 'made of, used for; ölçü ve birim', 'malzeme, ölçü, parça', 'WCO Harmonize Sistem terimleri'),
  M(5, 'a2', 'Sürücü ve taşıt', 'Sürücüden belge, yük ve güzergâh bilgisi alırsın.', 'past simple; zaman ve yer soruları', 'taşıt, römork, mühür, yük', 'TIR Sözleşmesi, WCO Glossary (Customs seal)'),
  M(6, 'b1', 'Fatura ve çeki listesi', 'Faturadaki satıcı, alıcı, miktar, teslim ve ödeme bilgisini bulursun.', 'passive; noun + noun', 'fatura, çeki listesi, teslim şekli', 'UN/CEFACT, ICC Incoterms adları (metin kopyalanmaz)'),
  M(7, 'b1', 'Taşıma belgeleri', 'Konşimento, CMR ve hava yük senedini ayırır, tutarsızlığı sorarsın.', 'relative clauses', 'taşıyıcı, gönderici, alıcı', 'CMR Konvansiyonu; WCO Glossary (Cargo manifest)'),
  M(8, 'b1', 'Menşe belgeleri', 'Menşe belgesinin türünü, düzenleyenini ve eksik alanını açıklarsın.', 'reported questions', 'menşe, ihracatçı beyanı, onay', 'WCO Glossary (Country of origin, Certificate of origin), PEM Sözleşmesi'),
  M(9, 'b1', 'İthalat, ihracat ve transit', 'Bir rejimin adımlarını mükellefe açık İngilizceyle anlatırsın.', 'sequencing; passive', 'rejim, beyanname, teminat', 'WCO Glossary; AB Gümrük Kodu (952/2013)'),
  M(10, 'b1', 'Mesleki e-posta', 'Eksik belge ister, gecikmeyi ve sonucu bildirirsin.', 'polite requests; deadlines', 'ek, süre, teyit', 'AB ve WCO yazışma terimleri'),
  M(11, 'b2', 'Gümrük kıymeti', 'İşlem bedeli, ilaveler ve ilişkili kişi sorularını sorarsın.', 'conditionals; hedging', 'kıymet, royalti, ilave', 'DTÖ Gümrük Kıymeti Anlaşması'),
  M(12, 'b2', 'Tarife sınıflandırma', 'Eşyayı tanımlayan bilgiyi alır, sınıflandırma gerekçesini açıklarsın.', 'definitions; precise noun phrases', 'pozisyon, nota, yorum kuralı', 'WCO Harmonize Sistem Genel Yorum Kuralları'),
  M(13, 'b2', 'Tutanak ve olay raporu', 'Ne, nerede, ne zaman, kim sorularını cevaplayan nesnel rapor yazarsın.', 'past perfect passive; reporting', 'tespit, el koyma, tanık', 'WCO Glossary (Customs offence)'),
  M(14, 'b2', 'İtiraz ve zor görüşme', 'Gergin bir görüşmede süreci ve başvuru yolunu sakin anlatırsın.', 'softening; concession', 'itiraz, karar, süre', 'WCO Glossary (Appeal); yürürlükteki mevzuat'),
  M(15, 'c1', 'WCO, DTÖ ve AB metinleri', 'Uluslararası metinde yükümlülük, istisna ve tavsiyeyi ayırırsın.', 'shall, should, may; reduced clauses', 'hüküm, standart, tavsiye', 'Ticaretin Kolaylaştırılması Anlaşması; gözden geçirilmiş Kyoto Sözleşmesi'),
  M(16, 'c1', 'Uluslararası toplantı ve rapor', 'Ülke uygulamasını sunar, soruları karşılar, kısa rapor yazarsın.', 'diplomatic language; emphasis', 'heyet, uygulama, iş birliği', 'WCO ve AB çalışma grubu terimleri'),
]);

export const uniteBul = id => UNITELER.find(u => u.id === id) ?? MESLEKI.find(u => u.id === id) ?? null;
export const hazirMi = id => HAZIR.includes(id);
