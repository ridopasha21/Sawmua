// Takip listem: izlenen GTİP'in önlem kayıtlarının özeti ve iki özet arasındaki fark.
// Özet, ekranda yazan cümleden değil listedeki kayıttan çıkar; sayfa metninin değişmesi “önlem değişti” sayılmaz.
// Yüklenemeyen ya da dönemi dolan liste null kalır: “kalktı” denmez, liste işlenince eski özetle karşılaştırılır.
import { TGTC_DEGISIKLIK } from '../data/arsiv/2026/tgtc-degisiklik.js';
import { TGTC_KODLARI } from '../data/tgtc-kodlari.js';
import { TURLER } from './gtip-karti.js';
import { gozetimBul, gozetimYukle, sayiTr, BIRIMLER, TURLER as GOZETIM_TURLERI } from './gozetim.js';
import { dampingBul, korunmaBul, korunmaDonemi, tpsaYukle, trTarih } from './tpsa.js';
import { ugdBul, ugdYukle } from './urun-guvenligi.js';
import { izinBul, izinGenel, izinYukle } from './ithalat-izin.js';
import { ihtisasBul, ihtisasYukle } from './ihtisas.js';
import { kontenjanBul, sanayiBul, ekKontenjanBul, kontenjanYukle, vergiMetni } from './kontenjan.js';
import { kullanilmisBul, kullanilmisYukle, donem2027, dogrulanmadi } from './kullanilmis.js';
import { kosulluUyarilar } from './mense.js';
import { kosulluYukle } from './vergi-onlem.js';
import { donemDisi } from './liste-donemi.js';

// Özetin yazılışı değişirse artırılır: eski sürümle karşılaştırma yapılmaz, izleme o günden yeniden başlar.
export const OZET_SURUMU = 1;

export const ONLEM_ADLARI = Object.freeze({
  gozetim: 'Gözetim', damping: 'Damping ve telafi edici vergi', korunma: 'Korunma önlemi', denetim: 'Ürün güvenliği denetimi',
  izin: 'İthal izni', ihtisas: 'İhtisas gümrüğü', kota: 'Tarife kontenjanı', kullanilmis: 'Kullanılmış eşya listesi',
  askiya: 'Askıya alma (V sayılı liste)', nihai: 'Nihai kullanım (VI ve VII sayılı listeler)',
});

