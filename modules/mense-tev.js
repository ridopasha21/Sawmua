// Dahilde işlemeyle üretilen eşyanın ihracatında TEV doğar mı? Karar data/mense/tev.js kayıtlarından ve PEM Matrisinden çıkar; tutar hesaplanmaz.
// Tutar muayene-kontrol/#tev’dedir. Bilinmeyen cevap sonucu olumluya çevirmez: “bağlı” ya da “doğrulanmadı” kalır.
import { ulkeBul } from './mense.js';
import { caprazKontrol, ulkeAnlasmalari } from './mense-rehber.js';
import { TEV_VARIS, MATRIS_KODU, TEK_ULKE, GECERLI } from '../data/mense/tev.js';

export const GIRDI_BELGE = { sifir: 'Tercihli belgeyle, vergisi %0', oranli: 'Tercihli belgeyle, vergisi %0’dan yüksek', yok: 'Tercihli belge yok' };
export const DURUM_ADI = { var: 'VAR', yok: 'YOK', sart: 'ŞARTA BAĞLI', celiski: 'KAYNAKLAR FARKLI', belirsiz: 'DOĞRULANMADI' };
const EFTA = ['İsviçre', 'Lihtenştayn', 'İzlanda', 'Norveç'];
const gun = iso => iso.split('-').reverse().map(Number).join('.');
const abMi = ad => ad === 'Avrupa Birliği' || Boolean(ulkeBul(ad)?.gruplar.includes('AB'));
/** Girdinin ülkesine Türkiye’nin tanıdığı bir indirim var mı (gümrük birliği, anlaşma ya da tek taraflı)? */
const tercihliMi = ad => abMi(ad) || ulkeAnlasmalari(ad).length > 0;
const kod = ad => abMi(ad) ? 'EU' : MATRIS_KODU[ad] ?? null;

/** Varış ülkesine tercihli belgeyle ihracatın yolları. Ülkede birden çok anlaşma varsa (ör. İran: TTA ve D-8) hepsi döner. */
export function varisYollari(ad) {
  if (!ad) return [];
  return (abMi(ad) ? ['ab'] : ulkeAnlasmalari(ad).filter(a => !a.yalnizIthalat).map(a => a.id)).flatMap(id => (TEV_VARIS[id] ?? []).map(k => ({ ...k, anlasma: id })));
}
/** Tekstil sorusu yalnız yasağı 50-63. fasılla sınırlı yollarda sonucu değiştirir. */
export const fasilSorulur = yol => yol?.yasak === 'pem';
/** Kümülasyon sorusu: PEM 2012 (her üründe) ve Barselona ülkelerinde 50-63. fasıl. */
export const kumulSorulur = (yol, tekstil) => yol?.yasak === 'pem2012' || Boolean(yol?.ikiliIstisna && tekstil);

/** Girdi ülkesi, Türkiye ve varış ülkesi arasında yolun kural takımıyla kümülasyon kurulur mu? true | false | null (matriste yok) */
export function kumulKurulur(mense, varis, yasak) {
  const a = kod(mense), v = kod(varis);
  if (!a || !v) return mense === 'Ukrayna' || varis === 'Ukrayna' ? null : false;
  if (a === v) return true;
  const r = caprazKontrol({ girdiler: [a], uretici: 'TR', varis: v });
  return (r.kurallar ?? []).includes(yasak === 'pem2012' ? '2012' : '2023');
}

/**
 * g: { mense, varis, belge (yol.belge ya da 'yok'), tekstil: true|false|null, girdiBelge: 'sifir'|'oranli'|'yok'|null, kumul: true|false|null, tarih:'YYYY-MM-DD' }
 * Dönen: { eksik } ya da { durum, baslik, kisa, neden, kosullar:[], istisnalar:[], uyarilar:[], dayanak:[], yonetmelik, yol, abOran }
 */
