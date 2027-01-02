// Menşe rehberi: hangi belge gerekir, belge süresi, çapraz kümülasyon denetimi ve menşe oranı hesabı.
// Ülkeye göre vergi sütunları modules/mense.js’tedir; burada yalnız belge ve menşe kuralı vardır. Bilinmeyen bilgi “bilinmiyor” kalır.
import { tarihliGruplar } from './ulke-gruplari.js';
import { ULKELER, ulkeBul } from './mense.js';
import { ANLASMALAR, KURALLAR, MATRIS_ULKE, anlasmaBul, digerKural, matrisBelirsiz, matrisHarf, matrisKural } from '../data/mense/anlasmalar.js';
import { BELGE_ADI } from '../data/mense/belgeler.js';
import { DUZENLEMELER, KATMANLAR } from '../data/mense/mevzuat.js';

// ---------- 1. Ülke ve anlaşma ----------
export const ULKE_ADLARI = [...ULKELER.map(u => u.ad), 'Maldivler'].sort((a, b) => a.localeCompare(b, 'tr'));

/** Ülkeye uygulanabilecek anlaşmalar, önce karşılıklı anlaşma, sonra çok taraflı ve tek taraflı sistemler. */
export function ulkeAnlasmalari(ad, tarih) {
  const g = tarihliGruplar(ulkeBul(ad), tarih);
  if (g.includes('AB')) return [anlasmaBul('ab')];
  const out = ANLASMALAR.filter(a => a.ulkeler.includes(ad));
  if (g.includes('D-8')) out.push(anlasmaBul('d8'));
  if (g.includes('TPS-OIC')) out.push(anlasmaBul('tps'));
  if (['EAGÜ', 'ÖTDÜ', 'GYÜ'].some(x => g.includes(x))) out.push(anlasmaBul('gts'));
  return out;
}

// ---------- 2. Belge süresi ----------
const gunSayi = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const bugun = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
/** Tarihe ay ekler; ayın son günü taşarsa o ayın son gününe iner (31.8 + 6 ay = 28.2). */
export function ayEkle(iso, ay) {
  const [y, m, d] = iso.split('-').map(Number), t = m - 1 + ay, yil = y + Math.floor(t / 12), a = ((t % 12) + 12) % 12;
  return new Date(Date.UTC(yil, a, Math.min(d, new Date(Date.UTC(yil, a + 1, 0)).getUTCDate()))).toISOString().slice(0, 10);
}
/** { son, kalan, gecti }: ibraz günü verilmezse bugünle karşılaştırmak çağırana aittir. */
export function belgeSuresi(duzenleme, ay, ibraz) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(duzenleme ?? '') || !ay || !/^\d{4}-\d{2}-\d{2}$/.test(ibraz ?? '')) return null;
  const son = ayEkle(duzenleme, ay), kalan = gunSayi(son) - gunSayi(ibraz);
  return { son, kalan, gecti: kalan < 0, once: ibraz < duzenleme };
}

// ---------- 3. Hangi belge? ----------
export const ESYA = { sanayi: 'Sanayi ürünü', islenmis: 'İşlenmiş tarım ürünü', tarim: 'Tarım ürünü', akct: 'AKÇT ürünü (kömür, çelik)' };

/**
 * g: { yon:'ithalat'|'ihracat', ulke, esya, kiymet (Avro), nitelik:'ticari'|'paket'|'yolcu', onlem:'yok'|'var'|'buulke'|null, coklu:true|false|null, tarih:'YYYY-MM-DD' (yoksa bugün) }
 * Dönen: { baslik, durum, belgeler:[{ad, not, dayanak}], adimlar:[], uyarilar:[], anlasmalar:[], dayanak:[] }
 */
