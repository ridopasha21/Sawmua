import { atikKoduPaneli } from './atik-kodu.js';
import { vergiHaddi, sartliHadTavani, HAD_KANUN, HAD_TAVAN_DAYANAK } from '../modules/vergi-haddi.js';
import { dayanakKodu, vergiDayanaklari, vergiDayanagiPanel, vergiKunyeOzeti } from '../modules/vergi-dayanagi.js?v=dogrudan-kunye';
import { adaGoreAra, cetvelIndeksi } from '../modules/gtip-ad-arama.js';
import { kodOku, kodlaAra } from '../modules/tarife-calisma.js';
import { hizliOtvPanel, ozelListePanel } from '../modules/hizli-otv.js';
import { komsular, vergiOzeti, oranImzasi, takipFarki, yaziTazele, guncellik, noktali, agacYolu } from '../modules/gtip-karti.js';
import { onlemVerisi, onlemOzeti, onlemFarki, onlemBaslat, goruldu, koddanCikti, ONLEM_ADLARI } from '../modules/takip.js';
import { agacKod, agacListesi } from '../modules/tarife-agaci.js';
import { vergiKisa } from '../modules/sorf.js?v=474-haddi-2027';
import { CETVEL } from '../data/cetvel.js';
import { cetvelBul, donemBul, kodGecerli, gvUlkeleriYukle, igvUlkeleriYukle } from '../modules/donem.js';
import { ozgulMetni } from '../modules/ozgul-gv.js';
import { GRUP_ADLARI, ulkeBul, menseOrani, menseIgv, kosulluUyarilar, dtoMetni, gtsDisiMetni, secenekMetni, tablodaGecerli, aralikDisiMetni } from '../modules/mense.js';
import { gozetimYukle } from '../modules/gozetim.js';
import { vergiKapsamNotu } from '../modules/veri-kapsami.js';
import { KKDF, kosulluYukle, vergiOnlemCiz } from '../modules/vergi-onlem.js';
import { saptirmaRiski, ihtisasYukle } from '../modules/saptirma.js';
import { tpsaYukle } from '../modules/tpsa.js';
import { ugdYukle } from '../modules/urun-guvenligi.js';
import { btbIndexYukle, btbKod, btbTaramaNotu, resimUrl, noktali as btbNoktali } from '../modules/btb.js';
import { btbYurtdisiKur } from '../modules/btb-yurtdisi.js?v=cross';
import { taricUrl } from '../modules/taric.js';
import { kkdfRozeti } from '../modules/kkdf.js';
import { payMetni } from '../modules/tarim-payi.js';
import { gozetimCiz } from '../modules/gozetim-gorunum.js';
import { BELGELER } from '../data/mevzuat.js';
import { atifAcici, atifliMetin, atifVarMi, metinAnahtari } from '../modules/madde-metni.js';
import { REHBERLER } from '../data/rehberler.js';
import { menseSecimKur, menseEtiketi } from './mense-secim.js';
import { ulkeKarsilastirma } from './ulke-karsilastirma.js';
import { soruKur } from './soru.js';
import { kararKur } from './kararlar.js';
import { gerekceKur_ } from './gerekce.js';
import { ara as mevzuatAra, parca } from '../modules/mevzuat-search.js';
import { kullanilmisYukle } from '../modules/kullanilmis.js';
import { kullanilmisSorgu, listeOzeti } from '../modules/kullanilmis-rehber.js';
import { kullanilmisAc } from '../modules/kullanilmis-panel.js';
import { PETROL_KODLARI, petrolSorgu } from '../modules/petrol.js';
import { petrolAc, petrolPanel } from '../modules/petrol-panel.js';
import { IZAHNAME, izahnameBul, izahnameGenelleri, izahnameSayfaUrl, parcala, sayfaAraligi } from '../modules/izahname.js';

const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const dis = (text, href) => Object.assign(el('a', text), { href, target: '_blank', rel: 'noopener noreferrer' });
const bugun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
const tr = s => s.split('-').reverse().join('.');
const tarifeVeri = new URL('../data/tarife/', import.meta.url);

let genel = null, idx = null, satirlar = null, kodlar = null, aktif = null;
const gumrukVeri = new URL('../data/gumruk/', import.meta.url);
const yukle = ad => fetch(new URL(ad, gumrukVeri)).then(r => { if (!r.ok) throw new Error(ad); return r.json(); });
const fasillar = new Map();
const genelYukle = async () => genel ??= await fetch(new URL('genel.json', tarifeVeri)).then(r => r.json());
const fasilYukle = no => fasillar.get(no) ?? fasillar.set(no, fetch(new URL('fasil/' + no + '.json', tarifeVeri)).then(r => r.ok ? r.json() : null).catch(() => null)).get(no);
async function cetvel() {
  if (!idx) { idx = await cetvelIndeksi(); satirlar = idx.map(x => x.r); kodlar = satirlar.map(r => r[0]).filter(c => /^\d{12}$/.test(c)).sort(); }
  return satirlar;
}

// Takip listesi yalnız bu tarayıcıda tutulur (kişisel veya dosya bilgisi içermez).
const TAKIP = 'sawmua-takip-v1';
const takipOku = () => { try { return JSON.parse(localStorage.getItem(TAKIP)) ?? {}; } catch { return {}; } };
const takipYaz = v => { try { localStorage.setItem(TAKIP, JSON.stringify(v)); return true; } catch { return false; } };

const DUZEYLER = [['Fasıl', 0, 2], ['Pozisyon', 2, 4], ['Alt pozisyon', 4, 6], ['Kombine Nomenklatür', 6, 8], ['Türkiye', 8, 12]];

function notKutusu(baslik, liste) {
  const d = el('details'), box = el('div', '', 'notlar');
  for (const p of liste) box.append(el('p', p, /^(alt pozisyon|tali fas|bölüm|ek) not/i.test(p) ? 'ara-baslik' : ''));
  d.append(el('summary', baslik), box);
  return d;
}

// Yalnız cetvelde ayrı başlık olarak yazılan notları ayır; metinden GTİP eşleşmesi çıkarma.
function fasilNotGruplari(fasil) {
  const gruplar = [{ baslik: 'Fasıl ' + fasil.fasil + ' notları', satirlar: [] }];
  for (const metin of fasil.notlar) {
    const baslik = /^(alt pozisyon|ek|tali fas[ıi]l)\s+not(?:lar(?:ı)?|u)?\s*[.:]?$/iu.exec(metin.trim());
    if (baslik) gruplar.push({ baslik: metin.trim().replace(/[.:]$/, ''), satirlar: [] });
    else gruplar.at(-1).satirlar.push(metin);
  }
  return gruplar.filter(g => g.satirlar.length);
}

// Tarife izahnamesi: pozisyonun açıklaması açık, faslın genel açıklamaları katlı gelir.
const izahnameler = new Map();
const izahnameYukle = no => izahnameler.get(no) ?? izahnameler.set(no, fetch(new URL('izahname' + no + '.json', tarifeVeri)).then(r => { if (!r.ok) throw new Error(no); return r.json(); }).catch(() => { izahnameler.delete(no); return null; })).get(no);
function izahnameMetni(satirlar) {
  const box = el('div', '', 'notlar izahname-metin'), s = sayfaAraligi(satirlar), kaynak = el('p', '', 'kaynak');
  for (const [, duzey, metin] of satirlar) {
    const p = el('p', '', duzey === 'b' ? 'ara-baslik' : duzey ? 'girinti-' + duzey : '');
    p.append(...parcala(metin).map(x => x.koyu ? el('strong', x.yazi) : x.yazi));
    box.append(p);
  }
  kaynak.append(dis('Resmî Gazete’deki aslı, ' + s.metin + ' (PDF, ' + IZAHNAME.boyut + ')', izahnameSayfaUrl(s.ilk)));
  return [box, kaynak];
}
let izahnameHazir = null;
async function izahnameCiz(d) {
  const kap = $('izahname'), no = d.slice(0, 2);
  if (!IZAHNAME.fasillar.includes(no)) {
    const p = el('p', 'Tarife izahnamesinde ' + no + '. fasıl için pozisyon açıklaması bulunmuyor. ', 'muted');
    p.append(dis('Resmî Gazete’deki aslı (PDF, ' + IZAHNAME.boyut + ')', IZAHNAME.pdf));
    kap.replaceChildren(p); return;
  }
  kap.replaceChildren(el('p', 'İzahname yükleniyor…', 'muted'));
  const veri = await izahnameYukle('/' + no);
  if (aktif !== d) return;
  if (!veri) { kap.replaceChildren(el('p', 'İzahname yüklenemedi. Sayfayı yenileyip yeniden dene.', 'muted')); return; }
  const kutular = izahnameBul(veri, d).map(b => {
    const det = el('details');
    det.open = b.tur === 'pozisyon';
    det.append(el('summary', b.baslik), ...izahnameMetni(b.satirlar));
    return det;
  });
  for (const g of izahnameGenelleri(d)) {
    const det = el('details'), bekle = el('p', 'Yükleniyor…', 'muted');
    det.append(el('summary', g.baslik), bekle);
    det.addEventListener('toggle', async () => {
      if (!det.open || !bekle.isConnected) return;
      const satirlar = await izahnameYukle('-genel/' + g.dosya);
      if (!satirlar) bekle.textContent = 'Yüklenemedi. Kapatıp yeniden aç.';
      else if (bekle.isConnected) bekle.replaceWith(...izahnameMetni(satirlar));
    });
    kutular.push(det);
  }
  kap.replaceChildren(...kutular, el('p', IZAHNAME.ad + ', ' + IZAHNAME.rg + '. Metin asıl sayfalarla karşılaştırıldı (' + IZAHNAME.kontrol + '); asıldaki yazım yanlışları düzeltilmedi.', 'kaynak'));
}

function vergiSatiri(tur, v) {
  const dt = el('dt', tur), dd = el('dd', '', 'vergi vergi-' + v.durum);
  const deger = v.durum === 'oran' || v.ozgul || v.iii ? v.metin : v.durum === 'uygulanmaz' ? 'Uygulanmaz' : v.durum === 'secim' ? 'Seçim gerekir' : v.durum === 'ozel' ? 'Özel hesap' : 'Kayıt yok';
  dd.append(el('span', deger, 'vergi-deger num'));
  const ac = el('div', '', 'vergi-aciklama');
  if (v.durum === 'secim') {
    const ul = el('ul', '', 'secenekler');
    for (const s of v.secenekler) ul.append(el('li', s.label + ' · %' + s.percent.replace('.', ',')));
    ac.append(el('p', v.aciklama), ul);
  } else if (v.aciklama) { const p = el('p'); p.append(atifliMetin(v.aciklama)); ac.append(p); }
  if (v.dayanak) {
    // Dayanakta madde atfı varsa madde dokununca açılır; kaynak bağlantısı ayrıca durur.
    const p = el('p', '', 'kaynak');
    if (atifVarMi(v.dayanak)) { p.append(atifliMetin(v.dayanak)); if (v.kaynak) p.append(' · ', dis('kaynak', v.kaynak)); }
    else p.append(v.kaynak ? dis(v.dayanak, v.kaynak) : v.dayanak);
    if (v.sure) p.append(el('span', ' · ' + v.sure)); ac.append(p);
  }
  for (const f of v.dipnotlar ?? []) ac.append(el('p', 'Dipnot ' + f.no + ': ' + f.metin, 'dipnot'));
  dd.append(ac);
  if (tur === 'ÖTV' && v.ozelSatirlar?.length) dd.append(hizliOtvPanel(v.ozelSatirlar, v.ithalNotu));
  else if (tur === 'ÖTV' && v.ozelListe) dd.append(ozelListePanel(v.ozelListe));
  else if (tur === 'ÖTV' && v.hesapYok) dd.append(el('p', (v.hesapYok.endsWith('ÖTV uygulanmaz.') ? '' : 'Bu kodda ÖTV hesabı yapılamıyor. ') + v.hesapYok, 'hizli-otv-yok'));
  return [dt, dd];
}

