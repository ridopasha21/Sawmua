// Kullanılmış makine ve eşya ithalatı: hangi izin, en az hangi kıymet, nereye başvurulur? Arayüzden bağımsızdır; testlenebilir.
// Yaş sınırı, birim kıymet, dipnot ve dönem data/gumruk/kullanilmis.json’dan okunur; koda yıl ya da kıymet yazılmaz.
// Kurallar tebliğin 4, 5, 7, 8, 9 ve 11. maddeleri ile Ek-1 dipnotlarıdır; yeni yılın tebliği çıkınca metin de yeniden okunur.
import { kullanilmisBul, donem2027, dogrulanmadi, GECIS_2027 } from './kullanilmis.js';
import { donemDisi, donemUyarisi, listeDonemi } from './liste-donemi.js';

const tr = iso => iso.split('-').reverse().join('.');
export const noktali = d => d.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1.$2.$3.$4.$5');

/** Türkçe sayı → tam binde birim (BigInt): “12.500” on iki bin beş yüz, “12.500,5” ve “12500.5” ondalıklıdır. Okunamazsa null. */
export function sayiOku(yazi) {
  let s = String(yazi ?? '').replace(/\s/g, '');
  if (!s) return null;
  if (s.includes(',')) { if (!/^(\d+|\d{1,3}(\.\d{3})+),\d{1,3}$/.test(s)) return null; s = s.replace(/\./g, '').replace(',', '.'); }
  else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  if (!/^\d{1,12}(\.\d{1,3})?$/.test(s)) return null;
  const [t, k = ''] = s.split('.');
  return BigInt(t + k.padEnd(3, '0'));
}
const binlik = s => s.replace(/\B(?=(\d{3})+$)/g, '.');
/** Binde birimden yazı: gereksiz ondalık yazılmaz. */
export const miktarYaz = b => { const s = b.toString().padStart(4, '0'), k = s.slice(-3).replace(/0+$/, ''); return binlik(s.slice(0, -3)) + (k ? ',' + k : ''); };
/** Binde dolardan yazı: kuruşa yukarı yuvarlanır (asgari kıymet eksik gösterilmez). */
export const dolarYaz = b => { const s = ((b + 9n) / 10n).toString().padStart(3, '0'), k = s.slice(-2); return binlik(s.slice(0, -2)) + (k === '00' ? '' : ',' + k) + ' $'; };

const TON50 = 50_000n * 1000n, TON100 = 100_000n * 1000n;
// Ek-1 (c) dipnotu: bir adet eşya 50 tonu aşarsa 50–100 ton arası 5 $/kg, 100 ton üstü 2 $/kg.
const DILIM_C = [[TON50, null], [TON100, 5n], [null, 2n]];
export const cDipnotuUyusuyor = metin => /50 tondan fazla/.test(metin) && /50-100 ton[^,]*5 \$\/kg/.test(metin) && /100 tonu aşan[^,]*2 \$\/kg/.test(metin);

/** Bir listelenmiş satır için asgari kıymet. agirlik binde kg (bir adet eşya), adet tam sayı. */
export function asgariKiymet({ kod, kiymet, birim, dipnot }, { agirlik, adet }) {
  // 2027/9 Ek-1 (ç) eşiği bir dişli kutusunun tamamına uygulanır.
  const disli = dipnot.includes('ç') && kod === '848340519029' && agirlik >= 15_000_000n;
  const birimKiymet = disli ? 15n : BigInt(kiymet.replace(/\./g, ''));
  if (birim === 'Adet') return { satirlar: [{ miktar: adet * 1000n, birim: 'adet', birimKiymet, tutar: adet * birimKiymet * 1000n }], birTane: birimKiymet * 1000n, toplam: adet * birimKiymet * 1000n };
  const satirlar = []; let alt = 0n;
  for (const [ust, sabit] of dipnot.includes('c') ? DILIM_C : [[null, null]]) {
    const kg = (ust === null || agirlik < ust ? agirlik : ust) - alt;
    if (kg <= 0n) break;
    const k = sabit ?? birimKiymet;
    satirlar.push({ miktar: kg, birim: 'kg', birimKiymet: k, tutar: kg * k }); alt += kg;
  }
  const birTane = satirlar.reduce((t, s) => t + s.tutar, 0n);
  return { satirlar, birTane, toplam: birTane * adet };
}