export function tevSonuc(g) {
  if (!g.varis) return { eksik: 'Eşyanın gideceği ülkeyi seç.' };
  if (!g.mense) return { eksik: 'Girdinin menşe ülkesini seç.' };
  const s = { durum: 'yok', baslik: '', kisa: '', neden: '', kosullar: [], istisnalar: [], uyarilar: [], dayanak: [], yonetmelik: null, yol: null, abOran: false };
  const bitir = (durum, baslik, neden, kisa = '') => Object.assign(s, { durum, baslik, neden, kisa });
  if (g.varis === 'İsrail' || g.mense === 'İsrail') return bitir('belirsiz', 'İsrail bu tabloda değerlendirilmez', 'Bakanlığın açıklamasına göre İsrail ile ticaret 2.5.2024’ten beri durdurulmuştur.', 'Ticaret durduruldu');
  const yollar = varisYollari(g.varis);
  if (!yollar.length || g.belge === 'yok') {
    s.dayanak = ['kanun:m.194', 'dir:m.33'];
    return bitir('yok', 'TEV doğmaz', yollar.length ? 'TEV, karşı ülkede indirim sağlayan A.TR ya da menşe belgesi düzenlendiği için istenir. Bu ihracatta böyle bir belge yok.' : 'Türkiye’nin bu ülkeye ihracatta indirim sağlayan bir anlaşma kaydı yok; tercihli belge düzenlenmez.', 'Tercihli belge yok');
  }
  const y = yollar.find(k => k.belge === g.belge) ?? (yollar.length === 1 ? yollar[0] : null);
  if (!y) return { eksik: 'İhracatta düzenlenen belgeyi seç.' };
  s.yol = y; s.dayanak = [...y.dayanak]; s.yonetmelik = y.yonetmelik ?? null;
  if (y.bilgi) s.uyarilar.push(y.bilgi);
  if (g.tarih && g.tarih > GECERLI) s.uyarilar.push(`Kurallar ${gun(GECERLI)} tarihine kadar kontrol edildi. Seçtiğin tarih daha sonra: yeni yönetmelik, yazı ya da PEM Matrisi çıkıp çıkmadığına bak.`);

  // Tarih: ülke yeni kurallara geçmeden önceki ihracat
  if (g.tarih && y.basla && g.tarih < y.basla) return bitir('belirsiz', 'Bu tarih için sonuç verilmiyor', `Buradaki kural ${gun(y.basla)} tarihinden beri geçerli. Daha önceki ihracatta o günkü menşe kuralına bak.`, 'Eski tarih');
  if (y.yasak === 'yok') return bitir('yok', 'TEV doğmaz', 'Bu anlaşmanın menşe yönetmeliğinde geri ödeme yasağı maddesi yok. Girdinin menşei sonucu değiştirmez.' + (y.teyit ? '' : ' Bakanlığın bu ülke için ayrı bir TEV açıklaması bulunamadı; sonuç yönetmeliğin metninden çıkarıldı.'), 'Yasak yok');
  if (y.gecis && g.tarih && g.tarih <= y.gecis[1]) s.uyarilar.push(`${gun(y.gecis[0])} ile ${gun(y.gecis[1])} arasındaki ihracatta EUR.1’de “REVISED RULES” ibaresi yoksa eski kural uygulanır; o durumda bu sonucu kullanma.`);
  if (y.celiski && !(y.celiskiYalniz === 'tekstildisi' && g.tekstil)) s.uyarilar.push(y.celiski);
  if (y.yasak === 'pem') {
    if (g.tekstil == null) return bitir('sart', 'Ürünün faslına bağlı', 'Yasak yalnız 50-63. fasıldaki ürünlerde var. İhraç edilen ürünün faslını seç.', 'Fasla bağlı');
    if (!g.tekstil) return bitir('yok', 'TEV doğmaz', 'Geri ödeme yasağı yalnız 50-63. fasıldaki ürünlerde kaldı; bu ürün o fasıllarda değil. Girdinin menşei sonucu değiştirmez.', '50-63 dışı');
  }

  // Bu noktadan sonra yasak uygulanabilir: girdi “menşeli” sayılıyor mu, sayılmıyorsa ödenecek oranı var mı?
  const kendi = abMi(g.varis) ? abMi(g.mense) : g.mense === g.varis || (EFTA.includes(g.varis) && EFTA.includes(g.mense) && kod(g.mense) === kod(g.varis));
  if (y.yasak === 'atr') return atr(g, s, kendi, bitir);

  temel(g, s, y, kendi, bitir);
  return kumulSorulur(y, g.tekstil) ? kumulsuz(g, s, y, bitir) : s;
}

