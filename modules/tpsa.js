// Ticaret politikası savunma araçları: damping, sübvansiyon (telafi edici vergi) ve korunma önlemleri.
// Veri: data/gumruk/tpsa.json (scripts/import-tpsa.py, Ticaret Bakanlığının yürürlükteki önlemler listeleri).
// Kurallar: önlem yoksa “yok”, liste dışı tarih veya cetvelde olmayan kod için açık uyarı; oran tahmin edilmez.
import { TGTC_KODLARI } from '../data/arsiv/2026/tgtc-kodlari.js';
import { KORUNMA_12213, KORUNMA_12212, KORUNMA_8693 } from '../data/korunma-2027.js';

import { YASSI_CELIK_EK1, CELIK_ILK, CELIK_DEGISIKLIK, celikKosulu } from '../data/yassi-celik-2026-17.js';

let soz = null;
export const tpsaYukle = (url = new URL('../data/gumruk/tpsa.json', import.meta.url)) =>
  soz ??= fetch(url).then(r => { if (!r.ok) throw new Error(); return r.json(); }).catch(e => { soz = null; throw e; });

// Cetveldeki kodların bütün önekleri bir kez kümeye alınır (her sorguda 15 bin kodu taramamak için).
let onekler = null;
const cetvelde = onek => {
  if (!onekler) {
    onekler = new Set();
    for (const g of TGTC_KODLARI.split('|')) { const [b, s] = g.split(':'); for (const x of s.split(',')) { const k = b + x; for (let i = 1; i <= k.length; i++) onekler.add(k.slice(0, i)); } }
  }
  return onekler.has(onek);
};
const rakam = g => String(g ?? '').replace(/\D/g, '');
const kapsar = (r, d) => r.kodlar.some(k => d.startsWith(k)) && !(r.haric ?? []).some(k => d.startsWith(k));
// Listede 2026 cetvelinde bulunmayan kodlardan, GTİP ile aynı alt pozisyonda olanlar (eşleştirme tahmin edilmez).
const olasiKodlar = (r, d) => r.kodlar.filter(k => k.length > 6 && d.startsWith(k.slice(0, 6)) && !cetvelde(k));

export const trTarih = t => t ? t.split('-').reverse().join('.') : '';
export const noktali = k => k.length === 12 ? k.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1.$2.$3.$4.$5') : k.replace(/^(\d{4})(\d+)$/, (m, a, b) => a + '.' + b.match(/.{1,2}/g).join('.'));

/** ulke: modules/mense.js ULKELER kaydı ({ ad, gruplar }) ya da null. */
export function ulkeUyar(r, ulke) {
  if (!ulke) return true;
  if (r.tumUlkeler) return true;
  if (r.ab) return ulke.gruplar.includes('AB') && !r.abHaric.includes(ulke.ad);
  return r.menseAdi === ulke.ad;
}

export function dampingBul(veri, gtip, tarih = '2027-01-30', esya) {
  const d = rakam(gtip);
  if (d.length !== 12) return { kesin: [], olasi: [] };
  // Bakanlık özetindeki eski kodlar ve Kore soruşturma tarihi yerine karar ve Ek-1.
  const diger = veri.damping.filter(r => r.teblig !== '2026/17');
  const kesin = diger.filter(r => kapsar(r, d));
  if (tarih >= '2026-06-16' && YASSI_CELIK_EK1.includes(d)) {
    const { muaf, not } = celikKosulu(d, tarih, esya);
    for (const r of veri.damping) {
      if (r.teblig !== '2026/17' || !['Çin', 'Güney Kore'].includes(r.menseAdi)) continue;
      if (!muaf) kesin.push({ ...r, kodlar: YASSI_CELIK_EK1, gtipMetni: noktali(d), aciklama: not,
        rgTarih: '2026-06-16', rgNo: '33282', bitis: '2031-06-16', firma: true });
    }
  }
  const olasi = kesin.length ? [] : diger.flatMap(r => olasiKodlar(r, d).map(kod => ({ ...r, kod })));
  return { kesin, olasi };
}

export function korunmaBul(veri, gtip) {
  const d = rakam(gtip);
  if (d.length !== 12) return { kesin: [], olasi: [] };
  const kesin = veri.korunma.filter(r => kapsar(r, d));
  const olasi = kesin.length ? [] : veri.korunma.flatMap(r => olasiKodlar(r, d).map(kod => ({ ...r, kod })));
  return { kesin, olasi };
}

