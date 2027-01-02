import { emy11799, kaynak11799 } from './emy-11799.js';
// Vergi Masası’nın DOM’suz hesap katmanı. Vergi hesabını kendisi yapmaz: girdiyi KEMT’in motoruna
// (kemt/calculate.js) hazırlar, hangi verginin hangi kaynaktan geldiğini ve neyin eksik olduğunu bildirir.
// Kural: bilinmeyen oran sıfır sayılmaz; elle girilen değer her zaman önceliklidir.
import { calculateItem } from '../kemt/calculate.js?v=kultur-matrahi';
import { asTl, cents } from '../kemt/model.js?v=kdv-matrah-onayi';
import { birimCarpimi, kulceKodu } from '../kemt/birim.js';
import { validDate } from '../hesaplama.js';
import { gtipTaxes, taxGuidance, taxPeriodText, taxRateText } from './gtip-tax.js';
import { kulceDusumluKdv, requiresSpecialExcise } from './ithalat-otv-kdv.js?v=kulce-kdv';
import { kulturDayanagi, kulturUygulanmaz, kulturKesintisi, KULTUR_KAYNAK } from './kultur-kesintisi.js?v=kemt-kultur';
import { trtBandrolSatirlari, trtOlasi, RESMI } from './vergi-onlem.js';
import { emy12210, kaynak12210 } from './emy-12210.js';
import { donemUyarilari, dtoDipnotu, emyDipnotlari, tabloOrani, uyariMetni } from './gumruk-tablosu.js';
import { maktuTabani, tagyirNedeni, TUTAR_YOK, ucuncuListeBul, ucuncuListeMetni } from './ucuncu-liste.js';
import { GRUP_ADLARI, belgeliUlke, dtoMetni, gtsDisiMetni, menseIgv, menseOrani, rejimAdi, rejimMetni, ulkeBul } from './mense.js';
import { bilesimKodu, payMetni, tarimPayi, tarimPayiSarti, tarimPayiTutari } from './tarim-payi.js';
import { OLCU_ADI, ozgulGereken, ozgulMetni, ozgulSatir, ozgulTutar } from './ozgul-gv.js';
import { kapsamUyarisi, vergiKapsamNotu } from './veri-kapsami.js';
import { cetvelBul, donemKodlari, kodGecerli } from './donem.js';
import { decimal, divideBy, fixed, mul } from './decimal.js';
import { ikiKat } from './yolcu.js';

export const ANA_VERGILER = Object.freeze(['gv', 'igv', 'otvTotal', 'kdv', 'trt', 'culture']);
export const VERGI_ADI = Object.freeze({ gv: 'GV', igv: 'İGV', emy: 'EMY', trt: 'TRT bandrolü', otvTotal: 'ÖTV', kdv: 'KDV', culture: 'Kültür kesintisi', otherTax: 'Diğer yükümlülük' });
const SIRA = ['gv', 'igv', 'emy', 'otherTax', 'trt', 'otvTotal', 'kdv', 'culture'];
const TUR = { gv: 'GV', igv: 'İGV', otvTotal: 'ÖTV', kdv: 'KDV' };

const rakam = v => String(v ?? '').replace(/\D/g, '');
const dolu = v => String(v ?? '').trim() !== '';
const noktali = d => d.slice(0, 4) + '.' + d.slice(4).match(/../g).join('.');
const tr = v => String(v).replace('.', ',');
const yuzde = v => '%' + tr(v);
/** Miktar ve ölçülerde nokta binlik ayracı değildir (1.250 kg = 1,25 kg); KEMT ile aynı kural. */
const olcu = v => String(v ?? '').trim().replace(/\s/g, '').replace(',', '.');
const kurusYaz = k => (k / 100n) + '.' + (k % 100n).toString().padStart(2, '0');
const sade = v => v.includes('.') ? v.replace(/0+$/, '').replace(/\.$/, '') : v;
/** Para girişi: “1.250,50”, “1250.5” ve “1250” kabul edilir. Boşsa null, bozuksa hata. */
export const para = (v, ad) => { try { return cents(String(v ?? '').replace(/\s/g, '')); } catch { throw new Error(ad + ' için geçerli bir tutar yaz (örnek: 1.250,50).'); } };

export const bosGirdi = tarih => ({ ad: '', gtip: '', tarih, mense: '', atr: false, belge: '', belgeOnay: false, miktar: '1', birim: 'adet', esas: 'CIF', giris: 'toplam', kiymet: '', doviz: 'TL', kur: '',
  navlun: '', sigorta: '', masrafYok: false, ek: '', diger: '', elle: {}, secim: {}, ozelSecim: '', paketAdet: '20', kartonPaket: '10', psf: '', psfTuru: 'toplam',
  hacim: '', derece: '', vergiMiktar: '', kulce: { gram: '', milyem: '', fiyat: '' }, kdvDusumsuz: false, ikiKat: false,
  tpKg: '', tpKur: '', tpSart: '', tpKod: '', tpYag: '', tpProtein: '', tpNisasta: '', tpSeker: '',
  gvOlcu: '', gvDerece: '', gvKur: '', gvKurOneri: false, tpKurOneri: false });

// Avroyla alınan vergide kur türünü yazan resmî metin bulunamadı. Kullanıcının yazmadığı kurla çıkan tutar ön hesaptır; satırda, toplamda ve aktarılan kalemde böyle görünür.
export const AVRO_ON_HESAP = 'Ön hesap: avro kuru doğrulanmadı';
const kurOnerisi = (g, alan, kur) => !dolu(g[alan]) ? { kur, kaynak: 'kıymetin kuru' } : g[alan + 'Oneri'] ? { kur, kaynak: 'TCMB önerisi' } : null;
export const avroKurMetni = x => AVRO_ON_HESAP + ' (1 € = ' + tr(x.kur) + ' TL, ' + x.kaynak + '). Bu verginin hangi kurla çevrileceğini açıkça yazan resmî metin bulunamadı.';