export const BELGE_0970 = '0970-TPS-İzin Belgesi (Kullanılmış Eşya-Liste)';
export const BELGE_0962 = '0962-TPS-İzin Belgesi (Kullanılmış Eşya-Liste Dışı)';
const KAPASITE = 'Şunlardan biri: kapasite raporu, TSE hizmet yeterlilik belgesi, satış sonrası hizmet yeterlilik belgesi (son ikisi yerine belge sahibiyle sözleşme de olur). Hiçbiri yoksa eşyayı kendi ihtiyacın için kullanacağını gösteren belge.';
/** Tebliğin ekindeki başvuru belgeleri listesinin kısa anlatımı. */
export function basvuruBelgeleri(izin, { tesvik = false, uygunluk = false, konteyner = false } = {}) {
  const ortak = ['Fatura ya da proforma fatura, tercümesiyle.', 'Formdaki alan yetmezse eşyanın kullanım amacını anlatan yazı.',
    'Eşyanın fotoğrafı (PDF). Varsa marka, model, seri no ve üretim tarihini gösteren etiketi de görünmeli.' + (izin === '0962' ? '' : ' Aksam ve parça için fotoğraf aranmaz; aynı özellikteki eşyalar için örnek bir fotoğraf yeter.')];
  if (izin === '0962') return [...ortak, 'Şunlardan biri: kapasite raporu, teşvik belgesi, uygunluk belgesi, TSE hizmet yeterlilik belgesi, satış sonrası hizmet yeterlilik belgesi. Hiçbiri yoksa ihtiyacını ve kullanımını gösteren belge.'];
  if (uygunluk) return [...ortak, 'Ulaştırma ve Altyapı Bakanlığının uygunluk yazısı.'];
  if (tesvik) return [...ortak, 'Yatırım teşvik belgesi.'];
  return [...ortak, konteyner ? 'Konteyner için kapasite raporu ve benzeri belgeler aranmaz.' : KAPASITE];
}

/**
 * Eşya gerçekten Grup 2 (sivil havacılık ya da deniz taşıtı) mı? 'evet' | 'hayir' | '' (henüz belli değil).
 * (a) dipnotlu satır yalnız VI sayılı listedeki tanıma giren eşyayı, (ç) dipnotlu satır en az 500 gram kalkış ağırlığını kapsar.
 */
function grup2(satir, g) {
  if (g.amac !== 'evet') return g.amac === 'hayir' ? 'hayir' : '';
  if (satir.dipnot.includes('a') && g.tanim !== 'evet') return g.tanim === 'hayir' ? 'hayir' : '';
  if (satir.dipnot.includes('ç') && g.hafif !== 'hayir') return g.hafif === 'evet' ? 'hayir' : '';
  return 'evet';
}

/**
 * Sorulacaklar listedeki satıra göre değişir; gereksiz soru sorulmaz.
 * Dönüş: ['amac'?, 'tanim'?, 'hafif'?, 'uretim'?, 'tesvik'?, 'agirlik'?, 'adet'?, 'beyan'?]
 */
export function sorular(satir, g = {}) {
  if (!satir) return [];
  const s = [];
  if (satir.sivil || satir.deniz) {
    s.push('amac');
    if (g.amac === 'evet') { if (satir.dipnot.includes('a')) s.push('tanim'); if (satir.dipnot.includes('ç') && (!s.includes('tanim') || g.tanim === 'evet')) s.push('hafif'); }
    if (grup2(satir, g) !== 'hayir') return s;
  }
  if (!satir.grup1) return s;
  if (satir.yas) s.push('uretim');
  if (satir.kiymet) { s.push('tesvik'); if (g.tesvik === 'hayir') s.push(...(satir.birim === 'Adet' ? [] : ['agirlik']), 'adet', 'beyan'); }
  return s;
}

