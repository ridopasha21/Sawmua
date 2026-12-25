// “Transit Beyannamesinde Ne Yapmalıyım?”: girilen örnek bilgiye göre sekiz başlıkta kontrol planı kurar.
// Resmî kayda bakmaz, MRN sorgulamaz; ceza, ibra veya teslim kararı vermez.
import { TRANSIT_OLAY } from '../data/muayene-rehber/transit-olaylar.js';
import { TRANSIT_GOREV } from '../data/muayene-rehber/transit-tablo.js';
import { atifYaz } from '../data/muayene-rehber/transit-kaynak.js';

const TUR = { ulusal: 'Ulusal transit', ortak: 'Ortak transit', tir: 'TIR' };
const TUR_BELGE = {
  ulusal: 'TR sembollü transit refakat belgesi (TRB)',
  ortak: 'T1, T2 veya T sembollü transit refakat belgesi (TRB)',
  tir: 'TIR karnesi ve taşıt onay belgesi',
};
/** Aşama → ad, transit ve TIR için ayrı metin. satir: [memurun kontrolü], hukum: [[atıf, anlamı]], kayit, sonraki */
const ASAMA = Object.freeze({
  hareket: {
    ad: 'Hareket: eşya henüz yola çıkmadı', gorev: 0, belge: ['Fatura', 'Taşıma belgesi', 'Çeki listesi', 'Teminat kaydı', 'Eşyaya özel izin veya sağlık belgesi (gerekiyorsa)'],
    anlam: 'Eşya hâlâ hareket idaresinin denetimindedir. Bulunan fark, araç yola çıkmadan çözülür. Varıştaki eksik ve fazla eşya hükümleri bu aşamada uygulanmaz.',
    kontrol: ['Beyandaki eşya tanımını, 6’lı kodu, kap sayısını ve brüt ağırlığı fatura ve taşıma belgesiyle karşılaştır.', 'İhbar veya şüphe varsa eşyayı muayene et. Antrepodan çıkan eşyada gerek görülürse muayene yapılır.', 'Plaka ve konteyner numarasını aracın üzerinden oku.', 'Taşıtın mühre elverişli olduğunu, mühür sayısını ve numarasını kontrol et.'],
    hukum: [['gk:m.88/1', 'Kural muayenesiz sevktir, ihbar veya şüphe varsa muayene yapılır.'], ['t4:m.20/2', 'Beyan kabul edilince MRN verilir.'], ['t4:m.27/1', 'Eşyanın aynı olduğu kural olarak mühürle sağlanır.'], ['t4:m.29/1', 'Kontrol ve teminat tamamlanınca eşya serbest bırakılır.']],
    kayit: ['Kontrol sonucu: muayene ettiysen A1, yalnız belgeyi kontrol ettiysen A2.', 'Mühür sayısı ve numarası ya da “VAZGEÇME - 99201” kaydı.', 'Süre ve varsa zorunlu güzergâh.', 'Teminat onayı (IE203) ve beklenen varış kaydı (IE001).'],
    sonraki: ['Kontrol sonucu olumlu yazılmış olmalı.', 'Teminat geçerli ve yeterli olmalı ya da aranmama nedeni belgeli olmalı.', 'Mühür ve süre kaydı tamamlanmalı.', 'Serbest bırakma sistemde görünmeli. Yalnız MRN ile araç çıkamaz.'],
    tir: {
      kontrol: ['Karnenin geçerliliğini, yaprak sayısını ve silinti olmadığını kontrol et.', 'Hamili, plakayı ve taşıt onay belgesini karnedekiyle karşılaştır.', 'Eşya manifestosunu fatura ve taşıma belgesiyle karşılaştır.', 'TIR mührünü tak ve numarasını karneye yaz.'],
      hukum: [['tirt:m.19/7', 'Silintili veya kazıntılı karne kabul edilmez.'], ['tirt:m.20/1', 'Hareket ve varış idareleri toplam sekizi geçemez.'], ['tirt:m.23/4', 'Türkiye içinde başlayıp biten taşımada TIR karnesi kullanılmaz.']],
      kayit: ['Karnenin hareket idaresine ait yaprakları.', 'TIR ve transit takip programındaki kayıt.', 'Mühür numarası ve süre.'],
      sonraki: ['Karne eksiksiz ve kabul edilmiş olmalı.', 'Taşıt mühürlenmiş olmalı.', 'Program kaydı ile karne aynı bilgiyi göstermeli.'],
    },
  },
  transit: {
    ad: 'Yolda veya transit idaresinde', gorev: 1, belge: ['Varsa kaza, arıza veya kolluk tutanağı', 'Varsa aktarma tutanağı'],
    anlam: 'Eşya yoldadır. Olağan geçişte yeni muayene gerekmez. Mühür, taşıt veya güzergâh değiştiyse önce olay kaydı yapılır.',
    kontrol: ['Plakayı, konteyneri ve mührü kayıtla karşılaştır.', 'Mühür alanı boşsa veya 99201 yazıyorsa eşya tanımının yeterli olup olmadığına bak.', 'Aktarma varsa eşyayı aktarmadan önce ve sonra say.', 'Telef, hasar ve eksik eşyayı ayrı ayrı yaz.'],
    hukum: [['t4:m.30/1', 'Kaza, mühür kopması ve zorunlu boşaltma en yakın gümrüğe derhal bildirilir.'], ['t4:m.30/4', 'Yalnız çekici değiştiyse gümrük onayı şart değildir.'], ['gk:m.92/1', 'Aktarma gümrük gözetiminde ve tutanakla yapılır.']],
    kayit: ['Olay kaydı (IE180): yer, zaman, neden, yeni mühür ve plaka.', 'Ortak transitte sınır geçişi (IE118).'],
    sonraki: ['Olay sisteme kaydedilmiş olmalı.', 'Yeni mühür takılmış ve numarası yazılmış olmalı.', 'Olay kaydı idaresi taşımanın süreceğine karar vermiş olmalı. Süremeyecekse aynı idare varış işlemini yapar.'],
    tir: {
      kontrol: ['Karnedeki plaka, mühür ve süreyi araçla karşılaştır.', 'Mühür zarar gördüyse yerini, zamanını ve nedenini yaz.', 'Aktarma varsa eşyayı say, karnenin tespit tutanağını doldur.'],
      hukum: [['tirt:m.58', 'Taşıma sırasında kaza ve olay hâlinde yapılacak işlem.']],
      kayit: ['Karnenin onaylı tespit tutanağı.', 'Program kaydı ve yeni mühür numarası.'],
      sonraki: ['Tutanak karneye işlenmiş olmalı.', 'Yeni taşıt ve mühür TIR şartlarına uymalı.'],
    },
  },
  varis: {
    ad: 'Varış: eşya sunuldu, sonucu bekliyor', gorev: 2, belge: ['Fatura ve çeki listesi', 'Taşıma belgesi', 'Sayım ve tartım tutanağı', 'Varsa olay kaydı veya mazeret belgesi'],
    anlam: 'Eşya ve belgeler varış idaresine sunulmuştur. Transit işlemi sonlanır, ama rejim henüz ibra edilmemiştir. Senin tespitin ibranın temelidir.',
    kontrol: ['Varış saatini TRB’deki süreyle karşılaştır.', 'Mührün sayısını, numarasını ve sağlamlığını kontrol et. Farklıysa önce olay kaydını ara.', 'Kapları say, brüt ağırlığı tart, 6’lı kodu ve eşya tanımını karşılaştır.', 'Beyan edilen ve bulunan değeri iki ayrı satırda yaz.'],
    hukum: [['t4:m.35/1', 'Varış aynı gün bildirilir.'], ['t4:m.37/3', 'Kontrol sonucunun bildirim süresi.'], ['t4:m.36/7', 'Süre aşımı cezası uygulanmadan sonraki işleme geçilemez.']],
    kayit: ['Varış bilgisi (IE006), aynı gün.', 'Kontrol sonucu (IE018): A1, A2 veya fark varsa B1.', 'Eksik veya fazla varsa hareket idaresine uyuşmazlık bilgisi.'],
    sonraki: ['Varış kaydı ve kontrol sonucu girilmiş olmalı.', 'Süre aşımı varsa mazeret veya ceza işlemi sonuçlanmış olmalı.', 'Fazla veya farklı eşya ayrılmış olmalı.', 'Yeni rejim için ayrı beyan ve o rejimin izinleri gerekir.'],
    tir: {
      kontrol: ['Karnedeki süreyi, mührü ve plakayı kontrol et.', 'Eşyayı manifesto ile karşılaştır, kapları say.', 'Teslim tesellüm tutanağında eksik veya fazlayı kalem kalem yaz.'],
      hukum: [['tirt:m.33/3', 'Para cezası ödenmeden Volet-2 onaylanmaz.'], ['tirt:m.34/1', 'Fark varsa şartlı ibra kaydı düşülür.'], ['tirt:m.8/4', 'Süre aşımında GK m.241 uygulanır.']],
      kayit: ['Volet-2 ve program kaydı.', 'Fark varsa “şartlı ibra edildi” kaydı ve açıklaması.', 'Teslim tesellüm tutanağı.'],
      sonraki: ['Süre aşımı cezası ödenmiş veya mazeret kabul edilmiş olmalı.', 'Volet-2 onaylanmış olmalı.', 'Yeni rejim için ayrı beyan verilmelidir.'],
    },
  },
  ibra: {
    ad: 'İbra ve araştırma: işlem kapatılacak', gorev: 3, belge: ['Varış ve kontrol sonucu kayıtları', 'Sayım ve boşaltma tutanağı', 'Varış idaresince onaylanmış alternatif kanıt (varış kaydı yoksa)'],
    anlam: 'Hareket idaresi, iki idarenin bilgilerini karşılaştırır. Bilgiler uyuşuyorsa rejimi ibra eder. Kayıt gelmediyse araştırma başlar.',
    kontrol: ['Eski muayene kaydını, sayım tutanağını ve mühür tespitini bul ve sun.', 'Kontrol sonucundaki miktar ile hareketteki miktarı karşılaştır.', 'Sunulan belgede varış idaresinin mühür, imza ve tarihi var mı bak.'],
    hukum: [['t4:m.40/1', 'İbra, bilgilerin karşılaştırılmasıyla yapılır.'], ['t4:m.45/1', 'Bilgi gelmezse durum sorulur ve araştırma başlar.'], ['t4:m.42/1', 'Alternatif kanıtı varış idaresi onaylar.'], ['t4:m.53/1', 'Kefile dokuz ay içinde bildirim yapılır.']],
    kayit: ['Durum talebi (IE094) ve araştırma talebi (IE142).', 'Rejim hak sahibine sorgu (IE140).', 'İbra veya tahsilat kaydı.'],
    sonraki: ['Kontrol sonucu gelmiş ve uyuşmazlık çözülmüş olmalı.', 'Fark varsa ispat kabul edilmiş ya da vergi ve ceza işlemi tamamlanmış olmalı.', 'Bireysel teminat ancak ibrayla çözülür.'],
    tir: {
      kontrol: ['Volet-2’nin gelip gelmediğini ve “şartlı ibra” kaydını kontrol et.', 'Hamilin sunduğu ispat belgesinin onaylı olup olmadığına bak.'],
      hukum: [['tirt:m.34/2', 'İspat süresi üç ay, uzatma üç ay ve haklı sebeple bir ay.'], ['tirt:m.34/4', 'Belge yoksa vergi ve ceza işlemi yapılır.']],
      kayit: ['Şartlı ibranın kaldırılması ve “ibra edildi” kaydı.'],
      sonraki: ['Belge kabul edilmeli veya vergi ve ceza tahsil edilmeli.', 'Karne ve program kaydı aynı sonucu göstermeli.'],
    },
  },
});

