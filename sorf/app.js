import { dayanakKodu, vergiDayanaklari, vergiDayanagiPanel, vergiKunyeOzeti } from '../modules/vergi-dayanagi.js?v=dogrudan-kunye';
import { hizliOtvPanel, ozelListePanel } from '../modules/hizli-otv.js';
import { sorfCevrimdisi } from './cevrimdisi.js';
import { KULTUR_KAYNAK, KULTUR_DEGISIKLIK } from '../modules/kultur-kesintisi.js';
// GTİP Sörfü: tarife cetvelini satır satır gezme. Motor: modules/sorf.js
import { veriYukle, satirOzeti, fasilSatirlari, sayfaGruplari, suz, tablo, noktali, ONLEMLER, SUZGEC_ONLEMLERI, VERGILER, DURUM_YAZI } from '../modules/sorf.js?v=474-haddi';
import { ebtiEsle, ebtiPanel } from '../modules/ebti.js';
import { crossEsle, crossPanel } from '../modules/cross.js';
import { kullanilmisBul } from '../modules/kullanilmis.js';
import { kullanilmisPanel } from '../modules/kullanilmis-panel.js';
import { kullanilmisSorgu } from '../modules/kullanilmis-rehber.js';
import { petrolBul, petrolSorgu } from '../modules/petrol.js';
import { petrolPanel } from '../modules/petrol-panel.js';
import { xlsxYaz } from '../modules/xlsx-mini.js';
import { kapsamUyarisi } from '../modules/veri-kapsami.js';
import { adaGoreAra, cetvelIndeksi } from '../modules/gtip-ad-arama.js';
import { tazelik, tazelikUyarisi, trTarih, ESKI_GUN } from '../modules/veri-tazelik.js';

const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const SAYFA = 50;
const bugun = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
const paket = await sorfCevrimdisi();
const tarih = paket.date ?? bugun();

// Fare/trackpad ile Sörf açık kalsın; dokunmatik mobilde mevcut sekmede devam et.
const masaustu = matchMedia('(hover: hover) and (pointer: fine)');
function arastirmaHedefi(a) {
  a.relList.add('noopener');
  if (masaustu.matches) a.target = '_blank';
  else a.removeAttribute('target');
}
const arastirmaHedefleriniGuncelle = () => document.querySelectorAll('.sidebar a[href="../kart/"], .mobile-nav a[href="../kart/"], .sorf-git, .sorf-kisa a').forEach(arastirmaHedefi);
arastirmaHedefleriniGuncelle();
masaustu.addEventListener('change', arastirmaHedefleriniGuncelle);

const durum = { kapsam: 'fasil', fasil: '01', sayfa: 0, satirlar: [], fasilHazir: false, is: 0 };
let veri = null, genel = null;
const agacOnbellek = new Map();
function agacYukle(f) {
  if (agacOnbellek.has(f)) return agacOnbellek.get(f);
  const istek = fetch(new URL('../data/tarife/agac/' + f + '.json', import.meta.url))
    .then(r => { if (!r.ok) throw new Error(f); return r.json(); })
    .catch(hata => { agacOnbellek.delete(f); throw hata; });
  agacOnbellek.set(f, istek);
  return istek;
}
function excelHazir(satirlar = []) {
  durum.gorunen = satirlar;
  $('excel').disabled = !satirlar.length;
}
function yuklemeBaslat(mesaj) {
  clearTimeout(zaman);
  excelHazir();
  $('durum').textContent = mesaj;
  for (const id of ['liste', 'sayfa-ust', 'sayfa-alt']) $(id).replaceChildren();
}
function yuklemeHatasi(mesaj, tekrar) {
  const dugme = el('button', 'Yeniden dene');
  dugme.type = 'button';
  dugme.onclick = tekrar;
  $('durum').replaceChildren(mesaj + ' ', dugme);
}

