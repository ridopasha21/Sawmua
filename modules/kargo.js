// Hızlı kargo ve posta: karar motoru, vergi hesabı, atıflar ve arama. Saf fonksiyonlar; arayüz yok.
// Dayanak: 2009/15481 sayılı Karar m.45, 58, 62, 63, 86, 91, 100, 126–128; Posta ve Hızlı Kargo Tebliği (Seri No: 1);
// 2022/9 sayılı Genelge (2024/19, 2024/23, 2025/11, 2025/14 ve 2026/4 ile değişik hâli). Sonuçlar idari karar değildir.
import { DUZENLEMELER, KATMANLAR } from '../data/kargo/mevzuat.js';
import { ESYA, SINIR, ORAN } from '../data/kargo/esya.js';
import { decimal, add, mul, divideBy, fixed } from './decimal.js';

const ondalik = v => { const s = String(v ?? '').trim().replace(/\s/g, ''); return /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(',', '.'); };
/** Boş alan null döner (bilinmiyor); yanlış yazım hata verir. */
const kesir = (v, ad) => v == null || String(v).trim() === '' ? null : decimal(ondalik(v), ad);
const buyuk = ([n, d], sinir) => n > BigInt(sinir) * d;

export const ISLEMLER = Object.freeze({
  'bgb-muaf': 'Operatörün basitleştirilmiş beyanı, vergisiz teslim',
  'bgb-vergi': 'Operatörün basitleştirilmiş beyanı, tek ve maktu vergi',
  detayli: 'Normal usulde detaylı beyan, genel ithalat vergileri',
  genel: 'Genel ithalat: eşya sahibi veya yetkili temsilcisi',
  sozlu: 'Beyannameye konmaz; ayrılır, sözlü beyanla teslim',
  gelmez: 'Kargo ya da posta yoluyla teslim edilemez',
  iade: 'Mahrecine iade ya da gümrüğe terk',
  inceleme: 'Önce eksik bilgi tamamlanır',
  'ihr-bgb': 'Operatörün basitleştirilmiş ihracat beyannamesi',
  'ihr-detayli': 'Normal ihracat beyannamesi',
  'ihr-izin': 'Önce izin ya da uygunluk belgesi',
  'ihr-olmaz': 'İhraç edilemez',
});

const sec = (kod, neden, dayanak, ek = {}) => ({ kod, ad: ISLEMLER[kod], neden, dayanak, ...ek });
const paket = (secenekler, adimlar, dikkat = [], belgeler = []) =>
  ({ secenekler, adimlar, dikkat, belgeler, beklemede: secenekler.some(s => s.kod === 'inceleme'), dayanaklar: [...new Set([...secenekler.flatMap(s => s.dayanak), ...adimlar.flatMap(a => a.dayanak)])] });

/** Tek ve maktu vergi oranı (Karar m.62/1). */
export const maktuOran = ({ ab, otv4 }) => (ab ? ORAN.ab : ORAN.diger) + (otv4 ? ORAN.otv4 : 0);

/**
 * İthalatta hangi yol? g: { tur, alici: 'gercek'|'tuzel', ticari, kiymet (Avro, navlun dahil), kg, senet (bu ay kaçıncı), sart, ab, otv4 }.
 * true/false/null: evet/hayır/bilinmiyor. Bilinmeyen bilgi olumlu sayılmaz.
 */
