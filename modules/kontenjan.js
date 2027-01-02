// Tarım ürünlerinde açılan tarife kontenjanları (serbest ticaret anlaşmaları; Ticaret Bakanlığı konsolide Karar metinleri).
// Veri: data/gumruk/kontenjan.json (scripts/import-kontenjan.py). Oran ve miktar Karar tablosundaki gibi; dipnotlar aynen.
import { SANAYI_KONTENJAN, SANAYI_KAYNAK } from '../data/sanayi-kontenjan.js';
import { UKRAYNA_KONTENJAN_2027, UKRAYNA_KAYNAK, UKRAYNA_UYGULAMA } from '../data/ukrayna-kontenjan-2027.js';
import { UKRAYNA_TARIM_2027, UKRAYNA_TARIM_KAYNAK, UKRAYNA_TARIM_UYGULAMA } from '../data/ukrayna-tarim-kontenjan-2027.js';
import { EK_KONTENJAN } from '../data/ek-kontenjan.js';
import { kodGecerli } from './donem.js';

let soz = null;
export const kontenjanYukle = (url = new URL('../data/gumruk/kontenjan.json', import.meta.url)) =>
  soz ??= fetch(url).then(r => { if (!r.ok) throw new Error(); return r.json(); }).catch(e => { soz = null; throw e; });

const rakam = g => String(g ?? '').replace(/\D/g, '');
const kapsar = (r, d) => r.kodlar.some(k => d.startsWith(k)) && !r.haric.some(k => d.startsWith(k));
// ulke: mense.js kaydı ({ ad, gruplar }); '@AB' AB üyeleriyle eşleşir.
export const ulkeKararda = (karar, ulke) => karar.ulkeler.some(u => u === '@AB' ? ulke.gruplar.includes('AB') : u === ulke.ad);
const ulkeAdi = karar => karar.ulkeler.map(u => u === '@AB' ? 'Avrupa Birliği' : u).join(' / ');

/** Tarım kontenjanının dönemi bu tarihte açık mı: 'icinde', 'disinda' ya da 'belirsiz'. Yılı aşan dönem (01.09-31.05) de okunur.
 *  Dönem sütunu olmayan kararlarda miktar takvim yılı içindir (19 kararın metninde yazar); sütun varken boş ya da okunamayan dönem belirsizdir. */
export function kontenjanDonemi(r, tarih) {
  if (!tarih) return 'icinde';
  if (!r.donem) return r.karar.satirlar.some(s => s.donem) ? 'belirsiz' : 'icinde';
  const m = /^(\d{2})\.(\d{2})\s*-\s*(\d{2})\.(\d{2})$/.exec(r.donem.trim());
  if (!m) return 'belirsiz';
  const g = tarih.slice(5), bas = m[2] + '-' + m[1], son = m[4] + '-' + m[3];
  return (bas <= son ? g >= bas && g <= son : g >= bas || g <= son) ? 'icinde' : 'disinda';
}

export function kontenjanBul(veri, gtip, ulke = null) {
  const d = rakam(gtip);
  if (d.length !== 12 || !veri) return [];
  return veri.kararlar.filter(k => !ulke || ulkeKararda(k, ulke))
    .flatMap(k => k.satirlar.filter(r => kapsar(r, d)).map(r => ({ ...r, karar: k })));
}

