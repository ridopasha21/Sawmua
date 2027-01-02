// Yabancı plakalı taşıtlar: arayüz. Kurallar modules/tasit.js’te, veri data/tasit/’te. Girilen bilgiler saklanmaz.
import { cezaKararRehberi } from '../modules/ceza-karar-rehberi.js';
import { KATMANLAR, DUZENLEMELER, AYRI_KAPSAMLAR, KONTROL, TARIHLER } from '../data/tasit/mevzuat.js';
import { KATEGORILER, SORULAR } from '../data/tasit/sss.js';
import { OLAYLAR, SECENEKLER, TEST } from '../data/tasit/olaylar.js';
import { atifAcici, resmiMetinKutusu } from '../modules/madde-metni.js';
import { TEBLIG_METNI } from '../data/tasit/teblig-metin.js';
import { YAZILAR, YAZI_SAYFASI, YAZI_KONTROL } from '../data/tasit/yazilar.js';
import { DURUMLAR, NE_YAPILIR_KONTROL } from '../data/tasit/ne-yapilir.js';
import { islemRehberi, yurtdisiGun, sureAsimi, kullanabilirMi, ara, maddeBul, olayAyristir, SONUC_ADI } from '../modules/tasit.js?v=ork16';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const trTarih = s => s ? s.split('-').reverse().join('.') : '';
const kisalt = (t, n) => t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)) + '…';
const tl = n => n.toLocaleString('tr-TR') + ' TL';

$('#kontrol').textContent = 'Kaynaklar son kontrol: ' + trTarih(KONTROL) + ' · Tebliğin 14.08.2026, Kararın ise 07.01.2026 tarihli değişikliği işlendi.';

// ---------- Atıf bağlantıları ----------
const refAd = ref => {
  const b = maddeBul(ref); if (!b) return ref;
  const kisa = { anayasa: 'Anayasa', sozlesme: 'İstanbul Sözleşmesi', kanun: 'GK', karar: 'Karar', yonetmelik: 'GY', teblig: 'Tebliğ', sss: 'Bakanlık SSS', sssEmekli: 'Emekli SSS', ypti: 'YPTİ' }[b.duzenleme.id] ?? b.duzenleme.ad;
  return kisa + (b.madde && b.madde.no !== 'Genel' ? ' ' + b.madde.no : '');
};
const refLink = ref => `<button type="button" class="ref${maddeBul(ref)?.katman?.bagli === false ? ' ref-aciklayici' : ''}" data-ref="${esc(ref)}">${esc(refAd(ref))}</button>`;
const refler = list => (list ?? []).map(refLink).join(' ');
const kaynakListe = list => {
  const g = new Map(); for (const r of list ?? []) { const b = maddeBul(r); if (b) g.set(b.duzenleme.id, b.duzenleme); }
  return [...g.values()].map(d => `<li><a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.ad)}</a>${d.katman === 'aciklayici' ? ' <span class="etiket-aciklayici">bağlayıcı değil</span>' : ''}</li>`).join('');
};
// Atfa tıklanınca maddenin resmî metni, özeti ve muayene notu yerinde açılır.
atifAcici({
  bilgi: ref => { const b = maddeBul(ref); if (!b) return null;
    return { baslik: b.duzenleme.ad + (b.madde && b.madde.no !== 'Genel' ? ' ' + b.madde.no : ''), ozet: b.madde?.ozet, muayene: b.madde?.muayene, url: b.duzenleme.url }; },
  git: ref => goster(ref),
});

// ---------- Sekmeler ----------
const SEKMELER = ['piramit', 'kim', 'rehber', 'neyap', 'sss', 'olaylar', 'arama', 'metin'];
function sekme(id, odak = false) {
  if (!SEKMELER.includes(id)) id = 'piramit';
  for (const s of SEKMELER) { $('#' + s).hidden = s !== id; const t = $('#t-' + s); t.setAttribute('aria-selected', String(s === id)); t.tabIndex = s === id ? 0 : -1; }
  if (odak) $('#t-' + id).focus();
  if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
}
for (const s of SEKMELER) $('#t-' + s).addEventListener('click', () => sekme(s));
$('.tasit-sekmeler').addEventListener('keydown', e => {
  const i = SEKMELER.findIndex(s => $('#t-' + s).getAttribute('aria-selected') === 'true');
  const n = SEKMELER.length;
  if (e.key === 'ArrowRight') sekme(SEKMELER[(i + 1) % n], true); else if (e.key === 'ArrowLeft') sekme(SEKMELER[(i + n - 1) % n], true);
});