export function belgeRehberi(g) {
  const s = { baslik: '', durum: 'istisna', belgeler: [], adimlar: [], uyarilar: [], anlasmalar: ulkeAnlasmalari(g.ulke, g.tarih), dayanak: [] };
  const ith = g.yon !== 'ihracat', ticari = !g.nitelik || g.nitelik === 'ticari', k = g.kiymet;
  const ekle = (ad, not, ...dayanak) => s.belgeler.push({ ad, not, dayanak });
  if (!ith) s.anlasmalar = s.anlasmalar.filter(a => !a.yalnizIthalat);
  const a = s.anlasmalar[0] ?? null;
  // 3a. İndirimli vergi için belge
  if (a?.id === 'ab') {
    if (g.esya === 'tarim' || g.esya === 'akct') {
      ekle('EUR.1 Dolaşım Belgesi veya menşe beyanı', `${ESYA[g.esya]} A.TR kapsamında değildir; indirim için eşyanın AB veya Türkiye menşeli olduğu gösterilir. Menşe beyanını 6.000 Avro’ya kadar her ihracatçı, üstünde onaylanmış ihracatçı yazar. Belge on ay geçerlidir.`, 'pem:m.19', 'pem:m.20', 'gbk:m.33');
      s.baslik = 'Menşe belgesi: EUR.1 veya menşe beyanı';
    } else if (g.esya) { ekle(BELGE_ADI.atr, 'Eşyanın serbest dolaşımda olduğunu gösterir; menşeini göstermez. Dört ay içinde ibraz edilir.', 'gbk:m.4', 'gbk:m.5', 'gbk:m.18'); s.baslik = 'A.TR Dolaşım Belgesi'; }
    else { s.baslik = 'Önce eşyanın türünü seç'; s.durum = 'eksik'; s.uyarilar.push('AB’de belge eşyanın türüne göre değişir: sanayi ve işlenmiş tarım ürününde A.TR, tarım ve AKÇT ürününde menşe belgesi.'); }
  } else if (a) {
    for (const x of s.anlasmalar) {
      if (x.id === 'gts' && g.esya === 'tarim') { s.uyarilar.push('GTS indirimi I sayılı (tarım) listede uygulanmaz.'); continue; }
      ekle(x.belgeler.map(b => BELGE_ADI[b]).join(' veya '), `${x.ad}. ${x.ay} ay geçerli.${beyanNotu(x, k)}`, x.gecerlilik, ...(x.beyanRef ? [x.beyanRef] : []));
    }
    s.baslik = s.belgeler.length ? 'İndirimli vergi için: ' + s.belgeler[0].ad : 'İndirim sağlayan belge yok';
  } else if (g.ulke) s.baslik = ith ? 'Bu ülkeyle indirim sağlayan anlaşma kaydı yok' : 'Zorunlu menşe belgesi yok';
  else { s.baslik = 'Ülkeyi seç'; s.durum = 'eksik'; return s; }

  // 3b. Ticari olmayan küçük gönderi ve yolcu eşyası
  const sinir = { paket: 500, yolcu: 1200 }[g.nitelik];
  if (a && sinir && ith) {
    const kisi = g.nitelik === 'paket' ? 'Kişiden kişiye küçük pakette' : 'Yolcunun kişisel eşyasında';
    if (a.id === 'ab' && !['tarim', 'akct'].includes(g.esya)) s.adimlar.push(g.nitelik === 'yolcu' ? 'Yolcunun zati ve kişisel eşyasında A.TR aranmaz.' : 'Postayla gelen gönderide sarı etiket yoksa A.TR aranmaz. Sarı etiket, eşyanın serbest dolaşımda olmadığını gösterir. Posta dışındaki taşımada A.TR gerekir.'), s.dayanak.push(g.nitelik === 'yolcu' ? 'gbk:m.34' : 'gbk:m.35');
    else if (a.kural === 'pem' || a.id === 'ab') { s.dayanak.push('pem:m.38'); s.adimlar.push(k == null ? `${kisi} ${sinir.toLocaleString('tr-TR')} Avro’ya kadar menşe belgesi aranmaz; kıymeti yaz.` : k <= sinir ? `${kisi} kıymet ${sinir.toLocaleString('tr-TR')} Avro’yu geçmediği için menşe belgesi aranmaz; menşeinden şüphe edilmemesi ve ticari olmaması gerekir.` : `Kıymet ${sinir.toLocaleString('tr-TR')} Avro’yu geçiyor: belgesiz indirim yok, menşe belgesi gerekir.`); }
    else s.adimlar.push('Bu anlaşmanın yönetmeliğindeki “ticari mahiyette olmayan eşya” maddesinden belgesiz sınırı kontrol et.');
  }

  // 3c. Menşe şahadetnamesi
  if (ith) {
    if (!ticari && k != null && k <= 430) { s.adimlar.push('Ticari olmayan ve CIF kıymeti 430 Avro’yu geçmeyen eşyada menşe şahadetnamesi de aranmaz.'); s.dayanak.push('yonetmelik:m.39'); }
    else if (g.onlem === 'yok') s.adimlar.push('Menşe esaslı önlem, ilave gümrük vergisi veya ek mali yükümlülük yoksa menşe şahadetnamesi aranmaz.'), s.dayanak.push('yonetmelik:m.38');
    else if (g.onlem === 'buulke' || g.onlem === 'var') sahadet(s, g, a, ekle);
    else s.uyarilar.push('Eşyada damping, korunma, ilave gümrük vergisi veya ek mali yükümlülük olup olmadığını Araştırma’dan GTİP ile kontrol et; varsa menşe şahadetnamesi gündeme gelir.');
    if (a) s.adimlar.push('Belge beyanname ekinde yoksa vergi indirimsiz ve kesin olarak alınır. Belge geçerlilik süresinde getirilirse fark, verginin tebliğinden itibaren bir yıl içinde yapılan başvuruyla geri istenebilir.'), s.dayanak.push(a.id === 'ab' && !['tarim', 'akct'].includes(g.esya) ? 'gbk:m.27' : 'pem:m.33', 'kanun:m.214', 't10:m.6');
    if (s.durum !== 'eksik') s.durum = s.belgeler.length ? 'uygun' : 'istisna';
  } else {
    if (a?.id === 'ab' && !['tarim', 'akct'].includes(g.esya)) s.adimlar.push('Eşyanın Türkiye’de serbest dolaşımda olması gerekir. Girdiler vergisiz (dahilde işleme) geldiyse önce telafi edici vergi yönünü kontrol et.'), s.dayanak.push('gbk:m.3');
    else if (a) s.adimlar.push('Belge ancak eşya o anlaşmaya göre Türk menşeliyse düzenlenir. Yabancı girdi varsa “Menşe Hesabı” sekmesinden sonucu dene.', 'İhracatçı menşei gösteren fatura, üretim ve girdi kayıtlarını saklar; istendiğinde gösterir.'), s.dayanak.push('t10:m.9');
    if (ticari || !a) { ekle(BELGE_ADI.sahadet + ' (alıcı isterse)', 'İhracatta genel bir zorunluluk değildir; alıcının ülkesi ya da sözleşme isterse yetkili makamdan alınır. Vergi indirimi sağlamaz.', 'yonetmelik:m.42'); }
    if (s.durum !== 'eksik') s.durum = a ? 'uygun' : 'istisna';
  }
  // Anlaşma yürürlükte ama indirim henüz başlamadı: belge indirim sağlamaz.
  if (a?.indirimBasla && (g.tarih ?? bugun()) < a.indirimBasla) { s.baslik = `Vergi indirimi ${a.indirimBasla.split('-').reverse().map(Number).join('.')} tarihinde başlıyor`; s.durum = 'istisna'; s.uyarilar.unshift(`${a.ad}: bu tarihten önce tercihli menşe belgesi vergi indirimi sağlamaz.`); }
  if (a?.not) s.uyarilar.push(a.not);
  s.dayanak = [...new Set(s.dayanak)];
  return s;
}
function beyanNotu(x, k) {
  if (x.herIhracatci) return ' Beyanı kıymet sınırı olmadan her ihracatçı yazabilir.';
  if (x.yalnizOnayli) return ' Menşe beyanını yalnız onaylanmış ihracatçı yazabilir; diğerleri TR-UAE belgesi alır.';
  if (!x.esik) return '';
  const kim = x.id === 'gts' ? 'kayıtlı ihracatçı (REX)' : 'onaylanmış ihracatçı';
  if (x.esik === '6.000 Avro' && k != null) return k <= 6000 ? ' Kıymet 6.000 Avro’yu geçmiyor: beyanı her ihracatçı yazabilir.' : ` Kıymet 6.000 Avro’yu geçiyor: beyanı yalnız ${kim} yazabilir.`;
  return ` Beyanı ${x.esik} sınırına kadar her ihracatçı, üstünde ${kim} yazar.`;
}
function sahadet(s, g, a, ekle) {
  s.dayanak.push('yonetmelik:m.205', 'yonetmelik:m.38');
  if (g.coklu !== true && g.onlem === 'buulke') { s.adimlar.push('Eşyanın önlem uygulanan ülke menşeli olduğu beyan ediliyor: şahadetname aranmaz, önlem o ülkenin oranıyla uygulanır.', 'Birden fazla önlem ya da aynı düzenlemede ülkesine göre farklı oran varsa şahadetname yine aranır; getirilmezse en yüksek tutar alınır.'); return; }
  if (a && g.onlem !== 'buulke') {
    const atr = a.id === 'ab' && !['tarim', 'akct'].includes(g.esya);
    s.adimlar.push(atr ? 'A.TR ile AB’den gelen eşyada menşe şahadetnamesi aranmaz. Yine de menşe beyan edilir: AB veya Türk menşeli olmayan eşyada bazı ilave vergiler uygulanabilir.' : 'İndirimden yararlanmak için tercihli menşe belgesi ibraz edilirse ayrıca menşe şahadetnamesi aranmaz.');
    s.adimlar.push('Bu belge yoksa eşyanın önlem uygulanan ülke menşeli olmadığı ancak menşe şahadetnamesiyle gösterilir.');
  }
  ekle(BELGE_ADI.sahadet + (a && g.onlem !== 'buulke' ? ' (yukarıdaki belge yoksa)' : ''), g.onlem === 'buulke' ? 'Birden fazla önlem veya ülkeye ya da firmaya göre farklı oran olduğu için menşenin belgelenmesi gerekir; getirilmezse en yüksek tutar uygulanır.' : 'Eşyanın önlem uygulanan ülke menşeli olmadığını gösterir. İndirim sağlamaz.', 'yonetmelik:m.38', 'yonetmelik:m.40');
  s.adimlar.push('Şahadetname sonradan gelecekse bu beyannamede yazılır, fark nakit teminata bağlanır ve tescil tarihinden itibaren altı ay süre verilir. Mücbir sebeple en çok otuz gün uzar. Süre boş geçerse teminat gelir yazılır.');
}