function temel(g, s, y, kendi, bitir) {
  if (kendi) return menseli(g, s, bitir, 'Girdi, ürünün gideceği ülkenin kendi menşeli. İkili kümülasyonla menşeli sayılır; yasak yalnız menşeli olmayan girdiyi kapsar.', 'Belgeli ise yok');
  const kumul = y.yasak === 'genel' ? false : kumulKurulur(g.mense, g.varis, y.yasak);
  if (kumul) return menseli(g, s, bitir, 'Girdinin ülkesi, Türkiye ve varış ülkesi arasında aynı kural takımı uygulanıyor. Çapraz kümülasyonla girdi menşeli sayılır; yasak yalnız menşeli olmayan girdiyi kapsar.', 'Kümülasyon varsa yok', true);
  if (y.abKumul && abMi(g.mense)) { s.kosullar.push('AB menşeli girdi, yönetmelikteki şartlar sağlanırsa Şili ile ticarette menşeli sayılabilir (6. maddenin 4-6. fıkraları).'); s.uyarilar.push('AB ile bu kümülasyonun fiilen işlediğini gösteren bir duyuru bulunamadı; idareden doğrula.'); }
  if (kumul === null) s.kosullar.push('Ukrayna 20.5.2026 tarihli PEM Matrisinde yok: çapraz kümülasyon kurulmuş sayma.');
  if (y.yasak === 'pem') tamKumul(g, s);
  if (y.kapsam) s.uyarilar.push('Yasak yalnız anlaşmanın uygulandığı türden girdiler için geçerlidir (aynı maddenin 5. fıkrası).');
  return oran(g, s, tercihliMi(g.mense), bitir, 'Girdi menşeli sayılmıyor ve bu ihracatta geri ödeme yasağı var.');
}
/** Ürün başka ülke girdisiyle kümülasyon yapılmadan menşe kazandıysa: PEM 2012 m.17/7, PEM m.18/5. */
function kumulsuz(g, s, y, bitir) {
  if (s.durum === 'yok') return s;
  const eski = y.yasak === 'pem2012', madde = eski ? 'PEM 2012 m.17/7' : 'PEM m.18/5';
  if (g.kumul == null) {
    s.kosullar.push(`Ürün başka ülke girdisiyle kümülasyon yapılmadan Türk menşei kazandıysa ayrı kural var (${madde}). Belgedeki kümülasyon kaydına bak ve soruyu cevapla.`);
    return s.durum === 'var' ? bitir('sart', 'Kümülasyon yapılıp yapılmadığına bağlı', s.neden, 'Kümülasyona bağlı') : s;
  }
  if (g.kumul) return s;
  if (eski && !y.tahsilat) { s.kosullar = []; return bitir('yok', 'TEV doğmaz', `Ürün başka ülke girdisiyle kümülasyon yapılmadan Türk menşei kazandığı için yasak uygulanmaz (${madde}).`, 'Kümülasyonsuz'); }
  const fark = eski ? `Yönetmelik, kümülasyonsuz menşe kazanan üründe yasağı uygulamıyor (${madde}). Bakanlığın 27.3.2026 tarihli yazısı ise Mısır’a EUR-MED ile ihracatta TEV tahsilatının süreceğini yazıyor, bu istisnayı anmıyor.`
    : `Yönetmelik, kümülasyonsuz menşe kazanan üründe bu ülkeyle ikili ticarette yasağı uygulamıyor (${madde}). Bakanlığın 27.3.2026 tarihli yazısı ise 50-63. fasılda genel kuralın TEV olduğunu yazıyor, bu istisnayı anmıyor.`;
  if (s.durum !== 'var') { s.uyarilar.push(fark); return s; }
  s.kosullar = [];
  return bitir('celiski', 'Kaynaklar farklı: idareye sor', fark, 'Yönetmelik ile yazı farklı');
}