export function ithalatYolu(g = {}) {
  const t = ESYA.find(x => x.id === g.tur), adim = [], dikkat = [];
  const adimEkle = (soru, cevap, dayanak) => adim.push({ soru, cevap, dayanak });
  if (!t) return paket([sec('inceleme', 'Önce kolinin içinde ne olduğu belirlenir. Yol; eşyanın türüne, alıcıya ve kıymete göre değişir.', ['karar:m.126/1'])], [], [], ['Fatura, satış fişi ya da ödeme belgesi']);
  const bitir = (...s) => paket(s, adim, dikkat, t.belgeler ?? []);
  const kiymet = kesir(g.kiymet, 'Kıymet'), kg = kesir(g.kg, 'Ağırlık'), senet = g.senet ? Number(g.senet) : null;

  adimEkle('Eşya bu yolla gelebilir mi?', t.yol === 'gelmez' ? 'Hayır. ' + t.kural : t.yol === 'sozlu' ? 'Basitleştirilmiş beyannameye konmaz. ' + t.kural : t.kural, t.dayanak);
  if (t.yol === 'gelmez') return bitir(sec('gelmez', t.kural, t.dayanak, { sonraki: t.sonraki }));
  if (t.yol === 'sozlu') return bitir(sec('sozlu', t.kural, t.dayanak, { sonraki: t.sonraki }));

  if (t.yol === 'kontrol') {
    const refs = ['ck12193:m.1', 'ck12193:m.4'];
    if (g.tarih && g.tarih < '2027-01-01') return bitir(sec('inceleme', 'Bu yeni Ar-Ge hükmü 1 Ocak 2027’de yürürlüğe girer. Önceki tarihteki diğer muafiyet ve beyan yollarını kontrol et.', refs));
    const uygunDegil = g.ticari === true || (kiymet && buyuk(kiymet, 30)) || (kg && buyuk(kg, 30));
    if (uygunDegil) return bitir(sec('inceleme', 'Yeni Ar-Ge hükmünün ticari olmama, 30 Avro ve brüt 30 kg şartlarının en az biri sağlanmıyor. Diğer yasal işlem yollarını ayrıca değerlendir; bu hükümden tek ve maktu vergi uygulanmaz.', refs));
    if (g.ticari == null || !kiymet || !kg) return bitir(sec('inceleme', 'Ticari nitelik, kıymet ve brüt ağırlık doğrulanmadan Ar-Ge kapsamı belirlenemez.', refs));
    return bitir(sec('inceleme', 'Temel kıymet, ağırlık ve ticari olmama sınırları sağlanıyor. Araştırma amacı ve Bakanlığın eşya/ithalatçı belirlemeleri ayrıca doğrulanmalı. Bu aşamada otomatik vergi, muafiyet veya beyan kodu önerilmez.', refs));
  }

  if (t.yol === 'kontrol2027') return bitir(sec('inceleme', g.tarih && g.tarih < '2027-01-01'
    ? 'Bu grupların basitleştirilmiş beyan kapsamı 1 Ocak 2027’de başlar. Önceki tarihteki işlemi o günkü hükümlere göre incele.'
    : 'Elle inceleme gerekir. 1 Ocak 2027’den beri bu gruplar operatörün basitleştirilmiş beyan kapsamında; muafiyetin şartlarını ve Bakanlığın uygulama belirlemesini doğrula. Bu aşamada otomatik muafiyet, vergi veya beyan kodu önerilmez.', t.dayanak));
  const yeniMuaf = t.id === 'genel' && !(g.tarih && g.tarih < '2027-01-01');
  if (yeniMuaf) dikkat.push('1 Ocak 2027’den itibaren: eşya ödül ya da madalya, yurt dışı kurumun sınav belgesi, engellinin kendi kullanacağı özel yapım eşya ya da Bakanlığın belirlediği başka bir muaf eşyaysa bu sonucu kullanma; ilgili grubu seçip elle incele (12193 m.3).');

  // Kıymet ve ağırlık sınırı olmayan, doğrudan muaf gruplar
  if (t.yol === 'kosulsuz') return bitir(sec('bgb-muaf', t.kural, t.dayanak, { kodu: t.kodu }));

  // Genel yol: basitleştirilmiş beyan dışında kalan eşya
  const genelYol = neden => {
    if (g.alici == null || g.alici === '') return sec('inceleme', neden + ' Bundan sonraki yolu alıcı belirler: gerçek kişi mi, şirket mi?', ['karar:m.126/1-b']);
    if (g.alici === 'tuzel') return sec('genel', neden + ' Alıcı tüzel kişi olduğu için operatörün detaylı beyan yetkisi yoktur; o yetki yalnız gerçek kişiye gelen eşya içindir.', ['karar:m.126/1-b', 'kargo:m.10/13', 'kanun:m.225/1']);
    if (g.ticari === true) return sec('genel', neden + ' Eşya ticari miktar ya da mahiyette olduğu için operatör detaylı beyan da veremez.', ['karar:m.126/1-b', 'kanun:m.225/1']);
    if (g.ticari == null) return sec('inceleme', neden + ' Ticari miktar ve mahiyet belirlenmeden yol seçilemez.', ['karar:m.126/1-b']);
    if (!kiymet) return sec('inceleme', neden + ' Operatörün detaylı beyan yetkisi 1500 Avro’ya kadardır; kıymet belli olmadan yol seçilemez.', ['karar:m.126/1-b', 'kargo:m.12/1']);
    if (buyuk(kiymet, SINIR.ust)) return sec('genel', neden + ' Kıymet 1500 Avro’yu aştığı için operatörün yetkisi dışındadır; işlemi eşya sahibi, doğrudan temsilcisi ya da gümrük müşaviri yapar.', ['karar:m.126/1-b', 'kanun:m.225/1']);
    if (kg && buyuk(kg, SINIR.kg)) dikkat.push('Karar m.62/5 yalnız tek ve maktu vergili gönderide 30 kg der. Bakanlık SSS’si detaylı beyanda da 30 kg yazar. 30 kg’ı aşan gönderide yolu amirinle teyit et.');
    dikkat.push('Detaylı beyanda Karar m.112 uygulanmaz: izin, uygunluk belgesi ve ürün güvenliği denetimi hangi eşyada aranıyorsa burada da aranır (Genelge I/2).');
    const agirlikNotu = !kg ? ' Operatörün bu yolu kullanabilmesi için brüt ağırlığı da kontrol et.' : '';
    return sec('detayli', neden + ' Normal usulde detaylı beyan gerekir. Şartları karşılayan gönderide yetkili operatör alıcı adına beyan verebilir. Alıcı işlemi kendisi veya gümrük müşaviri aracılığıyla da yürütebilir. Uygulanacak vergiler ve diğer yükümlülükler genel ithalat hükümlerine göre belirlenir.' + agirlikNotu,
      ['karar:m.126/1-b', 'kargo:m.10/13', 'g22:I/2', 'kanun:m.225/1'], { kodu: 'Operatör beyan verirse: BS20 (Detaylı Beyan modülü)' });
  };

  // Türe özgü şart (belge, süre, ön başvuru)
  if (t.sart) {
    adimEkle(t.sart, g.sart == null ? 'Bilinmiyor. Şart belgelenmeden kolay yol açılmaz.' : g.sart ? 'Evet.' : 'Hayır.', t.dayanak);
    if (g.sart == null) return bitir(sec('inceleme', t.sartYok ?? 'Şartı gösteren belge istenir.', t.dayanak));
    if (!g.sart && t.sartYokGelmez) return bitir(sec('gelmez', t.sartYok, t.dayanak, { sonraki: 'Eşya alıcıya teslim edilmez; mahrecine iade ya da ilgili kurumun öngördüğü işlem uygulanır.' }));
    if (!g.sart) return bitir(genelYol(t.sartYok), sec('iade', 'Alıcı şartı tamamlayamaz ya da vergili yolu istemezse gönderi geri çevrilebilir veya gümrüğe terk edilebilir.', ['kargo:m.13/3', 'kanun:m.164']));
  }
  if (t.yol === 'sartli') return bitir(sec('bgb-muaf', t.olumlu, t.dayanak, { kodu: t.kodu }));
  if (t.yol === 'disi') return bitir(genelYol(t.kural));

  // Kıymete ve alıcıya bakılan gruplar: kitap, ilaç, takviye, model, genel eşya
  adimEkle('Alıcı kim?', { gercek: 'Gerçek kişi.', tuzel: 'Tüzel kişi (şirket, dernek, kurum).' }[g.alici] ?? 'Bilinmiyor.', t.id === 'genel' ? ['karar:m.62/3', 'karar:m.126/1-b'] : t.dayanak);
  adimEkle('Ticari miktar ve mahiyette mi?', g.ticari == null ? 'Bilinmiyor.' : g.ticari ? 'Evet; basitleştirilmiş beyan kapanır.' : 'Hayır.', ['karar:m.62']);
  if (!g.alici || g.ticari == null) return bitir(sec('inceleme', 'Alıcının kim olduğu ve eşyanın ticari olup olmadığı belirlenmeden yol seçilemez.', ['karar:m.62', 'karar:m.126/1']));
  if (g.ticari) return bitir(genelYol('Basitleştirilmiş beyan ticari olmayan eşya içindir.'));
  const tuzelKucuk = g.alici === 'tuzel' && t.id !== 'model';
  const sinir = tuzelKucuk ? SINIR.tuzel : t.id === 'model' ? SINIR.model : SINIR.ust;
  if (t.yol === 'gercek-genel' && !tuzelKucuk) return bitir(genelYol(t.kural));
  if (t.id === 'model' && g.alici === 'tuzel') return bitir(genelYol('Model kolaylığı gerçek kişi adına gelen eşya içindir. Firma adına gelen örnek eşya numune şartlarını taşıyorsa “Numune” olarak değerlendirilir.'));
  adimEkle(`Kıymet ${sinir} Avro’yu aşıyor mu?`, !kiymet ? 'Kıymet bilinmiyor.' : buyuk(kiymet, sinir) ? 'Evet.' : 'Hayır.', tuzelKucuk ? ['karar:m.62/3'] : t.dayanak);
  if (!kiymet) return bitir(sec('inceleme', 'Kıymet, navlun dahil belirlenmeden sınır karşılaştırılamaz.', ['kargo:m.12/1', 'karar:m.63/3', 'g22:II']));
  if (buyuk(kiymet, sinir)) return bitir(genelYol(tuzelKucuk ? 'Tüzel kişiye gelen eşyada basitleştirilmiş beyan 22 Avro’ya kadardır.' : `Bu grupta basitleştirilmiş beyan ${sinir} Avro’ya kadardır.`));
  if (t.id !== 'model') {
    adimEkle('Brüt 30 kg’ı aşıyor mu?', !kg ? 'Ağırlık bilinmiyor.' : buyuk(kg, SINIR.kg) ? 'Evet.' : 'Hayır.', ['karar:m.62/5']);
    if (!kg) return bitir(sec('inceleme', 'Brüt ağırlık bilinmeden 30 kg sınırı kontrol edilemez.', ['karar:m.62/5']));
    if (buyuk(kg, SINIR.kg)) return bitir(genelYol('Gönderi brüt 30 kg’ı aştığı için basitleştirilmiş beyana giremez.'));
  }
  adimEkle('Bu ay aynı kişi adına kaçıncı taşıma senedi?', senet ? senet + '.' : 'Bilinmiyor.', t.id === 'model' ? ['g22:III/B'] : ['kargo:m.10/10']);
  if (!senet) return bitir(sec('inceleme', 'Aynı kişi adına bir takvim ayında en çok beş taşıma senedi basitleştirilmiş beyana girebilir. Sayı sistemden bakılmadan sonuç yazılmaz.', t.id === 'model' ? ['g22:III/B'] : ['kargo:m.10/10']));
  if (senet > SINIR.senet) return bitir(genelYol('Aynı kişi adına bu ay beş taşıma senedi hakkı dolmuş. Fazlası sonraki aya devredilip basitleştirilmiş beyana konamaz.'),
    sec('iade', 'Alıcı detaylı beyanı istemezse eşya mahrecine iade edilir ya da gümrüğe terk edilir.', ['kargo:m.10/10', 'kanun:m.164']));

  if (t.id === 'model') return bitir(sec('bgb-muaf', t.olumlu, t.dayanak, { kodu: t.kodu }));
  if (t.id === 'kitap' && g.alici === 'gercek') return bitir(sec('bgb-muaf', buyuk(kiymet, SINIR.kitap)
    ? '150 Avro’yu aşan, 1500 Avro’yu geçmeyen kişisel kitapta tek ve maktu verginin oranı %0’dır; vergi çıkmaz.' : 'Gönderi başına 150 Avro’ya kadar kişisel kitap ve basılı yayın muaftır.', ['karar:m.45/1', 'karar:m.62/2', 'karar:m.126/1-a']));
  const o = maktuOran(g), ilac = !tuzelKucuk;
  if (g.ab == null) dikkat.push('Eşyanın AB ülkesinden doğrudan gelip gelmediği bilinmiyor. Oran buna bağlıdır: doğrudan geldiyse %30, değilse %60.');
  return bitir(sec('bgb-vergi', (ilac ? 'Rapor ya da reçeteyle gerçek kişiye gelen ilaç ve takviye edici gıda bu yolla teslim edilir. ' : 'Tüzel kişiye gelen, ticari olmayan ve 22 Avro’yu geçmeyen eşya bu yolla teslim edilir. ')
    + (g.ab == null ? 'Vergi, navlun dahil kıymet üzerinden %30 ya da %60 oranında hesaplanır.' : `Vergi, navlun dahil kıymet üzerinden %${o} oranında hesaplanır.`),
    ilac ? ['karar:m.62/1', 'karar:m.126/1-a', 'g22:IV/2', 'g22:IV/3'] : ['karar:m.62/3', 'karar:m.126/1-a'], { kodu: g.ab == null ? (ilac ? 'ILAC30 ya da ILAC60' : 'HK30 ya da HK60') : (ilac ? 'ILAC' : 'HK') + (g.ab ? '30' : '60') }));
}