let istenen = '', kartSirasi = 0;
async function kartGoster(gtip, { gecmis = true } = {}) {
  const d = String(gtip).replace(/\D/g, ''); istenen = d;
  const sira = ++kartSirasi, gecerli = () => sira === kartSirasi;
  await cetvel(); await genelYukle();
  if (!gecerli()) return;
  const tarih = $('tarih').value || bugun;
  const guncel = satirlar.find(r => r[0] === d);
  let satir = guncel, eski = null;
  // Aynı kodun adı, birimi veya üst başlığı da iki cetvel arasında değişebilir.
  if (d.length === 12 && (!guncel || (tarih.startsWith('2026-') && kodGecerli(d, tarih)))) {
    eski = await eskiDonemKaydi(d, tarih).catch(() => null);
    if (!gecerli()) return;
    if (eski && (!guncel || eski.agac)) satir = eski.satir;
  }
  $('eski-donem').hidden = !eski || !!guncel;
  if (!satir || d.length !== 12) {
    aktif = '';
    $('bos').hidden = false; $('icerik').hidden = true; kodKisayollari(false);
    const metin = $('bos').querySelector('p');
    metin.textContent = d ? noktaliGuvenli(d) + ' ' + CETVEL.yil + ' cetvelinde yok. Kodu kontrol et veya eşya adıyla ara.' : '';
    $('bos-degisim').hidden = true;
    if (d.length === 12) kaldirilanKod(d, metin);
    return;
  }
  if (gecmis && aktif !== d && gorunenBolum !== 'tum-bilgiler' && !kodBolumleri.has(gorunenBolum)) {
    gorunenBolum = 'ozet';
    if (location.hash && location.hash !== '#ozet') history.replaceState(null, '', location.pathname + location.search + '#ozet');
  }
  aktif = d;
  if (!$('agac-arama').hidden && !d.startsWith(agacAramaOnek)) agacAramaTemizle();
  agacAramaIsaretle(d);
  const fas = eski?.fas ?? await fasilYukle(d.slice(0, 2));
  if (!gecerli()) return;
  const fasil = eski && fas ? { ...fas, tanimlar: { ...fas.tanimlar, ...eski.tanimlar } } : fas;
  const k = kodOku(d, { genel: eski?.genel ?? genel, fasil, satir });
  if (eski && !guncel) $('eski-donem').textContent = noktali(d) + ' ' + CETVEL.yil + ' cetvelinde yok. ' + tr(tarih) + ' tarihli işlem için ' + eski.yil + ' cetvelindeki kaydıyla gösteriliyor; vergi ve önlemler bu tarihe göre.'
    + (eski.eskiSatir ? ' Tanım, 11507 öncesi cetvelin karşılaştırma arşivinden; soldaki tam ağaç 2026 yıl sonuna aittir.' : '');
  // BTB bağlantısında ağacın çizilmesini beklerken özet görünmesin.
  if (!gecmis && location.hash === '#btb-kap') gorunenBolum = 'btb-kap';
  $('bos').hidden = true; $('icerik').hidden = false; kodKisayollari(true);

  // Kod şeridi: her hane grubunun cetveldeki düzeyi ve metni.
  const serit = $('kod-serit'); serit.replaceChildren();
  DUZEYLER.forEach(([ad, a, b], i) => {
    const parca = el('span', '', 'kod-parca kod-d' + i), metin = k.duzeyler[i]?.metin ?? 'Bu düzey için ayrı satır yok';
    parca.title = ad + ': ' + metin;
    parca.append(el('span', i<3?k.duzeyler[i].hane:d.slice(a, b), 'kod-hane num'), el('span', ad, 'kod-duzey'));
    serit.append(parca);
  });
  $('tanim').textContent = satir[1];
  $('ust').textContent = [k.bolum ? 'Bölüm ' + k.bolum.no : null, 'Fasıl ' + d.slice(0, 2) + (fas?.baslik ? ': ' + fas.baslik : ''), satir[2] || null].filter(Boolean).join(' · ');

  kodDegisimi(d);

  // Görsel tanıtım: yalnız hazır anlatımı olan kodda küçük kart. Modül yüklenemezse sayfa etkilenmez.
  $('tanitim-kart').replaceChildren();
  import('../tanitim/kart.js').then(m => { if (aktif === d) $('tanitim-kart').replaceChildren(...[m.tanitimKarti(d)].filter(Boolean)); }).catch(() => {});

  const { onceki, sonraki } = komsular(kodlar, d);
  for (const [id, kod, yon] of [['onceki', onceki, '‹ '], ['sonraki', sonraki, '']]) {
    const a = $(id); a.hidden = !kod;
    if (kod) { a.textContent = id === 'onceki' ? yon + noktali(kod) : noktali(kod) + ' ›'; a.href = '?gtip=' + kod; a.onclick = e => { e.preventDefault(); kartGoster(kod); }; }
  }

  const kontrolParametre = new URLSearchParams({ gtip: d, tarih });
  $('gtip-muayene-kontrol').href = '../muayene-kontrol/?' + kontrolParametre;
  if ($('mense').value) kontrolParametre.set('mense', $('mense').value);
  $('gtip-tarih-karsilastir').href = '../karsilastir-tarih/?' + kontrolParametre;
  // Adres ağaç çizilmeden yazılır: hemen başka sayfaya geçilirse geri dönünce seçilen tarih kaybolmaz.
  if (gecmis) history.replaceState(null, '', '?gtip=' + d + (tarih !== bugun ? '&tarih=' + tarih : '') + ($('mense').value ? '&mense=' + encodeURIComponent($('mense').value) : '') + location.hash);

  const ozet = vergiOzeti(d, tarih);
  const mense = $('mense').value;
  $('vergi-not').textContent = (mense ? 'Menşe: ' + menseEtiketi(mense) + ' · GV ve İGV için varsa tercih şartlarını kontrol et' : 'Diğer Ülkeler sütunu')
    + ' · vergiye esas tarih ' + tr(tarih) + '. Kayıt yoksa vergi sıfır sayılmaz.';
  const kapsam = vergiKapsamNotu(tarih);
  $('kapsam-uyari').textContent = kapsam; $('kapsam-uyari').hidden = !kapsam;
  $('vergiler').replaceChildren(...Object.entries(ozet).flatMap(([t, v]) => {
    const [dt, dd] = vergiSatiri(t, v);
    if (mense && /^(GV|İGV)(?:\s|$)/.test(t)) {
      const varsayilan = el('details', '', 'muted'), deger = dd.querySelector('.vergi-deger');
      varsayilan.append(el('summary', 'Diğer Ülkeler: ' + deger.textContent), dd.querySelector('.vergi-aciklama'));
      dd.append(varsayilan);
      menseDegeri(dd, 'Yükleniyor…', 'yok');
    }
    return [dt, dd];
  }));
  const had = vergiHaddi(d, tarih), hadBolum = $('vergi-haddi');
  const h = el('p', ''), b = el('strong', '474 vergi haddi: ' + had.metin);
  h.append(b);
  hadBolum.replaceChildren(h, el('p', 'Bu had ayrı bir vergi değildir; ödenecek vergi tutarına eklenmez.', 'muted'));
  if (had.durum === 'var') {
    const kaynak = el('a', had.karar + ' sayılı Karar · RG ' + had.rg);
    kaynak.href = had.kaynak; kaynak.target = '_blank'; kaynak.rel = 'noopener noreferrer';
    const kanun = el('a', '474 sayılı Kanun m.2'); kanun.href = HAD_KANUN; kanun.target = '_blank'; kanun.rel = 'noopener noreferrer';
    hadBolum.append(kaynak, el('span', ' · '), kanun);
    const deger = sartliHadTavani(had);
    if (deger !== null) {
      const tavan = el('p', '3351 sayılı Karar kapsamına giren II ve III sayılı liste eşyası için GV + İGV oranı üst sınırı: %' + deger + '. ', 'muted');
      const dayanak = el('a', '3351 m.2/3'); dayanak.href = HAD_TAVAN_DAYANAK; dayanak.target = '_blank'; dayanak.rel = 'noopener noreferrer';
      tavan.append(dayanak); hadBolum.append(tavan);
    } else {
      hadBolum.append(el('p', 'Bu yılın GV + İGV üst sınırı doğrulanmadı.', 'muted'));
    }
  }
  ekBilgiler(d, tarih, mense, gecerli);
  menseHazirla(d);
  $('ozet-belge').textContent = 'Listeler yükleniyor…';
  $('ozet-onlem').textContent = 'Listeler yükleniyor…';
  const gozetimIstek = gozetimGoster(d, tarih, gecerli);
  // Sağ üst: vergiler; sağ alt: gerekli belgeler ve izinler, sonra gözetim ve diğer önlemler.
  const ortak = { atla: ['emy', 'askiya', 'nihai', 'btb'], mense, gecerli };
  vergiOnlemCiz($('diger-vergiler'), d, tarih, { ...ortak, bolumler: [['vergi', 'Diğer vergi ve yükümlülükler']], dipnot: false });
  // Petrol arama ve üretimi: yalnız ilgili kodda bir kapalı satır; diğer kodlarda hiçbir şey eklenmez.
  document.querySelector('#diger-vergiler + .ptr-panel')?.remove();
  const petrol = petrolPanel(d, tarih); if (petrol) $('diger-vergiler').after(petrol);
  const dayanak = vergiDayanagiPanel(vergiDayanaklari(d, tarih));
  const dayanakYeri = $('vergi-dayanaklari');
  dayanakYeri.replaceChildren(...(dayanak ? [dayanak] : []));
  dayanakYeri.hidden = !dayanak;
  atikKoduPaneli(tarih);
  vergiOnlemCiz($('belgeler'), d, tarih, { ...ortak, atla: [...ortak.atla, 'damping', 'korunma', 'kota'], bolumler: [['onlem', '']], sira: ['denetim', 'izin', 'ihtisas', 'kullanilmis'], dipnot: false, kullanilmisSor: true })
    .then(() => { if (gecerli()) $('ozet-belge').textContent = kontrolOzeti($('belgeler')); }, () => { if (gecerli()) $('ozet-belge').textContent = 'Liste doğrulanamadı'; });
  Promise.all([gozetimIstek, vergiOnlemCiz($('onlemler'), d, tarih, { ...ortak, atla: [...ortak.atla, 'denetim', 'izin', 'ihtisas', 'kullanilmis'], bolumler: [['onlem', 'Ticaret politikası önlemleri']], sira: ['damping', 'korunma', 'kota'] })])
    .then(([g]) => { if (gecerli()) {
      const gz = !g ? 'Gözetim doğrulanmadı' : g.kesin.length ? 'Gözetim satırı var' : g.olasi.length ? 'Olası gözetim satırı' : 'Gözetim listesini kontrol et';
      $('ozet-onlem').textContent = gz + ' · ' + kontrolOzeti($('onlemler'));
    }}, () => { if (gecerli()) $('ozet-onlem').textContent = 'Liste doğrulanamadı'; });
  // İhracat yasağı, izni ve kaydı: yalnız ilgili kodda bir kapalı satır. Yüklenemezse satırın yerinde bunu söyler.
  document.querySelectorAll('#belgeler ~ .ihr-panel, #belgeler ~ .ihr-hata').forEach(n => n.remove());
  import('../modules/ihracat-kontrol.js').then(m => m.ihracatPanel(d, tarih), () => el('p', 'İhracat kontrolü yüklenemedi; ihracat tebliğlerinden kontrol et.', 'muted ihr-hata'))
    .then(n => { if (n && aktif === d && !document.querySelector('#belgeler ~ .ihr-panel, #belgeler ~ .ihr-hata')) $('belgeler').after(n); });
  saptirmaHazirla(d, tarih);
  btbHazirla(d, tarih);
  if (!gecmis && location.hash === '#btb-kap') bolumeGit(location.hash);
  soru.kod(d); karar.kod(d); gerekce.kod(d, tarih);

  $('okunus').replaceChildren(...k.duzeyler.map((z, i) => { const tr_ = el('tr'); tr_.append(el('td', z.hane, 'num'), el('td', DUZEYLER[i][0]), el('td', z.metin ?? 'Bu düzey için ayrı satır yok')); return tr_; }));
  $('birim').textContent = k.birim ? 'İstatistik ölçü birimi: ' + k.birim : '';

  const bolum = (eski?.genel ?? genel).bolumler.find(b => b.bolum === k.bolum?.no), notlar = [];
  if (bolum?.notlar?.length) notlar.push(notKutusu('Bölüm ' + bolum.bolum + ' notları', bolum.notlar));
  if (!fas) notlar.push(el('p', 'Fasıl notları yüklenemedi. Sayfayı yenileyip yeniden dene.', 'muted'));
  if (fas?.notlar?.length) notlar.push(...fasilNotGruplari(fas).map(g => notKutusu(g.baslik, g.satirlar)));
  $('notlar').replaceChildren(...(notlar.length ? notlar : [el('p', 'Bu bölüm ve fasıl için not yok.', 'muted')]));
  $('notlar-bolum').hidden = false;
  izahnameHazir = izahnameCiz(d);

  const li = (...c) => { const l = el('li'); l.append(...c); return l; };
  const taric = taricUrl(d);
  $('baglantilar').replaceChildren(
    li(dis('TARA’da güncel tarife ve önlemler', 'https://uygulama.gtb.gov.tr/Tara/TarifeBasitArama')),
    li(dis('Bağlayıcı Tarife Bilgisi araması', 'https://uygulama.gtb.gov.tr/BTBBasvuru/BtbWebArama')),
    ...(taric ? [li(dis('AB’de uygulanan vergi (TARIC, Türkiye çıkışlı)', taric), el('span', ' · İhracat için. İlk 8 haneyle açılır; eşya tanımını karşılaştır, AB’nin 10 haneli kodunu orada seç.', 'muted'))] : []),
    li(Object.assign(el('a', 'Tarife çalışmada aç'), { href: '../tarife/?gtip=' + d })),
    li(Object.assign(el('a', 'Mevzuat ve rehberler'), { href: '../mevzuat/' })),
  );

  takipDugmesi(); await agacCiz(d, d.slice(0, 2), eski);
  if (aktif !== d) return;
  document.title = noktali(d) + ' · GTİP kartı · sawmua';
}