/** Sanayi ürünleri kontenjanı (erga omnes): GTP öneki eşleşen ve tarihte geçerli satırlar. Tarih yoksa hepsi. */
export function sanayiBul(gtip, tarih = null) {
  const d = rakam(gtip);
  if (d.length !== 12) return [];
  return SANAYI_KONTENJAN.filter(r => r.kodlar.some(k => d.startsWith(rakam(k))) && (!tarih || (r.karar.baslangic <= tarih && tarih <= r.karar.bitis)));
}
/** Tarım ve sanayi listelerinin dışındaki kararlar (data/ek-kontenjan.js). Menşe seçilmediyse ülke kaydı da döner. */
export function ekKontenjanBul(gtip, ulke = null, tarih = null) {
  const d = rakam(gtip);
  if (d.length !== 12) return [];
  return EK_KONTENJAN.filter(r => r.kodlar.some(k => d.startsWith(k)) && (!ulke || !r.karar.ulke || r.karar.ulke === ulke.ad) &&
    (!tarih || (r.karar.baslangic <= tarih && tarih <= r.karar.bitis)));
}
/** Ek kaydın tarihteki durumu: 'var', 'olasi' (kalan miktar ya da menşe belli değil) veya 'disinda'. */
export function ekDurumu(r, ulke, tarih) {
  const k = r.karar.kullanim, g = tarih?.slice(5);
  if (k && g > k.kalanSon) return 'disinda';
  return (k && g > k.son) || (r.karar.ulke && !ulke) ? 'olasi' : 'var';
}
const ekMetni = r => (r.karar.ulke ? 'Yalnız ' + r.karar.ulke + ' menşeli: ' : '') + r.tanim + ' · ' + r.miktar + ' ton · ' + r.karar.donem + ' · ' + r.vergi +
  (r.azami ? ' · beyanname başına azami ' + r.azami + ' ton' : '') + ' · ' + r.karar.kosul + (r.not ? ' · ' + r.not : '') + ' · ' + r.karar.ad + ' (RG ' + r.karar.rg + ')';

const trT = t => t.split('-').reverse().join('.');
const DIPNOT = { '*': 'yalnız tanımdaki özellikteki ürün', '*,a': 'yalnız tanımdaki ürün ve amaç; nihai kullanım hükümlerine tabi' };
const sanayiMetni = r => 'Sanayi: ' + r.tanim + ' · ' + r.miktar + ' ' + r.birim + ' · ' + r.karar.vergi + ' %' + r.oran + ' · ' + trT(r.karar.baslangic) + '–' + trT(r.karar.bitis) +
  (r.azami ? ' · beyanname başına azami ' + r.azami + ' ' + r.birim : '') + (DIPNOT[r.dipnot] ? ' · ' + DIPNOT[r.dipnot] : '') + (r.karar.kosul ? ' · ' + r.karar.kosul : '') + (r.not ? ' · ' + r.not : '') + ' · ' + r.karar.ad + ' (RG ' + r.karar.rg + ')';

export function vergiMetni(r) {
  const dip = r.karar.dipnotlar?.[r.vergi];
  const v = dip ? 'dipnot (' + r.vergi + '): ' + dip : !r.vergi ? 'tabloda yok' : /^\d+([.,]\d+)?$/.test(r.vergi) ? 'GV %' + r.vergi : r.vergi;
  return v + (r.emy && r.emy !== '-' ? ' · EMY ' + (/^\d/.test(r.emy) ? '%' + r.emy : r.emy) : '');
}

