// Yolcu muayenesi: arayüz. Kurallar modules/yolcu.js’te, veri data/yolcu/’da. Girilen bilgiler saklanmaz ve gönderilmez.
import { cezaKararRehberi } from '../modules/ceza-karar-rehberi.js';
import { SON_DONEM } from '../modules/donem.js';
import { KATMANLAR, DUZENLEMELER, KONTROL, TARIHLER, CELISKILER, TERK, URL } from '../data/yolcu/mevzuat.js';
import { EK9, GRUPLAR, SINIRLAR, TEK_MAKTU, AB } from '../data/yolcu/esya.js';
import { KATEGORILER, SORULAR } from '../data/yolcu/sss.js';
import { OLAYLAR, TEST } from '../data/yolcu/olaylar.js';
import { ek9Degerlendir, yolcuMiktar, hediyelikHesap, ticariMahiyet, islemKarari, ISLEMLER, SENARYOLAR, adliDegerlendirme, ithalatVergileri, ikiKat,
  tekMaktuOrani, maddeBul, atifParcala, atifKaydi, ara, terkRehberi, SONUC, yillikTutar } from '../modules/yolcu.js?v=ork16';
import { kurAlani } from '../modules/kur.js';
import { atifAcici, resmiMetinKutusu } from '../modules/madde-metni.js';
import { vergiOzeti } from '../modules/gtip-karti.js';
import { otvKarari } from '../modules/ithalat-otv-kdv.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const trTarih = s => s ? s.split('-').reverse().join('.') : '';
const para = s => s == null ? '—' : Number(s).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
const bugun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
const kisalt = (t, n) => t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)) + '…';
$('#kontrol').textContent = 'Kaynaklar son kontrol: ' + trTarih(KONTROL) + ' · Karar m.62/1 (7.1.2026) ve 2014/2 Genelge işlendi.';