export const korunmaDonemi = (r, tarih) => r.donemler.find(x => x.bas <= tarih && tarih <= x.bit) ?? null;

const ulkeMetni = r => r.ab ? 'Avrupa Birliği' + (r.abHaric.length ? ' (' + r.abHaric.join(', ') + ' hariç)' : '') : r.ulke;
const TUR = { DK: 'dampinge karşı', 'DK (ÖK)': 'dampinge karşı (önlemlerin etkisiz kılınması)', SK: 'sübvansiyona karşı (telafi edici)' };
const turMetni = t => TUR[t] ?? (t.startsWith('DK') ? 'dampinge karşı' : t);
const aralik = o => /\d\s*-\s*%?\s*\d/.test(o);

function dampingKalemi(r, tarih) {
  const notlar = [];
  if (r.firma) notlar.push('oran firmaya göre değişir, firma listesi tebliğde');
  else if (aralik(r.oran)) notlar.push('oran firmaya göre ya da ürünün özelliğine göre değişir, ayrım tebliğde');
  if (r.gecici) notlar.push('geçici önlem (teminat)');
  if (r.bitis && r.bitis < tarih) notlar.push('normal süresi ' + trTarih(r.bitis) + '’de doldu; Bakanlık listesinde yürürlükte görünüyor (gözden geçirme sürebilir)');
  if (r.rgTarih && tarih < r.rgTarih) notlar.push('bu tebliğ ' + trTarih(r.rgTarih) + ' tarihli; önceki tarih için önceki tebliğe bak');
  return ulkeMetni(r) + ': ' + (r.oran || 'oran tabloda yok') + ' · ' + turMetni(r.tur) + ' · Tebliğ ' + r.teblig +
    (r.rgTarih ? ', RG ' + trTarih(r.rgTarih) + (r.rgNo ? '/' + r.rgNo : '') : '') + (notlar.length ? ' (' + notlar.join('; ') + ')' : '');
}

const gruplu = rows => {
  const m = new Map();
  for (const r of rows) {
    const g = m.get(r.dosya) ?? m.set(r.dosya, { madde: r.madde, gtipMetni: r.gtipMetni, aciklama: new Set(), rows: [] }).get(r.dosya);
    g.rows.push(r); for (const n of r.aciklama ?? []) g.aciklama.add(n);
  }
  return [...m.values()].map(g => ({ ...g, aciklama: [...g.aciklama] }));
};