// ---- Süzgeç denetimleri
for (const o of SUZGEC_ONLEMLERI) {
  const l = el('label', '', 'sorf-cip'); const c = Object.assign(el('input'), { type: 'checkbox', value: o.id });
  l.append(c, ' ' + (o.id === 'emy' ? 'Ek mali yükümlülük (EMY)' : o.kisa)); l.title = o.ad; $('onlem-secim').append(l);
}
const secim = () => {
  const secili = [...document.querySelectorAll('#onlem-secim input:checked, #ebti-suz:checked:not(:disabled), #cross-suz:checked:not(:disabled)')].map(x => x.value);
  // “ikinci el torna”: konu sözcükleri cetvelde geçmez, eşyanın adı aranır. Yalnız “kullanılmış makine” yazılırsa kullanılmış eşya listesi gösterilir.
  const kul = kullanilmisSorgu($('ara').value);
  if (kul?.genel && !secili.includes('kullanilmis')) secili.push('kullanilmis');
  const petrol = kul ? '' : petrolSorgu($('ara').value); // “PETR1”: cetvelde geçmez, bölümün göründüğü kodlar listelenir
  return { secili, kul, petrol, metin: petrol === 'konu' ? '' : !kul ? $('ara').value : kul.genel ? '' : kul.ad, olasiDahil: $('olasi').checked,
    vergi: $('vergi-suz').value ? { tur: $('vergi-suz').value.split(':')[0], durum: $('vergi-suz').value.split(':')[1] } : null };
};

// ---- Satır özetlerini parça parça hesapla (telefon donmasın)
const bekle = () => new Promise(r => setTimeout(r, 0));
async function ozetle(satirlar, is, ilerleme) {
  for (let i = 0; i < satirlar.length; i++) {
    if (is !== durum.is) return false;
    satirlar[i].ozet ??= satirOzeti(satirlar[i].gtip, tarih, veri);
    if (i % 60 === 59) { ilerleme?.(i + 1); await bekle(); }
  }
  return is === durum.is;
}

async function fasilAc(f) {
  const is = ++durum.is; durum.fasil = f; durum.sayfa = 0; durum.kapsam = 'fasil'; durum.fasilHazir = false;
  $('fasil').value = f; $('kapsam').value = 'fasil'; $('fasil-kutu').hidden = false; $('pozisyon-kutu').hidden = false;
  yuklemeBaslat('Fasıl ' + f + ' yükleniyor…');
  $('pozisyon').disabled = true;
  try {
    const agac = await agacYukle(f), satirlar = fasilSatirlari(agac);
    if (is !== durum.is) return;
    pozisyonDoldur(agac);
    const tamam = await ozetle(satirlar, is, n => { $('durum').textContent = 'Fasıl ' + f + ': ' + n + ' / ' + satirlar.length + ' satır hesaplandı…'; });
    if (!tamam) return;
    durum.satirlar = satirlar;
    durum.fasilHazir = true;
    $('pozisyon').disabled = false;
    adresYaz();
    ciz();
  } catch { if (is === durum.is) yuklemeHatasi('Fasıl ' + f + ' yüklenemedi.', () => fasilAc(f)); }
}

// Tüm cetvel: önce tanım ve kodla süz (hızlı), sonra yalnız kalanların özetini hesapla; önlem süzgeci varsa hepsini hesaplar.
async function hepsiAc() {
  const is = ++durum.is; durum.kapsam = 'hepsi'; durum.sayfa = 0; $('fasil-kutu').hidden = true; $('pozisyon-kutu').hidden = true;
  yuklemeBaslat('Cetvel süzülüyor…');
  if (!durum.tumu) {
    $('durum').textContent = 'Cetvel yükleniyor…';
    try { durum.tumu = (await Promise.all(fasillar().map(f => agacYukle(f.no)))).flatMap(fasilSatirlari); }
    catch { if (is === durum.is) yuklemeHatasi('Cetvel yüklenemedi.', hepsiAc); return; }
    if (is !== durum.is) return;
  }
  const s = secim();
  let adaylar = suz(durum.tumu, { metin: s.metin });
  // Eşya adıyla aramada Araştırma'daki ad aramasını da kullan (eş anlamlılar: “cep telefonu” → akıllı telefonlar).
  const q = s.metin.trim();
  if (q && !/^[\d\s.]+$/.test(q)) {
    try {
      const bulunan = adaGoreAra(await cetvelIndeksi(), q, 150).map(x => x.gtip.replace(/\D/g, ''));
      if (is !== durum.is) return;
      const varOlan = new Set(adaylar.map(r => r.gtip)), harita = durum.harita ??= new Map(durum.tumu.map(r => [r.gtip, r]));
      adaylar = [...bulunan.filter(g => !varOlan.has(g)).map(g => harita.get(g)).filter(Boolean), ...adaylar];
    } catch { /* ad indeksi yüklenemezse yalnız sözcük eşleşmesi */ }
  }
  if (is !== durum.is) return;
  if (!s.metin.trim() && !s.secili.length && !s.vergi && !s.petrol) {
    durum.satirlar = []; $('durum').textContent = 'Tüm cetvelde ' + durum.tumu.length.toLocaleString('tr-TR') + ' GTİP var. Bir kod öneki, eşya adı ya da önlem seç.'; $('sayfa-ust').replaceChildren(); $('sayfa-alt').replaceChildren(); return;
  }
  // Yalnız konu yazıldıysa listedeki kodlar yeter; cetvelin tamamı hesaplanmaz.
  if (s.petrol === 'konu') adaylar = adaylar.filter(r => petrolBul(r.gtip, tarih));
  if (s.kul?.genel) adaylar = adaylar.filter(r => kullanilmisBul(veri.kullanilmis, r.gtip));
  if (s.secili.includes('cross')) adaylar = adaylar.filter(r => crossEsle(veri.cross, r.gtip).length > 0);
  if (s.secili.includes('ebti')) adaylar = adaylar.filter(r => ebtiEsle(veri.ebti, r.gtip)?.adet > 0);
  const tamam = await ozetle(adaylar, is, n => { $('durum').textContent = 'Tüm cetvel: ' + n.toLocaleString('tr-TR') + ' / ' + adaylar.length.toLocaleString('tr-TR') + ' satır hesaplandı…'; });
  if (!tamam) return;
  durum.satirlar = adaylar; ciz();
}