function oncekiKontenjanSatiri(veri, gtip, ulke = null, tarih = null) {
  const kaynak = { ad: veri ? veri.meta.kaynak : 'Ticaret Bakanlığı · Askıya alma ve tarife kontenjanı', url: veri ? veri.meta.url : 'https://ticaret.gov.tr/ithalat/askiya-alma-ve-tarife-kontenjani' };
  const sanayi = sanayiBul(gtip, tarih);
  const sanayiNot = 'Sanayi kontenjanı yalnız tanımdaki eşya ve ilgili kontenjanın tahsis/kullanım şartlarını karşılayan işlemde uygulanır. Her kararın kendi GV veya İGV düzenlemesi ve başvuru yöntemi geçerlidir.';
  if (!veri) return sanayi.length ? { durum: 'var', kaynak: SANAYI_KAYNAK, metin: sanayiNot + ' Tarım kontenjanı listesi yüklenemedi.', liste: sanayi.map(sanayiMetni) }
    : { durum: 'bilgi', metin: 'Kontenjan listesi yüklenemedi; resmî listeden kontrol et.', kaynak };
  const hepsi = kontenjanBul(veri, gtip), uyan = ulke ? hepsi.filter(r => ulkeKararda(r.karar, ulke)) : hepsi;
  const korunma = ' Korunma önlemi kapsamındaki kontenjanlar korunma satırında.';
  if (!hepsi.length && !sanayi.length) return { durum: 'yok', kaynak, metin: 'Tarım ürünlerindeki ' + veri.kararlar.length + ' tarife kontenjanı kararında ve ' + new Set(SANAYI_KONTENJAN.map(r => r.kararNo)).size + ' sanayi kontenjanı kararında' + (tarih ? ' (bu tarihte geçerli olanlar)' : '') + ' bu GTİP yok.' + korunma };
  if (!uyan.length && !sanayi.length) return { durum: 'yok', kaynak, metin: ulke.ad + ' menşei için tarım kontenjanı yok. Bu GTİP’te kontenjan açılan menşeler: ' + [...new Set(hepsi.map(r => ulkeAdi(r.karar)))].join(', ') + '.' };
  if (!uyan.length) return { durum: 'var', kaynak: SANAYI_KAYNAK, metin: sanayiNot, liste: sanayi.map(sanayiMetni) };
  const aktif = uyan.filter(r => kontenjanDonemi(r, tarih) !== 'disinda'), disi = uyan.filter(r => !aktif.includes(r));
  const tarimMetni = r => ulkeAdi(r.karar) + ': ' + (r.madde || '—') + ' (' + r.gtipMetni + ') · ' + (r.miktar || 'miktar tabloda yok') + (r.donem ? ' · ' + r.donem : '') +
    ' · ' + vergiMetni(r) + (r.ortak ? ' · üst satırla ortak kontenjan' : '') + (r.karar.rg ? ' · Karar RG ' + r.karar.rg[0] + '/' + r.karar.rg[1] : '') + (kontenjanDonemi(r, tarih) === 'belirsiz' ? ' · dönemi doğrulanmadı' : '');
  const disiListe = disi.map(r => 'Dönem dışı: ' + tarimMetni(r));
  if (!aktif.length && !sanayi.length) return { durum: 'bilgi', donemDisi: 'kontrol', kaynak, liste: disiListe,
    metin: 'Bu GTİP’teki tarım kontenjanının kullanım dönemi ' + trT(tarih) + ' tarihinde açık değil.' + (ulke ? '' : ' Menşe seçilirse yalnız o ülke gösterilir.') };
  if (!aktif.length) return { durum: 'var', kaynak: SANAYI_KAYNAK, metin: sanayiNot, liste: [...sanayi.map(sanayiMetni), ...disiListe] };
  const belirsiz = !sanayi.length && aktif.every(r => kontenjanDonemi(r, tarih) === 'belirsiz');
  return { durum: belirsiz ? 'bilgi' : 'var', ...(belirsiz ? { donemDisi: 'olasi' } : {}), kaynak,
    metin: 'İndirimli vergi yalnız Kararda yazılan menşede, kontenjan miktarı içinde ve kontenjan belgesiyle uygulanır; kontenjan dışında İthalat Rejimi Kararındaki vergi alınır.' + (ulke ? '' : ' Menşe seçilirse yalnız o ülke gösterilir.') + (sanayi.length ? ' ' + sanayiNot : ''),
    liste: [...sanayi.map(sanayiMetni), ...aktif.map(tarimMetni), ...disiListe] };
}

// 12208 m.1–4,6: Ukrayna menşeli eşya. Miktar her takvim yılı içindir;
// 2028 ve sonrası güncel veri henüz doğrulanmadığından otomatik sonuç verilmez.
export function ukraynaKontenjanBul(gtip, ulke, tarih) {
  const d = rakam(gtip);
  if (d.length !== 12 || !tarih || tarih < '2027-01-01' || tarih > '2027-12-31' || (ulke && ulke.ad !== 'Ukrayna')) return [];
  return UKRAYNA_KONTENJAN_2027.filter(r => d.startsWith(r.kod) && !r.haric.some(h=>d.startsWith(h)));
}
const ukraynaMetni = r => 'Yalnız Ukrayna menşeli: ' + r.tanim + ' · yılda ' + r.miktar + ' ton · GV %' + r.oran +
  ' · ' + r.kontenjanKodu + ', beyanname başına azami ' + r.azami + ' ton · ortak miktar grubu: ' + r.grup + ' (her alt koda ayrı kota değildir) · 12208 sayılı Karar, PDF s.' + r.sayfa;