/** GTİP araştırması ve GTİP kartı satırı: { durum, metin, liste?, kaynak }. */
export function dampingSatiri(veri, gtip, tarih, ulke = null) {
  const kaynak = { ad: veri.meta.damping.ad, url: veri.meta.damping.url };
  const listeTarihi = veri.meta.damping.listeTarihi;
  const uyari = tarih >= '2027-01-01' && listeTarihi < '2027-01-01'
    ? 'Bakanlık listesi ' + trTarih(listeTarihi) + ' tarihli. Son doğrulama ' + trTarih(veri.meta.kontrol) +
      '. Seçilen tarih için güncel durum doğrulanmadı. Bakanlık listesini ve ilgili tebliği kontrol et. '
    : '';
  const listeNotu = 'Bakanlık listesi ' + trTarih(veri.meta.damping.listeTarihi) + ' tarihli; sonraki tebliğler için listeyi kontrol et.';
  const { kesin, olasi } = dampingBul(veri, gtip, tarih);
  const celik = kesin.some(r => r.teblig === '2026/17' && ulkeUyar(r, ulke));
  if (celik) {
    kaynak.ad = '2026/17 · Yassı çelik · ' + (tarih >= '2026-12-31' ? '31.12.2026 değişikliği' : '16.06.2026');
    kaynak.url = tarih >= '2026-12-31' ? CELIK_DEGISIKLIK : CELIK_ILK;
  }
  if (!kesin.length) {
    if (olasi.length) return { durum: 'bilgi', kaynak,
      metin: uyari + 'Listede bu alt pozisyondan ' + [...new Set(olasi.map(r => noktali(r.kod) + ' (' + r.madde + ', ' + ulkeMetni(r) + ')'))].join(', ') +
        ' var; bu kod 2026 cetvelinde yok. Eşya o ürünse önlem uygulanabilir; yeni koda karşılığını tebliğden kontrol et.' };
    if (uyari) return { durum: 'bilgi', kaynak, metin: uyari + 'Bu GTİP eski listeyle eşleşmedi.' };
    return { durum: 'yok', kaynak, metin: 'Yürürlükteki damping ve sübvansiyon önlemleri listesinde bu GTİP yok. ' + listeNotu };
  }
  const uyan = kesin.filter(r => ulkeUyar(r, ulke));
  const tumUlkeler = [...new Set(kesin.map(ulkeMetni))].join(', ');
  if (uyari && !uyan.length) return { durum: 'bilgi', kaynak,
    metin: uyari + ulke.ad + ' menşei eski kayıtlarla eşleşmedi. Listedeki menşeler: ' + tumUlkeler + '.' };
  if (ulke && !uyan.length) return { durum: 'yok', kaynak,
    metin: ulke.ad + ' menşei için önlem yok. Bu GTİP’te önlem uygulanan menşeler: ' + tumUlkeler + '. ' + listeNotu };
  const liste = gruplu(uyan).map(g => g.madde + ' (' + g.gtipMetni + '): ' + g.rows.map(r => dampingKalemi(r, tarih)).join(' · ') +
    (g.aciklama.length ? ' · Not: ' + g.aciklama.join(' ') : ''));
  // 2026/17 Resmî Gazete'den işlendi; listenin eskiliği bu kaydı “doğrulanmadı” yapmaz.
  if (uyari && celik) return { durum: 'var', kaynak, liste,
    metin: '2026/17 kaydı 31.12.2026 değişikliğiyle güncel; ürün özelliklerini ve muafiyet şartlarını kontrol et. Diğer kayıtlar: ' + uyari };
  if (uyari) return { durum: 'bilgi', kaynak, liste,
    metin: uyari + (ulke ? ulke.ad + ' menşeiyle eşleşen' : 'GTİP ile eşleşen') + ' eski kayıtlar aşağıdadır.' };
  return { durum: 'var', kaynak, liste,
    metin: (celik ? '2026/17 için ürün özelliklerini ve muafiyet şartlarını kontrol et. ' : ulke ? ulke.ad + ' menşeli eşyada önlem var. ' : 'Önlem menşe ülkeye, firmaya ve ürüne göre uygulanır; menşe seçilirse yalnız o ülke gösterilir. ') +
      'Ürün tanımı tebliğin karar maddesindekidir; eşya tanıma uymuyorsa önlem uygulanmaz. ' + listeNotu };
}

function eskiKorunmaSatiri(veri, gtip, tarih, ulke = null) {
  const kaynak = { ad: veri.meta.korunma.ad, url: veri.meta.korunma.url };
  const listeNotu = 'Bakanlık listesi ' + trTarih(veri.meta.korunma.listeTarihi) + ' tarihli.';
  const { kesin, olasi } = korunmaBul(veri, gtip);
  if (!kesin.length) {
    if (olasi.length) return { durum: 'bilgi', kaynak, metin: 'Listede bu alt pozisyondan ' + olasi.map(r => noktali(r.kod) + ' (' + r.madde + ')').join(', ') + ' var; bu kod 2026 cetvelinde yok.' };
    return { durum: 'yok', kaynak, metin: 'Yürürlükteki korunma önlemleri listesinde bu GTİP yok. ' + listeNotu };
  }
  const uyan = kesin.filter(r => ulkeUyar(r, ulke));
  if (ulke && !uyan.length) return { durum: 'yok', kaynak, metin: ulke.ad + ' menşei için önlem yok. Önlem yalnız ' + kesin.map(r => r.ulke).join(', ') + ' menşeine uygulanıyor. ' + listeNotu };
  let durum = 'bilgi';
  const liste = uyan.map(r => {
    const donem = korunmaDonemi(r, tarih);
    const kontenjan = donem?.geciciKontenjan ?? r.kontenjan;
    const eskiPet = ['252', '257'].includes(r.dosya);
    const teb = r.tebligler.filter(t => (!eskiPet || t.rgTarih <= tarih) && /Önlem Karar|Kapanış/.test(t.tur)).map(t => t.no + (t.rgTarih ? ' (RG ' + trTarih(t.rgTarih) + ')' : '')).join(', ');
    let bas;
    if (tarih > r.bitis) bas = 'önlemin bitişi ' + trTarih(r.bitis) + '; bu listede uzatma kaydı yok, resmî sayfadan kontrol et';
    else if (tarih < r.baslangic) bas = 'önlem ' + trTarih(r.baslangic) + '’de başlıyor';
    else if (!donem) bas = 'bu tarih için dönem tutarı tabloda yok';
    else { durum = 'var'; bas = donem.miktar + ' (' + trTarih(donem.bas) + '–' + trTarih(donem.bit) + ' dönemi)'; }
    return r.madde + ' · ' + (r.tumUlkeler ? 'tüm ülkeler' : r.ulke + ' menşeli') + ': ' + bas + (eskiPet ? '' : ' · ' + r.asama + ', bitiş ' + trTarih(r.bitis)) +
      (teb ? ' · ' + teb : '') + (kontenjan.length ? ' · Kontenjan: ' + kontenjan.join('; ') : '');
  });
  return { durum, kaynak, liste,
    metin: 'Ek gümrük vergisi olarak alınır. Muaf tutulan ülkeler ve kontenjan koşulları Kararda yazar. ' + listeNotu };
}

