// Araştırma kartındaki “Bütün menşeler” tablosu: ülkeye göre damping ve ödenecek tutar (DOM’suz).
// Oran ve matrah Vergi Masası’nın motorundan, önlemler data/gumruk/tpsa.json’dan gelir; burada oran yazılmaz.
// Damping tutarı yalnız CIF yüzdesi olan tek kayıtta hesaplanır. Miktara bağlı ya da koşullu önlem metin olarak kalır, sıfır sayılmaz.
import { bosGirdi, kalemHesapla, menseKurali, ozelDurum } from './hesap-motoru.js';
import { decimal, fixed, mul } from './decimal.js';
import { donemUyarilari } from './gumruk-tablosu.js';
import { guncelListeUyarisi } from './liste-donemi.js';
import { menseTablosu } from './mense.js';
import { dampingBul, dampingSatiri, korunmaBul, korunmaDonemi, trTarih, ulkeUyar } from './tpsa.js';

const SIFIR = { tutar: '0' };
// Listedeki aralığın neye göre ayrıldığı yalnız tebliğden okunmuşsa yazılır; okunmamışsa neden tahmin edilmez.
// 5407, Çin: Tebliğ 2026/14 (RG 06.05.2026) m.5/1.
const ARALIK_SARTI = [{ onek: '5407', mense: 'Çin', oran: '21.13|42.44', metin: '110 g/m² ve altı %21,13; üstü %42,44' }];
const kurus = k => k / 100n + '.' + (k % 100n).toString().padStart(2, '0');

/** “%10,48-%27,00”, “%12, %16, %24” → { enAz: '10.48', enCok: '27' }. Birim başına tutar, üst sınır ya da çözülemeyen metin → null. */
export function yuzdeAraligi(oran) {
  const s = String(oran ?? ''), sayilar = s.match(/\d+(?:,\d+)?/g);
  if (!sayilar || !s.includes('%') || !/^[%\s,–-]*$/.test(s.replace(/\d+(?:,\d+)?/g, ''))) return null;
  const n = sayilar.map(x => x.replace(',', '.')).sort((a, b) => Number(a) - Number(b));
  return { enAz: n[0], enCok: n.at(-1) };
}

/** Bir ülkenin damping, telafi edici vergi ve ülkeye özgü korunma önlemi: { satirlar: [metin], aralik } ya da önlem yoksa null. */
export function ulkeOnlemi(tpsa, gtip, tarih, ulke) {
  const kayitlar = dampingBul(tpsa, gtip, tarih).kesin.filter(r => ulkeUyar(r, ulke));
  const satirlar = [], tek = kayitlar.length === 1 ? kayitlar[0] : null;
  let aralik = null;
  for (const r of kayitlar) {
    const notlar = [], y = yuzdeAraligi(r.oran), ad = r.tur.startsWith('SK') ? 'Telafi edici vergi' : 'Damping';
    const sonraki = Boolean(r.rgTarih && tarih < r.rgTarih), indirimli = (r.aciklama ?? []).some(n => /düşürülerek|askıya/i.test(n));
    const degisken = y && y.enAz !== y.enCok, sart = !degisken ? '' : ARALIK_SARTI.find(x => gtip.startsWith(x.onek) && r.menseAdi === x.mense && x.oran === y.enAz + '|' + y.enCok)?.metin
      ?? 'firmaya ya da ürün özelliğine göre değişir; ayrım Tebliğ ' + r.teblig;
    if (r.teblig === "2026/17") notlar.push(...r.aciklama);
    if (r.firma) notlar.push('firmaya göre'); else if (sart) notlar.push(sart);
    if (!y) notlar.push('tutara eklenmedi');
    if (r.gecici) notlar.push('geçici önlem, teminat');
    if (sonraki) notlar.push(trTarih(r.rgTarih) + ' tarihli tebliğ; öncesi için önceki tebliğe bak');
    if (indirimli) notlar.push('kısmen askıda ya da indirimli; tebliğe bak');
    if (!tek) notlar.push('birden çok önlem var; eşyaya uyan uygulanır');
    satirlar.push(ad + ' ' + (r.oran || 'oranı listede yok') + (notlar.length ? ' (' + notlar.join('; ') + ')' : '') + ' · yalnız tebliğdeki ürün: ' + r.madde);
    if (tek && y && !r.firma && !r.gecici && !sonraki && !indirimli) aralik = { ...y, sart };
  }
  for (const r of korunmaBul(tpsa, gtip).kesin.filter(r => !r.tumUlkeler && ulkeUyar(r, ulke))) satirlar.push(korunmaMetni(r, tarih));
  return satirlar.length ? { satirlar, aralik } : null;
}
function korunmaMetni(r, tarih) {
  const donem = korunmaDonemi(r, tarih);
  return 'Korunma önlemi ' + (tarih > r.bitis ? 'süresi ' + trTarih(r.bitis) + ' tarihinde doldu; uzatıldı mı kontrol et' : donem ? donem.miktar + ' (tutara eklenmedi)' : 'için bu tarihte tutar yok; listeden kontrol et');
}