const IGV_ELLE = 'Bu tarih için İGV otomatik verilmiyor: kararın geçiş maddesine (geçici m.1) göre hangi oranın uygulanacağı kesin değil. İGV’yi elle doğrula.';
const BELGE = 'İndirimli oran yalnız geçerli dolaşım veya menşe belgesiyle uygulanır (rejimine göre A.TR, EUR.1, EUR-MED, menşe beyanı, GTS belgesi ya da o anlaşmanın kendi menşe belgesi). Belge yoksa menşeyi “Diğer Ülkeler” bırak. A.TR ile gelen ama AB veya Türk menşeli olmayan eşyada İGV Diğer Ülkeler oranıyla alınır (3351 m.2/2).';
/** Menşe ülkeye göre GV, İGV ve EMY. Veri dosyaları yüklenmediyse null döner. belge: { tur } verilirse yalnız o belgenin açtığı sütunlar; {} ise bütün sütunlar, genel belge uyarısı olmadan (mense-belgesi.js). */
export function menseKurali(veri, gtip, tarih, ad, belge = null) {
  const ulke = belge?.tur !== undefined ? belgeliUlke(ulkeBul(ad), belge.tur) : ulkeBul(ad), d = rakam(gtip);
  if (!ulke || !veri?.gv || d.length !== 12) return null;
  const meta = veri.gv.meta, notlar = [];
  if (tarih < meta.baslangic || tarih > meta.bitis) return { ulke, notlar: ['Ülke tablosunun doğrulama aralığı dışında; oranı elle doğrula.'], belirsiz: true };
  const m = menseOrani(veri.gv, d, ulke);
  const iv = veri.igv ? menseIgv(veri.igv, veri.gv, d, ulke) : null;
  // İGV, GV’den bağımsız belirlenir: GV elle kalsa da ülkenin İGV’si Diğer Ülkeler oranına dönmez.
  const igvNotlari = [];
  let igv = null;
  if (iv && iv.oran !== null) {
    igv = { percent: iv.oran, source: iv.kaynak, authority: veri.igv.meta.karar + ', ' + iv.ek.replace(/^\d+ sayılı Karar /, '') + ' · ' + iv.yer + ' · ' + ulke.ad +
      (iv.digerUlkeler !== null ? ' (Diğer Ülkeler ' + yuzde(iv.digerUlkeler) + ')' : '') };
    for (const n of iv.dipnotlar) if (n.metin) igvNotlari.push('İGV dipnot (' + n.no + '): ' + n.metin);
  }
  const igvBelirsiz = Boolean(iv?.elle || (iv && iv.oran === null && iv.dto?.oran));
  const igvDtoNotu = iv?.elle ? IGV_ELLE : iv?.dto ? dtoMetni(ulke, 'İGV: ' + iv.dto.metin) : '';
  // GV’si otomatik verilemeyen kod: GV elle, İGV ülkenin oranıyla.
  const gvElle = metinler => ({ ulke, liste: m?.liste, igv, igvBelirsiz, asgari: iv?.asgari, emyElle: iv?.emyElle, dtoNotu: '', igvDtoNotu, belirsiz: true, emyDto: /ek mali yükümlülük/i.test(iv?.dto?.metin) ? 'İGV: ' + iv.dto.metin : '',
    notlar: [...metinler, ...igvNotlari, ...(igvDtoNotu ? [igvDtoNotu] : []), ...(iv?.elle ? [IGV_ELLE] : []), ...(iv?.tercihli && !belge ? [BELGE] : [])] });
  const gvDto = Boolean(m?.dto?.oran && m.GV && m.GV.oran === null);
  if (!m?.GV || (m.GV.oran === null && !gvDto && !m.GV.ifade)) return gvElle([ulke.ad + ': tabloda bu GTİP için sayısal oran yok; GV’yi elle doğrula.', ...(m?.ozelNotlar ?? []).map(n => 'GV dipnot (' + n.no + '): ' + n.metin)]);
  if (m.gtsHaric) return gvElle([ulke.ad + ' için GTS hariç sektörleri var (' + m.gtsHaric + '). Eşya bu sektördeyse tercih uygulanmaz; GV’yi elle gir.']);
  const grup = m.GV.dipnot ? 'dipnot ' + m.ozelNotlar.map(n => n.no).join(', ') : m.GV.gruplar.map(g => GRUP_ADLARI[g] ?? g).join(', ') + ' sütunu';
  if (m.gtsDisi) notlar.push(gtsDisiMetni(ulke, m.gtsDisi));
  for (const n of m.ozelNotlar) notlar.push('GV dipnot (' + n.no + '): ' + n.metin);
  if (m.tarimdaSutunYok) notlar.push('Tarım ürünlerinde bu ülke için tabloda ayrı sütun yok; anlaşmadaki kota ve tavizleri ayrıca kontrol et.');
  const dayanak = sutun => m.karar + ', ' + m.liste + ' · ' + m.sayfa + ' · ' + m.yer + ' · ' + ulke.ad + ': ' + sutun;
  const gv = gvDto || m.GV.ifade ? null : { kind: 'GV', gtip: noktali(d), percent: m.GV.oran, source: m.kaynak, column: ulke.ad, mense: ulke.ad,
    authority: dayanak(grup),
    start: meta.baslangic, checkedThrough: meta.bitis, verifiedOn: meta.kontrol, verificationOnly: true, table: true, footnotes: [] };
  notlar.push(...igvNotlari);
  const dto = [['GV', m.dto], ['İGV', iv?.dto]].filter(([, x]) => x).map(([t, x]) => ({ ...x, metin: t + ': ' + x.metin }));
  const dtoNotu = dto.length ? dtoMetni(ulke, dto.map(x => x.metin).join(' ')) : '';
  if (dtoNotu) notlar.push(dtoNotu);
  if (veri.gv.gecici && ulke.gruplar.includes('S1')) notlar.push(veri.gv.gecici);
  if (iv?.elle) notlar.push(IGV_ELLE);
  // Ülke birden çok indirimli rejime giriyorsa (BAE ve TPS-OIC gibi) hangisinin geçerli olduğunu belge belirler; hesap seçim bekler.
  const adaylar = !m.secenekler.length ? [] : [{ gv: m.GV.oran, gvGruplar: m.GV.gruplar, dipnot: m.GV.dipnot, emy: m.EMY?.oran ?? null }, ...m.secenekler];
  if (adaylar.length && m.GV.digerUlkeler !== null) adaylar.push({ gv: m.GV.digerUlkeler, gvGruplar: ['DÜ'], emy: m.EMY?.digerUlkeler ?? null });
  // Rejimin kimliği GV ve EMY çiftidir: GV'si aynı, EMY'si farklı rejimler ayrı seçenektir; oranları tümüyle aynı olanlar birleşir.
  const rejimler = [];
  adaylar.forEach((p, i) => {
    const emyElle = !i && Boolean(m.EMY?.elle), id = Number(p.gv) + '|' + (emyElle ? 'elle' : Number(p.emy ?? 0)), ayni = rejimler.find(x => x.id === id);
    const ad = rejimAdi(p), yer = ad + (p.dipnot ? '' : ' sütunu');
    if (ayni) Object.assign(ayni, { label: ayni.label + ' / ' + ad, metin: ayni.metin.replace(ayni.label, ayni.label + ' / ' + ad), authority: ayni.authority + '; ' + yer });
    else rejimler.push({ id, percent: p.gv, emy: p.emy, emyElle, label: ad, metin: rejimMetni(p), authority: dayanak(yer) });
  });
  if (!belge && (m.tercihli || iv?.tercihli)) notlar.push(BELGE);
  return { ulke, liste: m.liste, gv, igv, emy: m.EMY?.oran ?? null, asgari: iv?.asgari, emyElle: m.EMY?.elle ? m.ozelNotlar.map(n => n.metin).join(' ') : iv?.emyElle ?? '', notlar, dtoNotu, belirsiz: gvDto, tarimPayi: m.tarimPayi ?? null, ozgul: m.GV.ifade ? { ifade: m.GV.ifade, dayanak: dayanak(grup), url: m.kaynak } : null, igvBelirsiz, igvDtoNotu, rejimler,
    emyDto: dto.filter(x => /ek mali yükümlülük/i.test(x.metin)).map(x => x.metin).join(' ') };
}

/**
 * Birden çok indirimli rejim varsa seçilenin GV ve EMY çiftini kurar; seçim yoksa ikisini de bekletir.
 * Seçim `secim.rejim` kimliğiyle gelir. Yalnız GV oranı biliniyorsa (elle giriş, eski kayıt) o orana tek rejim uyuyorsa kullanılır.
 */