// 12209 ve uygulama tebliği 2027 tarım kontenjanları. 2028 için güncel kaynak ayrıca doğrulanmalı.
const ukraynaTarimDonemi=(ulke,tarih)=>Boolean(tarih&&tarih>='2027-01-01'&&tarih<='2027-12-31'&&(!ulke||ulke.ad==='Ukrayna'));
export function ukraynaTarimBelirsiz(gtip,ulke,tarih) {
  if(!ukraynaTarimDonemi(ulke,tarih))return null;
  const d=rakam(gtip);
  if(d==='120740900011'||d==='120740900012') return 'UKR031: Karar ve tebliğde 1207.40.90.00.00 yazıyor; 2027 cetvelindeki .11 ve .12 kodlarının kapsama girdiği doğrulanmadı.';
  if(d==='190190999019') return 'UKR040: 19.01 istisnalarında Karar ve tebliğde cetvelde bulunmayan 1909.90.99.90.19 yazıyor. 1901.90.99.90.19 kapsamı konusunda doğrulama gerekli; metin tahminen değiştirilmedi.';
  return null;
}
export function ukraynaTarimKontenjanBul(gtip,ulke,tarih) {
  const d=rakam(gtip);
  if(d.length!==12||!ukraynaTarimDonemi(ulke,tarih)||!kodGecerli(d,tarih)||ukraynaTarimBelirsiz(d,ulke,tarih))return [];
  return UKRAYNA_TARIM_2027.filter(r=>r.kodlar.some(k=>d.startsWith(k))&&!r.haric.some(k=>d.startsWith(k)));
}
const FIRMA_12209={Ü:'üretim performansı olan sanayici',T:'tüketim performansı olan sanayici',İ:'geleneksel ithalatçı'};
const ONCELIK_12209={ESK:'Et ve Süt Kurumu',TMO:'Toprak Mahsulleri Ofisi',YTTSKB:'Yağlı Tohumlar Tarım Satış Kooperatifleri Birlikleri',TTKK:'Türkiye Tarım Kredi Kooperatifleri',TŞF:'Türkiye Şeker Fabrikaları AŞ'};
function ukraynaTarimMetni(r) {
  const bas=r.kontenjanKodu+' · yıllık ortak '+r.miktar+' ton · GV ve varsa EMY sıfır (yalnız geçerli kontenjan dahilinde) · '+r.yontem;
  const usul=r.yontem==='TTY' ?
    ' · talep toplama: 2027’ye özel yayım tarihinden itibaren 20 iş günü içinde e-imzalı başvuru (TPS-0956); başvuruda en fazla 3 GTİP, tescilde geçerli ithal lisansı, devredilemez. Firma: '+r.firma.split(',').map(k=>FIRMA_12209[k]).join(' / ')+(r.oncelik?' · tahsis önceliği: '+r.oncelik.split(',').map(k=>ONCELIK_12209[k]).join(' / ')+' · m.7/9: Bu öncelikli kurumlarda başvuru dönemi içinde müracaat ve Ek-2 belgelerini tam ve eksiksiz ibraz şartı aranmaz.': '') :
    ' · beyanname sırasına göre tahsis, tescilde ilgili muafiyet kodu başvuru sayılır'+(r.azami?' · beyanname başına azami '+r.azami+' ton; aynı firma tescili izleyen 7 gün içinde aynı kontenjandan yeniden yararlanamaz':' · Ek-1 azami miktar sütunu boş; kalan kontenjan kontrol edilir');
  return bas+usul+' · Kaynak: 12209 PDF s.'+r.kararSayfa+', uygulama Ek-1 PDF s.'+r.tebligSayfa;
}