// ---------- 1. Mevzuat piramidi ----------
const TUR_ACIKLAMA = {
  anayasa: 'Anayasa en üst normdur; m.90 uyarınca usulüne göre yürürlüğe konulmuş milletlerarası antlaşmalar kanun hükmündedir.',
  kanun: 'TBMM’nin çıkardığı kanun. Rejimin çerçevesini, yetkiyi ve yaptırımı koyar.',
  duzenleyici: 'Kanunun verdiği yetkiyle çıkarılan idari düzenleyici işlem; Kanuna aykırı olamaz.',
  teblig: 'Bakanlığın uygulama düzenlemesi; üst normlara aykırı olamaz.',
  aciklayici: 'Bağlayıcı norm değil; Bakanlığın uygulamaya ilişkin açıklaması veya e-hizmeti.',
};
function piramitCiz() {
  const bagli = KATMANLAR.filter(k => k.bagli);
  $('#piramit-katmanlar').innerHTML = bagli.map((k, i) =>
    `<button type="button" class="katman katman-${i}" data-katman="${k.id}" style="--g:${44 + i * 14}%"><span>${esc(k.ad)}</span></button>`).join('')
    + KATMANLAR.filter(k => !k.bagli).map(k => `<button type="button" class="katman katman-aciklayici" data-katman="${k.id}"><span>${esc(k.ad)}</span><small>bağlayıcı değil</small></button>`).join('');
  $('#piramit-katmanlar').addEventListener('click', e => { const b = e.target.closest('[data-katman]'); if (b) { katmanAc(b.dataset.katman); if (matchMedia('(max-width:900px)').matches) $('#katman-ayrinti').scrollIntoView({ block: 'start', behavior: 'smooth' }); } });
}
function maddeHtml(d, m, acik) {
  const id = 'm-' + d.id + '-' + m.no.replace(/[^\w]/g, '_');
  return `<details class="madde" id="${id}"${acik ? ' open' : ''}><summary><b>${esc(m.no)}</b> ${esc(kisalt(m.ozet.split(/[.:;]/)[0], 90))}</summary>
    <p>${esc(m.ozet)}</p>
    ${m.muayene ? `<div class="muayene"><strong>Muayenede nasıl uygulanır?</strong><p>${esc(m.muayene)}</p></div>` : ''}
    ${m.ornek ? `<p class="ornek"><strong>Örnek:</strong> ${esc(m.ornek)}</p>` : ''}
    ${m.ust?.length ? `<p class="iliski"><span>Üst norm:</span> ${refler(m.ust)}</p>` : ''}
    ${m.alt?.length ? `<p class="iliski"><span>Alt norm, uygulama:</span> ${refler(m.alt)}</p>` : ''}
    ${resmiMetinKutusu(d.id + ':' + m.no)}
  </details>`;
}
function duzenlemeHtml(d, acikMadde) {
  const t = TARIHLER[d.id] ?? {};
  return `<article class="duzenleme${d.katman === 'aciklayici' ? ' aciklayici' : ''}">
    <h3>${esc(d.ad)}</h3>
    <dl class="kunye"><dt>Hukuki niteliği</dt><dd>${esc(d.tur)}${d.katman === 'aciklayici' ? ' <span class="etiket-aciklayici">bağlayıcı değil</span>' : ''}</dd>
    <dt>Resmî Gazete</dt><dd>${esc(d.rg)}</dd>
    <dt>Yürürlük</dt><dd>${t.yururluk ? trTarih(t.yururluk) + (t.yururlukDayanak ? ' (' + esc(t.yururlukDayanak) + ')' : '') : 'Metnin yürürlük maddesine bak'}</dd>
    <dt>Son kontrol</dt><dd>${trTarih(t.kontrol ?? KONTROL)}</dd>
    <dt>Resmî metin</dt><dd><a href="${esc(d.url)}" target="_blank" rel="noopener">Kaynağı aç</a>${d.id === 'teblig' ? ' · <button type="button" class="ref" data-teblig-madde="1">Bu sitede tam metin ve ekler</button>' : ''}</dd></dl>
    ${t.not ? `<p class="muted">${esc(t.not)}</p>` : ''}
    <p class="ne-yapar">${esc(TUR_ACIKLAMA[d.katman])}</p>
    ${d.maddeler.map(m => maddeHtml(d, m, acikMadde === m.no)).join('')}
  </article>`;
}
function katmanAc(kid, acikRef) {
  const k = KATMANLAR.find(x => x.id === kid); if (!k) return;
  document.querySelectorAll('.katman').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.katman === kid)));
  const [rd, rm] = (acikRef ?? '').split(':');
  $('#katman-ayrinti').innerHTML = `<h2>${esc(k.ad)}</h2><p>${esc(k.not)}</p>`
    + (k.bagli ? '' : '<p class="uyari-aciklayici">Bu katmandaki metinler kanun, yönetmelik veya tebliğ değildir. Uygulamayı anlamaya yardım eder; dayanak gösterilirken bağlayıcı norm yazılır.</p>')
    + DUZENLEMELER.filter(d => d.katman === kid).map(d => duzenlemeHtml(d, d.id === rd ? rm : null)).join('');
}
function goster(ref) {
  const b = maddeBul(ref); if (!b) return;
  sekme('piramit'); katmanAc(b.duzenleme.katman, ref);
  const el = b.madde ? document.getElementById('m-' + b.duzenleme.id + '-' + b.madde.no.replace(/[^\w]/g, '_')) : $('#katman-ayrinti');
  el?.scrollIntoView({ block: 'start', behavior: 'smooth' }); el?.querySelector('summary')?.focus({ preventScroll: true });
}
piramitCiz(); katmanAc('kanun');