// ---------- 4. Çapraz kümülasyon ----------
const ulkeAdi = k => MATRIS_ULKE.find(([x]) => x === k)?.[1] ?? k;
export const matrisUlkeAdi = ulkeAdi;
/**
 * Girdi ülkeleri, üretim ülkesi ve varış ülkesi arasında aynı kural takımının bütün ikililerde uygulanıp uygulanmadığı.
 * Dönen: { eksik } ya da { kurallar:['2023'], ciftler:[{a,b,harf,kurallar}], kopuk:[...], gecirgenlik }
 */
export function caprazKontrol({ girdiler = [], uretici, varis, fasil = null, tarih = null }) {
  const g = [...new Set(girdiler.filter(Boolean))];
  if (!g.length || !uretici || !varis) return { eksik: 'Girdinin menşeini, üretim ülkesini ve varış ülkesini seç.' };
  if (uretici === varis) return { eksik: 'Üretim ve varış ülkesi aynı olamaz.' };
  const zincir = [...new Set([...g, uretici, varis])], ciftler = [];
  zincir.forEach((a, i) => zincir.slice(i + 1).forEach(b => ciftler.push({ a, b, harf: matrisHarf(a, b, tarih), kurallar: matrisKural(a, b, tarih) })));
  const kurallar = ['2023', '2012'].filter(k => ciftler.every(c => c.kurallar.includes(k)));
  const kopuk = ciftler.filter(c => !c.kurallar.length);
  // Geçirgenlik (PEM m.58): girdi üretim ülkesine 2012 belgesiyle gelmiş, ürün 2023 kurallarıyla gidiyor; yalnız 1, 3, 16 (balık) ve 25-97. fasıllar.
  const f = fasil == null || fasil === '' ? null : Number(fasil);
  const gelis = c => (c.a === uretici && g.includes(c.b)) || (c.b === uretici && g.includes(c.a));   // girdi → üretim ayağı
  const gecirgenlik = !kurallar.length && ciftler.every(c => c.kurallar.includes('2023') || (gelis(c) && c.b !== varis && c.a !== varis && c.kurallar.includes('2012'))) ? (f == null ? 'fasil' : [1, 3, 16].includes(f) || (f >= 25 && f <= 97) ? 'olabilir' : 'yok') : null;
  // Bakanlık tablosunun teyit edilemeyen hücresi, öbür resmî tablodaki harfle okununca zincirin kuralını değiştiriyor mu?
  const supheli = ciftler.map(c => matrisBelirsiz(c.a, c.b, tarih)).filter(Boolean), diger = supheli.length ? ['2023', '2012'].filter(k => ciftler.every(c => digerKural(c.a, c.b, tarih).includes(k))) : kurallar;
  const belirsiz = diger.join() === kurallar.join() ? [] : supheli;
  // 1.1.2027 Türkiye PEM Matrisi, Ek-1 (s.7–8): bu dört zincir açıkça sayılmıyor.
  // Bu, yasak hükmü değildir; m.58’in genel koşulları ile Bakanlık listesinin farklılığı için teyit uyarısıdır.
  const efta = k => ['CH', 'IS', 'NO'].includes(k);
  const ek1Disi = (girdi) => (varis === 'TR' && ((efta(girdi) && uretici === 'UA') || (girdi === 'UA' && efta(uretici)))) ||
    (varis === 'EU' && ((girdi === 'EG' && uretici === 'MA') || (girdi === 'MA' && uretici === 'EG')));
  const gecirgenlikEk1Teyit = (!tarih || tarih >= '2027-01-01') && ['olabilir', 'fasil'].includes(gecirgenlik) && g.some(ek1Disi);
  return { kurallar, ciftler, kopuk, belirsiz, gecirgenlik, gecirgenlikEk1Teyit, yalnizIkili: zincir.length === 2, kural: KURALLAR[kurallar[0] === '2023' ? 'pem' : 'pem2012'] };
}