/** Tarım ve sanayi satırına data/ek-kontenjan.js kayıtlarını ekler; kayıt varsa “yok” kalmaz. */
function ekliSatir(veri, gtip, ulke, tarih) {
  const satir = oncekiKontenjanSatiri(veri, gtip, ulke, tarih), ek = ekKontenjanBul(gtip, ulke, tarih);
  if (!ek.length) return satir;
  const kararlar = [...new Set(ek.map(r => r.karar))], vardi = satir.liste?.length;
  const baglar = kararlar.flatMap(k => [{ ad: k.ad + ' · RG ' + k.rg, url: k.url }, ...k.ekler]);
  const durumlar = ek.map(r => ekDurumu(r, ulke, tarih)), acik = satir.durum === 'var' || durumlar.includes('var');
  const ON = { var: '', olasi: 'Olası: ', disinda: 'Dönem dışı: ' };
  const { donemDisi: eski, ...kalan } = satir;
  return { ...kalan, durum: acik ? 'var' : 'bilgi', ...(acik ? {} : { donemDisi: eski === 'olasi' || durumlar.includes('olasi') ? 'olasi' : 'kontrol' }),
    kaynak: vardi ? satir.kaynak : baglar[0], kaynaklar: [...(satir.kaynaklar ?? []), ...(vardi ? baglar : baglar.slice(1))],
    metin: (vardi ? satir.metin + ' ' : '') + 'Kontenjan vergisi yalnız Karardaki tahsis şartlarını karşılayan işlemde ve miktar içinde uygulanır; dışında İthalat Rejimi Kararındaki vergi alınır.' +
      (ek.some(r => r.karar.ulke && !ulke) ? ' ' + ek.find(r => r.karar.ulke).karar.ulke + ' menşeini seç ve menşe ispatını kontrol et.' : '') +
      (ek.some((r, i) => r.karar.kullanim && durumlar[i] === 'olasi' && tarih?.slice(5) > r.karar.kullanim.son) ? ' Bu tarihte yalnız ilk dönemden kalan miktar kullanılabilir; kalan miktar doğrulanmadı.' : ''),
    liste: [...ek.map((r, i) => ON[durumlar[i]] + ekMetni(r)), ...(satir.liste ?? [])] };
}

