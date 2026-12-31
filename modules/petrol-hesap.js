// Petrol muafiyetinde vergi tutarı: petrol araması, petrol üretimi ve muafiyetsiz ithalat yan yana.
// Oran ve matrah Vergi Masası’nın motorundan, muafiyet sonucu data/petrol-muafiyeti.js satırlarından gelir; burada oran yazılmaz.
// “Doğrulanmadı” olan vergi toplama katılmaz, tutarıyla ayrıca bildirilir. Eksik oran sıfır sayılmaz: o sütunun toplamı verilmez.
// KDV matrahına yalnız ithalatta ödenen vergiler girer (3065 m.21/b); alınmayan GV ve İGV matrahı artırmaz.
import { bosGirdi, kalemHesapla } from './hesap-motoru.js';
import { donemBul } from './donem.js';

const KALEMLER = [['gv', 'gv', 'GV'], ['igv', 'igv', 'İGV'], ['emy', 'emy', 'EMY'], ['otvTotal', 'otv', 'ÖTV'], ['kdv', 'kdv', 'KDV']];
// Eşyanın cihazına ya da türüne bağlı kesintiler: petrol kaydı yok, üç sütunda da dışarıda tutulup ayrıca yazılır.
const DISARIDA = [['trt', 'TRT bandrolü'], ['culture', 'Kültür kesintisi']];
const SIFIR = { tutar: '0' };
const kurus = k => k / 100n + ',' + (k % 100n).toString().padStart(2, '0');

/**
 * satirlar: petrolSatirlari(onek, tarih) · oranlar: kaydı olmayan vergi için elle yazılan oran { otvTotal: '…' }
 * tescilli: taşıt kayıt ve tescile tabi mi (true, false, yanıt yoksa null). Yalnız bu yanıtla gelen ÖTV oranı doğrulanmış sayılır; elle yazılan aynı sayı varsayımdır.
 * Dönüş: { hata } ya da { satirlar, toplam, fark, enAz, sorulacak, belirsiz, varsayim, disarida }; tutarlar kuruş (BigInt), bilinmeyen null.
 */
