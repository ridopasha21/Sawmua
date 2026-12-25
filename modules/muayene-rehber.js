// Yerel ve salt okunur rehber: resmî sistem, kayıt veya otomatik işlem yok.
import { BELGELER, maddeAnahtarlari } from './muayene-atif.js';
import { evalTransit } from './muayene-rehber-transit.js';
export const REHBER_GUNU = '2026-12-25';
export const REJIM_KOD_KAYNAGI = 'https://ticaret.gov.tr/data/5d4835c513b8762b40ceae4a/rejim-kodlari-yeni.pdf';
// 37 no.lu kutunun birinci alt bölümü. Metinler Bakanlığın rejim kodları listesinden kısaltılmıştır.
const KODLAR = Object.freeze({
  '1000': { lesson: 'kesin', text: 'Daha önce bir rejime tabi tutulmamış eşyanın kesin ihracatı' },
  '1021': { lesson: 'hir', text: 'Hariçte işleme rejimi kapsamında geçici ihraç edilen eşyanın kesin ihracatı' },
  '1023': { lesson: 'gecici', text: 'İhraç edildiği şekliyle geri gelmek üzere geçici ihraç edilen eşyanın kesin ihracatı' },
  '1040': { lesson: 'kesin', text: 'Muafiyete tabi olmadan serbest dolaşıma girmiş ithal eşyanın kesin ihracatı' },
  '1042': { lesson: 'kesin', text: 'Muafiyetle serbest dolaşıma girmiş ithal eşyanın kesin ihracatı' },
  '1072': { lesson: 'kesin', text: 'Antrepoya alınan serbest dolaşımdaki eşyanın kesin ihracatı' },
  '2100': { lesson: 'hir', text: 'Serbest dolaşımdaki eşyanın hariçte işleme rejimi kapsamında geçici ihracatı' },
  '2123': { lesson: 'hir', text: 'Aynen geri gelmek üzere geçici çıkmış eşyanın hariçte işleme rejimine geçmesi' },
  '2151': { lesson: 'hir', text: 'Dahilde işleme şartlı muafiyet sistemindeki eşyanın hariçte işleme rejimi kapsamında geçici ihracatı' },
  '2300': { lesson: 'gecici', text: 'Daha önce bir rejime tabi tutulmamış eşyanın, aynen geri gelmek üzere geçici ihracatı' },
  '2340': { lesson: 'gecici', text: 'Muafiyetsiz serbest dolaşıma girmiş ithal eşyanın, aynen geri gelmek üzere geçici ihracatı' },
  '2342': { lesson: 'gecici', text: 'Muafiyetle serbest dolaşıma girmiş ithal eşyanın, aynen geri gelmek üzere geçici ihracatı' },
  '2600': { lesson: 'gecici', text: 'ATA Karnesi kapsamında eşyanın geçici ihracatı' },
  '3141': { lesson: 'dir', text: 'Dahilde işleme geri ödeme sistemi kapsamındaki eşyanın yeniden ihracatı' },
  '3151': { lesson: 'dir', text: 'Dahilde işleme şartlı muafiyet sistemindeki eşyanın yeniden ihracatı' },
  '4010': { lesson: 'geri', text: 'İhraç edilen eşyanın muafiyetsiz olarak serbest dolaşıma girişi' },
  '4210': { lesson: 'geri', text: 'İhraç edilen eşyanın muafiyetli olarak serbest dolaşıma girişi' },
  '5100': { lesson: 'dir', text: 'Daha önce bir rejime tabi tutulmamış eşyanın dahilde işleme şartlı muafiyet sistemine girişi' },
  '5121': { lesson: 'dir', text: 'Hariçte işleme kapsamında geçici ihraç edilen eşyanın dahilde işleme şartlı muafiyet sistemine girişi' },
  '6121': { lesson: 'hir-tamir', text: 'Hariçte işleme kapsamında geçici ihraç edilen eşyanın vergi muafiyeti uygulanmaksızın yeniden ithalatı' },
  '6123': { lesson: 'geri', text: 'Aynen geri gelmek üzere geçici ihraç edilen eşyanın vergi muafiyeti uygulanmaksızın yeniden ithalatı' },
  '6321': { lesson: 'hir-tamir', text: 'Hariçte işleme kapsamında geçici ihraç edilen eşyanın vergi muafiyetiyle yeniden ithalatı' },
  '6323': { lesson: 'geri', text: 'Aynen geri gelmek üzere geçici ihraç edilen eşyanın vergi muafiyetiyle yeniden ithalatı' },
  '6326': { lesson: 'gecici', text: 'ATA Karnesi kapsamında geçici ihraç edilen eşyanın yeniden ithalatı' },
});
export function rejimKodu(kod) { return Object.hasOwn(KODLAR, kod) ? KODLAR[kod] : null; }

