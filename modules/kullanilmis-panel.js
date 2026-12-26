// Kullanılmış eşya satırının içindeki soru ve sonuç bölümü. Araştırma kartı ve GTİP Sörfü aynı bölümü kullanır.
// Kurallar modules/kullanilmis-rehber.js’te. Cevaplar yalnız sayfa açıkken bellekte durur; kaydedilmez ve gönderilmez.
import { kullanilmisBul } from './kullanilmis.js';
import { degerlendir, gecisSorular, istisnalar, sorular, miktarYaz, dolarYaz } from './kullanilmis-rehber.js';

const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const CEVAP = new Map();   // gtip → cevaplar; tarih değişince ya da liste yeniden çizilince kaybolmasın
const ARANAN = new Set();  // konuyla aranıp seçilen kodlar
let acilacak = '';
/** Konuyla (ör. “ikinci el torna”) gelen ziyaretçi için: bu kodun bölümü açık çizilir ve ekrana getirilir. */
export const kullanilmisAc = gtip => { acilacak = gtip; ARANAN.add(gtip); };
export const kullanilmisArandi = gtip => ARANAN.has(gtip);

const DURUM = { basvur: 'uygun', olmaz: 'olmaz', eksik: 'eksik', donem: 'dikkat', gecis: 'dikkat', uygunluk: 'dikkat', 'liste-disi': 'dikkat' };
const ETIKET = { tamam: 'Uygun', olmaz: 'Uygun değil', bekler: 'Bekliyor', bilgi: 'Şart' };

function hesap(a) {
  const t = el('table', '', 'kul-hesap'), b = el('tbody');
  const satir = (x, y, cls) => { const s = el('tr', '', cls); s.append(el('td', x), el('td', y)); b.append(s); };
  for (const s of a.satirlar) satir(miktarYaz(s.miktar) + ' ' + s.birim + ' × ' + s.birimKiymet + ' $', dolarYaz(s.tutar));
  if (a.satirlar[0].birim === 'kg' && a.adet > 1n) satir('× ' + a.adet + ' adet', dolarYaz(a.toplam));
  if (b.children.length > 1) satir('Toplam', dolarYaz(a.toplam), 'toplam');
  t.append(b); return t;
}
function katlanir(baslik, tur, satirlar, son) {
  const d = el('details', '', 'kul-kat'), l = el(tur); for (const x of satirlar) l.append(el('li', x));
  d.append(el('summary', baslik), l); if (son) d.append(el('p', son, 'muted')); return d;
}

function sonuc(host, veri, gtip, tarih, g) {
  const r = degerlendir(veri, gtip, tarih, g), k = el('div', '', 'kul-sonuc kul-' + DURUM[r.durum]);
  k.append(el('p', r.baslik ?? 'Sonuç için gerekenler', 'kul-baslik'));
  if (r.durum === 'eksik') { const ul = el('ul'); for (const e of r.eksik) ul.append(el('li', e)); k.append(ul); }
  if (r.asgari) {
    k.append(el('p', 'Bir eşya için en az ' + dolarYaz(r.asgari.birTane), 'kul-tutar'));
    if (r.asgari.adet > 1n) k.append(el('p', 'Aynı özellikteki eşyalar için hesaplanan toplam: ' + dolarYaz(r.asgari.toplam)));
    k.append(hesap(r.asgari));
  }
  if (r.aciklama) k.append(el('p', r.aciklama));
  if (r.kontroller.length) {
    const ul = el('ul', '', 'kul-kontrol');
    for (const s of r.kontroller) { const li = el('li', '', 'k-' + s.sonuc); li.append(el('strong', s.ad), ' ', el('span', ETIKET[s.sonuc], 'kul-durum'), el('p', s.metin)); ul.append(li); }
    k.append(ul);
  }
  if (r.notlar.length) { const ul = el('ul', '', 'kul-notlar'); for (const n of r.notlar) ul.append(el('li', n)); k.append(ul); }
  if (r.belge && r.durum !== 'olmaz' && r.durum !== 'eksik') {
    const teblig = /\(([^)]*)\)\s*$/.exec(veri.meta.teblig)?.[1] ?? 'bu tebliğ';
    k.append(katlanir('Nereye, nasıl başvurulur?', 'ol', [
      'e-Devlet’ten ya da ticaret.gov.tr’de E-Hizmetler, E-İşlemler, “İthalat Belge İşlemleri” yolundan e-imza ile gir (m.7/1). Firma adına başvuracak kişi önceden yetkilendirilmiş olmalı (m.7/2).',
      '“Başvuru Girişi” ekranında belge türünü “' + r.belge + '”, tebliğ olarak ' + teblig + ' seç.', 'Belgeleri yükle, e-imzayla tamamla.',
      'Sonuç e-postayla gelir. 23 haneli belge numarası ve tarihi beyannamenin 44 no.lu kutusuna yazılır (m.8).', 'Belge altı ay geçerlidir, uzatılmaz; ithalatı belge sahibi yapar (m.9).']),
    katlanir('Başvuruya eklenecek belgeler', 'ul', r.belgeler, 'Genel Müdürlük ek bilgi ve belge isteyebilir.'));
  }
  if (r.durum !== 'donem') k.append(katlanir('İstisnalar ve ayrıca bakılacaklar', 'ul', istisnalar(veri)));
  host.replaceChildren(k);
}