// ---- Çizim
function sayfala(kutu, toplam) {
  const n = Math.max(1, Math.ceil(toplam / SAYFA)); kutu.replaceChildren();
  if (n < 2) return;
  const dug = (y, s, ad) => { const b = el('button', y); b.type = 'button'; b.setAttribute('aria-label', ad); b.disabled = s === durum.sayfa || s < 0 || s >= n;
    b.onclick = () => { durum.sayfa = s; ciz(); $('durum').scrollIntoView({ block: 'start' }); }; return b; };
  // Sayfa seçimi: her sayfanın ilk GTİP'iyle, istenen sayfaya doğrudan gidilir.
  const sec = el('select', '', 'sayfa-sec'); sec.setAttribute('aria-label', 'Sayfaya git');
  for (let i = 0; i < n; i++) { const ilk = durum.gorunen?.[i * SAYFA]?.gtip; sec.append(Object.assign(el('option', 'Sayfa ' + (i + 1) + ' / ' + n + (ilk ? ' · ' + noktali(ilk).slice(0, 10) + '…' : '')), { value: i, selected: i === durum.sayfa })); }
  sec.onchange = () => { durum.sayfa = Number(sec.value); ciz(); $('durum').scrollIntoView({ block: 'start' }); };
  kutu.append(dug('«', 0, 'İlk sayfa'), dug('‹', durum.sayfa - 1, 'Önceki sayfa'), sec, dug('›', durum.sayfa + 1, 'Sonraki sayfa'), dug('»', n - 1, 'Son sayfa'));
}

// Tüm cetvelde metin süzgeci adaylar seçilirken uygulandı (ad aramasıyla gelenler sözcüğü içermeyebilir).
const sonuc = () => suz(durum.satirlar, durum.kapsam === 'hepsi' ? { ...secim(), metin: '' } : secim());