export function rejimUygula(mk, g) {
  if (!mk?.rejimler?.length) return mk;
  const elle = g.elle?.gv ?? {}, elleVar = dolu(elle.oran) || dolu(elle.tutar) || dolu(elle.matrah), oran = dolu(elle.oran) ? olcu(elle.oran) : g.secim?.gv;
  const uyan = !dolu(oran) ? [] : !elleVar && g.secim?.rejim ? mk.rejimler.filter(r => r.id === g.secim.rejim) : mk.rejimler.filter(r => Number(r.percent) === Number(oran));
  const x = uyan.length === 1 ? uyan[0] : null;
  if (x) return { ...mk, gv: { ...mk.gv, percent: x.percent, authority: x.authority }, emy: x.emy, emyElle: x.emyElle ? mk.emyElle : '' };
  return { ...mk, gv: null, belirsiz: true, rejimBekliyor: true, rejimSayisi: uyan.length, emyVar: mk.rejimler.some(r => r.emyElle || Number(r.emy ?? 0) > 0), emyElle: '',
    dtoNotu: mk.ulke.ad + ' bu kodda birden çok indirimli rejime giriyor ve oranları farklı. Eldeki menşe belgesine uyanı seç; belge yoksa Diğer Ülkeler oranı alınır.' };
}

/** Girilen kıymeti kuruşa ve esas alınacak TL tutara çevirir. */
function kiymetCoz(g) {
  if (!dolu(g.kiymet)) return { tl: null, aciklama: '' };
  let ham = g.kiymet, aciklama = '';
  if (g.giris === 'birim') {
    const c = birimCarpimi(olcu(g.miktar), g.kiymet);
    if (c === null) throw new Error('Birim kıymet ve miktar sıfırdan büyük bir sayı olmalı.');
    ham = c; aciklama = String(g.miktar).trim() + ' ' + (g.birim || 'birim') + ' × ' + String(g.kiymet).trim() + ' ' + g.doviz;
  }
  let k = para(ham, 'Kıymet');
  if (g.doviz !== 'TL') {
    if (!dolu(g.kur)) throw new Error(g.doviz + ' kurunu yaz (1 ' + g.doviz + ' = … TL).');
    const kur = decimal(olcu(g.kur), 'Döviz kuru', { positive: true });
    const tl = fixed(mul(decimal(kurusYaz(k), 'Kıymet'), kur));
    aciklama = (aciklama ? aciklama + ' = ' : '') + asTl(k) + ' ' + g.doviz + ' × ' + String(g.kur).trim() + ' TL';
    k = BigInt(tl.replace('.', ''));
  }
  if (k <= 0n) throw new Error('Kıymet sıfırdan büyük olmalı.');
  return { tl: kurusYaz(k), aciklama };
}

/** GTİP ve tarihe göre bu kalemde hangi ek alanlar gerekir? (arayüz bunu göstermek için kullanır) */
export function ozelDurum(gtip, tarih, secim = '') {
  const d = rakam(gtip);
  if (d.length !== 12 || !validDate(tarih) || kapsamUyarisi(tarih)) return { tur: null };
  if (kulceKodu(d)) return { tur: 'altin' };
  const kural = gtipTaxes(d, tarih).find(r => r.kind === 'ÖTV');
  if (kural?.method === 'sigara') return { tur: 'sigara', kural };
  if (kural?.method === 'bira') return { tur: 'bira', kural };
  const satirlar = ucuncuListeBul(d, tarih);
  if (!satirlar.length) return { tur: null, ozelListe: requiresSpecialExcise(d, tarih) };
  const satir = satirlar.length === 1 ? satirlar[0] : satirlar.find(x => x.secim === secim) ?? null;
  return { tur: satirlar[0].cetvel === 'A' ? 'alkol' : 'tutun', satirlar, satir };
}

function sigaraAdedi(g) {
  const q = decimal(olcu(g.miktar), 'Miktar', { positive: true });
  if (g.birim === 'adet') return q;
  const paket = decimal(olcu(g.paketAdet), 'Paketteki sigara adedi', { positive: true, integer: true });
  if (g.birim === 'paket') return mul(q, paket);
  if (g.birim === 'karton') return mul(mul(q, paket), decimal(olcu(g.kartonPaket), 'Kartondaki paket sayısı', { positive: true, integer: true }));
  return dolu(g.vergiMiktar) ? decimal(olcu(g.vergiMiktar), 'Sigara adedi', { positive: true }) : null;
}
function litre(g) {
  const q = decimal(olcu(g.miktar), 'Miktar', { positive: true });
  if (g.birim === 'litre') return q;
  return dolu(g.hacim) ? divideBy(mul(q, decimal(olcu(g.hacim), 'Kap hacmi', { positive: true })), 1000) : null;
}
function vergiMiktari(g, birim) {
  const q = decimal(olcu(g.miktar), 'Miktar', { positive: true });
  if (birim === 'adet' && g.birim === 'adet') return q;
  if (birim === 'gram' && g.birim === 'gram') return q;
  if (birim === 'gram' && g.birim === 'kg') return mul(q, [1000n, 1n]);
  return dolu(g.vergiMiktar) ? decimal(olcu(g.vergiMiktar), 'Vergiye esas ' + birim, { positive: true }) : null;
}

/** Tarım payını hesaplar: net kilo, avro kuru ve gerekiyorsa bileşim kodu yoksa neyin eksik olduğunu yazar. */
function tarimPayiYaz(g, tarih, tarim, vergiler, bilgi, bekleyen) {
  const { pay } = tarim, dayanak = tarim.karar + ', ' + tarim.liste + ' · satır ' + tarim.satir + (pay?.tablo ? ' · Tablo 1 ve Tablo 2' : '');
  bilgi.emy = { kaynak: g.mense ? 'mense' : 'oto', metin: payMetni(pay), dayanak, url: tarim.url };
  const sart = tarimPayiSarti(tarim), secilen = sart?.secenekler.find(x => x.deger === g.tpSart);
  if (secilen && sart.nolar.includes(secilen.deger)) { vergiler.emy = { amount: '0' }; bilgi.emy.metin = secilen.ad + ': tarım payı alınmaz'; return; }
  if (!pay) { bekleyen.emy = g.mense + ' tabloda gümrük vergisi sütununda var, tarım payı sütununda yok. Payı anlaşmadan doğrulayıp tutarını yaz; alınmıyorsa 0 gir.'; return; }
  if (pay.sifir) { vergiler.emy = { amount: '0' }; bilgi.emy.kaynak = g.mense ? 'mense' : 'yok'; return; }
  // Listedeki tutar net ağırlık içindir; genel miktar brüt olabilir, net sayılmaz.
  const kg = dolu(g.tpKg) ? olcu(g.tpKg) : '';
  const kur = dolu(g.tpKur) ? olcu(g.tpKur) : g.doviz === 'EUR' && dolu(g.kur) ? olcu(g.kur) : '';
  if (pay.tablo) {
    const oranlar = { sutYagi: g.tpYag, sutProteini: g.tpProtein, nisasta: g.tpNisasta, seker: g.tpSeker }, yazilan = Object.values(oranlar).filter(dolu).length;
    if (dolu(g.tpKod)) tarim.kod = g.tpKod.trim();
    else if (yazilan === 4) {
      tarim.kod = bilesimKodu(Object.fromEntries(Object.entries(oranlar).map(([k, v]) => [k, olcu(v)])), tarih) ?? '';
      if (!tarim.kod) throw new Error('Bu bileşimin Tablo 1’de kod numarası yok; oranları kontrol et.');
    } else tarim.eksik.push('bileşim (dört oranın hepsi; olmayan için 0) ya da kod numarası');
  }
  if (sart && !secilen) tarim.eksik.push('muafiyet şartı (dipnot ' + sart.nolar.join(', ') + ')');
  if (!kg) tarim.eksik.push('net ağırlık (kg)');
  if (!kur) tarim.eksik.push('avro kuru');
  if (tarim.eksik.length) { bekleyen.emy = 'Tarım payı ' + payMetni(pay) + '. Hesap için gir: ' + tarim.eksik.join(', ') + '.'; return; }
  const t = tarimPayiTutari(pay, { kod: tarim.kod, netKg: kg, euroKuru: kur, tarih });
  vergiler.emy = { amount: t.tl };
  bilgi.emy.metin = t.aciklama;
  bilgi.emy.kurOneri = kurOnerisi(g, 'tpKur', kur);
}

