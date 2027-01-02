// Menşe: dahilde işlemeyle (şartlı muafiyet) üretilen eşyanın ihracatında TEV doğar mı? Varış ülkesi ve belgeye göre geri ödeme yasağı.
// Kaynak: her anlaşmanın menşe yönetmeliği (Mevzuat kitaplığındaki resmî metin), DİR Tebliği m.33, GK m.194, 3350 sayılı Karar m.9 ve
// Ticaret Bakanlığı İhracat Genel Müdürlüğünün 27.3.2026 tarihli, E-88364507-451.01-00120421282 sayılı “Revize PEM Menşe Kuralları Kapsamında TEV Uygulaması” yazısı.
// Özel danışmanlık tabloları kaynak değildir. Yeni bir yazı, yönetmelik değişikliği ya da PEM Matrisi çıkınca bu dosya yeniden okunur.

export const KONTROL = '2026-12-26';
/** Veri kontrol sınırı. Mevzuatın yürürlük bitiş tarihi değildir. */
export const GECERLI = '2026-12-31';
export const YAZI_URL = 'https://dkib.org.tr/files/downloads/Revize%20PEM%20Mense%20Kurallari%20Kapsaminda%20TEV%20Uygulamasi.pdf';

/**
 * Yasağın kapsamı.
 * atr: gümrük birliği; üçüncü ülke girdisi · pem: yalnız 50-63. fasıl (PEM m.18) · pem2012: bütün ürünler, kümülasyonsuz ürün dışında (PEM 2012 m.17)
 * genel: bütün ürünler · yok: yönetmelikte yasak maddesi yok
 */
export const YASAK = { atr: 'Üçüncü ülke girdisi', pem: 'Yalnız 50-63. fasıl', pem2012: 'Bütün ürünler; kümülasyonsuz ürün hariç', genel: 'Bütün ürünler', yok: 'Yönetmelikte yasak maddesi yok' };

const PEM = (basla, ek = {}) => ({ belge: 'eur1', belgeAd: 'EUR.1 veya menşe beyanı', yasak: 'pem', basla, dayanak: ['pem:m.18', 'tevyazi:Genel'], ...ek });
const YOK = (id, basla, belge, belgeAd, ek = {}) => ({ belge, belgeAd, yasak: 'yok', basla, ilk: true, dayanak: ['kanun:m.194'], yonetmelik: id, ...ek });
// Bakanlığın menşe sunumları (22.3.2022 ve Mayıs 2022, ihracatçılara): açıklamadır, dayanak yönetmeliktir. https://oaib.org.tr/Uploads/haberler_view/90d1146941706904b4b3bad14c4189b0.pdf
const SUNUM = { teyit: true, bilgi: 'Bakanlığın 22.3.2022 tarihli menşe sunumu da bu anlaşmada geri ödeme yasağı ve TEV yükümlülüğü bulunmadığını yazar.' };
const SUNUM_TTA = { teyit: true, bilgi: 'Bakanlığın Mayıs 2022 tarihli anlaşma sunumu da bu anlaşmada geri ödeme yasağı bulunmadığını yazar.' };
// Türkiye-Katar Ticaret ve Ekonomik Ortaklık Anlaşması bilgi notu: https://ticaret.gov.tr/data/688a1b4313b876cb2c1efab6/Katar%20Bilgi%20Notu.pdf (yalnız ikili anlaşma ve EUR.1; TPS-OIC yoluna taşınmaz)
const KATAR_NOT = { teyit: true, bilgi: 'Bakanlığın anlaşma bilgi notu, dahilde işlemeyle üretilip menşe kurallarını karşılayan ve EUR.1 ile ihraç edilen üründe ithal girdi için TEV doğmayacağını yazar. Not fatura beyanını ayrıca anmaz.' };
const BARSELONA = { ikiliIstisna: true };   // PEM m.18/5: Mısır, Fas, Filistin
/** Kapsam sorusu. girdi: yasak yalnız anlaşmanın uygulandığı türden girdiyi kapsar (Şili ve Maldivler m.17/5, PEM 2012 m.17/6). urun: AB’ye EUR.1 yalnız 1/98 sayılı Karar tavizindeki tarım ürününe düzenlenir. */
export const KAPSAM_SORU = { girdi: 'Girdi, bu anlaşmanın uygulandığı türden mi?', urun: 'Ürün, AB ile 1/98 sayılı Karar’daki tarım tavizinin kapsamında mı?' };

