// Menşe rehberi: arayüz. Kurallar modules/mense-rehber.js’te, veri data/mense/’dedir. Girilen bilgiler saklanmaz ve gönderilmez.
import { KATMANLAR, DUZENLEMELER, KONTROL } from '../data/mense/mevzuat.js';
import { ANLASMALAR, TUR_ADI, MATRIS_ULKE, MATRIS_TARIHI, MATRIS_URL, STA_URL, matrisHarf } from '../data/mense/anlasmalar.js';
import { BELGELER, BELGE_ADI, GRUP_ADI } from '../data/mense/belgeler.js';
import { KATEGORILER, SORULAR } from '../data/mense/sss.js';
import { OLAYLAR, TEST } from '../data/mense/olaylar.js';
import { ULKE_ADLARI, ESYA, belgeRehberi, belgeSuresi, caprazKontrol, matrisUlkeAdi, menseHesabi, katmaDeger, maddeBul, atifParcala, ara, katla } from '../modules/mense-rehber.js';
import { BEYAN_ULKELERI, DURUM_ADI, GIRDI_BELGE, VARISLAR, fasilSorulur, girdiTablosu, kapsamSorulur, kumulSorulur, tamKumulSorulur, tamSartSorulur, tevSonuc, varisTablosu, varisYollari } from '../modules/mense-tev.js';
import { KAPSAM_SORU, TAM_GENIS, TEV_VARIS, YASAK, YAZI_URL, KONTROL as TEV_KONTROL } from '../data/mense/tev.js';
import { atifAcici, kitaplikKaydet, resmiMetinKutusu } from '../modules/madde-metni.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const trTarih = s => s ? s.split('-').reverse().join('.') : '';
const tr = (n, k = 2) => Number(n).toLocaleString('tr-TR', { maximumFractionDigits: k });
const bugun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
const kisalt = (t, n) => t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)) + '…';
/** “1.250,50” → 1250.5; boş null, okunamayan NaN. */
const sayi = v => { v = String(v ?? '').trim().replace(/\s/g, ''); if (!v) return null; const n = v.includes(',') ? v.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(v) ? v.replace(/\./g, '') : v; return /^\d+(\.\d+)?$/.test(n) ? Number(n) : NaN; };
$('#kontrol').textContent = `Kaynaklar son kontrol: ${trTarih(KONTROL)} · PEM Matrisi: ${trTarih(MATRIS_TARIHI)}`;