/** Maktu ya da bileşik gümrük vergisini hesaplar: ölçü, avro kuru ya da kıymet eksikse neyin gerektiğini yazar. */
function ozgulYaz(g, kiymet, ozgul, vergiler, bilgi, bekleyen) {
  const gerek = ozgulGereken(ozgul.ifade), metin = ozgulMetni(ozgul.ifade), dene = f => { try { const v = f(); return v ? sade(fixed(v, 6)) : ''; } catch { return ''; } };
  bilgi.gv = { kaynak: g.mense ? 'mense' : 'oto', metin, dayanak: ozgul.dayanak, url: ozgul.url };
  // Litre ve adet, miktardan kesin çıkıyorsa yazılmasa da olur. “kg” net mi brüt mü bilinmez, miktardan alınmaz.
  const hazir = gerek.olcu === 'litre' ? dene(() => litre(g)) : gerek.olcu === 'adet' && g.birim === 'adet' ? dene(() => decimal(olcu(g.miktar), 'Miktar', { positive: true })) : '';
  const olculen = dolu(g.gvOlcu) ? olcu(g.gvOlcu) : hazir, derece = olcu(dolu(g.gvDerece) ? g.gvDerece : g.derece), kur = dolu(g.gvKur) ? olcu(g.gvKur) : g.doviz === 'EUR' && dolu(g.kur) ? olcu(g.kur) : '';
  Object.assign(ozgul, { metin, olcuAdi: OLCU_ADI[gerek.olcu], olcuHazir: hazir, derece: gerek.derece, eksik: [] });
  // Yüzde, gümrük kıymeti (CIF) üzerinden alınır; FOB girildiyse navlun ve sigorta belli olmadan hesaplanmaz.
  let cif = kiymet.tl;
  if (gerek.kiymet && cif && g.esas === 'FOB' && !g.masrafYok) {
    if (dolu(g.navlun) && dolu(g.sigorta)) cif = kurusYaz(cents(cif) + para(g.navlun, 'Navlun') + para(g.sigorta, 'Sigorta'));
    else ozgul.eksik.push('navlun ve sigorta');
  }
  if (gerek.kiymet && !cif) ozgul.eksik.push('kıymet');
  if (!dolu(olculen)) ozgul.eksik.push(OLCU_ADI[gerek.olcu].toLocaleLowerCase('tr'));
  if (gerek.derece && !dolu(derece)) ozgul.eksik.push('alkol derecesi');
  if (!kur) ozgul.eksik.push('avro kuru');
  if (ozgul.eksik.length) { bekleyen.gv = 'Gümrük vergisi ' + metin + '. Hesap için gir: ' + ozgul.eksik.join(', ') + '.'; return; }
  vergiler.gv = { amount: ozgulTutar(ozgul.ifade, { kiymet: cif, olcu: olculen, derece, kur }) };
  bilgi.gv.metin = metin + ' · ' + tr(olculen) + ' ' + { litre: 'litre', net: 'kg net', brut: 'kg brüt', metre: 'm', m2: 'm²', adet: 'adet' }[gerek.olcu] + (gerek.derece ? ' · %' + tr(derece) + ' alkol' : '') + ' · 1 € = ' + tr(kur) + ' TL';
  bilgi.gv.kurOneri = kurOnerisi(g, 'gvKur', kur);
}

/**
 * Kalemi hesaplar.
 * Dönüş: { satirlar, toplam, deger, bilinen, eksik, hatalar, notlar, tamam, istek, alanlar, cif, ikiKat }
 * `deger` (gümrüklenmiş değer) yalnız altı ana verginin hepsi belirli ve esas CIF ise doludur.
 */