// Geçici m.1: önceki yılın tebliğiyle sonuçlanan başvurular. Yalnız 2026 listesi için yazılıdır; yeni yılda yeni tebliğin geçici maddesi okunur.
const GECIS_2026 = '2025’te yapılan başvurular ve verilen izinler 2025/9 sayılı Tebliğe göre sonuçlanır. 01.01.2026’dan önce taşıma belgesi düzenlenip Türkiye’ye yüklenmiş eşya için 15.02.2026’ya kadar (o gün dahil) başvurulduysa yine öyledir. İkisinde de 2026/9’un lehe hükümleri uygulanır (Geçici m.1).';
const gecisDonemi = (donem, tarih) => donem.baslangic === '2026-01-01' && tarih <= '2026-02-15';
/** Panelin altındaki sabit bilgiler. */
export const istisnalar = veri => ['Bu izin serbest dolaşıma giriş rejiminde aranır (m.4/1).',
  'Mali yükümlülükleri teminata bağlanarak geçici ithal edilen eşya yurda yeni ve kullanılmamış girdiyse, Türkiye’de kullanıldıktan sonra kesin ithalinde ayrıca izin belgesi aranmaz (m.6/1-b). Yurda kullanılmış girdiyse izin yine gerekir (m.6/1-c).',
  ...(donem2027(veri) ? [
    GECIS_2027,
    'Teminatlı geçici ithalatta kesin ithal talebi tarihinde yeni ve kullanılmamış olan eşyanın işlemini, kısıtlayıcı hükümler saklı kalmak üzere gümrük sonuçlandırır (m.6/1-a).',
    'Genel Müdürlük ithalatçının niteliğini, miktarı, iç tedariki, ekonomik ömrü ve verimliliği liste dışında değerlendirir, liste kapsamında da dikkate alabilir (m.4, 7).',
    'Başvuru sahibi veya yetkili temsilcisi beyan ve belgelerin doğruluğundan sorumludur. Bakanlık ithalattan önce veya sonra inceleme yapabilir (m.10).',
    'Tescilde gümrükçe kabul edilen kıymet veya miktarın başvurudaki değeri toplam %5’e kadar (%5 dahil) aşması ithalatı engellemez (m.11/3). Bu kural asgari kıymeti düşürmez.',
  ] : []),
  ...(listeDonemi(veri)?.baslangic === '2026-01-01' ? [GECIS_2026] : []),
  'İzin belgesi, gümrük kıymetinin ve GTİP’in ayrıca incelenmesini engellemez; listedeki tutar yalnız izin içindir (m.11/2).',
  'Ürün güvenliği ve diğer mevzuatın istediği belgeler ayrıca aranır (m.11/4).'];

const ORTAK_NOT = 'İzni İthalat Genel Müdürlüğü verir. Şartların tutması belgeyi garanti etmez; ithalatçının niteliğine, miktara, iç piyasadan tedarike, ekonomik ömre ve verimliliğe de bakılabilir (m.4/2).';

/**
 * durum: 'dönem' (liste o tarihi kapsamıyor) · 'eksik' · 'basvur' (şartlar tutuyor) · 'olmaz' (0970 düzenlenemez) · 'uygunluk' (önce Ulaştırma yazısı) · 'liste-disi' (0962)
 * kontroller: [{ ad, sonuc: 'tamam'|'olmaz'|'bekler'|'bilgi', metin }]
 */
