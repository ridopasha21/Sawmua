// Hızlı kargo: arayüz. Kurallar modules/kargo.js’te, veri data/kargo/’da. Girilen bilgiler saklanmaz ve gönderilmez.
import { cezaKararRehberi } from '../modules/ceza-karar-rehberi.js';
import { CEZA_TABANI } from '../modules/ceza-tabani.js';
import { SON_DONEM } from '../modules/donem.js';
import { KATMANLAR, DUZENLEMELER, KONTROL, KODLAR, CELISKILER } from '../data/kargo/mevzuat.js';
import { ESYA } from '../data/kargo/esya.js';
import { KATEGORILER, SORULAR } from '../data/kargo/sss.js';
import { OLAYLAR, TEST } from '../data/kargo/olaylar.js';
import { ithalatYolu, ihracatYolu, maktuVergi, ISLEMLER, maddeBul, atifKaydi, atifParcala, ara } from '../modules/kargo.js';
import { ithalatVergileri } from '../modules/yolcu.js';
import { atifAcici, resmiMetinKutusu } from '../modules/madde-metni.js';
import { vergiOzeti } from '../modules/gtip-karti.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const trTarih = s => s ? s.split('-').reverse().join('.') : '';
const para = s => s == null ? '—' : Number(s).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
const bugun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
const kisalt = (t, n) => t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)) + '…';
$('#kontrol').textContent = 'Kaynaklar son kontrol: ' + trTarih(KONTROL) + ' · Şubat 2026’daki genel alışveriş değişikliği ve 2026/4 sayılı Genelge işlendi; 31.12.2026 tarihli 12193 ayrıca eklendi.';

// ---------- Atıflar ----------
const KISA = { ck12193: '12193 sayılı Karar', kanun: 'GK', k5607: '5607', karar: 'Karar', yonetmelik: 'GY', kargo: 'Tebliğ', ihryon: 'İhracat Yön.', bitki: 'Bitki Karantinası Yön.', kdvteb: 'KDV Uygulama Tebliği', g22: 'Genelge', g23: 'Genelge 2023/4', g13: 'Genelge 2013/33', sss: 'Bakanlık SSS' };
const refAd = r => { const b = maddeBul(r), no = r.split(':')[1]; return b ? (KISA[b.duzenleme.id] ?? b.duzenleme.ad) + (no ? ' ' + no : '') : r; };
const refLink = r => { const b = maddeBul(r); const c = b?.katman?.bagli === false ? ' ref-aciklayici' : b?.katman?.bagli === 'idare' ? ' ref-genelge' : ''; return `<button type="button" class="ref${c}" data-ref="${esc(r)}">${esc(refAd(r))}</button>`; };
const refler = l => (l ?? []).map(refLink).join(' ');
atifAcici({
  bilgi: ref => { const b = atifKaydi(ref); if (!b) return null; const no = ref.split(':')[1] ?? '', tek = b.duzenleme.maddeler.length === 1 ? b.duzenleme.maddeler[0] : null, m = b.madde ?? tek;
    return { baslik: b.duzenleme.ad + (no ? ' ' + no : ''), ozet: m?.ozet, ozetBaslik: b.tam ? 'Özet' : 'Maddenin özeti', muayene: m?.muayene, url: b.duzenleme.url }; },
  git: ref => goster(ref),
});
// Açıklama metni: içindeki madde atıfları dokununca o maddeyi hemen altında açar. Aynı atıf bir paragrafta yalnız ilk geçtiği yerde düğme olur.
function A(metin, belge) {
  const gorulen = new Set();
  return atifParcala(metin, belge).map(p => !p.ref || gorulen.has(p.ref) ? esc(p.metin) : (gorulen.add(p.ref), `<button type="button" class="ref ref-metin" data-ref="${esc(p.ref)}" title="Maddenin metnini aç">${esc(p.metin)}</button>`)).join('')
    .replace(/\(?<button[^>]*>[^<]*<\/button>(?:’\p{L}+|[).,;:]+)*/gu, '<span class="atif-yan">$&</span>');   // parantez ve ek, atıftan ayrı satıra düşmesin
}
// Kanun → uygulama düzenlemesi → genelge → somut olay zinciri
function zincir(dayanaklar, olay) {
  const grup = k => [...new Set(dayanaklar)].filter(r => maddeBul(r)?.duzenleme.katman === k);
  const h = (ad, l) => `<li><span>${ad}</span> ${l.length ? refler(l) : '<em>yok</em>'}</li>`;
  return `<ol class="zincir">${h('Kanun', grup('kanun'))}${h('Uygulama düzenlemesi', grup('duzenleyici'))}${h('Genelge', grup('genelge'))}<li><span>Somut olaya uygulanışı</span> ${esc(olay)}</li></ol>`;
}

// ---------- Sekmeler ----------
const SEKMELER = ['yol', 'ithalat', 'ihracat', 'esya', 'muayene', 'vergi', 'ceza', 'sss', 'olaylar', 'mevzuat'];
function sekme(id) {
  if (!SEKMELER.includes(id)) id = 'yol';
  for (const s of SEKMELER) { $('#' + s).hidden = s !== id; const t = $('#t-' + s); t.setAttribute('aria-selected', String(s === id)); t.tabIndex = s === id ? 0 : -1; }
  if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
}
for (const s of SEKMELER) $('#t-' + s).addEventListener('click', () => sekme(s));
$('.tasit-sekmeler').addEventListener('keydown', e => {
  const i = SEKMELER.findIndex(s => $('#t-' + s).getAttribute('aria-selected') === 'true'), n = SEKMELER.length;
  if (e.key === 'ArrowRight') { sekme(SEKMELER[(i + 1) % n]); $('#t-' + SEKMELER[(i + 1) % n]).focus(); }
  if (e.key === 'ArrowLeft') { sekme(SEKMELER[(i + n - 1) % n]); $('#t-' + SEKMELER[(i + n - 1) % n]).focus(); }
});