/** Anlaşma kimliği (data/mense/anlasmalar.js) → o ülkeye ihracatta kullanılabilecek tercihli belgeler. basla: buradaki kuralın bu ülkede uygulanmaya başladığı gün; ilk: anlaşmanın kendisi o gün başladı (menşe yönetmeliğinin yürürlük maddesi; Singapur’da yönetmeliğin yayımı ve Bakanlığın anlaşma sayfası). Her yolun günü ayrıdır: ikili anlaşmanın günü D-8 ve TPS-OIC yoluna taşınmaz. */
export const TEV_VARIS = {
  ab: [
    { belge: 'atr', belgeAd: 'A.TR (sanayi ve işlenmiş tarım ürünü)', yasak: 'atr', basla: '2006-09-23', dayanak: ['dir:m.33', 'irk:m.9', 'tevyazi:Genel'] },
    PEM('2026-01-01', { belgeAd: 'EUR.1 veya menşe beyanı (tarım ürünü)', kapsam: 'urun', dayanak: ['pem:m.18', 'pem:m.2', 'kanun:m.194', 'dir:m.33', 'tevyazi:Genel'],
      teblig: 'DİR Tebliği m.33/3’ün metni değişmedi: AB’ye menşe belgesiyle giden tarım ürününde üçüncü ülke girdisinin vergisi hâlâ tahsil edilir yazıyor (canlı hayvan ve balıkçılık istisnasıyla). Bakanlığın 27.3.2026 tarihli yazısı ise PEM’de yasak kalktığı için tahsilat yapılmayacağını bildiriyor. Yazı Tebliği değiştirmez, Tebliğ’in 17.4.2026 tarihli son değişikliği de bu maddeye dokunmadı; dosyada ikisini birlikte göster.' }),
    PEM('2026-01-01', { belge: 'akct', belgeAd: 'EUR.1 veya menşe beyanı (AKÇT, kömür ve çelik ürünü)', fasilsiz: true, dayanak: ['pem:m.18', 'pem:m.2', 'tevyazi:Genel'] }),
  ],
  efta: [PEM('2025-01-01', { gecis: ['2025-01-01', '2025-12-31'] })],
  faroe: [PEM('2025-01-01', { gecis: ['2025-01-01', '2025-12-31'] })],
  bosna: [PEM('2026-01-01')], kosova: [PEM('2026-01-01')], kmakedonya: [PEM('2026-01-01')], karadag: [PEM('2026-01-01')], gurcistan: [PEM('2026-01-01')],
  sirbistan: [PEM('2026-02-13')], moldova: [PEM('2026-02-20')],
  arnavutluk: [PEM('2026-05-05', { dayanak: ['pem:m.18', 'pem:m.2', 'matris:Genel'], bilgi: 'Başlangıç günü Bakanlığın 20.5.2026 tarihli duyurusundandır. 27.3.2026 tarihli TEV yazısı daha eski olduğu için Arnavutluk’u eski uygulamada gösterir.',
    geriye: ['2025-01-01', 'Bakanlığın 20.5.2026 tarihli duyurusuna göre yeni kurallar 1.1.2025’ten itibaren geçerli sayıldı. O sırada menşe belgesi düzenlenemeyen ihracat için 5.5.2026’dan sonra sonradan belge verilebilir; TEV o belgeyle birlikte ayrıca değerlendirilir.'] })],
  ukrayna: [PEM('2027-01-01', { dayanak: ['pem:m.18', 'pem:m.2', 'matris:Genel'], bilgi: 'Anlaşma 1.10.2026’da yürürlüğe girdi, vergi indirimi 1.1.2027’de başlar (Bakanlığın anlaşma sayfası). Türkiye ile Ukrayna arasında 1.1.2027’den itibaren 2023 kuralları uygulanır (Tablo II). Bakanlığın TEV yazısında Ukrayna yoktur.' })],
  fas: [PEM('2026-01-01', BARSELONA)], filistin: [PEM('2026-01-01', BARSELONA)],
  misir: [PEM('2026-02-26', { ...BARSELONA, belgeAd: 'EUR.1 veya menşe beyanı (yeni kurallar)' }),
    { belge: 'eurmed', belgeAd: 'EUR-MED (eski kurallar)', yasak: 'pem2012', basla: '2009-03-01', kapsam: 'girdi', dayanak: ['pem2012:m.17', 'tevyazi:Genel'] }],
  tunus: [{ belge: 'eur1', belgeAd: 'EUR.1, EUR-MED veya fatura beyanı', yasak: 'pem2012', basla: '2009-03-01', kapsam: 'girdi', dayanak: ['pem2012:m.17', 'tevyazi:Genel'] }],
  sili: [{ belge: 'eur1', belgeAd: 'EUR.1 veya fatura beyanı', yasak: 'genel', basla: '2011-03-01', ilk: true, dayanak: ['sili:m.17', 'sili:m.6'], abKumul: true, kapsam: 'girdi' }],
  maldivler: [{ belge: 'eur1', belgeAd: 'EUR.1', yasak: 'genel', basla: '2026-08-01', ilk: true, dayanak: ['maldivler:m.17', 'maldivler:m.10'], kapsam: 'girdi',
    bilgi: 'Menşe Yönetmeliği 1.8.2026’dan geçerli; Türkiye’nin tercihli ithalatı da 11563 ve 11564 sayılı kararlarla o gün başladı. Bu kararlar Maldivler’in ihraç ürününe verdiği indirimi göstermez; ürünün taviz listesinde olduğunu ayrıca doğrula.' }],
  bk: [YOK('bk', '2021-04-14', 'beyan', 'Menşe beyanı', { ilk: false, bilgi: 'Bakanlık, menşe protokolü değiştiği için 14.4.2021’den beri hiçbir üründe yasak olmadığını duyurdu.', teyit: true })],
  malezya: [YOK('malezya', '2015-08-01', 'malezya', 'Menşe belgesi veya fatura beyanı', { bilgi: 'Bakanlığın anlaşma notu da geri ödeme yasağı uygulanmayacağını yazıyor.', teyit: true })],
  kore: [YOK('kore', '2013-05-01', 'beyan', 'Menşe beyanı', SUNUM)], singapur: [YOK('singapur', '2017-10-01', 'beyan', 'Menşe beyanı', SUNUM)],
  morityus: [YOK('morityus', '2013-06-01', 'eur1', 'EUR.1 veya fatura beyanı')], venezuela: [YOK('venezuela', '2020-08-21', 'eur1', 'EUR.1')],
  bae: [YOK('bae', '2023-09-01', 'truae', 'TR-UAE Menşe İspat Belgesi veya menşe beyanı')], katar: [YOK('katar', '2025-08-01', 'eur1', 'EUR.1 veya fatura beyanı', KATAR_NOT)],
  azerbaycan: [YOK('azerbaycan', '2021-03-01', 'traz', 'TR-AZ Menşe İspat Belgesi', SUNUM_TTA)], iran: [YOK('iran', '2015-01-01', 'iran', 'İran Menşe İspat Belgesi', SUNUM_TTA)],
  pakistan: [YOK('pakistan', '2023-05-01', 'turpak', 'TUR-PAK Menşe İspat Belgesi')], ozbekistan: [YOK('ozbekistan', '2023-07-01', 'eur1', 'EUR.1')],
  // D-8 tarafları Menşe Yönetmeliği m.4/1-k’dedir; Bangladeş 20.12.2022 / 32049 değişikliğiyle 1.11.2022’den geçerli eklendi
  d8: [YOK('d8', '2016-07-01', 'd8', 'D-8 Menşe İspat Belgesi', { ulkeBasla: { Bangladeş: '2022-11-01', Endonezya: '2016-07-01', İran: '2016-07-01', Malezya: '2016-07-01', Nijerya: '2016-07-01', Pakistan: '2016-07-01' } })],
  // TPS-OIC: uygulamanın başlaması her ülkenin belgeyi kabul ettiğini göstermez (Gümrükler Genel Müdürlüğü yazısı, 11.1.2024, 92900848)
  tps: [YOK('tps', '2022-07-01', 'tps', 'TPS-OIC Menşe İspat Belgesi', { kabulsuz: 'Gümrükler Genel Müdürlüğünün 11.1.2024 tarihli yazısına göre o dönemde Pakistan ile Malezya belgeyi kabul etmiyordu; Bahreyn, BAE, Katar, Kuveyt, Suudi Arabistan ve Umman da anlaşmanın gereklerini tamamlamamıştı. Yazı bugünkü durumu göstermez.' })],
};