export function kalemHesapla(g, { mense: menseVeri = null, tarimPayiElle = false, menseKural = null } = {}) {
  const hatalar = [], notlar = [], eksik = [];
  const d = rakam(g.gtip), tamKod = d.length === 12, tarih = g.tarih;
  const kapsam = validDate(tarih) ? kapsamUyarisi(tarih) : 'Vergiye esas tarihi gir.';
  const kapsamNotu = kapsam || vergiKapsamNotu(tarih);
  if (kapsamNotu) notlar.push(kapsamNotu);
  const kodYok = tamKod && !kodGecerli(d, tarih);
  const oto = tamKod && !kapsam && !kodYok;
  if (kodYok) notlar.push('Bu kod ' + (donemKodlari(cetvelBul(tarih)).has(d) ? tarih.split('-').reverse().join('.') + ' tarihinde ' : '') + cetvelBul(tarih).yil + ' tarife cetvelinde yok; güncel 12 haneli GTİP’i seç.');
  if (dolu(g.gtip) && !tamKod) notlar.push('Otomatik oranlar için 12 haneli GTİP seç.');

  let kiymet = { tl: null, aciklama: '' };
  try { kiymet = kiymetCoz(g); } catch (e) { hatalar.push({ alan: g.doviz !== 'TL' && /kur/i.test(e.message) ? 'kur' : 'kiymet', metin: e.message }); }

  // 1) Kaynaklı kayıtlar
  let kayit = oto ? gtipTaxes(d, tarih) : [];
  if (oto && !kayit.some(r => r.kind === 'KDV')) { const v = kulceDusumluKdv(noktali(d), tarih); if (v) kayit.push(v); }
  const mk = oto && g.mense ? rejimUygula(menseKural ?? menseKurali(menseVeri, d, tarih, g.mense), g) : null;
  if (mk) notlar.push(...mk.notlar);
  if (mk?.belirsiz) kayit = kayit.filter(r => r.kind !== 'GV');
  if (mk?.igvBelirsiz) kayit = kayit.filter(r => r.kind !== 'İGV');
  const oz = oto && !g.mense ? ozgulSatir(d, tarih) : null;
  const ozgul = mk ? mk.ozgul && { ...mk.ozgul } : oz && { ifade: oz.diger, dayanak: oz.karar + ', ' + oz.liste + ' · ' + oz.sayfa + ' · satır ' + oz.satir + ' · ' + 'Diğer Ülkeler', url: oz.url };
  if (oz) notlar.push(...oz.notlar.map(n => 'GV dipnot (' + n.no + '): ' + n.metin));
  const duDto = oto && !g.mense ? ['GV', 'İGV'].map(t => [t, dtoDipnotu(kayit.find(r => r.kind === t)?.footnotes ?? (t === 'GV' ? oz?.notlar : undefined), tarih)]).filter(([, x]) => x) : [];
  const duEmy = duDto.filter(([, x]) => /ek mali yükümlülük/i.test(x.metin)).map(([t, x]) => t + ': ' + x.metin).join(' ');
  if (duDto.length) notlar.push('Menşe ülke DTÖ üyesi değilse dipnot uygulanır: “' + duDto.map(([t, x]) => t + ': ' + x.metin).join(' ') + '”');
  if (mk?.gv) kayit = [...kayit.filter(r => r.kind !== 'GV'), mk.gv];
  const rehber = oto ? taxGuidance(d, tarih) : [];
  const bilgi = {}, vergiler = {}, bekleyen = {};
  for (const key of SIRA) {
    const e = g.elle?.[key] ?? {}, tur = TUR[key], r = tur ? kayit.find(x => x.kind === tur) : null;
    bilgi[key] = r ? { kaynak: r.mense ? 'mense' : r.notApplicable ? 'yok' : 'oto', metin: taxRateText(r), dayanak: r.authority, url: r.source, donem: taxPeriodText(r) } : { kaynak: 'eksik' };
    const oran = dolu(e.oran) ? olcu(e.oran) : dolu(g.secim?.[key]) ? g.secim[key] : null;
    if (dolu(e.tutar)) {
      try { vergiler[key] = { amount: kurusYaz(para(e.tutar, VERGI_ADI[key] + ' tutarı')) }; } catch (h) { hatalar.push({ alan: key, metin: h.message }); }
      bilgi[key] = { kaynak: 'elle', metin: 'Doğrudan tutar' };
    } else if (oran !== null || dolu(e.matrah)) {
      const p = oran ?? (r && !r.minimum ? r.percent : null);
      if (p === null) hatalar.push({ alan: key, metin: VERGI_ADI[key] + ': matrahla birlikte oranı da yaz.' });
      else {
        try { vergiler[key] = { rate: sade(fixed(decimal(p, VERGI_ADI[key] + ' oranı'), 8)), ...(dolu(e.matrah) ? { base: kurusYaz(para(e.matrah, VERGI_ADI[key] + ' matrahı')) } : {}) }; }
        catch (h) { hatalar.push({ alan: key, metin: h.message }); }
      }
      bilgi[key] = { ...bilgi[key], kaynak: dolu(e.oran) || dolu(e.matrah) ? 'elle' : 'secim', metin: p === null ? '' : yuzde(p) };
    }
  }
  const elleMi = key => ['elle', 'secim'].includes(bilgi[key].kaynak);

  // 2) İGV ve EMY: menşe ülke sütunu
  if (mk?.igv && !mk.asgari && !elleMi('igv')) { vergiler.igv = { rate: mk.igv.percent }; bilgi.igv = { kaynak: 'mense', metin: yuzde(mk.igv.percent), dayanak: mk.igv.authority, url: mk.igv.source }; }
  const uyarilar = oto ? donemUyarilari(d, tarih, g.mense) : [], kesinUyari = uyarilar.filter(u => !u.menseBos).map(uyariMetni).join(' ');
  notlar.push(...uyarilar.filter(u => u.menseBos).map(uyariMetni));
  // 12204 Ek-1 oran dipnotları. Yüzdeli İGV ve asgari EMY toplanmaz.
  const duIgvNotlari = oto && !g.mense && tarih.startsWith('2027-') ? kayit.find(r => r.kind === 'İGV')?.footnotes ?? [] : [];
  const asgari = mk?.asgari ?? duIgvNotlari.find(n => /veya minimum/.test(n.metin))?.metin;
  const maktuEmy = duIgvNotlari.find(n => /^[0-9].+ABD Doları.+ek mali yükümlülük/.test(n.metin))?.metin;
  if (asgari && !elleMi('igv')) bekleyen.igv = asgari + ' İGV ve EMY alanlarına uygulanacak tutarları ayrı ayrı yaz. Alınmayan vergi için 0 gir.';
  if (oto && !elleMi('emy')) {
    const gv = kayit.find(r => r.kind === 'GV'), emy = mk?.gv ? mk.emy : gtipTaxes(d, tarih).find(r => r.kind === 'GV')?.emy ?? null;
    if (mk?.rejimBekliyor) { if (mk.emyVar) bekleyen.emy = mk.rejimSayisi > 1
      ? 'Yazılan GV oranı birden çok rejimde var, EMY’leri farklı: ' + mk.rejimler.filter(r => Number(r.percent) === Number(olcu(g.elle?.gv?.oran || g.secim?.gv))).map(r => r.metin).join('; ') + '. GV’yi otomatik değere döndürüp rejimi seç ya da EMY’yi yaz.'
      : 'EMY seçilen rejime bağlı. GV satırında rejimi seç ya da EMY’yi yaz.'; }
    else if (asgari || maktuEmy) bekleyen.emy = (asgari ?? maktuEmy) + ' Tutarı hesaplayıp yaz. Uygulanmıyorsa 0 gir.';
    else if (mk?.emyElle) bekleyen.emy = ulkeBul(g.mense).ad + ' için EMY dipnotla geliyor: ' + mk.emyElle + ' Tutarı hesaplayıp yaz; uygulanmıyorsa 0 gir.';
    else if (kesinUyari) bekleyen.emy = 'EMY’yi elle yaz; uygulanmıyorsa 0 gir. ' + kesinUyari;
    else if (emy && Number(emy) > 0) { vergiler.emy = { rate: emy }; bilgi.emy = { kaynak: mk?.gv ? 'mense' : 'oto', metin: yuzde(emy), dayanak: (gv?.authority ?? mk?.gv?.authority ?? 'İthalat Rejimi Kararı').split(',')[0] + ', IV sayılı Liste', url: gv?.source }; }
    else if (duEmy) bekleyen.emy = 'Menşe ülkeyi seç ya da EMY’yi yaz (DTÖ üyesi ülkede 0). Dipnot: ' + duEmy;
    else if (mk?.emyDto) bekleyen.emy = 'DTÖ üyesi olmayan ülke için EMY dipnotla geliyor: ' + mk.emyDto + ' Tutarı hesaplayıp yaz; ülke DTÖ üyesiyse 0 gir.';
    else {
      const dip = emyDipnotlari(tabloOrani('GV', d, tarih)?.footnotes).diger;
      if (dip.length) bekleyen.emy = 'EMY dipnotla geliyor: ' + dip.map(n => n.metin).join(' ') + ' Tutarı hesaplayıp yaz; uygulanmıyorsa 0 gir.';
    }
  }
  // Tek EMY alanı var. Elle girilen tutara ikinci kez ekleme, başka EMY ile çakışırsa toplamı kesinleştirme.
  const atrEmy = oto && emy12210(g, menseVeri?.gv);
  let ekEksik = false;
  const eskiEmy = oto && emy11799(g, menseVeri?.gv);
  if (eskiEmy) {
    notlar.push(eskiEmy.metin);
    if (elleMi('emy')) notlar.push('Elle girilen tek EMY toplamı esas alındı. 2018/11799 ayrıca eklenmedi.');
    else if (g.atr !== false && g.abGelis !== 'hayir' && eskiEmy.oran !== '0') {
      if (eskiEmy.oran !== null && mk?.gv?.column === 'AB (A.TR)' && !bekleyen.emy && !vergiler.emy) {
        vergiler.emy = { rate: eskiEmy.oran };
        bilgi.emy = { kaynak: 'mense', metin: yuzde(eskiEmy.oran), dayanak: kaynak11799.ad, url: kaynak11799.url };
      } else {
        ekEksik = true;
        const neden = g.belgeOnay === true && g.atr === true && g.abGelis === 'evet'
          ? '2018/11799 kapsamını doğrulayın ve tüm EMY kalemlerinin toplamını bir kez girin.'
          : '2018/11799 için A.TR ve AB üzerinden geliş teyidi eksik.';
        if (vergiler.emy) eksik.push({ key:'emy11799', ad:'2018/11799 EMY', neden });
        else bekleyen.emy = [bekleyen.emy, neden].filter(Boolean).join(' ');
      }
    }
  }
  if (atrEmy) {
    notlar.push(atrEmy.metin);
    if (elleMi('emy')) notlar.push('Elle girilen EMY esas alındı. 12210 ayrıca eklenmedi.');
    else if (g.atr !== false && g.abGelis !== 'hayir') {
      if (atrEmy.oran === null || mk?.gv?.column !== 'AB (A.TR)' || bekleyen.emy || vergiler.emy) {
        ekEksik = true;
        eksik.push({ key: 'emy12210', ad: '12210 EMY', neden: atrEmy.metin + ' EMY toplamını doğrulayın.' });
      } else {
        vergiler.emy = { rate: atrEmy.oran };
        bilgi.emy = { kaynak: 'mense', metin: yuzde(atrEmy.oran), dayanak: kaynak12210.ad, url: kaynak12210.url };
      }
    }
  }
  // Tarım payı (III sayılı liste): ek mali yükümlülük olarak alınır, matrahlara girer; bilgi eksikken KDV hesaplanmaz.
  const tp = !oto ? null : mk ? mk.tarimPayi : tarimPayi(d, tarih), tarim = tp && { ...tp, kod: '', eksik: [] };
  if (tarim && !mk) notlar.push(...tp.notlar.map(n => 'Tarım payı dipnotu (' + n.no + '): ' + n.metin));
  if (tarim && !elleMi('emy')) {
    try { tarimPayiYaz(g, tarih, tarim, vergiler, bilgi, bekleyen); }
    catch (e) { hatalar.push({ alan: 'tarim', metin: e.message }); bekleyen.emy = e.message; }
  }
  // Geçen yılın oranlarıyla doldurulan kalemde pay hesaplanmaz, ama eksik sayılır.
  if (tarimPayiElle && !elleMi('emy')) bekleyen.emy = 'Bu kodda tarım payı alınıyor; ' + tarih.slice(0, 4) + ' listesi işlenmedi. Tutarı listeden hesaplayıp yaz.';
  // EMY ve tarım payı ÖTV ile KDV matrahına girer; belirlenmeden ikisi de otomatik hesaplanmaz (#367 madde 6).
  const emyEksik = Boolean(bekleyen.emy);
  // 3) TRT bandrolü ve kültür kesintisi
  let trtSecenek = [];
  if (oto && !elleMi('trt')) {
    const s = trtBandrolSatirlari(d), oranlar = [...new Set(s.map(x => x.oran))];
    if (oranlar.length === 1) {
      vergiler.trt = { rate: String(oranlar[0]).replace(',', '.') };
      bilgi.trt = { kaynak: 'oto', metin: yuzde(oranlar[0]), dayanak: '2022/5610 sayılı Karar · ' + s[0].cihaz, url: RESMI.trt.url };
      notlar.push('TRT bandrolü ' + yuzde(oranlar[0]) + ' (' + s[0].cihaz + ') yalnız ticari ithalatta ve yayın alabilen cihazda alınır; değilse tutara 0 yaz.');
    } else if (oranlar.length > 1) { trtSecenek = s.map(x => ({ percent: String(x.oran).replace(',', '.'), label: x.cihaz })); bekleyen.trt = 'Bu kod bandrol listesinde birden çok cihaz satırında; eşyaya uyanı seç.'; }
    else if (!trtOlasi(d).length) { vergiler.trt = { amount: '0' }; bilgi.trt = { kaynak: 'yok', metin: 'uygulanmaz', dayanak: '2022/5610 sayılı Karar listesinde yok', url: RESMI.trt.url }; }
    else bekleyen.trt = 'Eski cetvele göre yazılmış benzer kod bandrol listesinde var; kapsamı kontrol et.';
  }
  if (oto && !elleMi('culture')) {
    if (kulturUygulanmaz(d, tarih)) { vergiler.culture = { amount: '0' }; bilgi.culture = { kaynak: 'yok', metin: 'uygulanmaz', dayanak: kulturDayanagi(tarih) + ' ek listesinde yok', url: KULTUR_KAYNAK }; }
    else { const k = kulturKesintisi(d, tarih); bekleyen.culture = (k ? k.metin : 'Kapsamı doğrulanamadı.') + ' Uygulanıyorsa tutarı, uygulanmıyorsa 0 yaz.'; }
  }
  if (dolu(g.diger)) { try { vergiler.otherTax = { amount: kurusYaz(para(g.diger, 'Diğer yükümlülük')) }; bilgi.otherTax = { kaynak: 'elle', metin: 'Doğrudan tutar' }; } catch (e) { hatalar.push({ alan: 'diger', metin: e.message }); } }

  // 4) Özel ÖTV ölçüleri ve külçe düşümü
  const ek = {}, ozel = ozelDurum(d, tarih, g.ozelSecim), ozelEksik = [];
  try {
    if (!elleMi('otvTotal')) {
      if (ozel.tur === 'sigara') {
        const adet = sigaraAdedi(g);
        if (!adet) ozelEksik.push(['vergiMiktar', 'toplam sigara adedi']); else ek.exciseCount = sade(fixed(adet, 6));
        if (!dolu(g.psf)) ozelEksik.push(['psf', 'perakende satış fiyatı']);
        else if (adet) {
          const p = kurusYaz(para(g.psf, 'Perakende satış fiyatı'));
          if (g.psfTuru === 'paket') { const [n, b] = decimal(olcu(g.paketAdet), 'Paketteki sigara adedi', { positive: true, integer: true }); ek.exciseRetail = fixed(mul(decimal(p), [adet[0] * b, adet[1] * n])); }
          else ek.exciseRetail = p;
        }
      } else if (ozel.tur === 'bira') {
        const l = litre(g);
        if (!l) ozelEksik.push(['hacim', 'kap hacmi (ml)']); else ek.exciseLitres = sade(fixed(l, 6));
        if (!dolu(g.derece)) ozelEksik.push(['derece', 'alkol derecesi']); else ek.exciseAbv = olcu(g.derece);
      } else if (ozel.satirlar) {
        const s = ozel.satir;
        if (!s) ozelEksik.push(['ozelSecim', 'III sayılı listedeki satır']);
        else if (s.tutarYok) bekleyen.otvTotal = TUTAR_YOK + ' Resmî listeden doğrulayıp yaz.';
        else {
          Object.assign(ek, { ozelOtv: true, ozelOran: s.oran, ozelAsgari: s.asgari, ozelBirim: s.birim, ozelKaynak: (s.dayanak + ' · ' + s.gtip).slice(0, 170), ozelYururluk: s.baslangic });
          if (['litre', 'saf-litre', 'litre-derece'].includes(s.birim)) {
            const l = litre(g);
            if (!l) ozelEksik.push(['hacim', 'kap hacmi (ml)']); else ek.ozelLitre = sade(fixed(l, 6));
            if (s.birim !== 'litre') { if (!dolu(g.derece)) ozelEksik.push(['derece', 'alkol derecesi']); else ek.ozelDerece = olcu(g.derece); }
          } else {
            const q = vergiMiktari(g, s.birim);
            if (!q) ozelEksik.push(['vergiMiktar', 'net miktar (' + s.birim + ')']);
            else { ek.ozelMiktar = sade(fixed(q, 6)); if (s.maktu) { ek.ozelMaktu = s.maktu; ek.ozelMaktuAdet = sade(fixed(divideBy(q, maktuTabani(s)), 8)); } }
            if (Number(s.oran) > 0) { if (!dolu(g.psf)) ozelEksik.push(['psf', 'toplam perakende satış fiyatı']); else ek.ozelPsf = kurusYaz(para(g.psf, 'Perakende satış fiyatı')); }
          }
          bilgi.otvTotal = { kaynak: 'oto', metin: ucuncuListeMetni(s), dayanak: s.dayanak, url: s.kaynak };
        }
      }
    }
  } catch (e) { hatalar.push({ alan: 'ozel', metin: e.message }); ozelEksik.push(['ozel', 'geçerli ölçü']); }
  if (oto && tamKod && !elleMi('otvTotal') && tagyirNedeni(d)) bekleyen.otvTotal = tagyirNedeni(d) + ' Tutarı doğrulayıp yaz.';
  if (ozelEksik.length) bekleyen.otvTotal = 'Özel ÖTV için gir: ' + ozelEksik.map(x => x[1]).join(', ') + '.';
  if (ozel.tur === 'altin' && !elleMi('kdv')) {
    const k = g.kulce ?? {}, gram = dolu(k.gram) ? k.gram : /^gr(am)?$/i.test(g.birim) ? g.miktar : '';
    if (!g.kdvDusumsuz && dolu(k.milyem) && dolu(k.fiyat) && dolu(gram)) Object.assign(ek, { kulceUygula: true, kulceGram: olcu(gram), kulceMilyem: olcu(k.milyem), kulceFiyat: String(k.fiyat).trim() });
    if (g.kdvDusumsuz) ek.kdvMatrahOnayi = true;
  }

  // 5) Motor. Tam zincir kurulamıyorsa (ör. GV belirsizse) bilinen vergiler yine gösterilir; KDV uydurulmaz.
  const satir = { description: g.ad?.trim() || 'Eşya', model: '', gtip: tamKod ? noktali(d) : '', quantity: olcu(g.miktar), unit: g.birim?.trim() || 'adet', fob: '' };
  const istek = { directValue: '', unitValue: '', unitFob: '', cif: '', freight: '', insurance: '', zeroCosts: false, standardImport: true, normalIthalatKultur: true, vatExtras: '', complete: false,
    useTariff: oto, manualTariff: false, pureSpecific: false, ozelOtv: false, taxDate: tarih, mense: g.mense || '', gvMense: mk?.gv ?? null, taxes: vergiler, ...ek };
  if (kiymet.tl) { if (g.esas === 'CIF') istek.cif = kiymet.tl; else satir.fob = kiymet.tl; }
  try {
    if (g.esas === 'FOB') {
      if (g.masrafYok) istek.zeroCosts = true;
      else if (dolu(g.navlun) || dolu(g.sigorta)) { istek.freight = kurusYaz(para(g.navlun || '0', 'Navlun')); istek.insurance = kurusYaz(para(g.sigorta || '0', 'Sigorta')); }
    }
    const x = para(g.ek, 'Matraha eklenecek gider'); if (x !== null) istek.vatExtras = kurusYaz(x);
  } catch (e) { hatalar.push({ alan: 'masraf', metin: e.message }); }

  for (const [t, x] of duDto) {
    const key = t === 'GV' ? 'gv' : 'igv', r = kayit.find(k => k.kind === t);
    if (x.oran && !elleMi(key)) bekleyen[key] = t + ' oranı menşeye bağlı. Menşe ülkeyi seç ya da oranı yaz: DTÖ üyesi ülkede ' + (r ? taxRateText(r) : ozgulMetni(ozgul.ifade)) + ', değilse dipnottaki oran.';
  }
  if (mk?.belirsiz && !elleMi('gv')) bekleyen.gv = mk.dtoNotu || mk.notlar[0];
  if (mk?.igvBelirsiz && !elleMi('igv')) bekleyen.igv = mk.igvDtoNotu;
  if (ozgul && !elleMi('gv') && !bekleyen.gv) {
    try { ozgulYaz(g, kiymet, ozgul, vergiler, bilgi, bekleyen); }
    catch (e) { hatalar.push({ alan: 'ozgul', metin: e.message }); bekleyen.gv = e.message; }
  }
  const sonuc = { kiymet, notlar, hatalar, eksik, satirlar: [], toplam: null, bilinen: null, deger: null, cif: null, tamam: false, ozel, tarim, ozgul: ozgul?.metin && !elleMi('gv') ? ozgul : null, trtSecenek, satir, istek, ikiKat: null, alanlar: null };
  let r = null, motorHatasi = '', gizli = [];
  if (kiymet.tl) {
    const dene = i => calculateItem(satir, i, 'İthalat');
    // Belirsiz verginin oranı motora “kayıttan” gitmesin diye otomatik tarife yalnız belirsizlik yokken açık kalır.
    const acik = Object.fromEntries(Object.entries(vergiler));
    for (const [key, tur] of Object.entries(TUR)) { const k = kayit.find(x => x.kind === tur); if (k && !acik[key] && !bekleyen[key] && !k.minimum && ['gv', 'igv'].includes(key)) acik[key] = { rate: k.percent }; }
    const tutarli = Object.fromEntries(Object.entries(acik).filter(([k, v]) => ['gv', 'igv', 'emy', 'otherTax', 'culture'].includes(k) || v.amount !== undefined || v.base !== undefined));
    const otvSifir = !bekleyen.otvTotal && Number((vergiler.otvTotal ?? { rate: kayit.find(k => k.kind === 'ÖTV' && !k.minimum)?.percent }).rate ?? 1) === 0;
    // İkinci deneme yalnız ÖTV’den önce gelen vergileri (TRT dahil) bulmak içindir; ÖTV ve KDV sonucu gizlenir, toplam verilmez.
    const oncekiler = { ...istek, ozelOtv: false, kulceUygula: false, kulceGram: '', kulceMilyem: '', kulceFiyat: '', gizle: ['otvTotal', 'kdv'].filter(k => !dolu(vergiler[k]?.amount) && !(k === 'otvTotal' && otvSifir)),
      taxes: { ...vergiler, otvTotal: dolu(vergiler.otvTotal?.amount) ? vergiler.otvTotal : { amount: '0' }, kdv: dolu(vergiler.kdv?.amount) ? vergiler.kdv : { amount: '0' } } };
    const denemeler = [...(bekleyen.gv || bekleyen.igv || emyEksik || ekEksik || ozelEksik.length ? [] : [istek]), ...(bekleyen.gv || bekleyen.igv ? [] : [oncekiler]), { ...istek, useTariff: false, standardImport: false, ozelOtv: false, gvMense: null, kulceUygula: false, kulceGram: '', kulceMilyem: '', kulceFiyat: '', taxes: tutarli }];
    for (const i of denemeler) { try { r = dene(i); gizli = i.gizle ?? []; break; } catch (e) { motorHatasi ||= e.message; } }
  }
  const denetim = key => gizli.includes(key) ? null : r?.audit.find(t => t.key === key) ?? null;
  const tutar = key => { if (gizli.includes(key)) return null; const v = r?.fields[key]; return dolu(v) ? cents(v) : null; };
  for (const key of SIRA) {
    const t = denetim(key), n = tutar(key), ana = ANA_VERGILER.includes(key);
    if (!ana && n === null && !bekleyen[key]) continue;
    const reh = rehber.find(x => x.kind === TUR[key]);
    const oncul = key === 'kdv' && (bekleyen.otvTotal || bekleyen.gv || bekleyen.igv || emyEksik || (r && tutar('otvTotal') === null));
    const satirHatasi = motorHatasi.startsWith(VERGI_ADI[key] + ':') ? motorHatasi : '';
    const neden = bekleyen[key] ?? (satirHatasi ? satirHatasi : !oto ? 'Oran kaydı yok; oranı veya tutarı yaz.'
      : reh && !elleMi(key) ? reh.message + (key === 'kdv' && emyEksik ? ' EMY de KDV matrahına girer, önce onu yaz.' : '') : bilgi[key].kaynak === 'eksik' ? 'Doğrulanmış oran kaydı yok; oranı veya tutarı yaz.' : oncul ? 'KDV matrahı için önce diğer vergiler belirlenmeli.' : 'Gerekli girdiler tamamlanınca hesaplanır.');
    const ad = key === 'emy' && (tarim || tarimPayiElle) ? 'Tarım payı' : VERGI_ADI[key];
    sonuc.satirlar.push({ key, ad, tutar: n, matrah: t?.basis || '', oran: t?.rate ?? '', oranMetni: bilgi[key].metin ?? (t?.rate ? yuzde(t.rate) : ''),
      kaynak: n === null ? 'eksik' : bilgi[key].kaynak, dayanak: bilgi[key].dayanak ?? '', url: bilgi[key].url ?? '', donem: bilgi[key].donem ?? '', not: t?.notes ?? '', neden: n === null ? neden : '',
      secenekler: n === null || bilgi[key].kaynak === 'secim' ? key === 'trt' ? trtSecenek : key === 'gv' && mk?.rejimler?.length ? mk.rejimler : (reh?.choices ?? []) : [], rehberUrl: reh?.source ?? '', kurOneri: (n !== null && bilgi[key].kurOneri) || null });
    if (n === null && kiymet.tl) eksik.push({ key, ad, neden });
  }
  if (r) {
    sonuc.cif = dolu(r.fields.cif) ? cents(r.fields.cif) : null;
    sonuc.bilinen = dolu(r.knownTax) ? cents(r.knownTax) : null;
    sonuc.onHesap = r.kulceKdvOnHesap;
    if (g.esas === 'FOB' && sonuc.cif === null) eksik.push({ key: 'cif', ad: 'CIF', neden: 'Navlun ve sigortayı gir veya “masraf yok”u seç; o zamana kadar hesap FOB üzerinden ön hesaptır.' });
    if (r.kulceKdvOnHesap) eksik.push({ key: 'kulce', ad: 'Külçe düşümü', neden: 'KDV düşümsüz ön hesaptır. Milyem ve külçe gram fiyatını gir, “Düşümsüz”ü seç veya KDV tutarını elle yaz.' });
    if (!eksik.length && !hatalar.length) {
      const son = calculateItem(satir, { ...istek, complete: true }, 'İthalat');
      if (son.complete && dolu(son.fields.value)) {
        Object.assign(sonuc, { tamam: true, deger: cents(son.fields.value), toplam: cents(son.fields.tax), alanlar: son.fields });
        istek.complete = true;
        const [gv, igv, otv, kdv] = ['gv', 'igv', 'otvTotal', 'kdv'].map(tutar);
        const x = ikiKat({ tamam: true, gv: kurusYaz(gv), igv: kurusYaz(igv), otv: kurusYaz(otv), kdv: kurusYaz(kdv), toplam: kurusYaz(gv + igv + otv + kdv) });
        if ((tutar('culture') ?? 0n) === 0n) sonuc.ikiKat = { gv: cents(x.gv), igv: cents(x.igv), otvTotal: cents(x.otv), kdv: cents(x.kdv), toplam: cents(x.toplam), yalnizGvIgv: cents(x.yalnizGvIgv), not: x.not,
          disarida: ['emy', 'trt', 'otherTax'].filter(k => (tutar(k) ?? 0n) > 0n).map(k => VERGI_ADI[k]) };
      }
    }
    sonuc.alanlar ??= r.fields;
  }
  sonuc.kurOnHesap = sonuc.satirlar.some(x => x.kurOneri);
  return sonuc;
}

