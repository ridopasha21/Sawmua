// Dahilde işlemeyle üretilen eşyanın ihracatında TEV doğar mı? Karar data/mense/tev.js kayıtlarından ve PEM Matrisinden çıkar; tutar hesaplanmaz.
// Tutar muayene-kontrol/#tev’dedir. Bilinmeyen cevap sonucu olumluya çevirmez: “bağlı” ya da “doğrulanmadı” kalır.
import { ulkeBul } from './mense.js';
import { caprazKontrol, ulkeAnlasmalari } from './mense-rehber.js';
import { MATRIS_ILK, anlasmaBul } from '../data/mense/anlasmalar.js';
import { TEV_VARIS, MATRIS_KODU, TEK_ULKE, TAM_GENIS, GECERLI, KONTROL } from '../data/mense/tev.js';

export const GIRDI_BELGE = { sifir: 'Tercihli belgeyle, vergi ve fon %0', oranli: 'Tercihli belgeyle, vergi ya da fon var', yok: 'Tercihli belge yok' };
/** yok: yükümlülük doğmaz · sifir: yükümlülük vardır ama ödenecek tutar 0 çıkar. İkisi aynı sonuç değildir. */
export const DURUM_ADI = { var: 'VAR', sifir: 'TUTAR 0', yok: 'YOK', sart: 'ŞARTA BAĞLI', belirsiz: 'DOĞRULANMADI' };
const EFTA = ['İsviçre', 'Lihtenştayn', 'İzlanda', 'Norveç'];
/** Yalnız “tutar 0” ihtimali varken yazılır; sonuç YOK’a dönünce kalkar. */
const SIFIR_NOTU = 'Tutarın 0 çıkması yükümlülüğün doğmadığı anlamına gelmez. Sonuç hesap kuralından çıkarıldı; Bakanlığın bunu ülke ülke yazan bir açıklaması bulunamadı.';
const gun = iso => iso.split('-').reverse().map(Number).join('.');
const abMi = ad => ad === 'Avrupa Birliği' || Boolean(ulkeBul(ad)?.gruplar.includes('AB'));
/** Girdinin ülkesine Türkiye’nin tanıdığı bir indirim var mı (gümrük birliği, anlaşma ya da tek taraflı)? */
const tercihliMi = ad => abMi(ad) || ulkeAnlasmalari(ad).length > 0;
const kod = ad => abMi(ad) ? 'EU' : MATRIS_KODU[ad] ?? null;

/** Varış ülkesine tercihli belgeyle ihracatın yolları. Ülkede birden çok anlaşma varsa (ör. İran: TTA ve D-8) hepsi döner. */
export function varisYollari(ad) {
  if (!ad) return [];
  return (abMi(ad) ? ['ab'] : ulkeAnlasmalari(ad).filter(a => !a.yalnizIthalat).map(a => a.id)).flatMap(id => (TEV_VARIS[id] ?? []).filter(k => !k.ulkeBasla || k.ulkeBasla[ad]).map(k => ({ ...k, anlasma: id, basla: k.ulkeBasla?.[ad] ?? k.basla })));
}
/** Tekstil sorusu yalnız yasağı 50-63. fasılla sınırlı yollarda sonucu değiştirir. */
export const fasilSorulur = yol => yol?.yasak === 'pem' && !yol.fasilsiz;
/** Kümülasyon sorusu: PEM 2012 (her üründe) ve Barselona ülkelerinde 50-63. fasıl. */
export const kumulSorulur = (yol, tekstil) => yol?.yasak === 'pem2012' || Boolean(yol?.ikiliIstisna && tekstil);
/** Kapsam sorusu (KAPSAM_SORU anahtarı ya da null). */
export const kapsamSorulur = (yol, tekstil) => yol?.kapsam === 'urun' ? (tekstil === false ? 'urun' : null) : yol?.kapsam ?? null;
/** Tedarikçi beyanı hangi ülkeden geldi (tam kümülasyon, PEM m.10/4-5, m.18/4)? Yalnız PEM 2023’te ve 50-63. fasılda. */
export const tamKumulSorulur = (yol, tekstil) => fasilSorulur(yol) && tekstil === true;

/**
 * Girdi ülkesi, Türkiye ve varış ülkesi arasında yolun kural takımıyla çapraz kümülasyon kurulur mu? İşlem gününde geçerli matris okunur.
 * true | false | 'matriste-yok' (Ukrayna) | 'eski-matris' (işlem 1.1.2026’dan önce; o günkü tablo bu sitede yok) | 'teyitsiz' (MATRIS_BELIRSIZ; açıklaması matrisNotu’nda) | 'gecirgen' (yalnız PEM m.58 şartlarıyla)
 */