/**
 * İhracatta hangi yol? g: { tur: 'genel'|'konsinye'|'numune'|'dokuman'|'izinli'|'yasak'|'uyarici'|'gecici', kiymet (Avro), kg, izin, iade, yol: 'hava'|'kara', hat }.
 */
export function ihracatYolu(g = {}) {
  const adim = [], dikkat = [], belgeler = ['Fatura (gerekli bilgileri içeren e-irsaliye eklenirse fatura sonradan sunulabilir)', 'Taşıma senedi'];
  const adimEkle = (soru, cevap, dayanak) => adim.push({ soru, cevap, dayanak });
  const bitir = (...s) => paket(s, adim, dikkat, belgeler);
  if (!g.tur) return bitir(sec('inceleme', 'Önce gönderinin ne olduğu ve hangi amaçla çıktığı belirlenir.', ['karar:m.126/1-c']));
  if (g.tur === 'uyarici' || g.tur === 'yasak') {
    adimEkle('Eşyanın ihracı yasak mı?', 'Evet.', g.tur === 'uyarici' ? ['g22:IV/7'] : ['kargo:m.9/3', 'kanun:m.235/2-a', 'k5607:m.3/8']);
    return bitir(g.tur === 'uyarici' ? sec('ihr-olmaz', 'Uyuşturucu ya da uyarıcı etkili maddeler, 2313 sayılı Kanun listesinde olmasa bile posta ve hızlı kargoyla ne ithal ne ihraç edilir.', ['g22:IV/7', 'kargo:m.9/3'], { sonraki: 'Gümrük müdürlüğü hemen haberdar edilir; maddenin türü belirlenince ilgili kanuna göre işlem yapılır.' })
      : sec('ihr-olmaz', 'İhracı yasak eşya hiçbir beyanname türüyle çıkmaz. Yasak genel düzenleyici işlemden geliyorsa gümrüklenmiş değerin iki katı idari para cezası; kanundan geliyorsa 5607 m.3/8 gündeme gelir.', ['kanun:m.235/2-a', 'k5607:m.3/8', 'kargo:m.9/3'], { sonraki: 'Yasağın kaynağı (kanun mu, tebliğ mi) tutanağa yazılır; sonuç buna göre değişir.' }));
  }
  if (g.tur === 'izinli') {
    adimEkle('İzin ya da uygunluk belgesi var mı?', g.izin == null ? 'Bilinmiyor.' : g.izin ? 'Evet.' : 'Hayır.', ['kanun:m.235/2-b']);
    if (!g.izin) return bitir(sec('ihr-izin', 'Kargo kolaylığı izni kaldırmaz. Belgeye tabi eşya, belge varmış ya da gerekmiyormuş gibi beyan edilirse gümrüklenmiş değerin onda biri kadar idari para cezası verilir.', ['kanun:m.235/2-b'], { sonraki: 'Belge verilen süre içinde olumlu gelirse ceza, 241/1’deki usulsüzlük cezasına iner (GK m.235/2-c).' }));
    belgeler.push('İzin ya da uygunluk belgesi');
  }
  if (g.tur === 'gecici') {
    adimEkle('Rejim ihracat rejimi mi?', 'Hayır; eşya geri gelmek üzere çıkıyor.', ['karar:m.126/1-c', 'kargo:m.10/7']);
    return bitir(sec('ihr-detayli', 'Operatörün basitleştirilmiş beyan yetkisi ihracat rejimindeki eşya içindir. Tamir, işleme ya da sergi için geçici çıkan eşya kendi rejiminin beyannamesiyle çıkar; böylece dönüşte ayniyeti ispatlanabilir.', ['karar:m.126/1-c', 'kargo:m.10/7', 'kanun:m.225/1'],
      { sonraki: 'Konsinye gönderi bunun dışındadır: o, basitleştirilmiş beyannameyle KNSY koduyla çıkabilir.' }));
  }
  if (g.tur === 'dokuman') {
    adimEkle('Ticari değeri var mı?', 'Hayır; mektup, kart ya da ticari değer taşımayan basılı materyal.', ['kargo:m.3']);
    return bitir(sec('ihr-bgb', 'Dokümanlar tek kalemde, topluca beyan edilir. Göndericilerin listesi operatörde elektronik olarak durur ve istenince sunulur.', ['kargo:m.3', 'kargo:m.10/2']));
  }
  const kiymet = kesir(g.kiymet, 'Kıymet'), kg = kesir(g.kg, 'Ağırlık');
  const agir = kg && buyuk(kg, SINIR.ihrKg), pahali = kiymet && buyuk(kiymet, SINIR.ihrAvro);
  adimEkle('Brüt 600 kg’ı aşıyor mu?', !kg ? 'Bilinmiyor.' : agir ? 'Evet.' : 'Hayır.', ['kargo:m.10/7']);
  adimEkle('Değeri 30.000 Avro’yu aşıyor mu?', !kiymet ? 'Bilinmiyor.' : pahali ? 'Evet.' : 'Hayır.', ['kargo:m.10/7']);
  if (agir || pahali) return bitir(sec('ihr-detayli', `${agir && pahali ? 'Ağırlık da değer de' : agir ? 'Ağırlık 600 kg’ı' : 'Değer 30.000 Avro’yu'} aşıyor. İki sınırdan birinin aşılması yeter; işlem ihracatçı ya da gümrük müşaviri eliyle normal ihracat beyannamesiyle yapılır.`, ['kargo:m.10/7', 'karar:m.126/1-c', 'kanun:m.225/1']));
  if (!kg || !kiymet) return bitir(sec('inceleme', 'İki sınır birlikte aranır: 600 kg ve 30.000 Avro. Biri bilinmeden operatörün yetkisi kesinleşmez.', ['kargo:m.10/7']));
  adimEkle('Teşvik, iade ya da ayniyet tespiti konusu mu?', g.iade == null ? 'Bilinmiyor.' : g.iade ? 'Evet; beyan taşıt gitmeden doğru ve tam olmalı.' : 'Hayır; beyan taşıt gidene kadar yapılır, 24 saat içinde düzeltilebilir.', ['kargo:m.10/6']);
  adimEkle('Hangi hat?', { kirmizi: 'Kırmızı: eşya mutlaka geçici depolama yerine alınır ve muayene edilir.', sari: 'Sarı: müdürlük uygun gördüyse depoya alınmadan işlem yapılabilir.' }[g.hat] ?? 'Henüz belli değil. Kırmızıysa eşya depoya alınır.', ['kargo:m.10/14', 'kargo:m.11/2']);
  if (g.yol === 'kara') { adimEkle('Kara yolu mu?', 'Evet: yalnız yetkili müdürlüklerden, transit rejimiyle; asıl sorumlu operatördür.', ['g22:I/5', 'kargo:m.10/9']); }
  if (g.yol === 'hava') adimEkle('Hava yolu mu?', 'Evet: işlem havalimanı gümrük müdürlüğünde yapılır.', ['kargo:m.10/8']);
  if (g.iade == null) dikkat.push('Gönderici KDV iadesi, teşvik ya da ayniyet tespiti isteyecekse bunu beyandan önce sor: sonradan 24 saatlik düzeltme kolaylığı yalnız bunların konusu olmayan eşya içindir (Tebliğ m.10/6).');
  if (g.tur === 'konsinye') {
    belgeler.push('Proforma fatura');
    return bitir(sec('ihr-bgb', 'Konsinye gönderi, satılmadan yurt dışındaki depoya ya da satıcıya giden eşyadır. Basitleştirilmiş beyannameyle, KNSY kodu ve 1000 rejim koduyla beyan edilir; başka muafiyet kodu eklenmez.', ['kargo:m.10/17', 'g22:I/3', 'ihryon:m.9/7'],
      { kodu: 'KNSY · rejim 1000', sonraki: 'Kesin satış ihraç tarihinden itibaren bir yıl içinde yapılır; süre uzamaz. Satılamayan eşya geri getirilir (Tebliğ m.10/18, 19).' }));
  }
  return bitir(sec('ihr-bgb', 'Gönderi iki sınırın da içinde. Operatör, vekâletname istemeden göndericiyi temsil eder ve basitleştirilmiş beyannameyi verir; eşya kodu en az altı hanelidir ve ihracatçı birliği onayı aranmaz.', ['karar:m.126/1-c', 'kargo:m.10/7', 'kargo:m.10/5', 'kargo:m.7/3', 'kargo:m.18/2'],
    g.tur === 'numune' ? { kodu: 'NUM' } : {}));
}

