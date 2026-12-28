// GTİP kartı: bir koda ait vergileri, kaynakları ve güncelliği tek yerde toplar.
// Veriler yalnız resmî kaynaklardan gelen uygulama tablolarıdır; bilinmeyen oran 0 sayılmaz.
import { gtipTaxes, taxGuidance, taxRateText, taxPeriodText } from './gtip-tax.js';
import { tabloKapsami } from './gumruk-tablosu.js';
import { ozgulMetni, ozgulSatir } from './ozgul-gv.js';
import { SON_DONEM } from './donem.js';
import { ucuncuListeBul, ucuncuListeMetni, ucuncuListedeMi, ucuncuListeNedeni, BIRIM_ADI } from './ucuncu-liste.js';

export const TURLER = ['GV', 'İGV', 'ÖTV', 'KDV'];
export const noktali = d => d.slice(0, 4) + '.' + d.slice(4).match(/../g).join('.');

// Sıralı 12 haneli kod listesinde önceki ve sonraki kod.
export function komsular(kodlar, gtip) {
  const d = String(gtip).replace(/\D/g, ''), i = kodlar.indexOf(d);
  if (i < 0) return { onceki: null, sonraki: null };
  return { onceki: kodlar[i - 1] ?? null, sonraki: kodlar[i + 1] ?? null };
}

// Tutarı sitede olmayan özel ÖTV: neden özel olduğu ve hesabın neden yapılamadığı yazılır, tutar tahmin edilmez.
const HESAP_YOK = {
  otv1: 'Birim başına vergi tutarları sitede işli değil.',
  otv2: 'Oran dilimleri ve asgari maktu tutarlar sitede işli değil.',
  otv3: 'Bu tarih için doğrulanmış tutar sitede yok.',
  otv4: 'Kodun listedeki eski kodla eşleşmesi ve cihazın türü doğrulanmadı.',
};
// 2207.20 satırı “tağyir (denatüre) edilmiş etil alkol hariç” der; pozisyondaki etil alkol kodlarında alkollü içki tutarı gösterilmez.
const TAGYIR_ETIL_ALKOL = new Set(['220720001001', '220720001009', '220720001014', '220720009013', '220720009014']);
// 2026/19 sayılı Tebliğ m.7 ve Ek-3 (“İthal edilemeyecek ürünler”) bu iki kodu koşulsuz sayar; ÖTV satırı ayrıca durur.
const ITHAL_EDILEMEZ = new Set(['220720001015', '220720009015']);
const ITHAL_NOTU = 'Bu kod, 2026/19 sayılı Tebliğ’in ithal edilemeyecek ürünler listesinde (m.7, Ek-3). Hesap yalnız ÖTV tutarını gösterir, ithal edilebileceği anlamına gelmez.';
function otvHesapsiz(d, r) {
  if (TAGYIR_ETIL_ALKOL.has(d)) { const neden = 'Doğrulanmadı: III sayılı listedeki 2207.20 satırı tağyir (denatüre) edilmiş etil alkolü hariç tutuyor.';
    return { durum: 'ozel', metin: 'özel hesap', dayanak: r.authority, kaynak: r.source, neden, hesapYok: 'Listedeki tutar yalnız bu pozisyondaki alkollü içkiler için.', aciklama: neden + ' Kesin durum için listeyi kontrol et; tutar tahmin edilmez.' }; }
  const satirYok = r.liste === 'otv3' && !ucuncuListedeMi(d);
  return { durum: 'ozel', metin: 'özel hesap', dayanak: r.authority, kaynak: r.source,
    neden: satirYok ? 'Doğrulanmadı: III sayılı listede bu kod için satır yok; pozisyonun hariç tuttuğu kod olabilir.' : r.message.split(/(?<=\.)\s/)[0],
    hesapYok: satirYok ? 'III sayılı listede bu kod için satır yok.' : HESAP_YOK[r.liste],
    // “Tutarı gir / özel hesabı kullan” sözü KEMT ve Vergi Masası içindir; kartta öyle bir kutu yok.
    aciklama: r.message.replace(/ (Özel hesabı kullan|Doğrulanmış tutarı gir)[^.]*\./g, '') + (satirYok ? ' III sayılı listenin güncel hâlinde (GİB, 13.12.2026) bu kod için satır yok: pozisyonun hariç tuttuğu kod olabilir. Kesin durum için listeyi kontrol et; tutar tahmin edilmez.' : '') };
}