// Ekranda yazılmayan ayrıntı (uzun tanım, müdürlük listesi) kısa iz olarak eklenir; değişirse satır “değişti” olur.
const iz = v => { let h = 5381; for (const c of JSON.stringify(v)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const satir = (metin, ayrinti) => ayrinti === undefined ? metin : metin + '\t' + iz(ayrinti);
export const satirMetni = s => s.split('\t')[0];
const kisa = (s, n = 90) => { const m = String(s ?? '').replace(/\s+/g, ' ').trim(); return m.length > n ? m.slice(0, n - 1) + '…' : m; };
const tekSirali = l => [...new Set(l)].sort();

const gozetimSatiri = k => GOZETIM_TURLERI[k.tur] + (k.deger ? ' ' + sayiTr(k.deger) + ' ABD $/' + (BIRIMLER[k.birim] ?? k.birim) : '') + ' (Tebliğ ' + k.teblig + ')';
const menseAdi = r => r.tumUlkeler ? 'tüm ülkeler' : r.ab ? 'Avrupa Birliği' : r.ulke;
const kararUlkesi = k => k.ulkeler.map(u => u === '@AB' ? 'Avrupa Birliği' : u).join(' / ');
function korunmaMetni(r, tarih) {
  const d = korunmaDonemi(r, tarih);
  const durum = tarih > r.bitis ? 'süresi ' + trTarih(r.bitis) + ' günü doldu' : tarih < r.baslangic ? trTarih(r.baslangic) + ' günü başlayacak'
    : d ? d.miktar + ' (' + trTarih(d.bit) + ' gününe kadar)' : 'bu tarih için tutar tabloda yok';
  return kisa(r.madde) + ', ' + menseAdi(r) + ': ' + durum;
}
const kosulluMetni = u => satir(u.liste + (u.oran != null ? ', GV %' + String(u.oran).replace('.', ',') : '') + ': ' + kisa(u.tanim), [u.onek, u.tanim, u.gozden]);

/** veri: { gozetim, tpsa, ugd, izin, ihtisas, kontenjan, kullanilmis, kosullu }; yüklenemeyen null. Dönüş: { önlem: [satır] | null }. */
export function onlemOzeti(gtip, tarih, veri = {}) {
  const d = String(gtip).replace(/\D/g, '');
  const oku = (v, fn) => !v || donemDisi(v, tarih) ? null : tekSirali(fn(v));
  const kosullu = liste => oku(veri.kosullu, v => kosulluUyarilar(v, d).filter(u => liste.includes(u.liste)).map(kosulluMetni));
  return {
    gozetim: veri.gozetim && (gozetimBul(veri.gozetim, d, tarih).gecis || gozetimBul(veri.gozetim, d, tarih).ocakGecis) ? null : oku(veri.gozetim, v => gozetimBul(v, d, tarih).kesin.map(k => satir(gozetimSatiri(k), [k.kod, k.kosul, k.haric, k.merkez]))),
    damping: oku(veri.tpsa, v => dampingBul(v, d, tarih).kesin.map(r => satir(kisa(r.madde) + ', ' + menseAdi(r) + ': ' + (r.oran || 'oran tabloda yok') + ' (Tebliğ ' + r.teblig + ')', [r.tur, r.firma, r.gecici, r.abHaric]))),
    korunma: tarih >= '2027-01-01' ? null : oku(veri.tpsa, v => korunmaBul(v, d).kesin.map(r => korunmaMetni(r, tarih))),
    // Tebliğ numarası her yıl değişir; aynı denetim yeni numarayla sürüyorsa haber sayılmaz.
    denetim: oku(veri.ugd, v => ugdBul(v, d, tarih).kesin.map(x => satir(x.teblig.ad + (x.ek.tur === 'yasak' ? ' (ithali yasak ürünler)' : ''), [x.ek.tur, x.kod, x.tanim ?? '', x.ek.kosul ?? '']))),
    izin: oku(veri.izin, v => [...izinBul(v, d).map(s => satir(s.teblig.ad + ': ' + kisa(s.tanim), [s.kod, s.tanim, s.cas])), ...izinGenel(v, d).map(g => g.ad)]),
    ihtisas: oku(veri.ihtisas, v => ihtisasBul(v, d).map(x => satir(x.ad + (x.kosul ? ' (' + kisa(x.kosul) + ')' : '') + ': ' + x.idareler.length + ' yetkili müdürlük', [...x.idareler].sort()))),
    // 2027 kontenjan listesi Bakanlık sayfasıyla karşılaştırılmadı: eksik kayıtlar kaldırılmış önlem olarak izlenmemeli.
    kota: tarih >= '2027-01-01' ? null : oku(veri.kontenjan, v => [
      ...kontenjanBul(v, d).map(r => satir(kararUlkesi(r.karar) + ': ' + kisa(r.madde || r.gtipMetni) + ', ' + (r.miktar || 'miktar tabloda yok') + ', ' + kisa(vergiMetni(r)), [r.madde, r.donem, vergiMetni(r)])),
      ...sanayiBul(d, tarih).map(r => satir('Sanayi: ' + kisa(r.tanim) + ', ' + r.miktar + ' ' + r.birim + ', %' + r.oran + ' (' + trTarih(r.karar.baslangic) + ' – ' + trTarih(r.karar.bitis) + ')', [r.tanim, r.dipnot])),
      ...ekKontenjanBul(d, null, tarih).map(r => satir((r.karar.ulke ? r.karar.ulke + ': ' : '') + r.tanim + ', ' + r.miktar + ' ton, ' + r.vergi + ' (' + r.karar.donem + ')', [r.karar.ad])),
    ]),
    kullanilmis: oku(veri.kullanilmis, v => {
      const x = kullanilmisBul(v, d);
      if (donem2027(v) && x) {
        if (dogrulanmadi(v, d, x)) return [satir('Doğrulanmadı · Ek-1 grup işareti eksik', [x.kod])];
        if (x.dipnot.includes('ç')) return [satir('Dişli kutusu 15 ton altında 25, 15 ton ve üzerinde 15 ABD doları/kg', [x.kod])];
        if (!x.grup1 && x.kiymet) return [satir('Grup 2 · Uygunluk yazısıyla kıymet aranmaz', [x.sivil, x.deniz])];
      }
      return x ? [satir('Listede' + (x.kiymet ? ', en az ' + x.kiymet + ' ABD doları/' + x.birim : '') + (x.yas ? ', en çok ' + x.yas + ' yaş' : ''), [x.grup1, x.sivil, x.deniz, x.dipnot])] : [];
    }),
    askiya: kosullu(['V sayılı Liste']),
    nihai: kosullu(['VI sayılı Liste', 'VII sayılı Liste']),
  };
}

/** Listeleri yükler; açılamayan liste null döner, ötekiler etkilenmez. */
export async function onlemVerisi(tarih) {
  const yukleyiciler = { gozetim: gozetimYukle, tpsa: tpsaYukle, ugd: ugdYukle, izin: () => izinYukle(tarih), ihtisas: ihtisasYukle, kontenjan: kontenjanYukle, kullanilmis: () => kullanilmisYukle(tarih), kosullu: kosulluYukle };
  return Object.fromEntries(await Promise.all(Object.entries(yukleyiciler).map(async ([ad, fn]) => [ad, await fn().catch(() => null)])));
}

/** Kayıt yoksa (eski kayıt) ya da liste şimdi okunamıyorsa fark yazılmaz. Dönüş: [{ id, ad, yeni, kalkan, degisen }] (satır metinleri). */
export function onlemFarki(onceki, simdi) {
  return Object.keys(ONLEM_ADLARI).flatMap(id => {
    const a = onceki?.[id], b = simdi?.[id];
    if (!Array.isArray(a) || !Array.isArray(b)) return [];
    const yeni = [...new Set(b.filter(s => !a.includes(s)).map(satirMetni))], kalkan = [...new Set(a.filter(s => !b.includes(s)).map(satirMetni))];
    if (!yeni.length && !kalkan.length) return [];
    // Metni aynı, yalnız ayrıntısı farklı satır
    const degisen = yeni.filter(m => kalkan.includes(m));
    return [{ id, ad: ONLEM_ADLARI[id], yeni: yeni.filter(m => !degisen.includes(m)), kalkan: kalkan.filter(m => !degisen.includes(m)), degisen }];
  });
}

/** Saklanan özeti tamamlar: ezilmesi gereken yalnız sürümü eski ya da hiç yazılmamış önlemdir. Değişen bir şey yoksa aynı nesne döner. */
export function onlemBaslat(kayit, simdi) {
  const eski = kayit.onlemSurum === OZET_SURUMU ? kayit.onlem ?? {} : {};
  const eksik = Object.keys(ONLEM_ADLARI).filter(id => !Array.isArray(eski[id]) && Array.isArray(simdi[id]));
  if (!eksik.length) return kayit;
  return { ...kayit, onlemSurum: OZET_SURUMU, onlem: { ...eski, ...Object.fromEntries(eksik.map(id => [id, simdi[id]])) } };
}

/** “Gördüm”: yeni hâl saklanır; şu an bilinmeyen oran ya da liste için son bilinen hâl korunur. */
export function goruldu(kayit, oran, onlem) {
  const son = Object.fromEntries(TURLER.map(t => [t, oran[t] === 'yok' ? kayit.son?.[t] ?? 'yok' : oran[t]]));
  const yeni = Object.fromEntries(Object.keys(ONLEM_ADLARI).filter(id => onlem[id] ?? kayit.onlem?.[id]).map(id => [id, onlem[id] ?? kayit.onlem[id]]));
  return { ...kayit, son, onlem: yeni, onlemSurum: OZET_SURUMU };
}

const cetvelKodlari = () => cetvelKodlari.kume ??= new Set(TGTC_KODLARI.split('|').flatMap(g => { const [b, s] = g.split(':'); return s.split(',').map(x => b + x); }));
/** Kod yürürlükteki cetvelde yoksa { yeniler, karar }; yeniler yalnız resmî değişiklik tablosundan gelir, tahmin edilmez. */
export function koddanCikti(gtip) {
  if (cetvelKodlari().has(gtip)) return null;
  const yeniler = TGTC_DEGISIKLIK.kaldirilan[gtip] ?? [];
  return { yeniler, karar: yeniler.length ? TGTC_DEGISIKLIK.karar + ' (RG ' + TGTC_DEGISIKLIK.rg + ')' : '' };
}