// ---------- Vergi ----------
/**
 * Tek ve maktu vergi. g: { grup: 'ilac'|'tuzel', birim: 'Avro'|'TL', kur, kiymet, navlunDurumu: 'ayri'|'dahil'|'belirsiz', navlun, kg, ab, otv4 }.
 * 'ayri': navlun ayrıca yazılı, eklenir. 'dahil': kıymete zaten eklenmiş. 'belirsiz': belgede ayrı görünmüyor, 3 Avro emsal navlun eklenir (Genelge II).
 */
export function maktuVergi(g) {
  const sinir = g.grup === 'tuzel' ? SINIR.tuzel : SINIR.ust;
  const tl = g.birim === 'TL';
  const kur = tl || g.kur ? decimal(ondalik(g.kur), 'Avro kuru', { positive: true }) : null;
  const avro = r => tl ? [r[0] * kur[1], r[1] * kur[0]] : r;
  const esya = decimal(ondalik(g.kiymet), 'Eşyanın kıymeti', { positive: true });
  if (!['ayri', 'dahil', 'belirsiz'].includes(g.navlunDurumu)) throw new Error('Navlunun nasıl göründüğünü seçin.');
  const esyaA = avro(esya);
  const navlunA = g.navlunDurumu === 'belirsiz' ? [BigInt(SINIR.emsalNavlun), 1n] : g.navlunDurumu === 'ayri' ? avro(decimal(ondalik(g.navlun), 'Navlun')) : [0n, 1n];
  const matrah = add(esyaA, navlunA), oran = maktuOran(g);
  const kg = kesir(g.kg, 'Ağırlık'), dayanak = [g.grup === 'tuzel' ? 'karar:m.62/3' : 'karar:m.62/1', 'karar:m.62/5', 'karar:m.63/3', 'g22:II'];
  const temel = { sinir, oran, esya: fixed(esyaA, 2), navlun: fixed(navlunA, 2), matrah: fixed(matrah, 2), dayanak };
  if (buyuk(esyaA, sinir)) return { ...temel, durum: 'disinda', metin: `Kıymet ${sinir} Avro’yu aşıyor; tek ve maktu vergi uygulanmaz, genel vergiler hesaplanır.` };
  if (buyuk(matrah, sinir)) return { ...temel, durum: 'sinirda', metin: `Eşya bedeli ${sinir} Avro’nun içinde, navlun eklenince sınırın üstünde. Navlun kıymete dahil edildiği için gönderi sınır dışında görünür; Genelge bu durumu ayrıca yazmaz. Sonucu amirinle teyit et.` };
  if (kg && buyuk(kg, SINIR.kg)) return { ...temel, durum: 'disinda', metin: 'Brüt ağırlık 30 kg’ı aşıyor; tek ve maktu vergi uygulanmaz.' };
  const vergi = divideBy(mul(matrah, [BigInt(oran), 1n]), 100);
  return { ...temel, durum: 'tamam', vergi: fixed(vergi, 2), vergiTl: kur ? fixed(mul(vergi, kur), 2) : null, kgBilinmiyor: !kg,
    metin: `${fixed(matrah, 2).replace('.', ',')} Avro × %${oran}` };
}

