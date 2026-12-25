// Yerel ve salt okunur rehber: resmî sistem, kayıt veya otomatik işlem yok.
export const REHBER_GUNU = '2026-12-25';
export const REJIM_KOD_KAYNAGI = 'https://ticaret.gov.tr/data/5d4835c513b8762b40ceae4a/rejim-kodlari-yeni.pdf';
const KODLAR = Object.freeze({
  '1000': { lesson: 'kesin', text: 'Daha önce başka rejime tabi tutulmamış eşyanın kesin ihracatı' },
  '1021': { lesson: 'hir', text: 'Hariçte işleme kapsamında geçici ihraç edilmiş eşyanın kesin ihracatı' },
  '1023': { lesson: 'gecici', text: 'Aynı şekilde geri gelmek üzere geçici ihraç edilmiş eşyanın kesin ihracatı' },
  '2100': { lesson: 'hir', text: 'Serbest dolaşımdaki eşyanın hariçte işleme kapsamında geçici ihracatı' },
  '2300': { lesson: 'gecici', text: 'Önceki rejimi bulunmayan eşyanın aynı şekilde geri gelmek üzere geçici ihracatı' },
  '2600': { lesson: 'gecici', text: 'ATA Karnesi kapsamındaki geçici ihracat örneği' },
  '3141': { lesson: 'dir', text: 'Dahilde işleme geri ödeme sistemi kapsamında yeniden ihracat örneği' },
  '3151': { lesson: 'dir', text: 'Dahilde işleme şartlı muafiyet sistemine tabi eşyanın yeniden ihracatı' },
  '5100': { lesson: 'dir', text: 'Daha önce bir rejime tabi tutulmamış eşyanın dahilde işleme şartlı muafiyet sistemine girişi' },
  '6121': { lesson: 'hir', text: 'Hariçte işleme kapsamında geçici ihraç edilmiş eşyanın muafiyetsiz yeniden ithalatı' },
  '6123': { lesson: 'geri', text: 'Aynı şekilde geri gelmek üzere geçici ihraç edilmiş eşyanın muafiyetsiz yeniden ithalatı' },
  '6321': { lesson: 'hir', text: 'Hariçte işleme sonrası muafiyet kapsamında yeniden ithalat kodu' },
  '6323': { lesson: 'geri', text: 'Aynı şekilde geri gelen geçici ihraç eşyasının muafiyetli yeniden ithalat kodu' },
});
export function rejimKodu(kod) { return Object.hasOwn(KODLAR, kod) ? KODLAR[kod] : null; }

