// Araştırma › Gerekçe sayfası: Genel Yorum Kurallarının sırasını izler (1, gerekiyorsa 2–5, 6). Seçilen not, yorum kuralı ve emsalleri tek sayfada toplar. Kararı ve gerekçeyi memur yazar.
import { BOS_AKIS, IZAHNAME_SONUC, KURAL1, KURAL3, akisDegis, akisEksik, akisKurallari, altAyrimlar, ayrim, basamaklar, gerekceKur, kararKurali, notAdaylari, notKaynaklari, yorumKurallari } from '../modules/gerekce.js';
import { cetvelAnahtari, cetvelDonemi } from '../modules/cetvel-donemi.js';
import { IZAHNAME, izahnameBul } from '../modules/izahname.js';
import { veriOku } from '../modules/korelasyon.js';
import { kelimeler } from '../modules/avci.js';
import { noktali } from '../modules/gtip-karti.js';
import { btbBenzer, btbFasilYukle, btbIndexYukle, btbKod } from '../modules/btb.js';
import { ebtiKayitlari } from '../modules/ebti.js';
import { crossEsle, crossYukle } from '../modules/cross.js';
import { celisenKararlar, kararEkle, kararlar } from '../modules/kararlar.js';
import { celiskiKutusu } from './kararlar.js';

const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const rakam = s => String(s ?? '').replace(/\D/g, '');
const tr = s => s.split('-').reverse().join('.');
const kisa = (s, n = 260) => (s = String(s ?? '').trim()).length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;
const alan = (ad, girdi, cls = '') => { const l = el('label', ad, cls); l.append(girdi); return l; };

const KURAL_NO = ['1', '2 (a)', '2 (b)', '3 (a)', '3 (b)', '3 (c)', '4', '5 (a)', '5 (b)', '6'];
const IZAHNAME_GUNU = '2022-03-29', EN_COK_ADAY = 4, f_ = d => d.slice(0, 2);
// İzahnamenin fasıl listesinde (RG 29.03.2022 / 31793 mükerrer, s. 8) 98 ve 99'un karşılığı; sitede bu fasıllara pozisyon açıklaması yoktur.
const IZAHNAME_DISI = { 98: 'akit taraflarca özel amaçlarla kullanılmak üzere saklı tutulmuştur', 99: 'özel amaçlı gümrük tarife istatistik pozisyonlarıdır' };
const DISI_METNI = f => 'Kapsam dışı: izahnamenin fasıl listesine göre ' + f + '. fasıl ' + IZAHNAME_DISI[f] + ' (RG 29.03.2022 / 31793 mükerrer, s. 8).';
// İşaretler bu anahtar değişince geçersizdir: başka günün cetveli ya da izahnamesi okunmuş sayılmaz.
const anahtarAl = t => cetvelAnahtari(t) + (t < IZAHNAME_GUNU ? '-izahname-oncesi' : '');

