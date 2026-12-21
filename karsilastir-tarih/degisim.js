import { validDate } from '../hesaplama.js';
import { vergiOzeti, TURLER } from '../modules/gtip-karti.js';
import { korunmaBul, korunmaDonemi, ulkeUyar } from '../modules/tpsa.js';
import { gozetimBul, kuralCumlesi } from '../modules/gozetim.js';
import { sanayiBul } from '../modules/kontenjan.js';
import { TGTC_DEGISIKLIK } from '../data/tgtc-degisiklik.js';
import { TGTC_KODLARI } from '../data/tgtc-kodlari.js';

const tr = t => t.split('-').reverse().join('.');
const tarihAraligi = (a, b) => a >= '2026-01-01' && b <= '2026-12-31';
const sayisalKod = g => String(g ?? '').trim().replace(/[.\s]/g, '');
let kodlar;
function cetvelKodu(d) {
  kodlar ??= new Set(TGTC_KODLARI.split('|').flatMap(g => {
    const [b, s] = g.split(':'); return s.split(',').map(x => b + x);
  }));
  return kodlar.has(d);
}
const yeniKodlar = new Set(Object.values(TGTC_DEGISIKLIK.kaldirilan).flat());

export const KAPSAM_NOTU = 'Tam tarihsel arşiv değildir. Damping, BTB, TAREKS, ihtisas gümrüğü, diğer izin ve belge listeleri ile tarım kontenjanları için iki tarihli karşılaştırılabilir veri yok; bu alanlarda değişiklik olmadığı anlamına gelmez.';

const belirli = v => v && (
  ['oran', 'uygulanmaz', 'secim'].includes(v.durum) ||
  (v.durum === 'ozel' && v.sure && v.metin?.startsWith('III sayılı liste:'))
);
const vergiImzasi = v => JSON.stringify([
  v.durum, v.metin, (v.dipnotlar ?? []).map(x => String(x.metin ?? '').trim()).sort(),
]);
const vergiDegeri = v => [v.metin, ...(v.dipnotlar ?? []).map(x => 'Dipnot: ' + x.metin)].join(' · ');
const kaynak = (ad, url) => ({ ad, url });

function farklar(eski, yeni, sonuc) {
  for (const tur of TURLER) {
    const a = eski?.[tur], b = yeni?.[tur];
    if (!belirli(a) || !belirli(b)) {
      const eksik = !belirli(a) && !belirli(b) ? 'iki tarih' : !belirli(a) ? 'ilk tarih' : 'ikinci tarih';
      sonuc.eksikVergi.push(tur + ' (' + eksik + ')');
    } else if (vergiImzasi(a) !== vergiImzasi(b)) {
      sonuc.satirlar.push({ grup: 'Vergi', ad: tur,
        once: vergiDegeri(a), sonra: vergiDegeri(b),
        kaynaklar: [kaynak(a.dayanak, a.kaynak), kaynak(b.dayanak, b.kaynak)],
        kosul: 'Yalnız kayıtlı vergi oranı, koşul veya tutar. Tercihli rejim ve muafiyet hesabı yapılmaz.' });
    }
  }
}