/** 2027 listesi Bakanlığın sanayi sayfasıyla karşılaştırılmadan kesin yok sonucu verme. */
export function kontenjanSatiri(veri, gtip, ulke = null, tarih = null) {
  const satir = ekliSatir(veri, gtip, ulke, tarih);
  if (!tarih || tarih < '2027-01-01') return satir;
  const yeni = sanayiBul(gtip, tarih).filter(r => [12205, 12206, 12207].includes(r.kararNo));
  const uyari = tarih <= '2027-12-31'
    ? '2027 kararları Resmî Gazete’den 02.01.2027’de kontrol edildi; Bakanlığın kontenjan sayfası o gün açılamadı. Sonraki değişiklikleri ve burada görünmeyen kontenjanları resmî kaynaktan kontrol et.'
    : '2028 ve sonrası için kontenjan kararları henüz işlenmedi; seçilen tarihteki resmî kaynaktan kontrol et.';
  const tarimBelirsiz=ukraynaTarimBelirsiz(gtip,ulke,tarih);
  if(tarimBelirsiz) return {...satir,durum:'bilgi',donemDisi:'kontrol',kaynak:UKRAYNA_TARIM_KAYNAK,kaynaklar:[UKRAYNA_TARIM_UYGULAMA,...(satir.kaynaklar??[])],
    metin:tarimBelirsiz+' '+uyari,liste:(satir.liste??[]).map(s=>'Diğer liste kaydı (tarih ve şartları ayrıca kontrol et): '+s)};
  const tarim=ukraynaTarimKontenjanBul(gtip,ulke,tarih);
  if(tarim.length) return {...satir,durum:ulke?'var':'bilgi',...(ulke?{}:{donemDisi:'olasi'}),kaynak:UKRAYNA_TARIM_KAYNAK,kaynaklar:[UKRAYNA_TARIM_UYGULAMA,...(satir.kaynaklar??[])],
    metin:'12209 m.1–5,7: yalnız Ukrayna STA menşeli eşya için geçerli kontenjan içinde GV ve varsa EMY sıfır; dışında normal GV ve varsa EMY uygulanır. Yıllık toplam miktar kalan hak veya her GTİP için ayrı miktar değildir. Tahsis, belge/menşe ve diğer ithalat koşulları ayrıca kontrol edilir.'+(ulke?'':' Ukrayna menşeini seç ve menşe ispatını kontrol et.')+' '+uyari,
    liste:[...tarim.map(ukraynaTarimMetni),...(satir.liste??[]).map(s=>'Diğer liste kaydı (tarih ve şartları ayrıca kontrol et): '+s)]};
  const ukrayna = ukraynaKontenjanBul(gtip, ulke, tarih);
  if (ukrayna.length) {
    const bilgi = '12208 m.1–4,6 ve uygulama tebliği m.4–7: yalnız Ukrayna STA menşeli eşya; beyanname sırasına göre tahsis (BSGTY), tescilde ilgili muafiyet kodunun seçilmesi başvuru sayılır. Azami miktarı aşan kısım için normal GV, kontenjan dışında varsa EMY de uygulanır. Firma tescili takip eden 7 gün içinde aynı kontenjandan yeniden yararlanamaz. Kullanılmayan miktar sonraki döneme devredilmez. Gösterilen yıllık toplam kalan hakkı göstermez; ortak grup miktarı toplanmaz.';
    return { ...satir, durum: ulke ? 'var' : 'bilgi', ...(ulke ? {} : {donemDisi:'olasi'}), kaynak:UKRAYNA_KAYNAK,kaynaklar:[UKRAYNA_UYGULAMA,...(satir.kaynaklar??[])],
      metin: bilgi + (ulke ? '' : ' Ukrayna menşeini seç ve menşe ispatını kontrol et.') + ' ' + uyari,
      liste:[...ukrayna.map(ukraynaMetni), ...(satir.liste ?? []).map(s=>'Diğer liste kaydı (tarih ve şartları ayrıca kontrol et): '+s)] };
  }
  if (yeni.length) {
    const kararlar = [...new Map(yeni.map(r => [r.kararNo, r.karar])).values()];
    const eskiSanayi = sanayiBul(gtip, tarih).filter(r => ![12205, 12206, 12207].includes(r.kararNo));
    const ortusen = eskiSanayi.length ? ' Aynı tarihte eski ve yeni karar eşleşebilir. Miktarlar toplanmaz; her kararın ayrı tahsis, lisans veya beyanname sırası ve tescil şartı kontrol edilir.' : '';
    const kaynak = kararlar.length === 1 ? { ad: kararlar[0].ad + ' · RG ' + kararlar[0].rg, url: kararlar[0].url } : satir.kaynak;
    return { ...satir, kaynak, kaynaklar: [...kararlar.map(k=>k.uygulama).filter(Boolean), ...(satir.kaynaklar ?? [])], metin: satir.metin + ortusen + ' ' + uyari };
  }
  // Tarım kararlarında miktar her takvim yılında ya da her kontenjan döneminde yeniden dağıtılır; öteki kayıtlar tarihe göre süzüldü.
  if (tarih <= '2027-12-31' && (satir.durum === 'var' || satir.donemDisi)) return { ...satir, metin: satir.metin + ' ' + uyari };
  return { ...satir, durum: 'bilgi', donemDisi: satir.liste?.length ? 'olasi' : 'kontrol',
    metin: uyari + (satir.liste?.length ? ' Önceki kayıtlardaki olası eşleşmeler:' : '') };
}