/** Tablonun altına yazılacak, ülkeye bağlı olmayan önlem notları. */
export function ortakOnlemNotlari(tpsa, gtip, tarih) {
  if (!tpsa) return ['Damping ve korunma listesi yüklenemedi; önlem yok sayma, listeden kontrol et.'];
  const eski = guncelListeUyarisi(tarih); if (eski) return ['Damping ve korunma: ' + eski];
  const notlar = korunmaBul(tpsa, gtip).kesin.filter(r => r.tumUlkeler).map(r => korunmaMetni(r, tarih) + ' · bütün ülkeler; muaf ülkeler ve kontenjan Kararda yazar.');
  // 2021/44 m.5: korunma önlemi sürerken damping kısmen ya da tamamen askıya alınabilir.
  if (notlar.length && dampingBul(tpsa, gtip, tarih).kesin.length) notlar.push('Korunma önlemi de uygulanıyorsa damping azaltılmış ya da askıya alınmış olabilir; tebliğe bak.');
  const d = dampingSatiri(tpsa, gtip, tarih); if (d.durum === 'bilgi') notlar.push('Damping: ' + d.metin);
  return notlar;
}

/** menseTablosu satırları; önlemi ya da hesabı ayrışan ülkeler ayrı satırda. Satıra `onlem` ve `digerUlkeler` eklenir. */
export function ulkeSatirlari({ gtip, tarih, gv, igv, tpsa }) {
  const onlemli = tpsa && !guncelListeUyarisi(tarih), bilgi = new Map();
  const satirlar = menseTablosu(gv, igv, gtip, u => {
    const m = menseKurali({ gv, igv }, gtip, tarih, u.ad), onlem = onlemli ? ulkeOnlemi(tpsa, gtip, tarih, u) : null;
    // Oranı aynı olsa da birinde elle girilecek vergi olan ülkeler aynı tutarı paylaşmaz.
    const durum = [m?.belirsiz, m?.igvBelirsiz, Boolean(m?.emyElle), Boolean(m?.emyDto), donemUyarilari(gtip, tarih, u.ad).some(x => !x.menseBos)].map(Number).join('') +
      (m?.rejimler?.length > 1 ? m.rejimler.map(r => r.metin).join() : '');
    bilgi.set(u.ad, { onlem, durum });
    return durum + '|' + (onlem?.satirlar.join('|') ?? '');
  });
  const abd = satirlar.find(s => s.ulkeler.includes('ABD'));
  return satirlar.map(s => { const { onlem, durum } = bilgi.get(s.ulkeler[0]);
    return { ...s, onlem, digerUlkeler: !onlem && durum === bilgi.get('ABD').durum && ['gv', 'gvIfade', 'igv', 'emy'].every(k => s[k] === abd[k]) }; });
}

/**
 * Hesaptan önce: { hata } ya da { sorulacak, disarida, trt }.
 * sorulacak: kaydı koşula bağlı ya da olmayan ÖTV ve KDV; oranı kullanıcı yazar. disarida: eşyaya bağlı olduğu için toplama girmeyen kesintiler.
 */
export function tutarHazirla({ gtip, tarih, kiymet }) {
  const ozel = ozelDurum(gtip, tarih);
  if (ozel.tur || ozel.ozelListe) return { hata: ozel.tur === 'altin' ? 'Bu kodda KDV külçe bedeline bağlı; tutarı Vergi Masası’nda hesapla.' : 'Bu kodda ÖTV miktara ya da eşyanın özelliğine bağlı; tutarı Vergi Masası’nda hesapla.', masa: true };
  const s = kalemHesapla({ ...bosGirdi(tarih), gtip, kiymet }), bozuk = s.hatalar.find(h => h.alan === 'kiymet');
  if (bozuk) return { hata: bozuk.metin };
  if (!s.kiymet.tl) return { hata: 'CIF kıymeti yaz.' };
  const al = key => s.satirlar.find(x => x.key === key);
  return {
    sorulacak: [['otvTotal', 'ÖTV'], ['kdv', 'KDV']].filter(([key]) => al(key)?.tutar === null && !al(key).oranMetni).map(([key, ad]) => ({ key, ad, secenekler: al(key).secenekler.map(x => x.percent).filter(Boolean) })),
    disarida: [['trt', 'TRT bandrolü'], ['culture', 'Kültür kesintisi']].filter(([key]) => al(key)?.tutar === null).map(([key, ad]) => ({ key, ad })),
    trt: (al('trt')?.tutar ?? 0n) > 0n,
  };
}