/** Kalemlerin genel toplamı. Tek bir eksik kalem bile varsa `kesin` false olur ve toplam değer verilmez. */
export function genelToplam(sonuclar) {
  const t = { adet: sonuclar.length, eksik: 0, cif: 0n, vergi: 0n, deger: 0n, ikiKat: 0n, vergiler: Object.fromEntries(SIRA.map(k => [k, 0n])) };
  for (const s of sonuclar) {
    if (!s.tamam) t.eksik++;
    t.cif += s.cif ?? 0n; t.vergi += s.bilinen ?? 0n;
    if (s.tamam) { t.deger += s.deger; t.ikiKat += s.ikiKat?.toplam ?? 0n; }
    for (const x of s.satirlar) t.vergiler[x.key] += x.tutar ?? 0n;
  }
  t.kesin = t.adet > 0 && t.eksik === 0;
  return t;
}

/** Hesaplanan kalemi KEMT belge satırına çevirir (yalnız tamamlanmış kalem). */
export function kemtSatiri(s) {
  if (!s.tamam) throw new Error('Eksik vergisi olan kalem KEMT’e aktarılamaz.');
  // KEMT her zaman “Diğer Ülkeler” oranını kullanır (proje sahibinin kararı, 22.12.2026); ülke oranıyla hesaplanmış kalem geçirilmez.
  if (s.istek.mense) throw new Error('KEMT’te menşe yok; kalemi Diğer Ülkeler oranıyla hesaplayıp aktar.');
  if ((s.satirlar.find(x => x.key === 'culture')?.tutar ?? 0n) > 0n)
    throw new Error('Kültür kesintisi içeren normal ithalat hesabı KEMT’e aynen aktarılamaz. KEMT varakasında gümrüklenmiş değeri dosyanın dayanağına göre ayrı hesapla.');
  const { culture } = s.istek.taxes, { gvMense, mense, normalIthalatKultur, ...istek } = s.istek;
  return { ...s.satir, ...s.alanlar, _savedCalc: { ...istek, cultureAutoZero: culture?.amount === '0', ...(s.kurOnHesap ? { avroKuru: s.satirlar.filter(x => x.kurOneri).map(x => [x.key, x.kurOneri.kur, kurusYaz(x.tutar)].join(':')).join('|') } : {}) }, _calcDirection: 'İthalat', _calcStale: false };
}