function ciz() {
  const s = sonuc(), toplam = durum.satirlar.length;
  excelHazir(s);
  if (durum.sayfa * SAYFA >= s.length) durum.sayfa = 0;
  const yer = durum.kapsam === 'fasil' ? 'Fasıl ' + durum.fasil + ' (' + (fasilAdi(durum.fasil) ?? '') + ')' : 'Tüm cetvel';
  $('durum').textContent = yer + ': ' + toplam.toLocaleString('tr-TR') + ' GTİP' + (s.length !== toplam ? ', süzgece uyan ' + s.length.toLocaleString('tr-TR') : '') + '.' + (secim().kul && s.length ? ' Satırı aç: izin, asgari kıymet ve başvuru yolu “Kullanılmış eşya” altında.' : '') +
    ({ konu: s.length ? ' Satırı aç: petrol muafiyeti arama ve üretim için ayrı yazıyor.' : '', ipucu: ' Petrol arama ve üretimindeki muafiyet için PETR1 yaz.' }[secim().petrol] ?? '');
  sayfala($('sayfa-ust'), s.length); sayfala($('sayfa-alt'), s.length);
  // Süzgeç gecikmeyle yeniden çizer; bu arada açılan satır kapanmasın.
  const liste = $('liste'), acik = new Set([...liste.querySelectorAll('.sorf-satir[open]')].map(d => d.dataset.gtip)); liste.replaceChildren();
  const onek = dayanakKodu(secim().metin);
  if (s.length && onek && onek.length < 12) {
    const p = vergiDayanagiPanel(vergiDayanaklari(onek, tarih, { altKodlar: true }), { baslik: 'Aranan koda ait vergi dayanakları' });
    if (p) liste.append(p);
  }
  if (!s.length) { liste.append(el('p', 'Süzgece uyan GTİP yok.', 'muted')); return; }
  for (const { satir, basliklar } of sayfaGruplari(s.slice(durum.sayfa * SAYFA, (durum.sayfa + 1) * SAYFA))) {
    for (const { tanim, derinlik } of basliklar) {
      const baslik = el('h' + Math.min(2 + derinlik, 6), tanim, 'sorf-ara-baslik');
      baslik.style.setProperty('--sorf-baslik-derinlik', Math.min(derinlik, 4));
      liste.append(baslik);
    }
    const d = satirCiz(satir); d.open = acik.has(satir.gtip); liste.append(d);
  }
}

function satirCiz(r) {
  const d = el('details', '', 'sorf-satir'); d.dataset.gtip = r.gtip; const ozet = el('summary');
  const bas = el('div', '', 'sorf-bas');
  const tanim = el('span', '', 'sorf-tanim');
  if (r.tire > 0) {
    const cizgiler = Array(r.tire).fill('-').join(' ');
    tanim.append(el('span', cizgiler, 'sorf-tire'), ' ');
  }
  tanim.append(r.tanim);
  bas.append(el('span', noktali(r.gtip), 'sorf-kod'), tanim);
  const yol = el('div', r.yol.join(' › '), 'sorf-yol');
  const vergi = el('div', '', 'sorf-vergiler');
  for (const t of VERGILER) { const x = r.ozet.vergi[t]; const c = el('span', '', 'sorf-vergi v-' + x.durum); c.append(el('b', t), ' ' + x.metin); if (x.durum === 'uygulanmaz') c.title = 'uygulanmaz'; vergi.append(c); }
  const rozet = el('div', '', 'sorf-rozetler');
  const had = el('span', '474 vergi haddi: ' + (r.ozet.vergiHaddi?.metin ?? 'Doğrulanmadı'), 'sorf-rozet');
  had.title = 'Kanuni referans; ayrı bir vergi değildir.'; rozet.append(had);
  const otv = r.ozet.vergi.ÖTV;
  for (const o of ONLEMLER) {
    const x = r.ozet.onlem[o.id]; if (!['var', 'olasi', 'kontrol', 'yuklenemedi'].includes(x.durum)) continue;
    const c = el('span', o.kisa + (x.etiket ? ' ' + x.etiket : '') + (x.durum === 'var' ? '' : ' · ' + DURUM_YAZI[x.durum]), 'sorf-rozet r-' + x.durum);
    c.title = x.metin ?? (o.ad + ': ' + DURUM_YAZI[x.durum]); rozet.append(c);
  }
  if (r.ozet.kkdfRozet) {
    const c = el('span', 'KKDF', 'sorf-rozet r-var');
    c.title = r.ozet.kkdfRozet.ipucu;
    rozet.append(c);
  }
  if (r.ozet.ebti?.adet > 0) {
    const c = el('span', 'AB EBTI', 'sorf-rozet r-var sorf-ebti-rozet');
    c.title = 'Ortak HS6: ' + r.ozet.ebti.adet + ' AB kararı'; rozet.append(c);
  }
  if (r.ozet.cross > 0) {
    const c = el('span', 'ABD CROSS', 'sorf-rozet r-var sorf-cross-rozet');
    c.title = 'Ortak HS6: ' + r.ozet.cross + ' doğrulanmış ABD kararı'; rozet.append(c);
  }
  const vergiDayanakKayitlari = vergiDayanaklari(r.gtip, tarih);
  if (vergiDayanakKayitlari.length) rozet.append(el('span', 'Vergi dayanağı', 'sorf-rozet r-var'));
  ozet.append(bas, yol, vergi, rozet);
  if (otv.neden) { const p = el('p', '', 'sorf-otv-neden'); p.append(el('b', 'Neden özel?'), ' ' + otv.neden); ozet.append(p); }
  const kunyeler = vergiKunyeOzeti(vergiDayanakKayitlari);
  if (kunyeler) ozet.append(kunyeler);
  d.append(ozet);
  d.addEventListener('toggle', () => { if (d.open && !d.dataset.dolu) { d.dataset.dolu = '1'; d.append(ayrinti(r, vergiDayanakKayitlari)); } });
  return d;
}