const AMAC = Object.freeze({
  kesin: { lesson:'kesin', note:'Satış ve kesin çıkış için işlem açıldığında ihracat şartlarını eşya, hedef ülke ve işlem tarihinde doğrula.' },
  dir: { lesson:'dir', note:'İthal girdiyi ilgili DİİB/Dİİ, giriş ve çıkış kalemi ile sarfiyat kayıtlarına bağla. Belge kapatma ve teminat çözümü ayrı yetkidedir.' },
  garanti: { lesson:'hir', note:'Garanti kapsamını, bedelsizlik nedenini, tamir kaydını ve ayniyeti belgele. Ücretsiz görünen faturadan otomatik muafiyet çıkarma.' },
  tamir: { lesson:'hir', note:'Tamir işçiliği ve parça bedellerini, ilk geçici ihracat kaydı ve seri numarasıyla karşılaştır. Genel ithalat hesabını HİR hesabı yerine kullanma.' },
  fuar: { lesson:'gecici', note:'Aynı şekilde geri gelecek eşya için süre, ayniyet ve varsa karne kayıtlarını teyit et. Satış veya işlemenin planlandığı durum aynı akış değildir.' },
  iade: { lesson:'geri', note:'İlk ihracat kaydı, iade nedeni ve eşyadaki değişiklikleri doğrula. Önceki ihracat avantajlarının tasfiyesi veya iadesi ayrı kontrol olabilir.' },
  zati: { lesson:'zati-bedelsiz', note:'Şahsi/ev eşyası ile ödeme yapılmayan ihracat ayrı kavramlardır. Kişisel kullanım, miktar, eşya özelliği ve uygulanan beyan usulü doğrulanır.' },
});
const ASAMA = Object.freeze({
  hareket: 'Beyan, eşya, teminat, tanımlama ve sevk şartlarını hareket idaresindeki yetkili işlem kayıtlarıyla karşılaştır.',
  transit: 'Sınır geçişinde ilgili idareyi ve geçiş kaydını doğrula. Transit idaresinin işlemi varış veya ibra değildir.',
  varis: 'Sunumu, taşıma aracı ile mühürleri karşılaştır. Kontrol sonucunu varış aşamasında kaydet, sonraki rejime geçişi ayrı kontrol et.',
  ibra: 'Hareket ve varış kayıtlarının uyumunu yetkili rejim birimi inceler. Varış bildirimi tek başına ibra değildir.',
});
const OLAY = Object.freeze({
  sure: 'Beyan kayıtlı süreyi, fiilî sunum zamanını, gecikme nedenini ve destekleyici belgeleri karşılaştır. Süreyi tarife tablosundan varsayma.',
  muhur: 'Mühür numarası, fiziksel durum, önceki tespitler ve varsa yetkili müdahale kaydı birlikte belgelenir. Eşyanın bütünlüğü ayrıca incelenir.',
  eksik: 'Kap, net ve brüt ağırlık, birim ve elleçleme kayıtlarını tutanakla karşılaştır. Eksikliğin yeri ve nedeni doğrulanmadan kişiye sorumluluk yükleme.',
  fazla: 'Fiilî miktarın birimini, taşıma/beyan kalemlerini ve ambalajı karşılaştır. Fazla eşyanın niteliğini ayrı tespit et, eşyanın otomatik teslimini varsayma.',
  bosaltma: 'Boşaltmanın zamanı, yeri, yetkilendirilmesi ve eşyanın nezaret altında olup olmadığını belgeyle incele.',
  beyan: 'Beyan kalemiyle teknik eşya tespiti ve taşıma belgeleri arasındaki somut farkları ayrı ayrı kayda geçir.',
  sunulmama: 'Son sunum yeri/zamanı, hareket ve varış ile varsa alternatif delilleri yetkili araştırma birimine ilet. Tek ekranın boşluğu, eşyanın kesin sunulmadığını göstermez.',
  varis: 'Öngörülen ve fiilî varış idarelerini, değişikliğin gerekçesini, sunum kayıtlarını ve uygulanabilir usulü doğrula.',
  tasit: 'Eski ve yeni taşıt, konteyner, mühür ve aktarmanın yer/zamanını, yetkili olay kaydıyla birlikte karşılaştır.',
  kaza: 'Olay ve bildirim zamanını, güvenlik için yapılan zorunlu işlemleri, tutanağı ve eşya bütünlüğüne ilişkin kanıtları ayır.',
  kayip: 'Kaybolan eşyayı kalem ve miktar bazında ayır. Kolluk/taşıma kayıtları ve olay zamanını yetkili gümrük birimine ilet.',
  diger: 'Hangi yükümlülüğün kime, hangi tarihte ve hangi hükme göre ait olduğunu ve somut tespiti belgele.',
});
const text = v => typeof v === 'string' ? v.trim() : '';
const dateOk = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
const set = (obj, key) => Object.hasOwn(obj, key) ? obj[key] : null;