// ---------- Atıflar ve arama ----------
export function maddeBul(ref) {
  const [did, mno] = String(ref).split(':');
  const d = DUZENLEMELER.find(x => x.id === did); if (!d) return null;
  return { duzenleme: d, madde: mno ? d.maddeler.find(x => x.no === mno) ?? null : null, katman: KATMANLAR.find(k => k.id === d.katman) };
}
/** Atfın kaydı: tam madde yoksa aynı maddenin üst kaydı (“m.10/6” → “m.10”). */
export function atifKaydi(ref) {
  const b = maddeBul(ref); if (!b || b.madde || !String(ref).includes(':')) return b && { ...b, tam: Boolean(b.madde) };
  for (let no = ref.split(':')[1]; /[/-]/.test(no);) { no = no.replace(/[/-][^/-]*$/, ''); const x = maddeBul(ref.split(':')[0] + ':' + no); if (x?.madde) return { ...x, tam: false }; }
  const alt = b.duzenleme.maddeler.find(m => m.no.startsWith(ref.split(':')[1] + '/'));   // “m.126” yazılmış, kayıt “m.126/1”
  return { ...b, madde: alt ?? null, tam: false };
}

// “Tebliğ m.10/6”, “Karar m.62/1, 63/3”, “GK m.234”, “Genelge IV/12”, “Genelge 2023/4” … Belgesi yazılmayan “m.13”, aynı metinde önce anılan belgeye bağlanır.
const NO = '\\d{1,3}(?:\\/\\d{1,2}(?:-[a-zçğıöşü](?:-\\d)?)?)?(?![\\d/\\p{L}]|\\.\\d)';
const BELGE = [['ihryon', 'İhracat Yönetmeliği m\\.\\s?'], ['bitki', 'Bitki Karantinası Yönetmeliği m\\.\\s?'], ['kargo', 'Tebliğ m\\.\\s?'], ['karar', 'Karar m\\.\\s?'], ['kanun', 'GK m\\.\\s?'],
  ['yonetmelik', 'GY m\\.\\s?'], ['k5607', '5607 m\\.\\s?'], [null, '(?<![\\p{L}\\d])m\\.\\s?']];
