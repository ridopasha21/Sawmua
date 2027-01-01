// TCMB döviz satış kuru: işlem tarihine göre bülten seçimi ve kur alanlarının doldurulması.
// Kural: Kıymet, yükümlülüğün başladığı tarihte yürürlükte olan TCMB döviz satış kuruyla çevrilir (GK m.30, GY m.57).
// TCMB kuru iş günü 15.30’da belirler, ertesi günkü Resmî Gazete yayımlar; bu yüzden işlem gününden önceki son bülten alınır.
// Veriyi .github/workflows/kur.yml günlük yazar (scripts/kur-guncelle.mjs). Eksik günün kuru tahmin edilmez, alan elle yazılır.

export const KAYNAK = 'https://raw.githubusercontent.com/ridopasha21/Sawmua/kur-verisi/';
export const ILK_GUN = '2024-01-01';
const gunEkle = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const haftaSonu = iso => [0, 6].includes(new Date(iso + 'T00:00:00Z').getUTCDay());
// 2429 m.2/C: 1 Ocak yılbaşı tatili. TCMB resmî tatillerde gösterge kuru belirlemez.
// https://www.mevzuat.gov.tr/MevzuatMetin/1.5.2429.htm
// https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB%2BTR/Main%2BMenu/Banka%2BHakkinda/Sikca%2BSorulan%2BSorular
// Diğer 404/hafta içi günler otomatik tatil sayılmaz.
const bultenYokKesin = iso => haftaSonu(iso) || iso.slice(5) === '01-01';
const gecerli = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso ?? '') && Number.isFinite(Date.parse(iso + 'T00:00:00Z')) && gunEkle(iso, 0) === iso;
const trTarih = s => s.split('-').reverse().join('.');

/** veri: { kontrol, kurlar: { 'YYYY-AA-GG': { no, USD: '51.5492', … } } }. Kayıt işlem gününe yetişmiyorsa null. */
export function kurSec(veri, tarih, birim) {
  if (!veri?.kontrol || !gecerli(tarih) || tarih < ILK_GUN) return null;
  // Son kontrol ile işlem günü arasında hafta içi gün varsa o günün bülteni eksik olabilir; eski kur verilmez.
  for (let g = gunEkle(veri.kontrol, 1), i = 0; g < tarih; g = gunEkle(g, 1), i++) if (i > 3 || !bultenYokKesin(g)) return null;
  const gun = Object.keys(veri.kurlar).filter(g => g < tarih).sort().at(-1);
  const kur = gun && veri.kurlar[gun][birim];
  return kur ? { kur, gun, no: veri.kurlar[gun].no } : null;
}

const yillar = new Map();
// Yeni yıl dosyası henüz oluşmadıysa aynı oturumdaki sonraki çağrıyı engelleme.
// Başarılı veri de gün içindeki yeni bülten için kısa aralıkla yeniden doğrulanır.
const KUR_ONBELLEK_MS = 60_000;
function yilYukle(yil) {
  const onceki = yillar.get(yil);
  if (onceki && (!onceki.tamam || Date.now() - onceki.kontrol < KUR_ONBELLEK_MS)) return onceki.promise;
  const yeni = { tamam:false, kontrol:0, promise:null };
  const sil = () => { if (yillar.get(yil) === yeni) yillar.delete(yil); };
  yeni.promise = fetch(KAYNAK + yil + '.json', { cache:'no-cache' }).then(async r => {
    if (r.status === 404) { sil(); return null; }
    if (!r.ok) throw new Error('Kur verisi alınamadı.');
    const veri = await r.json();
    yeni.tamam = true;
    yeni.kontrol = Date.now();
    return veri;
  }).catch(e => { sil(); throw e; });
  yillar.set(yil,yeni);
  return yeni.promise;
}
export async function kurGetir(tarih, birim) {
  if (!gecerli(tarih) || tarih < ILK_GUN) return null;
  const yil = Number(tarih.slice(0, 4));
  // Yılın ilk günlerinde geçerli kur önceki yılın son bültenidir.
  const parcalar = (await Promise.all((tarih.slice(5) < '01-15' ? [yil - 1, yil] : [yil]).map(yilYukle))).filter(Boolean);
  if (!parcalar.length) return null;
  return kurSec({ kontrol: parcalar.map(p => p.kontrol).sort().at(-1), kurlar: Object.assign({}, ...parcalar.map(p => p.kurlar)) }, tarih, birim);
}

/**
 * Bir kur alanını doldurur. Elle yazılan kur ezilmez; TCMB kuru yanında düğmeyle sunulur.
 * birim() ve tarih() güncel seçimi verir; degisti() alan kendiliğinden değişince çağrılır.
 * ek: önerinin sonuna eklenen uyarı.
 * guncelle(true): para birimi değişti, eski birimin kuru silinir.
 */
export function kurAlani({ alan, not, birim, tarih, degisti = () => {}, ek = '' }) {
  let otomatik = '', bulunan = null, sira = 0, durum = '';
  const yaz = v => { if (alan.value !== v) { alan.value = v; degisti(); } };
  function notYaz() {
    not.replaceChildren(); not.hidden = !durum && !bulunan;
    if (!bulunan) { not.textContent = durum; return; }
    const elle = alan.value.trim() !== otomatik;
    not.append((elle ? 'TCMB döviz satış kuru: ' + otomatik : 'TCMB döviz satış kuru') + ' · ' + trTarih(bulunan.gun) + ' bülteni (' + bulunan.no + '), ' + trTarih(tarih()) + ' tarihli işlem için öneri.' + (ek && ' ' + ek));
    if (elle) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Bu kuru kullan';
      b.addEventListener('click', () => { yaz(otomatik); notYaz(); alan.focus(); }); not.append(' ', b);
    }
  }
  async function guncelle(birimDegisti = false) {
    const s = ++sira, b = birim(), t = tarih(), kendi = !alan.value.trim() || alan.value === otomatik;
    if (birimDegisti || kendi) yaz('');
    otomatik = ''; bulunan = null; durum = '';
    if (!b || b === 'TL' || !t) return notYaz();
    let hata = false, x = null;
    try { x = await kurGetir(t, b); } catch { hata = true; }
    if (s !== sira) return;
    if (x) { bulunan = x; otomatik = x.kur.replace('.', ','); if (!alan.value.trim()) yaz(otomatik); }
    else durum = hata ? 'Kur alınamadı. Kuru elle yaz.' : trTarih(t) + ' için kur kaydı yok. Kuru elle yaz.';
    notYaz();
  }
  alan.addEventListener('input', notYaz);
  // Alan boş bırakılıp çıkılırsa TCMB kuru geri gelir.
  alan.addEventListener('change', () => { if (!alan.value.trim()) guncelle(); });
  return { guncelle };
}