// 2027 listesi tamamlanmadı; eski listenin yok sonucu yeni yıla taşınmaz.
// 12212/12213, ayrıca 8693 önceki filmaşin kararının gerçek dönemleri kaynaklı ayrı gösterilir.
function kaynakliKorunmaSatiri(k, donem, uyari='') {
  const kontenjan={...k.kontenjan,...donem.kontenjan};
  return {durum:'var',kaynak:k.kaynak,...(k.uygulama?{kaynaklar:[k.uygulama]}:{}),
    metin:k.no+' m.2–4: ek mali yükümlülük olarak, gümrük vergilerinden ve diğer mali yükümlülüklerden ayrı tahsil edilir. '+uyari,
    liste:[k.madde+' · '+donem.miktar+' · '+trTarih(donem.bas)+'–'+trTarih(donem.bit)+' (dahil)',
      'Kontenjan: bu dönem toplam '+kontenjan.miktar+' ton, ülke/gümrük bölgesi başına en çok '+kontenjan.ulkeTavan+' ton. '+kontenjan.not,
      'Muafiyet için ek ülke listesini, tahsis ve kullanım şartlarını kontrol et (m.4)']};
}
function petSatiri(r, tarih, uyari) {
  const cips = r.dosya === '252';
  const no = cips ? '12117' : '11509';
  const kaynak = { ad: no + ' sayılı Karar m.2–4, 6', url: 'https://www.resmigazete.gov.tr/eskiler/2026/' +
    (cips ? '12/20261211-6.pdf' : '07/20260711-10.pdf') };
  const d = korunmaDonemi(r, tarih);
  if (tarih > r.bitis) return { durum: 'bilgi', kaynak, donemDisi: 'kontrol',
    metin: no + ' sayılı Kararın son dönemi ' + trTarih(r.bitis) + ' tarihinde bitti. Sonrası doğrulanmadı. ' + uyari };
  if (!d?.kontenjan) return null;
  const { toplamTon, ulkeTon } = d.kontenjan;
  const liste = [
    r.madde + ' · ' + d.miktar + ' · ' + trTarih(d.bas) + '–' + trTarih(d.bit) + ' (dahil)',
    'Dönem kontenjanı toplam ' + toplamTon.toLocaleString('tr-TR') + ' ton, ülke veya gümrük bölgesi başına en çok ' +
      ulkeTon.toLocaleString('tr-TR') + ' ton. Kalan miktar bilinmiyor.',
    'Muafiyet için Karar ekindeki menşe listesini, tahsisi ve geçerli ithal lisansını kontrol et. Menşe tek başına yeterli değildir.'
  ];
  const t = r.tebligler.find(x => x.lisansTon);
  const kaynaklar = [];
  if (t && tarih >= t.gecerlilik) {
    kaynaklar.push({ ad: t.no + ' Tebliği m.3–7 · RG ' + trTarih(t.rgTarih), url: t.url });
    liste.push(t.no + ' · ' + trTarih(t.gecerlilik) + ' tarihinden geçerli, yayım ' + trTarih(t.rgTarih) + '.');
    if (tarih < t.rgTarih) liste.push('Seçilen tarihte Tebliğ henüz yayımlanmamıştı. Başvuru imkânını Bakanlıktan teyit et.');
    liste.push((cips ? 'İthalat Belge İşlemleri' : 'İthalat İşlemleri') + ' üzerinden TPS-0951 ile e-imzalı başvuru. Tahsiste ilk gelen ilk alır. Lisans başına tek ülke veya gümrük bölgesi ve en çok ' + t.lisansTon + ' ton.',
      'Yeni lisans için son lisansın belge tarihinden en az 30 gün geçmeli ve önceki lisans kapsamındaki tüm ithalat işlemleri tamamlanmalı.',
      'Lisans devredilemez. Tescilde aranır. Beyannamenin 44 no.lu kutusuna 23 haneli belge referans numarasını ve tarihini yaz. Eşya lisans süresinde serbest dolaşıma girmeli.');
  } else liste.push('Bu tarihte kontenjan başvuru usulü doğrulanmadı.');
  return { ad: 'Korunma önlemi (ek mali yükümlülük)', durum: 'var', kaynak, kaynaklar, liste,
    metin: no + ' sayılı Karar kapsamında ek mali yükümlülük diğer vergilerden ayrı tahsil edilir. ' + uyari };
}