const DESEN = new RegExp('(?:' + BELGE.map(([, k]) => '(' + k + ')').join('|') + ')(' + NO + ')((?:(?:, |[–-])' + NO + ')*)|Genelge (2023\\/4|2013\\/33|[IV]+(?:\\/(?:\\d+(?:\\.\\d+)*|[AB]))?)(?![\\p{L}\\d])', 'gu');
export function atifParcala(metin, belge = null) {
  metin = String(metin ?? ''); const out = [], n = BELGE.length; let son = 0;
  const duz = t => { if (t) out.push({ metin: t }); };
  for (const m of metin.matchAll(DESEN)) {
    const g = m[n + 3];
    if (g) { duz(metin.slice(son, m.index)); out.push({ metin: m[0], ref: g === '2023/4' ? 'g23' : g === '2013/33' ? 'g13' : 'g22:' + g }); son = m.index + m[0].length; continue; }
    const i = BELGE.findIndex((_, j) => m[1 + j] !== undefined), b = BELGE[i][0] ?? belge;
    if (!b) continue;
    belge = b; duz(metin.slice(son, m.index));
    out.push({ metin: m[1 + i] + m[n + 1], ref: b + ':m.' + m[n + 1] });
    for (const e of (m[n + 2] ?? '').matchAll(new RegExp('(, |[–-])(' + NO + ')', 'gu'))) { duz(e[1]); out.push({ metin: e[2], ref: b + ':m.' + e[2] }); }
    son = m.index + m[0].length;
  }
  duz(metin.slice(son)); return out;
}

