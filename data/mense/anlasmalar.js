// Menşe: anlaşma ortakları, belgeleri, süreleri ve Türkiye PEM Matrisi.
// Kaynaklar: her anlaşmanın menşe yönetmeliği (sitenin Mevzuat kitaplığındaki resmî metin), ticaret.gov.tr serbest ticaret anlaşmaları
// sayfası ve 20.5.2026 tarihli Türkiye PEM Matrisi. Kontrol günü KONTROL. Matris yenilenince SATIRLAR ile MATRIS_TARIHI değişir; eski harf MATRIS_DEGISIM'e değişim günüyle yazılır.

export const KONTROL = '2026-12-24';
export const MATRIS_TARIHI = '2026-05-20';
export const MATRIS_URL = 'https://ticaret.gov.tr/duyurular/turkiye-pem-matrisi-guncellemesi-20-mayis-2026';
export const STA_URL = 'https://ticaret.gov.tr/dis-iliskiler/serbest-ticaret-anlasmalari/yururlukte-bulunan-stalar';

/** Kural takımları. ay: belgenin geçerliliği; esik: onaylanmış ihracatçı olmadan beyan sınırı; tolerans: listenin izin vermediği menşeli olmayan girdi için yüzde. */
export const KURALLAR = {
  pem: { ad: 'PEM, 2023 kuralları', duz: 'pem', belgeler: ['eur1', 'beyan'], ay: 10, gecerlilik: 'pem:m.32', beyanRef: 'pem:m.20', esik: '6.000 Avro', kumul: 'Çapraz ve tam (50-63. fasıllarda ikili tam)', kumulRef: 'pem:m.10',
    tolerans: 15, toleransTarim: 'agirlik', toleransRef: 'pem:m.8', tasima: 'Değişmezlik: üçüncü ülkede gümrük gözetiminde bekleme ve bölme serbest', tasimaRef: 'pem:m.16', sonradanRef: 'pem:m.48', cevapAy: 10 },
  pem2012: { ad: 'PEM, 2012 kuralları', duz: 'pem2012', belgeler: ['eur1', 'eurmed', 'fatura', 'faturamed'], ay: 4, gecerlilik: 'pem2012:m.30', beyanRef: 'pem2012:m.19', esik: '6.000 Avro', kumul: 'Çapraz (yalnız C kuralını uygulayan ülkelerle)', kumulRef: 'pem2012:m.6',
    tolerans: 10, toleransRef: 'pem2012:m.8', tasima: 'Doğrudan nakliyat', tasimaRef: 'pem2012:m.15' },
};

const PEM = (id, ad, ulkeler, tarih, not) => ({ ...KURALLAR.pem, id, ad, ulkeler, tur: 'STA', kural: 'pem', basla: tarih, not });