function korunmaDegisimleri(gtip, once, sonra, veri, ulke, sonuc) {
  if (!veri) { sonuc.notlar.push('Korunma önlemi verisi yüklenemedi.'); return; }
  const kontrol = veri.meta?.kontrol;
  if (validDate(kontrol) && sonra > kontrol) sonuc.notlar.push('Korunma: ' + tr(kontrol) + ' sonrasındaki dönemler yalnız kayıtlı karar takvimine dayanır; sonradan değişmiş olabilir.');
  for (const r of korunmaBul(veri, gtip).kesin) {
    if (ulke && !ulkeUyar(r, ulke)) continue;
    const a = korunmaDonemi(r, once), b = korunmaDonemi(r, sonra);
    if (!a || !b || a.miktar === b.miktar) continue; // Missing period does not prove it started or ended.
    const kararlar = (r.tebligler ?? []).filter(k => /karar/i.test(k.tur) && validDate(k.rgTarih) && k.rgTarih <= sonra)
      .map(k => kaynak(k.no + ' · Resmî Gazete ' + tr(k.rgTarih), 'https://www.resmigazete.gov.tr/fihrist?tarih=' + k.rgTarih));
    sonuc.satirlar.push({ grup: 'Önlem', ad: 'Korunma önlemi · ' + r.madde,
      once: a.miktar, sonra: b.miktar, kosul: (r.tumUlkeler ? 'Tüm ülkeler kapsamı' : (r.menseAdi || r.ulke) + ' menşeli eşya') + ' · Karar koşulları ve istisnalar saklıdır.',
      kaynaklar: [...kararlar, kaynak(veri.meta?.korunma?.ad, veri.meta?.korunma?.url)] });
  }
}
function gozetimDegisimleri(gtip, once, sonra, veri, sonuc) {
  if (!veri) { sonuc.notlar.push('Gözetim verisi yüklenemedi.'); return; }
  const kontrol = veri.meta?.kontrol;
  if (!validDate(kontrol) || sonra > kontrol) {
    sonuc.notlar.push('Gözetim: ikinci tarih geçerli kayıt taramasının dışında; değişiklik doğrulanamadı.'); return;
  }
  for (const k of gozetimBul(veri, gtip).kesin) {
    const bas = k.tb.yururluk;
    if (!validDate(bas) || bas <= once || bas > sonra) continue;
    // A current row can have been inserted or changed by an amendment.
    if (k.tb.sonDegisiklik || k.tb.ek) continue;
    sonuc.satirlar.push({ grup: 'Belge ve izin', ad: 'Gözetim belgesi / kayıt · Tebliğ ' + k.teblig,
      once: 'Bu tebliğ henüz yürürlükte değil.',
      sonra: tr(bas) + ' · ' + kuralCumlesi(k),
      kosul: (k.kosul ? k.kosul + ' · ' : '') + 'Bu satır yalnız anılan tebliğe ilişkin; başka belge veya önceki kural bulunmadığını göstermez.',
      kaynaklar: [kaynak('Tebliğ ' + k.teblig, k.tb.url)] });
  }
}
function sanayiDegisimleri(gtip, once, sonra, sonuc) {
  for (const r of sanayiBul(gtip)) {
    if (/11486/.test(r.not) && once < '2026-07-01') continue; // Only the amended row is archived.
    const k = r.karar;
    if (!validDate(k.baslangic) || !validDate(k.bitis)) continue;
    const iceride = t => t >= k.baslangic && t <= k.bitis;
    const a = iceride(once), b = iceride(sonra);
    if (a === b) continue;
    const aktif = r.miktar + ' ' + r.birim + ' · ' + k.vergi + ' %' + r.oran + ' · ithal lisansı şartıyla';
    const disarida = t => t < k.baslangic ? 'Bu kaydın dönemi henüz başlamadı.' : 'Bu kaydın dönemi sona erdi.';
    sonuc.satirlar.push({ grup: 'Önlem', ad: 'Sanayi tarife kontenjanı · ' + k.ad,
      once: a ? aktif : disarida(once), sonra: b ? aktif : disarida(sonra),
      kosul: r.tanim + ' · Dönem: ' + tr(k.baslangic) + ' – ' + tr(k.bitis) + '. Yalnız anılan kayıt; bu GTİP için diğer kontenjanlar ayrıca kontrol edilir.',
      kaynaklar: [kaynak(k.ad, k.url)] });
  }
}

export function tarihKarsilastir(gtip, once, sonra, { tpsa = null, gozetim = null, ulke = null, vergiBul = vergiOzeti } = {}) {
  const d = sayisalKod(gtip), sonuc = { satirlar: [], eksikVergi: [], notlar: [], hata: '' };
  if (!/^\d{12}$/.test(d)) return { ...sonuc, hata: '12 haneli GTİP gir.' };
  if (!validDate(once) || !validDate(sonra)) return { ...sonuc, hata: 'İki geçerli tarih gir.' };
  if (once >= sonra) return { ...sonuc, hata: 'İlk tarih ikinci tarihten önce olmalı.' };
  if (!cetvelKodu(d)) return { ...sonuc, hata: 'Kod, uygulamanın 2026 tarife cetvelinde bulunamadı.' };
  if (!tarihAraligi(once, sonra)) {
    return { ...sonuc, notlar: ['İki tarih de 2026 cetveli kapsamında olmalı. Diğer yıllarda aynı kodun geçerliliği doğrulanmadı.'] };
  }
  if (yeniKodlar.has(d) && once < TGTC_DEGISIKLIK.yururluk) {
    return { ...sonuc, notlar: ['Bu GTİP 11.07.2026 tarihli cetvel değişikliğiyle oluştu. Önceki GTİP otomatik olarak eşleştirilmez.'] };
  }
  farklar(vergiBul(d, once), vergiBul(d, sonra), sonuc);
  gozetimDegisimleri(d, once, sonra, gozetim, sonuc);
  korunmaDegisimleri(d, once, sonra, tpsa, ulke, sonuc);
  sanayiDegisimleri(d, once, sonra, sonuc);
  return sonuc;
}