function doldur(kap, veri, gtip, tarih) {
  const x = kullanilmisBul(veri, gtip), g = CEVAP.get(gtip) ?? CEVAP.set(gtip, { adet: '1' }).get(gtip);
  const alanlar = {}, form = el('div', '', 'kul-sorular'), cikti = el('div'); cikti.setAttribute('aria-live', 'polite');
  const secenek = (ad, soru, not) => {
    const f = el('fieldset'), d = el('div', '', 'kul-dugmeler'); f.append(el('legend', soru)); if (not) f.append(el('p', not, 'muted'));
    for (const [v, y] of [['evet', 'Evet'], ['hayir', 'Hayır']]) { const b = el('button', y); b.type = 'button'; b.dataset.soru = ad; b.dataset.deger = v; b.addEventListener('click', () => { g[ad] = v; ciz(); }); d.append(b); }
    f.append(d); return f;
  };
  const yazi = (ad, etiket, ozellik, not) => {
    const l = el('label', etiket), i = Object.assign(el('input'), { name: 'kul-' + ad, autocomplete: 'off', value: g[ad] ?? '', ...ozellik });
    i.addEventListener('input', () => { g[ad] = i.value; ciz(); }); l.append(i); if (not) l.append(el('small', not)); return l;
  };
  alanlar.gecisVar = secenek('gecisVar', 'Bu eşya için 2025’e ait izin, başvuru veya sevk var mı?', 'Yoksa doğrudan 2026/9’a göre devam et. Varsa önce geçiş koşullarına bak (Geçici m.1).');
  alanlar.eskiIzin = secenek('eskiIzin', 'Bu eşya için 31.12.2025’e kadar izin belgesi verilmiş mi?', '2026/9 Geçici m.1/1.');
  alanlar.eskiBasvuru = secenek('eskiBasvuru', 'Bu eşya için 31.12.2025’e kadar izin başvurusu yapılmış mı?', '2026/9 Geçici m.1/1.');
  alanlar.eskiSevk = secenek('eskiSevk', 'Taşıma belgesi düzenleme ve Türkiye’ye sevk için yükleme 01.01.2026’dan önce mi?', 'Her iki koşul birlikte aranır (2026/9 Geçici m.1/2).');
  alanlar.basvuruTarihi = yazi('basvuruTarihi', 'Gerçek izin başvurusu tarihi', { type: 'date' }, 'Belgenin düzenlenme tarihinden farklıdır.');
  alanlar.amac = x?.deniz ? secenek('amac', 'Eşya deniz taşıtı mı?') : secenek('amac', 'Sivil hava taşıtı mı, ya da yalnız onda kullanılacak eşya mı?', 'Liste bu kodu sivil havacılık eşyası olarak işaretlemiş.');
  alanlar.tanim = secenek('tanim', 'İthalat Rejimi Kararı eki VI sayılı listedeki eşya tanımına uyuyor mu?', 'Bu kodda yalnız o tanıma giren eşya sivil havacılık eşyası sayılır (Ek-1 dipnotu a).');
  alanlar.hafif = secenek('hafif', 'En fazla kalkış ağırlığı 500 gramın altında mı?', 'Listedeki satır 500 gramın altını kapsamaz (Ek-1 dipnotu ç).');
  alanlar.uretim = yazi('uretim', 'Üretim yılı', { inputMode: 'numeric', maxLength: 4, placeholder: 'Örn. 2018' });
  alanlar.tesvik = secenek('tesvik', 'Makine yatırım teşvik belgesi kapsamında mı?');
  alanlar.agirlik = yazi('agirlik', 'Bir makinenin ağırlığı (kg)', { inputMode: 'decimal', maxLength: 16, placeholder: 'Örn. 12.000' });
  alanlar.adet = yazi('adet', 'Adet', { inputMode: 'numeric', maxLength: 8 });
  alanlar.beyan = yazi('beyan', 'Bir eşyanın kıymeti, ABD doları (isteğe bağlı)', { inputMode: 'decimal', maxLength: 20, placeholder: 'Örn. 200.000' }, 'Bir eşya için navlun, sigorta ve diğer yurt dışı giderler dahil. Aynı ağırlıktaki birden çok eşyada en düşük birim kıymeti gir. Ağırlıkları farklıysa ayrı ayrı hesapla.');
  function ciz() {
    const r = degerlendir(veri, gtip, tarih, g);
    const gecis = gecisSorular(veri, tarih, g);
    const bekliyor = r.durum === 'eksik' && r.notlar.some(n => n.includes('Geçici m.1'));
    const sor = r.durum === 'donem' ? [] : [...gecis, ...((r.durum === 'gecis' || bekliyor) ? [] : sorular(x, g))];
    for (const [ad, n] of Object.entries(alanlar)) n.hidden = !sor.includes(ad);
    form.hidden = !sor.length;
    for (const b of form.querySelectorAll('[data-soru]')) b.setAttribute('aria-pressed', String(g[b.dataset.soru] === b.dataset.deger));
    sonuc(cikti, veri, gtip, tarih, g);
  }
  form.append(...Object.values(alanlar)); kap.append(form, cikti); ciz();
}