export const ANLASMALAR = [
  { id: 'ab', ad: 'Avrupa Birliği', ulkeler: ['Avrupa Birliği ülkeleri'], tur: 'GB', duz: 'gbk', belgeler: ['atr'], ay: 4, gecerlilik: 'gbk:m.18', kumul: 'Gümrük birliğinde aranan menşe değil, serbest dolaşımdır', kumulRef: 'gbk:m.68', tasima: 'Doğrudan nakil; aktarma ve geçici depolama gümrük gözetiminde', tasimaRef: 'gbk:m.5', sonradanRef: 'gbk:m.32', cevapAy: 10,
    not: 'Sanayi ürünü ve işlenmiş tarım ürünü A.TR ile gelir. Tarım ürünleri (1/98 sayılı Karar) ve AKÇT (kömür ve çelik) ürünleri menşe esasına bağlıdır: EUR.1 veya menşe beyanı, PEM 2023 kuralları.' },
  PEM('efta', 'EFTA', ['İsviçre', 'Norveç', 'İzlanda', 'Lihtenştayn'], null, 'Kümülasyon ibaresini belgede aramayacaklarını bildirdiler. 50-63. fasıllarda ikili tam kümülasyonla kazanılan menşei de kabul ediyorlar (9.1.2026 duyurusu).'),
  PEM('bosna', 'Bosna-Hersek', ['Bosna-Hersek'], null, 'Kümülasyon ibaresini belgede aramayacağını bildirdi.'),
  PEM('kmakedonya', 'Kuzey Makedonya', ['Kuzey Makedonya'], '1.1.2025', 'Anlaşmanın menşe protokolünü PEM Konvansiyonu’nun yürürlükteki son metnine bağlayan 1/2025 sayılı Ortak Komite Kararı, 12139 sayılı Kararla onaylandı (Resmî Gazete, 24.12.2026). Karar 1.1.2025’ten itibaren uygulanır; yürürlüğe girdiği gün metinde yazmaz, anlaşmanın 34. maddesine bırakılmıştır. Matristeki kural değişmedi: 2023 kuralları.'),
  PEM('karadag', 'Karadağ', ['Karadağ'], null),
  PEM('kosova', 'Kosova', ['Kosova'], null, 'EFTA ülkeleriyle arasında matriste kural yok; Türkiye, Kosova ve EFTA üçlüsünde çapraz kümülasyon kurulamaz.'),
  PEM('sirbistan', 'Sırbistan', ['Sırbistan'], '13.2.2026'),
  PEM('arnavutluk', 'Arnavutluk', ['Arnavutluk'], '5.5.2026', 'Yeni kurallara 5.5.2026’da geçti.'),
  PEM('moldova', 'Moldova', ['Moldova'], '20.2.2026'),
  PEM('gurcistan', 'Gürcistan', ['Gürcistan'], null),
  { ...PEM('ukrayna', 'Ukrayna', ['Ukrayna'], '1.10.2026', 'Anlaşma 1.10.2026’da yürürlüğe girdi ama gümrük vergisi indirimleri 1.1.2027’den itibaren uygulanır (Bakanlığın 6.10.2026 tarihli anlaşma sayfası). PEM Yönetmeliği kapsamına 31.10.2026’da alındı (m.2/1-m). Bakanlığın yayımladığı son matriste (20.5.2026) Ukrayna yok: yeni tablo yayımlanana kadar çapraz kümülasyonu var sayma.'), indirimBasla: '2027-01-01' },
  PEM('faroe', 'Faroe Adaları', ['Faroe Adaları'], null),
  PEM('fas', 'Fas', ['Fas'], null, 'Matriste T/R görünür: 2023 kuralları.'),
  PEM('filistin', 'Filistin', ['Filistin'], null),
  PEM('misir', 'Mısır', ['Mısır'], '26.2.2026', 'Bakanlığın 24.2.2026 duyurusuna göre ikinci bir duyuruya kadar eski (C) ve yeni (R/T) kurallar birlikte uygulanır. Belgenin hangi kurala göre düzenlendiğine bak: 2012 belgesi 4 ay, 2023 belgesi 10 ay geçerlidir.'),
  { ...KURALLAR.pem2012, id: 'tunus', ad: 'Tunus', ulkeler: ['Tunus'], tur: 'STA', kural: 'pem2012', not: 'Eski (2012) kurallarda kalan tek ortak. EUR-MED belgesi yalnız burada ve Mısır’ın eski kural belgelerinde görülür.' },
  { id: 'bk', ad: 'Birleşik Krallık', ulkeler: ['Birleşik Krallık'], tur: 'STA', duz: 'bk', belgeler: ['beyan'], ay: 12, gecerlilik: 'bk:m.20', beyanRef: 'bk:m.19', esik: null, herIhracatci: true, kumul: 'İkili ve tam; AB menşeli girdi de sayılır', kumulRef: 'bk:m.6', tolerans: 10, toleransTarim: 'agirlik15', toleransRef: 'bk:m.8', tasima: 'Değiştirilmeme, doğrudan nakliyat', tasimaRef: 'bk:m.16',
    not: 'Belge yok, beyan var: ihracatçının kendisi kıymet sınırı olmadan menşe beyanı yazar. 1.1.2021’den beri A.TR kullanılmaz.' },
  { id: 'kore', ad: 'Güney Kore', ulkeler: ['Güney Kore'], tur: 'STA', duz: 'kore', belgeler: ['beyan'], ay: 12, gecerlilik: 'kore:m.20', beyanRef: 'kore:m.18', esik: null, herIhracatci: true, kumul: 'İkili', kumulRef: 'kore:m.6', tolerans: 10, toleransRef: 'kore:m.8', tasima: 'Doğrudan nakliyat', tasimaRef: 'kore:m.16', not: 'İhracatçı menşe beyanı yazar; beyanın kopyası ve dayanakları en az beş yıl saklanır (m.24).' },
  { id: 'singapur', ad: 'Singapur', ulkeler: ['Singapur'], tur: 'STA', duz: 'singapur', belgeler: ['beyan'], ay: 12, gecerlilik: 'singapur:m.20', beyanRef: 'singapur:m.19', esik: null, herIhracatci: true, kumul: 'İkili; 25-97. fasıllarda AB menşeli girdi de sayılır', kumulRef: 'singapur:m.6', tolerans: 10, toleransTarim: 'agirlik10', toleransRef: 'singapur:m.8', tasima: 'Doğrudan nakliyat', tasimaRef: 'singapur:m.16', not: 'Beyan ihracattan sonra da yazılabilir; Türkiye’ye girişten itibaren iki yıl içinde ibraz edilir (m.19/5).' },
  { id: 'malezya', ad: 'Malezya', ulkeler: ['Malezya'], tur: 'STA', duz: 'malezya', belgeler: ['malezya', 'fatura'], ay: 12, gecerlilik: 'malezya:m.28', beyanRef: 'malezya:m.18', esik: '10.000 ABD Doları', kumul: 'İkili; 25-97. fasıllarda AB menşeli girdi de sayılır', kumulRef: 'malezya:m.6', tolerans: 10, toleransTarim: 'agirlik10', toleransRef: 'malezya:m.8', tasima: 'Doğrudan nakliyat', tasimaRef: 'malezya:m.15' },
  { id: 'sili', ad: 'Şili', ulkeler: ['Şili'], tur: 'STA', duz: 'sili', belgeler: ['eur1', 'fatura'], ay: 10, gecerlilik: 'sili:m.30', beyanRef: 'sili:m.19', esik: '6.000 Avro', kumul: 'İkili', kumulRef: 'sili:m.6', tolerans: 10, toleransRef: 'sili:m.8', tasima: 'Doğrudan nakliyat', tasimaRef: 'sili:m.15' },
  { id: 'morityus', ad: 'Morityus', ulkeler: ['Morityus'], tur: 'STA', duz: 'morityus', belgeler: ['eur1', 'fatura'], ay: 10, gecerlilik: 'morityus:m.29', beyanRef: 'morityus:m.19', esik: '6.000 Avro', kumul: 'İkili; AB ve AKP ülkeleri menşeli madde de sayılır', kumulRef: 'morityus:m.6', tolerans: 15, toleransRef: 'morityus:m.9', tasima: 'Doğrudan nakliyat', tasimaRef: 'morityus:m.16' },
  { id: 'venezuela', ad: 'Venezuela', ulkeler: ['Venezuela'], tur: 'STA', duz: 'venezuela', belgeler: ['eur1'], ay: 12, gecerlilik: 'venezuela:m.28', kumul: 'İkili', kumulRef: 'venezuela:m.6', tolerans: 10, toleransRef: 'venezuela:m.8', tasima: 'Doğrudan nakliyat', tasimaRef: 'venezuela:m.16', not: 'Fatura beyanı yok; yalnız EUR.1.' },
  { id: 'bae', ad: 'Birleşik Arap Emirlikleri', ulkeler: ['Birleşik Arap Emirlikleri'], tur: 'STA', duz: 'bae', belgeler: ['truae', 'beyan'], ay: 12, gecerlilik: 'bae:m.28', beyanRef: 'bae:m.27', esik: 'Kıymet ne olursa olsun yalnız onaylanmış ihracatçı', yalnizOnayli: true, kumul: 'İkili', kumulRef: 'bae:m.6', tolerans: 10, toleransRef: 'bae:m.9', tasima: 'Doğrudan nakliyat', tasimaRef: 'bae:m.19', sonradanRef: 'bae:m.45', cevapAy: 10 },
  { id: 'katar', ad: 'Katar', ulkeler: ['Katar'], tur: 'STA', duz: 'katar', belgeler: ['eur1', 'fatura'], ay: 4, gecerlilik: 'katar:m.24', beyanRef: 'katar:m.18', esik: '6.000 Avro', kumul: 'İkili', kumulRef: 'katar:m.6', tolerans: 10, toleransRef: 'katar:m.8', sonradanRef: 'katar:m.40', cevapAy: 10, not: 'EUR.1’i burada on ay değil dört ay geçerlidir.' },
  { id: 'azerbaycan', ad: 'Azerbaycan', ulkeler: ['Azerbaycan'], tur: 'TTA', duz: 'azerbaycan', belgeler: ['traz'], ay: 10, gecerlilik: 'azerbaycan:m.25', kumul: 'İkili', kumulRef: 'azerbaycan:m.6', azami: 45, azamiRef: 'azerbaycan:m.8', tasima: 'Doğrudan nakliyat', tasimaRef: 'azerbaycan:m.14', not: 'Yalnız anlaşma listesindeki eşya ve kontenjan için indirim vardır.' },
  { id: 'iran', ad: 'İran', ulkeler: ['İran'], tur: 'TTA', duz: 'iran', belgeler: ['iran'], ay: 6, gecerlilik: 'iran:m.26', kumul: 'İkili', kumulRef: 'iran:m.6', azami: 60, azamiRef: 'iran:m.8', tasima: 'Doğrudan nakliyat', tasimaRef: 'iran:m.14', not: 'Yalnız anlaşma listesindeki eşya için indirim vardır.' },
  { id: 'pakistan', ad: 'Pakistan', ulkeler: ['Pakistan'], tur: 'TTA', duz: 'pakistan', belgeler: ['turpak'], ay: 12, gecerlilik: 'pakistan:m.23', kumul: 'İkili', kumulRef: 'pakistan:m.6', tolerans: 10, toleransRef: 'pakistan:m.8', tasima: 'Doğrudan nakliyat', tasimaRef: 'pakistan:m.15', sonradanRef: 'pakistan:m.37', cevapAy: 12, not: 'Yalnız anlaşma listesindeki eşya için indirim vardır.' },
  { id: 'ozbekistan', ad: 'Özbekistan', ulkeler: ['Özbekistan'], tur: 'TTA', duz: 'ozbekistan', belgeler: ['eur1'], ay: 12, gecerlilik: 'ozbekistan:m.22', kumul: 'İkili', kumulRef: 'ozbekistan:m.6', azami: 40, azamiRef: 'ozbekistan:m.8', azamiNot: '8413.70, 8502.13 ve 9406.90 alt pozisyonlarında sınır %20’dir.', tasima: 'Doğrudan nakliyat', tasimaRef: 'ozbekistan:m.14', sonradanRef: 'ozbekistan:m.34', cevapAy: 9, not: 'Yalnız anlaşma listesindeki eşya için indirim vardır.' },
  { id: 'maldivler', ad: 'Maldivler', ulkeler: ['Maldivler'], tur: 'TTA', duz: 'maldivler', belgeler: ['eur1'], ay: 12, gecerlilik: 'maldivler:m.23', kumul: 'İkili', kumulRef: 'maldivler:m.10', tolerans: 15, toleransTarim: 'agirlik', toleransRef: 'maldivler:m.8', tasima: 'Değişmezlik ilkesi', tasimaRef: 'maldivler:m.15', sonradanRef: 'maldivler:m.35', cevapAy: 12, not: 'Menşe Yönetmeliği 24.8.2026’da yayımlandı, 1.8.2026’dan geçerli. Türkiye’ye tercihli ithalat 11563 ve 11564 sayılı kararlarla (Resmî Gazete 31.7.2026 / 33326) 1.8.2026’da başladı; ürünün indirimini tarife satırından doğrula.' },
  { id: 'd8', ad: 'D-8', ulkeler: ['D-8 üyesi ülkeler'], tur: 'Çok taraflı', duz: 'd8', belgeler: ['d8'], ay: 6, gecerlilik: 'd8:m.26', kumul: 'Üyeler arasında; taraf ülke içeriği en az %40', kumulRef: 'd8:m.8', azami: 60, azamiRef: 'd8:m.7', tasima: 'Doğrudan sevkiyat', tasimaRef: 'd8:m.14', not: 'Kendi içeriği fabrika çıkış fiyatının en az %40’ı olmalıdır; bu, yabancı girdi en çok %60 demektir.' },
  { id: 'tps', ad: 'TPS-OIC (İİT)', ulkeler: ['TPS-OIC tarafı ülkeler'], tur: 'Çok taraflı', duz: 'tps', belgeler: ['tps'], ay: 6, gecerlilik: 'tps:m.25', kumul: 'Taraf ülkeler arasında; koşullar m.8’de', kumulRef: 'tps:m.8', azami: 60, azamiRef: 'tps:m.7', azamiNot: 'En az gelişmiş ülkelere, Yönetmelik uygulanmaya başladıktan sonraki beş yıl için %70 tanınır.', tasima: 'Doğrudan nakliyat', tasimaRef: 'tps:m.14' },
  { id: 'gts', ad: 'GTS ülkesi (tek taraflı)', ulkeler: ['Genelleştirilmiş Tercihler Sistemi ülkeleri'], tur: 'Tek taraflı', duz: 'gts', belgeler: ['gtsbeyan'], ay: 12, gecerlilik: 'gts:m.4', beyanRef: 'gts:m.5', esik: '6.000 Avro', kumul: 'İkili, bölgesel; AB, İsviçre ve Norveç’le', kumulRef: 'gts:m.4', sonradanRef: 'gts:m.13', cevapAy: 6, yalnizIthalat: true,
    not: 'Türkiye’nin karşılık beklemeden verdiği indirimdir, yalnız ithalatta işler. İthalat Rejimi Kararı’nın I sayılı (tarım) listesinde GTS indirimi yoktur; ülkenin hariç tutulan sektörlerinde de uygulanmaz.' },
];

