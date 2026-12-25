// Araştırma › Gerekçe sayfası: seçilen not, yorum kuralı ve emsalleri tek sayfada toplar. Kararı ve gerekçeyi memur yazar.
import { ayrim, basamaklar, gerekceKur, notAdaylari, yorumKurallari } from '../modules/gerekce.js';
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

export function gerekceKur_(kap, host, { agacYukle, fasilYukle, genelYukle, satirBul, kararDegisti }) {
  let is = null, tazele = 0, sonEsya = '';
  const yazilan = new Map(); // Koddan koda geçince yazılanlar kaybolmasın; sayfa yenilenince silinir.
  kap.addEventListener('toggle', () => { if (kap.open && is && !is.cizildi) ciz(); });

  async function ciz() {
    const b = is; b.cizildi = true;
    host.replaceChildren(el('p', 'Hazırlanıyor…', 'muted'));
    const f = b.d.slice(0, 2), [agac, fas, genel] = await Promise.all([agacYukle(f), fasilYukle(f), genelYukle()]).catch(() => []);
    if (is !== b) return;
    if (!agac || !genel) { b.cizildi = false; host.replaceChildren(el('p', 'Cetvel yüklenemedi. Bölümü kapatıp yeniden aç.', 'muted')); return; }
    const yol = basamaklar(agac.satirlar, b.d), kurallar = yorumKurallari(genel.genelKurallar);
    const secili = { not: new Map(), kural: new Set(['1', '6']), emsal: new Map() };
    const esya = Object.assign(el('textarea'), { rows: 2, maxLength: 600, id: 'g-esya', placeholder: 'Ne olduğu, neden yapıldığı, ne işe yaradığı' });
    const deger = Object.assign(el('textarea'), { rows: 3, maxLength: 1500, id: 'g-deger', placeholder: 'Eşyanın hangi özelliği bu koda götürüyor?' });
    const karsiKod = Object.assign(el('input'), { id: 'g-karsi', inputMode: 'numeric', maxLength: 20, placeholder: 'Karışabilecek 12 haneli kod' });
    const karsiNeden = Object.assign(el('textarea'), { rows: 2, maxLength: 1000, id: 'g-neden', placeholder: 'Bu kod neden uygun değil?' });
    const karsiBilgi = el('p', '', 'muted'), notKap = el('div', '', 'g-liste'), kuralKap = el('div', '', 'g-liste'), emsalKap = el('div', '', 'g-liste');
    const eksik = el('div', '', 'g-eksik'), kagit = el('article', '', 'g-kagit'), durum = el('div'); kagit.id = 'gerekce-kagit'; kagit.setAttribute('aria-label', 'Gerekçe sayfası önizlemesi'); durum.setAttribute('role', 'status');
    let karsi = null, karsiNo = 0;
    const eski = yazilan.get(b.d) ?? {};
    esya.value = eski.esya ?? sonEsya; deger.value = eski.deger ?? ''; karsiKod.value = eski.karsi ?? ''; karsiNeden.value = eski.neden ?? '';

    const kutu = (yazi, alt, acik, degis) => { const l = el('label', '', 'g-kutu'), c = el('input'), m = el('span'); c.type = 'checkbox'; c.checked = acik; c.onchange = () => { degis(c.checked); onizle(); }; m.append(el('strong', yazi), ' ', alt); l.append(c, m); return l; };
    const icerik = () => gerekceKur({ esya: esya.value, gtip: b.d, yol, deger: deger.value, notlar: [...secili.not.values()], kurallar: kurallar.filter(k => secili.kural.has(k.no)), emsaller: [...secili.emsal.values()], karsi: karsi ? [{ ...karsi, neden: karsiNeden.value }] : [], tarih: b.tarih });
    function onizle() {
      sonEsya = esya.value; yazilan.set(b.d, { esya: esya.value, deger: deger.value, karsi: karsiKod.value, neden: karsiNeden.value });
      const g = icerik();
      kagit.replaceChildren(el('h3', g.baslik), el('p', 'Tarih: ' + g.tarih), ...g.bolumler.flatMap(x => [el('h4', x.ad), ...x.satirlar.map(s => el('p', s))]));
      eksik.replaceChildren(...(g.eksik.length ? [el('strong', 'Eksik: '), g.eksik.join(' ')] : [])); eksik.hidden = !g.eksik.length;
    }
    function notlariCiz() {
      const bolum = genel.bolumler.find(x => x.fasillar.some(y => y.no === f)), pozlar = [...new Set([b.d.slice(0, 4), karsi?.gtip.slice(0, 4)].filter(Boolean))];
      const kaynak = [{ kaynak: 'Bölüm ' + bolum?.bolum + ' notu', satirlar: bolum?.notlar }, { kaynak: 'Fasıl ' + f + ' notu', satirlar: fas?.notlar }];
      if (karsi?.fas && karsi.gtip.slice(0, 2) !== f) kaynak.push({ kaynak: 'Fasıl ' + karsi.gtip.slice(0, 2) + ' notu', satirlar: karsi.fas.notlar });
      const l = notAdaylari(kaynak, kelimeler(esya.value + ' ' + yol.map(y => y.metin).join(' ')), pozlar);
      for (const [id, n] of secili.not) if (!l.some(x => x.id === id)) l.unshift(n);
      notKap.replaceChildren(...(l.length ? l.map(n => kutu(n.kaynak, n.metin, secili.not.has(n.id), a => a ? secili.not.set(n.id, n) : secili.not.delete(n.id))) : [el('p', 'Eşyayla veya bu pozisyonla örtüşen not bulunamadı. Notların tamamı yukarıda “Cetveldeki notlar” altında.', 'muted')]));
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
        const s = await satirBul(k), a = s && await agacYukle(k.slice(0, 2)), kf = s && await fasilYukle(k.slice(0, 2));
        if (benim !== karsiNo) return;
        if (a) { karsi = { gtip: k, ayrim: ayrim(yol, basamaklar(a.satirlar, k), k.slice(0, 2) === f), fas: kf }; karsiBilgi.textContent = karsi.ayrim.ortak ? 'Ayrıldıkları yer: “' + karsi.ayrim.secilen[0]?.metin + '” ile “' + karsi.ayrim.diger[0]?.metin + '”.' : 'Pozisyonları ayrı: “' + kisa(karsi.ayrim.diger[0]?.metin, 160) + '”.'; }
        else karsiBilgi.textContent = 'Bu GTİP 2026 cetvelinde yok.';
      } else if (k === b.d) karsiBilgi.textContent = 'Seçili kodun aynısı; karıştırılabilecek başka bir kod yaz.';
      notlariCiz(); emsalleriCiz(); onizle();
    }
    kuralKap.append(...kurallar.map(k => kutu('Kural ' + k.no, k.metin, secili.kural.has(k.no), a => a ? secili.kural.add(k.no) : secili.kural.delete(k.no))));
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
      grup('Eşya ve karar', '', alan('Eşyanın tanımı', esya), alan('Neden bu kod?', deger)),
      grup('Neden diğer kod değil?', '', alan('Karışabilecek GTİP', karsiKod), karsiBilgi, alan('Uygun olmamasının nedeni', karsiNeden)),
      grup('Bölüm ve fasıl notları', 'Eşya tanımıyla veya pozisyon numarasıyla örtüşenler. İlgili olanı işaretle.', notKap),
      grup('Genel yorum kuralları', 'Cetvelin resmî metni. 1 ve 6 önceden işaretli; uyguladığın kuralı seç.', kuralKap),
      grup('Emsal kararlar', 'Geçerli Türk BTB’si, şartları karşılanırsa gümrük idaresini yalnız hak sahibine karşı tarife pozisyonu yönünden bağlar (GK m.9). AB ve ABD kararları Türkiye’de bağlayıcı değildir.', emsalKap),
      eksik, kagit, dug, durum);
    b.tazele = () => { onizle(); emsalleriCiz(); };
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