export function kumulKurulur(mense, varis, yasak, tarih = null) {
  const a = kod(mense), v = kod(varis);
  if (!a || !v) return false;
  if ((a === 'UA' || v === 'UA') && tarih && tarih < TEV_VARIS.ukrayna[0].basla) return 'matriste-yok';
  if (a === v) return true;
  if (tarih && tarih < MATRIS_ILK) return 'eski-matris';
  const r = caprazKontrol({ girdiler: [a], uretici: 'TR', varis: v, tarih });
  const sonuc = (r.kurallar ?? []).includes(yasak === 'pem2012' ? '2012' : '2023') || (yasak === 'pem' && r.gecirgenlik ? 'gecirgen' : false);
  return r.belirsiz?.length ? 'teyitsiz' : sonuc;
}
const matrisNotu = (mense, varis, tarih) => caprazKontrol({ girdiler: [kod(mense)], uretici: 'TR', varis: kod(varis), tarih }).belirsiz.map(x => x.not).join(' ');
/**
 * Tedarikçi beyanını veren ülkedeki işlem, bu varışa ihracatta Türkiye’de yapılmış sayılabilir mi (50-63. fasıl)? Ürünün menşe kazandığını göstermez.
 * yol: 'ikili' (varış ülkesinin kendisi) · 'grup' (tek taraf sayılan ülkeler) · 'genis' (PEM m.10/5) · null. durum: true | false | 'belirsiz'
 */
export function tamKumulBag(beyan, varis, tarih = null) {
  const yol = beyan === varis || (abMi(beyan) && abMi(varis)) ? 'ikili' : TEK_ULKE.includes(beyan) && TEK_ULKE.includes(varis) ? 'grup' : TAM_GENIS.ulkeler.includes(varis) ? 'genis' : null;
  if (!yol || yol === 'ikili') return { yol, durum: Boolean(yol) };
  const k = kumulKurulur(beyan, varis, 'pem', tarih);
  return { yol, durum: k === 'eski-matris' || k === 'teyitsiz' || (k === true && yol === 'genis' && tarih && tarih < TAM_GENIS.tarih) ? 'belirsiz' : k === true };
}
/** Menşe şartı sorusu yalnız ülke bağı uygunsa sonucu değiştirir. */
export const tamSartSorulur = (beyan, varis, tarih = null) => Boolean(beyan) && beyan !== 'yok' && tamKumulBag(beyan, varis, tarih).durum === true;
export const BEYAN_ULKELERI = ['Avrupa Birliği', ...Object.keys(MATRIS_KODU)];

/**
 * g: { mense, varis, belge (yol.belge ya da 'yok'), tekstil: true|false|null, girdiBelge: 'sifir'|'oranli'|'yok'|null, kumul, tamSart, kapsam: true|false|null, beyanUlke: ülke|'yok'|null, tarih:'YYYY-MM-DD' }
 * Dönen: { eksik } ya da { durum, baslik, kisa, neden, kosullar:[], istisnalar:[], uyarilar:[], dayanak:[], yonetmelik, yol, abOran }
 */