// ---------- 5. Menşe oranı ----------
const yuzde = (a, b) => a / b * 100;
/**
 * h: { anlasma, fabrika, menseliOlmayan, listeOrani (Ek II azami %, varsa), kuralDisi (liste koşulunu sağlamayan girdi), fasil, basit:true|false|null }
 * Dönen: { eksik } ya da { sonuc:'menseli'|'degil'|'belirsiz', oran, kontroller:[{ad, tamam:true|false|null, aciklama, dayanak}] }
 */
export function menseHesabi(h) {
  const a = anlasmaBul(h.anlasma); if (!a || (a.tolerans == null && a.azami == null)) return { eksik: 'Anlaşmayı seç.' };
  const F = h.fabrika, N = h.menseliOlmayan, fasil = h.fasil == null || h.fasil === '' ? null : Number(h.fasil);
  if (!(F > 0)) return { eksik: 'Fabrika çıkış fiyatını yaz.' };
  if (!(N >= 0)) return { eksik: 'Menşeli olmayan girdilerin toplam kıymetini yaz; yoksa 0 yaz.' };
  if (N > F) return { eksik: 'Menşeli olmayan girdi fabrika çıkış fiyatından büyük olamaz; rakamları kontrol et.' };
  const K = h.kuralDisi; if (K != null && !(K >= 0 && K <= N)) return { eksik: 'Liste koşulunu sağlamayan girdi, menşeli olmayan toplam girdinin içindedir; toplamı geçemez.' };
  const oran = yuzde(N, F), c = [], fmt = n => '%' + n.toLocaleString('tr-TR', { maximumFractionDigits: 2 });
  c.push({ ad: 'Yetersiz işlem', tamam: h.basit == null ? null : !h.basit, dayanak: a.kural === 'pem' ? 'pem:m.9' : null,
    aciklama: h.basit == null ? 'Yapılan işlem paketleme, etiketleme, basit montaj gibi yetersiz işlemlerden ibaret mi? Bunu yanıtla.' : h.basit ? 'İşlem yalnız yetersiz işlemlerden oluşuyor: oran tutsa bile menşe kazanılmaz.' : 'İşlem yetersiz işlemlerin ötesinde.' });
  if (a.azami != null) {
    let sinir = a.azami; if (a.id === 'ozbekistan' && h.ozel) sinir = 20;
    c.push({ ad: 'Azami yabancı girdi', tamam: oran <= sinir, dayanak: a.azamiRef, aciklama: `${fmt(oran)} yabancı girdi, sınır ${fmt(sinir)}.${a.azamiNot ? ' ' + a.azamiNot : ''}` });
  } else {
    const L = h.listeOrani;
    if (L != null) c.push({ ad: 'Listedeki azami oran', tamam: oran <= L, dayanak: a.kural === 'pem' ? 'pem:m.7' : a.toleransRef, aciklama: `${fmt(oran)} yabancı girdi, bu ürün için listedeki sınır ${fmt(L)}. Tolerans bu sınırı yükseltmez.` });
    if (fasil >= 50 && fasil <= 63) c.push({ ad: 'Tolerans', tamam: K === 0 ? true : null, dayanak: a.toleransRef, aciklama: K === 0 ? 'Bütün yabancı girdiler liste koşulunu sağlıyor; toleransa gerek yok.' : 'Dokuma ve giyim eşyasında genel tolerans kullanılmaz; yönetmelik ekindeki Not 6 ve 7’ye bak.' });
    else if (K != null) {
      const tarim = a.toleransTarim && fasil != null && (fasil === 2 || (fasil >= 4 && fasil <= 24)), t = tarim ? { agirlik: 15, agirlik15: 15, agirlik10: 10 }[a.toleransTarim] : a.tolerans;
      c.push(tarim && K > 0 ? { ad: 'Tolerans', tamam: null, dayanak: a.toleransRef, aciklama: `Bu fasılda tolerans kıymetten değil ağırlıktan hesaplanır: liste koşulunu sağlamayan girdi, ürünün ağırlığının ${fmt(t)}’ini geçmemeli. (Fasıl 16’daki işlenmiş balıkçılık ürünleri kıymet esasındadır.)` }
        : { ad: 'Tolerans', tamam: yuzde(K, F) <= a.tolerans, dayanak: a.toleransRef, aciklama: K === 0 ? 'Bütün yabancı girdiler liste koşulunu sağlıyor; toleransa gerek yok.' : `Liste koşulunu sağlamayan girdi ${fmt(yuzde(K, F))}, tolerans ${fmt(a.tolerans)}.` });
    } else c.push({ ad: 'Liste koşulu', tamam: null, dayanak: a.toleransRef, aciklama: 'Yabancı girdilerden kaç liralığı ürünün liste koşulunu sağlamıyor? Koşul pozisyon değişikliğiyse, ürünle aynı pozisyondaki girdiyi yaz; hepsi sağlıyorsa 0 yaz.' });
  }
  return { anlasma: a, oran, kontroller: c, sonuc: c.some(x => x.tamam === false) ? 'degil' : c.some(x => x.tamam == null) ? 'belirsiz' : 'menseli' };
}