/**
 * Satırın altına eklenecek katlanır bölüm. İçerik ilk açılışta çizilir. acik: konuyla arandıysa açık gelsin.
 * Liste dışı kodda yalnız konuyla arayana çıkar; öbür ziyaretçiye satırdaki tek cümle yeter ve null döner.
 */
export function kullanilmisPanel(veri, gtip, tarih, { acik = false } = {}) {
  const x = kullanilmisBul(veri, gtip);
  if (!x && !acik && !ARANAN.has(gtip)) return null;
  const d = el('details', '', 'kul-panel');
  d.append(el('summary', x ? 'Kullanılmışsa izni ve asgari kıymeti hesapla' : 'Kullanılmışsa nasıl başvurulur?'));
  const ac = () => { if (d.open && !d.dataset.dolu) { d.dataset.dolu = '1'; const k = el('div', '', 'kul-ic'); doldur(k, veri, gtip, tarih); d.append(k); } const g = CEVAP.get(gtip); if (g) g.acik = d.open; };
  d.addEventListener('toggle', ac);
  const getir = acilacak === gtip; if (getir) acilacak = '';
  if (acik || getir || CEVAP.get(gtip)?.acik) { d.open = true; ac(); }
  if (getir) requestAnimationFrame(() => { d.scrollIntoView({ block: 'start' }); d.querySelector('summary').focus({ preventScroll: true }); });
  return d;
}