// ---------- Atıflar ----------
const KISA = { kanun: 'GK', k5607: '5607', karar: 'Karar', ek9: 'Ek-9', yonetmelik: 'GY', k32: '32 s. Karar', genelge: 'Genelge 2014/2', sss: 'Bakanlık SSS', muhafaza: 'Muhafaza SSS', aciklama: 'Açıklama 27.6.2026' };
const refAd = r => { const b = maddeBul(r); return b ? (KISA[b.duzenleme.id] ?? b.duzenleme.ad) + (b.madde && b.madde.no !== 'Genel' ? ' ' + b.madde.no : '') : r; };
const refLink = r => { const b = maddeBul(r); const c = b?.katman?.bagli === false ? ' ref-aciklayici' : b?.katman?.bagli === 'idare' ? ' ref-genelge' : ''; return `<button type="button" class="ref${c}" data-ref="${esc(r)}">${esc(refAd(r))}</button>`; };
const refler = l => (l ?? []).map(refLink).join(' ');
// Atfa tıklanınca maddenin resmî metni, özeti ve muayene notu yerinde açılır. Ek-9'da liste gösterilir.
const ek9Tablo = bolum => `<h4>Ek-9 (${bolum}) listesi</h4><table class="ek9-mini"><tbody>${EK9.filter(x => x.bolum === bolum).map(x => `<tr><td>${esc(x.ad)}</td><td>${x.sinir} ${esc(x.birim)}</td></tr>`).join('')}</tbody></table>`;
atifAcici({
  bilgi: ref => { const b = atifKaydi(ref); if (!b) return null;
    const no = ref.split(':')[1] ?? '';
    return { baslik: b.duzenleme.ad + (no && no !== 'Genel' ? ' ' + no : ''), ozet: b.madde?.ozet, ozetBaslik: b.tam ? 'Özet' : 'Maddenin özeti', muayene: b.madde?.muayene, url: b.duzenleme.url,
      ek: b.duzenleme.id === 'ek9' ? (no ? [no] : ['A', 'B']).map(ek9Tablo).join('') : null }; },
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
const SEKMELER = ['islem', 'ticari', 'g2353', 'k5607', 'terk', 'vergi', 'sss', 'olaylar', 'mevzuat'];
function sekme(id) {
  if (!SEKMELER.includes(id)) id = 'islem';
  for (const s of SEKMELER) { $('#' + s).hidden = s !== id; const t = $('#t-' + s); t.setAttribute('aria-selected', String(s === id)); t.tabIndex = s === id ? 0 : -1; }
  if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
}
for (const s of SEKMELER) $('#t-' + s).addEventListener('click', () => sekme(s));
$('.tasit-sekmeler').addEventListener('keydown', e => {
  const i = SEKMELER.findIndex(s => $('#t-' + s).getAttribute('aria-selected') === 'true'), n = SEKMELER.length;
  if (e.key === 'ArrowRight') { sekme(SEKMELER[(i + 1) % n]); $('#t-' + SEKMELER[(i + 1) % n]).focus(); }
  if (e.key === 'ArrowLeft') { sekme(SEKMELER[(i + n - 1) % n]); $('#t-' + SEKMELER[(i + n - 1) % n]).focus(); }
});

// ---------- Form yardımcıları ----------
const B = [['', 'Bilinmiyor'], ['1', 'Evet'], ['0', 'Hayır']];
const alan = ([ad, etiket, sec]) => `<label data-alan="${ad}">${esc(etiket)}${sec === 'sayi' || sec === 'metin'
  ? `<input name="${ad}" ${sec === 'sayi' ? 'inputmode="decimal"' : ''} placeholder="${sec === 'sayi' ? 'Bilinmiyor' : ''}">`
  : `<select name="${ad}">${sec.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select>`}</label>`;
const oku = (kap, ad) => kap.querySelector(`[name="${ad}"]`)?.value ?? '';
const bool = v => v === '' ? null : v === '1';

const YOLCU = [
  ['hat', 'Yolcu hangi hattan geçti?', [['', 'Bilinmiyor'], ['yesil', 'Yeşil hat (beyana tabi eşyam yok)'], ['kirmizi', 'Kırmızı hat (doğrudan beyan)'], ['hatsiz', 'Hat sistemi yok, beyansız geçti']]],
  ['beyanDogru', 'Kırmızı hatta beyan doğru mu?', B],
  ['aldatici', 'Gizleme ya da sahte veya yanıltıcı belge var mı?', B],
  ['yas', 'Yolcunun yaşı', 'sayi'],
  ['yon', 'Giriş mi, çıkış mı?', [['giris', 'Türkiye’ye giriş'], ['cikis', 'Türkiye’den çıkış']]],
  ['ulasim', 'Ulaşım şekli', [['hava', 'Hava'], ['kara', 'Kara'], ['deniz', 'Deniz'], ['demiryolu', 'Demiryolu']]],
  ['ulke', 'Geldiği ülke', [['', 'Seç'], ...AB.map(a => [a, a + ' (AB)']), ['diger', 'AB dışında bir ülke']]],
  ['transit', 'Transit yolcu mu?', [['0', 'Hayır'], ['1', 'Evet']]],
  ['karaAsim', 'Kara kapısında bu ay 10 girişi aştı mı?', B],
  ['telefonHakki', 'Telefon muafiyet hakkını kullanmış mı?', B],
  ['kur', '1 Avro (TL)', 'sayi'],
];
const ESYA_SECIM = [['', 'Seç'], ...EK9.map(x => ['ek9:' + x.id, 'Ek-9 · ' + x.ad]), ...GRUPLAR.map(x => ['grup:' + x.id, x.ad])];
const GOSTERGE = [
  ['ayniModel', 'Aynı modelden kaç adet?', 'sayi'], ['aileKisi', 'Birlikte seyahat eden aile kaç kişi?', 'sayi'],
  ['farkliModelBeden', 'Farklı model veya bedenler mi?', B], ['etiketli', 'Satış etiketi var mı?', B], ['orijinalAmbalaj', 'Orijinal ambalajında mı?', B],
  ['toptanFatura', 'Toptan veya çok adetli fatura var mı?', B], ['faturaGoruldu', 'Kıymet belgesi görüldü mü?', B],
  ['satisBelirtisi', 'Satış amacına somut belirti (sipariş, ilan, müşteri yazışması)?', B],
  ['yolcuAciklamasi', 'Yolcunun açıklaması', [['yok', 'Alınmadı'], ['kisisel', 'Kişisel kullanım'], ['hediye', 'Hediye'], ['satis', 'Satış için']]],
  ['sikSeyahatBenzer', 'Sık seyahatte benzer eşya getirmiş mi?', B],
  ['bitkiselKg', 'Bitkisel ürün (kg)', 'sayi'], ['bitkiselTur', 'Bitkisel ürün türü', [['diger', 'Diğer bitkisel ürün'], ['meyve-sebze', 'Taze veya kuru meyve-sebze']]],
];
$('#yolcu-alanlar').innerHTML = YOLCU.map(alan).join('');
// Avro kuru bugünün işlemi için dolar; başka günün işlemi için elle yazılır.
$('#yolcu-alanlar').insertAdjacentHTML('afterend', '<p class="muted" id="yolcu-kur-not" aria-live="polite" hidden></p>');
const avroKuru = (alan, not) => { const k = kurAlani({ alan, not, birim: () => 'EUR', tarih: () => bugun }); k.guncelle(); return k; };
const yolcuKuru = avroKuru($('#yolcu-alanlar [name=kur]'), $('#yolcu-kur-not')); avroKuru($('#tm-kur'), $('#tm-kur-not'));
$('#gosterge-alanlar').innerHTML = GOSTERGE.map(alan).join('');
function esyaSatir() {
  const d = document.createElement('fieldset'); d.className = 'esya';
  d.innerHTML = `<legend>Eşya</legend><div class="tasit-alanlar">
    <label>Eşya<select name="tur">${ESYA_SECIM.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></label>
    <label>Tanım (marka, model)<input name="ad" maxlength="80"></label>
    <label>Miktar <span class="birim"></span><input name="miktar" inputmode="decimal"></label>
    <label>Kıymet (toplam)<input name="kiymet" inputmode="decimal"></label>
    <label>Para birimi<select name="pb"><option value="TL">TL</option><option value="Avro">Avro</option></select></label>
    <label>Durumu<select name="yeni"><option value="">Bilinmiyor</option><option value="1">Yeni</option><option value="0">Kullanılmış</option></select></label>
    <label>Kime ait?<select name="sahip"><option value="yolcu">Yolcunun kendisi</option><option value="baska">Başkasına ait</option></select></label>
    <label>İthal yasağı veya izin<select name="yasak"><option value="">Yok veya bilinmiyor</option><option value="kanun">Kanunla yasak</option><option value="idari">İdari işlemle yasak</option><option value="izin">İzne veya belgeye tabi</option></select></label>
    <label>GTİP (varsa)<input name="gtip" inputmode="numeric"></label>
  </div><button type="button" class="sil">Eşyayı sil</button>`;
  d.querySelector('[name=tur]').addEventListener('change', e => { const x = EK9.find(k => 'ek9:' + k.id === e.target.value); d.querySelector('.birim').textContent = x ? '(' + x.birim + ')' : ''; });
  d.querySelector('.sil').onclick = () => d.remove();
  $('#esyalar').append(d);
}
esyaSatir();
$('#esya-ekle').onclick = esyaSatir;
$('#islem-form').addEventListener('reset', () => setTimeout(() => { $('#esyalar').innerHTML = ''; esyaSatir(); $('#islem-sonuc').innerHTML = ''; yolcuKuru.guncelle(); }));

// ---------- İşlem rehberi ----------
let sonRapor = null;
$('#islem-form').addEventListener('submit', e => { e.preventDefault(); try { islemDegerlendir(); } catch (err) { $('#islem-sonuc').innerHTML = `<p class="uyari">${esc(err.message)}</p>`; } });
function islemDegerlendir() {
  const f = $('#islem-form'), y = k => oku(f, k);
  const yolcu = { hat: y('hat') || null, beyanDogru: bool(y('beyanDogru')), yas: y('yas') ? Number(y('yas')) : null, transit: y('transit') === '1',
    ulke: y('ulke'), karaAsim: bool(y('karaAsim')), telefon: bool(y('telefonHakki')), kur: y('kur'), aldatici: bool(y('aldatici')) };
  const esyalar = [...document.querySelectorAll('.esya')].map(d => ({ tur: oku(d, 'tur'), ad: oku(d, 'ad'), miktar: oku(d, 'miktar'), kiymet: oku(d, 'kiymet'), pb: oku(d, 'pb') || 'TL',
    yeni: bool(oku(d, 'yeni')), sahip: oku(d, 'sahip'), yasak: oku(d, 'yasak') || null, gtip: oku(d, 'gtip').replace(/\D/g, '') })).filter(x => x.tur || x.ad);
  const satirlar = [], eksik = [];
  let ek9Fazla = false, kapsamDisi = false, kapsamBilinmiyor = false;
  // Aynı Ek-9 kategorisinde muafiyet satır başına değil, yolcunun toplam miktarına uygulanır.
  for (const { id, ad } of EK9) {
    const grup = esyalar.filter(x => x.tur === 'ek9:' + id);
    if (!grup.length) continue;
    const r = ek9Degerlendir({ ek9: id, miktarlar: grup.map(x => x.miktar), yas: yolcu.yas, telefonHakkiKullanildi: yolcu.telefon });
    const satirNotu = grup.length > 1 ? grup.length + ' kalem birlikte değerlendirildi.' : '';
    satirlar.push({ etiket: ad, ad: grup.length === 1 ? grup[0].ad : '', sonuc: { ...r, metin: [r.metin, satirNotu].filter(Boolean).join(' ') } });
    if (r.durum === 'asim' || r.durum === 'disinda') { ek9Fazla = true; kapsamDisi = true; }
    if (r.durum === 'eksik') { kapsamBilinmiyor = true; eksik.push(r.metin); }
  }
  // Ek-9 dışı: hediyelik eşya
  const digerleri = esyalar.filter(x => x.tur.startsWith('grup:') || !x.tur);
  let hediye = null;
  if (digerleri.length) {
    // Kıymet TL veya Avro girilebilir. Hepsi Avro ve kur yoksa hesap Avro üzerinden yapılır (vergi de Avro karşılığı gösterilir).
    const hepsiAvro = digerleri.every(x => x.pb === 'Avro'), tlVar = digerleri.some(x => x.pb !== 'Avro');
    const kurYok = !yolcu.kur;
    if (digerleri.some(x => !x.kiymet)) { kapsamBilinmiyor = true; eksik.push('Ek-9 dışı eşyada muafiyet hesabı için her eşyanın kıymeti gerekli (TL ya da Avro).'); }
    else if (kurYok && tlVar) { kapsamBilinmiyor = true; eksik.push('TL girilen kıymeti Avro sınırıyla (430/150 Avro) karşılaştırmak için Avro kuru gerekli. Kur bilinmiyorsa kıymeti Avro olarak gir.'); }
    else {
      const ab = AB.includes(yolcu.ulke);
      const avroModu = hepsiAvro && kurYok;
      const tutar = x => avroModu || x.pb !== 'Avro' ? x.kiymet : String(Number(String(x.kiymet).replace(',', '.')) * Number(String(yolcu.kur).replace(',', '.')));
      hediye = hediyelikHesap(digerleri.map(x => ({ ad: x.ad || GRUPLAR.find(g => 'grup:' + g.id === x.tur)?.ad || 'Eşya', kiymetTl: tutar(x), abDogrudan: ab, otv4: x.gtip.length === 12 && otvKarari(x.gtip)?.liste === 'otv4' })), yolcu, avroModu ? '1' : yolcu.kur);
      if (hediye) hediye.birim = avroModu ? 'Avro' : 'TL';
      if (hediye.uygulanmaz || hediye.asim || hediye.ithalat?.length) kapsamDisi = true;
      if (!yolcu.ulke) eksik.push('Geldiği ülke seçilmedi: tek ve maktu vergi oranı (AB %30, diğer %60) buna bağlı.');
    }
  }
  if (yolcu.karaAsim === true) { kapsamDisi = true; eksik.push('Kara kapısında ayda 10 kullanım aşıldı: bu girişte muafiyet uygulanmaz (Karar m.59/2).'); }
  // Ticari mahiyet: en çok miktarlı eşya üzerinden, göstergelerle
  const ana = [...esyalar].sort((a, b) => (yolcuMiktar(b.miktar) ?? 0) - (yolcuMiktar(a.miktar) ?? 0))[0];
  const g = Object.fromEntries(GOSTERGE.map(([ad, , sec]) => { const v = oku(f, ad); return [ad, sec === B ? bool(v) : v]; }));
  const ticari = ticariMahiyet({ ...g, grup: ana?.tur?.split(':')[1], miktar: ana?.miktar, yeni: ana?.yeni, kullanilmis: ana?.yeni === false, ek9Asim: ek9Fazla,
    baskasininEsyasi: esyalar.some(x => x.sahip === 'baska'), yuksekKiymet: Boolean(hediye?.ithalat?.length) });
  const yasakSira = ['kanun', 'idari', 'izin']; const yasak = yasakSira.find(k => esyalar.some(x => x.yasak === k)) ?? null;
  const karar = islemKarari({ hat: yolcu.hat, beyanDogru: yolcu.beyanDogru, kapsam: kapsamBilinmiyor && !kapsamDisi ? null : kapsamDisi ? 'disinda' : esyalar.length ? 'icinde' : null,
    ticari: ticari.sonuc, yasak, ek9Fazla, aldatici: yolcu.aldatici, tutunAlkol: esyalar.some(x => /^ek9:(sigara|sigarillo|puro|kiyilmis|pipo|alkol)/.test(x.tur)), kiymetAsim: Boolean(hediye?.asim || hediye?.ithalat?.length), kiymet1500: Boolean(hediye?.ithalat?.length) });
  const terk = karar.beklemede ? [] : terkRehberi({ hat: yolcu.hat === 'hatsiz' ? 'yesil' : yolcu.hat, ticari: ticari.sonuc });
  sonRapor = { yolcu, esyalar, satirlar, hediye, ticari, karar, eksik, terk };
  islemCiz(sonRapor);
}
function islemCiz(r) {
  const { karar, ticari, hediye, satirlar, eksik } = r;
  const muafiyetHtml = karar.beklemede ? '<p class="uyari">İnceleme tamamlanmadan muafiyet veya teslim sonucu gösterilmez.</p>' : (satirlar.length ? `<ul>${satirlar.map(x => `<li><strong>${esc(x.etiket)}</strong>${x.ad ? ' (' + esc(x.ad) + ')' : ''}: ${esc(x.sonuc.metin)}</li>`).join('')}</ul>` : '')
    + (hediye ? (hediye.uygulanmaz ? `<p>${esc(hediye.metin)}</p>` : (() => { const pr = hediye.birim === 'Avro' ? v => para(v).replace(' TL', ' Avro') : para;
      if (hediye.hepsiIthalat) return `<p>${esc(hediye.metin)} Girilen kıymet ${pr(hediye.girilenTl)}. Vergiyi “Vergi Hesabı” sekmesindeki ithalat vergileri bölümünde hesapla.</p>`;
      return `<p>${esc(hediye.metin)} ${hediye.ithalat.length ? 'Girilen toplam ' + pr(hediye.girilenTl) + '; 1500 Avro’yu aşan eşya ' + pr(hediye.ithalatTl) + ' (ithalat vergileri); hediyelik hesaba giren ' : 'Toplam '}${pr(hediye.toplamTl)}; sınır ${hediye.sinirAvro} Avro${hediye.birim === 'Avro' ? '' : ' = ' + para(hediye.sinirTl)}.${hediye.asim ? ' Tek ve maktu vergi matrahı ' + pr(hediye.matrah) + ', vergi <strong>' + pr(hediye.vergi) + '</strong>' + (hediye.birim === 'Avro' ? ' (Avro karşılığı; TL tutarı için tahakkuk günündeki kur gerekir)' : '') + '.' : ''}</p>${hediye.notlar.map(n => `<p class="muted">${esc(n)}</p>`).join('')}`; })()) : '')
    + (!hediye && r.esyalar.some(x => x.tur.startsWith('grup:') || !x.tur) ? `<ul>${r.esyalar.filter(x => x.tur.startsWith('grup:') || !x.tur).map(x => `<li><strong>${esc(GRUPLAR.find(g => 'grup:' + g.id === x.tur)?.ad || 'Eşya')}</strong>${x.ad ? ' (' + esc(x.ad) + ')' : ''}: Ek-9 dışı eşya; 430 Avro (15 yaş altı 150 Avro) hediyelik eşya sınırıyla değerlendirilir. Hesap için eksik bilgiye bak.</li>`).join('')}</ul>` : '');
  $('#islem-sonuc').innerHTML = `<article class="panel sonuc-kutu s-${karar.adli ? 'uygun-degil' : karar.secenekler.some(s => s.kod === 'inceleme') ? 'eksik' : karar.secenekler.length > 1 ? 'istisna' : 'uygun'}" tabindex="-1">
    <p class="sonuc-baslik">Gündeme gelen işlem${karar.secenekler.length > 1 ? 'ler' : ''}</p>
    <ol class="secenekler">${karar.secenekler.map(s => `<li><strong>${esc(s.ad)}</strong><p>${A(s.neden)}</p>${s.sonraki ? `<p class="muted">Sonraki aşama: ${A(s.sonraki)}</p>` : ''}<p class="iliski"><span>Dayanak:</span> ${refler(s.dayanak)}</p></li>`).join('')}</ol>
    ${karar.adli ? '<p class="uyari">Adli işlem değerlendirmesi otomatik hüküm değildir: memur olayı ve delilleri tespit eder; suçun unsurları ve el koyma kararı yetkili makamındır. Ayrıntı için “5607 Rehberi”.</p>' : ''}
    <p class="muted">Bu sonuç idari karar veya adli hüküm değildir; yetkili personelin değerlendirmesine sunulan hukuki olasılıklardır.</p>
    <h3>Karar ağacı</h3><ol class="adimlar">${karar.adimlar.map(a => `<li><strong>${esc(a.soru)}</strong> ${A(a.cevap)} ${refler(a.dayanak)}</li>`).join('')}</ol>
    <h3>Muafiyet değerlendirmesi</h3>${muafiyetHtml || '<p class="muted">Eşya girilmedi.</p>'}
    <h3>Ticari mahiyet: ${esc(ticari.baslik)}</h3><p>${esc(ticari.gerekce.join(' '))}</p>
    ${ticari.lehe.length ? `<p><strong>Lehe:</strong></p><ul>${ticari.lehe.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${ticari.aleyhe.length ? `<p><strong>Aleyhe:</strong></p><ul>${ticari.aleyhe.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <h3>Kontrol edilecek hususlar</h3><ul>${[...ticari.kontrol, ...karar.dikkat].map(x => `<li>${A(x)}</li>`).join('')}</ul>
    ${eksik.length ? `<h3>Eksik bilgi</h3><ul>${eksik.map(x => `<li>${A(x)}</li>`).join('')}</ul>` : ''}
    ${r.terk.length ? `<h3>Terk, ambar ve el koyma</h3><ul>${r.terk.map(t => `<li><strong>${esc(t.ad)}</strong>: ${A(t.neden ?? t.nitelik)}</li>`).join('')}</ul>` : ''}
    <h3>Mevzuat zinciri</h3>${zincir(karar.dayanaklar, karar.secenekler.map(s => s.ad).join(' · '))}
    <div class="tasit-dugmeler"><button type="button" id="rapor-yazdir">Değerlendirme raporunu yazdır</button>${r.esyalar.find(x => x.gtip.length === 12) ? `<a class="action" href="../kart/?gtip=${r.esyalar.find(x => x.gtip.length === 12).gtip}">Araştırma’da aç</a>` : ''}<a class="action" href="../kemt/">KEMT’e geç</a></div>
  </article>`;
  $('#islem-sonuc article').focus();
  $('#rapor-yazdir').onclick = () => raporYazdir(r);
}

// ---------- Rapor ve kontrol listesi ----------
const KONTROL_LISTESI = {
  g2353: ['Beyana aykırılığın (yeşil hat geçişi) tespiti', 'Eşyanın tanımı, miktarı, ayırıcı özellikleri', 'Kıymet belgesi veya kıymet belirleme gerekçesi', 'Normal ithalat vergileri ve iki katı', 'Ödeme veya ödenmeme kaydı; ödenmezse terk edilmiş sayılma'],
  k5607: ['Olay yeri, saati, hat tercihi', 'Eşyanın türü, miktarı, seri/IMEI numaraları, görüntüler', 'Ticari mahiyet gerekçesi', 'Yolcunun ifadesi', 'El koyma ve teslim tutanağı (5607 m.11, 20)', 'Cumhuriyet savcılığına bildirim'],
  ambar: ['Alındı makbuzu (GY m.80): eşyanın tanımı, miktarı, numarası, imzalar', 'Süre (3 ay, uzatma talebi)'],
  terkGonullu: ['Yolcunun yazılı ve imzalı terk beyanı', 'Eşyanın tanımı ve miktarı', 'Tasfiye idaresine intikal (30 gün)'],
  terkSayilma: ['235/3 tespit tutanağı', 'Vergilerin ödenmediğinin kaydı', 'Tasfiye idaresine intikal'],
  tekMaktu: ['Kıymet belgesi', 'Geldiği ülke (AB doğrudan / diğer)', 'ÖTV (IV) sayılı liste kontrolü', 'Tahakkuk'],
  ithalat: ['Beyanname ve belgeler', 'İthalat vergileri hesabı'], g2351: ['Beyan ile bulunan eşyanın karşılaştırması', '235/1 bendinin belirlenmesi', 'Gümrüklenmiş değer'],
};
function raporYazdir(r) {
  const { karar, ticari, hediye } = r;
  $('#rapor').innerHTML = `<h1>Yolcu muayenesi: işlem değerlendirme raporu</h1>
  <p>Düzenleme günü: ${trTarih(bugun)}. Bu rapor resmî tutanak değildir; düzenlenecek tutanak için kontrol listesidir. Kişi bilgisi içermez.</p>
  <h2>Eşya</h2><table><tr><th>Eşya</th><th>Tanım</th><th>Miktar</th><th>Kıymet</th><th>Kime ait</th></tr>${r.esyalar.map(x => `<tr><td>${esc((EK9.find(k => 'ek9:' + k.id === x.tur)?.ad) || GRUPLAR.find(gg => 'grup:' + gg.id === x.tur)?.ad || '')}</td><td>${esc(x.ad)}</td><td>${esc(x.miktar)}</td><td>${esc(x.kiymet)}${x.kiymet ? ' ' + esc(x.pb || 'TL') : ''}</td><td>${x.sahip === 'baska' ? 'Başkası' : 'Yolcu'}</td></tr>`).join('')}</table>
  <h2>Yolcunun beyan durumu</h2><p>${esc({ yesil: 'Yeşil hat', kirmizi: 'Kırmızı hat (doğrudan beyan)', hatsiz: 'Hat sistemi yok, beyansız geçiş' }[r.yolcu.hat] ?? 'Belirlenmedi')}${r.yolcu.hat === 'kirmizi' && r.yolcu.beyanDogru != null ? ' · beyan ' + (r.yolcu.beyanDogru ? 'doğru' : 'gerçeğe aykırı') : ''}</p>
  <h2>Muafiyet değerlendirmesi</h2>${karar.beklemede ? '<p>İnceleme tamamlanmadan muafiyet veya teslim sonucu gösterilmez.</p>' : `<ul>${r.satirlar.map(x => `<li>${esc(x.sonuc.metin)}</li>`).join('')}${hediye && !hediye.uygulanmaz ? `<li>${esc(hediye.metin)}${hediye.asim ? ' Tek ve maktu vergi: ' + para(hediye.vergi) : ''}</li>` : ''}</ul>`}
  <h2>Ticari mahiyet</h2><p>${esc(ticari.baslik)}. ${esc(ticari.gerekce.join(' '))}</p>
  <h2>Uygulanması düşünülen işlem ve mevzuat</h2><ol>${karar.secenekler.map(s => `<li><strong>${esc(s.ad)}</strong>: ${esc(s.neden)} (${s.dayanak.map(refAd).join(', ')})</li>`).join('')}</ol>
  <h2>Hukuki gerekçe</h2><ol>${karar.adimlar.map(a => `<li>${esc(a.soru)} ${esc(a.cevap)}</li>`).join('')}</ol>
  <h2>Tamamlanacak kontroller ve belgeler</h2><ul>${[...new Set(karar.secenekler.flatMap(s => KONTROL_LISTESI[s.kod] ?? []))].map(x => `<li>☐ ${esc(x)}</li>`).join('')}${ticari.kontrol.map(x => `<li>☐ ${esc(x)}</li>`).join('')}</ul>
  ${r.eksik.length || karar.dikkat.length ? `<h2>Eksik bilgi ve tereddütler</h2><ul>${[...r.eksik, ...karar.dikkat].map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
  <h2>Resmî mevzuat bağlantıları</h2><ul>${[...new Set(karar.dayanaklar.map(d => maddeBul(d)?.duzenleme))].filter(Boolean).map(d => `<li>${esc(d.ad)}: ${esc(d.url)}</li>`).join('')}</ul>`;
  document.body.classList.add('ozet-yazdiriliyor');
  const bitir = () => { document.body.classList.remove('ozet-yazdiriliyor'); removeEventListener('afterprint', bitir); };
  addEventListener('afterprint', bitir); print(); setTimeout(bitir, 1500);
}

// ---------- Ticari mi, kişisel mi ----------
$('#ticari-alanlar').innerHTML = alan(['grup', 'Eşyanın türü', ESYA_SECIM.map(([v, t]) => [v.split(':')[1] ?? '', t])]) + alan(['miktar', 'Toplam miktar', 'sayi'])
  + alan(['yeni', 'Yeni mi?', B]) + alan(['yuksekKiymet', 'Kıymeti yüksek mi?', B]) + alan(['baskasininEsyasi', 'Başkasına ait mi?', B]) + GOSTERGE.map(alan).join('');
$('#ticari-form').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  const g = Object.fromEntries([...f.querySelectorAll('[name]')].map(el => [el.name, el.tagName === 'SELECT' && el.querySelector('option[value="1"]') && el.querySelector('option[value="0"]') ? bool(el.value) : el.value]));
  const t = ticariMahiyet({ ...g, kullanilmis: g.yeni === false });
  const renk = { kisisel: 'uygun', kuvvetli: 'uygun-degil', tereddut: 'istisna', yetersiz: 'eksik' }[t.sonuc];
  $('#ticari-sonuc').innerHTML = `<article class="panel sonuc-kutu s-${renk}"><p class="sonuc-baslik">${esc(t.baslik)}</p>
    <h3>Gerekçe</h3><p>${esc(t.gerekce.join(' '))}</p>
    <h3>Lehe göstergeler</h3>${t.lehe.length ? `<ul>${t.lehe.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="muted">Yok.</p>'}
    <h3>Aleyhe göstergeler</h3>${t.aleyhe.length ? `<ul>${t.aleyhe.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="muted">Yok.</p>'}
    <h3>Kontrol edilmesi gerekenler</h3><ul>${t.kontrol.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>İlgili mevzuat</h3><p class="iliski">${refler(t.dayanak)}</p>
    <h3>Memurun sonraki işlemi</h3><p>${esc(t.sonraki)}</p></article>`;
});

// ---------- 235/3 rehberi ----------
const BOLUM = (baslik, ...p) => `<details class="sss-madde"><summary>${esc(baslik)}</summary>${p.join('')}</details>`;
const P = t => `<p>${A(t)}</p>`;
const L = (...l) => `<ul>${l.map(t => `<li>${A(t)}</li>`).join('')}</ul>`;
$('#g2353').innerHTML = `<div class="panel"><h2>Gümrük Kanunu 235/3</h2><blockquote class="hukum">${esc(maddeBul('kanun:m.235/3').madde.ozet)}</blockquote><p class="iliski"><span>Dayanak:</span> ${refler(['kanun:m.235/3', 'genelge:m.1', 'genelge:m.3', 'genelge:m.4', 'genelge:m.5', 'karar:m.112'])}</p></div>`
  + BOLUM('235/3 hangi fiilleri kapsar?',
    P('GK m.235/3 yolcunun iki fiilini kapsar:'),
    L('Kişisel ve hediyelik eşya kapsamı dışındaki eşyanın, beyana aykırı olarak yolcunun üzerinde, eşyası arasında veya taşıma aracında çıkması.', 'Başkasına ait eşyanın kendi eşyasıymış gibi gösterilmesi.'),
    P('Eşya ticari miktar ve mahiyette değilse bu fıkra uygulanır. Ticari miktar ve mahiyetteyse veya ithali yasaksa 5607 m.6/4 uygulanır (Genelge m.1).'))
  + BOLUM('Beyana aykırılık nasıl değerlendirilir?',
    P('Önce yolcunun ne beyan ettiğine bakılır. Yolcu salonunda beyan, hat tercihiyle yapılır.'),
    L('Yeşil hat: Yolcu “Gümrüğe tabi eşyam yoktur” demiş sayılır (Genelge m.1, GY m.178/1). Kontrolde muafiyet dışı eşya çıkarsa beyana aykırılık vardır.',
      'Kırmızı hat, doğru beyan: 235/3 uygulanmaz. Ticari eşya ithalat rejimine girer. Ticari olmayan Ek-9 fazlası için yolcunun talebine göre ithalat ya da ambar işlemi yapılır (GK m.48/2). 430 Avro’yu aşan eşya Karar m.62–63 uyarınca vergilendirilip teslim edilir (Genelge m.2).',
      'Kırmızı hat, yanlış beyan: Ticari eşyada GK m.235/1 koşulları incelenir (Genelge m.2). Genelge, ticari olmayan eşyanın yanlış beyanını ayrıca düzenlemez; tereddütte amire danış.'))
  + BOLUM('Yeşil hattan geçmenin hukuki anlamı',
    P('Yolcu, yeşil hattan geçmekle “Gümrüğe tabi eşyam yoktur” demiş sayılır (2014/2 sayılı Genelge m.1). Bu, başka bir tasarruf yoluyla beyandır; hat sisteminin çalışmadığı kapıdan beyansız geçiş de böyledir (GY m.178/1). Muafiyet kapsamındaki eşya için ayrıca beyan gerekmez.'),
    P('Şartlar sağlanıyorsa eşya gümrüğe sunulmuş, beyannamesi tescil edilmiş ve eşya teslim edilmiş kabul edilir (GY m.178/2). Şartlar GY m.175, 176, 177’dedir; yolcunun getirdiği eşyada ilk şart, eşyanın ticari mahiyette olmamasıdır.'),
    P('Kontrolde muafiyet dışı eşya çıkarsa beyana aykırılık doğar ve cezai işlem yapılır (GY m.178/3): eşya ticari miktar ve mahiyetteyse veya ithali yasaksa 5607 m.6/4, ticari değilse GK m.235/3 uygulanır.'))
  + BOLUM('Kişisel ve hediyelik eşya kapsamı dışında kalma nasıl belirlenir?',
    P('Eşyaya şu sırayla bakılır:'),
    L('Ek-9 listesinde mi? Listedeki eşya, yazılı miktara kadar muaftır (Karar m.58/1, m.60/1); kıymetine bakılmaz (Genelge m.1). Miktarı aşan kısım kapsam dışıdır. Tütün ve alkol muafiyeti 18 yaşın altındaki yolculara uygulanmaz (Karar m.60/2).',
      'Listede yoksa ticari mi? Ticari miktar ve mahiyetteki eşya muafiyete girmez (Karar m.59/1).',
      'Ticari değilse kıymeti ne kadar? Yolcu başına toplam 430 Avro’ya, 15 yaşından küçüklerde 150 Avro’ya kadar muaftır (Karar m.61/1); aşan kısım kapsam dışıdır (Karar m.63/1).'),
    P('Transit yolcu bu hediyelik eşya muafiyetinden yararlanamaz (Karar m.59/1). Kara kapısından girenler muafiyeti ayda en fazla 10 kez kullanabilir (Karar m.59/2). Cep telefonu Ek-9 (B) listesindedir; Bakanlık açıklamasına göre hediyelik eşya olarak getirilemez.'))
  + BOLUM('Ticari miktar ve mahiyet neden önemlidir?',
    P('Yeşil hatta beyana aykırı çıkan eşyada hangi kanunun uygulanacağını belirler (Genelge m.1):'),
    L('Ticari değilse GK m.235/3: gümrük vergileri iki kat alınır, ödenirse eşya teslim edilir.', 'Ticariyse 5607 m.6/4: eşyaya el konulur (5607 m.9/2) ve olay Cumhuriyet savcılığına bildirilir. Eşya sahibine iade edilemez (5607 m.16/1).'),
    P('Mevzuatta sabit bir adet eşiği yoktur; ticari olmadığına kanaat getirecek olan gümrük idaresidir (GY m.169/1-a). Kanaatini gerekçesiyle yaz; “Ticari mi, Kişisel mi?” sekmesi göstergeleri sıralar.'))
  + BOLUM('Başkasına ait eşya',
    P('Başkasına ait eşyayı kendi eşyasıymış gibi göstermek, GK m.235/3’teki ikinci fiildir. Eşyanın kime ait olduğunu ve neden getirildiğini yolcuya sor, cevabını tutanağa yaz.'),
    P('Eşya ticari miktar ve mahiyetteyse ve beyana aykırı çıktıysa 5607 m.6/4 değerlendirilir. Yolcu eşyanın başkasına ait olduğunu baştan söylediyse bu fiil oluşmaz; eşyanın muafiyeti ve ticari niteliği ayrıca incelenir.'))
  + BOLUM('İki kat vergi nasıl hesaplanır, hangi vergiler dahildir?',
    P('Kıymet ne olursa olsun İthalat Rejimi Kararı’na ekli listelerdeki oranlar esas alınır (Genelge m.3). Karar m.62/4’teki tek ve maktu vergi kullanılmaz.'),
    L('GV ve İGV: CIF kıymet üzerinden.', 'ÖTV: CIF + GV + İGV üzerinden.', 'KDV: CIF + GV + İGV + ÖTV üzerinden.', 'Toplam iki ile çarpılır (GK m.235/3).'),
    P('Kanuna göre “gümrük vergileri”, eşyaya uygulanan ithalat vergilerinin tümüdür (GK m.3/8-a); ithalat vergileri, gümrük vergisi ile eş etkili vergiler ve mali yüklerdir (GK m.3/9-a). Uygulamada dört vergi de iki kat alınır. KDV ve ÖTV’nin bu tanıma girip girmediği doktrinde tartışıldığından “Vergi Hesabı” sekmesi yalnız GV + İGV’nin iki katını da gösterir.'))
  + BOLUM('Ödeme yapılırsa ve yapılmazsa',
    L('Ödenirse eşya sahibine teslim edilir (GK m.235/3). Teslimde diğer mevzuattan doğan kısıtlamalar, örneğin uygunluk belgesi, aranmaz (Karar m.112, Genelge m.4).',
      'Ödenmezse eşya gümrüğe terk edilmiş sayılır (GK m.235/3). Üç aylık ambar süresi (GK m.48/2) uygulanmaz (Genelge m.5); eşya tasfiye edilir (GK m.177/1-l).'))
  + BOLUM('Terk edilmiş sayılma hangi şartlarda gerçekleşir?',
    P('GK m.235/3’e göre iki şart birlikte aranır: fıkradaki fiil tespit edilmiş olmalı ve iki kat gümrük vergileri ödenmemiş olmalı. Yolcunun ayrıca terk dilekçesi vermesi gerekmez.'),
    P('Memur verginin hesabını, yolcuya bildirildiğini ve ödenmediğini tutanağa yazar. Eşya ambara alınmaz (Genelge m.5), tasfiyeye gider (GK m.177/1-l).'),
    P('Bu, yolcunun kendi isteğiyle yaptığı gönüllü terkten (GK m.164/1) farklıdır; ayrıntısı “Terk ve Ambar” sekmesinde.'))
  + BOLUM('235/3 ile 235/1 farkı',
    L('GK m.235/3: Yolcunun beyana aykırı, ticari olmayan eşyası içindir. Gümrük vergileri iki kat alınır, eşya teslim edilir.',
      'GK m.235/1-a: Serbest dolaşıma giriş beyanında, eşyanın ithali genel düzenleyici idari işlemle yasaksa gümrüklenmiş değerin dört katı idari para cezası verilir.',
      'GK m.235/1-c: Eşya izne veya belgeye tabi olduğu hâlde değilmiş ya da belge alınmış gibi beyan edilirse gümrüklenmiş değerin iki katı idari para cezası verilir.'),
    P('Genelge m.2 uyarınca ticari eşyanın kırmızı hat beyanı incelenir. Beyan farkı veya belge eksikliği tek başına GK m.235/1 cezası doğurmaz.'))
  + BOLUM('235/3 ile 5607 m.6/4 nerede ayrılır?',
    P('İkisinde de eşyanın yolcunun beyanına aykırı çıkması aranır; ayrımı eşyanın niteliği yapar (Genelge m.1).'),
    L('Ticari miktar ve mahiyette değilse GK m.235/3: vergiler iki kat alınır, eşya teslim edilir.', 'Ticari mahiyetteyse veya ithali ya da ihracı yasaksa 5607 m.6/4: kaçakçılık suçlarını düzenleyen 5607 m.3 uygulanır.'),
    P('Başkasının eşyasını kendi eşyası gibi gösterme yalnız 235/3’te ayrıca sayılmıştır. Ticari mahiyette tereddüt varsa kendiliğinden adli işlem başlatma; gerekçeni yaz ve amirine danış.'))
  + BOLUM('Örnek olaylar', P('Yeşil hatta ikinci telefon (y1), başkasının bilgisayarı (y14), verginin ödenmemesi (y16), tek başına 1500 Avro’yu aşan çanta (y25), hat sistemi olmayan kapı (y39): “Örnek Olaylar” sekmesi.'))
  + `<div class="panel uyari-aciklayici"><strong>Karıştırılmaması gerekenler:</strong> 235/3’teki iki kat vergi (1) sıradan ithalat vergisi hesabı değildir; (2) 235/1 veya 241 gibi idari para cezası değildir; (3) ceza soruşturması değildir. Yargı kararları bu sürümde işlenmedi; güncel yorumda tereddüt varsa üst birime danışılmalı.</div>`;

// ---------- 5607 rehberi ----------
$('#k5607').innerHTML = `<div class="panel"><h2>5607 sayılı Kanun ve yolcu</h2>${P('Yolcunun beyanına aykırı olarak üzerinde, eşyası arasında veya taşıma aracında çıkan eşya ticari mahiyetteyse ya da ithali veya ihracı yasaksa, kaçakçılık suçlarını düzenleyen 5607 m.3 uygulanır (5607 m.6/4). Eşya ticari ve yasak değilse yaptırım GK m.235/3’tür (Genelge m.1).')}${P('Memur suç hükmü vermez: olayı, eşyayı ve delilleri tespit eder. Suçun oluşup oluşmadığını Cumhuriyet savcılığı ve mahkeme değerlendirir.')}<p class="iliski"><span>Dayanak:</span> ${refler(['k5607:m.6/4', 'k5607:m.3/1', 'k5607:m.3/7', 'k5607:m.3/10', 'k5607:m.9/2', 'k5607:m.11/1', 'k5607:m.16/1', 'k5607:m.20'])}</p></div>
  <div class="sss-kat" id="senaryo-sec" role="group" aria-label="Senaryo">${SENARYOLAR.map(s => `<button type="button" data-senaryo="${s.id}" aria-pressed="false">${s.id}. ${esc(s.ad)}</button>`).join('')}</div>
  <div id="senaryo-sonuc" aria-live="polite"></div>`;
$('#senaryo-sec').addEventListener('click', e => {
  const b = e.target.closest('[data-senaryo]'); if (!b) return;
  $('#senaryo-sec').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  const a = adliDegerlendirme(b.dataset.senaryo);
  const L = l => `<ul>${l.map(x => `<li>${A(x)}</li>`).join('')}</ul>`;
  $('#senaryo-sonuc').innerHTML = `<article class="panel sonuc-kutu s-${a.adli === true ? 'uygun-degil' : a.adli ? 'istisna' : 'uygun'}"><p class="sonuc-baslik">${esc(a.id + '. ' + a.ad)}</p>
    <p><strong>Uygulanacak hüküm:</strong> ${A(a.hukum)}</p><p>${A(a.aciklama)}</p>
    <h3>Tespit edilen fiil</h3><p>${esc(a.fiil)}</p><h3>İlgili kanun hükmü</h3><p class="iliski">${refler(a.dayanak)}</p>
    <h3>Suç unsurlarına ilişkin değerlendirme</h3>${L(a.unsurlar)}<h3>Somut deliller</h3>${L(a.deliller)}<h3>Eksik araştırmalar</h3>${L(a.eksik)}
    <h3>Korunması gereken deliller</h3>${L(a.korunacak)}<h3>Yetkili birime bildirim</h3><p>${A(a.bildirim)}</p>
    <h3>Muhafaza veya el koyma usulü</h3><p>${A(a.usul)}</p><h3>İlgili tutanaklar</h3>${L(a.tutanaklar)}<h3>Yetkili makam ve usul şartları</h3><p>${A(a.makam)}</p>
    <h3>Birbirinden ayrı işlemler</h3>${L(a.ayrimlar)}</article>`;
});

{
  const rehber = document.createElement('p');
  rehber.className = 'muted no-print';
  const baglanti = document.createElement('a');
  baglanti.href = '../hukuki-guvence/?profil=235-3';
  baglanti.textContent = 'Hukuki Güvence ve Yargı Denetimi';
  rehber.append(baglanti);
  $('#g2353').querySelector('.panel')?.append(rehber);
}

{
  const rehber = document.createElement('p');
  rehber.className = 'muted no-print';
  const baglanti = document.createElement('a');
  baglanti.href = '../hukuki-guvence/?profil=5607';
  baglanti.textContent = 'Hukuki Güvence ve Yargı Denetimi';
  rehber.append(baglanti);
  $('#k5607').querySelector('.panel')?.append(rehber);
}

// ---------- Terk ve ambar ----------
$('#terk').innerHTML = `<div class="panel"><h2>${esc(TERK.baslik)}</h2>${P('Dört işlem birbirinden ayrıdır ve her birinin dayanağı farklıdır:')}${L('Gönüllü terk: Yolcu eşyayı kendi isteğiyle bırakır (GK m.164/1).', 'Terk edilmiş sayılma: 235/3’teki iki kat vergi ödenmeyince kanun gereği doğar (GK m.235/3).', 'Ambara alma: Yolcu eşyayı sonra almak üzere bırakır (GK m.48/2).', 'El koyma: Kaçak eşya tespit edilince yapılır (5607 m.9/2).')}</div>`
  + TERK.islemler.map(t => `<details class="sss-madde"><summary>${esc(t.ad)}</summary>
    <p><strong>Hukuki niteliği:</strong> ${A(t.nitelik)}</p>
    <p><strong>Uygulanabildiği durumlar:</strong></p><ul>${t.uygulanir.map(x => `<li>${A(x)}</li>`).join('')}</ul>
    <p><strong>Uygulanamayacağı durumlar:</strong></p><ul>${t.uygulanmaz.map(x => `<li>${A(x)}</li>`).join('')}</ul>
    <p><strong>Gereken belgeler:</strong></p><ul>${t.belgeler.map(x => `<li>${A(x)}</li>`).join('')}</ul>
    <p><strong>İşlem sırası:</strong></p><ol>${t.sira.map(x => `<li>${A(x)}</li>`).join('')}</ol>
    <p><strong>Vergi ve kıymet ilişkisi:</strong> ${A(t.vergi)}</p><p><strong>Sonraki aşama:</strong> ${A(t.sonraki)}</p>
    <p class="iliski"><span>Mevzuat:</span> ${refler(t.dayanak)}</p></details>`).join('')
  + `<p class="muted">Örnek olaylar: gönüllü terk (y15), terk edilmiş sayılma (y16), ambar (y17), ambar süresinin dolması (y35), el koyma (y3, y11).</p>`;

// ---------- Vergi hesabı ----------
const kurTl = v => String(v ?? '').trim();
$('#tm-hesapla').onclick = () => {
  try {
    const kiymet = $('#tm-kiymet').value, kur = $('#tm-kur').value, yas = $('#tm-yas').value ? Number($('#tm-yas').value) : null;
    if (!kiymet || !kur) throw new Error('Kıymet ve Avro kuru gerekli.');
    const h = hediyelikHesap([{ ad: 'Eşya', kiymetTl: kiymet, abDogrudan: $('#tm-ab').value === '1', otv4: $('#tm-otv4').value === '1' }], { yas }, kur);
    const oran = tekMaktuOrani({ abDogrudan: $('#tm-ab').value === '1', otv4: $('#tm-otv4').value === '1' });
    $('#tm-sonuc').innerHTML = h.ithalat.length ? `<div class="sonuc-kutu s-istisna"><strong>Tek başına 1500 Avro’yu aşıyor</strong><p>Tek ve maktu vergi uygulanmaz; yürürlükteki ithalat vergileri uygulanır (Karar m.63/2). Aşağıdaki hesabı kullan.</p></div>`
      : `<div class="sonuc-kutu s-${h.asim ? 'istisna' : 'uygun'}"><strong>${esc(h.metin)}</strong><p>Kıymet ${para(h.toplamTl)} · muaf sınır ${h.sinirAvro} Avro = ${para(h.sinirTl)}${h.asim ? ` · matrah ${para(h.matrah)} × %${oran} = <strong>${para(h.vergi)}</strong>` : ''}.</p><p class="iliski"><span>Dayanak:</span> ${refler(h.dayanak)}</p><p class="muted">Tek ve maktu vergi, eşyanın bütün ithalat vergilerinin yerine geçer (TRT bandrolü ayrıca değerlendirilir). Ticari eşyaya uygulanmaz.</p></div>`;
  } catch (e) { $('#tm-sonuc').innerHTML = `<p class="uyari">${esc(e.message)}</p>`; }
};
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
$('#v-hesapla').onclick = () => {
  try {
    const cif = $('#v-cif').value; if (!cif) throw new Error('Kıymet (CIF, TL) gerekli.');
    const oranlar = Object.fromEntries(['GV', 'İGV', 'ÖTV', 'KDV'].map(k => [k, $('#v-' + k).value.trim() || null]));
    const v = ithalatVergileri(cif, oranlar);
    if (!v.tamam) { $('#v-sonuc').innerHTML = `<p class="uyari">${esc(v.metin)}</p>`; return; }
    const ik = ikiKat(v);
    $('#v-sonuc').innerHTML = `<table class="vergi-tablo"><tr><th>Vergi</th><th>Matrah</th><th>Normal ithalat</th><th>235/3 (iki kat)</th></tr>
      <tr><td>GV</td><td>${para(v.cif)}</td><td>${para(v.gv)}</td><td>${para(ik.gv)}</td></tr>
      <tr><td>İGV</td><td>${para(v.cif)}</td><td>${para(v.igv)}</td><td>${para(ik.igv)}</td></tr>
      <tr><td>ÖTV</td><td>${para(v.otvMatrah)}</td><td>${para(v.otv)}</td><td>${para(ik.otv)}</td></tr>
      <tr><td>KDV</td><td>${para(v.kdvMatrah)}</td><td>${para(v.kdv)}</td><td>${para(ik.kdv)}</td></tr>
      <tr class="toplam"><td>Toplam</td><td></td><td>${para(v.toplam)}</td><td>${para(ik.toplam)}</td></tr></table>
      <p class="muted">Yalnız GV + İGV’nin iki katı (bilgi): ${para(ik.yalnizGvIgv)}. ${esc(ik.not)}</p>
      <p class="muted">TRT bandrolü, EMY ve özel ÖTV (tütün, alkol) bu hesaba girmez; varsa KEMT’te hesapla. Hesap otomatik işleme dönüşmez: tahakkuktan önce oranları ve kıymeti kontrol et.</p>
      <p class="iliski"><span>Dayanak:</span> ${refler(ik.dayanak)}</p>`;
  } catch (e) { $('#v-sonuc').innerHTML = `<p class="uyari">${esc(e.message)}</p>`; }
};

// ---------- Bilgi bankası ----------
let sssKat = '';
$('#sss-kat').innerHTML = `<button type="button" aria-pressed="true" data-kat="">Tümü</button>` + Object.entries(KATEGORILER).map(([k, a]) => `<button type="button" aria-pressed="false" data-kat="${k}">${k}. ${esc(a)}</button>`).join('');
$('#sss-kat').addEventListener('click', e => { const b = e.target.closest('[data-kat]'); if (!b) return; sssKat = b.dataset.kat; $('#sss-kat').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); sssCiz(); });
$('#sss-q').addEventListener('input', () => sssCiz());
const katla = s => s.toLocaleLowerCase('tr-TR');
const soruHtml = s => `<details class="sss-madde" id="sss-${s.id}"><summary>${esc(s.s)}</summary>
  <p><strong>Kısa cevap:</strong> ${A(s.c)}</p>
  <p class="iliski"><span>Hukuki dayanak:</span> ${s.d.length ? refler(s.d) : '—'}${s.k ? ` <span class="etiket-aciklayici">Bakanlık açıklaması: ${esc(s.k)}</span>` : ''}</p>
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
$('#olay-liste').innerHTML = OLAYLAR.map((o, i) => `<article class="panel olay" id="olay-${o.id}"><h3>${i + 1}. ${esc(o.baslik)}</h3><p>${esc(o.olay)}</p>
  <fieldset><legend>Hangi işlem gündeme gelir?${o.dogru.length > 1 ? ' (birden çok doğru olabilir)' : ''}</legend>${karistir(o.secenekler, i).map(k => `<label class="secenek"><input type="checkbox" name="${o.id}" value="${k}"> ${esc(ISLEMLER[k])}</label>`).join('')}</fieldset>
  <button type="button" class="cevap" data-olay="${o.id}">Değerlendirmeyi göster</button><div class="olay-cevap" hidden></div></article>`).join('');
$('#olay-liste').addEventListener('click', e => {
  const b = e.target.closest('[data-olay]'); if (!b) return;
  const o = OLAYLAR.find(x => x.id === b.dataset.olay), art = b.closest('.olay'), sec = [...art.querySelectorAll('input:checked')].map(x => x.value);
  art.querySelectorAll('.secenek').forEach(l => { const v = l.querySelector('input').value; l.classList.toggle('dogru', o.dogru.includes(v)); l.classList.toggle('yanlis', sec.includes(v) && !o.dogru.includes(v)); });
  const tam = sec.length && sec.every(v => o.dogru.includes(v)) && o.dogru.every(v => sec.includes(v));
  const kutu = art.querySelector('.olay-cevap'); kutu.hidden = false;
  kutu.innerHTML = `<p class="sonuc-baslik">${sec.length ? (tam ? 'Doğru.' : 'Değerlendirme farklı.') : ''} ${esc(o.dogru.map(k => ISLEMLER[k]).join(' · '))}</p>
    ${o.kesin ? '' : '<p class="uyari">Bu olayın sonucu yoruma veya eksik olguya bağlıdır; tek cevap dayatılmaz.</p>'}
    <p>${A(o.aciklama)}</p><p><strong>İşlem basamakları:</strong></p><ol>${o.adimlar.map(x => `<li>${A(x)}</li>`).join('')}</ol><p class="iliski"><span>Dayanak:</span> ${refler(o.dayanak)}</p>`;
});
$('#test-liste').innerHTML = TEST.map((q, i) => `<article class="panel olay"><h3>${esc(q.s)}</h3><fieldset><legend class="sr">Cevap</legend>${karistir([q.d, ...q.y], i).map(c => `<label class="secenek"><input type="radio" name="t${i}" value="${esc(c)}"> ${esc(c)}</label>`).join('')}</fieldset>
  <button type="button" class="cevap" data-test="${i}">Cevabı göster</button><div class="olay-cevap" hidden></div></article>`).join('');
$('#test-liste').addEventListener('click', e => {
  const b = e.target.closest('[data-test]'); if (!b) return;
  const q = TEST[+b.dataset.test], art = b.closest('.olay'), sec = art.querySelector('input:checked')?.value;
  art.querySelectorAll('.secenek').forEach(l => { const v = l.querySelector('input').value; l.classList.toggle('dogru', v === q.d); l.classList.toggle('yanlis', v === sec && v !== q.d); });
  const k = art.querySelector('.olay-cevap'); k.hidden = false; k.innerHTML = `<p><strong>${esc(q.d)}</strong></p><p class="iliski"><span>Dayanak:</span> ${refLink(q.dayanak)}</p>`;
});

// ---------- Mevzuat: piramit, arama, çelişkiler ----------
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
  $('#katman-ayrinti').innerHTML = `<h2>${esc(k.ad)}</h2><p>${esc(k.not)}</p>` + DUZENLEMELER.filter(d => d.katman === kid).map(d => { const t = TARIHLER[d.id] ?? {};
    return `<article class="duzenleme${d.katman === 'aciklayici' ? ' aciklayici' : ''}"><h3>${esc(d.ad)}</h3><dl class="kunye"><dt>Hukuki niteliği</dt><dd>${esc(d.tur)}</dd><dt>Yayım</dt><dd>${esc(d.rg)}</dd>
      <dt>Yürürlük</dt><dd>${t.yururluk ? trTarih(t.yururluk) + (t.yururlukDayanak ? ' (' + esc(t.yururlukDayanak) + ')' : '') : 'Metnin yürürlük maddesine bak'}</dd>${t.degisiklik ? `<dt>Son değişiklik</dt><dd>${trTarih(t.degisiklik)}</dd>` : ''}<dt>Son kontrol</dt><dd>${trTarih(t.kontrol ?? KONTROL)}</dd>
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

cezaKararRehberi(document.querySelector('#g2353'), 'yolcu');