// Tarihin dönemindeki kod: tanım o yılın ağacından (data/tarife/yillar.json). Ağaçta yoksa tanım uydurulmaz.
async function eskiDonemKaydi(d, tarih) {
  const donem = cetvelBul(tarih);
  if (!kodGecerli(d, tarih)) return null;
  const { yillarYukle, veriOku, gecislerYukle } = await import('../modules/korelasyon.js');
  const y = (await yillarYukle().catch(() => ({ yillar: [] }))).yillar.find(x => x.yil === donem.yil);
  const fasNo = d.slice(0, 2), arsiv = y?.yil === 2026 && y.agac.startsWith('arsiv/');
  const [agac, fas, genel] = await Promise.all([
    y && veriOku(y.agac + fasNo + '.json').catch(() => null),
    arsiv ? veriOku('arsiv/2026/tarife/fasil/' + fasNo + '.json').catch(() => null) : null,
    arsiv ? veriOku(y.genel).catch(() => null) : null
  ]);
  const s = agac?.satirlar ?? [], i = s.findIndex(r => r[0] === d);
  const tanimlar = Object.fromEntries(s.filter(r => /^\d{4,10}$/.test(r[0])).map(r => [r[0], r[2]]));
  const ust = i < 0 ? '' : [...agacYolu(s, i)].filter(j => j !== i && s[j][1] > 0).sort((a, b) => a - b).map(j => s[j][2]).join(' › ');
  // Yıl sonu ağacında yıl içinde kaldırılan satır artık yoktur. Önceki tanım yolu
  // 2026 içi resmî cetvellerin karşılaştırma arşivinde korunmuştur; yeni kodun tanımı kullanılmaz.
  if (i < 0 && donem.yil === 2026 && Object.hasOwn(donem.degisiklik.kaldirilan, d) && tarih < donem.degisiklik.yururluk) {
    const g = (await gecislerYukle(fasNo).catch(() => [])).find(x => x.id === '2026-ici');
    const yol = g?.kalkan?.[d]?.t?.split(' › ') ?? [];
    if (yol.length) {
      return { yil: donem.yil, agac, fas, genel, tanimlar, eskiSatir: true,
        satir: [d, yol.at(-1), yol.slice(0, -1).join(' › ')] };
    }
  }
  return { yil: donem.yil, agac, fas, genel, tanimlar, satir: [d, i < 0 ? donem.yil + ' tanımı arşivde bulunamadı' : s[i][2], ust] };
}

// Yıllar arası kod değişikliği (modules/korelasyon.js). Veri yüklenemezse kart etkilenmez.
const yilSayfasi = d => '../tarife-yil/?gtip=' + d;
const gecisBul = async d => {
  const { gecislerYukle, kodDurumu, dayanakMetni, bugunkuKodlar } = await import('../modules/korelasyon.js');
  const gecisler = await gecislerYukle(d.slice(0, 2)), sonuc = gecisler.map(g => ({ g, r: kodDurumu(g, d) })).filter(x => x.r).at(-1);
  return sonuc && { ...sonuc, dayanakMetni, bugun: bugunkuKodlar(d, gecisler) };
};
const kodListesi = (k, n = 8) => k.slice(0, n).join(', ') + (k.length > n ? ' ve ' + (k.length - n) + ' kod daha' : '');
async function kaldirilanKod(d, metin) {
  const x = await gecisBul(d).catch(() => null);
  if (istenen !== d) return;
  const p = $('bos-degisim');
  p.replaceChildren(Object.assign(el('a', x ? 'Kodun yıllara göre durumunu gör →' : 'Önceki yılların ağacında ara →'), { href: yilSayfasi(d) })); p.hidden = false;
  if (x?.r.tur === 'kalkan') metin.textContent = noktaliGuvenli(d) + ' ' + tr(x.g.yururluk) + ' tarihinde cetvelden kaldırıldı (' + x.g.karar + '). ' +
    (x.bugun.kodlar.length ? 'Bugünkü cetveldeki olası kodlar: ' + kodListesi(x.bugun.kodlar.map(noktaliGuvenli)) + '. ' : '') +
    (x.bugun.kodlar.join() === x.r.y.join() ? x.dayanakMetni(x.r) : x.bugun.kodlar.length ? 'Kod sonra yine değişmiş; değişiklikler sırayla izlendi.' + (x.bugun.resmi ? '' : ' Resmî eşleştirme değildir; eşyaya uyanı seç.') : 'Karşılığı doğrulanmadı. Pozisyonun yeni hâline bak.');
}
async function kodDegisimi(d) {
  const kap = $('kod-degisim'); kap.hidden = true; $('agac-yil').href = yilSayfasi(d);
  const x = await gecisBul(d).catch(() => null);
  if (aktif !== d || !x) return;
  const { g, r } = x, eski = r.eskiler?.map(e => noktali(e.kod)) ?? [];
  const metin = r.tur === 'eklenen' ? 'Bu kod ' + tr(g.yururluk) + ' tarihinde açıldı (' + g.karar + ').' + (eski.length ? ' Önceki kod olabilir: ' + kodListesi(eski, 4) + ' (' + (r.eskiler.every(e => e.d === 'resmi') ? 'resmî eşleştirme' : 'resmî eşleştirme değil') + ').' : '')
    : r.tur === 'degisen' ? 'Bu kodun cetveldeki tanımı ' + tr(g.yururluk) + ' tarihinde değişti (' + g.karar + ').'
    : 'Bu kod ' + tr(g.yururluk) + ' tarihinde kaldırılmıştı (' + g.karar + ').';
  kap.replaceChildren(el('strong', 'Kod değişikliği: '), metin, ' ', Object.assign(el('a', 'Yıllara göre gör →'), { href: yilSayfasi(d) }));
  kap.hidden = false;
}
const bolumNav = $('bolum-kisayollari');
const bolumler = ['vergi-bolum','mense-kap','belge-bolum','onlem-bolum','btb-kap','saptirma-kap','kod-ayrinti','gerekce-kap','soru-bolum','karar-bolum','mevzuat','takip-bolum','guncel-bolum'];
const kodBolumleri = new Set(bolumler.slice(0,8));
let gorunenBolum = 'ozet';