/** Kara yolunda gecikme saatine göre kanundaki ceza basamağı; aşım yoksa null. */
export function gecikmeBasamagi(saat) {
  if (!Number.isFinite(saat) || saat <= 0) return null;
  if (saat <= 24) return { kat: 2, ref: 'gk:m.241/3-e' };
  if (saat <= 48) return { kat: 4, ref: 'gk:m.241/4-d' };
  if (saat <= 72) return { kat: 6, ref: 'gk:m.241/5-a' };
  return { kat: 8, ref: 'gk:m.241/6-c' };
}

const yazi = v => typeof v === 'string' ? v.trim() : '';
const hukumSatiri = ([ref, ne]) => [atifYaz(ref), ne];
const DERS_ASAMA = { hareket: 'hareket', transit: 'yol', varis: 'varis', ibra: 'ibra' };

/** Olaya, transit türüne, mühre ve eşya statüsüne göre özel değerlendirme cümleleri. */
function ozelDegerlendirme({ tur, asama, olay, muhur, statu, kod, saat, mazeret }) {
  const out = [], fark = ['eksik', 'fazla', 'beyan'].includes(olay);
  if (olay === 'sure') {
    const b = gecikmeBasamagi(saat);
    if (mazeret === 'yes') out.push('Resmî belgeli mazeret bulunduğunu yazdın. İdare mazereti kabul ederse süre aşımı cezası uygulanmaz (Transit Tebliği m.36/2).');
    else if (b) out.push(`Kara yolunda ${saat} saatlik gecikme, kabul edilen mazeret yoksa ${b.kat} kat usulsüzlük cezası basamağındadır (${atifYaz(b.ref)}). Kuyrukta veya önceki idarede geçen süreyi düştükten sonra hesabı yinele.`);
    else out.push('Gecikme saatini girmedin. Kara yolunda ceza basamağı 24, 48 ve 72 saate göre değişir.');
    if (!mazeret || mazeret === 'unknown') out.push('Mazeret belgesi sorulmadan ceza basamağı kesinleşmez.');
  }
  if (!fark) {
    if (muhur === 'broken') out.push('Mühür bozuk ama eksik eşya bildirilmedi. GK m.235/5-c eksik eşyaya bağlıdır, yalnız mühür kusuruyla uygulanmaz. Tam sayım yapmadan “eksik yok” yazma.');
    return out;
  }
  if (asama === 'hareket') {
    out.push('Fark sevkten önce bulundu. Eşya serbest bırakılmaz, tutanak düzenlenir ve beyan sorunu hareket idaresinde çözülür (Transit Tebliği m.22/2).');
    if (olay === 'beyan') out.push('Yurt dışından yeni gelen, kara yoluyla gidecek ve serbest dolaşımda olmayan eşya bakınca belirgin biçimde farklıysa Gümrük Yönetmeliği m.243/1 uygulanır. Tahlil gerekiyorsa bu yola girilmez.');
    return out;
  }
  if (statu === 'sd') return [...out, 'İhraç eşyası serbest dolaşımdadır. GK m.235/5 bu eşyaya uygulanmaz. Aykırılık Gümrük Yönetmeliği m.242/1 üzerinden GK m.241 kapsamında değerlendirilir.'];
  if (statu !== 'sdo') out.push('Eşyanın serbest dolaşımda olup olmadığını belirt. Aşağıdaki hükümler serbest dolaşımda olmayan eşya içindir. İhraç eşyasında Gümrük Yönetmeliği m.242/1 uygulanır.');
  if (tur === 'tir') { out.push('TIR’da şartlı ibra kaydı düşülür. Karne hamiline üç ay verilir, talep üzerine üç ay, haklı sebeple bir ay daha uzatılabilir (TIR Tebliği m.34/2).'); return out; }
  if (kod === 'diff' && olay !== 'fazla') { out.push('6’lı kod farklıysa eşya beyan edilmemiş eşya sayılır. Mühür sağlam ve kaçakçılık bulgusu yoksa ayrılır ve fazla eşya usulü uygulanır (Gümrük Yönetmeliği m.241/3-b). Beyan edilen eşyanın eksiği ayrıca değerlendirilir.'); }
  else if (kod !== 'same') out.push('Bulunan eşyanın 6’lı kodunu belirle. Aynıysa Yönetmelik eşyayı “cinsine uygun” sayar (Gümrük Yönetmeliği m.241/5).');
  if (olay === 'beyan' && kod === 'same') out.push('6’lı kod aynı, eksik veya fazla yok ve mühür sağlamsa Gümrük Yönetmeliği m.241/3-a, Gümrük Kanunu m.241/1’e gönderir. Bu fıkranın ikincil düzenlemeye dayanan bölümü Anayasa Mahkemesince iptal edildiği için dayanağı idare amiriyle değerlendir.');
  if (olay === 'eksik' && kod !== 'diff') {
    if (tur === 'ulusal') out.push('Ulusal transitte varış idaresi, eksik miktarı hareket idaresine uyuşmazlık olarak bildirir (Gümrük Yönetmeliği m.239/1-a). İspat süresi bildirimden itibaren 28 gündür ve yazılı başvuruyla 28 gün uzar. İspat yoksa eksik eşyanın vergisi ve iki katı ceza gündeme gelir (Gümrük Kanunu m.235/5-c).');
    else if (tur === 'ortak' && asama === 'transit') out.push('Transit idaresindeki eksiklikte hareket idaresine bildirim yapılır, kalan eşya ulusal transitle sevk edilir. GK m.235/5-c ve d uygulanmaz (Gümrük Yönetmeliği m.240/3).');
    else if (tur === 'ortak') out.push(muhur === 'broken'
      ? 'Ortak transitte mühür sağlam değil ve eşya eksik. Eksik eşyanın vergisi için tahsilat başlatılır ve GK m.235/5-c değerlendirilir (Gümrük Yönetmeliği m.240/1-b).'
      : muhur === 'intact'
        ? 'Ortak transitte mühür sağlam. İşlem eksik miktar üzerinden sonlandırılır ve hareket idaresine bildirilir (Gümrük Yönetmeliği m.240/1-a). Türkiye’de boşaltma izi bulunursa m.240/1-b yoluna geçilir.'
        : 'Ortak transitte sonuç mühre bağlıdır. Sağlamsa Gümrük Yönetmeliği m.240/1-a, değilse m.240/1-b uygulanır. Mühür durumunu belirt.');
    out.push('Dökme veya doğal kayba uğrayan eşyada önce Ek-11 oranına bak (Gümrük Yönetmeliği m.241/1).');
  }
  if (olay === 'fazla') out.push('Fazla eşya ayrılır. Fatura yanlış beyanı gösteriyorsa rejim beyanına izin verilir, göstermiyorsa 28 günlük ispat süresi işler (Gümrük Yönetmeliği m.239/2-a). İspat yoksa vergi kadar ceza ve tasfiye gündeme gelir (Gümrük Kanunu m.235/5-d).' + (tur === 'ortak' ? ' Ortak transitte aynı usul Gümrük Yönetmeliği m.240/2 ile uygulanır.' : ''));
  return out;
}