export function degerlendir(veri, gtip, tarih, g = {}) {
  const donem = listeDonemi(veri), belgeYili = Number(tarih.slice(0, 4));
  if (!donem || donemDisi(veri, tarih)) return { durum: 'donem', baslik: 'Bu tarih için liste henüz işlenmedi',
    aciklama: (donemUyarisi(veri, tarih) || 'Listenin hangi döneme ait olduğu okunamadı.') + ' Eski listenin kıymeti ve yaş sınırı bu tarih için gösterilmez.', kontroller: [], notlar: [] };
  const x = kullanilmisBul(veri, gtip), notlar = [];
  const hata = dogrulanmadi(veri, gtip, x);
  if (hata) return { durum:'donem', baslik:'Doğrulanmadı', aciklama:hata, kontroller:[], notlar };
  if (donem2027(veri) && tarih <= '2027-02-15') notlar.push(GECIS_2027 + ' Bu hesap yalnız 2027 tablosunu kullanır.');
  if (donem2027(veri) && x?.dipnot.includes('ç')) notlar.push(veri.dipnotlar.ç);
  if (gecisDonemi(donem, tarih)) notlar.push(GECIS_2026 + ' Bu sonuç onlar için geçerli değildir.');
  if (x?.eski) notlar.push('Liste bu kodun bölünmeden önceki hâliyle (' + noktali(x.eski) + ') yazılmış.');
  if (!x) return { durum: 'liste-disi', izin: '0962', belge: BELGE_0962, satir: null, baslik: 'İzin gerekir: 0962 (liste dışı)',
    aciklama: 'Yazılı bir yaş sınırı ya da asgari kıymet yok, ama kullanılmış eşya yine izinsiz giremez (m.4/3).', kontroller: [],
    notlar: [...notlar, 'Başvuruda ithalatçının niteliğine, eşyanın miktarına, iç piyasadan tedarikine, ekonomik ömrüne ve verimliliğine bakılır (m.7/7).'], belgeler: basvuruBelgeleri('0962') };

  const kontroller = [], eksik = [], sor = sorular(x, g);
  if (sor.includes('amac')) {
    const tur = x.sivil ? 'sivil havacılık eşyası' : 'deniz taşıtı';
    const g2 = grup2(x, g);
    for (const d of ['a', 'ç']) if (x.dipnot.includes(d)) notlar.push('Ek-1 dipnotu (' + d + '): ' + veri.dipnotlar[d]);
    if (g2 === 'evet') return { durum: 'uygunluk', izin: '0970', belge: BELGE_0970, satir: x, baslik: 'Önce uygunluk yazısı, sonra 0970',
      aciklama: 'Eşya ' + tur + ' olduğu için Ulaştırma ve Altyapı Bakanlığının uygunluk yazısı aranır. Yazı varsa birim kıymete bakılmaz (m.5/1-b).',
      kontroller: [{ ad: 'Uygunluk yazısı', sonuc: 'bekler', metin: x.sivil ? 'Tek Pencere Sistemi üzerinden Sivil Havacılık Genel Müdürlüğü düzenler (m.5/1-c).' : 'Ulaştırma ve Altyapı Bakanlığından alınır.' },
        { ad: 'Asgari kıymet', sonuc: 'tamam', metin: 'Aranmaz.' }], notlar, belgeler: basvuruBelgeleri('0970', { uygunluk: true }) };
    if (g2 !== 'hayir') return { durum: 'eksik', satir: x, eksik: [g.amac !== 'evet' ? (x.sivil ? 'Sivil havacılıkta mı kullanılacak?' : 'Deniz taşıtı mı?') : sor.includes('hafif') ? 'Kalkış ağırlığı 500 gramın altında mı?' : 'VI sayılı listedeki tanıma uyuyor mu?'], kontroller, notlar };
    const neden = g.amac === 'hayir' ? 'Eşya öyle değilse' : g.tanim === 'hayir' ? 'VI sayılı listedeki tanıma uymayan eşya için' : '500 gramın altındaki araç için';
    if (!x.grup1) {
      if (x.kiymet) notlar.push('Ek-1’de bu satırda ' + x.kiymet + ' $/' + x.birim.toLocaleLowerCase('tr-TR') + ' yazıyor, ama Grup 1 işareti yok. Tebliğ birim kıymet şartını Grup 1 için koyduğundan burada hesaplanmadı; başvurudan önce Genel Müdürlüğe sor.');
      return { durum: 'liste-disi', izin: '0962', belge: BELGE_0962, satir: x, baslik: 'İzin gerekir: 0962 (liste dışı)',
        aciklama: 'Kod listede yalnız ' + (x.sivil ? 'sivil havacılık' : 'deniz taşıtı') + ' için var. ' + neden + ' 0970 düzenlenmez; liste dışı işlem görür (m.4/3, m.5/1-ç).', kontroller, notlar, belgeler: basvuruBelgeleri('0962') };
    }
  }

  // Yaş: (b) dipnotu, belgenin alındığı yıl sayılmaz, üretim yılı sayılır.
  if (x.yas) {
    const y = String(g.uretim ?? '').trim(), sinir = Number(x.yas);
    if (!y) { eksik.push('Üretim yılı'); kontroller.push({ ad: 'Yaş', sonuc: 'bekler', metin: 'En çok ' + sinir + ' yaş.' }); }
    else if (!/^(19|20)\d{2}$/.test(y) || Number(y) > belgeYili) { eksik.push('Üretim yılı (dört rakam, en geç ' + belgeYili + ')'); kontroller.push({ ad: 'Yaş', sonuc: 'bekler', metin: 'En çok ' + sinir + ' yaş.' }); }
    else {
      const yas = belgeYili - Number(y), uygun = yas <= sinir;
      kontroller.push({ ad: 'Yaş', sonuc: uygun ? 'tamam' : 'olmaz', yas, metin: yas + ' yaşında, sınır ' + sinir + '. ' + belgeYili + ' yılında alınan belgede ' + (belgeYili - sinir) + ' ve sonrası üretim uygundur.' });
      if (yas === sinir) notlar.push('Yaş tam sınırda. Belge ' + (belgeYili + 1) + ' yılında alınırsa sınır aşılır.');
    }
  } else kontroller.push({ ad: 'Yaş', sonuc: 'tamam', metin: 'Bu kodda yaş sınırı yok.' });

  // Kıymet
  let asgari = null;
  const tesvikli = g.tesvik === 'evet', br = x.birim === 'Adet' ? 'adet' : 'kg';
  if (!x.kiymet) kontroller.push({ ad: 'Asgari kıymet', sonuc: 'tamam', metin: 'Bu kodda asgari birim kıymet yok (m.5/1-a).' });
  else if (tesvikli) kontroller.push({ ad: 'Asgari kıymet', sonuc: 'tamam', metin: 'Aranmaz: makine yatırım teşvik belgesi kapsamında. Belge olmasaydı ' + x.kiymet + ' $/' + br + ' aranırdı (m.5/1-a).' });
  else if (g.tesvik !== 'hayir') { eksik.push('Yatırım teşvik belgesi var mı?'); kontroller.push({ ad: 'Asgari kıymet', sonuc: 'bekler', metin: 'Teşvik belgesi yoksa ' + x.kiymet + ' $/' + br + '.' }); }
  else {
    const kgGerek = br === 'kg', agirlik = kgGerek ? sayiOku(g.agirlik) : 0n, adetB = String(g.adet ?? '').trim() ? sayiOku(g.adet) : 1000n;
    const adet = adetB !== null && adetB > 0n && adetB % 1000n === 0n ? adetB / 1000n : null;
    if (kgGerek && (agirlik === null || agirlik === 0n)) eksik.push('Bir makinenin ağırlığı (kg)');
    if (adet === null) eksik.push('Adet (tam sayı)');
    if (x.dipnot.includes('c') && !cDipnotuUyusuyor(veri.dipnotlar.c ?? '')) return { durum: 'donem', baslik: 'Hesap yapılamadı', aciklama: 'Ek-1’in (c) dipnotu değişmiş; ağırlık dilimleri yeniden okunmadan asgari kıymet hesaplanmaz.', kontroller: [], notlar: [] };
    if ((kgGerek && !agirlik) || adet === null) kontroller.push({ ad: 'Asgari kıymet', sonuc: 'bekler', metin: 'Listede ' + x.kiymet + ' $/' + br + '.' });
    else {
      asgari = { ...asgariKiymet(x, { agirlik, adet }), adet, agirlik };
      if (asgari.satirlar.length > 1) notlar.push('Bir adet eşya 50 tonu aştığı için ağırlık dilimleri uygulandı: Ek-1 dipnotu (c).');
      if (kgGerek) notlar.push('Tebliğ yalnız “kilogram” der; net ya da brüt diye ayırmaz. Başvuru formuna yazacağın ağırlığı kullan.');
      const beyanYazi = String(g.beyan ?? '').trim(), beyan = beyanYazi ? sayiOku(beyanYazi) : null;
      if (beyanYazi && beyan === null) eksik.push('Kıymet (dolar, yalnız sayı)');
      const yazi = 'En az ' + dolarYaz(asgari.toplam) + '.';
      if (beyan === null) kontroller.push({ ad: 'Asgari kıymet', sonuc: 'bilgi', metin: 'Kıymet bu tutarın altındaysa 0970 düzenlenmez.' });
      else kontroller.push({ ad: 'Asgari kıymet', sonuc: beyan >= asgari.toplam ? 'tamam' : 'olmaz', metin: yazi + ' ' + (beyan >= asgari.toplam ? 'Yazdığın kıymet yeterli.' : 'Yazdığın kıymet ' + dolarYaz(asgari.toplam - beyan) + ' düşük.') });
    }
  }
  if (tesvikli && donem2027(veri)) notlar.push('Yatırım teşvik belgesinin kendi kapsam ve şartlarını ayrıca doğrulayın. Belge yaş şartını kaldırmaz.');
  if (tesvikli && !donem2027(veri)) notlar.push('Teşvik belgesinin kendi kuralı da var. 9903 sayılı Karar m.23’e göre kullanılmış makine orta-yüksek ve yüksek teknolojili yatırımların belgesinde temin edilebilir; Karar’ın ek-4’ündeki makineler kullanılmış olarak belgeye giremez. Belge başka bir karara göre düzenlendiyse o karara bak.',
    'Kullanılmış makine vergi indirimi, makine desteği ve faiz veya kâr payı desteğinden yararlanamaz (9903 m.23/5).');
  const temel = { izin: '0970', belge: BELGE_0970, satir: x, asgari, kontroller, belgeler: basvuruBelgeleri('0970', { tesvik: tesvikli, konteyner: x.kod.startsWith('8609') }) };
  const kalan = kontroller.filter(k => k.sonuc === 'olmaz');
  if (kalan.length) return { ...temel, durum: 'olmaz', notlar, baslik: 'Bu hâliyle 0970 izni düzenlenemez',
    aciklama: kalan.map(k => k.ad === 'Yaş' ? 'Yaş sınırı aşılıyor' + (tesvikli || !x.kiymet ? '; teşvik belgesi yaş sınırını kaldırmaz' : '') : 'Kıymet asgari tutarın altında').join('. ') + ' (m.5/1-a). Kod listede olduğu için 0962 yolu da kullanılmaz.' };
  if (eksik.length) return { ...temel, durum: 'eksik', eksik, notlar };
  notlar.unshift(ORTAK_NOT);
  const bitis = donem.bitis;
  if (belgeYili === Number(bitis.slice(0, 4)) && tarih >= bitis.slice(0, 4) + '-11-01') notlar.push('Bu liste ' + tr(bitis) + ' tarihinde bitiyor. Başvuru yeni yıla kalırsa yeni tebliğin listesine bak.');
  return { ...temel, durum: 'basvur', notlar, baslik: '0970 izni için başvurabilirsin', aciklama: 'Tebliğin aradığı yazılı şartlar tutuyor' + (asgari && !String(g.beyan ?? '').trim() ? ', kıymet bu tutardan az olmamak kaydıyla' : '') + ' (m.5/1-a).' };
}