export const TUR_ADI = { GB: 'Gümrük birliği', STA: 'Serbest ticaret anlaşması', TTA: 'Tercihli ticaret anlaşması', 'Çok taraflı': 'Çok taraflı tercihli sistem', 'Tek taraflı': 'Tek taraflı indirim' };
export const anlasmaBul = id => ANLASMALAR.find(a => a.id === id) ?? null;

// ---------- Türkiye PEM Matrisi, Tablo I (20.5.2026) ----------
// C: 2012 kuralları · R: 2023 kuralları · T: 2023 kurallarına dayanan geçiş protokolü (R ile aynı kurallar) · B: iki takım birlikte · . : anlaşma ya da kural yok
export const MATRIS_ULKE = [['EU', 'AB (tarım ve AKÇT)'], ['CH', 'İsviçre, Lihtenştayn'], ['IS', 'İzlanda'], ['NO', 'Norveç'], ['FO', 'Faroe Adaları'], ['EG', 'Mısır'], ['MA', 'Fas'], ['PS', 'Filistin'], ['TN', 'Tunus'], ['TR', 'Türkiye'],
  ['AL', 'Arnavutluk'], ['BA', 'Bosna-Hersek'], ['KO', 'Kosova'], ['ME', 'Karadağ'], ['MK', 'Kuzey Makedonya'], ['RS', 'Sırbistan'], ['MD', 'Moldova'], ['GE', 'Gürcistan']];