// ---------- Hangi yol? ----------
const B = [['', 'Bilinmiyor'], ['1', 'Evet'], ['0', 'Hayır']];
const alan = ([ad, etiket, sec]) => `<label data-alan="${ad}"><span>${esc(etiket)}</span>${sec === 'sayi' ? `<input name="${ad}" inputmode="decimal" placeholder="Bilinmiyor">`
  : `<select name="${ad}">${sec.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select>`}</label>`;
const bool = v => v === '' || v == null ? null : v === '1';
const FORM = {
  ithalat: [['tur', 'Kolide ne var?', [['', 'Seç'], ...ESYA.map(e => [e.id, e.ad])]], ['sart', 'Şart', B], ['alici', 'Alıcı kim?', [['', 'Bilinmiyor'], ['gercek', 'Gerçek kişi'], ['tuzel', 'Tüzel kişi (şirket, dernek)']]],
    ['ticari', 'Ticari miktar ya da mahiyette mi?', B], ['kiymet', 'Kıymet (navlun dahil, Avro)', 'sayi'], ['kg', 'Brüt ağırlık (kg)', 'sayi'], ['senet', 'Bu ay aynı kişiye kaçıncı gönderi?', [['', 'Bilinmiyor'], ...[1, 2, 3, 4, 5].map(n => [String(n), String(n)]), ['6', '6 ya da daha fazla']]],
    ['ab', 'AB ülkesinden doğrudan mı geldi?', B], ['otv4', 'ÖTV (IV) sayılı listede mi?', B]],
  ihracat: [['tur', 'Ne gönderiliyor?', [['', 'Seç'], ['genel', 'Satılmış eşya ya da hediye'], ['konsinye', 'Konsinye: satılmadan yurt dışı depoya'], ['numune', 'Numune'], ['dokuman', 'Doküman'], ['gecici', 'Geri dönecek eşya (tamir, sergi)'], ['izinli', 'İzne ya da belgeye tabi eşya'], ['yasak', 'İhracı yasak eşya'], ['uyarici', 'Uyuşturucu ya da uyarıcı madde']]],
    ['izin', 'İzin ya da uygunluk belgesi var mı?', B], ['kiymet', 'Değer (Avro)', 'sayi'], ['kg', 'Brüt ağırlık (kg)', 'sayi'], ['iade', 'KDV iadesi, teşvik ya da ayniyet tespiti konusu mu?', B],
    ['yol', 'Taşıma yolu', [['', 'Bilinmiyor'], ['hava', 'Hava'], ['kara', 'Kara']]], ['hat', 'Hat', [['', 'Henüz belli değil'], ['sari', 'Sarı'], ['kirmizi', 'Kırmızı']]]],
};
let yon = 'ithalat';
const F = $('#yol-form');
function yonCiz(y) {
  yon = y; $('#yon-sec').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.yon === y)));
  $('#yol-baslik').textContent = y === 'ithalat' ? 'Gelen gönderi hangi yoldan geçer?' : 'Giden gönderi hangi beyannameyle çıkar?';
  $('#yol-alanlar').innerHTML = FORM[y].map(alan).join(''); $('#yol-sonuc').innerHTML = ''; alanGoster();
}
// Seçilen eşyada sonucu etkilemeyen alanlar gizlenir.
function alanGoster() {
  const tur = F.elements.tur.value, goster = (ad, v) => { const l = F.querySelector(`[data-alan="${ad}"]`); if (l) l.hidden = !v; };
  let ipucu = '';
  if (yon === 'ithalat') {
    const e = ESYA.find(x => x.id === tur), kisa = e && ['gelmez', 'sozlu', 'kosulsuz'].includes(e.yol), muaf = e?.yol === 'sartli';
    goster('sart', e?.sart); if (e?.sart) F.querySelector('[data-alan="sart"] span').textContent = e.sart;
    for (const a of ['alici', 'ticari', 'kiymet', 'kg']) goster(a, !kisa && !(a === 'alici' && e?.yol === 'kontrol'));
    for (const a of ['senet']) goster(a, !kisa && !muaf && !['disi', 'kontrol'].includes(e?.yol));
    for (const a of ['ab', 'otv4']) goster(a, !kisa && !muaf && !['disi', 'kontrol'].includes(e?.yol) && !['kitap', 'model'].includes(tur));
    ipucu = e?.not ?? '';
  } else {
    const kisa = ['yasak', 'uyarici', 'gecici', 'dokuman'].includes(tur);
    goster('izin', tur === 'izinli'); for (const a of ['kiymet', 'kg', 'iade', 'yol', 'hat']) goster(a, !kisa);
  }
  $('#yol-ipucu').textContent = ipucu;
}
$('#yon-sec').addEventListener('click', e => { const b = e.target.closest('[data-yon]'); if (b) yonCiz(b.dataset.yon); });
F.addEventListener('change', e => { if (e.target.name === 'tur') { if (F.elements.sart) F.elements.sart.value = ''; $('#yol-sonuc').innerHTML = ''; alanGoster(); } });
F.addEventListener('reset', () => setTimeout(() => { $('#yol-sonuc').innerHTML = ''; alanGoster(); }));
const renk = k => ({ 'bgb-muaf': 'uygun', 'bgb-vergi': 'uygun', 'ihr-bgb': 'uygun', inceleme: 'eksik', gelmez: 'uygun-degil', 'ihr-olmaz': 'uygun-degil' })[k] ?? 'istisna';
F.addEventListener('submit', e => {
  e.preventDefault();
  try {
    const g = Object.fromEntries(new FormData(F)); for (const k of ['sart', 'ticari', 'ab', 'otv4', 'izin', 'iade']) if (k in g) g[k] = bool(g[k]);
    const r = yon === 'ithalat' ? ithalatYolu({ ...g, tarih: bugun }) : ihracatYolu(g);
    $('#yol-sonuc').innerHTML = `<article class="panel sonuc-kutu s-${renk(r.secenekler[0].kod)}" tabindex="-1"><p class="sonuc-baslik">${r.secenekler.length > 1 ? 'Seçenekler' : 'İzlenecek yol'}</p>
      <ol class="secenekler">${r.secenekler.map(s => `<li><strong>${esc(s.ad)}</strong><p>${A(s.neden)}</p>${s.kodu ? `<p><strong>Kod:</strong> ${esc(s.kodu)}</p>` : ''}${s.sonraki ? `<p>${A(s.sonraki)}</p>` : ''}<p class="iliski"><span>Dayanak:</span> ${refler(s.dayanak)}</p></li>`).join('')}</ol>
      ${r.adimlar.length ? `<h3>Nasıl bu sonuca varıldı?</h3><ol class="adimlar">${r.adimlar.map(a => `<li><strong>${esc(a.soru)}</strong> ${A(a.cevap)} ${refler(a.dayanak)}</li>`).join('')}</ol>` : ''}
      ${r.dikkat.length ? `<h3>Dikkat</h3><ul>${r.dikkat.map(x => `<li>${A(x)}</li>`).join('')}</ul>` : ''}
      ${r.belgeler.length ? `<h3>Bakılacak belgeler</h3><ul>${r.belgeler.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${['bgb-vergi', 'detayli'].includes(r.secenekler[0].kod) ? '<div class="tasit-dugmeler"><button type="button" data-git="vergi">Vergisini hesapla</button></div>' : ''}
      <p class="muted">Bu sonuç idari karar değildir; eşyanın ve belgelerin incelenmesine yardımcı olur.</p></article>`;
    $('#yol-sonuc article').focus();
  } catch (err) { $('#yol-sonuc').innerHTML = `<p class="uyari">${esc(err.message)}</p>`; }
});
document.addEventListener('click', e => { const b = e.target.closest('[data-git]'); if (b) { sekme(b.dataset.git); $('#t-' + b.dataset.git).focus(); scrollTo({ top: 0 }); } });
yonCiz('ithalat');

// ---------- Anlatım ----------
const BOLUM = (baslik, ...p) => `<details class="sss-madde"><summary>${esc(baslik)}</summary>${p.join('')}</details>`;
const P = t => `<p>${A(t)}</p>`;
const L = (...l) => `<ul>${l.map(t => `<li>${A(t)}</li>`).join('')}</ul>`;
const N = (...l) => `<ol>${l.map(t => `<li>${A(t)}</li>`).join('')}</ol>`;
const KART = (...l) => `<div class="kart-izgara">${l.map(([b, t]) => `<div><b>${esc(b)}</b><p>${A(t)}</p></div>`).join('')}</div>`;
const TABLO = (basliklar, satirlar) => `<div class="tablo-kap"><table class="bilgi-tablo"><thead><tr>${basliklar.map(b => `<th>${esc(b)}</th>`).join('')}</tr></thead><tbody>${satirlar.map(s => `<tr>${s.map((h, i) => `<td${i ? ` data-ad="${esc(basliklar[i])}"` : ''}>${i === s.length - 1 && Array.isArray(h) ? refler(h) : A(h)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

$('#ithalat').innerHTML = `<div class="panel"><h2>Gelen gönderi: önce resmin tamamı</h2>${P('Kargoyla gelen her koli dört kapıdan birinden geçer. İşin yarısı, koliyi doğru kapıya koymaktır.')}
  ${KART(['1. Vergisiz, kolay beyan', 'Kitap, numune, yolcu eşyası, test eşyası gibi Karar m.126/1-a’da sayılan gruplar. Operatör yüzlerce gönderiyi tek basitleştirilmiş beyannamede verir.'],
    ['2. Tek oranlı vergi', 'Raporlu ya da reçeteli ilaç ve takviye ile şirkete gelen 22 Avro’ya kadar eşya. Bütün vergilerin yerine %30 ya da %60 alınır (Karar m.62/1, 62/3).'],
    ['3. Detaylı beyan', 'Genel ithalat hükümleri uygulanır. Şartları karşılayan gönderide yetkili operatör alıcı adına detaylı beyan verebilir (Karar m.126/1-b). Alıcı işlemi kendisi veya gümrük müşaviri aracılığıyla da yürütebilir (GK m.225/1).'],
    ['4. Operatörün yetkisi dışında', 'Özel beyan yollarından birine girmeyen şirket eşyasında, ticari eşyada veya kıymet sınırını aşan gönderide genel usul izlenir. Beyanı eşya sahibi, doğrudan temsilcisi veya gümrük müşaviri verebilir (GK m.225/1).'])}</div>`
  + BOLUM('Koli gelince sırayla ne olur?', N('Taşıma aracı gelir; gönderiler özet beyanla ya da süresinde verilen basitleştirilmiş beyannameyle bildirilir (Tebliğ m.10/1).', 'Koli barkod okuyucudan ve X-ray’den geçer, dört gruba ayrılır (Tebliğ m.9/1).', 'Okunan barkodlardan boşaltma listesi oluşur ve beyannameyle karşılaştırılır (Tebliğ m.9/2).', 'Risk analizi hattı belirler; gerekirse koli açılır (Tebliğ m.11).', 'Vergi varsa tahakkuk eder, operatör alıcıdan tahsil eder (Tebliğ m.12/2).', 'Eşya teslim edilir. Operatör teslim tarihini ve alıcı bilgisini üç iş günü içinde bildirir (Tebliğ m.10/12).'))
  + BOLUM('Şubat 2026’dan önce ve sonra', P('Eskiden kişiye gelen 30 Avro’ya kadar eşya tek oranlı vergiyle geçiyordu. 7 Ocak 2026’da yayımlanan Karar bu yolu ilaç ve takviyeyle sınırladı (Karar m.62/1). Karar m.126/1-b’deki “30 Avro’yu aşan” sözü de kalktı.'), P('Sonuç: 5 Avro’luk eşya da olsa artık ya özel gruplardan birine girer ya da detaylı beyan ister. Eski metinlerde kişinin alışverişi için 22, 30 ya da 150 Avro gibi kalkmış sınırlar görürsen güncel Karara bak.'), P('Şirkete gelen eşyada 22 Avro sınırı hâlâ geçerlidir (Karar m.62/3).'))
  + BOLUM('1 Ocak 2027 · bilimsel ve teknolojik Ar-Ge eşyası', P('12193 sayılı Cumhurbaşkanı Kararı ile 2009/15481 sayılı düzenlemeye eklenen hüküm yalnız bilimsel veya teknolojik araştırma, geliştirme ve benzeri amaçlı ticari miktar ve mahiyette olmayan gönderileri kapsar. Brüt 30 kg ve 30 Avro sınırları birlikte aranır. Tek ve maktu vergi öngörülür; genel tüketici alışverişinde eski 30 Avro kolaylığı geri gelmiş değildir.'), P('Bakanlık eşya türlerini ve kimlerin ithal edebileceğini belirlemeye yetkilidir. Uygulama belirlemesi doğrulanmadan kesin vergi veya beyan yolu verilmez. MODEL ve TEST muafiyetleri ayrı hükümlerdir.'), refler(['ck12193:m.1','ck12193:m.3','ck12193:m.4']))
  + BOLUM('Dört sınır: kıymet, ağırlık, sayı, mahiyet', TABLO(['Grup', 'Kıymet', 'Ağırlık', 'Ayda taşıma senedi', 'Dayanak'], [
    ['Kişisel kitap', '1500 Avro', '30 kg', 'En çok 5', ['karar:m.45', 'karar:m.62/2', 'kargo:m.10/10']], ['Raporlu ilaç, takviye', '1500 Avro', '30 kg', 'En çok 5', ['karar:m.62/1', 'karar:m.62/5']],
    ['Şirkete gelen eşya', '22 Avro', '30 kg', 'En çok 5', ['karar:m.62/3']], ['Ar-Ge modeli', '30 Avro', 'Yazılı değil', 'En çok 5', ['g22:III/B']], ['1 Ocak 2027 Ar-Ge eşyası', '30 Avro', '30 kg brüt', 'Uygulama teyidi gerekli', ['ck12193:m.1','ck12193:m.3']],
    ['Numune', 'Yok', 'Yok', 'Yazılı değil', ['kargo:m.9/5']], ['Yolcu eşyası, diplomatik eşya', 'Yok', 'Yok', 'Yazılı değil', ['karar:m.62/6']], ['Kişiye detaylı beyan', '1500 Avro', 'Bakanlık SSS’si 30 kg der', 'Yazılı değil', ['karar:m.126/1-b']]]), P('Ortak şart hepsinde aynıdır: eşya ticari miktar ve mahiyette olmayacak. Numune ve test eşyası firma adına gelir ama satılmak için değildir.'))
  + BOLUM('Detaylı beyanda neye bakılır?', L('Beyanı operatör veriyorsa yetki şartlarını kontrol et. Bu kapsamda alıcı gerçek kişi olmalı (Tebliğ m.10/13).', 'Operatörün detaylı beyanında BİLGE’de BS20 kodunu kontrol et. Bu işlemde YKTS kaydı aranmaz (Genelge I/2).', 'GTİP eşyaya uyuyor mu? Vergi, izin ve ürün güvenliği bu koda bağlıdır.', 'Kıymet navlunla birlikte mi yazılmış (Karar m.63/3)?', 'İzin ya da denetim gerekiyor mu? Karar m.112’deki kolaylık detaylı beyanda uygulanmaz (Genelge I/2).'), P('Vergiyi “Vergi Hesabı” sekmesinden, eşyaya bağlı önlemleri Araştırma sayfasından kontrol et.'))
  + BOLUM('Basitleştirilmiş beyannamede geçen kodlar', TABLO(['Kod', 'Ne için?', 'Dayanak'], KODLAR.map(k => [k.kod, k.ne, [k.d]])), P('Yalnız resmî metinde açıklamasını gördüğümüz kodlar yazıldı; tam liste Genelgenin ekindedir.'))
  + BOLUM('Alıcı istemezse: iade, terk, süre', L('Mahrecine iade: operatörün beyanıyla eşya geldiği ülkeye döner (Tebliğ m.13/3). Maktu vergisi alınmışsa eşya muayene edilir ve taşıma senedi beyannamede iptal edilir (Tebliğ m.13/4).', 'Terk: alıcı eşyayı masrafsız olarak gümrüğe bırakabilir (GK m.164).', 'Süre: hava ve kara yolunda işlemler 20 günde bitirilir (GK m.46). Hiç başlanmazsa eşya tasfiye edilir (GK m.50).', 'Teslimden sonra iade: üç ay içinde başvurulur, eşya gerçek satıcısına yollanır, beyanname iptal edilir (GY m.129).'))
  + BOLUM('Postayla gelirse ne değişir?', P('Hangi eşyanın geleceği ve sınırlar aynıdır. Beyan biçimi değişir: ticari olmayan eşyada gönderenin doldurduğu posta formu beyanname yerine geçer (GY m.459, GK m.175).'), L('Koli, posta memuru huzurunda ve örnekleme yöntemiyle muayene edilir (GY m.460).', 'Vergiyi PTT tahsil eder, bir hafta içinde öder (GY m.462).', 'Ticari olmayan eşyada formdaki farktan ceza aranmaz (GY m.474).'));

$('#ihracat').innerHTML = `<div class="panel"><h2>Giden gönderi: önce resmin tamamı</h2>${P('Kargoyla ihracat, küçük satıcının beyanname masrafı olmadan yurt dışına mal satmasını sağlar. Operatör göndericiyi vekâletname istemeden temsil eder (Tebliğ m.7).')}
  ${KART(['Sınır', 'Brüt 600 kg ve 30.000 Avro. İkisi birlikte aranır; biri aşılırsa normal ihracat beyannamesi verilir (Tebliğ m.10/7).'], ['Kod', 'En az altı hane. On ikili kod şartı kalktı (Tebliğ m.10/5).'], ['Onay', 'İhracatçı birliği onayı aranmaz (Tebliğ m.18/2).'], ['KDV', 'Göndericinin bilgisini taşıyan onaylı beyanname, istisnanın belgesidir.'])}</div>`
  + BOLUM('Gönderi çıkarken sırayla ne olur?', N('Gönderici faturayı ve eşya bilgisini operatöre verir. Gerekli bilgileri taşıyan e-irsaliye eklenirse fatura eklenmemiş beyan kabul edilebilir (GY m.153/3).', 'Operatör ağırlığı, değeri ve eşyanın yasak ya da izinli olup olmadığını kontrol eder.', 'Basitleştirilmiş ihracat beyannamesi verilir; bir beyannamede en çok 2.500 taşıma senedi bulunur (Genelge I/3).', 'Risk analizi hattı belirler. Kırmızı hattaki eşya depoya alınır ve muayene edilir (Tebliğ m.10/14).', 'Eşya uçağa ya da transit rejimiyle kara taşıtına yüklenir (Tebliğ m.10/8, 10/9).', 'İade ya da teşvik konusu değilse beyan, taşıt gittikten sonraki 24 saat içinde düzeltilebilir (Tebliğ m.10/6).'))
  + BOLUM('600 kg ve 30.000 Avro nereden geliyor?', P('Karar m.126/1-c’de hâlâ 30 kg ve 1500 Avro yazar. Aynı madde Bakanlığa bu sınırları artırma yetkisi verir. Bakanlık yetkisini kullandı ve bugünkü sınırları Tebliğ m.10/7’ye yazdı (3 Ocak 2026).'), P('Operatör bir siparişi yalnız sınıra sığdırmak için bölüyorsa taşıma senetlerini, faturayı ve alıcıyı yan yana koy.'))
  + BOLUM('KDV ve ÖTV istisnası', P('KDV Genel Uygulama Tebliği, kargo şirketi adına düzenlenen ve göndericinin bilgisini taşıyan onaylı beyannameyi istisnanın belgesi sayar.'), L('Göndericinin unvanı ve vergi numarası doğru olmalı.', 'Eşya, faturadaki eşya olmalı. Gerçekte çıkmayan mal için beyan verilmesi 5607 m.3’teki hayali ihracat yönünden incelenir.', 'İade konusu eşyada 24 saatlik düzeltme kolaylığı yoktur (Tebliğ m.10/6).'))
  + BOLUM('Konsinye: satılmadan yurt dışı depoya', P('Pazaryerinin Almanya deposuna henüz satılmamış mal yollamak konsinye ihracattır. KNSY kodu, 1000 rejim kodu ve proforma faturayla basitleştirilmiş beyan verilir (Tebliğ m.10/17, Genelge I/3).'), L('Kesin satış bir yıl içinde yapılır; süre uzatılmaz (Tebliğ m.10/18, İhracat Yönetmeliği m.9/7).', 'Satılmayan eşya geri getirilir (Tebliğ m.10/19).', 'Dönüşte geri gelen eşya kuralları uygulanır (Tebliğ m.10/20, 13).'))
  + BOLUM('Geri dönecek eşya: tamir, sergi, deneme', P('Operatörün yetkisi ihracat rejimindeki eşya içindir (Karar m.126/1-c). Tamir için gidip dönecek cihaz satış gibi çıkarılırsa dönüşte aynı cihaz olduğunu ispatlamak zorlaşır. Kendi rejiminin beyannamesi verilir, seri numarası yazılır.'))
  + BOLUM('İhraç edilen eşya geri gelirse', P('Müşteri ürünü beğenmeyip geri yolladı. Üç yıl içinde ve ihraç edildiği durumda dönen eşya gümrük vergisinden muaftır (GK m.168, 169).'), N('İhracat beyannamesini ve taşıma senedini bul.', 'Eşyayla karşılaştır: cins, marka, model, seri numarası. Kullanılmış olması tek başına engel değildir (Genelge 2013/33).', 'Yararlanılan teşvik ve iadenin geri verildiğini gösteren belgeyi iste; KDV ya da ÖTV istisnası varsa bu vergiler tahsil edilir (Tebliğ m.13/2).', 'Vergi dairesine bildirim yap (Genelge 2013/33).'), P('Basitleştirilmiş beyanla dönüşte de 600 kg ve 30.000 Avro sınırı uygulanır (Tebliğ m.13/1).'))
  + BOLUM('Yasak ve izinli eşya', L('Uyuşturucu ya da uyarıcı etkili madde kargoyla çıkmaz (Genelge IV/7).', 'İhracı yasak eşyada müdürlük hemen haberdar edilir (Tebliğ m.9/3). Yasak kanundan geliyorsa 5607 m.3/8, idari düzenlemeden geliyorsa GK m.235/2-a değerlendirilir.', 'İzne tabi eşya, izin olmadan yüklenmez. Kargo kolaylığı izin şartını kaldırmaz (GK m.235/2-b).', 'Eski eser olabilecek sikke, kitap ve heykelde ilgili müzenin görüşü gelmeden çıkışa izin verme.'))
  + BOLUM('Kara yoluyla ihracat', P('Kara yolu kargosu yalnız Genelge I/5’te sayılan yetkili müdürlüklerden yapılır. Eşya transit rejimiyle gider; ulusal ve ortak transitte asıl sorumlu operatördür (Tebliğ m.10/9).'))
  + BOLUM('Postayla gönderilirse', P('Ticari eşya beyannameyle çıkar (GY m.463). Ticari olmayan eşyada posta formu yeterlidir (GK m.175). Formdaki farktan ticari olmayan eşyada ceza aranmaz (GY m.475).'));

const YOL_AD = { kontrol: 'Uygulama koşulları teyit edilmeli', gelmez: 'Gelemez', sozlu: 'Ayrılır, sözlü beyanla teslim', kosulsuz: 'Kolay beyan, vergisiz', sartli: 'Şartı varsa kolay beyan', kiymetli: 'Şart ve sınır içinde kolay beyan', disi: 'Kolay beyan yok', 'gercek-genel': 'Kişide detaylı beyan' };
$('#esya').innerHTML = `<div class="panel"><h2>Gelen eşyada yasaklar ve şartlar</h2>${P('Türe dokun: kural, şart, istenen belge ve şart sağlanmazsa ne olacağı açılır. İhracat yasakları “İhracat” sekmesindedir.')}</div>`
  + [['Kargoyla gelemeyenler', ['gelmez']], ['Beyannameye konmayıp ayrılanlar', ['sozlu']], ['Kolay beyana giremeyenler', ['disi', 'gercek-genel']], ['Şartla gelenler', ['sartli', 'kiymetli', 'kontrol']], ['Doğrudan muaf olanlar', ['kosulsuz']]].map(([b, y]) => `<section class="sss-grup"><h2>${esc(b)}</h2>${ESYA.filter(e => y.includes(e.yol)).map(e => `<details class="sss-madde" id="esya-${e.id}"><summary>${esc(e.ad)}</summary><p><strong>${esc(YOL_AD[e.yol])}.</strong> ${A(e.kural)}</p>${e.sart ? `<p><strong>Sorulacak soru:</strong> ${A(e.sart)}</p><p><strong>Şart yoksa:</strong> ${A(e.sartYok)}</p>` : ''}${e.olumlu ? `<p><strong>Şart varsa:</strong> ${A(e.olumlu)}</p>` : ''}${e.kodu ? `<p><strong>Kod:</strong> ${esc(e.kodu)}</p>` : ''}${e.sonraki ? `<p><strong>Çıkarsa:</strong> ${A(e.sonraki)}</p>` : ''}${e.belgeler?.length ? `<p><strong>Belgeler:</strong> ${esc(e.belgeler.join('; '))}.</p>` : ''}${e.not ? `<p>${A(e.not)}</p>` : ''}<p class="iliski"><span>Dayanak:</span> ${refler(e.dayanak)}</p></details>`).join('')}</section>`).join('');

$('#muayene').innerHTML = `<div class="panel"><h2>Muayene memurunun sırası</h2>${N('Yönü ve beyanname türünü belirle: geliyor mu gidiyor mu, basitleştirilmiş mi detaylı mı?', 'Alıcı türünü, kıymeti, ağırlığı ve aynı takvim ayında alıcı adına düzenlenen taşıma senedi sayısını kontrol et. Operatörün beyan yetkisini buna göre değerlendir.', 'Eşyayı tanı: tanım genelse (“aksesuar”, “hediye”) fatura ve X-ray görüntüsüne bak.', 'Yasak, izin ve özel şart var mı, bak.', 'Kıymeti ve navlunu belgeyle karşılaştır.', 'Şüphe varsa muayene kararını altı saat dolmadan operatöre bildir (GY m.130/2).', 'Koliyi operatör görevlisi yanındayken aç, say, fotoğrafla, kapat.', 'Bulguyu taşıma senedi numarasıyla tutanağa yaz ve sonucu belirle: teslim, vergi farkı, iade, alıkoyma ya da adli bildirim.')}</div>`
  + BOLUM('Beyannameye ve belgeye bakarken', L('Tanım ile kod uyuşuyor mu? “Plastic part” gibi genel sözde ayrıntı iste.', 'Alıcı adı şirketse detaylı beyan BS20 ile verilemez (Karar m.126/1-b).', 'Yükleme ülkesi AB ama gönderici AB dışındaysa “doğrudan geldi” şartını sorgula (Karar m.62/1).', 'Alıcı adına aynı takvim ayında düzenlenen taşıma senetlerini kontrol et (Tebliğ m.10/10).', 'Muafiyet kodu eşyaya uyuyor mu? Kişiye gelen eşyada NUM kodu şüphelidir (Genelge III/A).'))
  + BOLUM('X-ray’de ve kolide nelere dikkat edilir?', L('Beyan edilen eşyayla görüntünün yoğunluğu ve biçimi tutuyor mu?', 'Çift taban, içi boş kitap, aşırı bantlanmış iç paket var mı?', 'Aynı göndericiden aynı alıcıya aynı gün gelen kolileri yan yana koy: bölünmüş sipariş olabilir.', 'Nakit, telefon, sigara sıvısı, bıçak ve bitki görülürse ilgili özel kurala geç; “Yasak ve Şartlı Eşya” sekmesi.'), P('Görüntüde şüphe varsa koli açılır (Tebliğ m.11/2).'))
  + BOLUM('Ticari mi, kişisel mi?', P('Sabit bir adet yoktur. Kanaatini şu sorularla kur ve yaz:'), L('Aynı üründen kaç tane var, beden ve renkler farklı mı?', 'Fatura toptan satış faturası mı?', 'Alıcının satışla uğraştığını gösteren açık bir belirti var mı?', 'Benzer koliler sık geliyor mu?'), P('Ticariyse kolay beyan da operatörün detaylı beyanı da kapanır (Karar m.62, 126/1-b).'))
  + BOLUM('Kıymet düşük görünüyorsa', N('Fatura, sipariş sayfası ve ödeme kaydını iste.', 'Navlunun ayrı yazılıp yazılmadığına bak; görünmüyorsa 3 Avro ekle (Genelge II).', 'Belge yoksa ya da inandırıcı değilse kıymeti idare belirler (Tebliğ m.12/1).', 'Gerekçeni yaz. İndirimli gerçek satış ile sahte faturayı karıştırma.'))
  + BOLUM('Taklit marka, yasak eşya ya da uyuşturucu şüphesi', L('Taklit şüphesi: işlemi durdur, hak sahibine haber ver. Başvuru yoksa üç iş günü resen alıkoyma mümkündür (GK m.57).', 'Yasak eşya: müdürlüğü hemen haberdar et (Tebliğ m.9/3).', 'Uyuşturucu: koliye dokunmayı en aza indir, muhafaza birimini ve savcılığı devreye sok. Eşya özellikleri yazılan tutanakla teslim edilir (5607 m.11).'), P('Tutanağa gördüğünü yaz: “beyaz toz görüldü”. Maddenin ne olduğunu laboratuvar söyler.'))
  + BOLUM('Tutanakta bulunması gerekenler', L('Beyanname ve taşıma senedi numarası, tarih, saat, yer.', 'Beyan edilen ile bulunan: cins, adet, ağırlık, marka, model, seri numarası.', 'Kolinin dış durumu, bant ve etiket.', 'Hazır bulunan operatör görevlisi ve memurlar.', 'Çekilen fotoğraf, X-ray görüntüsü ve alınan belgeler.', 'Uygulanan işlem, dayanağı ve eşyanın bulunduğu yer.'));

$('#ceza').innerHTML = `<div class="panel"><h2>Aykırılık ve sonucu</h2>${P('Önce olayı belirle, sonra maddeyi seç. Aynı fiil daha ağır bir hükme giriyorsa usulsüzlük cezası tek başına uygulanmaz. Belge eksikliği tek başına GK m.235/1-c veya GK m.235/2-b için yeterli değildir. Bakanlığın belirlediği sürede uygunluk belgesi veya bilgisi düzenlenirse ya da denetimin olumlu sonucu bildirilirse GK m.235/1-e veya GK m.235/2-c uyarınca GK m.241/1 uygulanır.')}
  <p class="uyari"><strong>2 Haziran 2026’dan itibaren:</strong> Yalnızca ikincil düzenleme ihlali, GK m.241/1 cezasına dayanak olmaz. Kanunda doğrudan düzenlenen fiiller ve kanuni atıflar ayrı değerlendirilir. <a href="https://normkararlarbilgibankasi.anayasa.gov.tr/kbb/ND/2026/72" target="_blank" rel="noopener noreferrer">AYM E.2025/269, K.2026/72</a></p>
  ${TABLO(['Aykırılık', 'Sonuç', 'Dayanak'], [
    ['Yanlış GTİP ya da ölçü, vergi farkı %5’i aşıyor', 'Eksik vergi ve farkın üç katı ceza', ['kanun:m.234']], ['Noksan kıymet', 'Eksik vergi ve farkın üç katı ceza; hesap hatasında yarısı', ['kanun:m.234']], ['Beyan sahibi hatayı önce kendisi bildirdi', 'Yukarıdaki cezanın %10’u', ['kanun:m.234']],
    ['İthali idari düzenlemeyle yasak eşya', 'Gümrüklenmiş değerin dört katı', ['kanun:m.235/1']], ['İthalatta zorunlu belge veya bilgi aranmıyor ya da alınmış gibi gerçeğe aykırı beyan', 'Varsa fark vergileri ve gümrüklenmiş değerin iki katı', ['kanun:m.235/1-c']],
    ['İhracı idari düzenlemeyle yasak eşya', 'Gümrüklenmiş değerin iki katı', ['kanun:m.235/2']], ['İhracatta zorunlu belge veya bilgi aranmıyor ya da alınmış gibi gerçeğe aykırı beyan', 'Gümrüklenmiş değerin onda biri', ['kanun:m.235/2-b']],
    ['Listede ve beyannamede farklı koli sayısı', 'Eksiklik ya da fazlalık takibi ve 237 cezası', ['kanun:m.237/5', 'kargo:m.9/2']], ['İhracatta beyana ve eklerine göre miktar veya cins farkı %10’dan fazla', 'İki kat usulsüzlük cezası; 5607 sayılı Kanun hükümleri saklıdır', ['kanun:m.241/3-j']], ['Operatörün yalnızca ikincil düzenlemeye aykırılığı', 'Tek başına 241/1 cezası uygulanmaz. Ayrı bir kanuni yaptırım dayanağı varsa fiili o hükme göre değerlendir.', ['kargo:m.17', 'karar:m.128', 'kanun:m.241']],
    ['Kaçak sokma, aldatıcı işlem, kanunla yasak eşya, hayali ihracat', 'Adli işlem: savcılığa bildirim ve el koyma', ['k5607:m.3', 'k5607:m.11']]])}</div>`
  + BOLUM('Yanlış beyan ne zaman 5607’ye gider?', P('Yanlış yazılmış her beyan suç değildir. Vergi farkı ve noksan kıymet önce GK m.234’tür. Sahte fatura, gizli bölme, başka eşya gösterme gibi aldatmaya yönelik bir işlem varsa ya da eşya kanunla yasaksa 5607 m.3 değerlendirilir.'), P('Sen olayı ve delili yazarsın; suçun oluşup oluşmadığına savcılık ve mahkeme karar verir.'))
  + BOLUM('Operatör mü, alıcı mı sorumlu?', P('Operatör cins, tanım ve değerin doğru beyanından sorumludur (Tebliğ m.11/3). Yurt dışı belgelerden bildiği ya da bilmesi gereken vergi kaybında alıcıyla, ihracatta göndericiyle birlikte müteselsilen sorumlu olur (Karar m.128/1).'), P('Bu yüzden operatörün elindeki asıl belgeyi iste: etiket, sipariş verisi, yabancı fatura. “Bilmesi gerekiyordu” sonucunu bu belgeler gösterir.'))
  + BOLUM('Ceza hesabına örnek', P('Beyana göre vergi 1.000 TL, doğru GTİP’e göre 1.400 TL. Fark 400 TL’dir ve %5’i aşar. Eksik vergi ayrı tahsil edilir. Ham ceza 400 × 3 = 1.200 TL. GK m.234/6 gereği GK m.241/1 alt sınırı uygulanır. ' + [2026, 2027].map(yil => yil + ' olayında ceza ' + CEZA_TABANI[yil].kat1.toLocaleString('tr-TR') + ' TL').join(', ') + ' (sırasıyla Seri 217 ve 219). Olay tarihindeki tutar doğrulanmadıysa nihai ceza hesaplanmaz.'))
  + BOLUM('İtiraz', P('Karar tebliğ edildikten sonra 15 gün içinde bir üst makama itiraz edilir; itiraz 30 günde karara bağlanır (GK m.242).'));

{
  const rehber = document.createElement('p');
  rehber.className = 'muted no-print';
  const baglanti = document.createElement('a');
  baglanti.href = '../hukuki-guvence/?profil=241';
  baglanti.textContent = 'Hukuki Güvence ve Yargı Denetimi';
  rehber.append(baglanti);
  $('#ceza').querySelector('.panel')?.append(rehber);
}

// ---------- Vergi hesabı ----------
const VF = $('#mv-form');
VF.elements.navlunDurumu.addEventListener('change', e => { VF.querySelector('[data-navlun]').hidden = e.target.value !== 'ayri'; });
const avro = s => Number(s).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Avro';
VF.addEventListener('submit', e => {
  e.preventDefault();
  try {
    const g = Object.fromEntries(new FormData(VF));
    if (g.ab === '' || g.otv4 === '') throw new Error('Geldiği yeri ve ÖTV (IV) sayılı liste durumunu seç; oran bunlara bağlı.');
    const r = maktuVergi({ ...g, ab: g.ab === '1', otv4: g.otv4 === '1' });
    $('#mv-sonuc').innerHTML = `<div class="sonuc-kutu s-${{ tamam: 'uygun', sinirda: 'eksik', disinda: 'istisna' }[r.durum]}">${r.durum === 'tamam'
      ? `<strong>Vergi: ${avro(r.vergi)}${r.vergiTl ? ' = ' + para(r.vergiTl) : ''}</strong><p>Eşya ${avro(r.esya)} + navlun ${avro(r.navlun)} = ${avro(r.matrah)}; oran %${r.oran}.</p><p>Bu vergi, eşyanın bütün ithalat vergilerinin yerine geçer.</p>${r.kgBilinmiyor ? '<p class="uyari">Ağırlık girilmedi. Brüt 30 kg’ı aşarsa bu vergi uygulanamaz.</p>' : ''}` : `<p>${A(r.metin)}</p>`}
      <p class="iliski"><span>Dayanak:</span> ${refler(r.dayanak)}</p></div>`;
  } catch (err) { $('#mv-sonuc').innerHTML = `<p class="uyari">${esc(err.message)}</p>`; }
});
$('#v-gtip').addEventListener('input', () => {
  const d = $('#v-gtip').value.replace(/\D/g, ''); $('#v-kaynak').textContent = '';
  if (d.length !== 12) return;
  const o = vergiOzeti(d, bugun); if (!o) { $('#v-kaynak').textContent = 'Kod ' + SON_DONEM.yil + ' tarife cetvelinde bulunamadı.'; return; }
  const not = [];
  for (const k of ['GV', 'İGV', 'ÖTV', 'KDV']) {
    const x = o[k], el = $('#v-' + k);
    if (x?.durum === 'oran' || x?.durum === 'uygulanmaz') { el.value = String(x.oran ?? '0').replace('.', ','); not.push(k + ' %' + el.value + ' (' + (x.dayanak ?? '') + ')'); }
    else { el.value = ''; not.push(k + ': ' + (x?.metin ?? 'kayıt yok') + ' – elle gir'); }
  }
  $('#v-kaynak').textContent = 'Oranlar (' + trTarih(bugun) + '): ' + not.join(' · ');
});
$('#v-form').addEventListener('submit', e => {
  e.preventDefault();
  try {
    const cif = $('#v-cif').value; if (!cif) throw new Error('Kıymet (navlun dahil, TL) gerekli.');
    const v = ithalatVergileri(cif, Object.fromEntries(['GV', 'İGV', 'ÖTV', 'KDV'].map(k => [k, $('#v-' + k).value.trim() || null])));
    $('#v-sonuc').innerHTML = !v.tamam ? `<p class="uyari">${esc(v.metin)}</p>` : `<table class="vergi-tablo"><tr><th>Vergi</th><th>Matrah</th><th>Tutar</th></tr>
      ${[['GV', v.cif, v.gv], ['İGV', v.cif, v.igv], ['ÖTV', v.otvMatrah, v.otv], ['KDV', v.kdvMatrah, v.kdv]].map(([a, m, t]) => `<tr><td>${a}</td><td>${para(m)}</td><td>${para(t)}</td></tr>`).join('')}
      <tr class="toplam"><td>Toplam</td><td></td><td>${para(v.toplam)}</td></tr></table><p class="iliski"><span>Dayanak:</span> ${refler(['karar:m.126/1-b', 'g22:I/2'])}</p>`;
  } catch (err) { $('#v-sonuc').innerHTML = `<p class="uyari">${esc(err.message)}</p>`; }
});

// ---------- Bilgi bankası ----------
let sssKat = '';
$('#sss-kat').innerHTML = `<button type="button" aria-pressed="true" data-kat="">Tümü</button>` + Object.entries(KATEGORILER).map(([k, a]) => `<button type="button" aria-pressed="false" data-kat="${k}">${k}. ${esc(a)}</button>`).join('');
$('#sss-kat').addEventListener('click', e => { const b = e.target.closest('[data-kat]'); if (!b) return; sssKat = b.dataset.kat; $('#sss-kat').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); sssCiz(); });
$('#sss-q').addEventListener('input', () => sssCiz());
const katla = s => s.toLocaleLowerCase('tr-TR');
const soruHtml = s => `<details class="sss-madde" id="sss-${s.id}"><summary>${esc(s.s)}</summary>
  <p><strong>Kısa cevap:</strong> ${A(s.c)}</p>
  <p class="iliski"><span>Hukuki dayanak:</span> ${s.d.length ? refler(s.d) : '—'}${s.k ? ` <span class="etiket-aciklayici">Bakanlık SSS, soru ${esc(s.k)}</span>` : ''}</p>
  <p><strong>İstisnalar:</strong> ${A(s.i)}</p><p><strong>Memurun yapacağı işlem:</strong> ${A(s.m)}</p><p class="ornek"><strong>Örnek:</strong> ${A(s.o)}</p></details>`;
function sssCiz() {
  const q = katla($('#sss-q').value.trim());
  const list = SORULAR.filter(s => (!sssKat || s.kat === sssKat) && (!q || katla(s.s + ' ' + s.c + ' ' + s.i + ' ' + s.m).includes(q)));
  $('#sss-sayi').textContent = list.length + ' soru';
  $('#sss-liste').innerHTML = Object.entries(KATEGORILER).filter(([k]) => list.some(s => s.kat === k)).map(([k, a]) => `<section class="sss-grup"><h2>${k}. ${esc(a)}</h2>${list.filter(s => s.kat === k).map(soruHtml).join('')}</section>`).join('');
}
sssCiz();

// ---------- Örnek olaylar ----------
const karistir = (a, t) => a.map((x, i) => [((i + 3) * 7919 + t * 104729) % 97, x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const YONLER = { ithalat: 'İthalat', ihracat: 'İhracat', muayene: 'Muayene ve ceza' };
const cevapAd = k => ISLEMLER[k] ?? k;
$('#olay-liste').innerHTML = OLAYLAR.map((o, i) => `<article class="panel olay" id="olay-${o.id}" data-yon="${o.yon}"><h3>${esc(o.baslik)}</h3><p class="muted">${esc(YONLER[o.yon])}</p><p>${esc(o.olay)}</p>
  <fieldset><legend>Ne yapılır?${o.dogru.length > 1 ? ' (birden çok doğru var)' : ''}</legend>${karistir(o.secenekler, i).map(k => `<label class="secenek"><input type="checkbox" name="${o.id}" value="${esc(k)}"> ${esc(cevapAd(k))}</label>`).join('')}</fieldset>
  <button type="button" class="cevap" data-olay="${o.id}">Değerlendirmeyi göster</button><div class="olay-cevap" hidden></div></article>`).join('');
$('#olay-kat').addEventListener('click', e => { const b = e.target.closest('[data-yon]'); if (!b) return; $('#olay-kat').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); document.querySelectorAll('#olay-liste .olay').forEach(o => { o.hidden = Boolean(b.dataset.yon) && o.dataset.yon !== b.dataset.yon; }); });
$('#olay-liste').addEventListener('click', e => {
  const b = e.target.closest('[data-olay]'); if (!b) return;
  const o = OLAYLAR.find(x => x.id === b.dataset.olay), art = b.closest('.olay'), sec = [...art.querySelectorAll('input:checked')].map(x => x.value);
  art.querySelectorAll('.secenek').forEach(l => { const v = l.querySelector('input').value; l.classList.toggle('dogru', o.dogru.includes(v)); l.classList.toggle('yanlis', sec.includes(v) && !o.dogru.includes(v)); });
  const tam = sec.length === o.dogru.length && sec.every(v => o.dogru.includes(v)), kutu = art.querySelector('.olay-cevap'); kutu.hidden = false;
  kutu.innerHTML = `<p class="sonuc-baslik">${sec.length ? (tam ? 'Doğru. ' : 'Değerlendirme farklı. ') : ''}${esc(o.dogru.map(cevapAd).join(' ya da '))}</p><p>${A(o.aciklama)}</p>
    <p><strong>İşlem basamakları:</strong></p><ol>${o.adimlar.map(x => `<li>${A(x)}</li>`).join('')}</ol><p class="iliski"><span>Dayanak:</span> ${refler(o.dayanak)}</p>`;
});
$('#test-liste').innerHTML = TEST.map((q, i) => `<article class="panel olay"><h3>${esc(q.s)}</h3><fieldset><legend class="sr">Cevap</legend>${karistir([q.d, ...q.y], i).map(c => `<label class="secenek"><input type="radio" name="t${i}" value="${esc(c)}"> ${esc(c)}</label>`).join('')}</fieldset>
  <button type="button" class="cevap" data-test="${i}">Cevabı göster</button><div class="olay-cevap" hidden></div></article>`).join('');
$('#test-liste').addEventListener('click', e => {
  const b = e.target.closest('[data-test]'); if (!b) return;
  const q = TEST[+b.dataset.test], art = b.closest('.olay'), sec = art.querySelector('input:checked')?.value;
  art.querySelectorAll('.secenek').forEach(l => { const v = l.querySelector('input').value; l.classList.toggle('dogru', v === q.d); l.classList.toggle('yanlis', v === sec && v !== q.d); });
  const k = art.querySelector('.olay-cevap'); k.hidden = false; k.innerHTML = `<p><strong>${esc(q.d)}</strong></p><p class="iliski"><span>Dayanak:</span> ${refLink(q.dayanak)}</p>`;
});

// ---------- Mevzuat ----------
function piramitCiz() {
  const sira = ['kanun', 'duzenleyici', 'genelge', 'aciklayici'];
  $('#piramit-katmanlar').innerHTML = sira.map((id, i) => { const k = KATMANLAR.find(x => x.id === id);
    return `<button type="button" class="katman ${k.bagli === false ? 'katman-aciklayici' : k.bagli === 'idare' ? 'katman-genelge' : 'katman-' + (i + 1)}" data-katman="${k.id}" style="--g:${52 + i * 16}%"><span>${esc(k.ad)}</span>${k.bagli === false ? '<small>bağlayıcı değil</small>' : k.bagli === 'idare' ? '<small>idare içi talimat</small>' : ''}</button>`; }).join('');
  $('#piramit-katmanlar').addEventListener('click', e => { const b = e.target.closest('[data-katman]'); if (b) { katmanAc(b.dataset.katman); if (matchMedia('(max-width:900px)').matches) $('#katman-ayrinti').scrollIntoView({ block: 'start', behavior: 'smooth' }); } });
}
const maddeId = (d, m) => 'm-' + d.id + '-' + m.no.replace(/[^\w]/g, '_');
function katmanAc(kid, acik) {
  const k = KATMANLAR.find(x => x.id === kid); if (!k) return;
  document.querySelectorAll('.katman').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.katman === kid)));
  const [rd, rm] = (acik ?? '').split(':');
  $('#katman-ayrinti').innerHTML = `<h2>${esc(k.ad)}</h2><p>${esc(k.not)}</p>` + DUZENLEMELER.filter(d => d.katman === kid).map(d => { return `<article class="duzenleme${d.katman === 'aciklayici' ? ' aciklayici' : ''}"><h3>${esc(d.ad)}</h3><dl class="kunye"><dt>Hukuki niteliği</dt><dd>${esc(d.tur)}</dd><dt>Yayım</dt><dd>${esc(d.rg)}</dd>
      <dt>Son kontrol</dt><dd>${trTarih(d.kontrol ?? KONTROL)}</dd>
      <dt>Resmî metin</dt><dd><a href="${esc(d.url)}" target="_blank" rel="noopener">Kaynağı aç</a></dd></dl>
      ${d.maddeler.map(m => `<details class="madde" id="${maddeId(d, m)}"${d.id === rd && m.no === rm ? ' open' : ''}><summary><b>${esc(m.no)}</b> ${esc(kisalt(m.ozet, 90))}</summary><p>${esc(m.ozet)}</p>
        ${m.muayene ? `<div class="muayene"><strong>Muayenede nasıl uygulanır?</strong><p>${A(m.muayene, d.id)}</p></div>` : ''}${m.ornek ? `<p class="ornek"><strong>Örnek:</strong> ${esc(m.ornek)}</p>` : ''}
        ${m.ust?.length ? `<p class="iliski"><span>Üst norm:</span> ${refler(m.ust)}</p>` : ''}${m.alt?.length ? `<p class="iliski"><span>Alt norm, uygulama:</span> ${refler(m.alt)}</p>` : ''}${resmiMetinKutusu(d.id + ':' + m.no)}</details>`).join('')}</article>`; }).join('');
}
function goster(ref) {
  const b = atifKaydi(ref); if (!b) return;
  sekme('mevzuat'); katmanAc(b.duzenleme.katman, b.madde ? b.duzenleme.id + ':' + b.madde.no : ref);
  const el = b.madde ? document.getElementById(maddeId(b.duzenleme, b.madde)) : $('#katman-ayrinti');
  el?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
piramitCiz(); katmanAc('kanun');
$('#celiskiler').insertAdjacentHTML('beforeend', CELISKILER.map(c => `<div class="celiski"><h3>${esc(c.konu)}</h3><p><strong>Bir kaynak:</strong> ${A(c.a)}</p><p><strong>Diğer kaynak:</strong> ${A(c.b)}</p><p><strong>Bu sitedeki tercih:</strong> ${A(c.karar)}</p></div>`).join(''));
$('#ara-form').addEventListener('submit', e => {
  e.preventDefault(); const r = ara($('#ara-q').value, SORULAR);
  $('#ara-sonuc').innerHTML = !r.maddeler.length && !r.sorular.length ? '<p class="muted">Sonuç yok.</p>'
    : (r.maddeler.length ? `<section class="panel"><h2>Maddeler</h2>${r.maddeler.map(m => `<details class="madde"><summary>${refLink(m.ref)} ${esc(kisalt(m.madde.ozet, 110))}</summary><p>${esc(m.madde.ozet)}</p>${m.madde.muayene ? `<div class="muayene"><strong>Muayenede nasıl uygulanır?</strong><p>${esc(m.madde.muayene)}</p></div>` : ''}${zincir([m.ref, ...(m.madde.ust ?? []), ...(m.madde.alt ?? [])], m.madde.muayene ?? m.madde.ozet)}</details>`).join('')}</section>` : '')
    + (r.sorular.length ? `<section class="panel"><h2>Bilgi bankası</h2>${r.sorular.map(soruHtml).join('')}</section>` : '');
});

sekme(location.hash.slice(1));

cezaKararRehberi(document.querySelector('#ceza'), 'kargo');
