// İthalat 2026/9 ve 2027/9. Ek-1 yıllık listelerini ayrı yükle.
import { TGTC_KODLARI } from '../data/tgtc-kodlari.js';
import { TGTC_DEGISIKLIK } from '../data/arsiv/2026/tgtc-degisiklik.js';

const listeler = new Map();
export function kullanilmisYukle(tarih = '') {
  const yil = tarih >= '2027-01-01' && tarih <= '2027-12-31' ? 2027 : 2026;
  const url = yil === 2027 ? new URL('../data/gumruk/kullanilmis-2027.json', import.meta.url)
    : new URL('../data/gumruk/kullanilmis.json', import.meta.url);
  if (!listeler.has(yil)) listeler.set(yil, fetch(url).then(r => {
    if (!r.ok) throw new Error('Ek-1 yüklenemedi.');
    return r.json();
  }).then(veri => {
    if (veri.meta?.donem?.baslangic !== yil + '-01-01' ||
        (yil === 2027 && (veri.satirlar?.length !== 1338 ||
          new Set(veri.satirlar.map(x => x[0])).size !== 1338 ||
          veri.satirlar.some(x => x.length !== 9 || !/^\d{12}$/.test(x[0]) ||
            x[1].split('+').some(d => d && !veri.dipnotlar[d]))))) throw new Error('Ek-1 eksik veya dönem farklı.');
    return veri;
  }).catch(e => { listeler.delete(yil); throw e; }));
  return listeler.get(yil);
}

export const donem2027 = veri => veri?.meta?.donem?.baslangic === '2027-01-01';
let cetvel;
export function dogrulanmadi(veri, gtip, x) {
  if (!donem2027(veri)) return '';
  if (x) return x.grup1 || x.sivil || x.deniz ? '' :
    'Doğrulanmadı. Ek-1 s.4 satırında (a) dipnotu var ancak hiçbir grupta X işareti yok. İzin türünü İthalat Genel Müdürlüğünden teyit edin.';
  cetvel ??= new Set(TGTC_KODLARI.split('|').flatMap(g => {
    const [k, son] = g.split(':');
    return son.split(',').map(s => k + s);
  }));
  return cetvel.has(rakam(gtip)) ? '' : 'Doğrulanmadı. 2027 cetvelinde tam GTİP eşleşmedi.';
}

export const GECIS_2027 = 'Geçici m.1 · 31.12.2026’ya kadar yapılan başvurular ve verilen izinler 2026/9’a göre sonuçlandırılır. 01.01.2027 öncesinde Türkiye’ye sevk için taşıma belgesi düzenlenip yüklenen eşya için 15.02.2027 dahil başvurulmuşsa aynı kural geçerlidir. İki durumda da 2027/9’un lehe hükümleri uygulanır.';
const rakam = g => String(g ?? '').replace(/\D/g, '');
// Tebliğin sayısı ve adresi listenin kendi künyesinden okunur; yeni yılın listesi gelince kendiliğinden değişir.
const kaynakYaz = m => ({ ad: (/\((İthalat: [^)]+)\)/.exec(m?.teblig ?? '')?.[1] ?? 'İthalat tebliği') + ' · Kullanılmış veya yenileştirilmiş eşya (Ek-1)', url: m?.url ?? 'https://ticaret.gov.tr/ithalat/kullanilmis-veya-yenilestirilmis-esya-ithalati' });

export function kullanilmisBul(veri, gtip) {
  const d = rakam(gtip);
  if (!veri || d.length !== 12) return null;
  let s = veri.satirlar.find(x => x[0] === d), eski = null;
  if (!s && !donem2027(veri)) {
    // Tebliğ 11507 sayılı Kararla (11.07.2026) bölünen eski kodu yazıyor olabilir
    eski = Object.keys(TGTC_DEGISIKLIK.kaldirilan).find(o => TGTC_DEGISIKLIK.kaldirilan[o].includes(d) && veri.satirlar.some(x => x[0] === o)) ?? null;
    s = eski && veri.satirlar.find(x => x[0] === eski);
  }
  if (!s) return null;
  const [kod, dipnot, grup1, sivil, deniz, kiymet, birim, yas, sayfa] = s;
  return { kod, eski, dipnot: dipnot ? dipnot.split('+') : [], grup1: !!grup1, sivil: !!sivil, deniz: !!deniz, kiymet, birim, yas, sayfa };
}

// Bu fasılların eşyası (canlı hayvan ve bitki, gıda, içki, yem, tütün) bir kez kullanılınca tükenir; kullanılmışı ticarete konu olmaz.
// Bu bir gösterim tercihidir, tebliğin istisnası değildir: m.4 fasıl ayırmaz. Kuşkulu fasıl buraya yazılmaz (05 kuş tüyü ve kıl, 14 kamış, 15 kızartma yağı).
export const KULLANILMAZ_FASILLAR = Object.freeze(['01', '02', '03', '04', '06', '07', '08', '09', '10', '11', '12', '13', '16', '17', '18', '19', '20', '21', '22', '23', '24']);