const SATIRLAR = {
  EU: '-RRRRTTTRRRRRRRRRR', CH: 'R-RRCCCCRRRR.RRRRR', IS: 'RR-RCCCCRRRR.RRRRR', NO: 'RRR-RCCCRRRR.RRRRR', FO: 'RCCR-....R........', EG: 'TCCC.-C.CB.....C..',
  MA: 'TCCC.C-.CT........', PS: 'TCCC...-.R........', TN: 'RRRR.CC.-C........', TR: 'RRRRRBTRC-RRRRRRRR', AL: 'RRRR.....R-RRRRRR.', BA: 'RRRR.....RR-RRRRR.',
  KO: 'R........RRR-RRRR.', ME: 'RRRR.....RRRR-RRR.', MK: 'RRRR.....RRRRR-RR.', RS: 'RRRR.C...RRRRRR-R.', MD: 'RRRR.....RRRRRRR-.', GE: 'RRRR.....R.......-',
};
/**
 * İşlem tarihine göre matris. Bakanlığın 1.1.2026 (31.12.2025), 24.2.2026, 6.3.2026 ve 20.5.2026 tabloları karşılaştırıldı; aralarında değişen ikililer bunlardır:
 * [ülke, ülke, yeni kuralın uygulanmaya başladığı gün, o günden önceki harf]. Gün, Tablo II’den; Arnavutluk’ta Bakanlığın 20.5.2026 duyurusundan
 * (Tablo II oraya geriye dönük geçerlilik günü olan 1.1.2025’i yazar, uygulama 5.5.2026’da başladı).
 * MATRIS_ILK’ten önceki işlem için tablo kaydı yoktur; sonuç “doğrulanmadı” olur.
 */