/** PEM m.10/2: üretim ülkesinde yalnız yetersiz işlem yapıldıysa ürün hangi ülkenin menşeini alır? girdiler: [{ ulke, kiymet }] (menşeli girdiler) */
export function katmaDeger({ fabrika, uretici, girdiler = [] }) {
  const t = new Map(); for (const g of girdiler) if (g.ulke && g.kiymet > 0 && g.ulke !== uretici) t.set(g.ulke, (t.get(g.ulke) ?? 0) + g.kiymet);
  if (!(fabrika > 0) || !uretici || !t.size) return { eksik: 'Üretim ülkesini, fabrika çıkış fiyatını ve en az bir ortak ülke girdisini yaz.' };
  const toplam = [...t.values()].reduce((x, y) => x + y, 0), deger = fabrika - toplam;
  if (deger < 0) return { eksik: 'Girdilerin toplamı fabrika çıkış fiyatını geçiyor; rakamları kontrol et.' };
  const [enUlke, enDeger] = [...t].sort((x, y) => y[1] - x[1])[0], esit = [...t.values()].filter(v => v === enDeger).length > 1;
  const durum = deger > toplam ? 'uretici' : deger > enDeger ? 'yorum' : 'girdi';
  return { deger, toplam, enUlke, enDeger, esit, durum, mense: durum === 'uretici' ? uretici : durum === 'girdi' && !esit ? enUlke : null };
}