function menseli(g, s, bitir, neden, kisa, capraz = false) {
  if (capraz) s.kosullar.push('Girdi geçerli menşe belgesiyle, AB’den A.TR ile geldiyse tedarikçi beyanıyla gösterilmeli.', 'Belgede kümülasyon kaydı ve ülke adı aranır; EFTA ülkeleri ve Bosna-Hersek ibareyi aramaz.');
  else s.kosullar.push('Girdi o ülkenin menşe belgesiyle ithal edilmiş olmalı.');
  if (g.girdiBelge === 'yok') { s.kosullar = []; return bitir('var', 'TEV doğar', 'Girdinin menşei belgeyle gösterilmediği için menşeli sayılmaz; vergisi ihracatta ödenir.', 'Belgesiz girdi'); }
  if (g.girdiBelge) return bitir('yok', 'TEV doğmaz', neden, kisa);
  return bitir('sart', 'Girdinin belgesine bağlı', neden + ' Belgesi yoksa TEV doğar.', kisa);
}
/** Yükümlülük var; tutar girdinin ihracat tescil tarihindeki oranından çıkar (GK m.194/3, DİR Tebliği m.33/7). */
function oran(g, s, tercihli, bitir, neden) {
  if (!tercihli) { if (!s.abOran) s.kosullar.push('Tutar, girdinin ihracat beyannamesi tescil tarihindeki gümrük vergisi oranından hesaplanır (DİR Tebliği m.33/7). Oran %0 ise ödenecek vergi çıkmaz.'); return bitir('var', 'TEV doğar', neden + ' Girdinin ülkesiyle indirim sağlayan bir anlaşma kaydı da yok.', 'Üçüncü ülke girdisi'); }
  s.dayanak.push('kanun:m.194', 'dir:m.33');
  if (g.girdiBelge !== 'yok') s.uyarilar.push('Oranı %0 olan girdinin sonucu hesap kuralından çıkarıldı; Bakanlığın bunu ülke ülke yazan bir açıklaması bulunamadı.');
  if (g.girdiBelge === 'sifir') return bitir('yok', 'Ödenecek TEV çıkmaz', 'Girdi menşeli sayılmasa da vergisi, ülkesine uygulanan orandan hesaplanır; tercihli belgesiyle bu oran %0’dır ' + (s.abOran ? '(3350 sayılı Karar m.9/5).' : '(GK m.194/3, DİR Tebliği m.33/7).'), 'Belgeli ve %0');
  if (g.girdiBelge) return bitir('var', 'TEV doğar', neden + (g.girdiBelge === 'yok' ? ' Tercihli belge olmadığı için indirimli oran da kullanılamaz.' : ' Vergi, tercihli orandan hesaplanır.'), g.girdiBelge === 'yok' ? 'Belgesiz girdi' : 'Oranı %0’dan yüksek');
  s.kosullar.push('Girdi tercihli belgeyle geldiyse ve tarifedeki oranı %0 ise ödenecek vergi çıkmaz.', 'Belgesi yoksa ya da oranı %0’dan yüksekse TEV doğar.');
  return bitir('sart', 'Girdinin belgesine ve oranına bağlı', neden + ' Yine de girdinin ülkesiyle bir anlaşma ya da tek taraflı indirim var.', 'Belgeli ve %0 ise yok');
}
function atr(g, s, kendi, bitir) {
  s.uyarilar.push('İşlenmiş tarım ürününde tarım girdisi için ayrı kural var (DİR Tebliği m.33/2). Harp araç ve gereçlerinde TEV aranmaz (m.33/9).');
  if (kendi) {
    if (g.girdiBelge && g.girdiBelge !== 'yok') return bitir('yok', 'TEV doğmaz', 'AB menşeli girdi üçüncü ülke girdisi değildir (DİR Tebliği m.33/1).', 'AB girdisi');
    s.kosullar.push('AB’den geldiğini A.TR, AB menşeli olduğunu dosyadaki belge gösterir. AB’den gelen üçüncü ülke menşeli eşya A.TR ile serbest dolaşımdaysa vergisi zaten ödenmiştir.');
    return bitir('sart', 'Girdinin belgesine bağlı', 'AB menşeli girdi üçüncü ülke girdisi değildir. Menşei ya da serbest dolaşımda olduğu gösterilemiyorsa vergisi sorulur.', 'A.TR’li ise yok');
  }
  s.abOran = true;
  s.kosullar.push('TEV’in oranı, Türkiye’nin bu ülke ve eşyaya uyguladığı oran ile AB’nin en düşük oranından düşük olanıdır (3350 sayılı Karar m.9/5). İkisinden biri %0 ise ödenecek vergi çıkmaz.', 'İlave gümrük vergisi hesaba katılmaz (3351 sayılı Karar m.4).');
  return oran(g, s, tercihliMi(g.mense), bitir, 'A.TR serbest dolaşımı gösterir; AB dışındaki ülke menşeli girdinin vergisi ihracatta ödenir.');
}
function tamKumul(g, s) {
  s.istisnalar.push(EFTA.includes(g.varis)
    ? 'Girdi bir PEM ülkesinde de işlem gördüyse, Türkiye’ye tedarikçi beyanıyla geldiyse ve ürün bu iki işlemin toplamıyla menşe kazandıysa EFTA’ya ihracatta TEV doğmaz.'
    : TEK_ULKE.includes(g.varis) ? `Girdi ${g.varis} içinde ya da ${TEK_ULKE.filter(u => u !== g.varis).join(', ')} ülkelerinde işlem gördüyse, tedarikçi beyanıyla geldiyse ve ürün o beyanı veren ülkeye gidiyorsa TEV doğmaz.`
      : 'Girdi varış ülkesinde ön işlem gördüyse, oradan tedarikçi beyanıyla geldiyse ve ürün iki ülkedeki işlemin toplamıyla menşe kazandıysa TEV doğmaz.');
  s.dayanak.push('pem:m.10', 'pem:m.21');
}

// ---------- Tablolar ----------
const GRUPLAR = ['Avrupa Birliği', ...Object.keys(MATRIS_KODU), 'Ukrayna', 'Birleşik Krallık', 'Güney Kore', 'Singapur', 'Malezya', 'Şili', 'Morityus', 'Venezuela', 'Birleşik Arap Emirlikleri', 'Katar', 'Maldivler'];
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
/** Bütün varışlar, girdi anlaşması olmayan bir ülkeden: 50-63 dışı ve 50-63. fasıl sonucu. Ülkenin kendi anlaşması esas alınır (D-8 ve TPS-OIC ayrıca yazılmaz). */
export function varisTablosu(liste) {
  return liste.flatMap(varis => { const y = varisYollari(varis), ilk = y[0]?.anlasma;
    return y.filter(k => k.anlasma === ilk).map(yol => { const d = tekstil => { const { durum, kisa } = tevSonuc({ varis, belge: yol.belge, mense: 'Çin', tekstil }); return { durum, kisa }; }; return { varis, yol, diger: d(false), tekstil: d(true) }; }); });
}
export const VARISLAR = GRUPLAR;
