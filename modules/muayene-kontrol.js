// GTİP bir inceleme anahtarıdır; belge zorunluluğunu veya muafiyeti tek başına ispatlamaz.
import { TGTC_KODLARI } from '../data/tgtc-kodlari.js';
import { TGTC_DEGISIKLIK } from '../data/tgtc-degisiklik.js';
import { URL as YOLCU_KAYNAK } from '../data/yolcu/mevzuat.js';
import { izinBul, izinGenel, KAYNAK as IZIN } from './ithalat-izin.js';
import { ugdBul } from './urun-guvenligi.js';
import { kosulluUyarilar } from './mense.js';
import { vergiOzeti } from './gtip-karti.js';

export const USULLER = Object.freeze({
  ticari: 'Ticari ithalat · serbest dolaşıma giriş',
  yolcu: 'Yolcu beraberinde · kişisel veya hediyelik eşya',
});
export const DURUM = Object.freeze({
  kontrol: 'Kontrol et', kosullu: 'Koşullu eşleşme',
  dogrulanmadi: 'Doğrulanmadı', uygulanmaz: 'Uygulanmaz',
});
const kaynak = (ad, url) => ({ ad, url });
const YON = 'https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.13472.pdf';
const TARA = kaynak('Ticaret Bakanlığı · TARA', 'https://uygulama.gtb.gov.tr/Tara/TarifeBasitArama');
const TAREKS = kaynak('Ticaret Bakanlığı · TAREKS', 'https://ticaret.gov.tr/urun-guvenligi/tareks');
const MENSE = kaynak('Ticaret Bakanlığı · Menşe', 'https://ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/ticari/mense');
const KK = kaynak('Gümrük Yönetmeliği m.207–208', YON);
const KDV = kaynak('GİB · 3065 sayılı KDV Kanunu', 'https://gib.gov.tr/mevzuat/kanun/436');
const REHBER = kaynak('2009/15481 sayılı Karar · Ek-9 ve m.58–63', YOLCU_KAYNAK.karar);
const tr = t => t.split('-').reverse().join('.');
let cetvel;
const kodlar = () => cetvel ??= new Set(TGTC_KODLARI.split('|').flatMap(g => {
  const [b, s] = g.split(':'); return s.split(',').map(x => b + x);
}));
const yil = TGTC_DEGISIKLIK.yururluk.slice(0, 4);
const eklenenKodlar = new Set(TGTC_DEGISIKLIK.eklenen);
const mevzuatDegisikligi = kaynak(TGTC_DEGISIKLIK.karar, TGTC_DEGISIKLIK.url);
const satir = (id, ad, durum, metin, kaynaklar, ayrinti = []) => ({ id, ad, durum, metin, kaynaklar, ayrinti });
const belgeTarihi = (veri, t) => /^\d{4}-\d{2}-\d{2}$/.test(veri?.meta?.kontrol ?? '') && t >= veri.meta.kontrol && t.startsWith(yil + '-');
const anlik = (veri, t, eksik) => !veri?.meta?.kontrol ? 'Kaynak listesi yüklenemedi. ' + eksik
  : !belgeTarihi(veri, t) ? 'Konsolide liste ' + tr(veri.meta.kontrol) + ' kontrolüne ait; seçilen tarihteki ek ve değişiklikler doğrulanmadı. ' + eksik
    : 'Taranan eklerde eşleşme bulunmadı; bu, belge aranmadığı anlamına gelmez. ' + eksik;
const adayNotu = veri => 'Kaynak kontrolü ' + tr(veri.meta.kontrol) + '. Eşya tanımını, istisnaları, rejimi ve işlem tarihindeki yürürlüğü asıl tebliğden doğrula.';

export function kontrolGirdisi(gtip, tarih, usul = 'ticari') {
  const giris = String(gtip ?? '').trim(), d = giris.replace(/[.\s]/g, '');
  if (!/^\d{12}$/.test(d)) return { hata: '12 haneli GTİP girin. Noktalı veya noktasız yazabilirsiniz.' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarih ?? '') || !Number.isFinite(Date.parse(tarih)) ||
      new Date(tarih).toISOString().slice(0, 10) !== tarih) return { hata: 'Geçerli bir işlem tarihi girin.' };
  if (!Object.hasOwn(USULLER, usul)) return { hata: 'Bir işlem usulü seçin.' };
  if (!tarih.startsWith(yil + '-')) return { gtip: d, tarih, usul, kapsandi: false };
  const eski = Object.hasOwn(TGTC_DEGISIKLIK.kaldirilan, d);
  const erken = tarih < TGTC_DEGISIKLIK.yururluk;
  if ((eski && !erken) || (erken && eklenenKodlar.has(d))) return { hata: 'Bu GTİP seçilen tarihte cetvelde geçerli değil. 11507 sayılı değişikliğin yürürlük tarihine ve o günkü koda bakın.', kaynak: mevzuatDegisikligi };
  if (!kodlar().has(d) && !(eski && erken)) return { hata: yil + ' cetvelinde bu kod bulunamadı. Kodu ve işlem tarihini resmî cetvelden doğrulayın.', kaynak: TARA };
  return { gtip: d, tarih, usul, kapsandi: true };
}