// ---------- 6. Mevzuat, atıf ve arama ----------
export function maddeBul(ref) {
  const [did, no] = String(ref).split(':'), d = DUZENLEMELER.find(x => x.id === did); if (!d) return null;
  const ana = no?.replace(/^(m\.\d+).*/, '$1');
  return { duzenleme: d, madde: d.maddeler.find(m => m.no === no) ?? d.maddeler.find(m => m.no === (ana ?? 'Genel')) ?? null, katman: KATMANLAR.find(k => k.id === d.katman) };
}
const NO = '\\d{1,3}(?:\\/\\d{1,2}(?:-[a-zçğıöşü])?|\\/[a-zçğıöşü])?(?![\\d/\\p{L}])';
const BELGE = [['kanun', '(?:GK|Gümrük Kanunu) m\\.'], ['yonetmelik', '(?:GY|Gümrük Yönetmeliği) m\\.'], ['gbk', '2006\\/10895 m\\.'], ['pem2012', 'PEM 2012 m\\.'], ['pem', 'PEM m\\.'], ['t10', 'Seri 10 m\\.'], ['dir', 'DİR Tebliği m\\.'], ['irk', '3350 sayılı Karar m\\.'], ['igvk', '3351 sayılı Karar m\\.'], ['gts', 'GTS m\\.'], [null, '(?<![\\p{L}\\d])m\\.']];
const DESEN = new RegExp('(?:' + BELGE.map(([, k]) => '(' + k + ')').join('|') + ')(' + NO + ')((?:(?:, |[–-])(?:m\\.)?' + NO + ')*)', 'gu');
/** Metindeki “PEM m.32”, “GY m.205/4”, “2006/10895 m.14” atıflarını ayırır: [{ metin }, { metin, ref }]. Belgesi yazılmayan “m.8” önce anılan belgeye bağlanır. */
export function atifParcala(metin, belge = null) {
  metin = String(metin ?? ''); const out = []; let son = 0; const duz = t => { if (t) out.push({ metin: t }); };
  for (const m of metin.matchAll(DESEN)) {
    const n = BELGE.length, i = BELGE.findIndex((_, j) => m[1 + j] !== undefined), b = BELGE[i][0] ?? belge; if (!b) continue;
    belge = b; duz(metin.slice(son, m.index)); out.push({ metin: m[1 + i] + m[n + 1], ref: b + ':m.' + m[n + 1] });
    for (const e of (m[n + 2] ?? '').matchAll(new RegExp('(, |[–-])((?:m\\.)?)(' + NO + ')', 'gu'))) { duz(e[1]); out.push({ metin: e[2] + e[3], ref: b + ':m.' + e[3] }); }
    son = m.index + m[0].length;
  }
  duz(metin.slice(son)); return out;
}