// Her vergi türü için tek satırlık özet: kesin oran, seçim, özel hesap veya kayıt yok.
export function vergiOzeti(gtip, tarih) {
  const d = String(gtip).replace(/\D/g, '');
  if (d.length !== 12) return null;
  const g = noktali(d), kayitlar = gtipTaxes(g, tarih), rehber = taxGuidance(g, tarih);
  return Object.fromEntries(TURLER.map(tur => {
    const k = kayitlar.find(r => r.kind === tur);
    // III sayılı liste: nispi oranı olan bira ve sigara da tek oranlı vergi değildir.
    if (tur === 'ÖTV' && !k?.notApplicable) {
      let u = TAGYIR_ETIL_ALKOL.has(d) ? [] : ucuncuListeBul(d, tarih);
      if (k?.method === 'sigara') u = [{ gtip: k.gtip, cetvel: 'B', ad: 'Tütün içeren sigaralar', oran: k.percent,
        asgari: k.minimum, birim: 'adet', maktu: k.specific, maktuBirim: 'adet',
        baslangic: k.start, bitis: k.checkedThrough, dayanak: k.authority, kaynak: k.source }];
      if (u.length) return [tur, { durum: 'ozel', iii: true, ozelSatirlar: u, neden: ucuncuListeNedeni(u), ...(ITHAL_EDILEMEZ.has(d) ? { ithalNotu: ITHAL_NOTU } : {}),
        oran: u.length === 1 ? u[0].oran : null,
        metin: 'III sayılı liste: ' + u.map(x => (u.length > 1 ? x.ad + ': ' : '') + ucuncuListeMetni(x)).join(' · '),
        dayanak: u[0].dayanak, kaynak: u[0].kaynak, sure: u[0].baslangic.split('-').reverse().join('.') + ' – ' + u[0].bitis.split('-').reverse().join('.'),
        aciklama: (u.length > 1 ? 'Eşyanın cinsine göre satır seçilir. ' : '') + 'Özel ÖTV: nispi ve asgari maktu tutarlardan yüksek olan alınır' +
          (u.some(x => x.maktu) ? '; ayrıca maktu tutar eklenir' : '') + '. Asgari maktu birimi: ' + [...new Set(u.map(x => BIRIM_ADI[x.birim]))].join(', ') + '.' }];
    }
    if (k) return [tur, { durum: k.notApplicable ? 'uygulanmaz' : 'oran', metin: taxRateText(k), oran: k.percent,
      dayanak: k.authority, kaynak: k.source, sure: taxPeriodText(k), dipnotlar: k.footnotes ?? [] }];
    const oz = tur === 'GV' ? ozgulSatir(d, tarih) : null;
    if (oz) return [tur, { durum: 'ozel', ozgul: true, metin: ozgulMetni(oz.diger), dayanak: oz.karar + ', ' + oz.liste + ' · ' + oz.sayfa + ' · satır ' + oz.satir, kaynak: oz.url, dipnotlar: oz.notlar,
      aciklama: 'Diğer Ülkeler: ' + ozgulMetni(oz.diger) + '. Yalnız yüzdeyle alınmaz; tutarı Vergi Masası miktar ve avro kuruyla hesaplar.' }];
    if (tur === 'GV' && d.startsWith('99')) return [tur, { durum: 'yok', metin: 'listelerde satırı yok', aciklama: 'Bu kod için İthalat Rejimi Kararı’nın listelerinde gümrük vergisi satırı yok. Sıfır sayılmaz; eşyanın tabi olduğu hükme göre elle doğrulanır.' }];
    const r = rehber.find(x => x.kind === tur);
    if (r?.choices) return [tur, { durum: 'secim', metin: 'eşyanın niteliğine bağlı: ' + r.choices.map(c => c.label + ' %' + c.percent.replace('.', ',')).join(' · '),
      dayanak: r.authority, kaynak: r.source, aciklama: r.message, secenekler: r.choices }];
    if (r && tur === 'ÖTV') return [tur, otvHesapsiz(d, r)];
    if (r) return [tur, { durum: 'ozel', metin: 'özel hesap', dayanak: r.authority, kaynak: r.source, aciklama: r.message }];
    return [tur, { durum: 'yok', metin: 'bu tarih için otomatik kayıt yok', aciklama: 'Sıfır sayılmaz. Bileşik veya maktu oran ya da doğrulama penceresinin dışı olabilir; TARA’dan kontrol et.' }];
  }));
}

// Takip listesi için karşılaştırılabilir kısa oran imzası.
export const oranImzasi = ozet => Object.fromEntries(TURLER.map(t => [t, ozet?.[t]?.durum === 'oran' || ozet?.[t]?.durum === 'uygulanmaz' || ozet?.[t]?.ozgul || ozet?.[t]?.iii ? ozet[t].metin : ozet?.[t]?.durum ?? 'yok']));