// ---------- 2. Kim getirebilir ----------
function kimCiz() {
  const liste = kat => SORULAR.filter(s => s.kat === kat).map(s => `<details class="sss-madde"><summary>${esc(s.s)}</summary><p>${esc(s.c)}</p><p class="iliski"><span>Dayanak:</span> ${refler(s.d)}</p></details>`).join('');
  $('#kim').innerHTML = `<div class="kim-izgara">
    <section class="panel kim-evet"><h2>Getirebilir</h2><ul class="kim-ozet">
      <li>Olağan durumda yurt dışında ikamet eden ve son bir yılda en az 185 gün yurt dışında bulunan kişi (uyruk belirleyici değil).</li>
      <li>Yurt dışından emekli: emeklilik sonrası ilk getirişte ve kalan süre için dönüşte 185 gün aranmaz.</li>
      <li>AB, EFTA veya Birleşik Krallıkta yerleşik olup 185 günü sağlamayan: yılda bir kez bir ay.</li>
      <li>Vekâletle: getiren de malik de yurt dışında yerleşik; şirket taşıtını şirketin yurt dışında yerleşik çalışanı veya ortağı.</li></ul>
      ${liste('A')}</section>
    <section class="panel kim-hayir"><h2>Getiremez</h2><ul class="kim-ozet">
      <li>Türkiye’de yerleşik kişi; vekâletle de getiremez.</li>
      <li>Kesin dönüş yapan kişi (ikametini Türkiye’ye nakletmiş).</li>
      <li>730 gününü kullanıp taşıtı 185 gün yurt dışında tutmadan yeniden gelen.</li>
      <li>Taşıtı ikamet ülkesinde (AB ve EFTA içinde başka üye ülke hariç) kayıtlı olmayan; mülkiyet belgesi veya geçerli sigortası olmayan.</li></ul>
      ${liste('B')}</section></div>
  <section class="panel"><h2>Bu rehberin kapsamı dışında kalan durumlar</h2><p class="muted">Aşağıdakiler turistik kolaylık değildir; süre ve şartları farklıdır, bu sayfadaki hesaplara karıştırılmamalıdır.</p>
    ${AYRI_KAPSAMLAR.map(a => `<details class="sss-madde"><summary>${esc(a.ad)}</summary><p>${esc(a.fark)}</p><p class="iliski"><span>Dayanak:</span> ${esc(a.dayanak)}${a.url ? ` · <a href="${esc(a.url)}" target="_blank" rel="noopener">resmî metin</a>` : ''}</p></details>`).join('')}</section>
  <section class="panel"><h2>Taşıtı kim kullanabilir?</h2><form id="kullanim-form" class="tasit-alanlar">
    <label>Kullanan kişi<select name="yakinlik"><option value="hak-sahibi">Hak sahibinin kendisi</option><option value="es-usul-furu">Eşi, usulü veya füruu</option><option value="diger" selected>Başka biri</option></select></label>
    <label>Kullananın ikameti<select name="yurtdisiIkamet"><option value="">Bilinmiyor</option><option value="1">Yurt dışında</option><option value="0">Türkiye’de</option></select></label>
    <label>Hak sahibi şu an<select name="hakSahibiTurkiyede"><option value="1">Türkiye’de</option><option value="0">Yurt dışında</option></select></label>
    <label>Hak sahibi taşıtta mı?<select name="hakSahibiTasitta"><option value="0">Hayır</option><option value="1">Evet</option></select></label>
    <label>Acil durum var mı?<select name="acil"><option value="0">Hayır</option><option value="1">Evet</option></select></label>
    <label>Kapsam<select name="kapsam"><option value="turistik">Turistik kolaylık</option><option value="karne">Karne, form (MA-MZ)</option></select></label>
  </form><div id="kullanim-sonuc" aria-live="polite"></div></section>`;
  const f = $('#kullanim-form');
  const hesap = () => {
    const v = Object.fromEntries(new FormData(f)); const b = x => x === '' ? null : x === '1';
    const r = kullanabilirMi({ ...v, yurtdisiIkamet: b(v.yurtdisiIkamet), hakSahibiTurkiyede: b(v.hakSahibiTurkiyede), hakSahibiTasitta: b(v.hakSahibiTasitta), acil: b(v.acil) });
    $('#kullanim-sonuc').innerHTML = `<div class="sonuc-kutu s-${r.sonuc}"><strong>${esc(SONUC_ADI[r.sonuc])}</strong><p>${esc(r.metin)}</p><p class="iliski"><span>Dayanak:</span> ${refler(r.dayanak)}</p></div>`;
  };
  f.addEventListener('change', hesap); hesap();
}
kimCiz();