const AMAC = Object.freeze({
  kesin: { lesson: 'kesin', note: 'Eşya temelli çıkıyor. Eşyanın cinsine ve varış ülkesine göre işlem tarihinde geçerli izin ve belge şartlarını kontrol et.' },
  dir: { lesson: 'dir', note: 'İthal girdiyi DİİB veya Dİİ’deki kalemle, beyannamelerle ve sarfiyat kaydıyla karşılaştır. Belge kapatma ile teminat çözümü ayrı işlemlerdir.' },
  garanti: { lesson: 'hir-tamir', note: 'Garanti kapsamını, bedelsizlik nedenini, tamir kaydını ve ayniyeti belgele. Faturada bedel yazmaması tek başına muafiyet için yeterli değildir.' },
  tamir: { lesson: 'hir-tamir', note: 'Tamir faturasında işçilik ve parça bedellerini ayır. Makinenin seri numarasını ilk çıkış kaydıyla karşılaştır.' },
  isleme: { lesson: 'hir', note: 'Eşya yurt dışında işlenecekse hariçte işleme izin belgesini veya iznini, verimlilik oranını ve ayniyet tedbirini kontrol et.' },
  fuar: { lesson: 'gecici', note: 'Eşya aynen geri gelecekse süreyi, ayniyeti ve varsa karne kayıtlarını kontrol et. Eşya satılır ya da işlenirse usul değişir.' },
  iade: { lesson: 'geri', note: 'İlk ihracat kaydını, iade nedenini ve eşyadaki değişiklikleri doğrula. İhracatta yararlanılan hak ve menfaatlerin durumunu ayrıca kontrol et.' },
  zati: { lesson: 'zati', note: 'Eşyanın kişisel kullanıma mahsus olup olmadığını, cinsini, miktarını ve uygulanacak beyan usulünü kontrol et.' },
  bedelsiz: { lesson: 'bedelsiz', note: 'Gönderimin Bedelsiz İhracat Tebliği’ndeki hangi gruba girdiğini ve yetkili mercii belirle. Bedel alınmaması kıymetin sıfır olduğu anlamına gelmez.' },
  konsinye: { lesson: 'konsinye', note: 'Kesin satış sonradan yapılacaksa birlik onayını ve sürelerini kontrol et.' },
  kiralama: { lesson: 'kiralama', note: 'Kira sözleşmesini, tercümesini, mülkiyet belgesini ve süresini kontrol et.' },
  sayilan: { lesson: 'sayilan', note: 'Teslimin İhracat Sayılan Satışlar Tebliği’ndeki hâllerden birine girip girmediğini ve belgesini kontrol et.' },
});
// Aynı konunun ayrı dersleri: aralarındaki fark çelişki sayılmaz.
const AILE = [['kesin', 'cikis', 'duzeltme', 'yerinde'], ['dir', 'dir-uretim', 'dir-kapatma', 'dir-ihlal'], ['hir', 'hir-tamir']];
const ayniKonu = (a, b) => a === b || AILE.some(x => x.includes(a) && x.includes(b));
// Ayrı dersi henüz bulunmayan konu, kendisini kapsayan derse gider.
const KAPSAYAN = { 'hir-tamir': 'hir', zati: 'zati-bedelsiz', bedelsiz: 'zati-bedelsiz', konsinye: 'diger', kiralama: 'diger', sayilan: 'diger' };
const dersBul = (data, id) => data.lessons.find(x => x.id === id) ?? data.lessons.find(x => x.id === KAPSAYAN[id]);
const IZINLI = ['dir', 'dir-uretim', 'dir-kapatma', 'dir-ihlal', 'hir', 'hir-tamir'];
/** Süre sonu: { ay } takvim ayı, { gun } gün ekler; geçersiz tarihte null. Karşılığı olmayan ay günü, ayın son gününe iner. */
export function sureSonu(iso, { ay = 0, gun = 0 } = {}) {
  if (!dateOk(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number), son = new Date(Date.UTC(y, m - 1 + ay + 1, 0));
  return new Date(Date.UTC(son.getUTCFullYear(), son.getUTCMonth(), Math.min(d, son.getUTCDate()) + gun)).toISOString().slice(0, 10);
}
/** Dersin andığı maddelerden, işlem tarihinden sonra değişenler: [['GK:241', '2022-11-03'], …] */
export function sonradanDegisen(data, lesson, date) {
  if (!data.degisiklik || !lesson || !dateOk(date)) return [];
  const metin = []; const topla = x => { if (typeof x === 'string') metin.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(topla); };
  topla(lesson);
  return maddeAnahtarlari(...metin).filter(k => data.degisiklik[k] > date).map(k => [k, data.degisiklik[k]]);
}
const degisenYaz = ([k, t]) => { const [b, m] = k.split(':'); return `${BELGELER[b].kisa} m.${m} (${t.split('-').reverse().join('.')})`; };
const text = v => typeof v === 'string' ? v.trim() : '';
const dateOk = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
const set = (obj, key) => Object.hasOwn(obj, key) ? obj[key] : null;

export function evalRehber(data, input = {}) {
  if (data.id === 'transit') return evalTransit(data, input, { gun: REHBER_GUNU, degisen: (d, x, gun) => sonradanDegisen(d, x, gun).map(degisenYaz) });
  const code = text(input.code), codeHint = rejimKodu(code);
  const named = data.lessons.find(x => x.id === input.lesson) ?? null;
  const suggested = codeHint && dersBul(data, codeHint.lesson);
  const purpose = set(AMAC, text(input.purpose));
  const purposeLesson = purpose && dersBul(data, purpose.lesson);
  const lesson = named ?? suggested ?? purposeLesson ?? null;
  const missing = [], flags = [], checks = [];
  let risk = false;
  const date = text(input.date);
  const outsideVersion = dateOk(date) && date !== REHBER_GUNU;
  if (!dateOk(date)) missing.push('Beyanname veya işlem tarihini doğrula.');
  else if (outsideVersion) flags.push('Bu seçki ' + REHBER_GUNU + ' günü incelendi. Seçtiğin tarihte yürürlükte olan metni ve geçiş hükümlerini ayrıca doğrula. Rehber tarihsel sürüm seçmez.');
  const degisen = sonradanDegisen(data, lesson, date);
  if (degisen.length) flags.push('Bu konudaki şu maddeler işlem tarihinden sonra değişti: ' + degisen.map(degisenYaz).join(', ') + '. Açılan metin bugünkü metindir. İşlem tarihinde yürürlükte olan metni ayrıca bul.');
  if (!lesson) missing.push('İşlem türünü seç ya da rejim kodunu yaz.');
  if (!text(input.description)) missing.push('Eşyanın cinsi ve ayırt edici teknik özellikleri eksik. Dosyadan teyit et.');
  const expectedPurpose = purposeLesson && ayniKonu(purposeLesson.id, lesson?.id);
  if (purpose && expectedPurpose) checks.push(purpose.note);
  if (purposeLesson && !expectedPurpose) { risk = true; flags.push('İşlem amacı farklı bir rehberi işaret ediyor. Eşyanın yalnız geri dönmesi ile yurt dışında tamir veya işleme görmesi aynı rejim değildir. Belge ve önceki rejimle karşılaştır.'); }
  if (code && !/^\d{4}$/.test(code)) missing.push('Rejim kodu dört haneli olmalı. Belirsiz kısaltmadan işlem türü çıkarılmaz.');
  if (code && !codeHint && /^\d{4}$/.test(code)) flags.push('Bu kod rehberde işlenen kodlar arasında yok. Bakanlığın rejim kodları listesinden önceki ve talep edilen rejimi karşılaştır.');
  if (named && suggested && !ayniKonu(named.id, suggested.id)) { risk = true; flags.push('Seçilen işlem türü ile kodun işaret ettiği rehber farklı. Birleşik rejim geçmişini ve tescil kaydını doğrula; bu fark tek başına ihlal değildir.'); }
  if (codeHint) checks.push(code + ': ' + codeHint.text + '. Kod, izin veya muafiyetin uygunluğunu tek başına kanıtlamaz.');
  const gtip = text(input.gtip);
  if (gtip && (!/^[0-9.\s]+$/.test(gtip) || !/^\d{12}$/.test(gtip.replace(/[.\s]/g, '')))) missing.push('GTİP’i 12 haneli olarak kontrol et. Rehber eşya açıklamasından GTİP belirlemez.');
  if (lesson && [...IZINLI,'geri','gecici'].includes(lesson.id) && !text(input.amount)) missing.push('Miktarı ve ölçü birimini belgeyle veya önceki işlem kaydıyla karşılaştır.');
  if (lesson && IZINLI.includes(lesson.id) && !['yes','no'].includes(input.permit)) missing.push('İzin veya belgenin varlığını, geçerliliğini ve işlemi kapsayıp kapsamadığını yetkili kayıt üzerinden teyit et.');
  if (input.permit === 'no' && lesson && IZINLI.includes(lesson.id)) { risk = true; flags.push('Belge veya izin bulunmadığı bildirildi. Sonradan düzenlenebileceğini varsayma, uygulanabilir istisna ve yetkili birim değerlendirmesini kontrol et.'); }
  if (!text(input.value) && lesson && ['kesin',...IZINLI,'geri'].includes(lesson.id)) flags.push('Kıymet girilmedi. Faturayı, önceki işlemdeki kıymeti ve bu rejimde uygulanacak vergilendirme usulünü ayrı ayrı kontrol et.');
  if (!text(input.country) && lesson && ['kesin','dir'].includes(lesson.id)) flags.push('Varış ülkesi belirtilmedi. Eşyaya ve ülkeye bağlı kısıtlar ile belge veya telafi edici vergi (TEV) şartı varsa ayrıca kontrol et.');
  if (risk) flags.push('Belgedeki farkı somut olarak yaz. Yaptırım değerlendirilecekse kanuni dayanağı ayrıca göster. Rehber, yaptırım veya teslim kararı vermez.');
  const status = risk ? 'risk' : missing.length ? 'eksik' : 'incele';
  return {
    status, risk, lesson, refs: lesson?.refs ?? [],
    headline: status === 'risk' ? 'Yetkili birimle incele' : status === 'eksik' ? 'Önce eksik bilgiyi tamamla' : 'Kontrol sırası hazır',
    checks: [...checks, ...(lesson?.steps ?? [])],
    flags: [...missing, ...flags],
    next: risk || missing.length || outsideVersion ? 'Eksik veya uyuşmayan kayıtları doğrulamadan sonraki aşamayı kesinleştirme.' : lesson?.next ?? 'Resmî işlem kaydını yetkili birimden teyit et.',
    legal: IZINLI.includes(lesson?.id) ? '../mevzuat/?q=4458%20238' : '../mevzuat/?q=4458%20235',
  };
}