export function tevSonuc(g) {
  if (!g.varis) return { eksik: 'Eşyanın gideceği ülkeyi seç.' };
  if (!g.tarih) return { eksik: 'İhracat beyannamesinin tarihini gir. Kurallar ülkeye göre farklı günlerde başladığı için tarihsiz sonuç verilmez.' };
  if (!g.mense) return { eksik: 'Girdinin menşe ülkesini seç.' };
  const s = { durum: 'yok', baslik: '', kisa: '', neden: '', kosullar: [], istisnalar: [], uyarilar: [], dayanak: [], yonetmelik: null, yol: null, abOran: false };
  const bitir = (durum, baslik, neden, kisa = '') => Object.assign(s, { durum, baslik, neden, kisa });
  if (g.varis === 'İsrail' || g.mense === 'İsrail') return bitir('belirsiz', 'İsrail bu tabloda değerlendirilmez', 'Bakanlığın açıklamasına göre İsrail ile ticaret 2.5.2024’ten beri durdurulmuştur.', 'Ticaret durduruldu');
  const yollar = varisYollari(g.varis);
  // Belgesiz ihracat kullanıcı beyanı olabilir. Boş ülke kaydı ise yalnız tablonun bilgisidir.
  const sinirSonrasi = g.tarih > GECERLI;
  const teyit = () => {
    s.uyarilar.push(`Veriler ${gun(GECERLI)} tarihine kadar kontrol edildi. Bu tarih mevzuatın yürürlük sonu değildir.`);
    return bitir('belirsiz', 'Bu tarih için TEV sonucu doğrulanmadı',
      `${gun(g.tarih)} tarihindeki anlaşmayı, belge koşullarını ve girdi oranını doğrula.` +
      (s.yol?.yasak === 'pem' ? ' Çapraz kümülasyon için o günkü PEM Matrisini kontrol et.' : ''), 'Tarih için teyit gerekli');
  };
  if (!yollar.length && sinirSonrasi) return teyit();
  if (!yollar.length || g.belge === 'yok') {
    s.dayanak = ['kanun:m.194', 'dir:m.33'];
    return bitir('yok', 'TEV doğmaz', yollar.length ? 'TEV, karşı ülkede indirim sağlayan A.TR ya da menşe belgesi düzenlendiği için istenir. Bu ihracatta böyle bir belge yok.' : 'Türkiye’nin bu ülkeye ihracatta indirim sağlayan bir anlaşma kaydı yok; tercihli belge düzenlenmez.', 'Tercihli belge yok');
  }
  const y = yollar.find(k => k.belge === g.belge) ?? (yollar.length === 1 ? yollar[0] : null);
  if (!y) return { eksik: 'İhracatta düzenlenen belgeyi seç.' };
  s.yol = y; s.dayanak = [...y.dayanak]; s.yonetmelik = y.yonetmelik ?? null;
  if (y.bilgi) s.uyarilar.push(y.bilgi);
  if (sinirSonrasi) return teyit();

  // Tarih: ülke yeni kurallara geçmeden önceki ihracat
  if (g.tarih && y.basla && g.tarih < y.basla) return bitir('belirsiz', 'Bu tarih için sonuç verilmiyor', y.geriye && g.tarih >= y.geriye[0] ? y.geriye[1] : y.ilk ? `Bu yol, bu ülke için ${gun(y.basla)} tarihinde uygulanmaya başladı. Daha önceki ihracatta bu anlaşmanın belgesiyle sonuç verilmez; o gün hangi belgenin düzenlendiğine bak.` : `Buradaki kural ${gun(y.basla)} tarihinden beri geçerli. Daha önceki ihracatta o günkü menşe kuralına bak.`, 'Eski tarih');
  if (y.yasak === 'yok') return yasaksiz(g, s, y, bitir);
  if (y.gecis && g.tarih && g.tarih <= y.gecis[1]) s.uyarilar.push(`${gun(y.gecis[0])} ile ${gun(y.gecis[1])} arasındaki ihracatta EUR.1’de “REVISED RULES” ibaresi yoksa eski kural uygulanır; o durumda bu sonucu kullanma.`);
  if (y.yasak === 'pem' && !y.fasilsiz && g.tekstil == null) return bitir('sart', 'Ürünün faslına bağlı', 'Yasak yalnız 50-63. fasıldaki ürünlerde var. İhraç edilen ürünün faslını seç.', 'Fasla bağlı');
  if (y.yasak === 'pem' && !(g.tekstil && !y.fasilsiz)) return y.kapsam === 'urun' ? abTarim(g, s, y, bitir)
    : bitir('yok', 'TEV doğmaz', y.fasilsiz ? 'Geri ödeme yasağı yalnız 50-63. fasıldaki ürünlerde kaldı; AKÇT ürünleri o fasıllarda değildir. Girdinin menşei sonucu değiştirmez.' : 'Geri ödeme yasağı yalnız 50-63. fasıldaki ürünlerde kaldı; bu ürün o fasıllarda değil. Girdinin menşei sonucu değiştirmez.', '50-63 dışı');

  // Bu noktadan sonra yasak uygulanabilir: girdi “menşeli” sayılıyor mu, sayılmıyorsa ödenecek oranı var mı?
  const kendi = abMi(g.varis) ? abMi(g.mense) : g.mense === g.varis || (EFTA.includes(g.varis) && EFTA.includes(g.mense) && kod(g.mense) === kod(g.varis));
  if (y.yasak === 'atr') return atr(g, s, kendi, bitir);

  temel(g, s, y, kendi, bitir);
  if (kumulSorulur(y, g.tekstil)) kumulsuz(g, s, y, bitir);
  if (tamKumulSorulur(y, g.tekstil)) tamKumul(g, s, bitir);
  if (y.kapsam === 'girdi') kapsam(g, s, y, bitir);
  if (s.durum === 'yok') s.uyarilar = s.uyarilar.filter(u => u !== SIFIR_NOTU);
  s.dayanak = [...new Set(s.dayanak)];
  return s;
}

/** AB’ye EUR.1 ile 50-63 dışı tarım ürünü: 1/98 kapsamı bilinmeden kesin sonuç yok; Tebliğ metni ile Bakanlık uygulaması ayrı yazılır. */
function abTarim(g, s, y, bitir) {
  if (g.kapsam === false) return bitir('belirsiz', 'Belgeyi kontrol et', 'AB’ye tarım ürününde EUR.1 yalnız 1/98 sayılı Karar’daki tavizden yararlanan ürüne düzenlenir. Taviz dışındaki ürün için bu belgenin neden düzenlendiğine bak.', 'Taviz dışı');
  s.uyarilar.push(y.teblig);
  const neden = 'PEM’de geri ödeme yasağı yalnız 50-63. fasılda kaldı (PEM m.18/1). Bakanlığın 27.3.2026 tarihli yazısı da 1/98 sayılı Karar’daki tavize giren tarım ürününde TEV tahsil edilmeyeceğini bildiriyor.';
  if (g.kapsam == null) { s.kosullar.push('Ürün 1/98 sayılı Karar’daki tavizin kapsamındaysa Bakanlık uygulamasına göre TEV doğmaz. Kapsamı belirleyip soruyu cevapla.'); return bitir('sart', 'Ürünün taviz kapsamına bağlı', neden, 'Taviz kapsamındaysa yok'); }
  return bitir('yok', 'Bakanlık uygulamasına göre TEV doğmaz', neden, 'Bakanlık uygulaması');
}

