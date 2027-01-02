// İhracat yasağı, ihracat izni ve ihracat kaydı: Ticaret Bakanlığının ihracat tebliğleri.
// 96/31 malı yalnız adıyla sayar, 2006/7 bir bölümünde kod verir, 2023/4 baştan sona kodludur.
//   kod  : tebliğin (ya da kodVeren metnin) yazdığı ve bugünkü cetvelde bulunan kod → “Listede”
//   eski : tebliğin yazdığı ama bugünkü cetvelde olmayan kod, [bugünkü kod, eşya, tebliğdeki kod] → “Doğrulanmadı”
//   karsilik: kodu değişmiş ama karşılığı resmî bir listede aynı maddeyle yazılı olan kod, [bugünkü kod, eşya, tebliğdeki kod, neden] → “Madde listede, kod karşılığı teyit gerekli”; başlıkta “olabilir”. karsilikBas: karşılığın doğrulandığı ilk gün, öncesi “Doğrulanmadı”
//   aday : tebliğ kod yazmıyor; cetvel metnindeki eşya adına bakılarak bulundu, resmî eşleştirme değildir → “Doğrulanmadı”
//          adayNot / eskiNot: “Doğrulanmadı” satırında hazır cümle yerine yazılacak neden; adayNot kod başınadır
//   kod satırının üçüncü öğesi: o satırın dışında tuttuğu kodlar; dördüncü ve beşinci: satırın ilk günü ve listeden çıktığı gün
//   kodYazmaz: tebliğ kod yazmıyor ama adını andığı eşya cetvelde tek başına bir pozisyon; “Kod listede” yerine “Tebliğ kod yazmıyor” yazılır, gerekce zorunludur
//   etiket: “Kod listede” yerine yazılacak söz; belirsizGoster: kod listede olsa da aynı koddaki eski ve aday kaydın nedeni “Doğrulanmadı” diye ayrıca yazılır
//   donem: [ilk gün, son gün, neden, fark] listesi; seçilen tarih bu aralıktaysa sonuç “Doğrulanmadı” olur ve neden yazılır; fark (isteğe bağlı) kaydın o aralıkta değişen alanlarıdır (ör. not, kaynak)
//   sartli: koddaki eşyanın hepsi değil, yalnız anlatılan bölümü kapsamdaysa; satırda ve başlıkta “şartlı” yazılır
//   metin: maddenin bugünkü metninin geldiği gün; öncesindeki tarihte sonuç “Doğrulanmadı” olur
//   bas  : maddenin listeye eklendiği gün; öncesindeki tarihte satır görünmez
//   bit  : maddenin doğrulandığı son gün; sonrasındaki tarihte satır görünmez
// Her maddenin numarası ya KAYITLAR’da ya KODSUZ’dadır (tests/ihracat-kontrol.test.js). Kurum adları tebliğdeki hâliyledir.
import { cites, CITES_EK_URL, CITES_URL, citesTarihli, SULUK_URL, YILAN_URL } from './cites-2011-1.js';
import { harp, KARAR_11068_URL, MSB_KAYNAK } from './harp-malzemesi.js';
import { kimyasal, KIMYASAL_ADAY, KIMYASAL_BASKA, KIMYASAL_URL } from './kimyasal-silah-2017-7.js';
import { zararli, ZARARLI_EK_URL, ZARARLI_URL, zararliEski } from './zararli-kimyasal.js';
import { AKARYAKIT, AKARYAKIT_ADAY, AKARYAKIT_DEGIL, EPDK_KAYNAK, PETROL_KAYNAK, PETROL_URL } from './petrol-2011-2033.js';
import { KARISIK, LAMPANT, ticariEk, TICARI_URL, YAS_DEGIL, YAS_POZISYON } from './ugd-ticari-2027.js';
const TB = 'https://ticaret.gov.tr/ihracat/mevzuat/ihracat-rejimi/ihracat-tebligleri';
export const KONTROL = '2027-01-02';
export const TEBLIGLER = Object.freeze({
  '96/31': { ad: 'İhracı Yasak ve Ön İzne Bağlı Mallara İlişkin Tebliğ (İhracat: 96/31)', url: TB, son: '2021-08-06' },
  '2006/7': { ad: 'İhracı Kayda Bağlı Mallara İlişkin Tebliğ (İhracat: 2006/7)', url: TB, son: '2025-09-11' },
  '2023/4': { ad: 'Ozon Tabakasını İncelten Maddelerin ve Florlu Sera Gazlarının İhracına İlişkin Tebliğ (İhracat: 2023/4)', url: TB, son: '2023-04-28' },
  '2017/7': { ad: 'Kimyasal Silahlar Sözleşmesi Ekinde Yer Alan Kimyasal Maddelerin İhracatına İlişkin Tebliğ (İhracat: 2017/7)', url: KIMYASAL_URL, son: '2020-09-18' },
  '2011/1': { ad: 'Nesli Tehlike Altında Olan Yabani Hayvan ve Bitki Türlerinin Dış Ticaretine İlişkin Tebliğ (Dış Ticaret: 2011/1)', kisa: 'Dış Ticaret 2011/1', url: CITES_URL, ek: CITES_EK_URL, son: '2023-09-01' },
  '2021/9': { ad: 'Yılan Balığı (Anguilla anguilla) İhracat Kotasının Kullandırılması ve CITES Belgesi Düzenlenmesi Hakkında Tebliğ (Tebliğ No: 2021/9)', kisa: 'Tarım ve Orman 2021/9', url: YILAN_URL, son: '2025-03-18' },
  '2021/50': { ad: 'Tıbbi Sülük Yıllık İhracat Kotasının Tahsisi ve CITES Belgesi Düzenlenmesi Hakkında Tebliğ (Tebliğ No: 2021/50)', kisa: 'Tarım ve Orman 2021/50', url: SULUK_URL, son: '2025-03-18' },
  '2019/5': { ad: 'Elektronik Kimlik Bilgisini Haiz Eşyanın İhracatı Hakkında Tebliğ (İhracat: 2019/5)', url: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=32602&MevzuatTur=9&MevzuatTertip=5', son: '2019-07-12' },
  '32087': { ad: 'Bazı Zararlı Kimyasalların İhracatı ve İthalatı Hakkında Yönetmelik (RG 28.01.2023/32087)', kisa: 'Zararlı Kimyasallar Yönetmeliği', metin: 'Yönetmelikteki', url: ZARARLI_URL, ek: ZARARLI_EK_URL, son: '2023-07-28' },
  '2011/2033': { ad: 'Ham Petrol ve Bazı Petrol Ürünlerinin Karayolu veya Demiryolu ile İthali, İhracı ve Transitine İlişkin Karar (2011/2033)', kisa: 'Karar 2011/2033', metin: 'Karardaki', url: PETROL_URL, kaynak: PETROL_KAYNAK, son: '2025-12-31' },
  '11068': { ad: 'Harp Araç ve Gereçleri ile Silah, Mühimmat ve Bunlara Ait Yedek Parçalar, Askeri Patlayıcı Maddeler, Bunlara Ait Teknolojilerin Türkiye Gümrük Bölgesinden Transit Geçişine ve Transit Ticaret Kapsamında Yeniden İhracatına İlişkin Karar (Karar Sayısı: 11068)', kisa: 'Karar 11068', metin: 'Karardaki', url: KARAR_11068_URL, son: '2026-03-17' },
  // Yıllık tebliğ; kodlar data/ugd-ticari-2027.js’ten gelir. Önceki yılın denetimi “Ürün güvenliği ve denetimi” satırındadır.
  '2027/21': { ad: 'Bazı Tarım Ürünlerinin İhracatında ve İthalatında Ticari Kalite Denetimi Tebliği (Ürün Güvenliği ve Denetimi: 2027/21)', kisa: 'ÜGD 2027/21', url: TICARI_URL, son: '2027-01-01' },
});
// Kodu 96/31 değil, her yıl yenilenen liste tebliği verir: [yürürlük günü, metin]. İlk günden önceki tarihte kod doğrulanmadı sayılır.
const YIL = { '2026-01-01': '2026 Yılı İhracat Listesi Hakkında Tebliğ (2025/32, RG 12.12.2025/33105)', '2027-01-01': '2027 Yılı İhracat Listesi Hakkında Tebliğ (2026/32, RG 17.12.2026/33463)' };
const yillik = (on, son = '') => Object.entries(YIL).map(([gun, ad]) => [gun, on + ' Doğal Çiçek Soğanlarının ' + ad + son]);
const SOGAN = yillik('Kod 96/31’de değil, yıllık tebliğde (m.5):', '.'), SALEP = yillik('Kodlar 96/31’de değil, yıllık tebliğde (m.4):', '.');
const SOGAN_SART = 'Sonuç türe, doğadan toplanmış ya da üretilmiş olmasına ve kotaya bağlıdır; yıllık tebliğin tablosuna bakılır. Islah edilmiş çeşitler bu listenin dışındadır.';
const TARIM = 'Tarım ve Köyişleri Bakanlığı', CEVRE = 'Çevre ve Orman Bakanlığı', MSB = 'Milli Savunma Bakanlığı', SAGLIK = 'Sağlık Bakanlığı';
const REJIM = '95/7623 sayılı İhracat Rejimi Kararı', K5201 = '5201 sayılı Kanun m.4', K2313 = '2313 sayılı Uyuşturucu Maddelerin Murakabesi Hakkında Kanun';
const TAREKS = 'TAREKS referans numarası beyannamenin 44. hanesine yazılmazsa ihracata izin verilmez (m.24/1).', SERTIFIKA = ' Bitki Sağlık Sertifikasının tarihi ve seri numarası da aynı haneye yazılır (m.24/2).';
const t = (no, tur, yer, ad, ek) => ({ tur, teblig: '2027/21', yer, no, ad, bas: '2027-01-01', bit: '2027-12-31', ...ek });
const y = (no, ad, dayanak, ek) => ({ tur: 'yasak', teblig: '96/31', yer: 'yasak listesi, ' + no + '. madde', no: 'Y' + no, ad, dayanak, ...ek });
const i = (no, ad, kurum, dayanak, ek) => ({ tur: 'izin', teblig: '96/31', yer: 'ön izin listesi, ' + no + '. madde', no: 'İ' + no, ad, kurum, dayanak, ...ek });
const k = (no, ad, ek) => ({ tur: 'kayit', teblig: '2006/7', yer: no + '. madde', no: 'K' + no, ad, ...ek });

// 2017/7: her ekin satırları data/kimyasal-silah-2017-7.js’ten gelir.
const KIM_BELGE = 'Beyannamenin tescilinde ihracat uygunluk belgesi aranır; gümrük belgeyi elektronik görür, ıslak imzalı belge istenmez (m.2/3, 3/4). Firma, Tek Pencere’den İstanbul Maden ve Metaller İhracatçı Birliklerine başvurur; taahhütname (Ek-B) ve alıcının Nihai Kullanım Sertifikası (Ek-C) gerekir (m.3).';
const KIM_SONRA = ' Taşıma belgesinin (CMR) örneği, fiili ihracattan sonra 20 iş günü içinde Birliğe verilir (m.5).';
const KIM_TANIM = 'Bu kod 2017/7’de yazmıyor. Cetveldeki adı, Ek-2’deki genel tanıma (fosfora bağlı metil, etil veya propil grubu ya da N,N-dialkil fosforamidik dihalit) uyabilir; bu, sitenin okumasıdır.';
const KIM_KURUM = 'Ticaret Bakanlığı İhracat Genel Müdürlüğü (tebliğdeki adıyla Ekonomi Bakanlığı)';
const kimKod = (ek, d) => kimyasal.filter(x => x[0] === ek && x[5] === d).map(([, eski, kod, ad, cas]) => [kod, ad + (cas ? ', CAS ' + cas : ''), eski]);
const kim = (no, tur, ek, yer, ad, diger) => ({ tur, teblig: '2017/7', yer, no, ad, bas: '2017-08-04', metin: '2020-09-18', ...(tur === 'izin' ? { kurum: KIM_KURUM } : {}),
  kod: kimKod(ek, '').map(x => x.slice(0, 2)), karsilik: kimKod(ek, 'K'), karsilikBas: '2026-01-01', karsilikNot: 'Aynı madde İthalat 2026/17 Ek-' + ek + '’de bu kodla yazılı, ama ithalat listesi ihracat tebliğini değiştirmez; kod karşılığını beyandan önce teyit et.',
  eski: kimKod(ek, 'D'), eskiNot: 'Tebliğ bu satırda yalnız “Diğerleri” yazıyor; karşılığı cetveldeki üst başlıktan bulundu.', ...diger });

// 2011/1: kodlar data/cites-2011-1.js’ten gelir. Her kodda yalnız listedeki türler kapsamdadır, bu yüzden hepsi şartlıdır.
const CITES_NOT = 'Yeniden ihracatta da aranır. Başvuru Tek Pencere’den yapılır; 1007 kodlu belgenin numarası ve tarihi beyannamenin 44. kutusuna yazılır. Karşı ülke istediği için ihracatta ıslak imzalı belge de gümrüğe sunulur (Genelge 2019/33). İhracat belgesi 6 ay geçerlidir, uzatılmaz (m.3/3).';
const CITES_ISTISNA = ' Muafiyet ve özel hâller (üretilmiş örnek, transit, zati ve ev eşyası, bilimsel amaç, gezici sergi, Sözleşme öncesi örnek) için CITES Yönetmeliği m.23–28’e bakılır.';
const CITES_BITKI = ' Bitkide hangi parça ve ürünün kapsandığı, türün yanındaki # ve P dipnotlarına bağlıdır.';
const CITES_TEYIT = ' Tür, ülke ve popülasyon, dipnot ve işlem tarihi resmî ekten teyit edilmeli. Ekler 01.09.2023 tarihlidir; CITES Sözleşmesi’nin güncel listeleriyle aynı olduğu doğrulanmadı.';
const citesKod = harf => [...cites.filter(x => x[0].endsWith(harf)).map(([liste, kod, tur, uzun, haric]) => [kod, 'Ek ' + liste + ' listesindeki türler: ' + tur + (uzun ? ' (kısaltıldı; tam metin resmî ekte)' : ''), haric]),
  ...citesTarihli.filter(x => x[0].endsWith(harf)).map(([liste, kod, tur, ilk, son]) => [kod, 'Ek ' + liste + ', ' + (ilk || son).split('-').reverse().join('.') + (ilk ? ' tarihinden itibaren: ' : ' tarihine kadar: ') + tur, undefined, ilk, son])];
const citesTur = re => cites.filter(x => re.test(x[2])).map(x => [x[1]]);
const c = (no, teblig, yer, ad, ek) => ({ tur: 'belge', teblig, yer, no, ad, sartli: true, ...ek });

// 2019/5: kapsam kodla değil, eşyanın IMEI numarası taşımasıyla belirlenir. Yayımdan 20 gün sonra yürürlükte (m.6): 08.07.2019.
const IMEI_NOT = 'BTK numarayı marka ve modelle tutarlılık, kayıp, çalıntı ve değiştirilmiş IMEI yönünden kontrol eder; kontrolde GSMA verileri esas alınır, cihaz kayıt yönetmeliğine uygunluğa da bakılır (m.4/2). Uygun işlem yapmaktan ihracatçı sorumludur. Yazı, başka izin ve belgelerin yerine geçmez (m.5).';
const IMEI_ADAY = ['851762001000', '851762009011', '851762009019', '852691800019', '852859000000', '903289000000'];
const IMEI_MUAF = '12.07.2019–31.12.2019 arasında, hem yetkilendirilmiş yükümlü sertifikası hem araç tip onay belgesi olan ihracatçıya tebliğ uygulanmaz (geçici m.1)';
const IMEI_GECICI = 'Tebliğ kapsamı kodla saymıyor; eşyada IMEI numarası varsa yazı aranır. Bu kodu yalnız süresi biten muafiyet anıyor: ' + IMEI_MUAF + '.';
const IMEI_ESKI = 'Bu kod 2022 cetveliyle geldi; seçilen tarihteki kodu ve sonucu doğrulanmadı.';
const IMEI_IKI = ' Maddedeki kod (8517.62.00.90.00) bugünkü cetvelde ikiye bölündü; eski tarihteki karşılığı doğrulanmadı.';
const b = (no, yer, ad, ek) => ({ tur: 'imei', teblig: '2019/5', yer, no, ad, kurum: 'Bilgi Teknolojileri ve İletişim Kurumu (BTK)', bas: '2019-07-08', ...ek });

// RG 32087: kodlar data/zararli-kimyasal.js’ten gelir. Her kodda yalnız adı yazan kimyasal kapsamdadır, bu yüzden hepsi şartlıdır. Yayımdan 6 ay sonra yürürlükte (m.25): 28.07.2023.
export const ZARARLI_KAPSAM = ' Kod değil, kimyasalın adı ve CAS numarası belirler; listedeki kimyasalı içeren karışım da kapsama girebilir. Yönetmelik m.2/2’deki eşyayı (atık, radyoaktif madde, kimyasal silah maddesi, beşerî ve veteriner tıbbi ürün, gıda ve gıda katkısı, yem, uyuşturucu, psikotrop madde, GDO) kapsamaz. Araştırma veya analiz amaçlı ihracat için m.2/3, miktarın insan sağlığını ve çevreyi etkilemesinin beklenmemesini ve bir ihracatçıdan bir ülkeye takvim yılında 10 kg’ı aşmamasını birlikte arar; bu ihracat da e-ÖBK’dan bildirilir. Bu hâllerin varlığını site belirlemez, Bakanlıktan teyit et; öbür mevzuat ayrıca uygulanır, uygunluktan ihracatçı sorumludur.';
const zararliAd = ([, ad, cas]) => { const n = cas.split(' ').filter(x => x && x !== '+'); return ad + (n.length ? ' (CAS ' + n.slice(0, 4).join(', ') + (n.length > 4 || cas.endsWith('+') ? ' ve diğerleri' : '') + ')' : ''); };
const zararliKod = ek => {
  const satir = zararli.filter(x => x[0] === ek), eski = zararliEski.filter(x => x[0] === ek), yok = new Set(eski.map(x => x[1]));
  return { kod: satir.flatMap(x => x[3].split(' ').filter(k => !yok.has(k)).map(k => [k, zararliAd(x)])),
    eski: eski.flatMap(([, kod, ad, yeni]) => satir.filter(x => x[1].startsWith(ad) && x[3].split(' ').includes(kod)).map(x => [yeni, zararliAd(x), kod])) };
};
const ZARARLI_ADAY = { // cetvelin adıyla andığı ama ekin bu kodla yazmadığı kimyasallar
  1: { ...Object.fromEntries(['282590600000', '282739852014', '282749903011', '283329201000', '283410004011', '283429202000', '283719002011', '283719009017', '283720002011'].map(k => [k, 'Kadmiyum bileşikleri'])),
    ...Object.fromEntries(['282410000000', '282739852015', '282749101000', '282749102000', '283429204000', '283990009011', '291529009012', '291570503017'].map(k => [k, 'Kurşun bileşikleri'])),
    ...Object.fromEntries(['281119801000', '281129102000', '281290000014', '281290000015', '281390900012', '284290701100', '284290701200', '284290701411', '284290701600', '293190001000', '294200000021'].map(k => [k, 'Arsenik bileşikleri'])),
    '293149800032': 'Tris-aziridinil-fosfinoksit' },
  2: { '293296000000': 'Karbofuran', '290435000000': 'PFOS tuzları', '382485000000': 'Lindan ve HCH', '382489000000': 'Kısa zincirli klorlu parafinler' },
  6: { '290435000000': 'PFOS tuzları', '382489000000': 'Kısa zincirli klorlu parafinler' },
};
const ZARARLI_KARISIM = 'Ek-1 bu kodu yazmıyor. Ek-1 veya Ek-2’deki bir kimyasalı içeren ve etiketleme kurallarına tabi karışım da bildirime tabidir (m.8/1); ürünün etken maddesini listeyle karşılaştır.';
const z = (no, tur, ek, yer, ad, not) => { const a = ZARARLI_ADAY[ek];
  return { tur, teblig: '32087', yer, no, ad, sartli: true, bas: '2023-07-28', not, ...zararliKod(String(ek)), eskiNot: 'Bugünkü kod cetveldeki eşya adından bulundu, resmî eşleştirme yoktur; beyandan önce teyit et.',
    aday: [...Object.keys(a), ...(ek === 1 ? ['3808'] : [])], adayNot: { ...Object.fromEntries(Object.entries(a).map(([k, m]) => [k, m + ' Ek-' + ek + '’de sayılıyor, ama bu kodla değil; kod cetveldeki eşya adından bulundu, resmî eşleştirme yoktur.'])), '3808': ZARARLI_KARISIM },
    gerekce: 'Yönetmeliğin Ek-' + ek + ' listesi bu kodu ya da önekini (CN, HS veya GTİP) yazıyor; 12 haneli resmî eşleştirme yoktur. Yalnız adı geçen kimyasallar kapsamdadır, eşyanın kapsamı teyit edilmeli.',
    etiket: 'Ek’teki kod, eşya kapsamı teyit edilmeli', belirsizGoster: true }; };
const ZARARLI_KURUM = { kurum: 'Çevre, Şehircilik ve İklim Değişikliği Bakanlığı' };

// 2011/2033: kısıt eşyaya değil, taşıma biçimine bağlıdır. Kaynak: kaynak/ihracat-2011-2033.md.
const PETROL_IZIN = 'Ticaret Bakanlığı, gerekli gördüğü hâllerde karayolu veya demiryoluyla ihracata izin vermeye yetkilidir (m.6/2 ve 6/3); bu yetki kendiliğinden izin sayılmaz. İzin sahibi ve/veya taşıyıcı, eşyanın türüne uygun, ilgili kurumlardan alınmış izin, ruhsat, lisans ve/veya yetki belgesine sahip olmalıdır (m.5/1).';
const AKARYAKIT_NOT = 'EPDK’nin 13070 sayılı kararı bu kodu akaryakıt kodları arasında yazmıyor. 5015 sayılı Kanun m.2 akaryakıtı adıyla sayar: benzin türleri, nafta (hammadde ve solvent nafta hariç), gazyağı, jet yakıtı, motorin ve fuel oil türleri, EPDK’nin belirledikleri (biodizel gibi). Eşya bunlardan biriyse kısıt uygulanır.';
const LPG_NOT = 'Karar LPG için kod yazmıyor. 5307 sayılı Kanun m.2, petrol ve doğal gazdan elde edilip basınç altında sıvılaştırılan “propan, bütan ve izomerleri gibi” hidrokarbonları sayar; bu eşyanın LPG sayılıp sayılmadığını beyandan önce teyit et.';
const p = (no, yer, ad, ek) => ({ tur: 'tasima', teblig: '2011/2033', yer, no, ad, kurum: 'Ticaret Bakanlığı', bas: '2011-11-11', not: PETROL_IZIN, ...ek });

const OZON_YASAK = {
  kod: [
    ['290314000000', 'Karbon tetraklorür'],
    ['290373000000', 'Diklorofloroetanlar'],
    ['290374000000', 'Klorodifloroetanlar'],
    ['290376100000', 'Bromoklorodiflorometan'],
    ['290376200000', 'Bromotriflorometan'],
    ['290376900000', 'Dibromotetrafloroetanlar'],
    ['290377900000', 'Diğerleri'],
    ['380891900011', 'Bromoklormetan ya da bromometan (Metil bromür) içerenler'],
  ],
  eski: [
    ['290319000019', '1,1,1-Trikloroetan (metilkloroform)', '290319100000'],
    ['290377600000', 'Trikloroflorometan', '290377100000'],
    ['290377600000', 'Diklorodiflorometan', '290377200000'],
    ['290377600000', 'Triklorotrifloroetanlar', '290377300000'],
    ['290377600000', 'Diklorotetrafloroetanlar', '290377400000'],
    ['290377600000', 'Kloropentafloroetan', '290377500000'],
    ['382711000011', 'R-502 [R-115 (Kloropentafloroetan), R-22 (Klorodiflorometan)] karışımı', '382471000011'],
    ['382732000011', '142B [(Klorodifloroetan), R-22 (klorodiflorometan)] karışımı', '382474000012'],
  ],
};
const OZON_TARAF = {
  kod: [
    ['380892200011', 'Bromoklormetan ya da bromometan (Metil bromür) içerenler'],
    ['380892900011', 'Bromoklormetan ya da bromometan (Metil bromür) içerenler'],
    ['380893270011', 'Bromoklormetan ya da bromometan (Metil bromür) içerenler'],
    ['380893300011', 'Bromoklormetan ya da bromometan (Metil bromür) içerenler'],
    ['380893900011', 'Bromoklormetan ya da bromometan (Metil bromür) içerenler'],
    ['380894900011', 'Bromoklormetan ya da bromometan (Metil bromür) içerenler'],
    ['380899100011', 'Bromoklormetan ya da bromometan (Metil bromür) içerenler'],
    ['380899900011', 'Bromoklormetan ya da bromometan (Metil bromür) içerenler'],
    ['290371000000', 'Klorodiflorometan'],
    ['290372000000', 'Diklorotrifloroetanlar'],
    ['290375000000', 'Dikloropentafloropropanlar'],
    ['290378000000', 'Diğer perhalojenlenmiş türevler'],
  ],
  eski: [
    ['290361000000', 'Bromometan (metil bromür)', '290339110000'],
    ['290379800000', 'Flordibrom metan, bromdiflor metan ve listedeki diğer bromlu türevler', '290379210000'],
    ['290379300011', 'Flordiklormetan', '290379110011'],
    ['290379300013', 'Klorflormetan', '290379110013'],
    ['290379300014', 'Flortetrakloretan (tüm izomerleri)', '290379110014'],
    ['290379300015', 'Diflortrikloretan (tüm izomerleri)', '290379110015'],
    ['290379300017', 'Klortetrafloretan (tüm izomerleri)', '290379110017'],
    ['290379300018', 'Flortrikloretan (tüm izomerleri)', '290379110018'],
    ['290379300021', 'Diklordifloretan (tüm izomerleri)', '290379110021'],
    ['290379300022', 'Klortrifloretan (tüm izomerleri)', '290379110022'],
    ['290379300025', 'Klorfloretan (tüm izomerleri)', '290379110025'],
    ['290379300026', 'Florhekzaklorpropan (tüm izomerleri)', '290379110026'],
    ['290379300027', 'Diflorpentaklorpropan (tüm izomerleri)', '290379110027'],
    ['290379300028', 'Triflortetraklorpropan (tüm izomerleri)', '290379110028'],
    ['290379300031', 'Triklortetraflorpropan (tüm izomerleri)', '290379110031'],
    ['290379300033', 'Klorhekzaflorpropan (tüm izomerleri)', '290379110033'],
    ['290379300034', 'Florpentaklorpropan (tüm izomerleri)', '290379110034'],
    ['290379300035', 'Diflortetraklorpropan (tüm izomerleri)', '290379110035'],
    ['290379300036', 'Triklortriflorpropan (tüm izomerleri)', '290379110036'],
    ['290379300037', 'Diklortetraflorpropan (tüm izomerleri)', '290379110037'],
    ['290379300038', 'Klorpentaflorpropan (tüm izomerleri)', '290379110038'],
    ['290379300041', 'Flortetraklorpropan (tüm izomerleri)', '290379110041'],
    ['290379300042', 'Diflortriklorpropan (tüm izomerleri)', '290379110042'],
    ['290379300043', 'Diklortriflorpropan (tüm izomerleri)', '290379110043'],
    ['290379300044', 'Klortetraflorpropan (tüm izomerleri)', '290379110044'],
    ['290379300045', 'Flortriklorpropan (tüm izomerleri)', '290379110045'],
    ['290379300046', 'Diflordiklorpropan (tüm izomerleri)', '290379110046'],
    ['290379300047', 'Klortriflorpropan (tüm izomerleri)', '290379110047'],
    ['290379300048', 'Flordiklorpropan (tüm izomerleri)', '290379110048'],
    ['290379300051', 'Klordiflorpropan (tüm izomerleri)', '290379110051'],
    ['290379300052', 'Klorflorpropan (tüm izomerleri)', '290379110052'],
    ['290379300059', 'Diğerleri', '290379110059'],
    ['290379800000', 'Diğerleri', '290379190019'],
    ['290379800000', 'Diğerleri', '290379290000'],
    ['290379800000', 'Diğerleri', '290379900000'],
  ],
};
const HFC = {
  kod: [
    ['290341000000', 'Triflormetan (HFC-23)'],
    ['290342000000', 'Diflormetan (HFC-32)'],
    ['290343000011', 'Flormetan (HFC-41)'],
    ['290343000012', '1,2-difloroetan (HFC-152)'],
    ['290343000013', '1,1 - Difloretan (HFC-152a)'],
    ['290344000011', 'Pentafloretan (HFC-125)'],
    ['290344000012', '1,1,1 - trifloretan (HFC-143a)'],
    ['290344000013', '1,1,2 - trifloretan (HFC-143)'],
    ['290345000011', '1,1,1,2 - tetrafloretan (HFC-134-a)'],
    ['290345000012', '1,1,2,2 -tetrafloretan (HFC-134)'],
    ['290346000011', '1,1,1,2,3,3,3 - heptaflorpropan (HFC-227ea)'],
    ['290346000012', '1,1,1,2,2,3 - hekzaflorpropan (HFC-236cb)'],
    ['290346000013', '1,1,1,2,3,3 - hekzaflorpropan (HFC-236ea)'],
    ['290346000014', '1,1,1,3,3,3 - hekzaflorpropan (HFC-236fa)'],
    ['290347000011', '1,1,1,3,3 - pentafloropropan (HFC-245fa)'],
    ['290347000012', '1,1,2,2,3 - pentaflorpropan (HFC-245ca)'],
    ['290348000011', '1,1,1,3,3 - pentaflorbütan (HFC-365mfc)'],
    ['290348000012', '1,1,1,2,2,3,4,5,5,5 - dekaflorpentan (HFC-43-10mee)'],
    ['290349900000', 'Diğerleri (Yalnızca Floroetan (HFC-161))'],
    ['382751000010', 'R508A (%61 heksafloroetan (perfloroetan) (PFC-116) ve %39 triflorometan (floroform) (HFC-23) içerenler)'],
    ['382751000020', 'R508B (%54 heksafloroetan (perfloroetan) (PFC-116) ve %46 triflorometan (floroform) (HFC-23) içerenler)'],
    ['382751000090', 'Diğerleri'],
    ['382759000000', 'Diğerleri'],
    ['382761000010', 'R507A (%50 pentafloroetan (HFC-125) ve %50 1,1,1-trifloroetan (HFC-143a) içerenler)'],
    ['382761000020', 'R404A (%52 1,1,1-trifloroetan (HFC-143a), %44 pentafloroetan (HFC-125) ve %4 1,1,1,2-tetrafloroetan (HFC-134a) içerenler'],
    ['382761000090', 'Diğerleri'],
    ['382762000010', 'Yalnızca 1,1,1-trifloroetan ve pentafloroetan içerenler'],
    ['382762000020', 'Yalnızca 1,1,1-trifloroetan, pentafloroetan ve 1,1,1,2-tetrafloroetan içerenler'],
    ['382762000030', 'Yalnızca diflorometan ve pentafloroetan içerenler'],
    ['382762000040', 'Yalnızca diflorometan, pentafloroetan ve 1,1,1,2-tetrafloroetan içerenler'],
    ['382762000050', 'R422D (%65,1 pentafloroetan (HFC-125), %31,5 1,1,1,2-tetrafloroetan (HFC-134a) ve %3,4 izobütan içerenler)'],
    ['382762000060', 'R419A (%77 pentafloroetan (HFC-125), %19 1,1,1,2-tetrafloroetan (HFC-134a) ve %4 dimetil eter (R-E170) içerenler)'],
    ['382762000090', 'Diğerleri'],
    ['382763000010', 'Yalnızca 1,1,1-trifloroetan ve pentafloroetan içerenler'],
    ['382763000015', 'Yalnızca 1,1,1-trifloroetan, pentafloroetan ve 1,1,1,2-tetrafloroetan içerenler'],
    ['382763000020', 'R410A (%50 pentafloroetan (HFC-125) ve %50 diflorometan (HFC-32) içerenler'],
    ['382763000029', 'Diğerleri'],
    ['382763000030', 'R407A (%40 pentafloroetan (HFC-125), %40 1,1,1,2-tetrafloroetan (HFC-134a) ve %20 diflorometan (HFC-32) içerenler)'],
    ['382763000039', 'Diğerleri'],
    ['382763000040', 'R452A (%59 pentafloroetan (HFC-125), %30 2,3,3,3-tetrafloropropen (HFC-1234yf) ve %11 diflorometan (HFC-32) içerenler)'],
    ['382763000049', 'Diğerleri'],
    ['382763000090', 'R417A (%50 1,1,1,2-tetrafloroetan (HFC-134a), %46,6 pentafloroetan (HFC-125) ve %3,4 bütan içerenler)'],
    ['382763000099', 'Diğerleri'],
    ['382764000010', 'Yalnızca 1,1,1-trifloroetan, pentafloroetan ve 1,1,1,2-tetrafloroetan içerenler'],
    ['382764000020', 'R407C (%52 1,1,1,2-tetrafloroetan (HFC-134a), %25 pentafloroetan (HFC-125) ve %23 diflorometan (HFC-32) içerenler)'],
    ['382764000021', 'R407F (%40 1,1,1,2-tetrafloroetan (HFC-134a), %30 diflorometan (HFC-32) ve %30 pentafloroetan (HFC-125) içerenler)'],
    ['382764000022', 'R407H (%52,5 1,1,1,2-tetrafloroetan (HFC-134a), %32,5 diflorometan (HFC-32) ve %15 pentafloroetan (HFC-125) içerenler)'],
    ['382764000029', 'Diğerleri'],
    ['382764000090', 'Diğerleri'],
    ['382765000010', 'Yalnızca diflorometan, pentafloroetan ve 1,1,1,2-tetrafloroetan içerenler'],
    ['382765000020', 'R448A (%26 diflorometan (HFC-32), %26 pentafloroetan (HFC-125), %21 1,1,1,2-tetrafloroetan (HFC-134a), %20 2,3,3,3-tetrafloropropen (HFC-1234yf) ve %7 1,3,3,3-tetrafloropropen (HFC-1234ze) içerenler)'],
    ['382765000021', 'R449A (%25,7 1,1,1,2-tetrafloroetan (HFC-134a), %25,3 2,3,3,3-tetrafloropropen (HFC-1234yf), %24,7 pentafloroetan (HFC-125) ve %24,3 diflorometan (HFC-32) içerenler)'],
    ['382765000029', 'Diğerleri'],
    ['382765000090', 'Diğerleri'],
    ['382768000010', 'R452B (%67 diflorometan (HFC-32), %26 2,3,3,3-tetrafloropropen (HFC-1234yf) ve %7 pentafloroetan (HFC-125) içerenler)'],
    ['382768000020', 'R455A (%75,5 2,3,3,3-tetrafloropropen (HFC-1234yf), %21,5 diflorometan ( HFC-32) ve %3 karbondioksit içerenler)'],
    ['382768000030', 'Yalnızca 1,1,1,3,3-pentaflorobütan (HFC-365mfc) ve 1,1,1,2,3,3,3-heptafloropropan (HFC-227ea) içerenler'],
    ['382768000040', 'Yalnızca 1,1,1,3,3-pentaflorobütan (HFC-365mfc) ve 1,1,1,3,3-pentafloropropan (HFC-245fa) içerenler'],
    ['382768000050', 'R450A (%58 1,3,3,3-tetrafloropropen (HFC-1234ze) ve % 42 1,1,1,2-tetrafloroetan (HFC-134a) içerenler)'],
    ['382768000060', 'R513A (%56 2,3,3,3-tetrafloropropen (HFC-1234yf) ve %44 1,1,1,2-tetrafloroetan (HFC-134a) içerenler)'],
    ['382768000090', 'Diğerleri'],
    ['382769000012', 'R514A (%74,7 1,1,1,4,4,4-heksafloro-2-büten (HFC-1336mzz) ve %25, 3 trans-1,2-dikloroetilen içerenler)'],
    ['382769000019', 'Diğerleri'],
    ['382769000090', 'Diğerleri'],
    ['382790000000', 'Diğerleri'],
  ],
};
// 5201 sayılı Kanun listesi: kodlar data/harp-malzemesi.js’ten gelir. Liste kod yazmadığı için hepsi adaydır.
const HARP_ADAY = harp.flatMap(x => x[0]);
const HARP_NOT = Object.fromEntries(harp.flatMap(([kodlar, bent, esya]) => kodlar.map(k => [k, 'MSB listesi kod yazmıyor; bu GTİP eşya adından bulundu. Listedeki eşya (m.1/1-' + bent + '): ' + esya + '.'])));
const HARP_KAPSAM = ' Bu GTİP’teki eşya sivil de olabilir; kapsamı kod değil, listedeki tanım belirler. Civata, conta, boya gibi genel imalat malzemesi ile sivil kullanıma uygun yazılım ve ticari bilgisayar donanımı liste dışıdır (Liste m.1/1-i-1). Tereddütte MSB’nin kararı esastır (Liste m.1/1-i-5). Kodun burada görünmesi eşyanın kapsamda, görünmemesi kapsam dışında olduğunu göstermez.';
const HARP_IZIN = 'İhracata ve yurt dışına çıkarmaya, Genelkurmay Başkanlığı ve Dışişleri Bakanlığının görüşü alındıktan sonra MSB izin verebilir (5201 sayılı Kanun m.7).', HARP_SUPHE = ' Kitle imha silahlarında kullanılabileceğinden şüphe duyulan malzeme listede olmasa da izne tabi tutulabilir (Kanun m.7).';
const HARP_SON = '2026-06-29', TEBLIG_ADAY = 'Tebliğ kod yazmıyor; bu GTİP eşya adından bulundu.'; // 2026 listesinden önceki son gün
const HARP_ESKI = 'Bugünkü MSB listesi 30.06.2026’da yürürlüğe girdi; seçilen tarihteki liste işlenmedi.';

const TOHUM = ['070110', '071290110000', '07131010', '071320000011', '071331000011', '071332000011', '07133310', '071334000011', '071335000011', '071339000011', '071340000011', '071350000011', '071360000011', '071390000013',
  '100111', '100191', '100210', '100310', '100410', '100510', '100610100000', '100710', '100821', '100860000011', '120110', '120230', '120400100000', '120510100000', '120600100000', '120721', '120740100000', '120750100000', '120791100000', '1207992', '1209'];

export const KAYITLAR = Object.freeze([
  // ---------- 96/31, Ek 1: ihracı yasak mallar ----------
  y(1, 'Kültür ve tabiat varlıkları (eski eserler)', '2863 sayılı Kültür ve Tabiat Varlıklarını Koruma Kanunu', { aday: ['9705', '9706'] }),
  y(2, 'Hint keneviri', K2313, { aday: ['5302', '120799910000'] }),
  y(3, 'Tütün tohumu ve fidesi', 'Tütün üretimi ve ticaretine ilişkin Yönetmelik (RG 4.12.2002/24956)', { aday: ['120999999011'] }),
  y(4, 'İhracı ön izne bağlı mallar listesindeki türler hariç bütün av ve yaban hayvanları (canlı ve cansız olarak ve tanınabilir en küçük parçaları ile bunlardan mamul konfeksiyon)', '90/234 sayılı Bakanlar Kurulu Kararı',
    { aday: ['010619009000', '010631', '010639109000', '010639809000', '010649000019', '010690009019', '020810900000', '020890300000', '430180', '430190'] }),
  y(5, 'Ceviz, dut, kiraz, armut, erik, porsuk, dışbudak, karaağaç ve ıhlamur adlı ağaç türlerinin kütük, tomruk, kereste, kalas ve taslak olarak ihracı', '7/8186 sayılı Bakanlar Kurulu Kararı',
    { aday: ['440312001000', '440312009019', '440399003019', '440399005000', '440399009000', '440794', '440795', '440799'] , haric: ['440799909021', '440799909024', '440799909026'] }),
  y(6, 'Doğadan toplanan doğal çiçek soğanları', REJIM, { sartli: true, kod: [['060110901000']], kodNotu: SOGAN, not: SOGAN_SART }),
  y(7, 'Odun', REJIM, { aday: ['440111', '440112'] }),
  y(8, 'Sığla (liquidambar orientalis)', REJIM, { aday: ['440399003019', '440399009000', '440799909029'] }),
  y(9, 'Yalankoz (pterocarya carpinifolia)', REJIM, { aday: ['440399003019', '440399009000', '440799909029'] }),
  y(11, 'Zeytin ve incir (tescilli ve Milli Çeşit Listesi’nde yayımlanmış çeşitlerin yurt içinde sertifikalandırılmış olanları hariç), fındık, antep fıstığı, asma (sultani çekirdeksiz) fidanları', REJIM, { aday: ['0602201', '0602202', '060220800019'] }),
  y(12, 'Salep (toz, tablet ve her türlü formda)', REJIM, { kod: [['071490200012'], ['110620900011']], kodNotu: SALEP }),
  // ---------- 96/31, Ek 2: ihracı ön izne bağlı mallar ----------
  i(1, 'Kontrole tabi tutulacak harp araç ve gereçleri ile silah, mühimmat ve bunlara ait yedek parçalar, askerî patlayıcı maddeler, bunlara ait teknolojiler', MSB, K5201, { aday: HARP_ADAY, adayNot: HARP_NOT, kaynak: MSB_KAYNAK, donem: [['0000-01-01', HARP_SON, HARP_ESKI, { kaynak: [], not: HARP_IZIN + ' Kapsamı o gün geçerli olan MSB listesi belirler; eşyanın listede olup olmadığını MSB’den teyit et.' + HARP_SUPHE }]],
    not: HARP_IZIN + ' Kapsamı 30.06.2026’dan beri 2026 Yılı Kontrole Tâbi Malzeme Listesi belirler. Malzemenin askerî mi sivil mi olduğu gümrük beyannamesine yazılır (Liste m.1/1-i-4).' + HARP_SUPHE + HARP_KAPSAM }),
  i(2, 'Afyon ve haşhaş kellesi', SAGLIK, K2313, { aday: ['130211', '121140'] }),
  i(3, 'Uyuşturucu maddeler ile 1961, 1971 ve 1988 tarihli Birleşmiş Milletler sözleşmeleri kapsamındaki mallar (psikotrop maddeler dahil)', SAGLIK, K2313 + ' ve anılan sözleşmeler',
    { aday: ['121130', '130211', '291431', '291524', '291634', '292146', '292214', '292231', '292244', '292423', '292424', '292512', '292630', '293291', '293292', '293293', '293294', '293295', '293333', '293334', '293336', '293337', '293341', '293353', '293355', '293372', '293391', '293491', '293492', '293911', '29394', '29396', '293972'] }),
  i(4, 'Tehlikeli Atıkların Sınırlarötesi Taşınımının ve Bertarafının Kontrolüne İlişkin Basel Sözleşmesi kapsamındaki mallar', CEVRE, '94/5419 sayılı Bakanlar Kurulu Kararı ile onaylanan Basel Sözleşmesi', { aday: ['3825', '3915', '8549'] }),
  i(5, 'Yaban domuzu, kurt, çakal, tilki, sansar, porsuk ile yılanlar, kaplumbağa ve kertenkelelerin canlı ve cansız hâlde ve bunların tanınabilir parçaları ile bunlardan mamul konfeksiyon', CEVRE, '90/234 sayılı Bakanlar Kurulu Kararı',
    { aday: ['010619009000', '010620', '020850', '0502', '410320', '410640', '430160', '430180', '430190', '430219150000'] }),
  i(6, 'Gübreler (kimyevi gübreler hariç)', TARIM, '6/4090 ve 2/1771 sayılı Bakanlar Kurulu Kararları', { aday: ['3101'] }),
  i(7, 'Tohumluklar (orman ağacı tohumları ve diğer yetiştirme materyalleri hariç)', TARIM, '5553 sayılı Tohumculuk Kanunu', { aday: TOHUM, haric: ['120999100000'] }),
  i(8, 'Ankara (tiftik) keçisi', TARIM, '4631 sayılı Hayvan Islahı Kanunu', { aday: ['010420'] }),
  i(10, 'Yarış atları', TARIM, 'Hayvan Islahı Kanunu', { aday: ['010121', '010129900000'] }),
  i(11, 'Yem Kanunu kapsamına giren yemler', TARIM, '1734 sayılı Yem Kanunu', { aday: ['2309'] }),
  i(12, 'Veteriner ilaçları', TARIM, '1262 sayılı Kanuna hüküm ekleyen 3490 sayılı Kanun', { aday: ['300242', '3003', '3004'] }),
  i(13, 'İhracatı kotayla veya başka herhangi bir kayıtla sınırlandırılan doğal çiçek soğanları', TARIM, REJIM, { sartli: true, kod: [['060110901000']], kodNotu: SOGAN, not: SOGAN_SART }),
  i(14, 'Damızlık büyük ve küçük baş hayvan', TARIM, '4631 sayılı Hayvan Islahı Kanunu', { aday: ['010221', '010231', '010290200000', '010410100000', '010420100000'] }),
  i(15, 'Doğa mantarı (sadece AB üyesi ülkelere yönelik ihracat için)', TARIM, REJIM, { aday: ['070952', '070953', '070954', '070955', '070956', '070959', '071232', '071233', '071234', '071239', '200390'] }),
  i(16, 'Mavi yüzgeçli orkinos (thynus thunnus) (canlı, taze soğutulmuş, dondurulmuş veya işlenmiş)', TARIM, REJIM, { aday: ['030194100000', '030235', '030345', '030487', '1604144'] }),
  i(17, 'Nükleer ve nükleer çift kullanımlı eşya', 'Türkiye Atom Enerjisi Kurumu', 'Tebliğ 2007 tarihli Yönetmeliği anıyor. Bugün Nükleer İhracat ve Nükleer İthalat Kontrolü Yönetmeliği (RG 9.10.2025/33042) m.10 geçerli: izin Nükleer Düzenleme Kurumundan alınır', { aday: ['2844', '8401'] }),
  i(18, 'Füze Teknolojisi Kontrol Rejimi Ekipman, Yazılım ve Teknoloji Ek’i dahilindeki malzemeler', MSB, K5201, { aday: ['930120', '930690100000'], kaynak: MSB_KAYNAK, donem: [['0000-01-01', HARP_SON, TEBLIG_ADAY, { kaynak: [], not: '' }]], not: 'MSB listesi de bu listedeki kalemlerin ihracat iznini MSB’ye bırakır (30.06.2026’dan beri 2026 listesi, m.1/1).' }),
  i(19, 'Şeker', 'T.C. Şeker Kurumu', '4634 sayılı Şeker Kanunu', { aday: ['1701'] }),
  i(20, 'Orman ağacı tohumları ve diğer yetiştirme materyalleri', CEVRE, '4856 sayılı Kanun ve 5553 sayılı Tohumculuk Kanunu', { aday: ['120999100000', '06029041'] }),
  i(21, '87/12028 karar sayılı Tüzük kapsamına giren patlayıcı maddeler, av malzemesi ve benzerleri (harp silah ve mühimmatı hariç)', 'İçişleri Bakanlığı (Emniyet Genel Müdürlüğü)', '6551 sayılı Kanun, 87/12028 ve 2001/2443 karar sayılı Tüzükler', { aday: ['3601', '3602', '3603', '3604', '930621', '930630900090'] }),
  i(22, 'Zeytin fidanı (tescilli ve Milli Çeşit Listesi’nde yayımlanmış çeşitlerin yurt içinde sertifikalandırılmış olanları)', TARIM, REJIM, { aday: ['0602202', '060220800019'] }),
  i(23, 'Wassenaar Düzenlemesi Mühimmat Listesi kapsamındaki malzemeler', MSB, K5201, { aday: ['8710', '890610', '9301', '930591', '930630101000', '930630300000', '930690100000'], kaynak: MSB_KAYNAK, donem: [['0000-01-01', HARP_SON, TEBLIG_ADAY, { kaynak: [], not: '' }]], not: 'MSB listesi de bu listedeki kalemlerin ihracat iznini MSB’ye bırakır (30.06.2026’dan beri 2026 listesi, m.1/1).' }),
  i(24, 'Yaprak tütün, tütün döküntüleri', 'Tütün ve Alkol Piyasası Düzenleme Kurumu', '4733 sayılı Kanun', { aday: ['2401'] }),
  // ---------- 2006/7: ihracı kayda bağlı mallar ----------
  k(8, 'İşlem görmemiş zeytinyağı ve işlem görmüş dökme veya varilli zeytinyağı', { aday: ['1509'] }),
  k(9, 'Meyan kökü', { aday: ['121190860018'] }),
  k(10, 'Ham lületaşı ve taslak pipo', { aday: ['253090700000', '9614'] }),
  k(11, 'Ozon tabakasının korunmasına dair Viyana Sözleşmesi, Protokolleri ve değişiklikleri kapsamındaki malların sadece bu düzenlemelere taraf ülkelere yönelik ihracatı', { aday: ['290361', '29037', '38271', '38272', '38273', '38274', '29034', '38275', '38276'] }),
  k(12, 'Torba, çuval ve kutulu hâlde işlem görmemiş zeytin', { aday: ['070992'] }),
  k(13, 'Orijinal bağırsak', { aday: ['050400009010'] }),
  k(14, 'Canlı koyun, kıl keçisi, büyükbaş hayvan', { aday: ['0102', '0104'] }),
  k(15, 'Dökme hâlde kapya cinsi kırmızı biber (konik biber)', { aday: ['070960100014', '070960100019'] }),
  k(16, 'Ham zeytin (fermantasyonu tamamlanmamış)', { aday: ['070992', '071120'] }),
  k(17, 'Bakır ve çinko hurda ve döküntüleri', { metin: '2019-04-18', aday: ['7404', '7902'] }),
  k(18, 'Ham ve kabaca yontulmuş beyaz, renkli ve damarlı mermer, oniks, traverten ve diğerleri', { eski: ['11', '12', '13', '14', '19'].map(s => ['251511000000', '', '2515110000' + s]), not: 'Bakanlık metni bu beş eşyayı kodlarıyla sayıyor; Mevzuat Bilgi Sistemi metninde yalnız “blok mermer” yazıyor.' }),
  k(19, 'Çimento ve klinker', { bas: '2006-07-13', metin: '2021-09-04', kod: [['252321'], ['252329'], ['252330'], ['252390'], ['252310000000']] }),
  k(20, 'Kornişonlar', { bas: '2006-07-13', kod: [['070700900000']] }),
  k(21, 'Çam fıstığı (iç çam fıstığı hariç)', { bas: '2007-11-28', aday: ['080291'] }),
  k(22, 'Buğday ve mahlut (10.01), kara buğday (1008.10), buğday ve çavdar melezi (1008.90.10)', { bas: '2007-12-26', kod: [['1001'], ['100810']], eski: [['100860', 'Buğday ve çavdar melezi', '10089010']] }),
  k(23, 'Mercimekler', { bas: '2008-06-27', kod: [['071340']] }),
  k(24, 'Arpa, mısır', { metin: '2010-09-30', kod: [['1003', 'Arpa'], ['1005', 'Mısır']] }),
  k(26, 'Kromlu deriler', { sartli: true, kod: [['410411'], ['410419'], ['410510'], ['410621']], bas: '2013-08-01' }),
  k(27, 'Haşhaş tohumu (tohumluk olmayanlar)', { kod: [['120791900000']], bas: '2016-03-11' }),
  k(28, 'Orman ağacı tomrukları (İhracat 96/31 ile ihracı yasaklanan ağaçların tomrukları hariç)', { sartli: true, kod: [['4403']], bas: '2018-03-22' }),
  k(29, 'Atık, döküntü ve hurda şeklinde basılı elektronik devre kartları ve levhaları', { sartli: true, kod: [['711291000000'], ['711292000000'], ['711299009000'], ['847180000000'], ['854239900000']], bas: '2018-03-22' }),
  k(30, 'Mısır kırıkları', { kod: [['110423400000', 'Yuvarlatılmış'], ['110423980000', 'Diğerleri']], bas: '2018-09-01' }),
  k(31, 'Arpa kırıkları', { kod: [['110429040000', 'Kabuğu veya kavuzu çıkarılmış, dilimlenmiş veya iri parçalar hâlinde'], ['110429050000', 'Yuvarlatılmış'], ['110429080000', 'Diğerleri']], bas: '2018-09-01' }),
  k(32, 'Buğday kırıkları', { kod: [['110320600000', 'Buğdaydan peletler'], ['110419100011', 'Buğday yassılaştırılmış taneler'], ['110419100012', 'Flokon hâlindeki taneler'], ['110429170000', 'Kabuğu veya kavuzu çıkarılmış, dilimlenmiş, iri parçalar hâlinde'], ['110429300000', 'Yuvarlatılmış'], ['110429510000', 'Sadece iri parçalar hâlinde ufalanmış'], ['110429810000', 'Diğerleri']], bas: '2018-09-01' }),
  k(33, 'Pirinç', { kod: [['1006']], bas: '2018-09-28' }),
  k(34, 'Çavdar, diğerleri', { kod: [['100290000000']], bas: '2018-09-28' }),
  k(39, 'Yalnız meltblown kumaş', { sartli: true, kod: [['5603']], bas: '2020-03-18', not: 'Bu eşyada kayıttan önce Ticaret Bakanlığının (İhracat Genel Müdürlüğü) ön onayı alınır (2006/7 geçici m.1).' }),
  k(40, 'Pamuk (karde edilmemiş veya penyelenmemiş) (hidrofil veya ağartılmış pamuklar hariç)', { sartli: true, kod: [['5201']], bas: '2021-05-25' }),
  k(41, 'Pamuk döküntüleri (iplik döküntüleri ve ditme suretiyle elde edilen döküntüler dahil)', { kod: [['5202']], bas: '2021-05-25' }),
  k(42, 'Pamuk (karde edilmiş veya penyelenmiş)', { kod: [['5203']], bas: '2021-05-25' }),
  k(43, 'Makarna (şehriye, kuskus, mantı, erişte ve hazır/anında noodle gibi alt açılımlardaki tüm ürünler dahil)', { kod: [['1902']], bas: '2021-06-01' }),
  k(44, 'Bulgur', { kod: [['190430']], bas: '2021-06-01' }),
  k(45, 'Buğday irmiği (küçük parçalar ve buğday kaba unları)', { kod: [['110311']], bas: '2021-06-01' }),
  k(46, 'Ağaçtan veya diğer odunsu maddelerden yonga levha, OSB ve benzeri levhalar', { kod: [['4410']], bas: '2021-06-04' }),
  k(47, 'Ağaçtan veya diğer odunsu maddelerden lif levhalar', { kod: [['4411']], bas: '2021-06-04' }),
  k(48, 'Uzunlamasına biçilmiş, yontulmuş, dilimlenmiş veya yaprak hâlinde açılmış, kalınlığı 6 mm’yi geçen ağaçlar (İhracat 96/31 ile ihracı tamamen yasaklanan keresteler hariç)', { sartli: true, kod: [['4407']], bas: '2021-06-04' }),
  k(52, 'Gübreler', { kod: [['3101'], ['3102'], ['3103'], ['3104'], ['3105']], bas: '2021-10-12' }),
  k(53, 'Nohut (garbanzos)', { kod: [['071320']], bas: '2021-10-16' }),
  k(54, 'Sülfürik asit; oleum', { kod: [['280700']], bas: '2021-10-16' }),
  k(55, 'Saf amonyak', { kod: [['281410']], bas: '2021-10-16' }),
  k(56, 'Şeker', { kod: [['1701']], bas: '2021-12-30' }),
  k(57, 'Kaplama, kontrplak ve benzeri için, kalınlığı 6 mm’yi geçmeyen ağaç yapraklar', { kod: [['4408']], bas: '2022-03-11' }),
  k(58, 'Kaolin ve diğer kaolinli killer', { kod: [['250700']], bas: '2022-04-19' }),
  k(59, 'Diğer killer', { kod: [['250840']], bas: '2022-04-19' }),
  k(60, 'Domatesler (sirke veya asetik asitten başka usullerle hazırlanmış veya konserve edilmiş), diğerleri (salça)', { sartli: true, kod: [['200290']], bas: '2022-09-07' }),
  k(61, 'Feldispat', { kod: [['252910']], bas: '2022-11-13' }),
  k(62, 'Dondurulmuş soğan', { kod: [['071080950011']], bas: '2022-12-28' }),
  k(63, 'Dondurulmuş patatesler (sirke veya asetik asitten başka usullerle hazırlanmış veya konserve edilmiş) (20.06 pozisyonundaki ürünler hariç)', { kod: [['200410']], bas: '2022-12-28' }),
  k(64, 'Süt ve krema (konsantre edilmiş veya ilave şeker ya da diğer tatlandırıcı maddeleri içerenler)', { kod: [['0402']], bas: '2023-03-25' }),
  k(65, 'Tereyağı', { kod: [['040510']], bas: '2023-03-25' }),
  k(66, 'Patates (taze veya soğutulmuş), diğerleri', { kod: [['070190']], bas: '2023-03-25' }),
  k(67, 'Kuru soğan', { kod: [['070310190011']], bas: '2023-03-25' }),
  k(68, 'Adi fasulye (beyaz fasulye dahil) (Phaseolus vulgaris)', { kod: [['071333900019']], bas: '2023-03-25' }),
  k(69, 'Kırmızı mercimek', { kod: [['071340000013']], bas: '2023-03-25' }),
  k(70, 'Kümes hayvanlarının etleri ve yenilen sakatatı (taze, soğutulmuş veya dondurulmuş)', { kod: [['0207']], bas: '2023-05-03' }),
  k(71, 'Tavuk yumurtaları (Gallus domesticus türü)', { kod: [['040721000000']], bas: '2025-07-10' }),
  k(72, 'Limon (Citrus limon, Citrus limonum) ve tatlı limonlar', { kod: [['080550']], bas: '2025-09-11' }),
  k(73, 'Elma', { kod: [['080810']], bas: '2025-09-11' }),
  // ---------- 2023/4: ozon tabakasını incelten maddeler ve florlu sera gazları ----------
  { tur: 'yasak', teblig: '2023/4', yer: 'm.5/1', no: 'O5', ad: 'Ozon tabakasını incelten maddeler', bas: '2023-04-28', ...OZON_YASAK },
  { tur: 'yasak', teblig: '2023/4', yer: 'm.5/1, Ek-3', no: 'O5c', sartli: true, ad: 'Ozon tabakasını incelten maddeleri içeren ya da onlarla çalışan mallar', bas: '2023-04-28',
    not: 'Yasak eşyanın tamamına değil, yalnız m.5/1 tablosundaki maddeleri (karbon tetraklorür, CFC, halon gibi) içeren ya da onlarla çalışan mala uygulanır.',
    kod: [['330530000000', 'Saç spreyleri'], ['330710009011', 'Yalnız tıraş jelleri'], ['330710009019', 'Yalnız tıraş köpükleri'], ['330720000000', 'Vücut deodorantları ve ter kokusunu önleyici deodorantlar'], ['330749000000', 'Yalnız sprey şeklinde olanlar'],
      ['3405', 'Yalnız sprey boya ve cilalar'], ['3808', 'Yalnız aerosoller (sprey şeklinde olanlar)'], ['391000', 'Yalnız silikon aerosoller (sprey şeklinde olanlar)'], ['842410', 'Yangın söndürme cihazları (doldurulmuş olsun olmasın); halon 1211 veya halon 1301 içerenler bu yasağın dışındadır, izne tabidir (m.5/2)'],
      ['8415', 'Klima cihazları (8415.90 hariç)'], ['8418', 'Buzdolapları, dondurucular ve diğer soğutucu ve dondurucu cihazlar; ısı pompaları (8418.91 ve 8418.99 hariç)']],
    haric: ['841590', '841891', '841899'] },
  { tur: 'izin', teblig: '2023/4', yer: 'm.5/2', no: 'O5b', sartli: true, ad: '2903.76.10 (halon 1211) veya 2903.76.20 (halon 1301) maddesini içeren yangın söndürme cihazları', kurum: 'Çevre, Şehircilik ve İklim Değişikliği Bakanlığı', bas: '2023-04-28', kod: [['842410']],
    not: 'Bu cihazlara m.5/1 yasağı değil, bu izin uygulanır. Diğer cihazlarda içindeki maddeye ve çalışma biçimine bakılır.' },
  { tur: 'yasak', teblig: '2023/4', yer: 'm.4/1, Ek-1 ve Ek-2', no: 'O4', sartli: true, ad: 'Ozon tabakasını incelten maddeler, Pekin değişikliklerine taraf olmayan ülkelere', bas: '2023-04-28',
    not: 'Yasak yalnız tebliğin Ek-A listesinde yer almayan ülkelere ihracatta uygulanır.', ...OZON_TARAF },
  { tur: 'izin', teblig: '2023/4', yer: 'm.4/2–10, Ek-4', no: 'O4h', ad: 'Hidroflorokarbonlar ve hidroflorokarbon içeren karışımlar', kurum: 'Çevre, Şehircilik ve İklim Değişikliği Bakanlığı', bas: '2023-05-10',
    not: 'Dökme olarak saf hâlde, kullanılmış, geri dönüştürülmüş veya ıslah edilmiş ihracatta her sevkiyat için ayrıca hidroflorokarbon kontrol belgesi aranır; beyannamenin tescilinde istenir.', ...HFC },
  // ---------- 2017/7: Kimyasal Silahlar Sözleşmesi ekindeki maddeler ----------
  kim('S1', 'yasak', 1, 'm.2/1, Ek-1', 'Kimyasal Silahlar Sözleşmesi, 1. liste maddeleri', { not: 'Tek istisna aşağıdaki izindir. Daha önce ithal edilmiş madde hiçbir amaçla ihraç edilemez.' }),
  kim('S1b', 'izin', 1, 'm.2/1, 2/3, 3, 4/1 ve 5, Ek-1', 'Kimyasal Silahlar Sözleşmesi, 1. liste maddeleri: yalnız araştırma, tıbbi, farmasötik veya koruyucu amaçla, Sözleşmeye taraf ülkelere (Ek-A)', { sartli: true,
    not: KIM_BELGE + ' Amacı gösteren belgeler de verilir. İzin 90 gün geçerlidir, uzatılmaz (m.4/1).' + KIM_SONRA }),
  kim('S2', 'yasak', 2, 'm.2/2, Ek-2', 'Kimyasal Silahlar Sözleşmesi, 2. liste maddeleri, Sözleşmeye taraf olmayan ülkelere', { sartli: true, aday: KIMYASAL_ADAY, adayNot: Object.fromEntries(KIMYASAL_ADAY.map(k => [k, KIM_TANIM])),
    not: 'Yasak yalnız tebliğin Ek-A listesinde yer almayan ülkelere ihracatta uygulanır.' }),
  kim('S2b', 'izin', 2, 'm.2/3, 3, 4/2 ve 5, Ek-2', 'Kimyasal Silahlar Sözleşmesi, 2. liste maddeleri, Sözleşmeye taraf ülkelere (Ek-A)', { aday: [...KIMYASAL_ADAY, KIMYASAL_BASKA],
    adayNot: { ...Object.fromEntries(KIMYASAL_ADAY.map(k => [k, KIM_TANIM])), [KIMYASAL_BASKA]: 'Tebliğ bu kodu Quinüklidin-3-ol (CAS 1619-34-7) için yazıyor; bugünkü cetvelde kod Norfentanil’in, Quinüklidin-3-ol 2933.35.00.00.00’da. Tebliğdeki eşya bu değil.' },
    not: KIM_BELGE + ' İzin 1 yıl geçerlidir, uzatılmaz (m.4/2).' + KIM_SONRA }),
  kim('S3', 'izin', 3, 'm.2/3, 3, 4/2 ve 5, Ek-3', 'Kimyasal Silahlar Sözleşmesi, 3. liste maddeleri, bütün ülkelere', { not: KIM_BELGE + ' İzin 1 yıl geçerlidir, uzatılmaz (m.4/2).' + KIM_SONRA }),
  // ---------- 2011/1, 2021/9 ve 2021/50: CITES belgesi ----------
  ...[['C1', 'A', 'Balıkçılık ve Su Ürünleri Genel Müdürlüğü ile Bitkisel Üretim Genel Müdürlüğü'], ['C2', 'B', 'Doğa Koruma ve Milli Parklar Genel Müdürlüğü ile Orman Genel Müdürlüğü']].map(([no, harf, kurum]) =>
    c(no, '2011/1', 'm.3, Ek I-' + harf + ', II-' + harf + ' ve III-' + harf, 'Nesli tehlike altındaki yabani hayvan ve bitki türleri (CITES)', { kod: citesKod(harf), kurum: 'Tarım ve Orman Bakanlığı ' + kurum + ', türüne göre', not: CITES_NOT + CITES_ISTISNA + CITES_BITKI + CITES_TEYIT, bas: '2011-02-27', metin: '2023-09-01' })),
  c('C3', '2021/9', 'm.5 ve 6', 'Yılan balığı (Anguilla anguilla): yıllık ihracat kotası', { kod: citesTur(/^Anguilla anguilla$/), bas: '2021-01-01', metin: '2025-03-18',
    not: 'Yıllık kota dolunca CITES belgesi düzenlenmez. Başvuru citesbasvuru.tarimorman.gov.tr adresinden yapılır (m.6/4-b). Belge için il müdürlüğünden av sertifikası alınır; canlı ihracatta nakil/menşe belgesinin onayıyla başvuru arasında en çok 15 gün olabilir. Kota miktarı burada yoktur.',
    gerekce: 'Tebliğ kod yazmıyor; ihracatın Dış Ticaret 2011/1’deki yılan balığı kodlarından yapılacağını söylüyor (m.6/4-a).' }),
  c('C4', '2021/50', 'm.5–10', 'Tıbbi sülük (Hirudo türleri): yıllık ihracat kotası', { kod: citesTur(/Hirudo/), bas: '2021-12-31', metin: '2025-03-18',
    not: 'Kotası ilan edilmeyen türün ticari ihracatına izin verilmez. Doğadan toplanan sülükte kota başvurusu bir önceki yılın aralık ayında yapılır; firmanın kotası dolunca CITES belgesi düzenlenmez. CITES belgesi başvurusu citesbasvuru.tarimorman.gov.tr adresinden yapılır (m.10/1-b); yetiştirilen sülükte belge için doğrudan başvurulur. Kota miktarı burada yoktur.',
    gerekce: 'Tebliğ kod yazmıyor; ihracatın Dış Ticaret 2011/1’deki tıbbi sülük kodlarından yapılacağını söylüyor (m.10/1-a).' }),
  c('C5', '2011/1', 'm.3, Ek II-A', 'Kardelen (Galanthus), Sternbergia ve siklamen soğanları (CITES)', { aday: ['060110901000'], bas: '2011-02-27', metin: '2023-09-01',
    adayNot: { '060110901000': 'Ek II-A bu kodda yalnız orkideyi yazıyor; Galanthus ve Sternbergia 06.02’de, siklamen 06.01’in öbür kodlarında ve 06.02’de yazılı. Soğan bu kodla beyan edilecekse tür, örnek, dipnot ve güncel cetvel teyit edilmeli; belge gerekip gerekmediğini Bitkisel Üretim Genel Müdürlüğüne sor.' } }),
  // ---------- 2027/21: ihracatta ticari kalite denetimi ----------
  ...[['T1', 'Ek-1/A, B, D ve Ek-2', e => e !== 'Ek-1/C', ''], ['T2', 'Ek-1/C', e => e === 'Ek-1/C', SERTIFIKA]].map(([no, ek, uyar, sertifika]) => t(no, 'denetim', ek + ', m.15 ve 24', 'Ticari kalite denetimine tabi tarım ürünleri', {
    kod: [...new Map(ticariEk.filter(x => uyar(x[0])).flatMap(x => x[3]))], not: TAREKS + sertifika + ' Hariçte işleme, bedelsiz ihracat ve kapsam dışı ürünün özel referansları “Ürün güvenliği ve denetimi” satırındadır.' })),
  t('T3', 'denetim', 'Ek-1/C, sıra 48', 'Karışık ambalajlı yaş sebze ve meyve', { sartli: true, kod: YAS_POZISYON.map(p => [p]), haric: YAS_DEGIL,
    not: KARISIK + ' Bu şarta uyan partide: ' + TAREKS + SERTIFIKA, gerekce: 'Tebliğ kod yerine “7. Fasıl” ve “8. Fasıl” yazıyor; satır, taze ürünü kapsayan kodlarda hatırlatılır.' }),
  t('T4', 'yasak', 'Ek-1/A, sıra 3', 'Ham (lampant) zeytinyağı', { sartli: true, kod: [['1509']],
    not: LAMPANT, gerekce: 'Tebliğ bu hükmü TS/341 satırında yazıyor; lampant yağ için ayrı GTİP vermiyor.' }),
  // ---------- 2019/5: IMEI numarası taşıyan eşya ----------
  b('B1', 'm.4', 'IMEI numarası taşıyan cep telefonu ve diğer hücresel telefonlar', { sartli: true, kodYazmaz: true, kod: [['851713'], ['851714']],
    not: IMEI_NOT + ' IMEI beyan edilmemişse gümrük ayrıca araştırma yapmaz; eşya gerçekten cep telefonuysa bu kural uygulanmaz. Kod tek başına eşyanın cep telefonu olduğunu göstermez (ör. akıllı saat) (m.4/1).',
    donem: [['2019-07-12', '2019-12-31', IMEI_ESKI + ' Ayrıca ' + IMEI_MUAF + '; maddedeki telefon kodu 8517.12.00.00.12’dir.'], ['2019-07-08', '2021-12-31', IMEI_ESKI]],
    gerekce: 'Tebliğ kod yazmıyor, IMEI numarası taşıyan eşyayı kapsıyor ve cep telefonunu adıyla anıyor; kod cetveldeki telefon adından bulundu.' }),
  b('B2', 'm.4 ve geçici m.1', 'IMEI numarası taşıyan diğer cihazlar', { aday: IMEI_ADAY, adayNot: Object.fromEntries(IMEI_ADAY.map(k => [k, IMEI_GECICI + (/^8517620090/.test(k) ? IMEI_IKI : '')])),
    donem: [['2019-07-12', '2019-12-31', 'Seçilen tarihte muafiyet olabilir: ' + IMEI_MUAF + '. Şart yoksa IMEI numarası taşıyan eşyada yazı aranır. Kodun o tarihteki karşılığı doğrulanmadı.']],
    not: IMEI_NOT + ' IMEI beyan edilmemişse gümrük ayrıca araştırma yapmaz, ama bu yükümlülüğü kaldırmaz; eşya gerçekten cep telefonuysa araştırabilir (m.4/1).' }),
  // ---------- 2011/2033: petrol, LPG ve asfaltın karayolu ve demiryoluyla ihracı ----------
  p('P1', 'm.3/1-ç, 4 ve 6', 'Ham petrol ve akaryakıt', { kod: AKARYAKIT, haric: AKARYAKIT_DEGIL, aday: AKARYAKIT_ADAY, adayNot: Object.fromEntries(AKARYAKIT_ADAY.map(k => [k, AKARYAKIT_NOT])), kaynak: EPDK_KAYNAK,
    not: PETROL_IZIN + ' Akaryakıtta iki özel hâl daha vardır: askerî güçlerin ihtiyacı için yapılan ihracata (m.4/2) ve 31.12.2030’a kadar Irak’ın ihtiyacı olan benzin ve motorin ihracatına (geçici m.2/1) izin verilebilir.',
    etiket: 'Kod EPDK kararında', gerekce: 'Karar kod yazmıyor; 5015 sayılı Kanun m.2’deki ham petrolü ve akaryakıtı kapsıyor. Kodu EPDK’nin 13070 sayılı kararı veriyor.',
    donem: [['2011-11-11', '2024-12-31', 'Kod, 01.01.2025’te yürürlüğe giren EPDK kararından alındı; seçilen tarihteki kod listesi ve madde metni doğrulanmadı.']] }),
  p('P2', 'm.3/1-ç, 4 ve 6', 'Sıvılaştırılmış petrol gazları (LPG)', { sartli: true, metin: '2019-02-07', kod: [['271112', 'Sıvılaştırılmış propan'], ['271113', 'Sıvılaştırılmış bütan'], ['271119000011', 'Sıvılaştırılmış petrol gazı (LPG)']],
    aday: ['271114', '271119000012', '271119000019'], adayNot: Object.fromEntries(['271114', '271119000012', '271119000019'].map(k => [k, LPG_NOT])),
    etiket: 'Karar kod yazmıyor', gerekce: 'Karar kod yazmıyor; 5307 sayılı Kanun m.2’deki LPG’yi (petrol ve doğal gazdan elde edilip basınç altında sıvılaştırılan propan, bütan ve izomerleri gibi hidrokarbonlar veya karışımları) kapsıyor. Kod cetveldeki eşya adından bulundu.' }),
  p('P3', 'm.3/1-ç, 4 ve 6', 'Asfalt (petrol bitümeni)', { bas: '2020-02-20', kod: [['271320']], gerekce: 'Karar bu alt pozisyonu yazıyor: 2713.20.' }),
  // ---------- Karar 11068: harp malzemesinin transiti ve transit ticareti ----------
  { tur: 'transit', teblig: '11068', yer: 'm.2–4', no: 'H1', ad: 'MSB’nin Kontrole Tabi Listesindeki harp araç ve gereci, silah, mühimmat, yedek parça, askerî patlayıcı ve teknolojiler', kurum: 'Ticaret Bakanlığı, ilgili kurumların uygun görüşüyle',
    bas: '2026-03-17', aday: HARP_ADAY, adayNot: HARP_NOT, kaynak: MSB_KAYNAK, donem: [['2026-03-17', HARP_SON, HARP_ESKI, { kaynak: [] }]],
    not: 'Eşya listede olmasa da üç durumda yazı aranır: işlemi yapan kişi eşyanın askerî amaçla kullanılabileceğinden kuşkulandığını beyan ederse; kurumlardan gelen bilgiyle bu şüphe doğarsa; güvenlik, insan hakları ya da dış ilişkiler yönünden olumsuz bulgu varsa (m.4/4). Listenin kapsamı, dışında kalanlar ve tereddüt için yukarıdaki izin satırına bak.' },
  // ---------- RG 32087: zararlı kimyasallar ----------
  z('Z1', 'yasak', 6, 'Ek-6, m.14', 'İhracatı yasak kimyasallar (kalıcı organik kirleticiler ve cıva)', 'Ek-6’daki kimyasal ihraç edilemez; bildirim ya da uygunluk yazısı bu yasağı kaldırmaz.' + ZARARLI_KAPSAM),
  { ...z('Z2', 'bildirim', 2, 'Ek-2, m.8, 13 ve 17', 'Ön bildirimli kabul usulüne tabi kimyasallar',
    'Bildirime ek olarak alıcı ülkenin ithalat kararı ya da açık kabulü aranır. Ülke izin vermiyorsa, kararını iletmemişse veya açık kabul yoksa ihraç edilemez (m.13/4); m.13/5’teki izin hâlleri bu hükmü saklı tutar. Site ülke kararını bilmez; gümrük, m.13/4, 5 ve 10’da Bakanlığın uygunluk yazısını esas alır (m.17/1). Ek-6’daki yasak ayrıdır ve önce gelir (m.14).'), ...ZARARLI_KURUM },
  { ...z('Z3', 'bildirim', 1, 'Ek-1, m.8 ve 17', 'İhracat bildirimine tabi kimyasallar'), ...ZARARLI_KURUM },
]);

/** Yürürlükte olup bir GTİP’e bağlanamayan maddeler: kartta kod kod gösterilmez, panelin altında topluca hatırlatılır. */
export const KODSUZ = Object.freeze([
  ['Y10', 'yasak', 'Datça hurması'],
  ['İ9', 'izin', 'Avlanması tamamen yasak olan su ürünleri'],
  ['K1', 'kayit', 'Destekleme ve Fiyat İstikrar Fonu primi kesintisine tabi maddeler'],
  ['K2', 'kayit', 'Destekleme ve Fiyat İstikrar Fonu’ndan ödeme yapılan maddeler'],
  ['K3', 'kayit', 'Kredi karşılığı kurulan tesislerin bedelinin malla geri ödenmesi'],
  ['K4', 'kayit', 'Rusya Federasyonu ile doğalgaz anlaşması çerçevesinde ihracat'],
  ['K5', 'kayit', 'Miktar kısıtlaması uygulayan ülkelere kısıtlama kapsamındaki maddeler'],
  ['K6', 'kayit', 'Birleşmiş Milletler kararıyla ekonomik yaptırım uygulanan ülkelere ihracat'],
  ['K7', 'kayit', 'Organik tarım sertifikalı mallar'],
  ['O4k', 'yasak', 'Tebliğdeki eski 3824.79.00.00.00 kodlu karışımlar, Pekin değişikliklerine taraf olmayan ülkelere (İhracat 2023/4 Ek-2). Bugünkü kodu doğrulanmadı.'],
  ['C0', 'belge', 'CITES listelerindeki türlerin, kodu Dış Ticaret 2011/1 eklerinde yazmayan parça ve türevleri (ör. deri, cüzdan, ayakkabı). Tebliğ, listedeki türün kolayca tanınan her parçasını ve türevini kapsar (m.2).'],
  ['B0', 'imei', 'IMEI numarası taşıyan ve kodu GTİP kartında gösterilmeyen her eşya (İhracat 2019/5 m.4). Tebliğ kapsamı kodla değil, IMEI numarasıyla belirler.'],
  ['H0', 'izin', 'Kodu sivil eşyayla ortak olan askerî malzeme, yazılım ve teknoloji. Kapsamı 30.06.2026’dan beri MSB’nin 2026 listesi (RG 30.06.2026/33296) belirler; eşya askerî amaçlıysa listeye bakılır, tereddütte MSB’ye sorulur. Önceki tarihler için liste işlenmedi.'],
  ['H3', 'yasak', 'Kimyasal, biyolojik, radyolojik ve nükleer harp maddeleri ve silahları; uluslararası sözleşmeler gereği ithalatı, ihracatı ve üretimi yasaktır (MSB’nin 30.06.2026 tarihli listesi m.1/1-i-2).'],
  ['H2', 'transit', '17.03.2026’dan beri: MSB listesindeki malzeme ve listede olmasa da Karar 11068 m.4/4’teki durumlardan birine giren eşya. Bu durumlar: işlemi yapanın askerî kullanım kuşkusunu beyan etmesi, kurum bilgisiyle bu şüphenin doğması, güvenlik, insan hakları ya da dış ilişkiler yönünden olumsuz bulgu.'],
  ['Z0', 'bildirim', 'Zararlı Kimyasallar Yönetmeliği (RG 28.01.2023/32087) Ek-1’in kod yazmadığı maddeler: amino asit karışımı, arsenik bileşikleri, ATCA, cis-zeatin, sikloat, pinolen, bitki özleri, sodyum türevleri, Streptomyces lydicus. “Ve diğerleri” denen bileşikler ve listedeki kimyasalı içeren karışımlar da her kodda gösterilmez.'],
]);