// Kod ve satırın hesaplandığı gün Araştırma'ya taşınır; yer verilirse o bölüm açılır.
const arastirmaAdresi = (gtip, yer = '') => '../kart/?' + new URLSearchParams({ gtip, tarih }) + yer;
const KISAYOLLAR = [['Notlar', '#notlar-bolum'], ['İzahname', '#izahname-bolum'], ['Gerekçe', '#gerekce-kap']];
function kisayollar(gtip) {
  const n = el('nav', '', 'sorf-kisa'); n.setAttribute('aria-label', noktali(gtip) + ' için Araştırma kısayolları');
  for (const [ad, yer] of KISAYOLLAR) { const a = Object.assign(el('a', ad), { href: arastirmaAdresi(gtip, yer) }); arastirmaHedefi(a); n.append(a); }
  return n;
}

function ayrinti(r, vergiDayanakKayitlari) {
  const k = el('div', '', 'sorf-ayrinti');
  const a = Object.assign(el('a', 'Araştırma’da aç: bütün vergiler, önlemler ve kaynaklar', 'sorf-git'), { href: arastirmaAdresi(r.gtip) });
  arastirmaHedefi(a);
  k.append(a, kisayollar(r.gtip));
  const otvHesap = hizliOtvPanel(r.ozet.vergi.ÖTV.ozelSatirlar, r.ozet.vergi.ÖTV.ithalNotu) ?? ozelListePanel(r.ozet.vergi.ÖTV.ozelListe);
  if (otvHesap) k.append(otvHesap);
  const tanit = el('div'); k.append(tanit); // Görsel tanıtım kartı: yalnız hazır anlatımı olan kodda.
  import('../tanitim/kart.js').then(m => { const t = m.tanitimKarti(r.gtip); if (t) tanit.replaceWith(t); else tanit.remove(); }).catch(() => tanit.remove());
  const ul = el('ul');
  for (const s of r.ozet.ayrinti) {
    if (s.durum === 'yok' || (s.gizli && !secim().kul)) continue;
    const li = el('li'); li.append(el('strong', s.ad + ': '), s.metin);
    if (s.liste?.length) { const alt = el('ul'); for (const x of s.liste.slice(0, 6)) alt.append(el('li', x)); if (s.liste.length > 6) alt.append(el('li', '… ' + (s.liste.length - 6) + ' satır daha (Araştırma’da)')); li.append(alt); }
    if(s.id === 'emy') {
      for (const kaynak of s.kaynaklar ?? []) {
        li.append(' ', Object.assign(el('a', kaynak.authority), { href: kaynak.source, target: '_blank', rel: 'noopener' }),
          ' · Veri doğrulama aralığı: ' + trTarih(kaynak.start) + ' – ' + trTarih(kaynak.checkedThrough) + '.');
      }
    }
    const panel = s.id === 'kullanilmis' && veri.kullanilmis ? kullanilmisPanel(veri.kullanilmis, r.gtip, tarih, { acik: Boolean(secim().kul) }) : null;
    if (panel) li.append(panel);
    ul.append(li);
  }
  const kultur = r.ozet.onlem.kultur;
  if (kultur.ek) {
    const li = el('li');
    li.append(el('strong', 'Kültür kesintisi: '), kultur.metin + ' Ek liste, sıra ' + kultur.ek + '. ');
    for (const [ad, href] of [['2187 sayılı Karar', KULTUR_KAYNAK], ['10701 değişikliği', KULTUR_DEGISIKLIK]]) {
      li.append(Object.assign(el('a', ad), { href, target: '_blank', rel: 'noopener' }), ' ');
    }
    ul.append(li);
  }
  if (!ul.children.length) ul.append(el('li', 'Diğer vergi ve önlem listelerinde kayıt yok.'));
  const petrol = petrolPanel(r.gtip, tarih, { acik: secim().petrol === 'konu' });
  k.append(ul, ...(petrol ? [petrol] : []), ebtiPanel(r.gtip, veri.ebti), crossPanel(r.gtip, veri.cross));
  const dayanak = vergiDayanagiPanel(vergiDayanakKayitlari);
  if (dayanak) k.append(dayanak);
  return k;
}