function temel(g, s, y, kendi, bitir) {
  if (kendi) return menseli(g, s, bitir, 'Girdi, ürünün gideceği ülkenin kendi menşeli. İkili kümülasyonla menşeli sayılır; yasak yalnız menşeli olmayan girdiyi kapsar.', 'Belgeli ise yok');
  const kumul = y.yasak === 'genel' ? false : kumulKurulur(g.mense, g.varis, y.yasak, g.tarih);
  if (kumul === true || kumul === 'gecirgen' || kumul === 'eski-matris' || kumul === 'teyitsiz') s.dayanak.push(y.yasak === 'pem2012' ? 'pem2012:m.6' : 'pem:m.10', 'matris:Genel');
  if (kumul === true) return menseli(g, s, bitir, 'Girdinin ülkesi, Türkiye ve varış ülkesi arasında aynı kural takımı uygulanıyor. Çapraz kümülasyonla girdi menşeli sayılır; yasak yalnız menşeli olmayan girdiyi kapsar.', 'Kümülasyon varsa yok', true);
  if (kumul === 'eski-matris' && g.girdiBelge !== 'yok') { s.kosullar.push('Girdinin menşe belgesi yoksa kümülasyon da kurulmaz, TEV doğar.');
    return bitir('belirsiz', 'O günkü PEM Matrisi doğrulanmadı', `Girdinin menşeli sayılması üç ülke arasında o gün aynı kuralların uygulanmasına bağlı. Bu sitedeki matris kayıtları ${gun(MATRIS_ILK)} gününde başlar; daha önceki ihracat için o gün geçerli tabloya bak.`, 'O günkü matrise bağlı'); }
  if (kumul === 'teyitsiz' && g.girdiBelge !== 'yok') { s.kosullar.push('Girdinin menşe belgesi yoksa kümülasyon da kurulmaz, TEV doğar.');
    return bitir('belirsiz', 'Matris kaydı Türkiye için teyit edilmedi', matrisNotu(g.mense, g.varis, g.tarih) + ' Kümülasyon kurulup kurulmadığını idareden doğrula.', 'Matris kaydı teyitsiz'); }
  if (kumul === 'gecirgen' && g.girdiBelge !== 'yok') { s.dayanak.push('pem:m.58'); s.kosullar.push('Girdi, 2012 kurallarına göre düzenlenmiş menşe belgesiyle ithal edilmiş olmalı (PEM m.58).', 'Girdi 1, 3, 16 (balık) ya da 25-97. fasılda olmalı ve ihracat gününde belge saklama süresi dolmamış olmalı.');
    if (g.mense === 'Arnavutluk') s.kosullar.push('Arnavutluk’ta yeni kurallar 5.5.2026’da başladı ama 1.1.2025’ten geçerli sayıldı. 5.5.2026’dan sonra yeni kurala göre sonradan düzenlenmiş menşe belgesi varsa ayrıca değerlendir.');
    return bitir('sart', 'Geçirgenlik şartlarına bağlı', 'İşlem gününde Türkiye ile girdinin ülkesi arasında eski (2012), varış ülkesiyle yeni kurallar uygulanıyor. PEM m.58’deki geçirgenlik şartları sağlanırsa girdi menşeli sayılır ve TEV doğmaz; sağlanmazsa girdinin vergisi sorulur.', 'Geçirgenlik varsa yok'); }
  if (y.abKumul && abMi(g.mense)) { s.kosullar.push('AB menşeli girdi, yönetmelikteki şartlar sağlanırsa Şili ile ticarette menşeli sayılabilir (6. maddenin 4-6. fıkraları).'); s.uyarilar.push('AB ile bu kümülasyonun fiilen işlediğini gösteren bir duyuru bulunamadı; idareden doğrula.'); }
  if (kumul === 'matriste-yok') s.kosullar.push('Ukrayna 20.5.2026 tarihli PEM Matrisinde yok: çapraz kümülasyon kurulmuş sayma.');
  return oran(g, s, tercihliMi(g.mense), bitir, 'Girdi menşeli sayılmıyor ve bu ihracatta geri ödeme yasağı var.');
}
/** Ürün başka ülke girdisiyle kümülasyon yapılmadan menşe kazandıysa: PEM 2012 m.17/7, PEM m.18/5. */
function kumulsuz(g, s, y, bitir) {
  if (s.durum === 'yok' || g.kumul) return s;
  const eski = y.yasak === 'pem2012', madde = eski ? 'PEM 2012 m.17/7' : 'PEM m.18/5';
  if (g.kumul == null) {
    s.kosullar.push(`Ürün başka ülke girdisiyle kümülasyon yapılmadan Türk menşei kazandıysa yasak uygulanmaz (${madde}). Belgedeki kümülasyon kaydına bak ve soruyu cevapla.`);
    return s.durum === 'var' ? bitir('sart', 'Kümülasyon yapılıp yapılmadığına bağlı', s.neden, 'Kümülasyona bağlı') : s;
  }
  s.kosullar = ['Ürün, menşe kuralını üçüncü ülke girdisine rağmen Türkiye’deki işlemle karşılamış olmalı.'];
  s.uyarilar.push('İstisnanın dayanağı yönetmeliktir; Bakanlığın 27.3.2026 tarihli yazısı bu fıkrayı ayrıca anmaz.' + (eski ? ' Bakanlığın 2022 tarihli menşe sunumu da bu sistemde yasağın ikili ticarette uygulanmadığını yazar.' : ''));
  return bitir('yok', 'TEV doğmaz', `Ürün başka ülke girdisiyle kümülasyon yapılmadan Türk menşei kazandığı için yasak uygulanmaz (${madde}).`, 'Kümülasyonsuz');
}
/** Yasak yalnız anlaşmanın uygulandığı türden girdiyi kapsar: Şili ve Maldivler m.17/5, PEM 2012 m.17/6. */
function kapsam(g, s, y, bitir) {
  if (s.durum === 'yok' || g.kapsam) return s;
  const fikra = y.yasak === 'pem2012' ? 'PEM 2012 m.17/6' : 'aynı maddenin 5. fıkrası';
  if (g.kapsam === false) { s.kosullar = []; return bitir('yok', 'TEV doğmaz', `Yasak yalnız anlaşmanın uygulandığı türden girdiler için geçerli (${fikra}); bu girdi kapsam dışında.`, 'Kapsam dışı girdi'); }
  s.kosullar.push(`Yasak yalnız anlaşmanın uygulandığı türden girdiler için geçerli (${fikra}). Girdinin GTİP’ini anlaşmanın kapsamıyla karşılaştır ve soruyu cevapla.`);
  return s.durum === 'var' ? bitir('sart', 'Girdinin anlaşma kapsamına bağlı', s.neden, 'Girdi kapsamdaysa var') : s;
}