export function evalRehber(data, input = {}) {
  const transit = data.id === 'transit';
  const code = text(input.code), codeHint = transit ? null : rejimKodu(code);
  const named = data.lessons.find(x => x.id === input.lesson) ?? null;
  const suggested = codeHint && data.lessons.find(x => x.id === codeHint.lesson);
  const transitTopic = input.transitType === 'tir' ? 'tir' : ['eksik','fazla'].includes(input.issue) ? 'kap-farki' : typeof input.issue === 'string' && Object.hasOwn(OLAY, input.issue) ? 'usulsuzluk' : input.stage === 'transit' ? 'yol' : input.stage;
  const purpose = transit ? null : set(AMAC, text(input.purpose));
  const purposeLesson = purpose && data.lessons.find(x => x.id === purpose.lesson);
  const lesson = named ?? suggested ?? purposeLesson ?? (transit ? data.lessons.find(x => x.id === transitTopic) : null) ?? null;
  const missing = [], flags = [], checks = [];
  let risk = false;
  const issue = text(input.issue), seal = text(input.seal), stage = text(input.stage);
  const stageNote = set(ASAMA, stage), incident = set(OLAY, issue);
  const date = text(input.date);
  const outsideVersion = dateOk(date) && date !== REHBER_GUNU;
  if (!dateOk(date)) missing.push('Beyanname veya işlem tarihini doğrula.');
  else if (outsideVersion) flags.push('Bu seçki ' + REHBER_GUNU + ' günü incelendi. Seçtiğin tarihte yürürlükte olan metni ve geçiş hükümlerini ayrıca doğrula. Rehber tarihsel sürüm seçmez.');
  if (!lesson) missing.push('İşlem türünü seç. Rejim kodu ancak tanımlı örneklerden biriyse ilgili rehberi önerebilir.');
  if (!text(input.description)) missing.push('Eşyanın ayırt edici tanımı eksik: cinsini ve gerekli teknik özelliği teyit et.');
  if (transit) {
    if (!['ulusal', 'ortak', 'tir'].includes(input.transitType)) missing.push('Ulusal transit, ortak transit ve TIR’dan hangisinin uygulandığını doğrula.');
    if (!stageNote) missing.push('Hareket, transit, varış veya ibra aşamasını belirt.');
    else checks.push(stageNote);
    if (!text(input.amount) && stage !== 'ibra') missing.push('Beyan edilen kap veya miktarı, birimiyle birlikte teyit et.');
    if (input.transitType === 'tir') flags.push('TIR’da karne ve ilgili sözleşme/usul kayıtları kontrol edilir. Ortak transitin MRN, GRN veya NCTS ibra adımlarını TIR’a otomatik uygulama.');
    else if (stage === 'hareket' && !['yes', 'no', 'na'].includes(input.guarantee)) missing.push('Teminat veya geçerli vazgeçme kaydını yetkili birimle teyit et.');
    if (input.guarantee === 'no' && input.transitType !== 'tir') { risk = true; flags.push('Teminat kaydı eksik veya yetersiz olarak bildirildi. Varsa geçerli muafiyet/izin ile ilgili rejimde kullanılabilir tutarı teminat birimi doğrulamalı. Sevk sonucu verilmez.'); }
    if (input.guarantee === 'na' && stage === 'hareket') flags.push('Teminat için “uygulanmaz” seçildi. Bunun hukuki dayanağını veya ilgili izin kaydını belge üzerinde teyit et.');
    if (seal === 'broken' || incident) { risk = true; flags.push(incident ?? OLAY.muhur); }
    if (seal === 'broken' && issue !== 'muhur' && incident) flags.push(OLAY.muhur);
    if (!issue || issue === 'unknown') missing.push('Fark veya olay bulunup bulunmadığı henüz doğrulanmadı.');
    if (input.transitType === 'ulusal' && issue === 'eksik') flags.push('Aynı cins serbest dolaşımda olmayan eşya ve GY m.239/1-a kapsamı doğrulanırsa varış birimi hareket idaresine uyuşmazlık bildirir. İspat süresi bildirimden itibaren 28 gündür; ilgili istisna ve yazılı uzatma şartı ayrıca kontrol edilir.');
    if (input.transitType === 'ortak' && issue === 'eksik') flags.push('Aynı cins serbest dolaşımda olmayan eşya ve GY m.240/1 kapsamı doğrulanırsa orijinal mühür durumu ve olası boşaltma/değiştirme tespiti, (a) ile (b) yolunu birbirinden ayırır.');
    if (risk) flags.push('Tespiti görevli birimin kayıtlarına ilet. İdari yaptırım ve adli bildirim şartları birbirinden ayrı değerlendirilir. Bu rehber suç, ceza, ibra veya teslim sonucu vermez.');
  } else {
    const expectedPurpose = purposeLesson && (purposeLesson.id === lesson?.id || (purposeLesson.id === 'dir' && lesson?.id === 'dir-kapatma'));
    if (purpose && expectedPurpose) checks.push(purpose.note);
    if (purposeLesson && !expectedPurpose) { risk = true; flags.push('İşlem amacı farklı bir rehberi işaret ediyor. Eşyanın yalnız geri dönmesi ile yurt dışında tamir veya işleme görmesi aynı rejim değildir. Belge ve önceki rejimle karşılaştır.'); }
    if (code && !/^\d{4}$/.test(code)) missing.push('Rejim kodu dört haneli olmalı. Belirsiz kısaltmadan işlem türü çıkarılmaz.');
    if (code && !codeHint && /^\d{4}$/.test(code)) flags.push('Bu kod rehberin doğrulanmış örnek listesinde yok. Bakanlığın kod tablosundan önceki ve talep edilen rejimi karşılaştır.');
    if (named && suggested && named.id !== suggested.id) { risk = true; flags.push('Seçilen işlem türü ile kodun işaret ettiği rehber farklı. Birleşik rejim geçmişini ve tescil kaydını doğrula; bu fark tek başına ihlal değildir.'); }
    if (codeHint) checks.push(code + ': ' + codeHint.text + '. Kod, izin veya muafiyetin uygunluğunu tek başına kanıtlamaz.');
    const gtip = text(input.gtip);
    if (gtip && (!/^[0-9.\s]+$/.test(gtip) || !/^\d{12}$/.test(gtip.replace(/[.\s]/g, '')))) missing.push('GTİP’teki eksik haneyi veya biçimi doğrula. Uygulama metinden GTİP atamaz.');
    if (lesson && ['dir','dir-kapatma','hir','geri','gecici'].includes(lesson.id) && !text(input.amount)) missing.push('Miktar ve birim, belge veya önceki işlemle eşleştirilmeli.');
    if (lesson && ['dir','dir-kapatma','hir'].includes(lesson.id) && !['yes','no'].includes(input.permit)) missing.push('İzin veya belgenin varlığını, geçerliliğini ve işlemi kapsayıp kapsamadığını yetkili kayıt üzerinden teyit et.');
    if (input.permit === 'no' && lesson && ['dir','dir-kapatma','hir'].includes(lesson.id)) { risk = true; flags.push('Belge veya izin bulunmadığı bildirildi. Sonradan düzenlenebileceğini varsayma, uygulanabilir istisna ve yetkili birim değerlendirmesini kontrol et.'); }
    if (!text(input.value) && lesson && ['kesin','dir','dir-kapatma','hir','geri'].includes(lesson.id)) flags.push('Kıymet boş. İlgili faturayı, önceki işlem kıymetini ve bu rejimin vergilendirme usulünü ayrı ayrı doğrula.');
    if (!text(input.country) && lesson && ['kesin','dir'].includes(lesson.id)) flags.push('Hedef ülke teyit edilmedi. Ürüne/ülkeye bağlı kısıtlar ve varsa belge veya TEV koşulu belirlenemez.');
    if (risk) flags.push('Belge uyuşmazlığının kanuni dayanağını ve somut tespiti ayır. Rehber, yaptırım veya teslim kararı vermez.');
  }
  const status = risk ? 'risk' : missing.length ? 'eksik' : 'incele';
  return {
    status, risk, lesson, refs: lesson?.refs ?? [],
    headline: status === 'risk' ? 'Yetkili birimle incele' : status === 'eksik' ? 'Önce eksik bilgiyi tamamla' : 'Kontrol sırası hazır',
    checks: [...checks, ...(lesson?.steps ?? [])],
    flags: [...missing, ...flags],
    next: risk || missing.length || outsideVersion ? 'Eksik veya uyuşmayan kayıtları doğrulamadan sonraki aşamayı kesinleştirme.' : lesson?.next ?? 'Resmî işlem kaydını yetkili birimden teyit et.',
    legal: transit ? '../mevzuat/?q=4458%20235' : ['dir','dir-kapatma','hir'].includes(lesson?.id) ? '../mevzuat/?q=4458%20238' : '../mevzuat/?q=4458%20235',
  };
}