// Kartın mevcut resmî liste durumlarından kısa yönlendirme; yeni mevzuat yorumu üretmez.
function vergiOzetiniCiz() {
  const host = $('ozet-vergiler');
  const cards = [...$('vergiler').querySelectorAll('dt')].map(dt => {
    const dd = dt.nextElementSibling;
    if (!dd || !['GV','İGV','ÖTV','KDV'].includes(dt.textContent.trim())) return null;
    const deger = dd.querySelector('.vergi-deger')?.textContent?.trim() || 'Doğrulanmadı';
    const sart = dd.querySelector('.vergi-sart')?.textContent?.trim();
    const kart = el('div', '', 'ozet-vergi');
    kart.append(el('span', dt.textContent.trim()), el('strong', deger));
    if (sart) kart.append(el('small', sart));
    return kart;
  }).filter(Boolean);
  host.replaceChildren(...cards);
}
new MutationObserver(vergiOzetiniCiz).observe($('vergiler'), {childList:true, subtree:true, characterData:true});
function kontrolOzeti(kap) {
  const satirlar = [...kap.querySelectorAll('.onlem-satir:not(.onlem-yok) .onlem-bas')];
  const adlar = satirlar.map(n => n.querySelector('strong')?.textContent).filter(Boolean);
  const a = adlar.slice(0, 2).join(' · ');
  return a ? a + (adlar.length > 2 ? ' +' + (adlar.length - 2) + ' başlık' : '') : 'Liste sonuçlarını aç';
}
function baglamCiz(goster) {
  $('kart-baglam').hidden = !goster;
  $('kart-baglam-kod').textContent = goster ? noktali(aktif) : '';
  $('kart-baglam-tarih').textContent = goster ? $('tarih').value.split('-').reverse().join('.') : '';
  $('kart-baglam-mense').textContent = goster ? ($('mense').value || 'Diğer Ülkeler') : '';
}
function bolumGoster(ad) {
  if (kodBolumleri.has(ad) && !aktif) ad = 'ozet';
  gorunenBolum = ad;
  const tum = ad === 'tum-bilgiler', ozet = ad === 'ozet';
  $('kart').dataset.gorunum = ad;
  if (tum && matchMedia('(min-width:960px)').matches) $('agac-kap').open = true;
  $('ozet').hidden = !ozet || !aktif;
  for (const id of bolumler) $(id).hidden = !(tum || ad === id || (ozet && id === 'vergi-bolum'));
  $('bos').hidden = Boolean(aktif) || !(ozet || tum);
  // Bağımsız araçlarda GTİP başlığı da görünür kalır; kart içi paneller gizlenir.
  for (const a of bolumNav.querySelectorAll('a[href^="#"]')) {
    if (a.hash === '#' + ad) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  baglamCiz(Boolean(aktif));
  const liste = bolumNav.querySelector('.kisayol-liste');
  const secili = liste.querySelector('[aria-current="location"]');
  if (secili && liste.scrollWidth > liste.clientWidth) {
    const r = secili.getBoundingClientRect(), l = liste.getBoundingClientRect();
    if (r.left < l.left) liste.scrollLeft += r.left - l.left;
    if (r.right > l.right) liste.scrollLeft += r.right - l.right;
  }
}
function kodKisayollari(goster) {
  for (const a of bolumNav.querySelectorAll('[data-kod-kisayol]')) a.hidden = !goster;
  $('btb-kisayol-genel').hidden = goster;
  // İlk açılışta veya geçersiz kodda önceki içerik görünmemeli.
  if (!goster && kodBolumleri.has(gorunenBolum)) gorunenBolum = 'ozet';
  bolumGoster(gorunenBolum);
}
function bolumeGit(hash, { odakla = true } = {}) {
  const id = (hash || '#ozet').slice(1);
  const hedef = $(id);
  const bolum = id === 'tum-bilgiler' ? id : id === 'ozet' ? id :
    hedef && (bolumler.includes(id) ? id : hedef.closest('.bolum-karti')?.id);
  if (!bolum || (kodBolumleri.has(bolum) && !aktif)) return;
  bolumGoster(bolum);
  if (hedef instanceof HTMLDetailsElement) hedef.open = true;
  if (bolum !== 'ozet' && bolum !== 'tum-bilgiler' && $(bolum) instanceof HTMLDetailsElement) $(bolum).open = true;
  if (!odakla) return;
  const yer = id === 'tum-bilgiler' || (id === 'ozet' && !aktif) ? $('kart') : hedef;
  const odak = yer instanceof HTMLDetailsElement ? yer.querySelector('summary') : yer;
  odak?.focus({ preventScroll: true });
  // Yerel konu değişince kullanıcıyı uzun sayfanın sonuna değil çalışma alanının başına getir.
  yer?.scrollIntoView({ block: 'start' });
}
function kumandaTik(e) {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  if (!bolumNav.contains(a) && !a.hasAttribute('data-bolum-hedef')) return;
  e.preventDefault();
  $('oneriler').hidden=true;
  if (location.hash !== a.hash) history.pushState(null, '', a.hash);
  bolumeGit(a.hash);
}
document.addEventListener('click', kumandaTik);
window.addEventListener('hashchange', () => bolumeGit(location.hash));
$('kart-yeni-ara').addEventListener('click', () => { window.scrollTo({ top: 0, behavior: 'instant' }); $('q').focus(); });

// Menşeye göre vergiler: katlanmış bölüm açılınca bütün ülkeler için GV, İGV, EMY, damping ve kıymet yazılırsa ödenecek tutar (ulke-karsilastirma.js).
let menseIcin = null;
function menseHazirla(d) {
  menseIcin = d; $('mense-tablo').replaceChildren(el('p', 'Açınca hesaplanır.', 'muted')); delete $('mense-tablo').dataset.kod;
  if ($('mense-kap').open) menseTabloCiz();
}
// Geniş ekranda menşe tablosu açık gelir.
if (matchMedia('(min-width: 960px)').matches) $('mense-kap').open = true;
$('mense-kap').addEventListener('toggle', () => { if ($('mense-kap').open && $('mense-tablo').dataset.kod !== menseIcin + $('mense').value) menseTabloCiz(); });
async function menseTabloCiz() {
  const d = menseIcin, host = $('mense-tablo'), tarih = $('tarih').value || bugun; if (!d) return;
  let menseVeri, igvVeri;
  host.dataset.kod = d + $('mense').value;
  try { [menseVeri, igvVeri] = await Promise.all([gvUlkeleriYukle(tarih), igvUlkeleriYukle(tarih)]); }
  catch { host.replaceChildren(el('p', 'Ülke oranları yüklenemedi.', 'muted')); return; }
  if (menseIcin !== d || ($('tarih').value || bugun) !== tarih) return;
  const disi = [menseVeri, igvVeri].find(v => !tablodaGecerli(v, tarih));
  if (disi) { host.replaceChildren(el('p', aralikDisiMetni(disi), 'muted')); return; }
  const tpsa = await tpsaYukle().catch(() => null);
  if (menseIcin !== d || ($('tarih').value || bugun) !== tarih) return;
  const k = el('p', '', 'kaynak'); k.append(dis(menseVeri.meta.karar + ' (GV, EMY)', menseVeri.meta.url), ' · ', dis(igvVeri.meta.karar + ' (İGV)', igvVeri.meta.url), ...(tpsa ? [' · ', dis(tpsa.meta.damping.ad, tpsa.meta.damping.url)] : []));
  host.replaceChildren(...ulkeKarsilastirma({ gtip: d, tarih, gv: menseVeri, igv: igvVeri, tpsa, secili: $('mense').value }), k);
}

// Menşe ülke, Ek Mali Yükümlülük ve V/VI/VII sayılı liste uyarıları (veriler ilk ihtiyaçta yüklenir).
function menseDegeri(dd, metin, durum, etiket = '') {
  dd.className = 'vergi vergi-' + durum;
  const deger = dd.querySelector('.vergi-deger');
  deger.textContent = metin;
  if (etiket) deger.after(el('span', etiket, 'vergi-sart'));
}
const sartEtiketi = o => o.tercihli ? (o.dipnot || o.dipnotUygulandi ? 'Ülkeye özel dipnot' : 'Ülke sütunu') + ' · şartlı oran' : '';
async function ekBilgiler(d, tarih, mense, gecerli) {
  const ulke = ulkeBul(mense);
  const satir = tur => [...$('vergiler').querySelectorAll('dt')].find(n => n.textContent.split(/\s/)[0] === tur)?.nextElementSibling;
  const gvDd = satir('GV'), igvDd = satir('İGV');
  const [menseVeri, igvVeri, belge] = ulke ? await Promise.all([
    gvUlkeleriYukle(tarih).catch(() => null),
    igvUlkeleriYukle(tarih).catch(() => null),
    import('../modules/mense-belge.js'),
  ]) : [null, null, null];
  if (!gecerli()) return;
  const gvGecerli = tablodaGecerli(menseVeri, tarih);
  const m = ulke && gvGecerli ? menseOrani(menseVeri, d, ulke) : null;
  if (ulke && gvDd) {
    const blok = el('div', '', 'mense-blok');
    const deger = m?.GV?.ifade ? ozgulMetni(m.GV.ifade) : m?.GV?.oran == null ? null : '%' + m.GV.oran.replace('.', ',');
    menseDegeri(gvDd, deger ?? 'Doğrulanmadı', deger ? 'oran' : 'yok', deger ? sartEtiketi(m.GV) : '');
    if (!menseVeri) blok.append(el('p', 'GV ülke tablosu yüklenemedi.', 'muted'));
    else if (!gvGecerli) blok.append(el('p', 'Menşe ' + ulke.ad + ': ' + aralikDisiMetni(menseVeri)));
    else if (m?.GV && m.GV.oran === null && m.dto) blok.append(el('p', dtoMetni(ulke, m.dto.metin)));
    else if (!m?.GV || (m.GV.oran === null && !m.GV.ifade)) blok.append(el('p', ulke.ad + ': bu GTİP için tabloda sayısal oran yok; Diğer Ülkeler oranını ve anlaşmayı kontrol et.'), ...(m?.ozelNotlar ?? []).map(n => el('p', 'Dipnot (' + n.no + '): ' + n.metin, 'muted')));
    else {
      const grup = m.GV.dipnot ? 'dipnot ' + m.ozelNotlar.map(n => n.no).join(', ') : m.GV.gruplar.map(g => GRUP_ADLARI[g] ?? g).join(', ') + ' sütunu';
      blok.append(el('p', 'Menşe ' + ulke.ad + ': GV ' + (m.GV.ifade ? ozgulMetni(m.GV.ifade) : '%' + m.GV.oran.replace('.', ',')) + ' · ' + grup + (m.GV.digerIfade ? ' · Diğer Ülkeler ' + m.GV.digerIfade : m.GV.digerUlkeler !== null ? ' · Diğer Ülkeler %' + m.GV.digerUlkeler.replace('.', ',') : '')));
      blok.append(el('p', m.tercihli ? 'Tercihli oran yalnız geçerli belgeyle uygulanır. ' + belge.gvBelgeMetni({ ulke, gruplar: m.GV.gruplar, liste: m.liste, tarih, veri: menseVeri }) : 'Bu GTİP’te bu ülke için GV indirimi yok.', 'muted'));
      const ab = menseOrani(menseVeri, d, belge.AB_ORNEK)?.GV, atr = belge.atrSenaryosu({ ulke, liste: m.liste, tercihli: m.tercihli, abGv: ab?.tercihli ? ab.oran : null, igvVar: Boolean(igvVeri?.satirlar?.[d]) });
      if (atr) blok.append(el('p', atr, 'muted'));
      if (m.secenekler.length) blok.append(el('p', secenekMetni(ulke, m.secenekler), 'degisim'));
      for (const n of m.ozelNotlar) blok.append(el('p', 'Dipnot (' + n.no + '): ' + n.metin, 'muted'));
      if (m.dto) blok.append(el('p', dtoMetni(ulke, m.dto.metin), 'degisim'));
      if (menseVeri.gecici && ulke.gruplar.includes('S1')) blok.append(el('p', menseVeri.gecici, 'muted'));
      if (m.gtsHaric) blok.append(el('p', 'GTS hariç sektörleri: ' + m.gtsHaric + '. Eşya bu sektördeyse tercih uygulanmaz.', 'degisim'));
      if (m.gtsDisi) blok.append(el('p', gtsDisiMetni(ulke, m.gtsDisi), 'degisim'));
      if (m.tarimdaSutunYok) blok.append(el('p', 'Tarım ürünlerinde bu ülke için tabloda ayrı sütun yok; anlaşmadaki kota ve tavizleri ayrıca kontrol et.', 'muted'));
      const k = el('p', '', 'kaynak'); k.append(dis(m.karar + ', ' + m.liste + ' · ' + m.sayfa + ' · ' + m.yer, m.kaynak)); blok.append(k);
    }
    gvDd.append(blok);
  }
  // Seçilen menşe için İGV (3351 Ek-1/2/3 ülke sütunları)
  const igvGecerli = tablodaGecerli(igvVeri, tarih);
  const iv = ulke && igvGecerli && gvGecerli ? menseIgv(igvVeri, menseVeri, d, ulke) : null;
  if (ulke && igvDd) {
    const blok = el('div', '', 'mense-blok');
    const deger = iv?.elle || iv?.oran == null ? null : '%' + iv.oran.replace('.', ',');
    const yok = igvGecerli && !igvVeri.satirlar?.[d];
    menseDegeri(igvDd, yok ? 'Uygulanmaz' : deger ?? 'Doğrulanmadı', yok ? 'uygulanmaz' : deger ? 'oran' : 'yok', deger ? sartEtiketi(iv) : '');
    if (!igvVeri) blok.append(el('p', 'İGV ülke tablosu yüklenemedi.', 'muted'));
    else if (!igvGecerli) blok.append(el('p', 'Menşe ' + ulke.ad + ': ' + aralikDisiMetni(igvVeri)));
    else if (yok) blok.append(el('p', 'Menşe ' + ulke.ad + ': bu GTİP İGV eklerinde yok; İGV uygulanmaz.'));
    else if (!iv) blok.append(el('p', 'Menşe grubu doğrulanamadığı için İGV oranı gösterilmiyor.'));
    else if (iv.elle) blok.append(el('p', 'Menşe ' + ulke.ad + ': bu tarih için İGV otomatik verilmiyor. Kararın geçiş maddesine (geçici m.1) göre hangi oranın uygulanacağı kesin değil; oranı elle doğrula.'));
    else if (iv.oran == null) blok.append(el('p', iv.dto ? dtoMetni(ulke, iv.dto.metin) : 'Bu menşe için İGV oranı doğrulanmadı.'));
    else {
      if (iv.dto) blok.append(el('p', dtoMetni(ulke, iv.dto.metin), 'degisim'));
      blok.append(el('p', 'Menşe ' + ulke.ad + ': İGV %' + iv.oran.replace('.', ',') + (iv.dipnotUygulandi ? ' (dipnot)' : ' · ' + iv.gruplar.map(g => GRUP_ADLARI[g] ?? g).join(', ') + ' sütunu') +
        (iv.digerUlkeler !== null ? ' · Diğer Ülkeler %' + iv.digerUlkeler.replace('.', ',') : '')));
      if (iv.tercihli) blok.append(el('p', belge.igvBelgeMetni({ ulke, gruplar: iv.gruplar, tarih, veri: igvVeri }), 'muted'));
      for (const n of iv.dipnotlar) if (n.metin) blok.append(el('p', 'Dipnot (' + n.no + '): ' + n.metin, 'muted'));
      const k = el('p', '', 'kaynak'); k.append(dis(igvVeri.meta.karar + ', ' + iv.ek.replace(/^\d+ sayılı Karar /, '') + ' · ' + iv.yer, iv.kaynak)); blok.append(k);
    }
    igvDd.append(blok);
  }
  // Ek Mali Yükümlülük satırı: ülke seçiliyse o ülkenin, değilse Diğer Ülkeler EMY'si
  const { payMetni, tarimPayi } = await import('../modules/tarim-payi.js');
  if (!gecerli()) return;
  const tp = ulke && !gvGecerli ? null : m ? m.tarimPayi : tarimPayi(d, tarih), emy = m?.EMY ? m.EMY.oran : ulke && !gvGecerli ? null : await duEmy(d);
  if (tp && gecerli()) {
    const [dt, dd] = vergiSatiri('Tarım payı', { durum: 'ozel', metin: payMetni(tp.pay), aciklama: 'Tarım payı: ' + payMetni(tp.pay) + (ulke ? ' (' + ulke.ad + ')' : ' (Diğer Ülkeler)') + '. ' +
      (!tp.pay ? 'Tabloda bu ülkenin payı ayrı yazmıyor; anlaşmadan kontrol et.' : tp.pay.sifir ? '' : 'Ek mali yükümlülük olarak alınır; tutarı Vergi Masası hesaplar.') + (ulke ? '' : tp.notlar.map(n => ' Dipnot (' + n.no + '): ' + n.metin).join('')),
      dayanak: tp.karar + ', ' + tp.liste + ' · satır ' + tp.satir, kaynak: tp.url });
    $('vergiler').insertBefore(dd, $('vergiler').children[2] ?? null); $('vergiler').insertBefore(dt, dd);
  } else if (emy && Number(emy) > 0 && gecerli()) {
    const [dt, dd] = vergiSatiri('EMY', { durum: 'oran', metin: '%' + emy.replace('.', ','), aciklama: 'Ek Mali Yükümlülük gümrük vergisine ek olarak alınır' + (ulke ? ' (' + ulke.ad + ')' : ' (Diğer Ülkeler)') + '.',
      dayanak: (menseVeri?.meta.karar ?? 'İthalat Rejimi Kararı') + ', IV sayılı Liste', kaynak: menseVeri?.meta.url ?? null });
    $('vergiler').insertBefore(dd, $('vergiler').children[2] ?? null); $('vergiler').insertBefore(dt, dd);
  } else if (gecerli() && (!ulke || gvGecerli) && !m?.EMY) {
    // Oran sütununda EMY yoksa dipnotla gelen EMY (ton veya adet başına, ya da “%25 veya en az … $”) gösterilir; tutar hesaplanmaz.
    const { emyDipnotlari, tabloOrani } = await import('../modules/gumruk-tablosu.js');
    const dip = emyDipnotlari(tabloOrani('GV', d, $('tarih').value || bugun)?.footnotes).diger;
    if (dip.length && gecerli()) {
      const [dt, dd] = vergiSatiri('EMY', { durum: 'ozel', aciklama: dip.map(n => 'Dipnot ' + n.no + ': ' + n.metin).join(' '),
        dayanak: (menseVeri?.meta.karar ?? 'İthalat Rejimi Kararı') + ', liste dipnotu', kaynak: menseVeri?.meta.url ?? null });
      $('vergiler').insertBefore(dd, $('vergiler').children[2] ?? null); $('vergiler').insertBefore(dt, dd);
    }
  }
  // Geçmiş yılda tabloda oranı olmayan ya da menşeye bağlı ek mali yükümlülük
  const { donemUyarilari, uyariMetni } = await import('../modules/gumruk-tablosu.js');
  if (!gecerli()) return;
  for (const u of donemUyarilari(d, tarih, ulke?.ad)) gvDd?.append(el('p', 'Ek Mali Yükümlülük: ' + uyariMetni(u), u.menseBos ? 'muted' : 'degisim'));
  // V, VI, VII sayılı listeler
  const kosulluVeri = await kosulluYukle(tarih).catch(() => null);
  if (!kosulluVeri) return;
  if (!gecerli()) return;
  const uy = tablodaGecerli(kosulluVeri, tarih) ? kosulluUyarilar(kosulluVeri, d) : [];
  if (gvDd && tarih < kosulluVeri.meta.baslangic && !vergiKapsamNotu(tarih)) gvDd.append(el('p', 'Eşya tanımına veya kullanıma bağlı indirim listeleri (V, VI, VII) ' + tr(kosulluVeri.meta.baslangic) + ' öncesi için işlenmedi; o tarihteki karardan kontrol et.', 'muted'));
  if (uy.length && gvDd) {
    const det = el('details', '', 'kosullu'), ul = el('ul');
    det.append(el('summary', 'Eşya tanımına veya kullanıma bağlı indirim olabilir (' + uy.length + ')'));
    for (const u of uy.slice(0, 12)) ul.append(el('li', u.liste + (u.kayit ? ' · kayıt ' + u.kayit : '') + ' · GV %' + u.oran.replace('.', ',') + ': ' + u.tanim + (u.gozden ? ' · gözden geçirme ' + tr(u.gozden) : '')));
    if (uy.length > 12) ul.append(el('li', '… ve ' + (uy.length - 12) + ' kayıt daha.', 'muted'));
    det.append(ul, el('p', 'Bu oranlar yalnız eşya tanımı tutarsa (V) veya nihai kullanım izniyle (VI, VII) uygulanır; otomatik kullanılmaz.', 'muted'));
    gvDd.append(det);
  }
}
// Gözetim: kıymet eşikli gözetim, gözetim belgesi ve kayda alma (veri ilk ihtiyaçta yüklenir).
async function gozetimGoster(d, tarih, gecerli = () => aktif === d) {
  const kap = $('gozetim');
  try {
    const veri = await gozetimYukle();
    if (gecerli()) return gozetimCiz(kap, veri, d, { tarih });
  } catch {
    if (gecerli()) kap.replaceChildren(el('p', 'Gözetim verisi yüklenemedi. Önlemleri TARA’dan kontrol et.', 'muted'));
  }
}
async function duEmy(d) {
  const { gtipTaxes } = await import('../modules/gtip-tax.js');
  return gtipTaxes(noktali(d), $('tarih').value || bugun).find(r => r.kind === 'GV')?.emy ?? null;
}
const noktaliGuvenli = d => d.length === 12 ? noktali(d) : d;

// Tarife ağacı: resmî cetveldeki satır sırası ve tire düzeyi (data/tarife/agac, scripts/import-tarife-agac.py).
// Bölüm › fasıl › pozisyon gezintisi; seçili kodun pozisyonu açık, üst satırları (yolu) vurgulu.
const agacVeri = new URL('../data/tarife/agac/', import.meta.url), agaclar = new Map();
const agacYukle = no => agaclar.get(no) ?? agaclar.set(no, fetch(new URL(no + '.json', agacVeri)).then(r => r.ok ? r.json() : null).catch(() => null)).get(no);
function bolumGezgini(fasilNo, acik = false) {
  const det = el('details', '', 'agac-bolumler'), sum = el('summary', 'Bölüm ve fasıllar');
  det.append(sum);
  det.addEventListener('toggle', () => {
    if (!det.open || det.childElementCount > 1) return;
    const ul = el('ul');
    for (const b of genel.bolumler) {
      const li = el('li'), bd = el('details'); bd.open = b.fasillar.some(f => f.no === fasilNo);
      const bs = el('summary'); bs.append(el('span', 'Bölüm ' + b.bolum, 'num agac-kod'), el('span', b.baslik, 'agac-metin')); bd.append(bs);
      const fl = el('ul');
      for (const f of b.fasillar) {
        const fb = el('button', '', 'agac-fasil-sec'); fb.type = 'button';
        fb.append(el('span', f.no, 'num agac-kod'), ' ', f.baslik);
        if (f.no === fasilNo) fb.setAttribute('aria-current', 'true');
        fb.addEventListener('click', () => agacCiz(aktif ?? '', f.no));
        const fli = el('li'); fli.append(fb); fl.append(fli);
      }
      bd.append(fl); li.append(bd); ul.append(li);
    }
    det.append(ul);
  });
  det.open = acik;
  return det;
}
async function agacCiz(d, fasilNo = d.slice(0, 2), eski = null) {
  const host = $('agac'); await genelYukle();
  const [agac, fas] = await Promise.all([eski?.agac ?? agacYukle(fasilNo), eski?.fas ?? fasilYukle(fasilNo)]);
  const bolum = genel.bolumler.find(b => b.fasillar.some(f => f.no === fasilNo));
  if ($('agac-arama').hidden) $('agac-baslik').replaceChildren(el('span', 'Tarife ağacı · ' + (bolum ? 'Bölüm ' + bolum.bolum + ' › ' : '') + 'Fasıl ' + fasilNo), el('span', fas?.baslik ?? '', 'agac-metin agac-fasil'));
  if (!agac) { host.replaceChildren(bolumGezgini(fasilNo), el('p', 'Bu faslın tarife ağacı yüklenemedi.', 'muted')); return; }
  const liste = agacListesi(agac.satirlar, { secili: d, tikla: kod => { kartGoster(kod); window.scrollTo({ top: 0 }); } });
  const arac = el('p', '', 'agac-arac'), hepsi = el('button', 'Tümünü aç'); hepsi.type = 'button';
  hepsi.addEventListener('click', () => { const ac = hepsi.textContent === 'Tümünü aç'; liste.querySelectorAll(':scope > li > details').forEach(x => { x.open = ac; }); hepsi.textContent = ac ? 'Tümünü kapat' : 'Tümünü aç'; });
  arac.append(hepsi);
  host.replaceChildren(bolumGezgini(fasilNo), ...(eski?.eskiSatir ? [el('p', '2026 yıl sonu ağacı. Seçili eski kodun 11.07.2026 öncesi tanımı kartta gösterilir.', 'muted')] : []), arac, liste);
  // Yalnız ağaç kutusunun içinde kaydır; sayfanın kendisi yerinde kalır.
  const kutu = host.closest('.kart-agac'), secili = host.querySelector('[aria-current="true"]:not(.agac-fasil-sec)');
  if (matchMedia('(max-width: 959px)').matches) { if (fasilNo === d.slice(0, 2)) $('agac-kap').open = false; }
  else if ($('agac-arama').hidden && kutu && secili) kutu.scrollTop = secili.getBoundingClientRect().top - kutu.getBoundingClientRect().top + kutu.scrollTop - kutu.clientHeight / 3;
}
// Tarife saptırması riski: katlanmış bölüm açılınca hesaplanır (aynı pozisyondaki bütün kodlar karşılaştırılır).
let saptirmaIcin = null;
function saptirmaHazirla(d, tarih) {
  saptirmaIcin = { d, tarih, mense: $('mense').value };
  $('saptirma').replaceChildren(el('p', 'Açınca hesaplanır.', 'muted'));
  if ($('saptirma-kap').open) saptirmaCiz();
}
$('saptirma-kap').addEventListener('toggle', () => { if ($('saptirma-kap').open && $('saptirma').dataset.kod !== saptirmaIcin?.d + saptirmaIcin?.tarih + saptirmaIcin?.mense) saptirmaCiz(); });
// ---------- Bağlayıcı Tarife Bilgileri ----------
// Kayıtlar Bakanlığın geçerli BTB listesinden (data/btb/). Görsel kopyalanmaz: “Görseli göster” Bakanlığın kendi adresinden yükler.
let btbIcin = null;
const btbYurtdisiGuncelle = btbYurtdisiKur($('btb-yurtdisi'));
function btbHazirla(d, tarih) {
  const kap = $('btb-kap'), is = { d, tarih };
  btbIcin = is;
  btbYurtdisiGuncelle(d);
  $('btb').replaceChildren(el('p', 'Açınca yüklenir.', 'muted'));
  $('btb-say').textContent = ' · Türkiye kayıtları yükleniyor';
  kap.classList.remove('btb-var');
  is.veri = Promise.all([btbIndexYukle(), btbKod(d, tarih)]).then(([idx, r]) => {
    if (btbIcin === is) {
      $('btb-say').textContent = ' · ' + (r.tam.length ? r.tam.length + ' Türkiye BTB emsali' : 'Türkiye taramasında eşleşme yok');
      kap.classList.toggle('btb-var', r.tam.length > 0);
    }
    return { idx, r };
  }).catch(() => {
    if (btbIcin === is) $('btb-say').textContent = ' · Türkiye BTB listesi yüklenemedi';
    return null;
  });
  if (kap.open) btbCiz();
}
$('btb-kap').addEventListener('toggle', () => { if ($('btb-kap').open) btbCiz(); });
async function btbCiz() {
  const is = btbIcin; if (!is || is.cizildi) return;
  is.cizildi = true;
  const veri = await is.veri;
  if (btbIcin !== is) return;
  if (!veri) { $('btb').replaceChildren(el('p', 'BTB listesi yüklenemedi.', 'muted')); return; }
  const { idx, r } = veri, { d, tarih } = is;
  const kart = x => {
    const a = el('article', null, 'btb-kayit');
    const bas = el('p', null, 'btb-bas'); bas.append(el('strong', x.no), el('span', ' · ' + btbNoktali(x.gtip) + ' · geçerlilik başlangıcı ' + tr(x.tarih), 'muted'));
    a.append(bas, el('p', x.tanim || 'Tanım yok'));
    if (x.gerekce) { const g = el('details', null, 'btb-gerekce'); g.append(el('summary', 'Sınıflandırmanın gerekçesi'), el('p', x.gerekce)); a.append(g); }
    const dug = el('div', null, 'btb-dugmeler');
    const goster = el('button', 'Görseli göster'); goster.type = 'button';
    const durum = el('div'); durum.setAttribute('role', 'status');
    goster.onclick = () => {
      goster.disabled = true;
      durum.replaceChildren();
      const img = el('img'); img.alt = x.no + ' BTB görseli (Bakanlığın kaydından)';
      img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
      const f = el('figure', null, 'btb-gorsel');
      img.onerror = () => {
        f.remove();
        goster.disabled = false;
        goster.textContent = 'Görseli yeniden dene';
        const liste = el('a', 'Bakanlıkta BTB kayıtlarını ara');
        liste.href = idx?.meta?.url ?? 'https://uygulama.gtb.gov.tr/BTBBasvuru/Btbler';
        liste.target = '_blank'; liste.rel = 'noopener';
        durum.append('Görsel yüklenemedi. ' + x.no + ' için ', liste, '.');
      };
      img.onload = () => { goster.textContent = 'Görsel açıldı'; };
      img.src = resimUrl(idx, x.no);
      f.append(img, el('figcaption', 'Görsel Ticaret Bakanlığının BTB sisteminden gelir. Bu sitede saklanmaz.', 'muted'));
      a.append(f);
    };
    const ac = el('a', 'Görseli Bakanlıkta aç'); ac.href = resimUrl(idx, x.no); ac.target = '_blank'; ac.rel = 'noopener';
    dug.append(goster, ac); a.append(dug, durum); return a;
  };
  const host = $('btb'); host.replaceChildren();
  host.append(el('p', 'Geçerli Türk BTB’si, verildiği tarihten sonra tamamlanan işlemlerde, eşyanın kararda tanımlanan eşyaya her bakımdan uygunluğu kanıtlanırsa gümrük idaresini hak sahibine karşı yalnız tarife pozisyonu yönünden bağlar (GK m.9). Diğer kararlar incelemeye yardımcı olabilir. ' + btbTaramaNotu(idx, tarih), 'muted'));
  if (r.tam.length) r.tam.forEach(x => host.append(kart(x)));
  else host.append(el('p', 'Taranan listede bu kod için seçilen tarihe kadar başlamış eşleşme bulunmadı.'));
  if (r.yakin.length) {
    const y = el('details', null, 'btb-yakin'); y.append(el('summary', `Aynı alt pozisyondaki (${btbNoktali(d).slice(0, 7)}) diğer kodlara verilen ${r.yakin.length} BTB`));
    r.yakin.slice(0, 30).forEach(x => y.append(kart(x))); host.append(y);
  }
}

// ---------- Ne sormalı, Kararlarım, Gerekçe sayfası ----------
const kodaGit = kod => { kartGoster(kod); window.scrollTo({ top: 0 }); };
const satirBul = async kod => (await cetvel()).find(r => r[0] === kod) ?? null;
const soru = soruKur($('soru'), { kodaGit, gerekceyeGit: async kod => { await kartGoster(kod); if (aktif === kod) bolumeGit('#gerekce-kap'); }, tarih: () => $('tarih').value || bugun });
const karar = kararKur({ kodaGit, satirBul, bugun });
const gerekce = gerekceKur_($('gerekce-kap'), $('gerekce'), { kararDegisti: () => karar.yenile() });

async function saptirmaCiz() {
  const is = saptirmaIcin; if (!is) return;
  const host = $('saptirma'); host.dataset.kod = is.d + is.tarih + is.mense;
  host.replaceChildren(el('p', 'Hesaplanıyor…', 'muted'));
  const veri = {};
  await Promise.all([['gozetim', gozetimYukle], ['tpsa', tpsaYukle], ['ihtisas', ihtisasYukle], ['ugd', ugdYukle]].map(([k, f]) => f().then(v => { veri[k] = v; }).catch(() => { veri[k] = null; })));
  await cetvel();
  await new Promise(r => setTimeout(r, 0));
  if (saptirmaIcin !== is) return;
  const ulke = ulkeBul(is.mense), r = saptirmaRiski(is.d, is.tarih, kodlar, veri, { ulke, limit: 8 });
  const tanim = kod => satirlar.find(x => x[0] === kod);
  const liste = (baslik, aciklama, kalemler) => {
    const kap = el('div', '', 'saptirma-grup');
    kap.append(el('h3', baslik), el('p', aciklama, 'muted'));
    if (!kalemler.length) { kap.append(el('p', 'Aynı pozisyonda bu yönde avantaj sağlayan kod yok.', 'muted')); return kap; }
    const ol = el('ol', '', 'saptirma-liste');
    for (const x of kalemler) {
      const li = el('li'), t = tanim(x.kod), a = Object.assign(el('a'), { href: '?gtip=' + x.kod });
      a.append(el('span', noktali(x.kod), 'num agac-kod'), ' ', t?.[1] ?? '');
      a.addEventListener('click', e => { e.preventDefault(); kartGoster(x.kod); window.scrollTo({ top: 0 }); });
      li.append(a);
      if (t?.[2] || x.ayniAlt) li.append(el('small', [x.ayniAlt ? 'aynı alt pozisyon' : '', t?.[2] ?? ''].filter(Boolean).join(' · '), 'muted saptirma-ust'));
      const ul = el('ul'); for (const m of x.maddeler) ul.append(el('li', m)); li.append(ul);
      ol.append(li);
    }
    kap.append(ol); return kap;
  };
  host.replaceChildren(
    el('p', 'Yalnız resmî kaynaklı verilerle (GV, İGV, ÖTV, KDV, EMY, TRT, gözetim, damping, korunma, ihtisas gümrüğü, ürün güvenliği denetimi ve ithal yasakları, özel ÖTV) aynı pozisyondaki kodlar karşılaştırılır.' +
      (ulke ? ' Damping ve korunma ' + ulke.ad + ' menşeine göre.' : ' Menşe seçilirse damping ve korunma o ülkeye göre süzülür.') +
      ' Kaydı olmayan vergi karşılaştırılmaz. Sınıflandırma eşyanın tanımına göre yapılır; bu liste muayenede nereye bakılacağını gösterir.', 'muted'),
    liste('Bu eşya şu kodlara saptırılabilir', 'Eşya gerçekten ' + noktali(is.d) + ' ise, aşağıdaki kodlarla beyan edildiğinde yükümlülük azalır.', r.asagi),
    liste('Bu kod beyan edildiyse eşya aslında şu olabilir', noktali(is.d) + ' beyan edilen eşya aşağıdaki kodlardan birine giriyorsa, doğru beyanda yükümlülük daha yüksektir.', r.yukari),
  );
}

function takipDugmesi() {
  const var_ = Boolean(takipOku()[aktif]), b = $('takip');
  b.textContent = var_ ? 'Takipten çıkar' : 'Takibe al';
  b.setAttribute('aria-pressed', String(var_));
}
$('takip').addEventListener('click', () => {
  const t = takipOku();
  if (t[aktif]) delete t[aktif];
  else t[aktif] = { eklendi: bugun, son: oranImzasi(vergiOzeti(aktif, bugun)) };
  if (!takipYaz(t)) { $('takip').textContent = 'Bu tarayıcı kayda izin vermiyor'; return; }
  takipDugmesi(); takipCiz();
});

const oranYazisi = o => o.replace(/^uygulanmaz.*/, '—').replace(/^secim$/, 'eşyaya göre seçilir').replace(/^ozel$/, 'özel hesap').replace(/^yok$/, '?');
function farkSatirlari(oranlar, onlemler) {
  const ul = el('ul', '', 'degisim-liste'), ekle = (ad, metin) => { const li = el('li'); li.append(el('strong', ad + ': '), metin); ul.append(li); };
  const yaz = l => l.slice(0, 5).join('; ') + (l.length > 5 ? ' ve ' + (l.length - 5) + ' satır daha' : '');
  for (const f of oranlar) ekle(f.tur, oranYazisi(f.eski) + ' → ' + oranYazisi(f.yeni));
  for (const f of onlemler) ekle(f.ad, [f.yeni.length && 'eklendi: ' + yaz(f.yeni), f.kalkan.length && 'listeden çıktı: ' + yaz(f.kalkan), f.degisen.length && 'ayrıntısı değişti: ' + yaz(f.degisen)].filter(Boolean).join(' · '));
  return ul;
}
function takipSayisi(n) {
  const s = $('takip-sayi'); s.hidden = !n; s.textContent = n || '';
  s.setAttribute('aria-label', n + ' kodda değişiklik'); s.title = n + ' kodda değişiklik';
}

let takipNo = 0;
async function takipCiz() {
  const no = ++takipNo, ul = $('takip-liste');
  if (!Object.keys(takipOku()).length) { takipSayisi(0); ul.replaceChildren(el('li', 'Henüz takip ettiğin kod yok. Bir kartı açıp “Takibe al”a dokun.', 'muted')); return; }
  const [veri] = await Promise.all([onlemVerisi(bugun), cetvel()]);
  if (no !== takipNo) return;   // bu arada liste yeniden çizilmeye başlandı
  const t = takipOku(), satirlarLi = []; let degisen = 0, yazilacak = false;
  for (const kod of Object.keys(t)) {
    const simdi = oranImzasi(vergiOzeti(kod, bugun)), onlem = onlemOzeti(kod, bugun, veri), cikti = koddanCikti(kod);
    const kayit = yaziTazele(onlemBaslat(t[kod], onlem), simdi);
    if (kayit !== t[kod]) { t[kod] = kayit; yazilacak = true; }
    // Cetvelden çıkan kodda oran ve önlem karşılaştırılmaz; söylenecek tek şey kodun değiştiğidir.
    const oranlar = cikti ? [] : takipFarki(kayit.son, simdi), onlemler = cikti ? [] : onlemFarki(kayit.onlem, onlem);
    const farkVar = Boolean(cikti || oranlar.length || onlemler.length); if (farkVar) degisen++;
    const li = el('li', '', farkVar ? 'degisti' : '');
    const a = Object.assign(el('a'), { href: '?gtip=' + kod }); a.append(el('span', noktali(kod), 'num agac-kod'), ' ', satirlar.find(r => r[0] === kod)?.[1] ?? '');
    a.addEventListener('click', e => { e.preventDefault(); kartGoster(kod); window.scrollTo({ top: 0 }); });
    li.append(a);
    if (cikti) {
      const p = el('p', 'Bu kod yürürlükteki cetvelde yok. ', 'degisim');
      if (cikti.yeniler.length) p.append(cikti.karar + ' ile yerine gelenler: ', ...cikti.yeniler.flatMap((y, i) => [i ? ', ' : '', Object.assign(el('a', noktali(y), 'num'), { href: '?gtip=' + y })]));
      else p.append('Yeni karşılığı tarife cetvelinden kontrol et.');
      const cikar = el('button', 'Takipten çıkar'); cikar.type = 'button';
      cikar.addEventListener('click', () => { const x = takipOku(); delete x[kod]; takipYaz(x); if (aktif === kod) takipDugmesi(); takipCiz(); });
      li.append(p, cikar); satirlarLi.push(li); continue;
    }
    li.append(el('span', ' ' + Object.entries(simdi).map(([k, o]) => k + ' ' + oranYazisi(o)).join(' · '), 'muted num'));
    const olan = Object.keys(ONLEM_ADLARI).filter(id => onlem[id]?.length), okunamayan = Object.keys(ONLEM_ADLARI).filter(id => !onlem[id]);
    li.append(el('p', (olan.length ? 'Önlemler: ' + olan.map(id => ONLEM_ADLARI[id]).join(', ') + '.' : 'İzlenen listelerde önlem kaydı yok.') +
      (okunamayan.length ? ' Bugün için karşılaştırılamayan: ' + okunamayan.map(id => ONLEM_ADLARI[id]).join(', ') + '.' : ''), 'muted takip-onlem'));
    if (farkVar) {
      const gordum = el('button', 'Gördüm'); gordum.type = 'button';
      gordum.addEventListener('click', () => { const x = takipOku(); if (x[kod]) { x[kod] = goruldu(x[kod], simdi, onlem); takipYaz(x); } takipCiz(); });
      li.append(el('p', 'Son baktığından beri değişti:', 'degisim'), farkSatirlari(oranlar, onlemler), gordum);
    }
    satirlarLi.push(li);
  }
  if (yazilacak) takipYaz(t);
  ul.replaceChildren(...satirlarLi); takipSayisi(degisen);
}

// Arama (tek kutu): rakamla başlıyorsa GTİP öneki; kelimeyse eşya adıyla GTİP ve ayrıca mevzuat. Sonuçlar türüne göre ayrı başlık altında.
let aramaNo = 0, zaman;
const metinler = {};
let metinSoz = null;
const metinYukle = () => metinSoz ??= Promise.all(BELGELER.filter(b => b.metin).map(async b => {
  try { const r = await fetch(new URL('../' + b.metin, import.meta.url)); if (r.ok) metinler[b.id] = await r.json(); } catch {}
}));
const grupBasligi = (ad, sayi) => el('li', ad + (sayi ? ' · ' + sayi : ''), 'oneri-grup');
const butunMevzuat = q => { const li = el('li', '', 'oneri-mevzuat'); li.append(Object.assign(el('a', `Bütün mevzuatta ara: “${q.trim()}”`), { href: '../mevzuat/?q=' + encodeURIComponent(q.trim().slice(0, 100)) })); return li; };
function mevzuatSatiri(h, q) {
  const li = el('li', '', 'oneri-mevzuat'), tur = { belge: 'Belge', madde: 'Madde', metin: 'Metin', rehber: 'Rehber', adim: 'Rehber adımı' }[h.tur];
  if (h.tur === 'rehber' || h.tur === 'adim') {
    const b = el('button'); b.type = 'button';
    b.append(el('span', tur, 'oneri-tur'), ' ', h.rehber.baslik, el('small', h.tur === 'adim' ? h.adim.metin : h.rehber.ozet));
    b.addEventListener('click', () => { $('oneriler').hidden = true; bolumeGit('#mevzuat'); const d = $('rehber-' + h.rehber.id); d.open = true; d.scrollIntoView({ block: 'start' }); });
    li.append(b);
  } else {
    const ad = h.belge.ad + (h.madde ? ' m.' + h.madde.no + (h.madde.baslik ? ' · ' + h.madde.baslik : '') : '');
    const a = dis('', h.tur === 'madde' ? h.madde.url : h.belge.url);
    a.append(el('span', tur, 'oneri-tur'), ' ', ad, el('small', h.tur === 'metin' ? parca(h.madde.metin, q) : h.tur === 'madde' ? h.madde.konu : h.belge.tur));
    li.append(a);
  }
  return li;
}
// Konuyla arayan ziyaretçi: önce makinenin kodu seçilir; izin, asgari kıymet ve başvuru yolu kartın kullanılmış eşya satırında açılır.
function kullanilmisOnerisi(kul) {
  const li = el('li', '', 'oneri-kul-kutu');
  li.append(el('span', kul.genel ? 'Makinenin adını da yaz ya da bir örnek seç:' : 'Makinenin kodunu seç. İzin, asgari kıymet ve başvuru yolu kartta açılır.'));
  if (kul.genel) for (const ad of ['torna tezgahı', 'enjeksiyon makinesi', 'forklift']) {
    const b = el('button', 'İkinci el ' + ad); b.type = 'button'; b.addEventListener('click', () => { $('q').value = 'İkinci el ' + ad; $('q').focus(); ara(); }); li.append(b);
  }
  return li;
}
// “PETR1”, “petrol araması” gibi aramalar: konunun göründüğü kodlar. Yalnız “petrol” yazıldıysa eşya sonuçlarının üstünde tek düğme.
function petrolOnerisi(tur) {
  if (tur === 'ipucu') {
    const li = el('li', '', 'oneri-kul-kutu'), b = el('button', 'Petrol arama ve üretiminde muafiyet (PETR1, PETR2)'); b.type = 'button';
    b.addEventListener('click', () => { $('q').value = 'PETR1 PETR2'; $('q').focus(); ara(); }); li.append(b); return [li];
  }
  return Object.entries(PETROL_KODLARI).map(([onek, [ad]]) => {
    const li = el('li'), b = el('button'), kodlari = satirlar.filter(r => r[0].startsWith(onek)); b.type = 'button';
    b.append(el('span', agacKod(onek), 'num agac-kod'), ' ', ad, ...(kodlari.length > 1 ? [el('small', kodlari.length + ' kod')] : []));
    b.addEventListener('click', () => { petrolAc(onek); gorunenBolum = 'vergi-bolum'; history.replaceState(null, '', location.pathname + location.search + '#vergi-bolum'); if (kodlari.length === 1) { $('oneriler').hidden = true; $('q').value = noktali(kodlari[0][0]); kartGoster(kodlari[0][0]); } else { $('q').value = agacKod(onek); $('q').focus(); ara(); } });
    li.append(b); return li;
  });
}
let agacAramaOnek='';
function agacAramaTemizle() {
  agacAramaOnek='';$('agac-arama').hidden=true;$('agac').hidden=false;$('agac-sonuclara-don').hidden=true;$('agac-baslik').textContent='Tarife ağacı';if(aktif)agacCiz(aktif);
}
function agacAramaIsaretle(kod) {
  for(const b of $('agac-arama').querySelectorAll('button[data-tree-gtip]')) {
    if(b.dataset.treeGtip===kod)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
  }
}
function agacAramaKodAc(kod) {
  $('mense').value=$('liste-mense').value;
  clearTimeout(zaman);++aramaNo;$('oneriler').hidden=true;
  // Önek korunur; aynı gruptaki kardeş kodlara sol ağaçtan geçilebilir.
  if(gorunenBolum!=='vergi-bolum')gorunenBolum='ozet';history.replaceState(null,'',location.pathname+location.search+'#'+gorunenBolum);
  kartGoster(kod);
  if(matchMedia('(max-width:959px)').matches)$('agac-kap').open=false;
  window.scrollTo({top:0});
}
function agacAramaCiz(eslesen,onek,fasillar,ilkKod) {
  const host=$('agac-arama');
  agacAramaOnek=onek;host.hidden=false;$('agac').hidden=true;$('agac-sonuclara-don').hidden=false;
  $('agac-baslik').textContent='Tarife ağacı · '+onek;
  if(matchMedia('(min-width:960px)').matches)$('agac-kap').open=true;
  const ust=el('p',eslesen.length.toLocaleString('tr-TR')+' GTİP · '+CETVEL.yil+' son kayıtlı cetvel','agac-arama-sayi');
  if(!eslesen.length){host.replaceChildren(ust,el('p','Eşleşen kod bulunamadı.','muted'));return;}
  const kur=(satirlar,duzey)=>{
    const ul=el('ul','','arama-agac-d'+duzey);
    if(duzey===12){
      for(const [kod,tanim] of satirlar){const li=el('li'),b=el('button','','arama-agac-yaprak');b.type='button';b.dataset.treeGtip=kod;b.append(el('strong',noktali(kod)),el('span',tanim));b.title=tanim;b.onclick=()=>agacAramaKodAc(kod);if(kod===aktif)b.setAttribute('aria-current','true');li.append(b);ul.append(li);}
      return ul;
    }
    const gruplar=new Map();for(const r of satirlar){const k=r[0].slice(0,duzey);if(!gruplar.has(k))gruplar.set(k,[]);gruplar.get(k).push(r);}
    for(const [k,alt] of gruplar){
      const fas=fasillar.get(k.slice(0,2)),metin=duzey===2?fas?.baslik:fas?.tanimlar?.[k],li=el('li'),det=el('details'),sum=el('summary'),ad=el('span','','arama-agac-baslik');
      ad.append(el('strong',(duzey===2?'Fasıl ':duzey===4?'Pozisyon ':'Alt pozisyon ')+agacKod(k)),el('span',metin||'Ayrı başlık satırı yok'));sum.append(ad,el('small',alt.length.toLocaleString('tr-TR'),'arama-agac-adet'));sum.title=metin||k;
      det.append(sum);
      const doldur=()=>{
        if(det.childElementCount>1)return;
        if(k!==onek&&k.length>onek.length){
          const b=el('button','Bu grubu göster →','arama-agac-grup');b.type='button';b.onclick=()=>{$('q').value=agacKod(k);ara();};det.append(b);
        }
        det.append(kur(alt,duzey===2?4:duzey===4?6:12));
      };
      det.addEventListener('toggle',()=>{if(det.open)doldur();});
      det.open=Boolean(ilkKod&&ilkKod.startsWith(k))||Boolean(aktif&&aktif.startsWith(k));if(det.open)doldur();
      li.append(det);ul.append(li);
    }
    return ul;
  };
  host.replaceChildren(ust,kur(eslesen,2));
}
$('agac-sonuclara-don').addEventListener('click',()=>{if(agacAramaOnek){$('q').value=agacAramaOnek;ara();}});
if(matchMedia('(min-width:960px)').matches)$('agac-kap').open=true;
const KOD_SAYFA = 50;
function kodListeBasligi(etiket, kod, metin, sinif) {
  const li=el('li','','kod-liste-grup '+sinif);
  li.append(el('strong',etiket+' '+agacKod(kod)),el('span',metin||'Cetvelde ayrı başlık satırı yok'));li.title=metin||'';
  return li;
}
let listeSayfa = 0;
const sayisalYuzde = oran => oran == null ? null : '%' + String(oran).replace('.', ',');
function listeMenseSatiri(kod, tarih, ulke, gv, igv) {
  if (!ulke) return null;
  const m = gv ? menseOrani(gv, kod, ulke) : null;
  const iv = gv && igv ? menseIgv(igv, gv, kod, ulke) : null;
  const g = m?.GV, i = iv?.elle ? null : iv;
  const gvYazi = m?.gtsHaric ? 'Sektörü kontrol et' : m?.secenekler?.length ? 'Rejim seçimi gerekir'
    : g?.ifade ? ozgulMetni(g.ifade) : sayisalYuzde(g?.oran);
  const igvYazi = !igv ? null : !igv.satirlar?.[kod] ? 'Uygulanmaz' : sayisalYuzde(i?.oran);
  return { m, GV: [gvYazi, m?.kaynak], İGV: [igvYazi, iv?.kaynak ?? igv?.meta?.url] };
}
function kodListeVergileri(kod, tarih, mense) {
  const host = el('span', '', 'kod-liste-vergiler'), d = donemBul(tarih);
  const vo = tarih >= d.baslangic && tarih <= d.bitis && kodGecerli(kod, tarih) ? vergiOzeti(kod,tarih) : null;
  for (const t of ['GV','İGV','ÖTV','KDV']) {
    const v = vergiKisa(vo?.[t]), c = el('span', '', 'kod-liste-vergi v-' + v.durum);
    const metin = v.durum === 'ozel' ? 'Özel hesap' : v.durum === 'secim' ? 'Seçim gerekir' : v.durum === 'yok' ? 'Kayıt yok' : v.metin;
    c.append(el('small',t));
    if (mense?.[t]) c.append(el('strong', mense[t][0] ?? 'Doğrulanmadı'), el('span', 'DÜ: ' + metin, 'kod-liste-du'));
    else c.append(el('strong', metin));
    c.title = mense?.[t] ? 'Ülke sütunu; tercih kendiliğinden uygulanmaz. DÜ: Diğer Ülkeler.' : v.durum === 'uygulanmaz' ? 'Uygulanmaz' : v.neden || vo?.[t]?.aciklama || metin;
    host.append(c);
  }
  return host;
}
function kodListeOnlemleri(kod, tarih, ulke, mense, no) {
  const det = el('details', '', 'kod-liste-onlem'), ozet = el('summary', 'İzinler ve önlemler'), govde = el('div');
  ozet.setAttribute('aria-label', 'İzinler ve önlemler · ' + noktali(kod));
  det.append(ozet, govde);
  det.addEventListener('toggle', async () => {
    if (!det.open || govde.childElementCount) return;
    const d = donemBul(tarih);
    if (tarih < d.baslangic || tarih > d.bitis || !kodGecerli(kod,tarih)) {
      govde.append(el('p', 'Kod ve tarih için önlemler doğrulanmadı. Resmî listeleri kontrol et.', 'muted')); return;
    }
    const gecerli = () => no === aramaNo && det.isConnected;
    const bekle = el('p','Listeler yükleniyor…','muted');
    const kaynak = el('p', '', 'kaynak');
    if (mense) for (const tur of ['GV','İGV']) if (mense[tur][1]) kaynak.append(dis(tur + ' ülke sütunu dayanağı', mense[tur][1]), ' ');
    if (kaynak.childNodes.length) govde.append(kaynak);
    const m = mense?.m, tarim = m?.tarimPayi;
    if (tarim) {
      const p = el('p', 'Tarım payı (' + ulke.ad + ' ülke sütunu): ' + (tarim.pay ? payMetni(tarim.pay) : 'Doğrulanmadı') + '. Belge ve dipnot şartlarını kontrol et. Diğer Ülkeler sütunuyla birlikte toplanmaz. ');
      if (tarim.url) p.append(dis('Karar ve liste', tarim.url)); govde.append(p);
      if (tarim.notlar?.length) {
        const notlar = el('ul', '', 'onlem-alt');
        for (const n of tarim.notlar) notlar.append(el('li', 'Dipnot ' + n.no + ': ' + n.metin));
        govde.append(notlar);
      }
    } else if (m?.EMY?.oran != null && Number(m.EMY.oran) > 0 && !m.EMY.elle) {
      const p = el('p', 'EMY (ülke sütunu): ' + sayisalYuzde(m.EMY.oran) + '. Uygulama şartlarını ve dipnotları kontrol et. ');
      if (m.kaynak) p.append(dis('Karar ve liste', m.kaynak)); govde.append(p);
    }
    const kkdf = kkdfRozeti(kod, tarih, KKDF.oran), p = el('p', 'KKDF: ' + (kkdf?.ipucu ?? 'Bu satırda otomatik oran yok. Ödeme şekli ve istisnaları kontrol et; sıfır varsayma.') + ' ');
    p.append(dis('Genel kural', KKDF.url)); govde.append(p);
    const gz = el('div'), onlemler = el('div');
    gz.append(el('h3', 'Gözetim', 'onlem-baslik'));
    const gzIcerik = el('div'); gz.append(gzIcerik);
    govde.append(bekle,gz,onlemler);
    const [g] = await Promise.allSettled([
      gozetimYukle(),
      vergiOnlemCiz(onlemler, kod, tarih, { mense: ulke?.ad ?? '', gecerli, atla: ['btb','kkdf'], emyKarsilastirma: Boolean(ulke), sira: ['izin','denetim','damping','korunma','kota'] }),
    ]);
    if (!gecerli()) return;
    bekle.remove();
    if (g.status === 'fulfilled') gozetimCiz(gzIcerik, g.value, kod, { tarih });
    else gzIcerik.append(el('p', 'Gözetim listesi yüklenemedi; TARA’dan kontrol et.', 'muted'));
    if (!onlemler.childElementCount) onlemler.append(el('p','Önlem listesi görüntülenemedi; resmî listelerden kontrol et.','muted'));
  });
  return det;
}
function kodListeSayfala(sayfa,sayi) {
  const n=Math.ceil(sayi/KOD_SAYFA);
  if(n<=1)return null;
  const li=el('li','','kod-liste-sayfalama'), etik=el('label','Sayfa '), sec=el('select');sec.setAttribute('aria-label','Sonuç sayfası');
  for(let i=0;i<n;i++)sec.append(Object.assign(el('option',(i+1)+' / '+n),{value:i,selected:i===sayfa}));
  const git=async i=>{await ara(i);$('oneriler').scrollIntoView({block:'start'});};
  sec.addEventListener('change',()=>git(Number(sec.value)));etik.append(sec);
  const once=el('button','‹ Önceki'),sonra=el('button','Sonraki ›');once.type=sonra.type='button';once.disabled=sayfa===0;sonra.disabled=sayfa>=n-1;
  once.onclick=()=>git(sayfa-1);sonra.onclick=()=>git(sayfa+1);
  li.append(once,etik,sonra);return li;
}
async function ara(sayfa=0) {
  const q = $('q').value.trim(), ol = $('oneriler'), no = ++aramaNo;
  const onek=q.replace(/[\s.]/g,''), kodla=/^[\d.\s]+$/.test(q), kodListesi=kodla&&/^\d{1,12}$/.test(onek);
  ol.classList.toggle('kod-listesi',kodListesi);
  if(kodListesi)$('kod-sonuc-yeri').append(ol);
  else { $('arama').append(ol); if(!$('agac-arama').hidden)agacAramaTemizle(); }
  if (!kodListesi && q.length < 2) { ol.hidden = true; return; }
  const kul = kodla ? null : kullanilmisSorgu(q); // “ikinci el torna tezgahı”: konu ile eşyanın adı ayrılır
  const petrol = kodla || kul ? '' : petrolSorgu(q), konu = kul?.genel || petrol === 'konu';
  const kulVeri = kul && await kullanilmisYukle($('tarih').value || bugun).catch(() => null);
  await Promise.all([cetvel(), kodla ? null : metinYukle()]); if (no !== aramaNo) return;
  // “ikinci el 6309”: konunun yanına kod da yazılabilir
  const eslesen=kodListesi?satirlar.filter(r=>r[0].length===12&&r[0].startsWith(onek)).sort((a,b)=>a[0].localeCompare(b[0])):[];
  if(sayfa*KOD_SAYFA>=eslesen.length)sayfa=0;
  const sonuc = kodListesi ? eslesen.slice(sayfa*KOD_SAYFA,(sayfa+1)*KOD_SAYFA).map(r=>({gtip:r[0],tanim:r[1],ust:r[2]??''})) : kodla ? [] : konu ? [] : /^[\d.\s]+$/.test(kul?.ad ?? '') ? kodlaAra(satirlar, kul.ad, 12) : adaGoreAra(idx, kul?.ad ?? q, kul ? 8 : 5);
  const tarih = $('tarih').value || bugun, ulke = kodListesi ? ulkeBul($('liste-mense').value) : null;
  const [gvHam, igvHam] = ulke && sonuc.length ? await Promise.all([gvUlkeleriYukle(tarih).catch(() => null), igvUlkeleriYukle(tarih).catch(() => null)]) : [null,null];
  if (no !== aramaNo) return;
  const gv = tablodaGecerli(gvHam,tarih) ? gvHam : null, igv = tablodaGecerli(igvHam,tarih) ? igvHam : null;
  if (kodListesi) listeSayfa = sayfa;
  const gtipSatirlari = sonuc.map(s => {
    let mense;
    const li = el('li', '', kodListesi?'kod-liste-satir':''), b = el('button'); b.type = 'button';
    if(kodListesi){
      b.dataset.gtip=s.gtip;
      const esya=el('span','','kod-liste-esya');esya.append(el('span',noktali(s.gtip),'num agac-kod'),el('strong',s.tanim),el('small',s.ust));
      const gecerliKod = kodGecerli(s.gtip,tarih);
      mense = listeMenseSatiri(s.gtip,tarih,ulke,gecerliKod ? gv : null,gecerliKod ? igv : null);
      b.append(esya,kodListeVergileri(s.gtip,tarih,mense));
    }else b.append(el('span', noktali(s.gtip), 'num agac-kod'), ' ', s.tanim, el('small', s.ust));
    const kunyeler = vergiKunyeOzeti(vergiDayanaklari(s.gtip, $('tarih').value || bugun));
    if (kunyeler) b.append(kunyeler);
    if (kulVeri) b.append(el('small', 'Kullanılmışsa: ' + listeOzeti(kulVeri, s.gtip), 'oneri-kul'));
    b.addEventListener('click', () => { if(kodListesi){agacAramaKodAc(s.gtip);return;} clearTimeout(zaman); ++aramaNo; ol.hidden = true; $('q').value = noktali(s.gtip); if (kul) { kullanilmisAc(s.gtip); gorunenBolum = 'belge-bolum'; history.replaceState(null, '', location.pathname + location.search + '#belge-bolum'); } kartGoster(s.gtip); });
    li.append(b);
    if (kodListesi) li.append(kodListeOnlemleri(s.gtip,tarih,ulke,mense,no));
    return li;
  });
  const mevzuat = kodla ? [] : mevzuatAra(q, { belgeler: BELGELER, rehberler: REHBERLER, metinler }, 6);
  const parcalar = [];
  if(kodListesi){
    const durum=el('li','','kod-liste-durum'), metin=el('div');metin.append(el('strong',eslesen.length.toLocaleString('tr-TR')+' GTİP'),el('small',eslesen.length?(sayfa*KOD_SAYFA+1)+'–'+(sayfa*KOD_SAYFA+sonuc.length)+' gösteriliyor':'Eşleşen GTİP bulunamadı'));
    const bilgi=el('small',CETVEL.yil+' son kayıtlı cetvel · Vergiler: '+tr($('tarih').value||bugun) + (ulke ? ' · ' + ulke.ad + ' ülke sütunu (karşılaştırma); DÜ = Diğer Ülkeler. Belge teyidi bu listede yapılmaz.' : ' · Diğer Ülkeler; menşe ve özel şartlar için GTİP kartını aç.'));
    durum.append(metin,bilgi);durum.setAttribute('role','status');durum.dataset.toplam=eslesen.length;parcalar.push(durum);
  }
  // Pozisyona (4 hane) ya da alt pozisyona göre arama: başlık, kod sayısı ve hepsini Sörf'te açma bağlantısı.
  if (kodListesi && onek.length >= 4 && onek.length < 12) {
    const say = eslesen.length;
    if (say) {
      const agac = await agacYukle(onek.slice(0, 2)); if (no !== aramaNo) return;
      const poz = agac?.satirlar.find(r => r[0] === onek.slice(0, 4)), alt = onek.length > 4 ? agac?.satirlar.find(r => r[0] === onek) : null;
      const li = el('li', '', 'oneri-pozisyon'), a = el('a');
      a.href = '../sorf/#' + onek;
      a.append(el('span', agacKod(onek), 'num agac-kod'), ' ', el('span', (alt ?? poz)?.[2] ?? 'Pozisyon', 'oneri-poz-ad'), el('small', say + ' kod · GTİP Sörfü’nde önlemleriyle karşılaştır ›'));
      li.append(a); parcalar.push(li);
      const dPanel = vergiDayanagiPanel(vergiDayanaklari(onek, $('tarih').value || bugun, { altKodlar: true }));
      if (dPanel) {
        const b = el('li', '', 'oneri-vergi-dayanagi'); b.append(dPanel); parcalar.push(b);
      }
    }
  }
  if (!kodla) parcalar.push(...karar.oneriler(q, kod => { ol.hidden = true; kartGoster(kod); }));
  if (kul) parcalar.push(grupBasligi('Kullanılmış eşya ithalatı'), kullanilmisOnerisi(kul));
  if (petrol) parcalar.push(grupBasligi('Petrol muafiyeti'), ...petrolOnerisi(petrol));
  if (!kodla && !konu) parcalar.push(grupBasligi('GTİP', gtipSatirlari.length));
  if(kodListesi&&gtipSatirlari.length){
    const fNo=[...new Set(eslesen.map(s=>s[0].slice(0,2)))];
    const fasillar=new Map(await Promise.all(fNo.map(async f=>[f,await fasilYukle(f)])));
    if(no!==aramaNo)return;
    agacAramaCiz(eslesen,onek,fasillar,sonuc[0]?.gtip);
    const ust=el('li','','kod-liste-kolonlar');ust.append(el('span','GTİP ve eşya tanımı'),...['GV','İGV','ÖTV','KDV'].map(t=>el('span',t)));parcalar.push(ust);
    let f='',p='',a='';
    for(let i=0;i<sonuc.length;i++){
      const kod=sonuc[i].gtip,fas=fasillar.get(kod.slice(0,2)),nf=kod.slice(0,2),np=kod.slice(0,4),na=kod.slice(0,6);
      if(nf!==f){f=nf;p='';a='';parcalar.push(kodListeBasligi('Fasıl',f,fas?.baslik,'kod-grup-fasil'));}
      if(np!==p){p=np;a='';parcalar.push(kodListeBasligi('Pozisyon',p,fas?.tanimlar?.[p],'kod-grup-poz'));}
      if(na!==a){a=na;parcalar.push(kodListeBasligi('Alt pozisyon',a,fas?.tanimlar?.[a],'kod-grup-alt'));}
      parcalar.push(gtipSatirlari[i]);
    }
    const sayfalama=kodListeSayfala(sayfa,eslesen.length);if(sayfalama)parcalar.push(sayfalama);
  }else if (!konu) { if(kodListesi)agacAramaCiz([],onek,new Map(),'');parcalar.push(...(gtipSatirlari.length ? gtipSatirlari : [el('li', kodla ? 'Bu önekle kod yok. Daha kısa bir kod dene.' : 'Cetvel tanımlarında eşleşme yok.', 'muted')]));}

  // Kod kesin değilse soru: sonuçların pozisyonları (en çok üç) “Ne sormalı?” bölümünde açılır.
  const pozlar = kodla ? (onek.length >= 4 && onek.length < 12 && sonuc.length ? [onek.slice(0, 4)] : []) : [...new Set(sonuc.map(s => s.gtip.slice(0, 4)))].slice(0, 3);
  if (pozlar.length) {
    const li = el('li', '', 'oneri-soru'); li.append(el('span', 'Ne sormalı?', 'oneri-tur'));
    for (const p of pozlar) { const b = el('button', p.slice(0, 2) + '.' + p.slice(2), 'num'); b.type = 'button'; b.setAttribute('aria-label', 'Ne sormalı: ' + p.slice(0, 2) + '.' + p.slice(2)); b.addEventListener('click', () => { ol.hidden = true; soru.ac(p, pozlar, kodla ? '' : q); bolumeGit('#soru-bolum'); }); li.append(b); }
    parcalar.push(li);
  }
  if (!kodla) parcalar.push(grupBasligi('Mevzuat ve rehberler', mevzuat.length), ...(mevzuat.length ? mevzuat.map(h => mevzuatSatiri(h, q)) : [el('li', 'Kısa listede eşleşme yok.', 'muted')]), butunMevzuat(q));
  ol.replaceChildren(...parcalar);
  ol.hidden = false;
  ol.removeAttribute('aria-busy');
}
$('q').addEventListener('input', () => { clearTimeout(zaman); ++aramaNo; $('oneriler').hidden=true; zaman = setTimeout(ara, 120); });
$('q').addEventListener('keydown', e => { if (e.key === 'Escape') $('oneriler').hidden = true; });
$('arama').addEventListener('submit', e => {
  e.preventDefault();
  const d = $('q').value.replace(/\D/g, '');
  if (d.length === 12) { clearTimeout(zaman); ++aramaNo; $('oneriler').hidden = true; if (kullanilmisSorgu($('q').value)) { kullanilmisAc(d); gorunenBolum = 'belge-bolum'; history.replaceState(null, '', location.pathname + location.search + '#belge-bolum'); } kartGoster(d); } else ara();
});
$('tarih').addEventListener('change', () => { if (aktif || istenen.length === 12) kartGoster(aktif || istenen); if (!$('oneriler').hidden) { if ($('oneriler').classList.contains('kod-listesi')) listeMenseYenile(); else ara(); } soru.yenile(); });
$('kopyala').addEventListener('click', async () => {
  const b = $('kopyala');
  try { await navigator.clipboard.writeText(noktali(aktif)); b.textContent = 'Kopyalandı'; } catch { b.textContent = 'Kopyalanamadı; kodu elle seç'; }
  setTimeout(() => { b.textContent = 'GTİP’i kopyala'; }, 2500);
});
// Rehberler ve mevzuat dizini (eski “Mevzuat ve rehberler” sayfasının içeriği, burada katlanmış).
const trT = d => d ? d.split('-').reverse().join('.') : '';
const belgeById = new Map(BELGELER.map(b => [b.id, b]));
// Mevzuat dizinindeki belge → madde metni kaynağı (data/mevzuat-metin.js)
const METIN_BELGE = { '4458': 'GK', '5607': '5607', '4760': 'OTV', '3065': 'KDV', '3093': 'TRT', 'gumruk-yonetmeligi': 'GY', '2007-13033': 'KDVK' };
atifAcici();
$('rehberler').replaceChildren(...REHBERLER.map(r => {
  const box = el('details', '', 'rehber'); box.id = 'rehber-' + r.id;
  const sum = el('summary'); sum.append(el('strong', r.baslik)); box.append(sum, el('p', r.ozet, 'muted'));
  const ol = el('ol');
  for (const a of r.adimlar) {
    const li = el('li', a.metin), refs = el('span', '', 'refs');
    for (const d of a.dayanak) {
      const b = belgeById.get(d.belge); if (!b) continue;
      const yazi = (b.no ? b.no + ' ' : '') + (d.madde ? 'm.' + d.madde : b.ad);
      const ref = d.madde && METIN_BELGE[b.id] ? METIN_BELGE[b.id] + ':m.' + d.madde : null;
      if (ref && metinAnahtari(ref)) { const x = el('button', yazi, 'ref ref-metin'); x.type = 'button'; x.dataset.ref = ref; x.title = 'Maddenin metnini aç'; refs.append(' ', x); }
      else refs.append(' ', dis(yazi, (d.madde && b.maddeler?.find(m => m.no === d.madde)?.url) || b.url));
    }
    li.append(refs); ol.append(li);
  }
  box.append(ol, el('small', 'Son kontrol: ' + trT(r.kontrol), 'muted'));
  return box;
}));
$('dizin').replaceChildren(...BELGELER.map(b => { const li = el('li'); li.append(dis(b.ad, b.url), el('small', ' ' + b.tur + (b.no ? ' · ' + b.no : '') + (b.kontrol ? ' · kontrol ' + trT(b.kontrol) : ''), 'muted')); return li; }));
function listeMenseYenile() {
  $('oneriler').setAttribute('aria-busy', 'true');
  for (const b of $('oneriler').querySelectorAll('button')) b.disabled = true;
  for (const d of $('oneriler').querySelectorAll('.kod-liste-onlem')) d.hidden = true;
  for (const v of $('oneriler').querySelectorAll('.kod-liste-vergi strong, .kod-liste-du')) v.textContent = '…';
  const sira = aramaNo + 1;
  ara(listeSayfa).finally(() => { if (aramaNo === sira) $('oneriler').removeAttribute('aria-busy'); });
}
menseSecimKur($('liste-mense'), $('liste-mense-ara'), $('liste-mense-durum'));
$('liste-mense').addEventListener('change', listeMenseYenile);
menseSecimKur($('mense'), $('mense-ara'), $('mense-ara-durum'));
$('mense').addEventListener('change', () => { $('liste-mense').value = $('mense').value; if (istenen || aktif) kartGoster(istenen || aktif); });

const params = new URLSearchParams(location.search);
$('tarih').value = /^\d{4}-\d{2}-\d{2}$/.test(params.get('tarih') ?? '') ? params.get('tarih') : bugun;
$('liste-mense').value = $('mense').value = ulkeBul(params.get('mense') ?? '')?.ad ?? '';
genelYukle().then(g => $('guncellik').replaceChildren(...guncellik(g.kaynak).map(s => { const li = el('li'); li.append(el('strong', s.ad + ': ')); li.append(s.url ? dis(s.metin, s.url) : s.metin); return li; })));
takipCiz();
const ihracatGenel = () => {
  if (!$('ihracat-genel').open || $('ihracat-genel-liste').children.length) return;
  import('../modules/ihracat-kontrol.js').then(m => $('ihracat-genel-liste').replaceChildren(...m.kodsuzSatirlar()), () => $('ihracat-genel-liste').replaceChildren(el('li', 'Liste yüklenemedi. Bağlantını kontrol edip yeniden aç.')));
};
$('ihracat-genel').addEventListener('toggle', ihracatGenel); ihracatGenel(); // adresten gelindiyse yer-ac.js bölümü bu satırdan önce açmış olabilir
// Notlar ve izahname başka sayfadan doğrudan açılabilir. İzahname sonradan dolup sayfayı uzattığı için yer bir kez daha hizalanır; kişi sayfaya dokunduysa bırakılır.
function altYereHizala() {
  const yer = location.hash, d = aktif;
  if (!d || !['#notlar-bolum', '#izahname-bolum'].includes(yer)) return;
  const dur = new AbortController();
  for (const o of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(o, () => dur.abort(), { signal: dur.signal, passive: true });
  izahnameHazir?.then(() => { if (!dur.signal.aborted && aktif === d && location.hash === yer) dispatchEvent(new CustomEvent('yer-ac', { detail: yer })); dur.abort(); });
}
const ilk = (params.get('gtip') ?? '').replace(/\D/g, '');
if (!ilk && params.get('q')) { $('q').value = params.get('q').slice(0, 100); ara(); }
if (ilk.length === 12 || ilk.length > 12) kartGoster(ilk, { gecmis: false }).then(() => { if (location.hash !== '#btb-kap') bolumeGit(location.hash || '#ozet', {odakla: Boolean(location.hash)}); altYereHizala(); });
else if (ilk) { $('q').value = agacKod(ilk); ara(); }
else genelYukle().then(() => { if (!aktif) $('agac').replaceChildren(bolumGezgini('', true)); });
if (!ilk || ilk.length < 12) bolumeGit(location.hash || '#ozet', {odakla: Boolean(location.hash)});