// Saklı tutulan fasıllarda (77) satır yok; listeye alınmaz.
const fasillar = () => genel.bolumler.flatMap(b => b.fasillar).filter(f => f.dosya && !/saklı tutulmuştur/.test(f.baslik));
const fasilAdi = f => genel && fasillar().find(x => x.no === f)?.baslik;

// ---- Pozisyon seçimi ve adres (#85, #8517, #851713: kod öneki adreste durur, Araştırma'dan bağlantı verilebilir)
const pozKod = k => k.slice(0, 2) + '.' + k.slice(2);
function pozisyonDoldur(agac) {
  const sec = $('pozisyon'); sec.replaceChildren(Object.assign(el('option', 'Fasılın tümü'), { value: '' }));
  for (const r of agac.satirlar) if (r[0].length === 4) { const t = String(r[2]); sec.append(Object.assign(el('option', pozKod(r[0]) + ' · ' + (t.length > 70 ? t.slice(0, 70) + '…' : t)), { value: r[0] })); }
  pozisyonEsle();
}
const onek = () => { const r = $('ara').value.replace(/[\s.]/g, ''); return /^\d{2,12}$/.test(r) ? r : ''; };
function pozisyonEsle() { const r = onek(), sec = $('pozisyon'); sec.value = r.length >= 4 && [...sec.options].some(o => o.value === r.slice(0, 4)) ? r.slice(0, 4) : ''; }
function adresYaz() { const r = onek(); history.replaceState(null, '', '#' + (durum.kapsam === 'fasil' ? (r.length > 2 && r.startsWith(durum.fasil) ? r : durum.fasil) : r)); }

// ---- Olaylar
let zaman = 0;
const yenile = () => {
  clearTimeout(zaman);
  excelHazir();
  for (const id of ['sayfa-ust', 'sayfa-alt']) $(id).replaceChildren();
  if (durum.kapsam === 'hepsi') ++durum.is; // Gecikme sırasında biten eski sonucu yayımlama.
  zaman = setTimeout(() => {
    durum.sayfa = 0;
    if (durum.kapsam === 'hepsi') hepsiAc();
    else if (durum.fasilHazir) { ciz(); adresYaz(); }
  }, 250);
};
$('ara').addEventListener('input', () => {
  // Fasıl kapsamında başka fasıldan bir kod yazılırsa o fasla geç.
  const r = $('ara').value.replace(/[\s.]/g, '');
  if (durum.kapsam === 'fasil' && /^\d{2,}/.test(r) && r.slice(0, 2) !== durum.fasil && fasilAdi(r.slice(0, 2))) { clearTimeout(zaman); fasilAc(r.slice(0, 2)); return; }
  // Konuyla arayan hangi fasla bakacağını bilmez: tüm cetvele geçilir.
  if (durum.kapsam === 'fasil' && (kullanilmisSorgu($('ara').value) || petrolSorgu($('ara').value) === 'konu')) { $('kapsam').value = 'hepsi'; clearTimeout(zaman); zaman = setTimeout(hepsiAc, 250); return; }
  pozisyonEsle(); yenile();
});
$('pozisyon').addEventListener('change', () => { $('ara').value = $('pozisyon').value ? pozKod($('pozisyon').value) : ''; durum.sayfa = 0; ciz(); adresYaz(); });
for (const id of ['olasi', 'vergi-suz', 'ebti-suz', 'cross-suz']) $(id).addEventListener('change', yenile);
$('onlem-secim').addEventListener('change', yenile);
$('kapsam').addEventListener('change', () => $('kapsam').value === 'hepsi' ? hepsiAc() : fasilAc(durum.fasil));
$('fasil').addEventListener('change', () => fasilAc($('fasil').value));
const kaydir = adim => { const o = [...$('fasil').options].map(x => x.value); const i = o.indexOf(durum.fasil) + adim; if (i >= 0 && i < o.length) fasilAc(o[i]); };
$('fasil-onceki').onclick = () => kaydir(-1); $('fasil-sonraki').onclick = () => kaydir(1);
$('excel').addEventListener('click', () => {
  const s = durum.gorunen ?? []; if (!s.length) return;
  const ad = 'gtip-sorfu-' + (paket.id ? 'cevrimdisi-' : '') + (durum.kapsam === 'fasil' ? 'fasil-' + durum.fasil : 'cetvel') + '-' + tarih + '.xlsx';
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([xlsxYaz(tablo(s), 'GTİP sörfü')], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })), download: ad });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
});