/** gizli: satır kendiliğinden gösterilmez; yalnız “ikinci el …” diye arayana çıkar. Listedeki kod ve yüklenemeyen liste hiç gizlenmez. */
export function kullanilmisSatiri(veri, gtip) {
  const kaynak = kaynakYaz(veri?.meta);
  if (!veri) return { durum: 'bilgi', kaynak, metin: 'Doğrulanmadı. Kullanılmış eşya listesi yüklenemedi. Kullanılmış veya yenileştirilmiş eşyanın ithalatı her durumda izne tabidir; listeyi tebliğden kontrol et.' };
  const x = kullanilmisBul(veri, gtip);
  const belirsiz = dogrulanmadi(veri, gtip, x);
  if (belirsiz) return { durum:'bilgi', donemDisi:'kontrol', kaynak, metin:belirsiz, liste:[GECIS_2027] };
  const kosullar = donem2027(veri) ? [
    '01.01.2027’den itibaren serbest dolaşıma girişte uygulanır. Teminatlı geçici ithalatın kesin ithalata dönüşümünde girişteki ve talep tarihindeki duruma göre m.6’yı kontrol edin.',
    GECIS_2027,
  ] : [];
  if (!x) return { ...(kosullar.length ? {liste:kosullar} : {}), durum: 'bilgi', kaynak, ...(KULLANILMAZ_FASILLAR.includes(rakam(gtip).slice(0, 2)) ? { gizli: true } : {}),
    metin: 'Kullanılmış veya yenileştirilmiş ise ithalatı izne tabidir: beyannamede “0962-TPS-İzin Belgesi (Kullanılmış Eşya-Liste Dışı)” aranır.' };
  const disli = donem2027(veri) && x.dipnot.includes('ç');
  const liste = [];
  if (x.grup1) liste.push('Grup 1 (belirli eşya): ' + (x.yas ? 'eşya yaşı en çok ' + x.yas + ' yıl; ' : '') +
    (disli ? 'yatırım teşvik belgesi yoksa tek dişli kutusu 15 tonun altında en az 25 ABD doları/kg, 15 ton ve üzerinde en az 15 ABD doları/kg (diğer yurt dışı giderler dahil)' :
      x.kiymet ? 'yatırım teşvik belgesi yoksa birim gümrük kıymeti en az ' + x.kiymet + ' ABD doları/' + x.birim.toLocaleLowerCase('tr-TR') + ' (diğer yurt dışı giderler dâhil)' : 'birim kıymet şartı yok') +
    '; teşvik belgesi varsa birim kıymete bakılmaz.');
  if (x.sivil) liste.push('Grup 2 (sivil havacılık eşyası): sivil hava taşıtı veya onda kullanılmaya mahsus ise Ulaştırma ve Altyapı Bakanlığı (SHGM) uygunluk yazısı aranır, birim kıymete bakılmaz.' +
    (x.grup1 ? ' Değilse Grup 1 şartları uygulanır.' : ' Değilse 0970 düzenlenmez; liste dışı (0962) işlem görür.'));
  if (x.deniz) liste.push('Grup 2 (deniz taşıtları): deniz taşıtı ise Ulaştırma ve Altyapı Bakanlığı uygunluk yazısı aranır, birim kıymete bakılmaz.' +
    (x.grup1 ? ' Değilse Grup 1 şartları uygulanır.' : ' Değilse 0970 düzenlenmez; liste dışı (0962) işlem görür.'));
  for (const d of x.dipnot) if (veri.dipnotlar[d]) liste.push('Dipnot (' + d + '): ' + veri.dipnotlar[d]);
  if (donem2027(veri) && !x.grup1 && x.kiymet) liste.push('Tabloda '+x.kiymet+' ABD doları/'+x.birim+' yazılı, ancak Grup 1 işareti yok. Grup 2 uygunluk yazısıyla birim kıymet aranmaz.');
  liste.push(...kosullar);
  liste.push('Kaynak: Ek-1, Resmî Gazete PDF sayfa ' + x.sayfa + '.');
  return { durum: 'var', kaynak, liste,
    metin: 'Kullanılmış veya yenileştirilmiş ise ithalatı izne tabidir. ' + (x.eski
      ? 'Ek-1 listesinde bu kodun bölündüğü eski kod (' + x.eski.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1.$2.$3.$4.$5') + ', 11507 sayılı Kararla 11.07.2026’da bölündü) var; liste eski kodla yazılmış. '
      : 'Bu GTİP Ek-1 listesinde. ') + 'Beyannamede “0970-TPS-İzin Belgesi (Kullanılmış Eşya-Liste)” aranır. İzin belgesi 6 ay geçerlidir.' };
}