// Şu an kaydı olmayan oran (yeni yılın verisi işlenmemiş olabilir) değişiklik sayılmaz.
// Alkol ve tütünde eski kayıt üç türlü olabilir: “ozel”, yalnız nispi oran (“%42”) ya da tutarların eski yazılışı.
// Yalnız eski kayıtta bulunan sayılar karşılaştırılır; orada hiç olmayan maktu tutar değişti sayılmaz.
const III = 'III sayılı liste: ';
const sayilar = s => (s.match(/\d[\d.]*(,\d+)?/g) ?? []).map(x => Number(x.replace(/\./g, '').replace(',', '.')));
const yalnizNispi = s => /^%[\d.,]+$/.test(s);
/** Eski yazılışlı ÖTV kaydının yeni yazılıştaki karşılığı: { ayni, yeni }. Yazılış aynıysa ya da kayıt III sayılı liste değilse null. */
function yaziGecisi(eski, yeni) {
  if (eski == null || !String(yeni).startsWith(III) || String(eski).startsWith(III)) return null;
  if (eski === 'ozel' || eski === 'yok') return { ayni: true, yeni };
  const metin = yeni.slice(III.length);
  const kisa = yalnizNispi(eski) && metin.startsWith('%') ? metin.split(' · ')[0] : metin;
  return { ayni: String(sayilar(eski)) === String(sayilar(kisa)), yeni: kisa };
}
export function takipFarki(onceki, simdi) {
  return TURLER.flatMap(t => {
    const eski = onceki?.[t] ?? null, yeni = simdi?.[t] ?? 'yok', gecis = yaziGecisi(eski, yeni);
    if (yeni === 'yok' || eski === yeni || gecis?.ayni) return [];
    return [{ tur: t, eski: eski ?? '—', yeni: gecis?.yeni ?? yeni }];
  });
}
/** Oranı aynı kalan eski yazılışlı kaydı yeni yazılışa çevirir; yoksa sonraki tutar değişikliği görünmez. Gerek yoksa aynı nesne döner. */
export function yaziTazele(kayit, simdi) {
  const son = kayit.son ?? {}, eskiler = TURLER.filter(t => yaziGecisi(son[t], simdi[t])?.ayni);
  return eskiler.length ? { ...kayit, son: { ...son, ...Object.fromEntries(eskiler.map(t => [t, simdi[t]])) } } : kayit;
}

// Kartın altındaki “veriler güncel” satırı.
export function guncellik(tarifeKaynagi) {
  const { meta } = tabloKapsami(), { KAYNAKLAR, KONTROL } = SON_DONEM.otvKdv;
  const tr = s => s.split('-').reverse().join('.');
  return [
    tarifeKaynagi && { ad: 'Tarife cetveli', metin: tarifeKaynagi.karar + ' · RG ' + tarifeKaynagi.rg + ' · yürürlük ' + tr(tarifeKaynagi.yururluk) + (tarifeKaynagi.not ? ' · ' + tarifeKaynagi.not : ''), url: tarifeKaynagi.url },
    { ad: 'GV', metin: meta.gv.karar + ' konsolide tablo · son değişiklik ' + tr(meta.gv.baslangic), url: meta.gv.url },
    { ad: 'İGV', metin: meta.igv.karar + ' konsolide tablo · son değişiklik ' + tr(meta.igv.baslangic), url: meta.igv.url },
    { ad: 'KDV', metin: KAYNAKLAR.kdv.ad + ' · son değişiklik ' + KAYNAKLAR.kdv.sonDegisiklik, url: KAYNAKLAR.kdv.url },
    { ad: 'ÖTV', metin: ['otv1', 'otv2', 'otv3', 'otv4'].map(k => KAYNAKLAR[k].ad.match(/\((I+V?|IV)\)/)?.[1] + ': ' + tr(KAYNAKLAR[k].baslangic)).join(' · '), url: 'https://www.gib.gov.tr/yardim-ve-kaynaklar/yararli-bilgiler/ozel-tuketim-vergisi-oran-ve-tutarlari' },
    { ad: 'Kontrol', metin: 'Son kontrol ' + tr(KONTROL.verifiedOn) + ' · otomatik kullanım ' + tr(KONTROL.checkedThrough) + ' tarihine kadar; sonrası Resmî Gazete takibiyle yeniden doğrulanır.' },
  ].filter(Boolean);
}

// Tarife ağacında seçili satırın üst satırları (yolu): geriye doğru, tire düzeyi daha küçük olan ilk satırlar.
// satirlar: [[kod, tire, tanım], ...] (data/tarife/agac/NN.json); dönüş: satır sıra numaraları.
export function agacYolu(satirlar, i) {
  const yol = new Set([i]); let t = satirlar[i][1];
  for (let j = i - 1; j >= 0 && t > 0; j--) if (satirlar[j][1] < t) { yol.add(j); t = satirlar[j][1]; }
  return yol;
}