const katla = s => String(s ?? '').toLocaleLowerCase('tr-TR').replace(/[’'`]/g, ' ').replace(/[^\p{L}\p{N}./ ]+/gu, ' ').replace(/\s+/g, ' ').trim();
export function ara(q, sorular = []) {
  const f = katla(q); if (f.length < 2) return { maddeler: [], sorular: [] };
  const terim = f.split(' ').filter(w => w.length > 1 && !['ve', 'ile', 'mi', 'mı', 'nedir', 'nasıl'].includes(w));
  const puan = s => { const m = katla(s); return terim.reduce((p, w) => p + (m.includes(w) ? (w.length > 4 ? 2 : 1) : 0), 0); };
  const no = f.match(/(\d{1,3}(?:\/\d+)?)/)?.[1], maddeler = [];
  for (const d of DUZENLEMELER) for (const m of d.maddeler) {
    let p = puan(d.ad + ' ' + m.no + ' ' + m.ozet + ' ' + (m.muayene ?? ''));
    if (no && (m.no === 'm.' + no || m.no.startsWith('m.' + no + '/') || m.no.startsWith('m.' + no + '-'))) p += 10;
    if (p) maddeler.push({ ref: d.id + ':' + m.no, duzenleme: d, madde: m, puan: p });
  }
  maddeler.sort((a, b) => b.puan - a.puan);
  const s = sorular.map(x => ({ x, p: puan(x.s) * 2 + puan(x.c) })).filter(x => x.p > 1).sort((a, b) => b.p - a.p).map(x => x.x);
  return { maddeler: maddeler.slice(0, 12), sorular: s.slice(0, 10) };
}

/** Veri denetimi: her dayanak ve metin içindeki her atıf bir madde kaydına bağlanmalı (tests/kargo.test.js). */
export function kaynakDenetimi(sorular = [], olaylar = []) {
  const eksik = [];
  const bak = (ref, yer) => { const b = atifKaydi(ref); if (!b || (ref.includes(':') && !b.madde)) eksik.push(yer + ' → ' + ref); };
  const metin = (yer, belge, ...l) => { for (const t of l) for (const p of atifParcala(t, belge)) if (p.ref) bak(p.ref, yer); };
  for (const d of DUZENLEMELER) for (const m of d.maddeler) { [...(m.ust ?? []), ...(m.alt ?? [])].forEach(r => bak(r, d.id + ' ' + m.no)); metin(d.id + ' ' + m.no, d.id, m.ozet, m.muayene); }
  for (const e of ESYA) { e.dayanak.forEach(r => bak(r, 'eşya ' + e.id)); metin('eşya ' + e.id, null, e.kural, e.sartYok, e.olumlu, e.sonraki, e.not); }
  for (const s of sorular) { s.d.forEach(r => bak(r, 'soru ' + s.id)); metin('soru ' + s.id, null, s.c, s.i, s.m, s.o); }
  for (const o of olaylar) { o.dayanak.forEach(r => bak(r, 'olay ' + o.id)); metin('olay ' + o.id, null, o.aciklama, ...o.adimlar); }
  return eksik;
}