// ---- Veri güncelliği
const DURUM_ADI = { guncel: 'güncel', eski: 'kontrol et', 'suresi-gecti': 'aralık bitti', yuklenemedi: 'yüklenemedi' };
function tazelikCiz() {
  const satirlar = tazelik(veri, tarih), uyari = tazelikUyarisi(satirlar);
  const t = el('table', '', 'sorf-tazelik-tablo'), bas = el('tr');
  for (const h of ['Liste', 'Liste tarihi', 'Son kontrol', 'Durum']) bas.append(el('th', h));
  t.append(el('thead'), el('tbody')); t.tHead.append(bas);
  for (const r of satirlar) {
    const tr = el('tr', '', 't-' + r.durum);
    tr.append(el('td', r.ad + (r.not ? ' · ' + r.not : '')), el('td', trTarih(r.liste) || '–'), el('td', r.kontrol ? trTarih(r.kontrol) + (r.yas != null ? ' (' + r.yas + ' gün)' : '') : '–'), el('td', DURUM_ADI[r.durum]));
    t.tBodies[0].append(tr);
  }
  const k = $('tazelik-icerik'); k.replaceChildren(t,
    el('p', 'Her sabah otomatik takip Resmî Gazete’yi ve Bakanlığın damping, korunma, ihtisas ve kontenjan sayfalarını tarar; yeni karar veya liste çıkınca kayıt açılır ve veri yenilenir. ' + ESKI_GUN + ' günden uzun süre kontrol edilmeyen liste “kontrol et” olarak işaretlenir.', 'muted'));
  if (uyari) { $('tazelik').open = true; $('tazelik').before(el('p', uyari, 'warning')); }
}

// ---- Başlangıç
(async () => {
  $('durum').textContent = 'Listeler yükleniyor…';
  const uyari = kapsamUyarisi(tarih); if (uyari) $('durum').before(el('p', uyari, 'warning'));
  [veri, genel] = await Promise.all([veriYukle(tarih), fetch(new URL('../data/tarife/genel.json', import.meta.url)).then(r => r.json())]);
  for (const f of fasillar()) $('fasil').append(Object.assign(el('option', f.no + ' · ' + f.baslik), { value: f.no }));
  $('cross-suz').disabled = !veri.cross;
  $('cross-durum').textContent = veri.cross ? veri.cross.adet + ' doğrulanmış karar · seçki, tam arşiv değil' : 'ABD karar seçkisi yüklenemedi; süzgeç kullanılamıyor.';
  $('ebti-suz').disabled = !veri.ebti;
  $('ebti-durum').textContent = veri.ebti ? 'Ortak HS6’ya göre · arşiv: ' + trTarih(veri.ebti.meta.tarih) : 'AB arşivi yüklenemedi; süzgeç kullanılamıyor.';
  tazelikCiz();
  const eksik = Object.entries(veri).filter(([, v]) => !v).map(([k]) => k);
  if (eksik.length) $('durum').before(el('p', 'Şu listeler yüklenemedi. İlgili sütunlarda “Yüklenemedi” yazısı görünür: ' + eksik.join(', ') + '.', 'warning'));
  // ?onlem=damping: süzgeç açık ve bütün cetvelde gelir (site araması).
  const onlem = [...document.querySelectorAll('#onlem-secim input')].find(x => x.value === new URLSearchParams(location.search).get('onlem'));
  if (onlem) { onlem.checked = true; $('kapsam').value = 'hepsi'; $('kapsam').dispatchEvent(new Event('change', { bubbles: true })); return; }
  const h = decodeURIComponent(location.hash.slice(1)).replace(/[\s.]/g, '');
  if (/^\d{3,12}$/.test(h) && fasilAdi(h.slice(0, 2))) $('ara').value = h.length === 4 ? pozKod(h) : h;
  fasilAc(/^\d{2,12}$/.test(h) && fasilAdi(h.slice(0, 2)) ? h.slice(0, 2) : '01');
})();