/**
 * Arama sözünde “kullanılmış”, “ikinci el” geçiyorsa { ad, genel }; geçmiyorsa null.
 * ad: cetvelde aranacak eşya adı. genel: yalnız konu yazılmış (“kullanılmış makine ithalatı”), aranacak eşya yok.
 */
export function kullanilmisSorgu(q) {
  const tam = String(q ?? '').toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ').trim(), eslesen = esyaAdi(tam);
  if (eslesen === tam) return null;
  const ad = eslesen.split(' ').filter(w => !/^(ithalat(ı|i)?|ithal(i)?|izin|izni|belge(si)?|getirme(k)?|almak|şart(lar)?ı?|nasıl|için)$/.test(w)).join(' ');
  return { ad, genel: /^(makin[ea](lar|ler)?(sı|si)?|eşya(sı)?|ürün|cihaz)?$/.test(ad) };
}

/** Arama kutusundaki “kullanılmış”, “ikinci el” gibi kelimeler cetvelde yoktur; eşyanın adı kalır. */
export const esyaAdi = q => String(q ?? '').toLocaleLowerCase('tr-TR').replace(/(^|\s)(kullanılmış|yenileştirilmiş|ikinci\s+el|2\.?\s*el)(?=\s|$)/giu, ' ').replace(/\s+/g, ' ').trim();