// NCTS mesajlarına ve transit beyanı sürelerine bağlı olaylarda TIR’ın kendi usulü.
const TIR_OLAY = {
  sunulmama: {
    nitelendirme: 'Karnenin varış veya çıkış idaresinde işlem görmediği anlaşılırsa takip başlar. Eşyanın kaçırıldığı bununla kanıtlanmış olmaz.',
    makam: 'Takibi giriş veya hareket idaresi yürütür.',
    islem: ['Eşyanın sevk edildiği idarede işlem görüp görmediğini araştır.', 'Karnenin Volet-1 tescilinden itibaren iki ay içinde taşıyıcıya ve kefil kuruluşa yazıyla bildir.', 'Bildirimden itibaren bir ay içinde boşaltma veya çıkış belgesini bekle.', 'Belge gelmezse vergi işlemini önce karne hamiline yönelt, kefil kuruluşa bilgi ver.'],
    dayanak: [['tirt:m.42/6', 'İki ay içinde taşıyıcıya ve kefil kuruluşa bildirim.'], ['tirt:m.42/7', 'Bir ay içinde belge, yoksa vergi takibi. 5607 ihlali varsa suç duyurusu.']],
  },
  varis: {
    nitelendirme: 'Karnedekinden farklı idarede boşaltma, haklı sebep ve ithalatçı yazısıyla istenebilir. Haklı sebep varsa güzergâh ihlali de sayılmaz.',
    makam: 'Başvuruyu, aracın getirildiği gümrük idaresi değerlendirir.',
    islem: ['Mücbir sebep, olağanüstü hâl veya haklı sebebi sor.', 'İthalatçının yazısını ve CMR, fatura gibi belgeleri al.', 'Mühür, süre ve eşya kontrolünü yap.', 'Kabul edilirse karneyi ve programı bu idareye göre işle.'],
    dayanak: [['tirt:m.62', 'Farklı idarede boşaltma talebi ve şartları.'], ['tirt:m.4/3', 'Haklı sebep yoksa ve güzergâh zorunluysa GK m.241/6 cezası.']],
  },
};
/** Olay zincirinden, girilen türe, aşamaya, statüye ve mühre uymayan işlem ve dayanakları çıkarır. */
function uyarla(zincir, { tur, asama, statu, muhur }) {
  if (!zincir) return null;
  if (['eksik', 'fazla', 'beyan'].includes(zincir.id)) {
    if (asama === 'hareket') return { ...zincir, nitelendirme: null,
      islem: ['Eşyayı yeniden say, beyan edilen ve bulunan değeri ayrı ayrı yaz.', 'Tutanağı düzenle ve eşyayı serbest bırakma.', 'Sonucu gerekçesiyle sisteme gir, idare amirine sun.', 'Doğru bilgiyle yeni beyan ve yaptırım gerekip gerekmediği idare amirince değerlendirilir.'],
      dayanak: [['t4:m.22/2', 'Rejimi bozacak aykırılıkta eşya serbest bırakılmaz.'], ['t4:m.21/2', 'Muayene bildirildikten veya hata bulunduktan sonra beyan düzeltilmez.'], ...(zincir.id === 'beyan' && tur !== 'tir' ? [['gy:m.243/1', 'Girişte belirgin farklı cins eşya.']] : [])],
      makam: 'Hareket idaresi. Karar idare amirinindir.' };
    if (statu === 'sd') return { ...zincir, nitelendirme: null,
      islem: ['Statüyü ihracat beyannamesinden doğrula.', 'Farkı kalem kalem yaz ve yüzdesini hesapla.', 'Tespiti hareket ve ihracat idaresine bildir.', 'GK m.241’in ilgili bendini idare amirine sun.'],
      dayanak: [['gy:m.242/1', 'İhraç eşyasındaki aykırılıkta uygulanacak hüküm.'], ['gk:m.241/3-j', 'Miktar veya cinste %10’dan fazla fark iki kat ceza bendidir.']] };
    if (tur === 'ortak' && asama === 'transit') return { ...zincir, nitelendirme: null,
      islem: ['Farkı kalem kalem yaz, mührü tespit et.', 'Uyuşmazlığı hareket idaresine bildir.', 'Kalan eşya için ulusal transit beyanı al.', 'Teminat, mühür ve süreyi yeniden belirle, sevk et.'],
      dayanak: [['gy:m.240/3', 'Transit idaresinde eksik veya fazla eşya.']] };
  }
  if (tur === 'tir' && TIR_OLAY[zincir.id]) return { ...zincir, ...TIR_OLAY[zincir.id] };
  const baslik = { 'Ulusal:': 'ulusal', 'Ortak, mühür sağlam:': 'ortak', 'Ortak, mühür bozuk:': 'ortak', 'TIR:': 'tir' };
  const uygun = i => { const b = Object.keys(baslik).find(k => i.startsWith(k)); if (!b) return true;
    return (!tur || baslik[b] === tur) && !(b.includes('sağlam') && muhur === 'broken') && !(b.includes('bozuk') && muhur === 'intact'); };
  const tirSure = i => tur === 'tir' ? i.replace('28 günlük ispat süresini başlat', 'şartlı ibra kaydı düş ve üç aylık ispat süresi ver') : i;
  return { ...zincir, islem: zincir.islem.filter(uygun).map(tirSure), dayanak: zincir.dayanak.filter(([r]) =>
    !tur || !(tur === 'tir' ? /^(?:gy|t4):/ : tur === 'ulusal' ? /^(?:tirt:|gy:m\.240)/ : /^(?:tirt:|gy:m\.239\/1)/).test(r)) };
}