function menseli(g, s, bitir, neden, kisa, capraz = false) {
  if (capraz) s.kosullar.push('Girdi geçerli menşe belgesiyle, AB’den A.TR ile geldiyse tedarikçi beyanıyla gösterilmeli.', 'Belgede kümülasyon kaydı ve ülke adı aranır; EFTA ülkeleri ve Bosna-Hersek ibareyi aramaz.');
  else s.kosullar.push('Girdi o ülkenin menşe belgesiyle ithal edilmiş olmalı.');
  if (g.girdiBelge === 'yok') { s.kosullar = []; return bitir('var', 'TEV doğar', 'Girdinin menşei belgeyle gösterilmediği için menşeli sayılmaz; vergisi ihracatta ödenir.', 'Belgesiz girdi'); }
  if (g.girdiBelge) return bitir('yok', 'TEV doğmaz', neden, kisa);
  return bitir('sart', 'Girdinin belgesine bağlı', neden + ' Belgesi yoksa TEV doğar.', kisa);
}
/**
 * Yönetmelikte yasak maddesi yok. GK m.194/1 yükümlülüğü anlaşmadaki şarta bağlar; DİR Tebliği m.33/4 ise serbest ticaret anlaşması (STA) ülkesine ihracatta verginin ödeneceğini yazar, “lehte hükümler” saklıdır.
 * STA’da kesin “YOK” için Bakanlığın o anlaşmaya ilişkin açıklaması aranır (teyit). m.33/4 tercihli ticaret anlaşmasını (TTA), D-8’i ve TPS-OIC’yi anmaz; orada Kanun ve yönetmelik metni esas alınır. Fıkra anlaşmayı değil ülkeyi andığından, STA ülkesine D-8 belgesiyle ihracat da teyitsizdir. TPS-OIC belgesinde ayrıca varış ülkesinin kabulü teyitsizdir (kabulsuz).
 */