export function muayeneKontrolListesi(girdi, { izin, ugd, kosullu } = {}) {
  if (!girdi || girdi.hata) return [];
  const { gtip: d, tarih: t, usul, kapsandi } = girdi;
  const rows = [satir('gtip', 'Eşya ve tarife', kapsandi ? 'kontrol' : 'dogrulanmadi',
    kapsandi ? 'Beyan edilen GTİP’i eşyanın teknik tanımı, kullanım amacı ve varsa katalog/etiketle karşılaştır.'
    : 'Seçilen yıl için tarife cetveli ve işlem tarihindeki hükümler bu listede doğrulanmadı. Kodu ve kaynağı resmî tarifeden kontrol et.', [TARA])];
  if (usul === 'yolcu') return [
    ...rows,
    satir('yolcu-beyan', 'Yolcu beyanı ve ticari mahiyet', 'kontrol', 'Eşyanın kime ait olduğunu, miktarını, kişisel/ailevi kullanım amacını, hat tercihini ve beyanı karşılaştır. Ticari nitelik varsa ticari ithalat usulü ayrıca incelenir.', [kaynak('2014/2 sayılı Bakanlık Genelgesi', YOLCU_KAYNAK.genelge)]),
    satir('yolcu-muafiyet', 'Kişisel / hediyelik eşya muafiyeti', 'dogrulanmadi', 'GTİP tek başına muafiyet sağlamaz. Ek-9 kapsamını; yolcunun yaşını, transit durumunu, miktarı ve toplam gerçek kıymeti kontrol et.', [REHBER]),
    satir('yolcu-kisit', 'Eşyaya özgü yasak ve kısıtlamalar', 'dogrulanmadi', 'Özel kanunlardaki yasak ve kısıtlamaları seçilen tarihte ayrıca kontrol et. Ticari listede kod aramak tek başına yolcuya izin veya muafiyet sonucu vermez.', [REHBER, kaynak('Ticaret Bakanlığı · Yolcu muafiyetleri', YOLCU_KAYNAK.sss)]),
    satir('yolcu-ticari', 'Ticari ithalat belge akışı', 'uygulanmaz', 'Bu satır yalnız seçilen kişisel/hediyelik yolcu akışının kapsamını belirtir; eşyanın gerçekten gayriticari olduğuna veya diğer belgelerden muaf olduğuna karar vermez.', []),
  ];

  rows.push(
    satir('beyan', 'Beyanname ve ticari belgeler', 'kontrol', 'Beyannameyle fatura ve işleme göre taşıma/kıymet belgelerini karşılaştır. Tanım, miktar, teslim şekli ve kıymet unsurlarını uyuştur.', [kaynak('Gümrük Yönetmeliği m.114–115', YON)]),
    satir('mense', 'Menşe ve tercihli rejim belgeleri', 'dogrulanmadi', 'Menşe, sevk ülkesi ve tercih talebini belirle. Talebe ve önleme göre geçerli menşe veya dolaşım belgesini kontrol et; aynı belgeyi her rejime genelleme.', [MENSE]),
    satir('onlem', 'Gözetim, ihtisas ve eşyanın durumu', 'dogrulanmadi', 'Kıymet ve ağırlık eşiğini, menşeye bağlı önlemleri, yetkili gümrüğü ve eşyanın kullanılmış olup olmadığını Tarife Araştırma ve resmî listelerden kontrol et.', [TARA]),
  );

  const izinler = kapsandi && belgeTarihi(izin, t) ? izinBul(izin, d) : [];
  const genel = kapsandi && belgeTarihi(izin, t) ? izinGenel(izin, d) : [];
  const izinBelgeleri = [...new Map(izinler.map(x => [x.teblig.no, x.teblig])).values()];
  rows.push(satir('izin', 'İthalat izni ve uygunluk belgesi', izinBelgeleri.length || genel.length ? 'kosullu' : 'dogrulanmadi',
    izinBelgeleri.length || genel.length ? adayNotu(izin) : anlik(izin, t, 'GTİP’ten bağımsız izinleri de kontrol et.'),
    izinBelgeleri.length ? izinBelgeleri.map(x => kaynak('İthalat ' + x.no + ' · ' + x.ad, x.url)) : [IZIN],
    [...izinBelgeleri.map(x => 'İthalat ' + x.no + ' · ' + (x.kurum && x.tur !== 'kurum' ? x.kurum + ': ' : '') + x.belge), ...genel.map(x => 'İthalat ' + x.no + ' · ' + x.metin)]));
  const ugr = kapsandi && belgeTarihi(ugd, t) ? ugdBul(ugd, d) : { kesin: [], olasi: [] };
  const ugdKayit = [...new Map(ugr.kesin.map(x => [x.teblig.no + ':' + x.ek.ek, x])).values()];
  rows.push(satir('ugd', 'Ürün güvenliği, TAREKS ve teknik belgeler', ugdKayit.length ? 'kosullu' : 'dogrulanmadi',
    ugdKayit.length ? adayNotu(ugd) + ' CE, uygunluk beyanı ve test raporunu yalnız tebliğ eşya için öngörüyorsa kontrol et.'
      : ugr.olasi.length ? 'Tebliğde benzer eski kod var; eşya tanımı ve seçilen tarihteki kod karşılığı doğrulanmadan belge sonucu verilemez.'
        : anlik(ugd, t, 'Ürüne ve rejime bağlı teknik şartlar ayrıca incelenir.'),
    ugdKayit.length ? [...new Map(ugdKayit.map(x => [x.teblig.no, kaynak('ÜGD ' + x.teblig.no + ' · ' + x.teblig.ad, x.teblig.url)])).values()] : [TAREKS],
    ugdKayit.map(x => x.teblig.no + ' · ' + x.ek.ek + ' · ' + x.ek.baslik + (x.ek.kosul ? ' · ' + x.ek.kosul : '')).slice(0, 5)));

  const donem = kapsandi && kosullu?.meta?.baslangic && kosullu?.meta?.bitis && t >= kosullu.meta.baslangic && t <= kosullu.meta.bitis;
  const nihai = donem ? kosulluUyarilar(kosullu, d).filter(x => ['VI sayılı Liste', 'VII sayılı Liste'].includes(x.liste)) : [];
  rows.push(satir('nihai', 'Nihai kullanım avantajı', nihai.length ? 'kosullu' : 'dogrulanmadi',
    nihai.length ? 'Teknik tanım ve kullanım amacını listeyle karşılaştır. Avantaj talebi varsa izin, kullanım süresi ve gerekiyorsa vergi farkı teminatını kontrol et.'
      : (donem ? 'Taranan VI/VII listelerinde eşleşme bulunmadı.' : 'Seçilen tarih için VI/VII listeleri doğrulanmadı.') + ' Bu, tüm avantaj veya izin seçeneklerinin yokluğu anlamına gelmez.',
    [...(donem ? [kaynak('3350 sayılı Karar · VI/VII listeleri', kosullu.meta.url)] : [TARA]), KK],
    nihai.slice(0, 5).map(x => x.liste + ' · satır ' + x.satir + ': ' + x.tanim)));
  const vergi = kapsandi ? vergiOzeti(d, t) : null;
  const kr = vergi?.KDV, otv = vergi?.ÖTV;
  rows.push(satir('kdv', 'KDV istisnası veya özel matrah', kr && ['ozel', 'secim'].includes(kr.durum) ? 'kosullu' : 'dogrulanmadi',
    kr && ['ozel', 'secim'].includes(kr.durum) ? (kr.aciklama || kr.metin) + ' Ürün niteliğini ve varsa istisna belgesini doğrula.'
      : 'İstisnayı veya özel matrahı GTİP’ten kesinleştirme. Dayanak, işlem şartları ve tevsik belgelerini kontrol et.', kr?.kaynak ? [kaynak(kr.dayanak || 'GİB · KDV oranları', kr.kaynak), KDV] : [KDV],
    kr?.durum === 'oran' ? ['Tarife verisindeki KDV: ' + kr.metin + ' (tek başına istisna durumunu belirlemez).'] : []));
  rows.push(satir('otv', 'ÖTV listesi ve vergi türü', otv?.durum === 'uygulanmaz' ? 'uygulanmaz' : otv && otv.durum !== 'yok' ? 'kontrol' : 'dogrulanmadi',
    otv?.durum === 'uygulanmaz' ? 'Doğrulanmış tarife kaydında seçilen GTİP ve tarihte ÖTV listesi kapsam dışı. Ürün tanımı seçilen kodla uyuşmalı.'
      : otv && otv.durum !== 'yok' ? 'Tarife kaydı: ' + otv.metin + '. Ürün tanımına göre nispi, maktu ve asgari maktu şartını doğrula.'
        : 'Seçilen kod ve tarih için ÖTV doğrulanmadı; sıfır varsayma.',
    otv?.kaynak ? [kaynak(otv.dayanak || 'GİB · ÖTV listeleri', otv.kaynak)] : [kaynak('GİB · ÖTV Kanunu', 'https://gib.gov.tr/mevzuat/kanun/437')]));
  return rows;
}