export function korunmaSatiri(veri, gtip, tarih, ulke = null) {
  const d=rakam(gtip);
  const uyari='2027 korunma önlemleri listesinin tamamı henüz doğrulanmadı; eşleşme yoksa önlem yok anlamına gelmez.';
  // 12174 cetvelinde iki eski GTİP de ayrıldı. Cetvel değişimi önlem eşleştirmesi değildir.
  const yeniPet = tarih >= '2027-01-01' && /^39076[19][19]00000$/.test(d);
  if (tarih && (yeniPet || ['390769000000', '390761000000'].includes(d))) {
    const eskiKod = d.slice(0, 6) + '000000';
    const pet = korunmaBul(veri, eskiKod).kesin.find(r => ['252', '257'].includes(r.dosya));
    const satir = pet && petSatiri(pet, tarih, tarih >= '2027-01-01' ? uyari : '');
    if (satir && tarih >= '2027-01-01') {
      const not = yeniPet ? 'Bu GTİP için önlem kapsamı doğrulanmadı.' : 'Seçilen GTİP 2027 cetvelinde kaldırıldı.';
      return { ...satir, durum: 'bilgi', donemDisi: 'kontrol',
        liste: satir.liste && [not + ' Aşağıdaki koşullar yalnız Karardaki ' + noktali(eskiKod) + ' için verilmiştir.', ...satir.liste],
        metin: not + ' ' + satir.metin };
    }
    if (satir) return satir;
  }
  if(tarih&&KORUNMA_8693.kodlar.includes(d)) {
    const donem=korunmaDonemi(KORUNMA_8693,tarih);
    if(donem) return kaynakliKorunmaSatiri(KORUNMA_8693,donem,tarih>='2027-01-01'?uyari:'');
  }
  const onceki=eskiKorunmaSatiri(veri,gtip,tarih,ulke);
  if(!tarih||tarih<'2027-01-01')return onceki;
  const k=[KORUNMA_12212,KORUNMA_12213].find(r=>r.kodlar.includes(d));
  if(k) {
    const donem=korunmaDonemi(k,tarih);
    if(donem)return kaynakliKorunmaSatiri(k,donem,uyari);
    const metin=tarih<k.baslangic?k.no+' sayılı Karar '+trTarih(k.baslangic)+' tarihinde yürürlüğe girer (m.'+k.yururlukMadde+'); bu tarihten önce yeni tutar uygulanmaz.':
      k.no+' sayılı Kararın üç yıllık dönemi '+trTarih(k.bitis)+' sonuna kadar; sonrasındaki durum doğrulanmadı.';
    return {durum:'bilgi',kaynak:k.kaynak,kaynaklar:[k.uygulama],metin:metin+' '+uyari,donemDisi:'kontrol'};
  }
  const filmasin=tarih>='2027-01-07'&&korunmaBul(veri,d).kesin.some(r=>r.madde==='FİLMAŞİN ÜRÜNLERİ');
  if(filmasin)return {durum:'bilgi',kaynak:KORUNMA_12212.kaynak,kaynaklar:[KORUNMA_12212.uygulama],
    metin:'Seçili tam GTİP 12212 sayılı Kararın 28 kodluk Ek-1 listesinde bulunmuyor. Önceki filmaşin tutarı 06.01.2027 sonrasına taşınmaz. '+uyari,donemDisi:'kontrol'};
  const olasi=onceki.durum==='var'||Boolean(onceki.liste?.length);
  return {...onceki,durum:'bilgi',donemDisi:olasi?'olasi':'kontrol',metin:uyari+(olasi?' Önceki Bakanlık listesinde: '+onceki.metin:'')};
}