function yasaksiz(g, s, y, bitir) {
  const madde = 'Bu anlaşmanın menşe yönetmeliğinde geri ödeme yasağı maddesi yok.';
  const tur = anlasmaBul(y.anlasma).tur;
  s.kosullar.push('Sonuç, anlaşmanın indirim verdiği eşya ve geçerli menşe belgesi içindir; ikisini de dosyada gör.' + (tur === 'Çok taraflı' ? ' Varış ülkesi işlem gününde anlaşmanın tarafı olmalı.' : ''));
  if (y.kabulsuz) { s.uyarilar.push(y.kabulsuz); if (ulkeAnlasmalari(g.varis).some(a => a.tur === 'STA')) { s.dayanak.push('dir:m.33'); s.uyarilar.push('Bu ülkeyle serbest ticaret anlaşması da var. DİR Tebliği m.33/4’ün başka bir anlaşmanın belgesiyle ihracatı da kapsadığı doğrulanmadı.'); }
    return bitir('belirsiz', 'Belgenin kabul edildiği teyit edilmedi', madde + ` ${g.varis} için bu belgenin işlem gününde kabul edildiği doğrulanmadı. Kabulü ve TEV uygulamasını idareden doğrula.`, 'Belgenin kabulü teyitsiz'); }
  if (y.teyit) return bitir('yok', 'TEV doğmaz', madde + ' Girdinin menşei sonucu değiştirmez.', 'Yasak yok');
  s.dayanak.push('dir:m.33');
  const kendiSta = tur === 'STA', staUlke = kendiSta || ulkeAnlasmalari(g.varis).some(a => a.tur === 'STA');
  if (!staUlke) { s.uyarilar.push('Bakanlığın bu anlaşma için ayrı bir TEV açıklaması bulunamadı; sonuç Kanun ve yönetmelik metninden çıkarıldı. Verginin ödeneceğini yazan DİR Tebliği m.33/4 yalnız serbest ticaret anlaşmasını anar; bu anlaşma o türden değil.');
    return bitir('yok', 'TEV doğmaz', madde + ' Yükümlülük, karşı ülkedeki indirimin verginin ödenmesine bağlı olduğu anlaşmalarda doğar (GK m.194/1). Girdinin menşei sonucu değiştirmez.', 'Yasak yok'); }
  s.uyarilar.push('DİR Tebliği m.33/4; şartlı muafiyetle üretilen, anlaşmanın menşe kuralını sağlayan ve menşe belgesi düzenlenen eşya içindir. Türkiye’de doğup büyütülmüş canlı hayvan ile avcılık ve balıkçılık ürünleri hariçtir. Yükümlülüğün kanuni şartı GK m.194/1’dedir; fıkra tek başına yeni bir vergi sebebi sayılmamalı.');
  const kendi = g.mense === g.varis;
  if (kendi && g.girdiBelge && g.girdiBelge !== 'yok') { s.kosullar.push('Girdi o ülkenin menşe belgesiyle ithal edilmiş olmalı.');
    return bitir('yok', 'TEV doğmaz', madde + ' DİR Tebliği m.33/4 de yalnız varış ülkesi menşeli olmayan girdinin vergisini arar.', 'Belgeli ise yok'); }
  if (kendi && !g.girdiBelge) s.istisnalar.push('Girdi varış ülkesinin menşe belgesiyle geldiyse TEV doğmaz: DİR Tebliği m.33/4 yalnız o ülke menşeli olmayan girdinin vergisini arar.');
  if (g.girdiBelge === 'sifir') s.kosullar.push('Girdinin ihracat günündeki vergisi ve fonu 0 ise iki okumada da ödenecek tutar çıkmaz (DİR Tebliği m.33/7).');
  return bitir('belirsiz', 'TEV doğup doğmadığı teyit edilmedi', madde + ' Yükümlülük, indirimin verginin ödenmesine bağlı olduğu anlaşmalarda doğar (GK m.194/1); bu okumaya göre TEV doğmaz. DİR Tebliği m.33/4 ise serbest ticaret anlaşması ülkesine menşe belgesiyle ihracatta verginin ödeneceğini yazar, yalnız anlaşmanın lehte hükümlerini saklı tutar. ' + (kendiSta ? 'Bakanlığın bu ülke için bir açıklaması bulunamadı.' : 'Bu ülkeyle serbest ticaret anlaşması da var; fıkranın başka bir anlaşmanın belgesiyle ihracatı da kapsadığı doğrulanmadı.') + ' İdareden doğrula.', 'Bakanlık açıklaması yok');
}
/** Yükümlülük var; tutar girdinin ihracat tescil tarihindeki oranından çıkar (GK m.194/3, DİR Tebliği m.33/7). */
function oran(g, s, tercihli, bitir, neden) {
  if (!tercihli) { if (!s.abOran) s.kosullar.push('Tutar, girdinin ihracat beyannamesi tescil tarihindeki gümrük vergisi oranından ve varsa toplu konut fonundan hesaplanır (DİR Tebliği m.33/7). İkisi de 0 ise ödenecek tutar 0 çıkar.'); return bitir('var', 'TEV doğar', neden + ' Girdinin ülkesiyle indirim sağlayan bir anlaşma kaydı da yok.', 'Üçüncü ülke girdisi'); }
  s.dayanak.push('kanun:m.194', 'dir:m.33');
  if (g.girdiBelge !== 'yok') s.uyarilar.push(SIFIR_NOTU);
  if (g.girdiBelge === 'sifir') { s.kosullar.push('Oranın ve toplu konut fonunun 0 olduğunu girdinin ithalat gününe göre değil, ihracat beyannamesinin tescil gününe göre doğrula. Önceden ihracatta da o ihracatın tescil günü esas alınır (DİR Tebliği m.33/7).');
    return bitir('sifir', 'Yükümlülük var, ödenecek tutar 0', neden + ' Vergi, girdinin ülkesine o gün uygulanan orandan hesaplanır; tercihli belgeyle bu oran %0 ve fon yoksa ödenecek tutar çıkmaz ' + (s.abOran ? '(DİR Tebliği m.33/7, 3350 sayılı Karar m.9/5).' : '(GK m.194/3, DİR Tebliği m.33/7).'), 'Belgeli ve %0'); }
  if (g.girdiBelge) return bitir('var', 'TEV doğar', neden + (g.girdiBelge === 'yok' ? ' Tercihli belge olmadığı için indirimli oran da kullanılamaz.' : ' Vergi, tercihli orandan hesaplanır.'), g.girdiBelge === 'yok' ? 'Belgesiz girdi' : 'Oranı %0’dan yüksek');
  s.kosullar.push('Girdi tercihli belgeyle geldiyse ve ihracat gününde oranı ile toplu konut fonu 0 ise yükümlülük vardır ama ödenecek tutar 0 çıkar.', 'Belgesi yoksa ya da oranı %0’dan yüksekse TEV doğar.');
  return bitir('sart', 'Girdinin belgesine ve oranına bağlı', neden + ' Yine de girdinin ülkesiyle bir anlaşma ya da tek taraflı indirim var.', 'Belgeli ve %0 ise tutar 0');
}
function atr(g, s, kendi, bitir) {
  s.uyarilar.push('İşlenmiş tarım ürününde tarım girdisi için ayrı kural var (DİR Tebliği m.33/2). Harp araç ve gereçlerinde TEV aranmaz (m.33/9).');
  if (kendi) {
    if (g.girdiBelge && g.girdiBelge !== 'yok') return bitir('yok', 'TEV doğmaz', 'AB menşeli girdi üçüncü ülke girdisi değildir (DİR Tebliği m.33/1).', 'AB girdisi');
    s.kosullar.push('AB’den geldiğini A.TR, AB menşeli olduğunu dosyadaki belge gösterir. AB’den gelen üçüncü ülke menşeli eşya A.TR ile serbest dolaşımdaysa vergisi zaten ödenmiştir.');
    return bitir('sart', 'Girdinin belgesine bağlı', 'AB menşeli girdi üçüncü ülke girdisi değildir. Menşei ya da serbest dolaşımda olduğu gösterilemiyorsa vergisi sorulur.', 'A.TR’li ise yok');
  }
  s.abOran = true;
  s.kosullar.push('TEV’in oranı, Türkiye’nin bu ülke ve eşyaya uyguladığı oran ile AB’nin en düşük oranından düşük olanıdır (3350 sayılı Karar m.9/5). İkisinden biri %0 ise ve fon yoksa ödenecek tutar 0 çıkar.', 'İlave gümrük vergisi hesaba katılmaz (3351 sayılı Karar m.4).');
  return oran(g, s, tercihliMi(g.mense), bitir, 'A.TR serbest dolaşımı gösterir; AB dışındaki ülke menşeli girdinin vergisi ihracatta ödenir.');
}
/** Tam kümülasyon istisnası (PEM m.10/4-6, /8, m.18/4). Beyan ülkesi bilinmiyorsa istisna yazılır, sonuç genel kuraldır; ülke yetmez, bağ ve menşe şartı da sınanır. */
function tamKumul(g, s, bitir) {
  if (s.durum === 'yok' || g.beyanUlke === 'yok') return s;
  s.dayanak.push('pem:m.10', 'pem:m.21');
  if (!g.beyanUlke) { s.istisnalar.push(tamKumulMetni(g.varis)); if (s.durum === 'var') s.baslik = 'Genel kurala göre TEV doğar'; return s; }
  const b = tamKumulBag(g.beyanUlke, g.varis, g.tarih), fikra = b.yol === 'genis' ? 'PEM m.10/5' : 'PEM m.10/4';
  if (b.durum === false) { s.kosullar.push(b.yol ? `Tam kümülasyon kullanılamaz: ${g.beyanUlke}, Türkiye ve ${g.varis} arasında işlem gününde 2023 kuralları birlikte uygulanmıyor (PEM m.10/8).`
    : `Tam kümülasyon kullanılamaz: 50-63. fasılda ön işlem varış ülkesinde yapılmış olmalı (PEM m.10/4). ${g.varis}, başka ülkedeki işlemi kabul ettiğini duyuran ülkeler arasında değil (PEM m.10/5).`);
    return s; }
  const teyitsiz = b.durum === 'belirsiz' && kumulKurulur(g.beyanUlke, g.varis, 'pem', g.tarih) === 'teyitsiz';
  if (teyitsiz) return bitir('belirsiz', 'Tam kümülasyon bağı Türkiye için teyit edilmedi', matrisNotu(g.beyanUlke, g.varis, g.tarih) + ' Bağ varsa ve ürün tam kümülasyonla menşe kazandıysa TEV doğmaz; yoksa genel kural uygulanır. İdareden doğrula.', 'Matris kaydı teyitsiz');
  if (b.durum === 'belirsiz') return bitir('belirsiz', 'Tam kümülasyon bu tarih için doğrulanmadı', b.yol === 'genis' && g.tarih < TAM_GENIS.tarih && g.tarih >= MATRIS_ILK ? `EFTA ülkelerinin genişletme kararı ${gun(TAM_GENIS.tarih)} tarihinde duyuruldu. Daha önceki ihracatta kararın başlangıç gününü idareden doğrula.`
    : `Ülkeler arasındaki kural takımı ${gun(MATRIS_ILK)} gününden önce bu sitede kayıtlı değil; o günkü PEM Matrisine bak.`, 'O günkü duruma bağlı');
  if (g.tamSart === false) { s.kosullar.push('Ürün iki ülkedeki işlemin toplamıyla menşe kazanmadıysa ya da Türkiye’deki işlem yetersizse tam kümülasyon kullanılamaz (PEM m.10/6); genel kural geçerlidir.'); return s; }
  const sartlar = ['Dosyada tedarikçi beyanı bulunmalı (PEM m.21).', 'Ürün, iki ülkedeki işlem birlikte sayılınca liste koşulunu karşılamalı; Türkiye’deki son işlem yetersiz işlemin ötesinde olmalı (PEM m.10/6).'];
  if (g.tamSart == null) { s.kosullar.push(...sartlar); return bitir('sart', 'Tam kümülasyon şartlarına bağlı', `${g.beyanUlke} ile ülke bağı uygun (${fikra}). Ürün bu kümülasyonla menşe kazandıysa TEV doğmaz (PEM m.18/4), kazanmadıysa genel kural uygulanır.`, 'Şartlar varsa yok'); }
  s.kosullar = sartlar; s.istisnalar = []; s.uyarilar = s.uyarilar.filter(u => u !== SIFIR_NOTU);
  if (b.yol === 'grup') { s.kosullar.push(`Bakanlığın 27.3.2026 tarihli yazısındaki örnek (6/e) beyanın geldiği ülkeye dönüşü doğrular; gruptaki başka ülkeye ihracat için doğrudan örnek yok. ${g.beyanUlke} beyanıyla ${g.varis} ihracatını idareden doğrula.`);
    return bitir('sart', 'Yönetmeliğe göre doğmaz, idareden doğrula', `Yönetmelik ${g.beyanUlke} ile ${g.varis} ülkelerini bu hesapta tek taraf sayar (PEM m.10/4). Buna göre tam kümülasyonla menşe kazanan üründe yasak uygulanmaz (PEM m.18/4).`, 'Tek taraf sayılan ülke'); }
  return bitir('yok', 'TEV doğmaz', b.yol === 'genis' ? `${g.varis}, başka bir PEM ülkesindeki işlemi de Türkiye’de yapılmış saymayı kabul etti (PEM m.10/5). Tam kümülasyonla menşe kazanan üründe yasak uygulanmaz (PEM m.18/4).`
    : 'Varış ülkesinde yapılan ön işlem Türkiye’de yapılmış sayılır (PEM m.10/4). Tam kümülasyonla menşe kazanan üründe yasak uygulanmaz (PEM m.18/4).', 'Tam kümülasyon');
}
function tamKumulMetni(varis) {
  if (TAM_GENIS.ulkeler.includes(varis)) return `Girdi bir PEM ülkesinde işlem görüp tedarikçi beyanıyla geldiyse, o ülke ile Türkiye ve ${varis} arasında yeni kurallar uygulanıyorsa ve ürün bu işlemlerin toplamıyla menşe kazandıysa TEV doğmaz (PEM m.10/5).`;
  return 'Girdi varış ülkesinde ön işlem görüp oradan tedarikçi beyanıyla geldiyse ve ürün iki ülkedeki işlemin toplamıyla menşe kazandıysa TEV doğmaz (PEM m.10/4).' + (TEK_ULKE.includes(varis) ? ` ${TEK_ULKE.filter(u => u !== varis).join(', ')} bu hesapta ${varis} ile tek taraf sayılır.` : '');
}