/** Cetvelde tanımı yalnız “Diğerleri” olan kod, üst satırıyla birlikte okunur. */
export const tanimYaz = (tanim, ust) => { const son = String(ust ?? '').split('›').at(-1).trim(); return /^Diğer(leri)?$/.test(tanim.trim()) && son ? son + ' (diğerleri)' : tanim; };

/** Öneri satırının yanında listenin kısa hâli. */
export function listeOzeti(veri, gtip, kisa = false) {
  const x = kullanilmisBul(veri, gtip);
  if (dogrulanmadi(veri, gtip, x)) return 'Doğrulanmadı';
  if (donem2027(veri) && x?.dipnot.includes('ç')) return '25 $/kg · 15 ton ve üzerinde 15 $/kg';
  if (!x) return kisa ? '' : 'Liste dışı';
  const p = [];
  if (x.grup1) { if (x.kiymet) p.push(x.kiymet + ' $/' + (x.birim === 'Adet' ? 'adet' : 'kg')); if (x.yas) p.push('en çok ' + x.yas + ' yaş'); if (!p.length) p.push('Listede, kıymet ve yaş şartı yok'); }
  if (kisa) return x.grup1 && (x.kiymet || x.yas) ? p.join(' · ') : '';
  if (x.sivil) p.push('sivil havacılıkta uygunluk yazısı');
  if (x.deniz) p.push('deniz taşıtında uygunluk yazısı');
  return p.join(' · ');
}