export function evalTransit(data, input = {}, { gun, degisen } = {}) {
  const ders = id => data.lessons.find(x => x.id === id) ?? null;
  const tur = Object.hasOwn(TUR, yazi(input.transitType)) ? input.transitType : null;
  const asama = Object.hasOwn(ASAMA, yazi(input.stage)) ? input.stage : null;
  const issue = yazi(input.issue), muhur = yazi(input.seal), tarih = yazi(input.date);
  const ham = TRANSIT_OLAY.find(o => o.id === (issue === 'diger' ? 'yukumluluk' : issue)) ?? (muhur === 'broken' ? TRANSIT_OLAY.find(o => o.id === 'muhur') : null);
  const zincir = uyarla(ham, { tur, asama, statu: yazi(input.status), muhur });
  const fark = ['eksik', 'fazla', 'beyan'].includes(issue);
  const lesson = ders(input.lesson) ?? (tur === 'tir' ? ders('tir') : fark && asama === 'hareket' ? ders('hareket') : zincir ? ders(zincir.ders) : ders(DERS_ASAMA[asama]));
  const eksik = [], uyari = [];
  const gercekTarih = /^\d{4}-\d{2}-\d{2}$/.test(tarih) && !Number.isNaN(Date.parse(tarih)) && new Date(tarih).toISOString().slice(0, 10) === tarih;
  const baskaGun = gercekTarih && tarih !== gun;
  if (!gercekTarih) eksik.push('Beyanname veya işlem tarihini doğrula.');
  else if (baskaGun) uyari.push('Bu bölümdeki metinler ' + gun.split('-').reverse().join('.') + ' günü incelendi. Seçtiğin tarihte yürürlükte olan metni ayrıca kontrol et.');
  if (!tur) eksik.push('Ulusal transit, ortak transit veya TIR’dan hangisi olduğunu belirt. Belgedeki TR, T1, T2 veya T sembolüne ya da TIR karnesine bak.');
  if (!asama) eksik.push('Hareket, transit, varış veya ibra aşamasını belirt.');
  if (!yazi(input.description)) eksik.push('Eşyanın cinsini yaz. Gerçek firma veya kişi adı yazma.');
  if (!yazi(input.amount) && asama !== 'ibra') eksik.push('Beyan edilen miktarı birimiyle birlikte yaz.');
  if (!issue || issue === 'unknown') eksik.push('Beyanla bulunan eşya arasında fark olup olmadığı henüz belli değil.');
  if (asama === 'varis' && (!muhur || muhur === 'unknown')) eksik.push('Mühür durumunu aracın üzerinde kontrol et.');
  let risk = Boolean(zincir);
  const teminat = yazi(input.guarantee);
  if (tur && tur !== 'tir') {
    if (asama === 'hareket' && !['yes', 'no', 'na'].includes(teminat)) eksik.push('Teminatın geçerli ve yeterli olduğunu teminat görevlisinden doğrula.');
    if (teminat === 'no') { risk = true; uyari.push('Teminat eksik veya yetersiz. Doğabilecek yükümlülüğün tamamı karşılanmadan eşya serbest bırakılmaz (Transit Tebliği m.4/3).'); }
    if (teminat === 'na' && asama === 'hareket') uyari.push('Teminat aranmıyorsa nedenini belgede göster: taşıma türü veya vazgeçme izni (Gümrük Kanunu m.85).');
  }
  if (zincir) uyari.push(zincir.title + '. Nasıl değerlendirileceği aşağıda, yedinci başlıkta.');
  if (muhur === 'broken' && zincir?.id !== 'muhur') uyari.push('Mühür de bozuk veya farklı. Mühür bulgusunu eşya sonucundan ayrı yaz ve önce olay kaydını ara.');
  if (risk) uyari.push('Tespitini görevli birime ilet. Bu rehber suç, ceza, ibra veya teslim sonucu vermez.');

  const saat = yazi(input.delay) === '' ? NaN : Number(yazi(input.delay).replace(',', '.'));
  const ozel = ozelDegerlendirme({ tur, asama, olay: issue, muhur, statu: yazi(input.status), kod: yazi(input.hs6), saat, mazeret: yazi(input.excuse) });
  const A = asama && ASAMA[asama], T = A && (tur === 'tir' ? { ...A, ...A.tir } : A);
  const gorev = A && TRANSIT_GOREV.satirlar[A.gorev];
  const bolumler = !A ? [] : [
    { baslik: '1. İşlem hangi aşamada?', p: [A.ad + (tur ? '. Tür: ' + TUR[tur] + '.' : '.'), A.anlam] },
    { baslik: '2. Hangi belgeler görülmeli?', l: [...(tur ? [TUR_BELGE[tur]] : []), ...T.belge.filter(b => tur !== 'tir' || b !== 'Teminat kaydı')] },
    { baslik: '3. Hangi hükümler uygulanır?', tablo: { ad: 'Uygulanacak hükümler', bas: ['Anlamı', 'Dayanak'], satir: [...T.hukum, ...(zincir?.dayanak ?? [])].map(hukumSatiri).map(([d, ne]) => [ne, d]) } },
    { baslik: '4. Muayene memuru neyi kontrol eder?', l: [...T.kontrol, ...(zincir ? ['Delil olarak topla: ' + zincir.deliller.map(kucult).join('; ') + '.'] : [])] },
    { baslik: '5. İşlem kimin yetkisinde?', tablo: { ad: 'Görev dağılımı', bas: ['Birim', 'Görevi'], satir: TRANSIT_GOREV.sutunlar.map((s, i) => [s, gorev[i + 1]]) }, p: zincir ? [zincir.makam] : [TRANSIT_GOREV.not] },
    { baslik: '6. Sistemde hangi kayıt yapılır?', l: T.kayit },
    { baslik: '7. İhlal varsa nasıl değerlendirilir?', l: zincir || ozel.length
      ? [...(zincir?.nitelendirme ? [zincir.nitelendirme] : []), ...ozel, ...(zincir ? ['Adli yön: ' + zincir.adli, 'Sık hata: ' + zincir.hata] : [])]
      : ['Bir fark bildirmedin. Fark çıkarsa bu bölüm, seçtiğin olaya göre dolar.'] },
    { baslik: '8. Sonraki aşamaya geçmek için ne gerekir?', l: T.sonraki },
  ];
  const sonradan = degisen?.(data, { bolumler }, tarih) ?? [];
  if (sonradan.length) uyari.push('Burada anılan bazı maddeler işlem tarihinden sonra değişti: ' + sonradan.join(', ') + '. Açılan metin bugünkü metindir.');
  const status = risk ? 'risk' : eksik.length ? 'eksik' : 'incele';
  return {
    status, risk, lesson, bolumler,
    refs: [...new Set([...(lesson?.refs ?? []), ...(T?.hukum ?? []).map(([r]) => r.split(':')[0]), ...(zincir ? zincir.dayanak.map(([r]) => r.split(':')[0]) : [])])],
    headline: status === 'risk' ? 'Fark var: tespit et ve yetkili birime ilet' : status === 'eksik' ? 'Önce eksik bilgiyi tamamla' : 'Kontrol sırası hazır',
    checks: [...(zincir?.islem ?? []), ...(lesson?.steps ?? [])],
    flags: [...eksik, ...uyari],
    next: risk || eksik.length || baskaGun ? 'Eksik veya uyuşmayan bilgi doğrulanmadan sonraki aşamaya geçme.' : lesson?.next ?? 'Resmî işlem kaydını yetkili birimden doğrula.',
    legal: '../mevzuat/?q=4458%20235',
  };
}
const kucult = s => /^[A-ZÇĞİÖŞÜ][a-zçğıöşü]/u.test(s) ? s[0].toLocaleLowerCase('tr') + s.slice(1) : s;