export const MATRIS_ILK = '2026-01-01';
export const MATRIS_DEGISIM = [['TR', 'RS', '2026-02-13', 'C'], ['TR', 'MD', '2026-02-20', 'C'], ['TR', 'EG', '2026-02-26', 'C'], ['TN', 'CH', '2026-03-01', 'C'], ['TN', 'IS', '2026-03-01', 'C'], ['TN', 'NO', '2026-03-01', 'C'], ['TR', 'AL', '2026-05-05', 'C']];
/**
 * Bakanlık tablosunun tek başına kesin sonuç vermediği hücreler. diger: öbür resmî tablodaki harf; sonuç iki harfte farklı çıkıyorsa “doğrulanmadı” yazılır.
 * Türkiye için Bakanlığın duyurduğu tablo esastır (PEM m.10/13); AB ve EFTA tablosu bir hücrenin eskidiğini gösterir, Türkiye için sonucu tek başına belirlemez.
 * bas dahil, bit hariç. Bakanlık yeni tablo yayımlayınca SATIRLAR ile birlikte bu liste de yenilenir.
 */
const YENI = (ad, gun, eski) => `${ad} arasında Bakanlığın 20.5.2026 tarihli tablosu ${eski}; Avrupa Komisyonunun 2026 duyuruları ve EFTA’nın 1.10.2026 tablosu ise ${gun} gününden beri yeni kuralı gösteriyor. Bakanlık tablosu yenilenmediği için Türkiye’deki uygulama teyit edilemedi.`;
export const MATRIS_BELIRSIZ = [
  { cift: ['EG', 'RS'], bit: '2026-02-24', diger: null, not: 'O gün geçerli matrisin iki tablosu Mısır ile Sırbistan için farklı: ilk tablo boş, ikinci tablo eski kuralın 1.9.2025’te başladığını yazıyor. AB Resmî Gazetesi’ndeki tablo da (C/2025/6212) aynı günü gösterir, ama Türkiye için tek başına yeterli sayılmadı.' },
  { cift: ['FO', 'CH'], bas: '2026-06-01', diger: 'R', not: YENI('Faroe Adaları ile İsviçre ve Lihtenştayn', '1.6.2026', 'eski kuralı yazıyor') },
  { cift: ['KO', 'NO'], bas: '2026-09-01', diger: 'R', not: YENI('Kosova ile Norveç', '1.9.2026', 'kural göstermiyor') },
  { cift: ['KO', 'IS'], bas: '2026-09-01', diger: 'R', not: YENI('Kosova ile İzlanda', '1.9.2026', 'kural göstermiyor') },
  { cift: ['KO', 'CH'], bas: '2026-10-01', diger: 'R', not: YENI('Kosova ile İsviçre ve Lihtenştayn', '1.10.2026', 'kural göstermiyor') },
];
/** Hücrenin belirsizlik kaydı; tarih verilmezse bugünkü durum (bit’i olmayan kayıtlar). */
export const matrisBelirsiz = (a, b, tarih = null) => MATRIS_BELIRSIZ.find(({ cift, bas, bit }) => cift.includes(a) && cift.includes(b) && a !== b && (tarih ? (!bas || tarih >= bas) && (!bit || tarih < bit) : !bit)) ?? null;
/** tarih verilmezse son matris okunur. */
export const matrisHarf = (a, b, tarih = null) => { const e = tarih && MATRIS_DEGISIM.find(([x, y, gun]) => ((x === a && y === b) || (x === b && y === a)) && tarih < gun); if (e) return e[3]; const j = MATRIS_ULKE.findIndex(([k]) => k === b); const h = SATIRLAR[a]?.[j]; return !h || h === '.' ? null : h; };
/** İki ülke arasında uygulanan kural takımları: ['2012'], ['2023'], ikisi ya da []. */
const TAKIM = { C: ['2012'], R: ['2023'], T: ['2023'], B: ['2012', '2023'] };
export const matrisKural = (a, b, tarih = null) => TAKIM[matrisHarf(a, b, tarih)] ?? [];
/** Belirsiz hücrede öbür resmî tablonun kuralı; hücre belirsiz değilse matrisin kendisi. */
export const digerKural = (a, b, tarih = null) => { const x = matrisBelirsiz(a, b, tarih); return x ? TAKIM[x.diger] ?? [] : matrisKural(a, b, tarih); };