/** Matristeki ülke kodları: ülke adı (modules/mense.js) → kod. Ukrayna, 1.1.2027 itibarıyla matriste yer alır; önceki tarihlerdeki durum ayrıca sınanır. */
export const MATRIS_KODU = { İsviçre: 'CH', Lihtenştayn: 'CH', İzlanda: 'IS', Norveç: 'NO', 'Faroe Adaları': 'FO', Mısır: 'EG', Fas: 'MA', Filistin: 'PS', Tunus: 'TN', Arnavutluk: 'AL', 'Bosna-Hersek': 'BA',
  Kosova: 'KO', Karadağ: 'ME', 'Kuzey Makedonya': 'MK', Sırbistan: 'RS', Moldova: 'MD', Gürcistan: 'GE', Ukrayna: 'UA' };
/** PEM m.10/4: AB’nin İstikrar ve Ortaklık Sürecindeki ülkeler ile Moldova ikili tam kümülasyonda tek ülke sayılır. Bakanlığın Mart yazısı (6/e) Arnavutluk’u saymaz,
 *  çünkü o gün eski kuraldaydı; ülke bu süreçtedir. Ülkeler arasındaki bağ ayrıca işlem gününün matrisinden sınanır. */
export const TEK_ULKE = ['Arnavutluk', 'Bosna-Hersek', 'Kuzey Makedonya', 'Karadağ', 'Sırbistan', 'Kosova', 'Moldova'];
/** PEM m.10/5: tam kümülasyonu 50-63. fasıldaki ithalatına genişleten ülkeler. Bakanlığın 9.1.2026 tarihli duyurusu; başka duyuru 26.12.2026’da yoktu. */
export const TAM_GENIS = { tarih: '2026-01-09', ulkeler: ['Norveç', 'İzlanda', 'İsviçre', 'Lihtenştayn'], url: 'https://ticaret.gov.tr/duyurular/revize-pem-tam-kumulasyon-uygulamasini-genisletmeye-karar-veren-ulkeler' };
