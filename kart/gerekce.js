// Araştırma › Gerekçe sayfası: Genel Yorum Kurallarının sırasını izler (1, gerekiyorsa 2–5, 6). Seçilen not, yorum kuralı ve emsalleri tek sayfada toplar. Kararı ve gerekçeyi memur yazar.
import { IZAHNAME_SONUC, KURAL1, acikKurallar, akisEksik, altAyrimlar, ayrim, basamaklar, gerekceKur, kuralSarti, notAdaylari, notKaynaklari, yorumKurallari } from '../modules/gerekce.js';
import { cetvelAnahtari, cetvelDonemi } from '../modules/cetvel-donemi.js';
import { IZAHNAME } from '../modules/izahname.js';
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

export function gerekceKur_(kap, host, { kararDegisti }) {
  let is = null, tazele = 0, cizNo = 0, sonEsya = '';
  const yazilan = new Map(); // Koddan koda geçince yazılanlar kaybolmasın; sayfa yenilenince silinir.
  kap.addEventListener('toggle', () => { if (kap.open && is && !is.cizildi) ciz(); });

  async function ciz() {
    const b = is, sira = ++cizNo, anahtar = cetvelAnahtari(b.tarih); b.cizildi = true;
    host.replaceChildren(el('p', 'Hazırlanıyor…', 'muted'));
    const f = b.d.slice(0, 2), cetvel = await cetvelDonemi(b.tarih, b.d);
    if (is !== b || sira !== cizNo) return;
    if (cetvelAnahtari(b.tarih) !== anahtar) return ciz();
    if (!cetvel.agac) { b.cizildi = false; b.tazele = () => { if (kap.open) ciz(); }; host.replaceChildren(el('p', cetvel.uyari.join(' ') + (cetvel.hata ? ' Bölümü kapatıp yeniden aç.' : ''), 'degisim')); return; }
    const yol = basamaklar(cetvel.agac.satirlar, b.d), kaynak = cetvel.genel?.kaynak;
    // Metni okunamayan yılda kural yalnız numarasıyla seçilir; başka yılın metni yazılmaz.
    const metinler = yorumKurallari(cetvel.genel?.genelKurallar), kurallar = metinler.length ? metinler : KURAL_NO.map(no => ({ no, metin: '' }));
    const secili = { not: new Map(), kural: new Set(), emsal: new Map() }, izahnameVar = IZAHNAME.fasillar.includes(f);
    const esya = Object.assign(el('textarea'), { rows: 2, maxLength: 600, id: 'g-esya', placeholder: 'Ne olduğu, neden yapıldığı, ne işe yaradığı, ölçüsü, gücü, bileşimi' });
    const deger = Object.assign(el('textarea'), { rows: 3, maxLength: 1500, id: 'g-deger', placeholder: 'Eşyanın hangi özelliği bu koda götürüyor?' });
    const karsiKod = Object.assign(el('input'), { id: 'g-karsi', inputMode: 'numeric', maxLength: 20, placeholder: 'Karışabilecek 12 haneli kod' });
    const karsiNeden = Object.assign(el('textarea'), { rows: 2, maxLength: 1000, id: 'g-neden', placeholder: 'Bu kod neden uygun değil?' });
    const karsiBilgi = el('p', '', 'muted'), notKap = el('div', '', 'g-liste'), tumNot = el('details', '', 'g-tumnot'), pozKap = el('dl', '', 'g-poz'), sonucKap = el('fieldset', '', 'g-secim'), izahKap = el('fieldset', '', 'g-secim'), kuralKap = el('div', '', 'g-liste'), emsalKap = el('div', '', 'g-liste');
    const eksik = el('div', '', 'g-eksik'), kagit = el('article', '', 'g-kagit'), durum = el('div'); kagit.id = 'gerekce-kagit'; kagit.setAttribute('aria-label', 'Gerekçe sayfası önizlemesi'); durum.setAttribute('role', 'status');
    let karsi = null, karsiNo = 0;
    const eski = yazilan.get(b.d) ?? {};
    // İşaretler yalnız aynı cetvelde korunur: başka yılın metni okunmuş sayılmaz.
    const akis = { sonuc: '', notlar: false, alt: false, izahname: '', ...(eski.anahtar === anahtar ? eski.akis : {}) };
    if (eski.anahtar === anahtar) for (const no of eski.kural ?? []) secili.kural.add(no);
    let notKarsi = eski.anahtar === anahtar ? rakam(eski.karsi).slice(0, 4) : null;
    esya.value = eski.esya ?? sonEsya; deger.value = eski.deger ?? ''; karsiKod.value = eski.karsi ?? ''; karsiNeden.value = eski.neden ?? '';

    const kutu = (yazi, alt, acik, degis) => { const l = el('label', '', 'g-kutu'), c = el('input'), m = el('span'); c.type = 'checkbox'; c.checked = acik; c.onchange = () => { degis(c.checked); onizle(); }; m.append(el('strong', yazi), ' ', alt); l.append(c, m); return l; };
    const secim = (kap_, ad, baslik, liste, deger_, degis) => kap_.replaceChildren(el('legend', baslik), ...liste.map(x => { const l = el('label', '', 'g-kutu'), c = el('input'); c.type = 'radio'; c.name = ad; c.value = x.id; c.checked = x.id === deger_; c.onchange = () => { degis(x.id); onizle(); }; l.append(c, el('span', x.ad)); return l; }));
    const seciliNo = () => { const acik = acikKurallar(akis.sonuc); return kurallar.map(k => k.no).filter(no => no === '1' ? akis.notlar : no === '6' ? akis.alt : secili.kural.has(no) && acik.includes(no)); };
    const cetvelAdi = cetvel.yil + ' Türk Gümrük Tarife Cetveli' + (kaynak ? ' (' + kaynak.karar + ', RG ' + kaynak.rg + ')' : '') + '.' + (cetvel.uyari.length ? ' ' + cetvel.uyari.join(' ') : '');
    const icerik = () => gerekceKur({ cetvel: cetvelAdi, izahname: IZAHNAME_SONUC.filter(x => izahnameVar && x.id === akis.izahname).map(x => IZAHNAME.ad + ', ' + IZAHNAME.rg + ': ' + x.metin).join(''), esya: esya.value, gtip: b.d, yol, deger: deger.value, notlar: [...secili.not.values()], kurallar: kurallar.filter(k => seciliNo().includes(k.no)), emsaller: [...secili.emsal.values()], karsi: karsi ? [{ ...karsi, neden: karsiNeden.value }] : [], tarih: b.tarih });
    function onizle() {
      if (sira !== cizNo) return;
      sonEsya = esya.value; yazilan.set(b.d, { esya: esya.value, deger: deger.value, karsi: karsiKod.value, neden: karsiNeden.value, anahtar, akis: { ...akis }, kural: [...secili.kural] });
      const g = icerik(); g.eksik.push(...akisEksik(akis, { secili: seciliNo(), gtip: b.d, karsi: karsi?.gtip, izahnameVar, altVar: altlar.length > 0 || !yol.length }));
      kagit.replaceChildren(el('h3', g.baslik), el('p', 'Tarih: ' + g.tarih), ...g.bolumler.flatMap(x => [el('h4', x.ad), ...x.satirlar.map(s => el('p', s))]));
      eksik.replaceChildren(...(g.eksik.length ? [el('strong', 'Eksik:'), (() => { const u = el('ul'); u.append(...g.eksik.map(x => el('li', x))); return u; })()] : [])); eksik.hidden = !g.eksik.length;
    }
    function notlariCiz() {
      const pozlar = [...new Set([b.d.slice(0, 4), karsi?.gtip.slice(0, 4)].filter(Boolean))];
      // Karşı adayın bölüm ve fasıl notları da okunur; ortak bölümün notu bir kez yazılır.
      const notlar = notKaynaklari(cetvel, b.d);
      if (karsi) notlar.push(...notKaynaklari(karsi.cetvel, karsi.gtip).filter(x => !notlar.some(y => y.kaynak === x.kaynak)));
      const notKutu = n => kutu(n.kaynak, n.metin, secili.not.has(n.id), a => { a ? secili.not.set(n.id, n) : secili.not.delete(n.id); for (const c of host.querySelectorAll('[data-not="' + CSS.escape(n.id) + '"] input')) c.checked = a; });
      const isaretle = n => { const k = notKutu(n); k.dataset.not = n.id; return k; };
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
          const fs = [...new Set([f, karsi?.gtip.slice(0, 2)].filter(Boolean))].filter(x => Object.keys(idx.kodlar).some(k => k.startsWith(x)));
          return btbBenzer((await Promise.all(fs.map(btbFasilYukle))).flat(), q, b.d, 6).filter(x => x.tarih <= b.tarih);
        }).catch(() => null),
        ebtiKayitlari(b.d).catch(() => null), crossYukle().then(x => crossEsle(x, b.d)).catch(() => null)]);
      if (benim !== tazele || is !== b) return;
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
    async function karsiOku() {
      const k = rakam(karsiKod.value), benim = ++karsiNo; karsi = null; karsiBilgi.textContent = '';
      if (k.length === 12 && k !== b.d) {
        const kc = await cetvelDonemi(b.tarih, k), ky = kc.agac ? basamaklar(kc.agac.satirlar, k) : [];
        if (benim !== karsiNo || is !== b) return;
        if (ky.length) { karsi = { gtip: k, yol: ky, cetvel: kc, ayrim: ayrim(yol, ky, k.slice(0, 2) === f) }; karsiBilgi.textContent = karsi.ayrim.ortak ? 'Ayrıldıkları yer: “' + karsi.ayrim.secilen[0]?.metin + '” ile “' + karsi.ayrim.diger[0]?.metin + '”.' : 'Pozisyonları ayrı: “' + kisa(karsi.ayrim.diger[0]?.metin, 160) + '”.'; const u = kc.uyari.filter(x => !cetvel.uyari.includes(x)); if (u.length) karsiBilgi.textContent += ' ' + u.join(' '); }
        else karsiBilgi.textContent = kc.agac ? 'Bu GTİP ' + kc.yil + ' cetvelinde yok.' : kc.uyari.join(' ');
      } else if (k === b.d) karsiBilgi.textContent = 'Seçili kodun aynısı; karıştırılabilecek başka bir kod yaz.';
      // Karşı pozisyon değişince onun metni ve notları da okunmalı: Kural 1 onayı kalkar.
      const kp = karsi?.gtip.slice(0, 4) ?? '';
      if (notKarsi !== null && notKarsi !== kp && kp && kp !== b.d.slice(0, 4)) akis.notlar = false;
      notKarsi = kp;
      pozCiz(); notlariCiz(); emsalleriCiz(); onizle();
    }
    const onay1 = el('div'), onay6 = el('div'), kural = no => kurallar.find(k => k.no === no);
    function pozCiz() {
      karsiBag.hidden = !karsi; if (karsi) karsiBag.href = '?' + new URLSearchParams({ gtip: karsi.gtip, tarih: b.tarih }) + '#izahname-bolum';
      const satir = (ad, y) => [el('dt', ad + ' ' + (y?.[0]?.kod ? y[0].kod.slice(0, 2) + '.' + y[0].kod.slice(2, 4) : '')), el('dd', y?.[0]?.metin ?? cetvel.yil + ' ağacında bulunamadı; doğrulanmadı.')];
      pozKap.replaceChildren(...satir('Seçilen', yol), ...(karsi && karsi.gtip.slice(0, 4) !== b.d.slice(0, 4) ? satir('Öbür aday', karsi.yol) : []));
      onay1.replaceChildren(kutu('Kontrol ettim:', [cetvel, karsi?.cetvel].every(c => !c || (c.fas && c.genel?.genelKurallar)) ? 'pozisyon metnini ve ilgili bölüm ile fasıl notlarını eşyayla karşılaştırdım.' : 'pozisyon metnini ve notları Resmî Gazete’deki cetvelden okuyup eşyayla karşılaştırdım.', akis.notlar, a => { akis.notlar = a; }));
    }
    function kurallariCiz() {
      const acik = acikKurallar(akis.sonuc);
      kuralKap.replaceChildren(...kurallar.filter(k => acik.includes(k.no)).map(k => kutu('Kural ' + k.no, (kuralSarti[k.no] ? '(' + kuralSarti[k.no] + ') ' : '') + k.metin, secili.kural.has(k.no), a => a ? secili.kural.add(k.no) : secili.kural.delete(k.no))));
    }
    secim(sonucKap, 'g-sonuc', 'Pozisyon metni ve notlar nereye götürüyor?', KURAL1, akis.sonuc, id => { akis.sonuc = id; kurallariCiz(); });
    secim(izahKap, 'g-izah', 'Pozisyon açıklaması ne diyor?', IZAHNAME_SONUC, akis.izahname, id => { akis.izahname = id; });
    kurallariCiz();
    const altlar = altAyrimlar(cetvel.agac.satirlar, b.d), altKap = el('ol', '', 'g-alt');
    for (const a of altlar) {
      const li = el('li'); li.append(el('strong', a.metin));
      if (a.diger.length) { const d = el('details'), ul = el('ul'); d.append(el('summary', 'Aynı düzeydeki ' + a.diger.length + ' seçenek'), ul); ul.append(...a.diger.map(x => el('li', (x.kod ? (x.kod.length === 12 ? noktali(x.kod) : x.kod) + ' ' : '') + x.metin))); li.append(d); }
      else li.append(el('span', ' · aynı düzeyde başka seçenek yok', 'muted'));
      altKap.append(li);
    }
    if (altlar.length || !yol.length) onay6.append(kutu('Karşılaştırdım:', 'her düzeyde altpozisyon metinleri ve ilgili notlar bu kodu gösteriyor.', akis.alt, a => { akis.alt = a; }));
    const resmi = no => { const d = el('details', '', 'g-kuralmetni'); d.append(el('summary', 'Kuralın resmî metni'), el('p', kural(no)?.metin || cetvel.yil + ' metni sitede yok; doğrulanmadı.')); return d; };
    const izahBag = el('p'), bag = (yazi, href) => Object.assign(el('a', yazi), { href });
    izahBag.append(bag('Seçilen kodun izahnamesi', '#izahname-bolum'));
    const karsiBag = bag('Öbür adayın izahnamesi', '#'); karsiBag.target = '_blank'; karsiBag.rel = 'noopener'; izahBag.append(' ', karsiBag);
    const izahNot = b.tarih < '2022-03-29' ? ' Bu izahname 29.03.2022’de yayımlandı; seçili tarih için doğrulanmadı.' : '';
    esya.oninput = deger.oninput = karsiNeden.oninput = onizle; esya.onchange = () => { notlariCiz(); emsalleriCiz(); }; karsiKod.onchange = karsiOku;

    const dug = el('div', '', 'buttons'), yaz = el('button', 'Yazdır / PDF kaydet', 'primary'), kopya = el('button', 'Metni kopyala'), sakla = el('button', 'Kararlarıma ekle'); yaz.type = kopya.type = sakla.type = 'button';
    yaz.onclick = () => yazdir(kagit);
    kopya.onclick = async () => { try { await navigator.clipboard.writeText(icerik().metin); durum.textContent = 'Metin kopyalandı.'; } catch { durum.textContent = 'Kopyalanamadı; metni elle seç.'; } };
    const saklaIs = onayli => {
      try {
        const c = onayli ? [] : celisenKararlar(esya.value, b.d, kararlar());
        if (c.length) { const k = celiskiKutusu(c, () => saklaIs(true), () => durum.replaceChildren()); durum.replaceChildren(k); k.focus(); return; }
        kararEkle({ ad: esya.value, gtip: b.d, neden: deger.value, tarih: b.bugun }); durum.textContent = 'Kararlarıma eklendi.'; kararDegisti();
      } catch (e) { durum.textContent = e.message; }
    };
    sakla.onclick = () => saklaIs(false);
    dug.append(yaz, kopya, sakla);
    const grup = (ad, not, ...x) => { const s = el('section', '', 'g-grup'); s.append(el('h3', ad)); if (not) s.append(el('p', not, 'muted')); s.append(...x); return s; };
    host.replaceChildren(el('p', 'Kararı sen verirsin. Seçtiklerin aşağıdaki sayfaya yazılır; yazdıkların bu cihazdan çıkmaz ve sayfa yenilenince silinir. Kişi ve dosya bilgisi yazma.', 'muted'),
      ...cetvel.uyari.map(u => el('p', u, 'degisim')),
      grup('Eşyanın teknik özellikleri', '', alan('Eşyanın tanımı', esya)),
      grup('Kural 1 · Pozisyon metni ve notlar', 'Başlıklar yalnız yol gösterir. Karışabilecek başka kod varsa yaz; onun metni ve notları da gelir.', resmi('1'), alan('Karışabilecek GTİP', karsiKod), karsiBilgi, pozKap, el('strong', 'Eşya tanımıyla veya pozisyonla örtüşen notlar'), notKap, tumNot, onay1, sonucKap),
      grup('Kural 2–5 · Gerekiyorsa', 'Kural 1’in sonucuna göre açılır. Kural 5 yalnız mahfaza ve ambalaj içindir.', kuralKap),
      grup('Kural 6 · Altpozisyonlar', 'Yalnız aynı düzeydekiler karşılaştırılır. Verginin eşit olması bu adımı kaldırmaz.', resmi('6'), altlar.length ? altKap : el('p', yol.length ? 'Pozisyonun altında ayrım yok.' : cetvel.yil + ' ağacında bu kodun basamakları yok; doğrulanmadı.', 'muted'), onay6),
      grup('İzahnameyle teyit', izahnameVar ? 'İzahname destekleyicidir. Örneklerde sayılmaması eşyayı dışlamaz.' + izahNot : 'İzahnamede ' + f + '. fasıl için pozisyon açıklaması yok. Bu, eşyayı dışlamaz.', ...(izahnameVar ? [izahBag, izahKap] : [])),
      grup('Emsal kararlar', 'Geçerli Türk BTB’si, şartları karşılanırsa gümrük idaresini yalnız hak sahibine karşı tarife pozisyonu yönünden bağlar (GK m.9). AB ve ABD kararları Türkiye’de bağlayıcı değildir.', emsalKap),
      grup('Eleme ve sonuç', '', alan('Öbür kodun uygun olmamasının nedeni', karsiNeden), alan('Neden bu kod?', deger)),
      eksik, kagit, dug, durum);
    b.tazele = () => { if (cetvelAnahtari(b.tarih) !== anahtar) { ciz(); return; } onizle(); emsalleriCiz(); };
    emsalKap.append(el('p', 'Emsaller yükleniyor…', 'muted')); karsiOku();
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