export function gerekceKur_(kap, host, { kararDegisti }) {
  let is = null, tazele = 0, cizNo = 0, sonEsya = '';
  const yazilan = new Map(); // Koddan koda geçince yazılanlar kaybolmasın; sayfa yenilenince silinir.
  kap.addEventListener('toggle', () => { if (kap.open && is && !is.cizildi) ciz(); });

  async function ciz() {
    const b = is, sira = ++cizNo, anahtar = anahtarAl(b.tarih); b.cizildi = true;
    host.replaceChildren(el('p', 'Hazırlanıyor…', 'muted'));
    const f = b.d.slice(0, 2), [cetvel, izahVeri] = await Promise.all([cetvelDonemi(b.tarih, b.d), IZAHNAME.fasillar.includes(f_(b.d)) ? veriOku('tarife/izahname/' + f_(b.d) + '.json').catch(() => null) : null]);
    if (is !== b || sira !== cizNo) return;
    if (anahtarAl(b.tarih) !== anahtar) return ciz();
    if (!cetvel.agac) { b.cizildi = false; b.tazele = () => { if (kap.open) ciz(); }; host.replaceChildren(el('p', cetvel.uyari.join(' ') + (cetvel.hata ? ' Bölümü kapatıp yeniden aç.' : ''), 'degisim')); return; }
    const yol = basamaklar(cetvel.agac.satirlar, b.d), kaynak = cetvel.genel?.kaynak;
    // Metni okunamayan yılda kural yalnız numarasıyla seçilir; başka yılın metni yazılmaz.
    const metinler = yorumKurallari(cetvel.genel?.genelKurallar), kurallar = metinler.length ? metinler : KURAL_NO.map(no => ({ no, metin: '' }));
    const secili = { not: new Map(), emsal: new Map() }, izahDurum = f in IZAHNAME_DISI ? 'disi' : izahnameBul(izahVeri, b.d).some(x => x.tur === 'pozisyon') ? 'site' : 'haricen', izahnameVar = izahDurum !== 'disi', izahOnce = b.tarih < IZAHNAME_GUNU;
    const altlar = altAyrimlar(cetvel.agac.satirlar, b.d), altVar = altlar.length > 0 || !yol.length;
    const metinAlani = (id, rows, maxLength, placeholder) => Object.assign(el('textarea'), { id, rows, maxLength, placeholder });
    const esya = metinAlani('g-esya', 2, 600, 'Ne olduğu, neden yapıldığı, ne işe yaradığı, ölçüsü, gücü, bileşimi'), deger = metinAlani('g-deger', 3, 1500, 'Eşyanın hangi özelliği bu koda götürüyor?');
    const benzer = Object.assign(el('input'), { id: 'g-benzer', maxLength: 300, placeholder: 'Eşya ve pozisyonu' });
    const adayKap = el('div', '', 'g-adaylar'), nedenKap = el('div', '', 'g-adaylar'), adayDugme = el('button', 'Başka aday ekle'); adayDugme.type = 'button';
    const notKap = el('div', '', 'g-liste'), tumNot = el('details', '', 'g-tumnot'), pozKap = el('dl', '', 'g-poz'), onay1 = el('div'), sonucKap = el('fieldset', '', 'g-secim'), kuralKap = el('div', '', 'g-adaylar'), onay6 = el('fieldset', '', 'g-yalin'), izahKap = el('fieldset', '', 'g-secim'), emsalKap = el('div', '', 'g-liste');
    const eksik = el('div', '', 'g-eksik'), kagit = el('article', '', 'g-kagit'), durum = el('div'); kagit.id = 'gerekce-kagit'; kagit.setAttribute('aria-label', 'Gerekçe sayfası önizlemesi'); durum.setAttribute('role', 'status');
    const eski = yazilan.get(b.d) ?? {}, adaylar = [];
    let akis = { ...BOS_AKIS, ...(eski.anahtar === anahtar ? eski.akis : {}) };
    esya.value = eski.esya ?? sonEsya; deger.value = eski.deger ?? ''; benzer.value = akis.benzer;

    const kutu = (yazi, alt, acik, degis) => { const l = el('label', '', 'g-kutu'), c = el('input'), m = el('span'); c.type = 'checkbox'; c.checked = acik; c.onchange = () => { degis(c.checked); onizle(); }; m.append(el('strong', yazi), ' ', alt); l.append(c, m); return l; };
    // Akış adımı: değişince ona dayanan adımlar boşalır, bölüm yeniden çizilir, odak yerinde kalır.
    const adim = (alan, deger_) => { akis = akisDegis(akis, alan, deger_); benzer.value = akis.benzer; akisCiz(); };
    const adimKutu = (alan, yazi, alt) => { const k = kutu(yazi, alt, akis[alan], v => adim(alan, v)); k.firstChild.dataset.adim = alan; return k; };
    const secim = (alan, baslik, liste, kap_ = el('fieldset', '', 'g-secim')) => { kap_.replaceChildren(el('legend', baslik), ...liste.map(x => { const l = el('label', '', 'g-kutu'), c = el('input'); c.type = 'radio'; c.name = 'g-' + alan; c.checked = x.id === akis[alan]; c.dataset.adim = alan + x.id; c.onchange = () => { adim(alan, x.id); onizle(); }; l.append(c, el('span', x.ad)); return l; })); return kap_; };
    const okunan = () => adaylar.map(a => a.veri).filter(Boolean);
    const cetvelAdi = cetvel.yil + ' Türk Gümrük Tarife Cetveli' + (kaynak ? ' (' + kaynak.karar + ', RG ' + kaynak.rg + ')' : '') + '.';
    const izahUyari = izahOnce ? 'İzahname (Seri No: 4) ' + tr(IZAHNAME_GUNU) + ' tarihinde yürürlüğe girdi; işlem tarihi için doğrulanmadı.' : '';
    const icerik = () => {
      const metin = no => kurallar.find(k => k.no === no)?.metin ?? '', karar = kararKurali(akis);
      const uyari = [...new Set([...cetvel.uyari, ...okunan().flatMap(x => x.cetvel.uyari), ...(yol.length ? [] : ['Kod ' + cetvel.yil + ' ağacında bulunamadı; ' + tr(b.tarih) + ' için doğrulanmadı.']), ...(izahnameVar && izahUyari ? [izahUyari] : [])])];
      return gerekceKur({ esya: esya.value, gtip: b.d, yol, deger: deger.value, cetvel: cetvelAdi, tarih: b.tarih, notlar: [...secili.not.values()], emsaller: [...secili.emsal.values()],
        kurallar: akisKurallari(akis).map(k => ({ ...k, metin: metin(k.no) })),
        izahname: izahnameVar ? IZAHNAME_SONUC.filter(x => x.id === akis.izahname).map(x => IZAHNAME.ad + ', ' + IZAHNAME.rg + ': ' + (izahDurum === 'haricen' ? 'Haricen kontrol edildiği belirtildi, sitede doğrulanmadı. ' : '') + x.metin + (izahUyari ? ' ' + izahUyari : '')).join('') : DISI_METNI(f),
        karsi: adaylar.filter(a => a.veri).map(a => ({ ...a.veri, neden: a.neden.value, kural: a.veri.gtip.slice(0, 4) === b.d.slice(0, 4) ? (akis.alt ? '6' : '') : karar })),
        ekEksik: [...akisEksik(akis, { gtip: b.d, adaylar: adaylar.filter(a => a.ham).map(a => ({ kod: a.ham, okundu: Boolean(a.veri) })), izahname: izahDurum, altVar }), ...uyari] });
    };
    function onizle() {
      if (sira !== cizNo) return;
      sonEsya = esya.value; yazilan.set(b.d, { esya: esya.value, deger: deger.value, adaylar: adaylar.map(a => ({ kod: a.kod.value, neden: a.neden.value })), anahtar, akis });
      const g = icerik();
      kagit.replaceChildren(el('h3', g.baslik), el('p', 'Tarih: ' + g.tarih), ...g.bolumler.flatMap(x => [el('h4', x.ad), ...x.satirlar.map(s => el('p', s))]));
      const ul = el('ul'); ul.append(...g.eksik.map(x => el('li', x)));
      eksik.replaceChildren(el('strong', 'Eksik (çıktıda da yazar):'), ul); eksik.hidden = !g.eksik.length;
    }
    // Eşya ya da aday değişince önceki teyitler taşınmaz.
    const teyitSil = () => { akis = { ...BOS_AKIS }; benzer.value = ''; akisCiz(); };
    function akisCiz() {
      const odak = host.contains(document.activeElement) ? document.activeElement.dataset.adim : '';
      const tamMetin = [cetvel, ...okunan().map(x => x.cetvel)].every(c => c.fas && c.genel?.genelKurallar), metin = no => kurallar.find(k => k.no === no)?.metin ?? '';
      onay1.replaceChildren(adimKutu('notlar', 'Kontrol ettim:', tamMetin ? 'pozisyon metnini ve ilgili bölüm ile fasıl notlarını eşyayla karşılaştırdım.' : 'pozisyon metnini ve notları Resmî Gazete’deki cetvelden okuyup eşyayla karşılaştırdım.'));
      secim('sonuc', 'Pozisyon metni ve notlar nereye götürüyor?', KURAL1, sonucKap); sonucKap.disabled = !akis.notlar;
      const adimlar = [];
      if (['eksik', 'cok', 'hic'].includes(akis.sonuc)) adimlar.push(
        adimKutu('k2a', 'Kural 2 (a)', 'Eşya bitmemiş ama bitmişinin ayırdedici niteliğini taşıyor; ya da sökülmüş, monte edilmemiş.'), resmi('2 (a)'),
        adimKutu('k2b', 'Kural 2 (b)', 'Eşya, maddenin karışımı ya da başka maddeyle birleşmiş hâli.'), resmi('2 (b)'));
      if (akis.sonuc === 'cok') {
        adimlar.push(secim('k3a', 'Kural 3 (a): daha özel tanım var mı?', KURAL3.k3a), resmi('3 (a)'));
        if (akis.k3a === 'hayir') adimlar.push(secim('k3b', 'Kural 3 (b): esas niteliği ne veriyor?', KURAL3.k3b), resmi('3 (b)'));
        if (akis.k3a === 'hayir' && akis.k3b === 'hayir') adimlar.push(adimKutu('k3c', 'Kural 3 (c)', 'Seçilen pozisyon, eşit derecede geçerli pozisyonların numara sırasına göre sonuncusu.'), resmi('3 (c)'));
      }
      if (akis.sonuc === 'hic') adimlar.push(adimKutu('k4', 'Kural 4', 'Kural 1, 2 ve 3’ü sırayla denedim; hiçbiri sonuç vermedi.'), resmi('4'), ...(akis.k4 ? [alan('En çok benzeyen eşya', benzer)] : []));
      if (akis.notlar) adimlar.push(adimKutu('k5a', 'Kural 5 (a)', 'Eşyaya göre yapılmış, uzun süre kullanılmaya uygun mahfaza onunla birlikte geldi.'), resmi('5 (a)'), adimKutu('k5b', 'Kural 5 (b)', 'Olağan ambalaj, içindeki eşyayla birlikte geldi.'), resmi('5 (b)'));
      kuralKap.replaceChildren(...(adimlar.length ? adimlar : [el('p', 'Önce Kural 1’i tamamla.', 'muted')]));
      onay6.replaceChildren(...(altVar ? [adimKutu('alt', 'Karşılaştırdım:', 'her düzeyde altpozisyon metinleri ve ilgili notlar bu kodu gösteriyor.')] : []));
      secim('izahname', izahDurum === 'site' ? 'Pozisyon açıklaması ne diyor?' : 'Açıklama sitede okunamadı. Aslından kontrol ettiysen ne diyor?', IZAHNAME_SONUC, izahKap); kilitle();
      if (odak) host.querySelector('[data-adim="' + odak + '"]')?.focus({ preventScroll: true });
      function resmi(no) { const d = el('details', '', 'g-kuralmetni'); d.append(el('summary', 'Kural ' + no + ' resmî metni'), el('p', metin(no) || cetvel.yil + ' metni sitede yok; doğrulanmadı.')); return d; }
      resmi1.replaceChildren(resmi('1')); resmi6.replaceChildren(resmi('6'));
    }
    const resmi1 = el('div'), resmi6 = el('div');
    // Altpozisyon ve izahname, pozisyon belli olmadan onaylanamaz.
    const kilitle = () => { onay6.disabled = izahKap.disabled = !kararKurali(akis); };
    function notlariCiz() {
      // Karşı adayların bölüm ve fasıl notları da okunur; ortak notlar bir kez yazılır.
      const notlar = notKaynaklari(cetvel, b.d), pozlar = [...new Set([b.d, ...okunan().map(x => x.gtip)].map(x => x.slice(0, 4)))];
      for (const x of okunan()) notlar.push(...notKaynaklari(x.cetvel, x.gtip).filter(n => !notlar.some(y => y.kaynak === n.kaynak)));
      for (const [id, n] of secili.not) if (!notlar.some(x => x.kaynak === n.kaynak)) secili.not.delete(id);
      const isaretle = n => { const k = kutu(n.kaynak, n.metin, secili.not.has(n.id), a => { a ? secili.not.set(n.id, n) : secili.not.delete(n.id); for (const c of host.querySelectorAll('[data-not="' + CSS.escape(n.id) + '"] input')) c.checked = a; }); k.dataset.not = n.id; return k; };
      const acik = tumNot.open, ic = el('div', '', 'g-liste');
      for (const n of notlar) ic.append(el('strong', n.kaynak), ...n.satirlar.map((metin, i) => isaretle({ id: n.kaynak + '#' + i, kaynak: n.kaynak, metin })));
      tumNot.replaceChildren(el('summary', 'Notların tamamı' + (notlar.length ? ' (' + notlar.map(n => n.kaynak.replace(/ notu$/, '')).join(', ') + ')' : '')), notlar.length ? ic : el('p', cetvel.uyari.length ? 'Notlar gösterilemiyor.' : 'Bu bölüm ve fasılda not yok.', 'muted')); tumNot.open = acik;
      const l = notAdaylari(notlar, kelimeler(esya.value + ' ' + yol.map(y => y.metin).join(' ')), pozlar);
      for (const [id, n] of secili.not) if (!l.some(x => x.id === id)) l.unshift(n);
      notKap.replaceChildren(...(l.length ? l.map(isaretle) : [el('p', 'Eşyayla veya bu pozisyonla örtüşen not bulunamadı. Aşağıdan notların tamamını oku.', 'muted')]));
    }
    async function emsalleriCiz() {
      const benim = ++tazele, q = esya.value;
      const [tam, benzer, ab, abd] = await Promise.all([
        btbKod(b.d, b.tarih).then(r => r.tam).catch(() => null),
        btbIndexYukle().then(async idx => {
          const fs = [...new Set([f, ...okunan().map(x => x.gtip.slice(0, 2))])].filter(x => Object.keys(idx.kodlar).some(k => k.startsWith(x)));
          return btbBenzer((await Promise.all(fs.map(btbFasilYukle))).flat(), q, b.d, 6).filter(x => x.tarih <= b.tarih);
        }).catch(() => null),
        ebtiKayitlari(b.d).catch(() => null), crossYukle().then(x => crossEsle(x, b.d)).catch(() => null)]);
      if (benim !== tazele || is !== b || sira !== cizNo) return;
      const l = [], gorulen = new Set(), ekle = (k, x) => { if (!gorulen.has(k + x.no)) { gorulen.add(k + x.no); l.push({ id: k + x.no, ...x }); } };
      for (const x of benzer ?? []) ekle('TR', { kurum: 'Türkiye BTB', no: x.no, tarih: x.tarih, kod: noktali(x.gtip), tanim: kisa(x.tanim), ek: x.farkli ? 'başka koda verilmiş' : 'benzer eşya' });
      for (const x of (tam ?? []).slice(0, 6)) ekle('TR', { kurum: 'Türkiye BTB', no: x.no, tarih: x.tarih, kod: noktali(x.gtip), tanim: kisa(x.tanim), ek: 'aynı kod' });
      for (const x of (ab ?? []).slice(0, 5)) ekle('AB', { kurum: 'AB EBTI', no: x.no, tarih: x.tarih, kod: 'AB kodu ' + x.kod, tanim: kisa(x.tanim), ek: 'aynı altı hane' });
      for (const x of (abd ?? []).slice(0, 3)) ekle('US', { kurum: 'ABD CROSS', no: x.no, tarih: x.tarih, kod: 'ABD kodu ' + x.htsus, tanim: kisa(x.tanim), ek: 'aynı altı hane' });
      for (const [id, e] of secili.emsal) if (!gorulen.has(id)) l.unshift(e);
      const yok = [[tam ?? benzer, 'Türkiye BTB'], [ab, 'AB EBTI'], [abd, 'ABD CROSS']].filter(x => x[0] === null).map(x => x[1]);
      emsalKap.replaceChildren(...l.map(e => kutu(e.kurum + ' ' + e.no, '(' + e.ek + ', ' + tr(e.tarih) + ', ' + e.kod + ') ' + e.tanim, secili.emsal.has(e.id), a => a ? secili.emsal.set(e.id, e) : secili.emsal.delete(e.id))),
        ...(l.length ? [] : [el('p', 'Bu kod için sitedeki listelerde emsal bulunamadı.', 'muted')]), ...(yok.length ? [el('p', 'Yüklenemedi: ' + yok.join(', ') + '.', 'degisim')] : []));
    }
    function pozCiz() {
      const satir = (ad, y) => [el('dt', ad + (y[0] ? ' ' + y[0].kod.slice(0, 2) + '.' + y[0].kod.slice(2, 4) : '')), el('dd', y[0]?.metin ?? cetvel.yil + ' ağacında bulunamadı; doğrulanmadı.')];
      pozKap.replaceChildren(...satir('Seçilen', yol), ...okunan().filter(x => x.gtip.slice(0, 4) !== b.d.slice(0, 4)).flatMap(x => satir('Öbür aday', x.yol)));
      izahBag.replaceChildren(Object.assign(el('a', 'Seçilen kodun izahnamesi'), { href: '#izahname-bolum' }), ...okunan().flatMap(x => [' · ', Object.assign(el('a', noktali(x.gtip) + ' izahnamesi'), { href: '?' + new URLSearchParams({ gtip: x.gtip, tarih: b.tarih }) + '#izahname-bolum', target: '_blank', rel: 'noopener' })]));
    }
    const izahBag = el('p');
    const adaylarDegisti = () => { pozCiz(); notlariCiz(); akisCiz(); emsalleriCiz(); onizle(); };
    async function adayOku(a) {
      const k = a.ham, benim = ++a.no;
      if (k === b.d) { a.bilgi.textContent = 'Seçili kodun aynısı; karıştırılabilecek başka bir kod yaz.'; return; }
      if (adaylar.some(x => x !== a && x.ham === k)) { a.bilgi.textContent = 'Bu kod zaten yazılı.'; return; }
      a.bilgi.textContent = 'Yükleniyor…';
      const kc = await cetvelDonemi(b.tarih, k), ky = kc.agac ? basamaklar(kc.agac.satirlar, k) : [];
      if (benim !== a.no || is !== b || sira !== cizNo) return;
      if (!ky.length) { a.bilgi.textContent = kc.agac ? 'Bu GTİP ' + kc.yil + ' cetvelinde yok.' : kc.uyari.join(' '); return; }
      const ay = ayrim(yol, ky, k.slice(0, 2) === f), uyari = kc.uyari.filter(x => !cetvel.uyari.includes(x));
      a.veri = { gtip: k, yol: ky, cetvel: kc, ayrim: ay };
      a.bilgi.textContent = (ay.ortak ? 'Ayrıldıkları yer: “' + ay.secilen[0]?.metin + '” ile “' + ay.diger[0]?.metin + '”.' : 'Pozisyonları ayrı: “' + kisa(ay.diger[0]?.metin, 160) + '”.') + (uyari.length ? ' ' + uyari.join(' ') : '');
      adaylarDegisti();
    }
    function adayEkle({ kod = '', neden = '' } = {}) {
      const ek = adaylar.length ? '-' + (adaylar.length + 1) : '', no = adaylar.length ? ' ' + (adaylar.length + 1) : '';
      const a = { kod: Object.assign(el('input'), { id: 'g-karsi' + ek, inputMode: 'numeric', maxLength: 20, placeholder: 'Karışabilecek 12 haneli kod', value: kod }), neden: metinAlani('g-neden' + ek, 2, 1000, 'Bu kod neden uygun değil?'), bilgi: el('p', '', 'muted'), ham: rakam(kod), veri: null, no: 0 };
      a.neden.value = neden; a.neden.oninput = onizle;
      a.kod.oninput = () => {
        const h = rakam(a.kod.value); if (h === a.ham) return;
        // Eski adayın metni, notu, eleme nedeni ve onayları yeni adaya geçmez; yarım kalan okuma da geçersizdir.
        if (a.veri) { a.neden.value = ''; secili.emsal.clear(); }
        a.ham = h; a.veri = null; a.no++; a.bilgi.textContent = '';
        teyitSil(); adaylarDegisti();
        if (h.length === 12) adayOku(a);
      };
      a.kod.onchange = () => { if (a.ham && a.ham.length !== 12) a.bilgi.textContent = 'Kod 12 hane olmalı.'; };
      adaylar.push(a); adayKap.append(alan('Karışabilecek GTİP' + no, a.kod), a.bilgi); nedenKap.append(alan('Öbür kodun uygun olmamasının nedeni' + no, a.neden)); adayDugme.hidden = adaylar.length >= EN_COK_ADAY;
      return a;
    }
    adayDugme.onclick = () => adayEkle().kod.focus();
    for (const x of eski.adaylar?.length ? eski.adaylar : [{}]) adayEkle(x);
    deger.oninput = onizle;
    benzer.oninput = () => { akis = akisDegis(akis, 'benzer', benzer.value); for (const c of [...onay6.querySelectorAll('input'), ...izahKap.querySelectorAll('input')]) c.checked = false; kilitle(); onizle(); };
    esya.oninput = () => { if (akisKurallari(akis).length || secili.not.size || secili.emsal.size) { teyitSil(); secili.not.clear(); secili.emsal.clear(); notlariCiz(); emsalleriCiz(); } onizle(); };
    esya.onchange = () => { notlariCiz(); emsalleriCiz(); };
    const altKap = el('ol', '', 'g-alt');
    for (const a of altlar) {
      const li = el('li'); li.append(el('strong', a.metin));
      if (a.diger.length) { const d = el('details'), ul = el('ul'); d.append(el('summary', 'Aynı düzeydeki ' + a.diger.length + ' seçenek'), ul); ul.append(...a.diger.map(x => el('li', (x.kod ? (x.kod.length === 12 ? noktali(x.kod) : x.kod) + ' ' : '') + x.metin))); li.append(d); }
      else li.append(el('span', ' · aynı düzeyde başka seçenek yok', 'muted'));
      altKap.append(li);
    }

    const dug = el('div', '', 'buttons'), yaz = el('button', 'Yazdır / PDF kaydet', 'primary'), kopya = el('button', 'Metni kopyala'), sakla = el('button', 'Kararlarıma ekle'); yaz.type = kopya.type = sakla.type = 'button';
    yaz.onclick = () => yazdir(kagit);
    kopya.onclick = async () => { try { await navigator.clipboard.writeText(icerik().metin); durum.textContent = 'Metin kopyalandı.'; } catch { durum.textContent = 'Kopyalanamadı; metni elle seç.'; } };
    const saklaIs = onayli => {
      const eksikVar = icerik().eksik.length > 0;
      try {
        const c = onayli ? [] : celisenKararlar(esya.value, b.d, kararlar());
        if (c.length) { const k = celiskiKutusu(c, () => saklaIs(true), () => durum.replaceChildren()); durum.replaceChildren(k); k.focus(); return; }
        kararEkle({ ad: esya.value, gtip: b.d, neden: (eksikVar ? 'Tamamlanmamış gerekçe. ' : '') + deger.value, tarih: b.bugun }); durum.textContent = eksikVar ? 'Kararlarıma “tamamlanmamış gerekçe” notuyla eklendi.' : 'Kararlarıma eklendi.'; kararDegisti();
      } catch (e) { durum.textContent = e.message; }
    };
    sakla.onclick = () => saklaIs(false);
    dug.append(yaz, kopya, sakla);
    const grup = (ad, not, ...x) => { const s = el('section', '', 'g-grup'); s.append(el('h3', ad)); if (not) s.append(el('p', not, 'muted')); s.append(...x); return s; };
    host.replaceChildren(el('p', 'Kararı sen verirsin. Seçtiklerin aşağıdaki sayfaya yazılır; yazdıkların bu cihazdan çıkmaz ve sayfa yenilenince silinir. Kişi ve dosya bilgisi yazma.', 'muted'),
      ...cetvel.uyari.map(u => el('p', u, 'degisim')),
      grup('Eşyanın teknik özellikleri', '', alan('Eşyanın tanımı', esya)),
      grup('Kural 1 · Pozisyon metni ve notlar', 'Başlıklar yalnız yol gösterir. Karışabilecek başka kod varsa yaz; onun metni ve notları da gelir.', resmi1, adayKap, adayDugme, pozKap, el('strong', 'Eşya tanımıyla veya pozisyonla örtüşen notlar'), notKap, tumNot, onay1, sonucKap),
      grup('Kural 2–5 · Gerekiyorsa', 'Kural 1’in sonucuna göre sırayla açılır. Kural 5 yalnız mahfaza ve ambalaj içindir.', kuralKap),
      grup('Kural 6 · Altpozisyonlar', 'Yalnız aynı düzeydekiler karşılaştırılır. Verginin eşit olması bu adımı kaldırmaz.', resmi6, altlar.length ? altKap : el('p', yol.length ? 'Pozisyonun altında ayrım yok.' : cetvel.yil + ' ağacında bu kodun basamakları yok; doğrulanmadı.', 'muted'), onay6),
      grup('İzahnameyle teyit', (izahnameVar ? 'İzahname hükümleri idari ve kazai uygulamada esas tutulur (Seri No: 4 Tebliğ m.5, GK m.15/7). Pozisyon metninin ve notların yerine geçmez; örneklerde sayılmaması eşyayı dışlamaz.' : DISI_METNI(f)) + (izahnameVar && izahUyari ? ' ' + izahUyari : ''), ...(izahnameVar ? [izahBag, izahKap] : [])),
      grup('Emsal kararlar', 'Geçerli Türk BTB’si, şartları karşılanırsa gümrük idaresini yalnız hak sahibine karşı tarife pozisyonu yönünden bağlar (GK m.9). AB ve ABD kararları Türkiye’de bağlayıcı değildir.', emsalKap),
      grup('Eleme ve sonuç', '', nedenKap, alan('Neden bu kod?', deger)),
      eksik, kagit, dug, durum);
    b.tazele = () => { if (anahtarAl(b.tarih) !== anahtar) { ciz(); return; } onizle(); emsalleriCiz(); };
    emsalKap.append(el('p', 'Emsaller yükleniyor…', 'muted')); adaylarDegisti(); for (const a of adaylar) if (a.ham.length === 12) adayOku(a);
  }
  // Yazdırırken sayfada yalnız gerekçe kalır; sonraki dokunuşta eski hâline döner.
  function yazdir(kagit) {
    document.getElementById('gerekce-cikti')?.remove();
    const c = el('div'); c.id = 'gerekce-cikti'; c.append(...[...kagit.childNodes].map(n => n.cloneNode(true)));
    document.body.append(c); document.body.classList.add('gerekce-baski');
    const temizle = () => { document.body.classList.remove('gerekce-baski'); c.remove(); };
    window.print();
    setTimeout(() => document.addEventListener('pointerdown', temizle, { once: true }), 0);
  }
  const bugun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
  return {
    kod(d, tarih) {
      if (is?.d === d) { if (is.tarih !== tarih) { is.tarih = tarih; is.tazele?.(); } return; }
      is = { d, tarih, bugun, cizildi: false }; host.replaceChildren(el('p', 'Açınca hazırlanır.', 'muted'));
      if (kap.open) ciz();
    },
  };
}