/** Bütün satırları ara toplam yapan durum: bütün ülkelere korunma önlemi ya da doğrulanamayan önlem listesi. Yoksa ''. */
export function araToplamNedeni(tpsa, gtip, tarih) {
  if (!tpsa || guncelListeUyarisi(tarih)) return 'önlem doğrulanmadı';
  if (korunmaBul(tpsa, gtip).kesin.some(r => r.tumUlkeler)) return 'önlem hariç';
  return [dampingBul, korunmaBul].some(f => f(tpsa, gtip).olasi.length) ? 'önlem doğrulanmadı' : '';
}

/**
 * Bir satırın tutarları (kuruş): [{ rejim, toplam, damping: { enAz, enCok, sart } | null, eksik: [ad] }]. Eksik vergi varsa toplam null.
 * Ülke birden çok menşe rejimine giriyorsa hangisinin uygulanacağını belge belirler; biri seçilmez, her rejim adıyla ayrı döner.
 */
export function satirTutarlari(satir, veri) {
  const rejimler = menseKurali({ gv: veri.gv, igv: veri.igv }, veri.gtip, veri.tarih, satir.ulkeler[0])?.rejimler ?? [];
  return rejimler.length > 1 ? rejimler.map(r => ({ rejim: r.metin, ...rejimTutari(satir, veri, r) })) : [{ rejim: '', ...rejimTutari(satir, veri, rejimler[0]) }];
}
function rejimTutari(satir, { gtip, tarih, kiymet, gv, igv, oranlar = {}, hazir }, rejim) {
  const mense = satir.ulkeler[0];
  const elle = Object.fromEntries(hazir.disarida.map(x => [x.key, SIFIR]));
  for (const { key } of hazir.sorulacak) if (String(oranlar[key] ?? '').trim()) elle[key] = { oran: String(oranlar[key]).trim() };
  const girdi = { ...bosGirdi(tarih), gtip, kiymet, mense, secim: rejim ? { gv: rejim.percent, rejim: rejim.id } : {} };
  const hesapla = diger => {
    const calistir = e => kalemHesapla({ ...girdi, diger, elle: e }, { mense: { gv, igv } });
    if (!elle.otvTotal?.oran) return calistir(elle);
    // Elle yazılan ÖTV oranının matrahı: CIF ve ÖTV’den önceki vergiler (taşıtta motor matrahsız oran kabul etmez).
    const on = calistir({ ...elle, otvTotal: SIFIR }), once = on.satirlar.filter(s => !['otvTotal', 'kdv'].includes(s.key)).map(s => s.tutar);
    return on.cif === null || once.includes(null) ? on : calistir({ ...elle, otvTotal: { ...elle.otvTotal, matrah: kurus(once.reduce((t, x) => t + x, on.cif)) } });
  };
  const topla = s => {
    const bos = s.satirlar.filter(x => x.tutar === null).map(x => x.ad);
    if (satir.gv === null && !bos.includes('GV')) bos.unshift('GV');
    if (satir.igv === null && !bos.includes('İGV')) bos.push('İGV');
    // ÖTV ve KDV yalnız önceki vergiyi beklediği için boşsa asıl eksik yazılır.
    const sorulan = bos.filter(ad => hazir.sorulacak.some(x => x.ad === ad && !elle[x.key])), once = bos.filter(ad => !['ÖTV', 'KDV'].includes(ad));
    const eksik = once.length || sorulan.length ? [...once, ...sorulan] : bos;
    return { eksik: eksik.length ? eksik : s.hatalar.map(h => h.metin), toplam: bos.length || s.hatalar.length ? null : s.satirlar.reduce((t, x) => t + x.tutar, 0n), cif: s.cif };
  };
  const temel = topla(hesapla('')), a = satir.onlem?.aralik;
  if (temel.toplam === null || !a) return { toplam: temel.toplam, eksik: temel.eksik, damping: null };
  const ile = oran => topla(hesapla(fixed(mul(decimal(kurus(temel.cif), 'CIF'), mul(decimal(oran, 'Damping oranı'), [1n, 100n]))))).toplam;
  return { toplam: temel.toplam, eksik: [], damping: { enAz: ile(a.enAz), enCok: ile(a.enCok), sart: a.sart } };
}