// ---------- Atıflar ----------
kitaplikKaydet(Object.fromEntries(DUZENLEMELER.filter(d => d.metin).map(d => [d.id, { dosya: d.metin, ad: d.ad, url: d.url }])));
const kitapAdresi = d => d.metin || d.kitap ? '../mevzuat/#belge=' + encodeURIComponent(d.kitap ?? d.metin) : null;
const refAd = r => { const b = maddeBul(r), no = r.split(':')[1]; return b ? b.duzenleme.kisa + (no && no !== 'Genel' ? ' ' + no : '') : r; };
const refLink = r => { const k = maddeBul(r)?.katman; return `<button type="button" class="ref${k?.bagli === false ? ' ref-aciklayici' : ''}" data-ref="${esc(r)}">${esc(refAd(r))}</button>`; };
const refler = l => [...new Set(l ?? [])].map(refLink).join(' ');
const dayanak = (...l) => `<p class="iliski"><span>Dayanak:</span> ${refler(l.flat())}</p>`;
atifAcici({
  bilgi: ref => { const b = maddeBul(ref); if (!b) return null; const no = ref.split(':')[1], kitap = kitapAdresi(b.duzenleme);
    return { baslik: b.duzenleme.ad + (no && no !== 'Genel' ? ' ' + no : ''), ozet: b.madde?.ozet, ozetBaslik: 'Kısaca', muayene: b.madde?.muayene, url: b.duzenleme.url,
      ek: !b.duzenleme.metin ? `<p class="muted">Bu belgenin madde metni burada açılmaz.${kitap ? ` <a href="${esc(kitap)}">Mevzuat bölümünde oku</a>` : ' Aşağıdaki resmî kaynaktan okuyabilirsin.'}</p>` : null }; },
  git: ref => goster(ref),
});
function A(metin, belge) {
  const gorulen = new Set();
  return atifParcala(metin, belge).map(p => !p.ref || gorulen.has(p.ref) ? esc(p.metin) : (gorulen.add(p.ref), `<button type="button" class="ref ref-metin" data-ref="${esc(p.ref)}" title="Maddenin metnini aç">${esc(p.metin)}</button>`)).join('')
    .replace(/\(?<button[^>]*>[^<]*<\/button>(?:’\p{L}+|[).,;:]+)*/gu, '<span class="atif-yan">$&</span>');
}
const P = (t, b) => `<p>${A(t, b)}</p>`;
const L = (...l) => `<ul>${l.map(x => `<li>${A(x)}</li>`).join('')}</ul>`;
const N = (...l) => `<ol class="adimlar">${l.map(x => `<li>${A(x)}</li>`).join('')}</ol>`;
const U = t => `<p class="uyari">${A(t)}</p>`;
const ORNEK = t => `<p class="ornek"><strong>Örnek:</strong> ${A(t)}</p>`;
const BOLUM = (baslik, ...p) => `<details class="sss-madde"><summary>${esc(baslik)}</summary>${p.join('')}</details>`;
const tablo = (bas, satirlar) => `<div class="mense-tablo"><table><thead><tr>${bas.map(b => `<th scope="col">${esc(b)}</th>`).join('')}</tr></thead><tbody>${satirlar.map(s => `<tr>${s.map((h, i) => i ? `<td>${A(h)}</td>` : `<th scope="row">${esc(h)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

// ---------- Sekmeler ----------
const SEKMELER = ['belge', 'temel', 'belgeler', 'kumulasyon', 'hesap', 'anlasmalar', 'ithalat', 'ihracat', 'tev', 'sss', 'olaylar', 'mevzuat'];
function sekme(id) {
  if (!SEKMELER.includes(id)) id = 'belge';
  for (const s of SEKMELER) { $('#' + s).hidden = s !== id; const t = $('#t-' + s); t.setAttribute('aria-selected', String(s === id)); t.tabIndex = s === id ? 0 : -1; }
  const cubuk = $('.tasit-sekmeler'), t = $('#t-' + id); cubuk.scrollLeft = t.offsetLeft - cubuk.offsetLeft - 24;
  if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
}
for (const s of SEKMELER) $('#t-' + s).addEventListener('click', () => sekme(s));
$('.tasit-sekmeler').addEventListener('keydown', e => {
  const i = SEKMELER.findIndex(s => $('#t-' + s).getAttribute('aria-selected') === 'true'), n = SEKMELER.length;
  const y = e.key === 'ArrowRight' ? SEKMELER[(i + 1) % n] : e.key === 'ArrowLeft' ? SEKMELER[(i + n - 1) % n] : null;
  if (y) { sekme(y); $('#t-' + y).focus(); }
});
addEventListener('hashchange', () => sekme(location.hash.slice(1)));
document.addEventListener('click', e => { const b = e.target.closest('[data-sekme]'); if (b) { sekme(b.dataset.sekme); scrollTo({ top: 0 }); } });

// ---------- Hangi belge? ----------
const secenek = l => l.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
const ALAN = [
  ['yon', 'İşlem', [['ithalat', 'İthalat (Türkiye’ye geliyor)'], ['ihracat', 'İhracat (Türkiye’den gidiyor)']]],
  ['ulke', 'Ülke', [['', 'Seç'], ...ULKE_ADLARI.map(u => [u, u])]],
  ['esya', 'Eşyanın türü', [['', 'Bilinmiyor'], ...Object.entries(ESYA)]],
  ['kiymet', 'Menşeli eşyanın kıymeti (Avro)', null],
  ['nitelik', 'Gönderinin niteliği', [['ticari', 'Ticari'], ['paket', 'Kişiden kişiye küçük paket'], ['yolcu', 'Yolcu eşyası']]],
  ['onlem', 'Önlem, ilave vergi veya mali yükümlülük var mı?', [['', 'Bilinmiyor'], ['yok', 'Yok'], ['var', 'Var, başka ülke menşeli eşyaya'], ['buulke', 'Var, bu ülke menşeli eşyaya']]],
  ['coklu', 'Birden fazla önlem ya da ülkesine göre farklı oran var mı?', [['', 'Bilinmiyor'], ['0', 'Hayır'], ['1', 'Evet']]],
];
$('#belge-alanlar').innerHTML = ALAN.map(([ad, etiket, sec]) => `<label data-alan="${ad}">${esc(etiket)}${sec ? `<select name="${ad}">${secenek(sec)}</select>` : `<input name="${ad}" inputmode="decimal" placeholder="Bilinmiyor">`}</label>`).join('');
const bf = $('#belge-form');
function alanlar() {
  const ith = bf.yon.value === 'ithalat';
  $('[data-alan=onlem]').hidden = $('[data-alan=nitelik]').hidden = !ith;
  $('[data-alan=coklu]').hidden = !ith || bf.onlem.value !== 'buulke';
}
bf.addEventListener('change', alanlar); bf.addEventListener('reset', () => setTimeout(() => { alanlar(); $('#belge-sonuc').innerHTML = ''; })); alanlar();
bf.addEventListener('submit', e => {
  e.preventDefault();
  const k = sayi(bf.kiymet.value), kutu = $('#belge-sonuc');
  if (Number.isNaN(k)) { kutu.innerHTML = '<div class="panel sonuc-kutu s-eksik"><p class="sonuc-baslik">Kıymeti rakamla yaz, örneğin 8.500</p></div>'; return; }
  const ith = bf.yon.value === 'ithalat';
  const s = belgeRehberi({ yon: bf.yon.value, ulke: bf.ulke.value, esya: bf.esya.value || null, kiymet: k, nitelik: ith ? bf.nitelik.value : 'ticari', onlem: ith ? bf.onlem.value || null : null, coklu: { 1: true, 0: false }[bf.coklu.value] ?? null });
  kutu.innerHTML = `<div class="panel sonuc-kutu s-${s.durum}"><p class="sonuc-baslik">${esc(s.baslik)}</p>
    ${s.belgeler.map(b => `<div class="belge-satir"><h3>${esc(b.ad)}</h3><p>${A(b.not)}</p>${dayanak(b.dayanak)}</div>`).join('')}
    ${s.adimlar.length ? `<h3>Bilmen gerekenler</h3><ul>${s.adimlar.map(a => `<li>${A(a)}</li>`).join('')}</ul>` : ''}
    ${s.uyarilar.map(U).join('')}${s.dayanak.length ? dayanak(s.dayanak) : ''}${ith || !s.anlasmalar.length ? '' : `<p>${git('tev', 'Dahilde işleme girdisi varsa: TEV doğar mı?')}</p>`}</div>`;
  kutu.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
});

// Belge süresi
const SURE = [];
for (const a of ANLASMALAR) { if (a.kural === 'pem') continue; SURE.push([a.id, a.id === 'ab' ? 'AB · A.TR Dolaşım Belgesi' : `${a.ad} · ${a.belgeler.slice(0, 2).map(b => BELGE_ADI[b]).join(', ')}`, a.ay, a.gecerlilik]); }
SURE.splice(1, 0, ['pem', 'PEM ülkeleri, AB tarım ve AKÇT · EUR.1, menşe beyanı (2023 kuralları)', 10, 'pem:m.32'], ['pem12', 'Mısır, eski kural belgesi · EUR.1, EUR-MED (2012 kuralları)', 4, 'pem2012:m.30']);
$('#sure-anlasma').innerHTML = secenek(SURE.map(([id, ad]) => [id, ad])); $('#sure-ibraz').value = bugun;
$('#sure-form').addEventListener('submit', e => {
  e.preventDefault();
  const [id, , ay, ref] = SURE.find(x => x[0] === $('#sure-anlasma').value), r = belgeSuresi($('#sure-tarih').value, ay, $('#sure-ibraz').value);
  $('#sure-sonuc').innerHTML = !r ? '<div class="sonuc-kutu s-eksik"><p class="sonuc-baslik">Belgenin tarihini ve ibraz gününü seç</p></div>'
    : r.once ? '<div class="sonuc-kutu s-eksik"><p class="sonuc-baslik">İbraz günü belgenin tarihinden önce; tarihleri kontrol et</p></div>'
      : `<div class="sonuc-kutu ${r.gecti ? 's-uygun-degil' : 's-uygun'}"><p class="sonuc-baslik">${r.gecti ? `Süre ${trTarih(r.son)} günü doldu` : `Belge süresi içinde: son gün ${trTarih(r.son)}`}</p>
        <p>Geçerlilik ${ay} ay. ${r.gecti ? `İbraz günü itibarıyla ${-r.kalan} gün geçmiş.` : r.kalan ? `${r.kalan} gün kaldı.` : 'Bugün son gün.'}</p>
        ${r.gecti ? P(id === 'ab' ? 'Eşya süresi içinde gümrüğe sunulmuşsa A.TR yine kabul edilir. Sunulmamışsa gecikmenin olağan dışı bir sebebi olmalıdır (2006/10895 m.18).' : id.startsWith('pem') && id === 'pem' ? 'Mücbir sebep varsa ya da eşya süre içinde gelip antrepo, serbest bölge veya şartlı muafiyette beklediyse kabul edilebilir. Süre dolmadan yazılı başvuru yapılmış olmalı ve belge düzenlenmesinden itibaren iki yıl içinde verilmelidir (PEM m.32).' : 'Anlaşmanın geçerlilik maddesinde süre sonrası için yazılı istisnaya bak.') : ''}${dayanak(ref)}</div>`;
});

// ---------- Menşe nedir? ----------
$('#temel').innerHTML = `<div class="panel"><h2>Menşe, eşyanın ekonomik uyruğudur</h2>
  ${P('Menşe, eşyanın nereden yüklendiğini değil nerede üretildiğini anlatır. Vergi indirimi, damping, ilave gümrük vergisi ve kota gibi uygulamaların çoğu bu bilgiye bağlıdır. Yanlış menşe, eksik vergi ya da haksız önlem demektir.')}
  ${tablo(['Kavram', 'Hangi soruyu cevaplar?', 'Belgesi', 'Sonucu'], [
    ['Tercihsiz menşe', 'Eşya hangi ülkenin malı?', 'Menşe şahadetnamesi', 'Damping, korunma, ilave gümrük vergisi gibi önlemler buna göre uygulanır (GK m.17)'],
    ['Tercihli menşe', 'Eşya anlaşmanın şartını sağlıyor mu?', 'EUR.1, menşe beyanı ve anlaşmanın kendi belgeleri', 'İndirimli ya da sıfır gümrük vergisi (GK m.22)'],
    ['Serbest dolaşım', 'Eşyanın vergisi AB’de veya Türkiye’de ödenmiş mi?', 'A.TR', 'AB ile gümrük vergisiz dolaşım; menşe değişmez (2006/10895 m.3)']])}</div>`
  + BOLUM('Bir ülkede tümüyle elde edilen eşya', P('Başka ülkeden hiç girdi yoksa iş kolaydır: eşya, çıkarıldığı, hasat edildiği, doğup yetiştirildiği veya avlandığı ülkenin menşelidir (GK m.18, PEM m.6).'), ORNEK('Şili’de hasat edilen üzüm Şili menşelidir. Aynı üzüm Hollanda’da kutulansa da Şili menşeli kalır.'))
  + BOLUM('Üretim birden fazla ülkedeyse', P('Tercihsiz menşede yeni bir ürünün ortaya çıktığı ya da önemli bir üretim aşamasının ve son esaslı işçiliğin yapıldığı ülkeye bakılır (GK m.19). İşlem ekonomik olarak gerekli olmalı ve buna uygun bir işletmede yapılmalıdır.'),
    P('Tercihli menşede ise genel ifade yetmez. Her anlaşmanın ekinde pozisyon pozisyon bir liste vardır ve ürün o listedeki koşulu karşılamalıdır (PEM m.7).'), ORNEK('Hint kumaşı Türkiye’de gömleğe dönüşüyor. Tercihsiz menşe Türkiye olabilir; ama PEM’de giyim eşyasının liste koşulu daha sıkıysa EUR.1 alınamaz.'))
  + BOLUM('Liste koşulları nasıl okunur?', L('Pozisyon değişikliği: yabancı girdinin 4’lü tarife pozisyonu ürününkinden farklı olmalı.', 'Azami oran: yabancı girdinin kıymeti, fabrika çıkış fiyatının belli bir yüzdesini geçmemeli.', 'Belirli işlem: dokuma, dikim, kimyasal tepkime gibi sayılan üretim aşaması yapılmalı.', 'Tamamen elde etme: özellikle tarım ürünlerinde belli girdiler ülkede yetişmiş olmalı.'), P('Ürünün satırında birden çok koşul “ya da” ile verilmişse birini karşılamak yeter. “Menşe Hesabı” sekmesi oran ve tolerans kısmını hesaplar.'))
  + BOLUM('Menşe kazandırmayan işlemler', P('Aşağıdaki işlemler, oran tutsa bile menşe kazandırmaz (PEM m.9):'), L('Taşımada ve depoda korumaya yönelik işlemler, ambalaj değiştirme, kolilere ayırma', 'Yıkama, tozunu alma, ütüleme, basit boyama ve cila', 'Eleme, ayırma, sınıflandırma, set oluşturma', 'Şişeleme, kutulama, etiket veya marka yapıştırma', 'Basit karıştırma, su ekleme, basit kesme', 'Parçaları basitçe birleştirme veya sökme', 'Hayvan kesimi'), U('Önlemden kaçmak için yapılan işlem de menşe kazandırmaz (GK m.20). Muayenede ne yapıldığını somut olarak sor.'))
  + BOLUM('Yanıltıcı menşe işareti', P('Eşya, üretildiği ülkeden başka bir ülkenin ürünü izlenimi veriyorsa bu hâliyle ithal edilemez. Mümkünse işaret kaldırılır ya da gerçek menşe gösterilir (GK m.56).'), ORNEK('Çin yapımı saatin kadranında “Swiss Made” yazıyor. Belgeler Çin dese bile eşya bu hâliyle ithal edilemez.'))
  + BOLUM('Doğru beyan neden önemli?', P('Menşe, gümrük tarifesinin uygulanmasını etkiler. Yanlış menşe yüzünden alınması gereken vergiyle beyan edilen arasındaki fark %5’i geçerse farkın üç katı ceza uygulanır (GK m.234/1-a). Beyan sahibi hatayı idareden önce bildirirse ceza yüzde on oranında uygulanır (GK m.234/3).'), P('Belgenin teknik nedenle reddinde veya kontrol cevabı gelmemesinde bu ceza uygulanmaz (PEM m.30/3, 48).'));

// ---------- Belgeler ----------
$('#belgeler').innerHTML = `<div class="panel"><h2>Doğru belge, doğru soru</h2>${P('A.TR “vergisi ödenmiş mi”, EUR.1 ve menşe beyanı “anlaşmaya göre menşeli mi”, menşe şahadetnamesi “hangi ülkenin malı” sorusunu cevaplar. Biri öbürünün yerine geçmez.')}
  <h3>Belge eline geldiğinde</h3>${N('Bu ülke ve eşya için doğru belge mi?', 'Aslı mı, mühür ve imza var mı? Elektronik belgede doğrulama adresi çalışıyor mu?', 'Zorunlu kutular dolu mu?', 'Süresi içinde mi?', 'Eşya, kap, ağırlık ve fatura bilgisi beyannameyle uyuşuyor mu?', 'Etiket ve ambalaj aynı menşei mi gösteriyor?')}${dayanak('t10:m.5')}</div>`
  + BELGELER.map(b => `<details class="sss-madde belge" id="belge-${b.id}"><summary>${esc(b.ad)}<span class="durum">${esc(GRUP_ADI[b.grup])}</span></summary><p><strong>${A(b.kisa)}</strong></p>
    <dl class="kunye"><dt>Nerede</dt><dd>${A(b.kullanim)}</dd><dt>Kim düzenler</dt><dd>${A(b.kim)}</dd><dt>Geçerlilik</dt><dd>${A(b.sure)}</dd></dl>
    ${b.kutular ? `<h3>Bakılacak yerler</h3><dl class="kunye kutular">${b.kutular.map(([k, t]) => `<dt>${/^\d/.test(k) ? 'Kutu ' : ''}${esc(k)}</dt><dd>${A(t)}</dd>`).join('')}</dl>` : ''}
    ${b.dikkat ? `<div class="muayene"><strong>Dikkat</strong><p>${A(b.dikkat)}</p></div>` : ''}${dayanak(b.dayanak)}</details>`).join('')
  + BOLUM('Teknik ret, sonradan verilme ve ikinci nüsha', P('Belge biçim yönünden kurala uymuyorsa teknik nedenle reddedilir. Örnekler: farklı form, boş zorunlu kutu, yetkisiz makam, örneği bildirilmemiş mühür (2006/10895 m.14, PEM m.30). Bu, eşyanın menşeli olmadığı anlamına gelmez.'),
    N('Ret sebebini belgede belirt ve belgeyi yükümlüye geri ver; kopyasını sakla.', 'Vergiyi indirimsiz al. Bu sebeple GK m.234/1-a cezası uygulanmaz (2006/10895 m.14, PEM m.30).', 'İhracatçı ülkenin sonradan düzenlediği yeni belgede kaydı ara: A.TR’de 8. kutu, EUR.1’de 7. kutu (Seri 10 m.6).', 'Kaybolan belge yerine gelen ikinci nüshada süreyi ilk belgenin tarihinden say.'), P('Küçük fark ve yazım hatası ret sebebi değildir (PEM m.37, 2006/10895 m.28).'));

// ---------- Kümülasyon ----------
$('#kumul-anlatim').innerHTML = `<div class="panel"><h2>Kümülasyon: ortağın girdisini kendi girdin saymak</h2>
  ${P('Normalde yabancı girdi menşei zorlaştırır. Kümülasyon, anlaşma ortağının menşeli girdisini yabancı saymaz. Şartı, üretim ülkesinde paketleme gibi yetersiz işlemlerin ötesinde bir iş yapılmasıdır (PEM m.10).')}
  ${tablo(['Türü', 'Ne sayılır?', 'Örnek'], [
    ['İkili', 'Yalnız iki tarafın menşeli girdisi', 'Kore menşeli çelikle Türkiye’de yapılan parça yeniden Kore’ye gidiyor'],
    ['Çapraz', 'Aynı kuralları uygulayan ikiden fazla ülkenin menşeli girdisi', 'Norveç alüminyumu, Türkiye’de üretim, İsviçre’ye satış'],
    ['Tam', 'Ortak ülkedeki işçilik de sayılır; girdi menşe kazanmamış olabilir', 'Sırbistan’da ön işlem gören yabancı girdi Türkiye’de bitiyor']])}
  <h3>Çapraz kümülasyonun üç şartı</h3>${N('Girdi, üretim ve varış ülkelerinin hepsi arasında tercihli ticaret anlaşması olmalı.', 'Hepsi arasında aynı kural takımı uygulanmalı.', 'Girdinin menşei geçerli belgeyle gösterilmeli; AB’den A.TR ile geldiyse tedarikçi beyanı gerekir (2006/10895 m.69).')}
  ${P('Belgede “CUMULATION APPLIED WITH” ve ülke adı yazar; EUR.1’de yeri 7. kutudur. EFTA ülkeleri ve Bosna-Hersek bu ibareyi aramayacaklarını bildirdi (6.3.2026 duyurusu).')}${dayanak('pem:m.10', 'matris:Genel')}</div>`;
const MU = MATRIS_ULKE.map(([k, a]) => [k, a === 'AB (tarım ve AKÇT)' ? 'Avrupa Birliği' : a]);
for (const id of ['c-g1', 'c-g2', 'c-u', 'c-v', 'k-u', 'k-g1', 'k-g2']) $('#' + id).innerHTML = secenek([['', id.endsWith('g2') ? 'Yok' : 'Seç'], ...MU]);
$('#c-u').value = 'TR'; $('#k-u').value = 'TR';
const HARF = { C: '2012 kuralları', R: '2023 kuralları', T: '2023 kuralları (geçiş)', B: '2012 ve 2023 birlikte' };
$('#capraz-form').addEventListener('submit', e => {
  e.preventDefault();
  const g = { girdiler: [$('#c-g1').value, $('#c-g2').value], uretici: $('#c-u').value, varis: $('#c-v').value, fasil: $('#c-f').value.trim() }, r = caprazKontrol(g), k = $('#capraz-sonuc');
  if (r.eksik) { k.innerHTML = `<div class="sonuc-kutu s-eksik"><p class="sonuc-baslik">${esc(r.eksik)}</p></div>`; return; }
  const supheli = r.belirsiz.map(x => U(x.not + ' İdareden doğrula.')).join('');
  const olur = r.kurallar.length > 0, ab = [...g.girdiler, g.uretici, g.varis].includes('EU') && [...g.girdiler, g.uretici, g.varis].includes('TR');
  const neden = olur ? `Zincirdeki bütün ülkeler arasında ${r.kurallar.map(x => x + ' kuralları').join(' ve ')} uygulanıyor.` : r.kopuk.length ? 'Bazı ülkeler arasında kural uygulanmıyor; zincir kopuyor.' : 'Ülkeler arasında farklı kural takımları uygulanıyor; zincir kopuyor.';
  k.innerHTML = `<div class="sonuc-kutu ${r.belirsiz.length ? 's-eksik' : olur ? 's-uygun' : r.gecirgenlik === 'olabilir' || r.gecirgenlik === 'fasil' ? 's-istisna' : 's-uygun-degil'}"><p class="sonuc-baslik">${r.belirsiz.length ? 'Bu zincir Türkiye için teyit edilmedi' : olur ? (r.yalnizIkili ? 'İkili kümülasyon kurulur' : 'Çapraz kümülasyon kurulur') : 'Çapraz kümülasyon kurulmaz'}</p><p>${esc(r.belirsiz.length ? 'Bakanlığın son tablosuna göre: ' + neden : neden)}</p>${supheli}
    <ul class="cift">${r.ciftler.map(c => `<li class="${olur || c.kurallar.includes('2023') ? '' : 'kopuk'}"><b>${esc(matrisUlkeAdi(c.a).replace(' (tarım ve AKÇT)', ''))} – ${esc(matrisUlkeAdi(c.b).replace(' (tarım ve AKÇT)', ''))}</b> <span class="harf h-${c.harf ?? 'yok'}">${c.harf ?? '—'}</span> ${esc(c.harf ? HARF[c.harf] : 'kural yok')}</li>`).join('')}</ul>
    ${olur ? P('Üretim ülkesindeki iş yetersiz işlemlerin ötesinde olmalı ve girdinin menşei belgeyle gösterilmeli (PEM m.9, 10).') : r.belirsiz.length ? '' : P('Bu durumda söz konusu girdi, menşeli olmayan girdi olarak değerlendirilir. Ürün liste koşulunu bu hâliyle karşılıyorsa yine menşe kazanabilir (PEM m.7).')}
    ${r.gecirgenlikEk1Teyit ? U('Bakanlığın 1.1.2027 tarihli Türkiye PEM Matrisi Ek-1 listesinde bu zincir açıkça sayılmıyor. Geçirgenliğin PEM m.58 koşullarını sağlayıp sağlamadığını ve bu zincirin uygulanabilirliğini yetkili idareden teyit et.' + (r.gecirgenlik === 'fasil' ? ' Faslı yazıp yeniden dene.' : '')) : r.gecirgenlik === 'olabilir' ? U('Geçirgenlik uygulanabilir: girdi üretim ülkesine 2012 kurallarına göre düzenlenmiş belgeyle geldiyse 2023 zincirinde kullanılabilir (PEM m.58).') : r.gecirgenlik === 'fasil' ? U('Girdi 1, 3, 25-97. fasıllardan ya da 16. fasıldaki işlenmiş balıktansa ve 2012 kuralı belgesiyle geldiyse geçirgenlik uygulanabilir (PEM m.58). Faslı yazıp yeniden dene.') : ''}
    ${ab ? P('AB ile Türkiye arasında sanayi ürünü A.TR ile dolaşır; menşe belgesi tarım ve AKÇT ürünlerinde kullanılır. A.TR ile gelen girdinin menşei tedarikçi beyanıyla gösterilir (2006/10895 m.68, 69).') : ''}
    <p class="muted">${trTarih(MATRIS_TARIHI)} tarihli tabloya göre. <a href="${esc(MATRIS_URL)}" target="_blank" rel="noopener">Bakanlığın tablosunu aç</a></p></div>`;
});
$('#matris-kutu').innerHTML = `<h2>Türkiye PEM Matrisi</h2><p class="muted">Bakanlığın 31.12.2026 duyurusuna göre ${trTarih(MATRIS_TARIHI)} itibarıyla geçerli kurallar. Kutuya bakarken satırdaki ülke ile sütundaki ülkeyi birlikte oku.</p>
  <p class="matris-aciklama">${Object.entries(HARF).map(([h, a]) => `<span><b class="harf h-${h}">${h}</b> ${esc(a)}</span>`).join('')}<span><b class="harf h-yok">—</b> kural yok</span></p>
  <div class="mense-tablo matris" tabindex="0" role="region" aria-label="PEM matrisi, yana kaydırılır"><table><thead><tr><th scope="col">Ülke</th>${MATRIS_ULKE.map(([k, a]) => `<th scope="col" title="${esc(a)}"><abbr title="${esc(a)}">${k}</abbr></th>`).join('')}</tr></thead>
  <tbody>${MATRIS_ULKE.map(([a, ad]) => `<tr${a === 'TR' ? ' class="tr-satir"' : ''}><th scope="row">${esc(ad)} <small>${a}</small></th>${MATRIS_ULKE.map(([b]) => { if (a === b) return '<td class="kendi"></td>'; const h = matrisHarf(a, b); return `<td><span class="harf h-${h ?? 'yok'}">${h ?? '—'}</span></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
  ${L('B harfi bu sitenin kısaltmasıdır: Mısır ile Türkiye arasında iki kural takımı birlikte uygulanır.', 'AB satırındaki Türkiye kutusu yalnız tarım ve AKÇT ürünleri içindir.', 'Türkiye ile Ukrayna arasında 1.1.2027’den itibaren R uygulanır. Örneğin Ukrayna ile Norveç arasında C bulunduğundan Türkiye üzerinden bu üçlüde ortak kural yoktur.')}
  <p><a href="${esc(MATRIS_URL)}" target="_blank" rel="noopener">Resmî tabloyu aç</a></p>`;

// ---------- Menşe hesabı ----------
$('#h-anlasma').innerHTML = secenek(ANLASMALAR.filter(a => a.tolerans != null || a.azami != null).map(a => [a.id, a.ad]));
$('#h-anlasma').insertAdjacentHTML('afterbegin', '<option value="">Seç</option>'); $('#h-anlasma').value = '';
$('#h-anlasma').addEventListener('change', e => { const a = ANLASMALAR.find(x => x.id === e.target.value); document.querySelectorAll('[data-liste]').forEach(x => { x.hidden = a?.azami != null; }); $('[data-ozbek]').hidden = a?.id !== 'ozbekistan'; });
const eksikKutu = m => `<div class="sonuc-kutu s-eksik"><p class="sonuc-baslik">${esc(m)}</p></div>`;
$('#hesap-form').addEventListener('submit', e => {
  e.preventDefault();
  const v = id => sayi($('#' + id).value), a = ANLASMALAR.find(x => x.id === $('#h-anlasma').value), liste = a?.azami == null;
  const h = { anlasma: a?.id, fasil: $('#h-fasil').value.trim(), fabrika: v('h-fabrika'), menseliOlmayan: v('h-yabanci') ?? NaN, listeOrani: liste ? v('h-liste') : null, kuralDisi: liste ? v('h-disi') : null, ozel: $('#h-ozel').value === '1', basit: { 1: true, 0: false }[$('#h-basit').value] ?? null };
  if (['h-fabrika', 'h-yabanci', 'h-liste', 'h-disi'].some(id => Number.isNaN(v(id)))) { $('#hesap-sonuc').innerHTML = eksikKutu('Tutarları rakamla yaz, örneğin 1.250,50'); return; }
  const r = menseHesabi(h); if (r.eksik) { $('#hesap-sonuc').innerHTML = eksikKutu(r.eksik); return; }
  $('#hesap-sonuc').innerHTML = `<div class="sonuc-kutu ${{ menseli: 's-uygun', degil: 's-uygun-degil', belirsiz: 's-eksik' }[r.sonuc]}"><p class="sonuc-baslik">${{ menseli: 'Bu verilerle menşe koşulu sağlanıyor', degil: 'Menşe koşulu sağlanmıyor', belirsiz: 'Karar için bilgi eksik' }[r.sonuc]}</p>
    <p>Yabancı girdi oranı: <strong>%${tr(r.oran)}</strong> (${tr(h.menseliOlmayan)} ÷ ${tr(h.fabrika)})</p>
    <ul>${r.kontroller.map(c => `<li class="${c.tamam === true ? 'd-ok' : c.tamam === false ? 'd-uygun-degil' : 'd-eksik'}"><span class="durum">${c.tamam === true ? 'uygun' : c.tamam === false ? 'uygun değil' : 'bak'}</span> <strong>${esc(c.ad)}:</strong> ${A(c.aciklama)} ${c.dayanak ? refLink(c.dayanak) : ''}</li>`).join('')}</ul>
    ${r.sonuc === 'menseli' && liste ? P('Sonuç, liste koşulunu doğru okuduğun varsayımına dayanır. Ürünün pozisyonundaki koşulu anlaşmanın ekinden doğrula.') : ''}</div>`;
});
$('#katma-form').addEventListener('submit', e => {
  e.preventDefault();
  const v = id => sayi($('#' + id).value);
  if (['k-f', 'k-k1', 'k-k2'].some(id => Number.isNaN(v(id)))) { $('#katma-sonuc').innerHTML = eksikKutu('Tutarları rakamla yaz, örneğin 1.250,50'); return; }
  const r = katmaDeger({ fabrika: v('k-f'), uretici: $('#k-u').value, girdiler: [{ ulke: $('#k-g1').value, kiymet: v('k-k1') }, { ulke: $('#k-g2').value, kiymet: v('k-k2') }] });
  if (r.eksik) { $('#katma-sonuc').innerHTML = eksikKutu(r.eksik); return; }
  const ad = k => matrisUlkeAdi(k).replace(' (tarım ve AKÇT)', '').replace(/^AB$/, 'Avrupa Birliği');
  $('#katma-sonuc').innerHTML = `<div class="sonuc-kutu ${r.mense ? 's-uygun' : 's-istisna'}"><p class="sonuc-baslik">${r.mense ? 'Menşe: ' + esc(ad(r.mense)) : 'Tek sonuç çıkmıyor'}</p>
    <p>Eklenen katma değer ${tr(r.deger)}; ortak ülke girdilerinin toplamı ${tr(r.toplam)}, en yükseği ${tr(r.enDeger)} (${esc(ad(r.enUlke))}).</p>
    ${r.durum === 'uretici' ? P('Katma değer ortak ülke girdilerinden fazla olduğu için ürün işlemin yapıldığı ülke menşelidir.') : r.durum === 'girdi' ? P(r.esit ? 'En yüksek kıymetli girdi iki ülkede eşit; metin bu durumu açıkça çözmüyor.' : 'Katma değer yetmediği için ürün, en yüksek kıymetli girdiyi sağlayan ülke menşelidir.') : P('Katma değer en yüksek girdiden fazla ama girdilerin toplamından az. Türkçe metin “birden çok ülke menşeli girdilerin kıymetinden fazla” dediği için toplamın aranıp aranmayacağı açık değildir; Bakanlık görüşüyle karar ver.')}${dayanak('pem:m.10/2')}</div>`;
});
$('#hesap-anlatim').innerHTML = BOLUM('Fabrika çıkış fiyatı ve yabancı girdi nasıl bulunur?', P('Fabrika çıkış fiyatı, ürünün üreticinin fabrikasından çıktığı andaki fiyatıdır ve tüm girdilerin kıymetini içerir. İhracattan sonraki taşıma ve sigorta buna girmez. Bu yüzden CIF kıymet doğrudan kullanılmaz (PEM m.4).'), P('Yabancı girdinin kıymeti, ithalatındaki gümrük kıymetidir. Bilinmiyorsa ülkede o girdi için ödenen ilk tespit edilebilir fiyat alınır.'), ORNEK('Makinenin fabrika çıkış fiyatı 1.000, içindeki yabancı parçalar 320 ise oran %32’dir.'))
  + BOLUM('Tolerans örneği', P('Liste “yabancı girdi başka pozisyondan olmalı” diyor. Üründe aynı pozisyondan 90 birimlik yabancı parça var ve fabrika çıkış fiyatı 1.000. Oran %9 olduğu için PEM’in %15 toleransı içinde kalır (PEM m.8).'), U('Listede ayrıca “yabancı girdi en çok %40” yazıyorsa tolerans bu sınırı yükseltmez.'))
  + BOLUM('Setler, muhasebesel ayrım ve dışarıda işlem', L('Set: menşeli olmayan parçalar setin fabrika çıkış fiyatının %15’ini geçmezse set bütün olarak menşelidir (PEM m.13).', 'Muhasebesel ayrım: birbirinin yerine geçen menşeli ve menşesiz girdiler ayrı depolanmadan kayıt üzerinden izlenebilir; izin gerekir (PEM m.11).', 'Üretim ülke içinde kesintisiz yürür. Dışarıda kazanılan katma değer nihai ürün fiyatının %10’unu geçmezse belirli şartlarla menşe korunur (PEM m.15).'));

// ---------- Anlaşmalar ----------
function anlCiz() {
  const q = katla($('#anl-q').value), l = ANLASMALAR.filter(a => !q || katla([a.ad, ...a.ulkeler, TUR_ADI[a.tur], ...a.belgeler.map(b => BELGE_ADI[b]), a.id === 'ab' ? 'almanya fransa italya hollanda' : ''].join(' ')).includes(q));
  $('#anl-sayi').textContent = `${l.length} kayıt`;
  $('#anl-liste').innerHTML = l.map(a => `<details class="panel anl"${l.length <= 3 ? ' open' : ''}><summary><strong>${esc(a.ad)}</strong> <span>${esc(a.belgeler.slice(0, 2).map(b => BELGE_ADI[b]).join(', '))} · ${a.ay} ay</span></summary><p class="muted">${esc(TUR_ADI[a.tur])}${a.kural === 'pem' ? ' · PEM 2023 kuralları' : a.kural === 'pem2012' ? ' · PEM 2012 kuralları' : ''}${a.basla ? ` · ${esc(a.basla)} tarihinden beri` : ''}</p>
    <dl class="kunye"><dt>Belge</dt><dd>${esc(a.belgeler.map(b => BELGE_ADI[b]).join(', '))}</dd><dt>Geçerlilik</dt><dd>${a.ay} ay</dd>
    ${a.belgeler.some(b => ['beyan', 'fatura', 'gtsbeyan'].includes(b)) ? `<dt>Beyanı yazan</dt><dd>${esc(a.herIhracatci ? 'Kıymet sınırı olmadan her ihracatçı' : a.yalnizOnayli ? a.esik : `${a.esik} sınırına kadar her ihracatçı, üstünde ${a.id === 'gts' ? 'kayıtlı' : 'onaylanmış'} ihracatçı`)}</dd>` : ''}
    <dt>Kümülasyon</dt><dd>${esc(a.kumul)}</dd>${a.tolerans != null ? `<dt>Tolerans</dt><dd>%${a.tolerans}${a.toleransTarim ? ` (2 ve 4-24. fasıllarda ağırlıktan %${{ agirlik: 15, agirlik15: 15, agirlik10: 10 }[a.toleransTarim]})` : ''}</dd>` : ''}
    ${a.azami != null ? `<dt>Yabancı girdi</dt><dd>En çok %${a.azami}. ${esc(a.azamiNot ?? '')}</dd>` : ''}${TEV_VARIS[a.id] ? `<dt>Geri ödeme yasağı</dt><dd>${esc([...new Set(TEV_VARIS[a.id].map(k => YASAK[k.yasak]))].join(' / '))}</dd>` : ''}${a.tasima ? `<dt>Taşıma</dt><dd>${esc(a.tasima)}</dd>` : ''}${a.cevapAy ? `<dt>Kontrol cevabı</dt><dd>${a.cevapAy} ay</dd>` : ''}</dl>
    ${a.not ? `<p class="anl-not">${A(a.not, a.duz)}</p>` : ''}${dayanak([a.gecerlilik, a.beyanRef, a.kumulRef, a.toleransRef ?? a.azamiRef, a.tasimaRef, a.sonradanRef].filter(Boolean))}</details>`).join('') || '<p class="muted">Bu aramayla kayıt bulunamadı.</p>';
}
$('#anl-q').addEventListener('input', anlCiz); anlCiz();
$('#anl-sayi').insertAdjacentHTML('afterend', `<p class="muted">Anlaşma, bütün eşyada indirim demek değildir; oranı <a href="../kart/">Araştırma</a>’da GTİP ile gör. Yürürlükteki anlaşmaların resmî listesi: <a href="${esc(STA_URL)}" target="_blank" rel="noopener">Ticaret Bakanlığı</a>.</p>`);

// ---------- İthalat ve ihracat ----------
const git = (id, ad) => `<button type="button" class="link-button" data-sekme="${id}">${esc(ad)}</button>`;
$('#ithalat').innerHTML = `<div class="panel"><h2>Muayenede menşe kontrolü</h2>${N('Beyan edilen menşei, çıkış ülkesini ve istenen indirimi yan yana yaz.', 'GTİP’e bağlı önlem, ilave gümrük vergisi ve mali yükümlülüğü Araştırma’dan gör.', 'Belgenin doğru belge olduğunu, süresini, mührünü ve zorunlu kutularını kontrol et (Seri 10 m.5).', 'Eşyanın üzerindeki işareti, iç ve dış ambalajı, seri plakasını ve kullanma kılavuzunu incele.', 'Taşıma belgesinden eşyanın yolda değişmediğini doğrula (PEM m.16, 2006/10895 m.5).', 'Çelişki varsa somut gerekçeyi yaz ve sonradan kontrol yolunu başlat.')}<p>${git('belge', 'Hangi belge gerektiğini bul')} · <a href="../kart/">Araştırma’yı aç</a></p></div>`
  + BOLUM('Önlem varsa menşe nasıl ispatlanır?', P('Menşe esaslı önleme, ilave gümrük vergisine veya mali yükümlülüğe tabi eşyanın menşei şahadetnameyle ispat edilir (GY m.205/3). Şu hallerde şahadetname aranmaz (GY m.205/4):'), L('İndirimden yararlanmak için tercihli menşe belgesi ibraz edilmişse', 'Eşya zaten önlem uygulanan ülke menşeli beyan ediliyorsa ya da doğrudan o ülkeden geliyorsa', 'AB’den A.TR ile geliyorsa'), U('Birden fazla önlem veya ülkesine göre farklı oran varsa, önlem ülkesi menşeli beyanda da şahadetname aranır. Getirilmezse en yüksek tutar alınır.'), ORNEK('Çin menşeli eşyada firmaya göre değişen damping oranı var. Beyan Çin dese de şahadetname istenir; yoksa en yüksek oran uygulanır.'))
  + BOLUM('Şahadetname sonradan gelecekse', P('Beyannamede belirtilir, fark nakit teminata bağlanır, tescilden itibaren altı ay beklenir (GY m.38/2). Şekli veya içeriği yüzünden kabul edilmeyen şahadetnamede de aynı yol işler.'), L('Vergi beyan edilip ödenmişse altı ay içinde şahadetnameyle başvurup geri istenebilir (GY m.38/3).', 'Muayene sonucunda GTİP değişir ve eşya önleme tabi çıkarsa işlem bitmeden aynı teminat yolu uygulanır (GY m.38/4).', 'Bu durum işlem bittikten sonra çıkarsa tespit tarihinden itibaren altı ay verilir (GY m.38/5).'))
  + BOLUM('A.TR veya menşe belgesi beyannamede yoksa', P('Bu belgeler için bekletme amaçlı teminat yolu yoktur: vergi indirimsiz ve kesin tahsil edilir. Belge süresi içinde getirilir ve eşyaya ait olduğu anlaşılırsa fark geri verilir (PEM m.33, 2006/10895 m.27). Başvuru verginin tebliğinden itibaren bir yıl içinde yapılır (GK m.214).'))
  + BOLUM('Makul şüphe ve sonradan kontrol', P('Kontrol talebinin gerekçesi olmalıdır. Yönetmeliğin saydığı örnekler (PEM m.46):'), L('EUR.1’in 11. bölümünde tarih yok', 'Menşe beyanının metni örnekten önemli ölçüde farklı', 'Ambalaj, işaret veya ekli belgeler başka menşe düşündürüyor', 'Belgeler, üretim ülkesinde yalnız yetersiz işlem yapıldığını gösteriyor'), P('Belge gerekçesiyle bölge müdürlüğüne gönderilir. Yükümlü yazılı isterse tercihli vergi ile Diğer Ülkeler vergisi arasındaki fark, önlem varsa en yüksek oranla birlikte teminata bağlanır ve eşya teslim edilir (Seri 10 m.12, PEM m.48).'))
  + BOLUM('Kontrol sonucu geldiğinde', tablo(['Gelen cevap', 'Vergi ve teminat', 'Ceza'], [
    ['Belge doğru', 'Teminat iade edilir', 'Yok'], ['Belge sahte veya değiştirilmiş', 'Fark alınır', 'GK m.234; 5607 ve TCK ayrıca değerlendirilir'],
    ['Yanlışlıkla verilmiş, hata ihracatçıda', 'Teminat gelir yazılır ya da fark tahakkuk eder', 'İthalatçının bildiği tespit edilemezse yok'],
    ['Yanlışlıkla verilmiş, hata karşı idarede', 'Yükümlü özen gösterdiğini kanıtlarsa istenmez (GK m.198/4)', 'Yok'],
    ['Süresinde cevap yok', 'Teminat gelir yazılır ya da fark tahakkuk eder', 'Yok']]), dayanak('t10:m.14'), P('A.TR yanlışlıkla verilmişse ve ithalatçı bunu bilmiyorsa, önlem kısmı için sonucun tebliğinden itibaren altı ay içinde uygun menşe şahadetnamesi getirebilir (Seri 10 m.14).'))
  + BOLUM('Antrepo, serbest bölge ve bölünen sevkiyat', P('Belge süresi içinde müdürlüğe verilmişse, eşyanın antrepoda veya serbest bölgede kaldığı sürece geçerlilik süresi durur; çıkınca kalan süre işler (Seri 10 m.18). Üçüncü ülkede gümrük gözetiminde bölünen PEM sevkiyatında menşe korunur (PEM m.16).'));
$('#ihracat').innerHTML = `<div class="panel"><h2>İhracatta doğru belge</h2>${tablo(['Nereye?', 'Belge', 'Ana şart'], [
    ['AB, sanayi ve işlenmiş tarım', 'A.TR', 'Eşya Türkiye’de serbest dolaşımda (2006/10895 m.5)'], ['AB, tarım ve AKÇT', 'EUR.1 veya menşe beyanı', 'Eşya Türk ya da AB menşeli (PEM m.19)'],
    ['PEM ülkeleri', 'EUR.1 veya menşe beyanı', 'Liste koşulu ya da kümülasyon (PEM m.7, 10)'], ['Birleşik Krallık, Kore, Singapur', 'Menşe beyanı', 'Beyanı ihracatçı yazar, kanıtları saklar'],
    ['Diğer anlaşma ülkeleri', 'Anlaşmanın kendi belgesi', '“Anlaşmalar” sekmesine bak'], ['Anlaşması olmayan ülke', 'Alıcı isterse menşe şahadetnamesi', 'İndirim sağlamaz (GY m.42)']])}<p>${git('hesap', 'Türk menşeli mi, hesapla')} · ${git('kumulasyon', 'Kümülasyonu dene')} · ${git('tev', 'TEV doğar mı?')}</p></div>`
  + BOLUM('EUR.1 ve A.TR nasıl alınır?', N('İhracatçı ürünün GTİP’ini ve anlaşmadaki liste koşulunu belirler.', 'Girdi faturaları, üretim kaydı, tedarikçi beyanı ve maliyet hesabıyla menşei gösterir.', 'MEDOS üzerinden başvurur; yetkili kuruluş inceleyip onaylar (PEM m.24, 26).', 'Gümrük idaresi belgeyi ihracat beyannamesiyle karşılaştırıp vize eder (PEM m.27, Seri 10 m.9).', 'A.TR dökümünün 13. kutusunu ihracatçı imzalar; belgenin kopyasını beş yıl saklar (2006/10895 m.7).'), P('Belgelerden üçüncü ülkeye gideceği anlaşılan eşya için A.TR ya da EUR.1 vize edilmez (2006/10895 m.10, PEM m.26).'))
  + BOLUM('Menşe beyanı ve onaylanmış ihracatçı', P('PEM’de menşeli ürünlerin toplamı 6.000 Avro’yu geçmiyorsa ihracatçı faturaya beyan metnini kendisi yazar. Sık ihracat yapan ve şartları taşıyan firma Bakanlıktan onaylanmış ihracatçı yetkisi alırsa kıymet sınırı kalkar (PEM m.20, 40).'), P('Beyan ihracattan sonra da yazılabilir; ithalatçı ülkeye, eşyanın ithalinden itibaren en geç iki yıl içinde verilmelidir (PEM m.20).'))
  + BOLUM('Tedarikçi beyanı ne zaman gerekir?', P('A.TR ile gelen AB girdisi ya da yurt içinden alınan menşeli girdi, EUR.1 hesabında ancak menşei kanıtlanırsa sayılır. Satıcı bunu faturaya yazdığı tedarikçi beyanıyla yapar (2006/10895 m.69, 70). Uzun dönem beyanı en çok bir yıl geçerlidir (2006/10895 m.71).'), P('Şüphede gümrük idaresi INF 4 bilgi formu ister (2006/10895 m.74).'))
  + BOLUM('Dahilde işleme ve vergi iadesi yasağı', P('2023 kurallarında, vergisi ödenmemiş yabancı girdiyle üretilen eşyaya menşe belgesi verilmesi yasağı yalnız 50-63. fasıllardadır (PEM m.18). 2012 kurallarında yasak bütün ürünlerdedir; ürün başka ülke girdisiyle kümülasyon yapılmadan menşe kazandıysa uygulanmaz (PEM 2012 m.17).'), `<p>${git('tev', 'Ülke ve belgeye göre TEV doğar mı, bak')}</p>`, U('Yasak olmasa bile liste koşulu aranır; vergisiz gelen girdi menşeli hale gelmez.'))
  + BOLUM('Karşı ülke belgemizi sorarsa', P('Gümrük müdürlüğü önce mührün kendisine ait olup olmadığına ve ihracat kaydına bakar. Sonra firmadan menşei gösteren belgeleri ister. Fatura bedeli 10.000 ABD Doları’nı aşıyorsa yetkilendirilmiş gümrük müşaviri tespit raporu hazırlar (Seri 10 m.16).'), P('Bu yüzden ihracatçı, belgeye dayanak olan kayıtları PEM’de en az üç yıl saklar (PEM m.36).'));

// ---------- TEV doğar mı? ----------
const tf = $('#tev-form'), TEV_SINIF = { var: 's-uygun-degil', sifir: 's-istisna', yok: 's-uygun', sart: 's-istisna', belirsiz: 's-eksik' }, TEV_ISARET = { var: 'd-uygun-degil', sifir: 'd-istisna', yok: 'd-ok', sart: 'd-istisna', belirsiz: 'd-eksik' };
const tevRozet = d => `<span class="${TEV_ISARET[d]}"><span class="durum">${esc(DURUM_ADI[d])}</span></span>`;
const TEV_ULKE = ['Avrupa Birliği', ...ULKE_ADLARI];
tf.varis.innerHTML = tf.mense.innerHTML = secenek([['', 'Seç'], ...TEV_ULKE.map(u => [u, u])]);
tf.beyanUlke.innerHTML = secenek([['', 'Bilinmiyor'], ['yok', 'Böyle bir beyan yok'], ...BEYAN_ULKELERI.map(u => [u, u])]);
tf.girdiBelge.innerHTML = secenek([['', 'Bilinmiyor'], ...Object.entries(GIRDI_BELGE)]);
let tevVaris = null;
function tevAlanlar() {
  if (tevVaris !== tf.varis.value) {
    tevVaris = tf.varis.value; const y = varisYollari(tevVaris);
    tf.belge.innerHTML = secenek([...y.map(k => [k.belge, k.belgeAd]), ['yok', y.length ? 'Tercihli belge yok' : 'Tercihli belge düzenlenmez']]);
  }
  const yol = varisYollari(tevVaris).find(k => k.belge === tf.belge.value);
  $('[data-tev=belge]').hidden = !tevVaris; $('[data-tev=tekstil]').hidden = !fasilSorulur(yol); $('[data-tev=kumul]').hidden = !kumulSorulur(yol, tf.tekstil.value === '1');
  const tam = tamKumulSorulur(yol, tf.tekstil.value === '1'); $('[data-tev=beyanUlke]').hidden = !tam; $('[data-tev=tamSart]').hidden = !tam || !tamSartSorulur(tf.beyanUlke.value, tevVaris, tf.tarih.value || null);
  const ks = kapsamSorulur(yol, { 1: true, 0: false }[tf.tekstil.value] ?? null); $('[data-tev=kapsam]').hidden = !ks; $('#tev-kapsam-soru').textContent = KAPSAM_SORU[ks] ?? '';
  return yol;
}
function tevCiz() {
  const yol = tevAlanlar(), evet = v => ({ 1: true, 0: false })[v] ?? null;
  const g = { varis: tf.varis.value, belge: tf.belge.value, tekstil: fasilSorulur(yol) ? evet(tf.tekstil.value) : null, mense: tf.mense.value, girdiBelge: tf.girdiBelge.value || null, kumul: kumulSorulur(yol, tf.tekstil.value === '1') ? evet(tf.kumul.value) : null, beyanUlke: tamKumulSorulur(yol, tf.tekstil.value === '1') ? tf.beyanUlke.value || null : null, tamSart: $('[data-tev=tamSart]').hidden ? null : evet(tf.tamSart.value), kapsam: kapsamSorulur(yol, evet(tf.tekstil.value)) ? evet(tf.kapsam.value) : null, tarih: tf.tarih.value || null };
  $('#tev-sonuc').innerHTML = $('#tev-girdiler').innerHTML = '';
  if (!g.varis) return;
  const t = girdiTablosu(g);
  if (t.length > 1) $('#tev-girdiler').innerHTML = `<div class="panel"><h2>${esc(g.varis)}: girdinin menşeine göre</h2><p class="muted">${esc(yol.belgeAd)}${fasilSorulur(yol) ? `, ${g.tekstil ? '50-63. fasıl' : '50-63 dışı'}` : ''}. Girdinin belgesi bilinmiyor sayıldı.</p><ul class="tev-liste">${t.map(x => `<li>${tevRozet(x.durum)} <strong>${esc(x.kisa)}</strong><br>${esc(x.ulkeler.join(', '))}</li>`).join('')}</ul></div>`;
  const s = tevSonuc(g); if (s.eksik && !g.mense && t.length === 1 && t[0].durum === 'yok') Object.assign(s, tevSonuc({ ...g, mense: 'Çin' }), { eksik: null });
  if (s.eksik) { $('#tev-sonuc').innerHTML = eksikKutu(s.eksik); return; }
  const kitap = s.yonetmelik && DUZENLEMELER.find(d => d.id === s.yonetmelik);
  $('#tev-sonuc').innerHTML = `<div class="panel sonuc-kutu ${TEV_SINIF[s.durum]}"><p class="sonuc-baslik">${tevRozet(s.durum)} ${esc(s.baslik)}</p>${P(s.neden)}
    ${s.kosullar.length ? L(...s.kosullar) : ''}${s.istisnalar.length && s.durum !== 'yok' ? `<h3>İstisna</h3>${L(...s.istisnalar)}` : ''}${s.uyarilar.map(U).join('')}${dayanak(s.dayanak)}
    ${kitap ? `<p><a href="${esc(kitapAdresi(kitap))}">${esc(kitap.ad)}</a></p>` : ''}${['var', 'sifir', 'sart'].includes(s.durum) ? '<p><a class="action" href="../muayene-kontrol/#tev">TEV tutarını hesapla</a></p>' : ''}</div>`;
}
// Bir seçim değişince ona bağlı eski cevaplar silinir: başka ülke, belge ya da girdi için verilmiş “evet” yeni sonuca taşınmaz.
const TEV_BAGLI = { varis: ['kumul', 'beyanUlke', 'tamSart', 'kapsam'], belge: ['kumul', 'beyanUlke', 'tamSart', 'kapsam'], tekstil: ['kumul', 'beyanUlke', 'tamSart', 'kapsam'], mense: ['girdiBelge', 'kumul', 'beyanUlke', 'tamSart', 'kapsam'], beyanUlke: ['tamSart'], tarih: ['tamSart'] };
tf.addEventListener('change', e => { for (const ad of TEV_BAGLI[e.target.name] ?? []) tf[ad].value = ''; tevCiz(); }); tf.addEventListener('submit', e => e.preventDefault());
tf.addEventListener('reset', () => setTimeout(() => { tf.tarih.value = bugun; tevCiz(); })); tf.tarih.value = bugun; tevCiz();
// Aynı anlaşmanın ülkeleri (EFTA) tek satırda
const tevOzet = varisTablosu(VARISLAR).reduce((l, x) => { const ayni = l.find(y => y.yol.anlasma === x.yol.anlasma && y.yol.belge === x.yol.belge); if (ayni) ayni.ulkeler.push(x.varis); else l.push({ ...x, ulkeler: [x.varis] }); return l; }, []);
$('#tev-anlatim').innerHTML = BOLUM('Bütün anlaşma ülkeleri tek bakışta', `<p class="muted">${trTarih(TEV_KONTROL)} itibarıyla, girdi anlaşması olmayan bir ülkeden (ör. Çin) geldiyse. Başka tarihte sonuç değişebilir. Ülkeye dokununca yukarıya taşınır.</p>`,
    `<div class="mense-tablo tev-ozet"><table><thead><tr><th scope="col">Varış ve belge</th><th scope="col">50-63 dışı</th><th scope="col">50-63</th></tr></thead><tbody>${tevOzet.map(x => `<tr><th scope="row">${x.ulkeler.map(u => `<button type="button" class="link-button" data-tev-git="${esc(u)}|${esc(x.yol.belge)}">${esc(u)}</button>`).join(', ')}<small>${esc(x.yol.belgeAd)}${x.yol.basla ? ` · ${x.yol.basla.split('-').reverse().map(Number).join('.')} ${x.yol.basla > bugun ? 'gününde başlayacak' : 've sonrası'}` : ''}</small></th><td data-ad="50-63 dışı">${tevRozet(x.diger.durum)}</td><td data-ad="50-63">${tevRozet(x.tekstil.durum)}</td></tr>`).join('')}</tbody></table></div>`)
  + BOLUM('Sonuç nasıl okunur?', L('VAR: girdinin vergisi ihracatta ödenir. Tutar girdinin kıymetinden ve oranından çıkar.', 'TUTAR 0: yükümlülük vardır, ama ihracat günündeki oran ve toplu konut fonu 0 olduğu için ödenecek tutar çıkmaz.', 'YOK: yükümlülük doğmaz; yasak bu ürüne ya da girdiye uygulanmaz veya tercihli belge yoktur.', 'ŞARTA BAĞLI: girdinin belgesine, oranına ya da kümülasyon kaydına bakmadan karar verilemez.', 'DOĞRULANMADI: seçilen tarih ya da ülke için yeterli resmî dayanak bulunamadı ya da metinler farklı sonuca götürüyor. Kesin sonuç yazmadan idareden doğrula.'))
  + BOLUM('TEV’i ne doğurur?', P('Türkiye, anlaşmada geri ödeme yasağı varsa menşe belgesi verdiği üründeki yabancı girdinin vergisini almak zorundadır (GK m.194). Yasak PEM’in 2023 kurallarında yalnız 50-63. fasılda kaldı (PEM m.18). Tunus, Şili ve Maldivler’de ve Mısır’a EUR-MED ile ihracatta bütün ürünlerdedir.'), P('AB’ye A.TR’de sebep yasak değil gümrük birliğidir: ürün Türk menşeli olmasa da üçüncü ülke girdisinin vergisi ödenir (DİR Tebliği m.33/1).'), U('Geri ödeme sisteminde girdinin vergisi ithalatta ödenmiştir. Bu ihracatta TEV doğmaz, ama ödenen vergi de geri verilmez (GK m.194/1).'))
  + BOLUM('Muayenede neye bakılır?', N('Beyannamede dahilde işleme belgesi ve A.TR ya da menşe belgesi var mı?', 'Belgenin eklerinden girdinin menşeini ve geldiği belgeyi bul; A.TR menşei göstermez.', 'Belgede kümülasyon kaydı varsa ülke adını PEM Matrisi ile karşılaştır.', 'TEV çıkıyorsa ödeme makbuzunu eşya çıkmadan gör (GK m.194/4).'))
  + `<p class="muted">Kurallar son kontrol: ${trTarih(TEV_KONTROL)}. <a href="${esc(YAZI_URL)}" target="_blank" rel="noopener">Bakanlığın 27.3.2026 tarihli TEV yazısı</a> · <a href="${esc(TAM_GENIS.url)}" target="_blank" rel="noopener">EFTA’nın tam kümülasyon duyurusu</a></p>`;
$('#tev-anlatim').addEventListener('click', e => { const b = e.target.closest('[data-tev-git]'); if (!b) return; const [v, d] = b.dataset.tevGit.split('|'); tf.varis.value = v; tevAlanlar(); tf.belge.value = d; tf.mense.value = 'Çin'; for (const ad of TEV_BAGLI.mense) tf[ad].value = ''; tevCiz(); tf.scrollIntoView({ block: 'start', behavior: 'smooth' }); });

// ---------- Bilgi bankası ----------
let sssKat = '';
$('#sss-kat').innerHTML = '<button type="button" aria-pressed="true" data-kat="">Tümü</button>' + Object.entries(KATEGORILER).map(([k, a]) => `<button type="button" aria-pressed="false" data-kat="${k}">${esc(a)}</button>`).join('');
$('#sss-kat').addEventListener('click', e => { const b = e.target.closest('[data-kat]'); if (!b) return; sssKat = b.dataset.kat; $('#sss-kat').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); sssCiz(); });
$('#sss-q').addEventListener('input', () => sssCiz());
const soruHtml = s => `<details class="sss-madde" id="sss-${s.id}"><summary>${esc(s.s)}</summary>${P(s.c)}${s.i ? `<p><strong>Ayrıntı:</strong> ${A(s.i)}</p>` : ''}<div class="muayene"><strong>Muayenede</strong><p>${A(s.m)}</p></div>${dayanak(s.d)}</details>`;
function sssCiz() {
  const q = katla($('#sss-q').value), l = SORULAR.filter(s => (!sssKat || s.kat === sssKat) && (!q || katla(`${s.s} ${s.c} ${s.i ?? ''} ${s.m}`).includes(q)));
  $('#sss-sayi').textContent = l.length + ' soru';
  $('#sss-liste').innerHTML = Object.entries(KATEGORILER).filter(([k]) => l.some(s => s.kat === k)).map(([k, a]) => `<section class="sss-grup"><h2>${esc(a)}</h2>${l.filter(s => s.kat === k).map(soruHtml).join('')}</section>`).join('');
}
sssCiz();

// ---------- Örnek olaylar ve test ----------
const karistir = (a, t) => a.map((x, i) => [((i + 3) * 7919 + (t + 1) * 104729) % 97, x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const soruKarti = (tur, i, q, baslik, ust = '') => `<article class="panel olay"><h3>${esc(baslik)}</h3>${ust}<fieldset><legend${ust ? '' : ' class="sr"'}>${esc(ust ? q.soru : 'Cevap')}</legend>${karistir([q.d, ...q.y], i).map(c => `<label class="secenek"><input type="radio" name="${tur}${i}" value="${esc(c)}"> ${esc(c)}</label>`).join('')}</fieldset><button type="button" class="cevap" data-${tur}="${i}">${tur === 'olay' ? 'Değerlendirmeyi göster' : 'Cevabı göster'}</button><div class="olay-cevap" hidden></div></article>`;
$('#olay-liste').innerHTML = OLAYLAR.map((o, i) => soruKarti('olay', i, o, `${i + 1}. ${o.baslik}`, `<p>${esc(o.olay)}</p>`)).join('');
$('#test-liste').innerHTML = TEST.map((q, i) => soruKarti('test', i, q, q.s)).join('');
$('#olaylar').addEventListener('click', e => {
  const b = e.target.closest('.cevap'); if (!b) return;
  const olay = b.dataset.olay != null, q = olay ? OLAYLAR[+b.dataset.olay] : TEST[+b.dataset.test], art = b.closest('.olay'), sec = art.querySelector('input:checked')?.value;
  art.querySelectorAll('.secenek').forEach(l => { const v = l.querySelector('input').value; l.classList.toggle('dogru', v === q.d); l.classList.toggle('yanlis', v === sec && v !== q.d); });
  const k = art.querySelector('.olay-cevap'); k.hidden = false;
  k.innerHTML = `<p class="sonuc-baslik">${sec ? (sec === q.d ? 'Doğru. ' : 'Yanlış. ') : ''}${esc(q.d)}</p>` + (olay ? `${P(q.aciklama)}<p><strong>Ne yapılır?</strong></p>${N(...q.adimlar)}` : '') + dayanak(q.dayanak);
});

// ---------- Mevzuat ----------
const maddeId = (d, m) => 'm-' + d.id + '-' + m.no.replace(/[^\w]/g, '_');
$('#piramit-katmanlar').innerHTML = KATMANLAR.map((k, i) => `<button type="button" class="katman ${k.bagli === false ? 'katman-aciklayici' : 'katman-' + (i + 1)}" data-katman="${k.id}" style="--g:${52 + i * 16}%"><span>${esc(k.ad)}</span>${k.bagli === false ? '<small>tablo ve açıklama</small>' : ''}</button>`).join('');
$('#piramit-katmanlar').addEventListener('click', e => { const b = e.target.closest('[data-katman]'); if (!b) return; katmanAc(b.dataset.katman); if (matchMedia('(max-width:900px)').matches) $('#katman-ayrinti').scrollIntoView({ block: 'start', behavior: 'smooth' }); });
const maddeHtml = (d, m, acik) => `<details class="madde" id="${maddeId(d, m)}"${acik ? ' open' : ''}><summary><b>${esc(m.no === 'Genel' ? d.kisa : m.no)}</b> ${esc(kisalt(m.ozet, 90))}</summary><p>${esc(m.ozet)}</p>
  ${m.muayene ? `<div class="muayene"><strong>Muayenede nasıl uygulanır?</strong><p>${A(m.muayene, d.id)}</p></div>` : ''}${m.ust?.length || m.alt?.length ? `<p class="iliski"><span>Birlikte oku:</span> ${refler([...(m.ust ?? []), ...(m.alt ?? [])])}</p>` : ''}${m.no === 'Genel' || !d.metin ? '' : resmiMetinKutusu(d.id + ':' + m.no)}</details>`;
function katmanAc(kid, acik) {
  const k = KATMANLAR.find(x => x.id === kid); if (!k) return;
  document.querySelectorAll('.katman').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.katman === kid)));
  const [rd, rm] = (acik ?? '').split(':');
  $('#katman-ayrinti').innerHTML = `<h2>${esc(k.ad)}</h2><p>${esc(k.not)}</p>` + DUZENLEMELER.filter(d => d.katman === kid).map(d => { const kitap = kitapAdresi(d);
    return `<article class="duzenleme${k.bagli === false ? ' aciklayici' : ''}" id="d-${d.id}"><h3>${esc(d.ad)}</h3><p class="muted">${esc(d.tur)}${d.rg ? ' · Resmî Gazete ' + esc(d.rg) : ''} · <a href="${esc(d.url)}" target="_blank" rel="noopener">Resmî kaynak</a>${kitap ? ` · <a href="${esc(kitap)}">Tamamını sitede oku</a>` : ''}</p>${d.maddeler.map(m => maddeHtml(d, m, d.id === rd && m.no === rm)).join('')}</article>`; }).join('');
}
function goster(ref) {
  const b = maddeBul(ref); if (!b) return;
  sekme('mevzuat'); katmanAc(b.duzenleme.katman, b.duzenleme.id + ':' + b.madde?.no);
  ((b.madde && document.getElementById(maddeId(b.duzenleme, b.madde))) || document.getElementById('d-' + b.duzenleme.id))?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
katmanAc('kanun');
$('#ara-form').addEventListener('submit', e => {
  e.preventDefault(); const r = ara($('#ara-q').value, SORULAR);
  $('#ara-sonuc').innerHTML = !r.maddeler.length && !r.sorular.length ? '<p class="muted">Sonuç yok.</p>'
    : (r.maddeler.length ? `<section class="panel"><h2>Maddeler</h2>${r.maddeler.map(m => `<details class="madde"><summary>${esc(m.duzenleme.kisa)} ${esc(m.madde.no === 'Genel' ? '' : m.madde.no)} · ${esc(kisalt(m.madde.ozet, 110))}</summary><p>${esc(m.madde.ozet)}</p>${m.madde.muayene ? `<div class="muayene"><strong>Muayenede nasıl uygulanır?</strong><p>${A(m.madde.muayene, m.duzenleme.id)}</p></div>` : ''}<p class="iliski"><span>Metin:</span> ${refLink(m.ref)}</p></details>`).join('')}</section>` : '')
    + (r.sorular.length ? `<section class="panel"><h2>Bilgi bankası</h2>${r.sorular.map(soruHtml).join('')}</section>` : '');
});

sekme(location.hash.slice(1));