export function petrolTutarlari({ gtip, tarih, kiymet, satirlar, oranlar = {}, tescilli = null }) {
  const calistir = elle => kalemHesapla({ ...bosGirdi(tarih), gtip, kiymet, elle });
  const kayit = calistir({}), kiymetHatasi = kayit.hatalar.find(h => h.alan === 'kiymet');
  if (kiymetHatasi) return { hata: kiymetHatasi.metin };
  if (!kayit.kiymet.tl) return { hata: 'CIF kıymeti yaz.' };
  const kayitta = key => kayit.satirlar.find(s => s.key === key);
  const kayitliTescil = satirlar.find(s => s.id === 'otv')?.tescil, tescil = kayitliTescil && tarih >= kayitliTescil.baslangic && tarih <= donemBul(tarih).otvKdv.KONTROL.checkedThrough ? kayitliTescil : null;
  const sorulacak = KALEMLER.filter(([key]) => { const s = kayitta(key); return s && s.tutar === null && !s.oranMetni; }).map(([key, , ad]) => ({ key, ad, neden: key === 'kdv' && !/^Oran kaydı/.test(kayitta(key).neden) ? 'Oran koşula bağlı; doğruladığın oranı yaz.' : 'Bu tarih için oran kaydı yok; doğruladığın oranı yaz.',
    // Taşıtta ÖTV kayıt ve tescil şartına bağlı: şart sorulur, oran listeden gelir.
    ...(key === 'otvTotal' && tescil ? { tescil: tescil.oran } : {}) }));

  const ortak = Object.fromEntries(DISARIDA.map(([key]) => [key, SIFIR]));
  const yanit = tescil && typeof tescilli === 'boolean' && sorulacak.some(x => x.key === 'otvTotal');
  if (yanit) ortak.otvTotal = { oran: tescilli ? tescil.oran : '0' };
  for (const { key } of sorulacak) if (!(yanit && key === 'otvTotal') && String(oranlar[key] ?? '').trim()) ortak[key] = { oran: String(oranlar[key]).trim() };
  const durum = (id, yol) => satirlar.find(s => s.id === id)?.[yol] ?? 'istisnayok';
  const sutun = yol => {
    const elle = { ...ortak };
    if (yol) for (const [key, id] of KALEMLER) if (durum(id, yol) !== 'istisnayok') elle[key] = SIFIR;
    // Taşıtta motor ÖTV oranını matrahsız kabul etmez: matrah o sütunda ödenen vergilerle kurulur (ÖTV hariç KDV matrahı).
    if (elle.otvTotal?.oran) {
      const on = calistir({ ...elle, otvTotal: SIFIR }), parcalar = ['gv', 'igv', 'emy'].map(key => { const s = on.satirlar.find(x => x.key === key); return s ? s.tutar : 0n; });
      if (on.cif !== null && !parcalar.includes(null)) elle.otvTotal = { ...elle.otvTotal, matrah: kurus(parcalar.reduce((t, x) => t + x, on.cif)) };
    }
    return calistir(elle);
  };
  const sonuc = { arama: sutun('arama'), uretim: sutun('uretim'), muafiyetsiz: sutun('') };
  const hata = sonuc.muafiyetsiz.hatalar[0]; if (hata) return { hata: hata.metin };
  const tutar = (yol, key) => { const s = sonuc[yol].satirlar.find(x => x.key === key); return s ? s.tutar : 0n; };

  const cikti = { satirlar: [], toplam: {}, fark: {}, enAz: {}, sorulacak, belirsiz: [],
    // Kayıttan gelmeyen, elle yazılan oran: sonuç varsayımdır
    varsayim: sorulacak.filter(x => ortak[x.key] && !(yanit && x.key === 'otvTotal')).map(x => x.ad),
    disarida: DISARIDA.filter(([key]) => kayitta(key)?.tutar !== 0n).map(([, ad]) => ad) };
  for (const [key, id, ad] of KALEMLER) {
    const normal = tutar('muafiyetsiz', key);
    // Bu kodda hiç alınmayan vergi (kayıt “uygulanmaz” diyor) petrol sütununda da sıfırdır; doğrulanacak bir şey kalmaz.
    const hucre = yol => { const d = durum(id, yol); return d === 'istisnayok' ? { tutar: tutar(yol, key) } : d === 'belirsiz' ? normal === 0n ? { tutar: 0n } : { durum: d } : { tutar: 0n, durum: d }; };
    const s = { key, ad, oran: ortak[key]?.oran ? '%' + ortak[key].oran.replace('.', ',') : /^%/.test(kayitta(key)?.oranMetni ?? '') ? kayitta(key).oranMetni : '', arama: hucre('arama'), uretim: hucre('uretim'), muafiyetsiz: { tutar: normal } };
    if (['emy', 'otvTotal'].includes(key) && normal === 0n && !sorulacak.some(x => x.key === key)) continue;
    cikti.satirlar.push(s);
    if ([s.arama, s.uretim].some(h => h.durum === 'belirsiz')) cikti.belirsiz.push({ key, ad, tutar: normal });
  }
  for (const yol of ['arama', 'uretim', 'muafiyetsiz']) {
    const h = cikti.satirlar.map(s => s[yol]);
    cikti.enAz[yol] = h.some(x => x.durum === 'belirsiz');
    cikti.toplam[yol] = h.some(x => x.durum !== 'belirsiz' && x.tutar === null) ? null : h.reduce((t, x) => t + (x.tutar ?? 0n), 0n);
  }
  for (const yol of ['arama', 'uretim']) cikti.fark[yol] = cikti.toplam[yol] === null || cikti.toplam.muafiyetsiz === null ? null : cikti.toplam.muafiyetsiz - cikti.toplam[yol];
  return cikti;
}