export const katla = s => String(s ?? '').toLocaleLowerCase('tr-TR').replace(/[’'`]/g, ' ').replace(/a\.tr/g, 'atr').replace(/eur\.1/g, 'eur1').replace(/[^\p{L}\p{N}./ ]+/gu, ' ').replace(/\s+/g, ' ').trim();
const ESANLAM = [['sahadetname', 'şahadetname', 'certificate of origin'], ['kümülasyon', 'kumulasyon', 'çapraz'], ['süre', 'geçerli', 'geçerlilik', 'dört ay', 'on ay'], ['atr', 'serbest dolaşım'], ['damping', 'önlem', 'ticaret politikası'], ['made in', 'işaret', 'yanıltıcı'], ['fatura beyanı', 'menşe beyanı'], ['rex', 'kayıtlı ihracatçı', 'gts']].map(g => g.map(katla));
export function ara(q, sorular = []) {
  const f = katla(q); if (f.length < 2) return { maddeler: [], sorular: [] };
  let terim = f.split(' ').filter(w => w.length > 1 && !['ve', 'ile', 'mi', 'mı', 'nedir', 'nasıl', 'kaç'].includes(w));
  for (const g of ESANLAM) if (g.some(x => f.includes(x))) terim = [...new Set([...terim, ...g])];
  const puan = s => { const m = katla(s); return terim.reduce((p, w) => p + (m.includes(w) ? (w.length > 4 ? 2 : 1) : 0), 0); };
  const no = f.match(/(?:^|m\.|\s)(\d{1,3})(?:\s|\/|$)/)?.[1], maddeler = [];
  for (const d of DUZENLEMELER) for (const m of d.maddeler) { const p = puan(`${d.ad} ${d.kisa} ${m.no} ${m.ozet} ${m.muayene ?? ''}`) + (no && m.no === 'm.' + no ? 10 : 0); if (p > 1) maddeler.push({ ref: d.id + ':' + m.no, duzenleme: d, madde: m, puan: p }); }
  return { maddeler: maddeler.sort((x, y) => y.puan - x.puan).slice(0, 12), sorular: sorular.map(s => ({ s, p: puan(s.s) * 2 + puan(s.c) })).filter(x => x.p > 1).sort((x, y) => y.p - x.p).slice(0, 10).map(x => x.s) };
}