// ---------- Tablolar ----------
const GRUPLAR = ['Avrupa Birliği', ...Object.keys(MATRIS_KODU), 'Birleşik Krallık', 'Güney Kore', 'Singapur', 'Malezya', 'Şili', 'Morityus', 'Venezuela', 'Birleşik Arap Emirlikleri', 'Katar', 'Maldivler'];
/** Seçilen varış, belge ve ürün için girdi menşeine göre sonuç; aynı sonucu verenler tek satırda toplanır. */
export function girdiTablosu(g) {
  const satir = new Map();
  for (const mense of [...GRUPLAR, 'Diğer ülkeler']) {
    const r = tevSonuc({ ...g, mense: mense === 'Diğer ülkeler' ? 'Çin' : mense, girdiBelge: null }); if (r.eksik) return [];
    const k = r.durum + '|' + r.kisa; if (!satir.has(k)) satir.set(k, { durum: r.durum, kisa: r.kisa, ulkeler: [] });
    satir.get(k).ulkeler.push(mense === 'Diğer ülkeler' ? 'Anlaşması olmayan ülkeler (ör. Çin, Hindistan)' : mense);
  }
  return [...satir.values()];
}
/** Bütün varışlar, girdi anlaşması olmayan bir ülkeden: 50-63 dışı ve 50-63. fasıl sonucu, kuralların kontrol edildiği gün itibarıyla. Ülkenin kendi anlaşması esas alınır (D-8 ve TPS-OIC ayrıca yazılmaz). */
export function varisTablosu(liste, tarih = KONTROL) {
  return liste.flatMap(varis => { const y = varisYollari(varis), ilk = y[0]?.anlasma;
    return y.filter(k => k.anlasma === ilk).map(yol => { const d = tekstil => { const { durum, kisa } = tevSonuc({ varis, belge: yol.belge, mense: 'Çin', tekstil, tarih }); return { durum, kisa }; }; return { varis, yol, diger: d(false), tekstil: d(true) }; }); });
}
export const VARISLAR = GRUPLAR;