// ---------- 3. İşlem rehberi ----------
const B = [['', 'Bilinmiyor'], ['1', 'Evet'], ['0', 'Hayır']];
const ALANLAR = [
  ['amac', 'Taşıt hangi amaçla geliyor?', [['turistik', 'Turistik kolaylık (ziyaret, tatil)'], ['calisma-ogrenim', 'Görev, öğrenim, çalışma (karne, form)'], ['gorev', 'Kamu görevi, geçici giriş belgesi'], ['ticari', 'Ticari kullanım'], ['kesin', 'Kesin ithalat, bedelsiz nakil']]],
  ['uyruk', 'Kişinin durumu', [['tc', 'Türk vatandaşı'], ['cifte', 'Çifte vatandaş'], ['mavi', 'Mavi Kart sahibi'], ['yabanci', 'Yabancı']]],
  ['ikametYurtdisi', 'Olağan durumda yurt dışında ikamet ediyor mu?', B],
  ['kesinDonus', 'Kesin dönüş yaptı mı?', [['0', 'Hayır'], ['1', 'Evet']]],
  ['yurtdisiGun', 'Son bir yılda yurt dışında geçen gün', 'sayi'],
  ['son185Kesintisiz', 'Son 185 gün kesintisiz yurt dışında mı?', B],
  ['ikametBolge', 'İkamet ettiği ülke', [['diger', 'Diğer'], ['ab-efta', 'AB veya EFTA ülkesi'], ['uk', 'Birleşik Krallık']]],
  ['birAyKullanildi', 'Son 365 günde bir aylık hakkı kullandı mı?', B],
  ['emekli', 'Yurt dışından emekli mi?', [['0', 'Hayır'], ['1', 'Evet']]],
  ['emeklilikBelgesi', 'Emeklilik belgesi', [['', 'Görülmedi'], ['uygun', 'Çalışmaya bağlı, onaylı tercümeli'], ['uygun-degil', 'Tanıma uymuyor']], 'emekli'],
  ['emeklilikSonrasiIlk', 'Emeklilik sonrası ilk getiriş mi?', B, 'emekli'],
  ['kalanSureIcinDonus', 'Kalan süreyi kullanmak için dönüş mü?', B, 'emekli'],
  ['kayitUlke', 'Taşıtın kayıtlı olduğu ülke', [['', 'Bilinmiyor'], ['ikamet', 'İkamet ettiği ülke'], ['ab-efta-baska', 'Başka bir AB veya EFTA ülkesi'], ['diger', 'Başka ülke']]],
  ['malik', 'Taşıtın maliki', [['', 'Bilinmiyor'], ['kendisi', 'Getiren kişinin kendisi'], ['vekalet', 'Başka gerçek kişi (vekâletle)'], ['kiralik', 'Kiralık'], ['sirket', 'Şirket']]],
  ['vekaletBelgesi', 'Vekâletname', [['', 'Görülmedi'], ['gecerli', 'Tebliğ m.23’e uygun, geçerli'], ['gecersiz', 'Geçersiz veya süresi dolmuş']], 'vekalet'],
  ['malikYerlesik', 'Malik de yurt dışında yerleşik mi?', B, 'vekalet'],
  ['sirketBagi', 'Getiren şirketin çalışanı veya ortağı mı?', B, 'sirket'],
  ['kiraGun', 'Kira sözleşmesinin kalan süresi (gün)', 'sayi', 'kiralik'],
  ['oturmaIzniGun', 'Türkiye ikamet izninin kalan süresi (gün)', 'sayi', 'yabanci'],
  ['kalisHakkiGun', 'İkamet izni yoksa kalış hakkı (gün)', 'sayi', 'yabanci'],
  ['oncekiTamKullanim', 'Bu taşıtla önceki süresini tamamen kullandı mı?', [['0', 'Hayır'], ['1', 'Evet']]],
  ['tasitYurtdisiGun', 'Taşıtın son çıkıştan beri yurt dışında geçen günü', 'sayi', 'onceki'],
  ['mulkiyetBelgesi', 'Mülkiyet belgesi (ruhsat) var mı?', B],
  ['ayniyet', 'Plaka, şasi ve motor ruhsatla uyuşuyor mu?', B],
  ['sigorta', 'Türkiye’de geçerli sigorta', [['', 'Bilinmiyor'], ['gecerli', 'Var'], ['yok', 'Yok']]],
];
function formCiz() {
  const f = $('#rehber-form');
  f.innerHTML = '<div class="tasit-alanlar">' + ALANLAR.map(([ad, etiket, sec, kos]) => `<label data-alan="${ad}"${kos ? ` data-kosul="${kos}"` : ''}>${esc(etiket)}${sec === 'sayi'
    ? `<input name="${ad}" type="number" min="0" max="5000" inputmode="numeric" placeholder="Bilinmiyor">`
    : `<select name="${ad}">${sec.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select>`}</label>`).join('') + '</div>'
    + '<div class="tasit-dugmeler"><button type="submit" class="primary">Değerlendir</button><button type="reset">Temizle</button></div>';
  const kosul = () => {
    const v = Object.fromEntries(new FormData(f));
    for (const l of f.querySelectorAll('[data-kosul]')) {
      const k = l.dataset.kosul;
      l.hidden = (v.amac !== 'turistik' && k !== 'emekli') || !(k === 'emekli' ? v.emekli === '1' : k === 'yabanci' ? v.uyruk === 'yabanci' : k === 'onceki' ? v.oncekiTamKullanim === '1' : v.malik === k);
    }
    for (const ad of ['ikametBolge', 'birAyKullanildi']) f.querySelector(`[data-alan="${ad}"]`).hidden = v.amac !== 'turistik';
    f.querySelectorAll('.tasit-alanlar > label:not([data-kosul])').forEach(l => { if (!['amac', 'uyruk', 'emekli', 'ikametBolge', 'birAyKullanildi'].includes(l.dataset.alan)) l.hidden = v.amac !== 'turistik'; });
  };
  f.addEventListener('change', kosul); f.addEventListener('reset', () => setTimeout(() => { kosul(); $('#rehber-sonuc').innerHTML = ''; }));
  f.addEventListener('submit', e => { e.preventDefault(); rehberSonuc(girdiOku(f)); });
  kosul();
}
function girdiOku(f) {
  const g = {};
  for (const [ad, , sec] of ALANLAR) {
    const el = f.elements[ad]; if (!el || el.closest('label').hidden) continue;
    const v = el.value;
    if (v === '') g[ad] = null;
    else if (sec === 'sayi') g[ad] = Number(v);
    else if (sec === B || (Array.isArray(sec) && sec.every(([x]) => ['', '0', '1'].includes(x)))) g[ad] = v === '1';
    else g[ad] = v;
  }
  return g;
}
let sonRehber = null;
function ozetMetni(g) {
  const f = $('#rehber-form'), parcalar = [];
  for (const [ad, etiket, sec] of ALANLAR) {
    if (g[ad] == null) continue;
    const el = f.elements[ad]; const deger = sec === 'sayi' ? g[ad] : el?.selectedOptions?.[0]?.textContent ?? g[ad];
    parcalar.push(etiket.replace(/\?$/, '') + ': ' + deger);
  }
  const bilinmeyen = ALANLAR.filter(([ad]) => g[ad] === null).length;
  return parcalar.join(' · ') + (bilinmeyen ? ` · ${bilinmeyen} alan bilinmiyor.` : '');
}
function rehberSonuc(g) {
  const r = islemRehberi(g); sonRehber = r;
  const DUR = { ok: 'Sağlanıyor', istisna: 'Ek şart', 'uygun-degil': 'Sağlanmıyor', eksik: 'Bilgi gerekli' };
  $('#rehber-sonuc').innerHTML = `<article class="panel sonuc-kutu s-${r.sonuc}" tabindex="-1">
    <p class="sonuc-baslik">${esc(r.baslik)}</p>
    <h3>Olayın özeti</h3><p>${esc(ozetMetni(g))}</p>
    ${r.sure ? `<p><strong>${r.sonuc === 'uygun' ? 'Verilebilecek süre' : 'Şartlar tamamlanırsa en çok'}:</strong> ${r.sure.gun} gün. ${esc(r.sure.not)} ${refler(r.sure.dayanak)}</p>` : ''}
    ${r.ayriKapsam ? `<p>Ayrı kapsam: ${esc(AYRI_KAPSAMLAR.find(a => a.id === r.ayriKapsam)?.ad ?? '')}</p>` : ''}
    <p class="muted">Bu sonuç otomatik izin veya ret değildir; resmî kayıtlar ve memurun değerlendirmesi esastır.</p>
    <h3>Hukuki gerekçe</h3><ol class="adimlar">${r.adimlar.map(a => `<li class="d-${a.durum}"><span class="durum">${DUR[a.durum]}</span> <strong>${esc(a.soru)}</strong> ${esc(a.cevap)} ${refler(a.dayanak)}</li>`).join('')}</ol>
    <h3>İşlem sırası</h3><ol>${r.islem.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <h3>Kontrol edilecek belgeler</h3><ul>${r.belgeler.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>Dikkat edilecek hususlar</h3><ul>${r.dikkat.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>Resmî kaynak</h3><ul>${kaynakListe(r.dayanaklar)}</ul>
  </article>`;
  $('#rehber-sonuc article').focus();
}
formCiz();

let sonOlay = null;
$('#olay-ayristir').onclick = () => {
  const r = olayAyristir($('#olay-metin').value); sonOlay = r;
  const f = $('#rehber-form'); f.reset();
  for (const [k, v] of Object.entries(r.girdi)) { const el = f.elements[k]; if (el) el.value = typeof v === 'boolean' ? (v ? '1' : '0') : v; }
  f.dispatchEvent(new Event('change'));
  $('#olay-bilesen').innerHTML = `<div class="bilesen"><p><strong>Metinden bulunanlar</strong></p>${r.bulunan.length ? `<ul>${r.bulunan.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="muted">Tanınan ifade yok; formu elle doldur.</p>'}
    ${r.eksik.length ? `<p><strong>Eksik bilgiler</strong> (formda “Bilinmiyor” kaldı)</p><ul>${r.eksik.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <p class="muted">Formu kontrol et, düzelt ve “Değerlendir”e bas.</p></div>`;
  f.scrollIntoView({ block: 'start', behavior: 'smooth' });
};

// 185 gün hesaplayıcı (girilen tarihler yalnız bu sayfada, bellekte tutulur)
function seyahatSatir(c = '', g = '') {
  const d = document.createElement('div'); d.className = 'seyahat';
  d.innerHTML = `<label>Çıkış<input type="date" class="s-cikis" value="${c}"></label><label>Dönüş<input type="date" class="s-giris" value="${g}"></label><button type="button" class="sil" aria-label="Seyahati sil">Sil</button>`;
  d.querySelector('.sil').onclick = () => { d.remove(); $('#h-sonuc').replaceChildren(); }; $('#seyahatler').append(d);
}
seyahatSatir(); seyahatSatir();
$('#hesap185').addEventListener('input', () => $('#h-sonuc').replaceChildren());
$('#seyahat-ekle').onclick = () => seyahatSatir();
$('#hesapla').onclick = () => {
  const list = [...document.querySelectorAll('.seyahat')].map(d => ({ cikis: d.querySelector('.s-cikis').value, giris: d.querySelector('.s-giris').value || null }));
  const r = yurtdisiGun(list, $('#h-giris').value);
  if (r.gun == null) { $('#h-sonuc').innerHTML = `<p class="uyari">${esc(r.hata)}</p>`; return; }
  if (r.hatalar.length) {
    $('#h-sonuc').innerHTML = `<div class="sonuc-kutu s-eksik"><strong>${r.gun} gün (ön hesap)</strong>
      <p class="uyari">${r.hatalar.map(esc).join('<br>')}</p>
      <p>Çakışan günler yalnız bir kez sayıldı. 185 gün değerlendirmesi ve rehbere aktarım için seyahat tarihlerini düzeltip yeniden hesapla.</p></div>`;
    return;
  }
  $('#h-sonuc').innerHTML = `<div class="sonuc-kutu s-${r.yeterli ? 'uygun' : 'uygun-degil'}"><strong>${r.gun} gün yurt dışında</strong>
    <p>Pencere: ${trTarih(r.pencere[0])} – ${trTarih(r.pencere[1])}. ${r.yeterli ? '185 gün şartı sağlanıyor.' : '185 gün şartı sağlanmıyor (' + (185 - r.gun) + ' gün eksik).'}
    ${r.kesintisiz185 ? 'Son 185 gün kesintisiz yurt dışında.' : 'Son 185 gün kesintisiz değil: süre hesabında Türkiye’de geçen günler düşülür (Tebliğ m.6/5).'}</p>
    <p class="muted">Gün sayısı, dönüş tarihi ile çıkış tarihi arasındaki farktır (Bakanlık SSS örneğindeki yöntem). Resmî giriş-çıkış kaydı esastır.</p>
    <button type="button" id="rehbere-aktar">İşlem rehberine aktar</button></div>`;
  $('#rehbere-aktar').onclick = () => {
    const f = $('#rehber-form'); f.elements.yurtdisiGun.value = r.gun; f.elements.son185Kesintisiz.value = r.kesintisiz185 ? '1' : '0';
    f.elements.yurtdisiGun.focus();
  };
};
$('#asim-hesapla').onclick = () => {
  if (!$('#a-vergi').reportValidity()) return;
  const r = sureAsimi($('#a-son').value, $('#a-cikis').value, $('#a-vergi').valueAsNumber);
  if (!r) { $('#a-sonuc').innerHTML = '<p class="uyari">İki tarihi de gir.</p>'; return; }
  $('#a-sonuc').innerHTML = !r.asim ? `<div class="sonuc-kutu s-uygun"><strong>${esc(r.metin)}</strong></div>`
    : `<div class="sonuc-kutu s-istisna"><strong>${esc(r.hukum)}</strong><p>${esc(r.metin)}</p>
      ${r.ham != null ? '<p>Ham hesap (¼): ' + tl(r.ham) + '</p>' : ''}
      ${r.altSinir != null ? '<p>Alt sınır: ' + tl(r.altSinir) + '</p>' : ''}
      <p>${r.tutar != null ? 'Tutar: <strong>' + tl(r.tutar) + '</strong> · ' : ''}${esc(r.tutarKaynak)}</p>
      <p class="iliski"><span>Dayanak:</span> ${refler(r.dayanak)}</p>
      <p class="muted">Ceza ödenmesi taşıtı serbest dolaşıma sokmaz; ceza tahsil edilince veya teminata bağlanınca taşıtın çıkışına izin verilir.</p></div>`;
};

// ---------- 4. SSS ----------
let sssKat = '';
$('#sss-kat').innerHTML = `<button type="button" aria-pressed="true" data-kat="">Tümü</button>` + Object.entries(KATEGORILER).map(([k, ad]) => `<button type="button" aria-pressed="false" data-kat="${k}">${k}. ${esc(ad)}</button>`).join('');
$('#sss-kat').addEventListener('click', e => { const b = e.target.closest('[data-kat]'); if (!b) return; sssKat = b.dataset.kat; $('#sss-kat').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); sssCiz(); });
$('#sss-q').addEventListener('input', () => sssCiz());
const katla = s => s.toLocaleLowerCase('tr-TR').replace(/â/g, 'a');
function sssCiz() {
  const q = katla($('#sss-q').value.trim());
  const list = SORULAR.filter(s => (!sssKat || s.kat === sssKat) && (!q || katla(s.s + ' ' + s.c).includes(q)));
  $('#sss-sayi').textContent = list.length + ' soru';
  $('#sss-liste').innerHTML = Object.entries(KATEGORILER).filter(([k]) => list.some(s => s.kat === k)).map(([k, ad]) =>
    `<section class="sss-grup"><h2>${k}. ${esc(ad)}</h2>${list.filter(s => s.kat === k).map(s => `<details class="sss-madde" id="sss-${s.id}"><summary>${esc(s.s)}</summary><p>${esc(s.c)}</p>
      <p class="iliski"><span>Bağlayıcı dayanak:</span> ${refler(s.d.filter(r => maddeBul(r)?.katman?.bagli))}${s.k ? ` <span class="etiket-aciklayici">Bakanlık açıklaması: ${esc(s.k)}</span>` : ''}</p></details>`).join('')}</section>`).join('');
}
sssCiz();

// ---------- 5. Örnek olaylar ve bilgi testi ----------
$('#olay-liste').innerHTML = OLAYLAR.slice(0, 15).map((o, i) => `<article class="panel olay" id="olay-${o.id}"><h3>${i + 1}. ${esc(o.baslik)}</h3><p>${esc(o.olay)}</p>
  <fieldset><legend>Kararın ne?</legend>${SECENEKLER.map(([v, t]) => `<label class="secenek"><input type="radio" name="${o.id}" value="${v}"> ${esc(t)}</label>`).join('')}</fieldset>
  <button type="button" class="cevap" data-olay="${o.id}">Değerlendirmeyi göster</button><div class="olay-cevap" hidden></div></article>`).join('');
$('#olay-liste').addEventListener('click', e => {
  const b = e.target.closest('[data-olay]'); if (!b) return;
  const o = OLAYLAR.find(x => x.id === b.dataset.olay), art = b.closest('.olay'), sec = art.querySelector('input:checked')?.value;
  art.querySelectorAll('.secenek').forEach(l => { const v = l.querySelector('input').value; l.classList.toggle('dogru', v === o.beklenen); l.classList.toggle('yanlis', v === sec && v !== o.beklenen); });
  const kutu = art.querySelector('.olay-cevap'); kutu.hidden = false;
  kutu.innerHTML = `<p class="sonuc-baslik s-${o.beklenen}">${sec ? (sec === o.beklenen ? 'Doğru. ' : 'Değerlendirme farklı. ') : ''}${esc(SONUC_ADI[o.beklenen])}</p><p>${esc(o.aciklama)}</p><p class="iliski"><span>Dayanak:</span> ${refler(o.dayanak)}</p>`;
});
const karistir = (a, tohum) => a.map((x, i) => [((i + 1) * 7919 + tohum * 104729) % 97, x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
$('#test-liste').innerHTML = TEST.map((q, i) => `<article class="panel olay test"><h3>${esc(q.s)}</h3><fieldset><legend class="sr">Cevap</legend>${karistir([q.d, ...q.y], i).map(c => `<label class="secenek"><input type="radio" name="t${i}" value="${esc(c)}"> ${esc(c)}</label>`).join('')}</fieldset>
  <button type="button" class="cevap" data-test="${i}">Cevabı göster</button><div class="olay-cevap" hidden></div></article>`).join('');
$('#test-liste').addEventListener('click', e => {
  const b = e.target.closest('[data-test]'); if (!b) return;
  const q = TEST[+b.dataset.test], art = b.closest('.olay'), sec = art.querySelector('input:checked')?.value;
  art.querySelectorAll('.secenek').forEach(l => { const v = l.querySelector('input').value; l.classList.toggle('dogru', v === q.d); l.classList.toggle('yanlis', v === sec && v !== q.d); });
  const k = art.querySelector('.olay-cevap'); k.hidden = false; k.innerHTML = `<p><strong>${esc(q.d)}</strong></p><p class="iliski"><span>Dayanak:</span> ${refLink(q.dayanak)}</p>`;
});

// ---------- 6. Mevzuat arama ----------
const HIZLI = ['185 gün', 'Vekâletname', 'Emeklilik istisnası', 'Mavi Kart', 'Şirket aracı', 'Taşıtsız çıkış', 'Süre aşımı', '238. madde', '241. madde', 'Kimler araç getiremez?'];
$('#hizli').innerHTML = HIZLI.map(h => `<button type="button" data-hizli="${esc(h)}">${esc(h)}</button>`).join('');
$('#hizli').addEventListener('click', e => { const b = e.target.closest('[data-hizli]'); if (b) { $('#ara-q').value = b.dataset.hizli; aramaCiz(); } });
$('#ara-form').addEventListener('submit', e => { e.preventDefault(); aramaCiz(); });
function zincir(m) {
  const bul = r => maddeBul(r);
  const ust = (m.madde.ust ?? []).map(bul).filter(Boolean), alt = (m.madde.alt ?? []).map(bul).filter(Boolean);
  const ana = [...ust, { duzenleme: m.duzenleme, madde: m.madde }].filter(x => ['anayasa', 'kanun', 'duzenleyici'].includes(x.duzenleme.katman));
  const uyg = [{ duzenleme: m.duzenleme, madde: m.madde }, ...alt].filter(x => x.duzenleme.katman === 'teblig');
  const ref = x => x.duzenleme.id + ':' + x.madde.no;
  const halka = (ad, xs) => `<li><span>${ad}</span> ${xs.length ? xs.map(x => refLink(ref(x))).join(' ') : '<em>bu maddede bağlantı yok</em>'}</li>`;
  return `<ol class="zincir">${halka('Ana dayanak', ana)}${halka('Uygulama düzenlemesi', uyg)}${halka('Bakanlık açıklaması', [...alt, ...ust].filter(x => x.duzenleme.katman === 'aciklayici'))}<li><span>Muayenede kontrol</span> ${esc(m.madde.muayene ?? '—')}</li></ol>`;
}
function aramaCiz() {
  const q = $('#ara-q').value.trim(); const r = ara(q);
  if (!r.maddeler.length && !r.sorular.length) { $('#ara-sonuc').innerHTML = q ? '<p class="muted">Sonuç yok. Başka bir kelime veya madde numarası dene.</p>' : ''; return; }
  const ilk = r.maddeler[0];
  $('#ara-sonuc').innerHTML = (ilk ? `<section class="panel"><h2>En ilgili hüküm: ${refLink(ilk.ref)}</h2><p>${esc(ilk.madde.ozet)}</p>${zincir(ilk)}</section>` : '')
    + (r.maddeler.length > 1 ? `<section class="panel"><h2>Diğer maddeler</h2>${r.maddeler.slice(1).map(m => `<details class="madde${m.duzenleme.katman === 'aciklayici' ? ' aciklayici' : ''}"><summary>${refLink(m.ref)} ${esc(kisalt(m.madde.ozet, 110))}</summary><p>${esc(m.madde.ozet)}</p>${zincir(m)}</details>`).join('')}</section>` : '')
    + (r.sorular.length ? `<section class="panel"><h2>İlgili sorular</h2>${r.sorular.map(s => `<details class="sss-madde"><summary>${esc(s.s)}</summary><p>${esc(s.c)}</p><p class="iliski"><span>Dayanak:</span> ${refler(s.d)}</p></details>`).join('')}</section>` : '');
}

// ---------- Kısa özet (yazdır) ----------
$('#ozet-yazdir').onclick = () => {
  const ozet = $('#yazdir-ozet');
  ozet.innerHTML = `<h1>Yabancı plakalı kişisel taşıtlar: kısa özet</h1><p>Kaynak kontrolü: ${trTarih(KONTROL)}. Hüküm için resmî metin esastır.</p>
  <ul><li><b>Kim:</b> olağan durumda yurt dışında ikamet eden ve girişten geriye bir yılda en az 185 gün yurt dışında bulunan kişi (Karar m.3/1-v, z; m.16).</li>
  <li><b>Süre:</b> 730 gün; yabancıda kişinin kalış süresini aşamaz (Tebliğ m.6/1). AB, EFTA, Birleşik Krallık yerleşiğine 185 sağlanmazsa yılda bir kez bir ay (m.6/3).</li>
  <li><b>Emekli:</b> ilk getirişte ve kalan süre için dönüşte 185 aranmaz; süre bitmeden başvuruda yeniden 730 (Karar m.19/5, m.19/8).</li>
  <li><b>Yeniden giriş:</b> süre tamamen kullanıldıysa kişi ve taşıt çıkıştan itibaren 185 gün yurt dışında kalmalı (Tebliğ m.6/4).</li>
  <li><b>Kullanım:</b> Türkiye’de yerleşik kişi yalnız acil durumda ve hak sahibi araçtayken; hak sahibi yurt dışındayken kimse kullanamaz (Karar m.17–18, Tebliğ m.26).</li>
  <li><b>Belgeler:</b> mülkiyet belgesi veya vekâletname (m.23) ve Türkiye’de geçerli sigorta yoksa giriş yok (m.24).</li>
  <li><b>Taşıtsız çıkış:</b> taahhütname veya gözetime teslim; aksi 241/6-e (Tebliğ m.27).</li>
  <li><b>Süre aşımı:</b> 3 aya kadar GK m.241 (2, 4, 6 kat); 3 ayı aşınca GK m.238/1-b ve m.238/3 uyarınca vergilerin dörtte biri, en az 241/1 tutarının sekiz katı. Tutarlar her yıl değişir.</li></ul>
  ${sonRehber ? `<h2>Son değerlendirme: ${esc(sonRehber.baslik)}</h2><ul>${sonRehber.adimlar.map(a => `<li>${esc(a.soru)} ${esc(a.cevap)}</li>`).join('')}</ul>` : ''}`;
  document.body.classList.add('ozet-yazdiriliyor');
  const bitir = () => { document.body.classList.remove('ozet-yazdiriliyor'); removeEventListener('afterprint', bitir); };
  addEventListener('afterprint', bitir); print(); setTimeout(bitir, 1500);
};

// ---------- 7. Tebliğ tam metni ve tasarruflu yazılar ----------
// Tebliğ metni resmî metindir, kelimesi kelimesine; arama yalnız ekranda süzer. Maddeye bağlantı: #metin-m27 ya da “Tebliğ m.27” düğmesi.
const tmId = no => 'tm-' + String(no).replace(/\D+/g, '-').replace(/^-|-$/g, '') + (String(no).startsWith('Geçici') ? 'g' : '');
const vurgula = (t, q) => { const e = esc(t); if (!q) return e; const i = t.toLocaleLowerCase('tr-TR').indexOf(q); return i < 0 ? e : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); };
function tebligCiz() {
  const q = $('#teblig-q').value.trim().toLocaleLowerCase('tr-TR');
  const uyar = (m) => !q || [m.no, m.baslik ?? '', ...m.metin].join(' ').toLocaleLowerCase('tr-TR').includes(q);
  const ozetVar = no => maddeBul('teblig:m.' + no)?.madde;
  let html = '', kisim = null, bolum = null, say = 0;
  for (const m of TEBLIG_METNI.maddeler) {
    if (!uyar(m)) continue; say++;
    if (m.kisim !== kisim) { kisim = m.kisim; bolum = null; html += `<h3 class="teblig-kisim">${esc(kisim)}</h3>`; }
    if (m.bolum !== bolum) { bolum = m.bolum; html += `<h4 class="teblig-bolum">${esc(bolum)}</h4>`; }
    const ad = (m.no.startsWith('Geçici') ? 'Geçici Madde ' + m.no.slice(8) : 'Madde ' + m.no) + (m.baslik ? ' · ' + m.baslik : '');
    html += `<details class="madde teblig-madde" id="${tmId(m.no)}"${q ? ' open' : ''}><summary>${vurgula(ad, q)}</summary>${m.metin.map(p => `<p>${vurgula(p, q)}</p>`).join('')}`
      + (ozetVar(m.no) ? `<p class="iliski"><span>Sitedeki özet ve muayene notu:</span> ${refLink('teblig:m.' + m.no)}</p>` : '') + '</details>';
  }
  const ekler = TEBLIG_METNI.ekler.filter(e => !q || [e.ad, ...e.metin].join(' ').toLocaleLowerCase('tr-TR').includes(q) || ('ek-' + e.no) === q || ('ek ' + e.no) === q);
  if (ekler.length) html += `<h3 class="teblig-kisim">Ekler</h3>` + ekler.map(e => `<details class="madde teblig-ek" id="tm-ek${e.no}"${q ? ' open' : ''}><summary>Ek-${e.no} · ${vurgula(e.ad, q)}${e.not ? ' <span class="muted">' + esc(e.not) + '</span>' : ''}</summary>`
    + (e.no === '4' ? '<p class="muted">Kaşe örnekleri görseldir; resmî metinden bak.</p>' : '') + `<div class="teblig-ek-metin">${e.metin.map(p => `<p>${vurgula(p, q)}</p>`).join('')}</div></details>`).join('');
  $('#teblig-metin').innerHTML = html || '<p class="muted">Bu kelime Tebliğ metninde geçmiyor.</p>';
  $('#teblig-say').textContent = q ? `${say} madde${ekler.length ? ', ' + ekler.length + ' ek' : ''} bulundu.` : '';
}
$('#teblig-kunye').innerHTML = `Resmî Gazete ${esc(TEBLIG_METNI.rg)}; son değişiklik ${esc(TEBLIG_METNI.sonDegisiklik)}. Metin Mevzuat Bilgi Sistemi’ndeki konsolide metinden kelimesi kelimesine alındı (kontrol ${trTarih(TEBLIG_METNI.kontrol)}). <a href="${esc(TEBLIG_METNI.url)}" target="_blank" rel="noopener">Resmî metni aç</a>`;
$('#teblig-q').addEventListener('input', tebligCiz);
tebligCiz();
const tebligAc = no => { sekme('metin'); $('#teblig-q').value = ''; tebligCiz(); const d = document.getElementById(tmId(no)); if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); } };
document.addEventListener('click', e => { const b = e.target.closest('[data-teblig-madde]'); if (b) tebligAc(b.dataset.tebligMadde); });

$('#yazi-kunye').innerHTML = `Yalnız Ticaret Bakanlığının kendi sitesinde yayımladığı yazılar (<a href="${esc(YAZI_SAYFASI)}" target="_blank" rel="noopener">Tasarruflu Yazılar</a>, kontrol ${trTarih(YAZI_KONTROL)}). Yayımlanmayan yazılar kurum içi belge olduğu için bu sitede yer almaz; muayenede yazının aslına bak.`;
$('#yazi-liste').innerHTML = YAZILAR.map(y => `<article class="tasit-yazi${y.durum && /doldu/.test(y.durum) ? ' eski' : ''}">
  <h3>${esc(y.konu)}</h3>
  <p class="muted">${esc(y.birim)} · ${trTarih(y.tarih)} · Sayı ${esc(y.sayi)}</p>
  ${y.durum ? `<p class="tasit-yazi-durum">${esc(y.durum)}</p>` : ''}
  <ul>${y.ozet.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
  <p class="iliski"><span>İlgili:</span> ${y.teblig.map(n => `<button type="button" class="ref" data-teblig-madde="${esc(n)}">Tebliğ m.${esc(n)} tam metin</button>`).join(' ')} ${refler(y.ilgili)}</p>
  <details class="madde"><summary>Yazının metni</summary>${y.metin.map(p => `<p>${esc(p)}</p>`).join('')}<p><a href="${esc(y.url)}" target="_blank" rel="noopener">Bakanlığın PDF’ini aç</a></p></details>
</article>`).join('');

// ---------- Ne yapmalıyım? ----------
$('#neyap-not').textContent = 'Durumu seç: sırayla yapılacak işlemler, bakılacak hususlar, istenecek belgeler ve sonuç çıkar. Özetler Tebliğ (Seri No: 1) ve üst normlardan; hüküm için madde düğmesinden tam metni aç. Kontrol ' + trTarih(NE_YAPILIR_KONTROL) + '.';
const gruplar = [...new Set(DURUMLAR.map(d => d.grup))];
$('#neyap-secim').innerHTML = gruplar.map(g => `<div class="neyap-grup"><span class="muted">${esc(g)}</span>${DURUMLAR.filter(d => d.grup === g).map(d => `<button type="button" class="neyap-dugme" data-durum="${d.id}" aria-pressed="false">${esc(d.baslik)}</button>`).join('')}</div>`).join('');
const liste = (baslik, xs, sirali) => xs?.length ? `<h3>${baslik}</h3><${sirali ? 'ol' : 'ul'}>${xs.map(x => `<li>${esc(x)}</li>`).join('')}</${sirali ? 'ol' : 'ul'}>` : '';
function durumGoster(id, odak) {
  const d = DURUMLAR.find(x => x.id === id); if (!d) return;
  for (const b of document.querySelectorAll('.neyap-dugme')) b.setAttribute('aria-pressed', String(b.dataset.durum === id));
  const yazi = d.yazi && YAZILAR.find(y => y.tarih === d.yazi);
  $('#neyap-sonuc').innerHTML = `<article class="panel neyap-kart"><h2>${esc(d.baslik)}</h2><p>${esc(d.tarif)}</p>
    ${liste('Ne yapılır', d.yapilacak, true)}${liste('Neye bakılır', d.kontrol)}${liste('İstenecek belgeler', d.belge)}${liste('Sonuç ve yaptırım', d.sonuc)}
    <p class="iliski"><span>Dayanak:</span> ${d.teblig.map(n => `<button type="button" class="ref" data-teblig-madde="${esc(n)}">Tebliğ m.${esc(n)} tam metin</button>`).join(' ')} ${refler(d.ref)}</p>
    ${yazi ? `<p class="iliski"><span>Tasarruflu yazı:</span> <button type="button" class="ref" data-yazi-ac="${esc(yazi.tarih)}">${esc(yazi.konu)} (${trTarih(yazi.tarih)})</button></p>` : ''}
  </article>`;
  history.replaceState(null, '', '#neyap-' + id);
  if (odak) $('#neyap-sonuc').scrollIntoView({ block: 'start' });
}
$('#neyap-secim').addEventListener('click', e => { const b = e.target.closest('[data-durum]'); if (b) durumGoster(b.dataset.durum, true); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-yazi-ac]'); if (!b) return;
  sekme('metin'); const i = YAZILAR.findIndex(y => y.tarih === b.dataset.yaziAc); const a = document.querySelectorAll('#yazi-liste article')[i];
  if (a) { a.querySelector('details').open = true; a.scrollIntoView({ block: 'start' }); }
});

const ilkHash = location.hash.slice(1);
if (ilkHash.startsWith('neyap-')) { sekme('neyap'); durumGoster(ilkHash.slice(6)); } else
 sekme(location.hash.slice(1));
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h.startsWith('neyap-')) { sekme('neyap'); durumGoster(h.slice(6)); } });

cezaKararRehberi(document.querySelector('#rehber'), 'tasit');
