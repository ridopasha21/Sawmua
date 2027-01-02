// Ünitenin yedi kısa dersi. Her işlev ekrana konacak öğeyi döndürür; ders bitince `bitti(oran)` çağrılır.
import { alistirmalar, anlamBul, farkBul, OZ_BASLIK, sozcukler, yaziDenetle, yeniKart, kartIsle } from '../modules/ingilizce.js';
import { HIZLAR, IZIN, Kaydedici, KISILER, mikrofonVar, tani } from '../modules/ingilizce-ses.js';
import { OZEL_AD, SOZLUK } from '../data/ingilizce/sozluk.js';
import { bag, calistir, dugme, el, en, farkGoster, ikon, kutu, metinDil, sesDugmesi, sesUyar } from './bilesen.js';
import { sahneCiz } from './sahneler.js';

const ana = u => u.aksan === 'us' ? 'usk' : 'gbk', karsi = u => u.aksan === 'us' ? 'use' : 'gbe';
const panel = (baslik, ...c) => kutu('section', 'panel', baslik ? el('h2', baslik) : null, ...c);
const ceviri = (metin, ad = 'Türkçesi') => kutu('details', 'in-ceviri', el('summary', ad), el('p', metin));
const ornekler = (C, u, L) => kutu('ul', 'in-ornekler', ...L.map(([e, t]) => kutu('li', '', C.calar.yer(u.id, ana(u), e) ? sesDugmesi(C, u.id, ana(u), e) : el('span', '', 'in-ses-yok'), kutu('span', '', en(e, 'strong'), el('small', t)))));
export const hizSecici = C => { const s = kutu('select', '', ...HIZLAR.map(h => new Option(h === 1 ? 'Normal hız' : String(h).replace('.', ',') + 'x', h))); s.value = C.d.tercih.hiz; s.setAttribute('aria-label', 'Ses hızı'); s.onchange = () => { C.d.tercih.hiz = +s.value; C.kaydet(); }; return s; };
const yonerge = m => el('p', m, 'muted');

// ---- Kelimeler: kart kart öğren, sonra hatırla
export function kelimeKarti(C, unite, k, { kapali = false } = {}) {
  const [soz, t, ipa, o, ot, x = {}] = k, s = C.d.tercih.aksan === 'us' ? ['usk', 'gbk'] : ['gbk', 'usk'];
  return kutu('article', 'in-kelime', kutu('div', 'in-kelime-bas', en(soz, 'h3'), ipa ? el('span', `/${ipa}/`, 'in-ipa') : null),
    unite ? kutu('div', 'in-dugmeler', ...s.map(kim => sesDugmesi(C, unite.id, kim, soz, { yazi: kim === 'gbk' ? 'İngiliz' : 'Amerikan', ad: `${soz}, ${KISILER[kim][0]}` }))) : null,
    kapali ? kutu('details', 'in-ceviri', el('summary', 'Anlamını göster'), el('p', t)) : el('p', t, 'in-anlam'),
    o ? kutu('div', 'in-ornek', unite ? sesDugmesi(C, unite.id, ana(unite), o) : null, kutu('span', '', en(o), ot ? el('small', ot) : null)) : null,
    x.e?.length ? kutu('p', 'in-ek', 'Yakın anlamlı: ', metinDil(x.e.join(', '))) : null, x.b?.length ? kutu('p', 'in-ek', 'Birlikte kullanım: ', metinDil(x.b.join(', '))) : null, x.n ? el('p', x.n, 'in-not') : null);
}
export function kelime(C, u, bitti) {
  const kap = el('div'); let i = 0;
  const goster = () => {
    const ileri = dugme(i + 1 < u.kelimeler.length ? 'Sıradaki kelime' : 'Hatırlama bölümüne geç', () => { i++; i < u.kelimeler.length ? goster() : sina(); kap.querySelector('button.primary, .in-alistirma button')?.focus({ preventScroll: true }); }, 'primary');
    kap.replaceChildren(panel('', kutu('p', 'in-sira', `Kelime ${i + 1} / ${u.kelimeler.length}`), kelimeKarti(C, u, u.kelimeler[i]), yonerge('Dinle, yüksek sesle iki kez tekrarla, sonra örnek cümleyi söyle.'), kutu('div', 'in-dugmeler', i ? dugme('Önceki', () => { i--; goster(); }) : null, ileri, dugme('Bu bölümü geç', () => { i = u.kelimeler.length; sina(); }, 'in-sade'))));
  };
  const sina = () => {
    const gun = C.gun(); for (const k of u.kelimeler) C.d.kart[`${u.id}/${k[0]}`] ??= yeniKart(gun); C.kaydet();
    const sorulan = new Set(), tur = calistir(C, u, alistirmalar(u, 'kelime'), o => { for (const k of u.kelimeler) { const a = `${u.id}/${k[0]}`, c = C.d.kart[a]; if (!sorulan.has(a) && c.n === 0) C.d.kart[a] = kartIsle(c, true, gun); } C.kaydet(); bitti(o); }, { sonuc: (x, p) => { sorulan.add(x.kart); C.d.kart[x.kart] = kartIsle(C.d.kart[x.kart], p > 0, gun); } });
    kap.replaceChildren(el('p', 'Şimdi bakmadan hatırla. Takıldığın kelime tekrar listende daha sık çıkar.', 'muted'), tur);
  };
  goster(); return kap;
}

// ---- Dil bilgisi
export function dil(C, u, bitti) {
  return kutu('div', '', ...u.dil.konu.map(k => panel(k.b, el('p', k.p), k.o ? ornekler(C, u, k.o) : null,
    ...(k.h ?? []).map(([y, d, n]) => kutu('div', 'in-hata', el('p', 'Sık yapılan hata', 'in-hata-ad'), kutu('p', '', kutu('del', '', metinDil(y)), ' → ', kutu('ins', '', metinDil(d))), el('small', n))))), calistir(C, u, alistirmalar(u, 'dil'), bitti));
}

// ---- Telaffuz: açıklama, sesler ve kulak alıştırması
export function telaffuz(C, u, bitti) {
  const t = u.telaffuz, kim = ana(u), izgara = L => kutu('div', 'in-harfler', ...L.map(([h, ipa]) => sesDugmesi(C, u.id, kim, h, { ad: 'Dinle: ' + h, ek: [en(h, 'strong'), ipa ? el('small', `/${ipa}/`) : ''] })));
  return kutu('div', '', panel(t.b, metinDil(t.p, 'p'), t.harf ? izgara(t.harf) : null, t.gunler ? izgara(t.gunler.map(g => [g])) : null,
    t.cift ? kutu('ul', 'in-ciftler', ...t.cift.map(([a, b, n]) => kutu('li', '', ...[a, b].map(x => sesDugmesi(C, u.id, kim, x, { ad: 'Dinle: ' + x, ek: [en(x)] })), el('small', n)))) : null, t.not ? el('p', t.not, 'in-not') : null,
    yonerge(t.harf ? 'Her harfi dinle, hemen ardından sesli söyle; sonra kendi adını harfle.' : 'Her sözcüğü dinle, hemen ardından sesli söyle. Fark ağzının duruşunda: aynada bakarak denemek işe yarar.')),
    t.cift || t.harfCift ? calistir(C, u, alistirmalar(u, 'kulak'), bitti) : panel('', kutu('div', 'in-dugmeler', dugme('Hepsini dinleyip tekrarladım', () => bitti(null), 'primary'))));
}

// ---- Okuma: dokununca anlam
export function oku(C, u, bitti) {
  const o = u.oku, kutuSoz = kutu('div', 'in-sozluk'); kutuSoz.setAttribute('role', 'status'); kutuSoz.append(el('p', 'Bilmediğin sözcüğe dokun: bu metindeki anlamı burada çıkar.', 'muted'));
  const ac = (w, b) => {
    const a = anlamBul(w, u, SOZLUK); kap.querySelectorAll('.in-soz.secili').forEach(x => x.classList.remove('secili')); b.classList.add('secili'); if (!a) return;
    const anahtar = a.kart ? `${u.id}/${a.kart[0]}` : 'oz/' + a.soz, var_ = anahtar in C.d.kart;
    const ekle = dugme(var_ ? 'Defterinde' : 'Deftere ekle', () => { if (!a.kart) C.d.ozel[a.soz] = { t: a.anlam, o: a.ornek }; C.d.kart[anahtar] ??= yeniKart(C.gun()); C.kaydet(); ekle.textContent = 'Defterinde'; ekle.disabled = true; }); ekle.disabled = var_;
    const ses = a.kart ? sesDugmesi(C, u.id, ana(u), a.kart[0]) : C.calar.kaynak(u.id, ana(u), a.soz) === 'cihaz' ? sesDugmesi(C, u.id, ana(u), a.soz) : null;
    kutuSoz.replaceChildren(kutu('p', '', ses, en(w, 'strong'), ' ', a.anlam), kutu('p', 'muted', 'Örnek: ', en(a.ornek)), ekle);
  };
  const paragraf = m => { const p = el('p'); p.lang = 'en'; let son = 0; for (const x of m.matchAll(/[A-Za-zÀ-žİı]+(?:[’'][a-z]+)?(?:-[A-Za-z]+)*/g)) { p.append(m.slice(son, x.index)); son = x.index + x[0].length; const w = x[0]; if (OZEL_AD.has(w.toLowerCase().replace(/[’']s$/, ''))) { p.append(w); continue; } const b = el('button', w, 'in-soz'); b.type = 'button'; b.onclick = () => ac(w, b); p.append(b); } p.append(m.slice(son)); return p; };
  const metin = kutu('div', 'in-okuma', ...o.metin.map(paragraf)), kap = panel('', kutu('p', 'in-tur', o.tur), en(o.b, 'h2'), metin, kutuSoz, kutu('details', 'in-ceviri', el('summary', 'Türkçesini göster'), ...o.tr.map(x => el('p', x))));
  return kutu('div', '', yonerge('Önce bir kez baştan sona oku; her sözcüğü bilmen gerekmez. Sonra soruları cevapla.'), kap, calistir(C, u, alistirmalar(u, 'oku'), bitti));
}

// ---- Dinleme: transkript cevaplardan sonra açılır
export function dinleyici(C, u, { bitince = () => {} } = {}) {
  const r = u.dinle, L = r.satir.map(([k, m, t]) => ({ kim: r.kisi[k][1], ad: r.kisi[k][0], m, t })); let calan = false;
  const oynat = dugme('', async () => {
    if (calan) { calan = false; C.calar.dur(); return; } calan = true; ciz(0); let i = 0;
    try { for (; i < L.length && calan; i++) { ciz(i); if (!await C.calar.cal(u.id, L[i].kim, L[i].m, C.d.tercih.hiz)) break; await new Promise(t => setTimeout(t, 280)); } } catch (e) { sesUyar(C, e); }
    if (i === L.length) bitince(); calan = false; ciz();
  }, 'primary in-oynat'), durum = kutu('ol', 'in-konusan', ...L.map(x => { const li = el('li'); li.title = x.ad; return li; })); durum.setAttribute('aria-hidden', 'true');
  const ciz = i => { oynat.replaceChildren(ikon(calan ? 'dur' : 'ses'), calan ? 'Durdur' : 'Konuşmayı dinle'); [...durum.children].forEach((li, n) => li.classList.toggle('simdi', n === i)); }; ciz();
  const aksan = [...new Set(L.map(x => KISILER[x.kim][1]))].map(x => x === 'en-GB' ? 'İngiliz' : 'Amerikan').join(' ve ');
  return { el: kutu('div', 'in-dinleyici', kutu('div', 'in-dugmeler', oynat, hizSecici(C)), durum, el('small', `${aksan} aksanı · ${C.calar.acik === u.id ? 'hazır kayıt (yapay ses)' : 'cihazının sesi'} · istediğin kadar dinleyebilirsin`)), L };
}
export const transkript = (C, u) => kutu('ol', 'in-transkript', ...u.dinle.satir.map(([k, m, t]) => kutu('li', '', sesDugmesi(C, u.id, u.dinle.kisi[k][1], m), kutu('span', '', el('small', u.dinle.kisi[k][0]), en(m), el('small', t)))));
export function dinle(C, u, bitti) {
  const kap = el('div'), D = dinleyici(C, u), ust = panel('', en(u.dinle.b, 'h2'), el('p', u.dinle.durum), D.el); let ilk = 0;
  kap.append(yonerge('İlk dinlemede yalnız “kim, ne için konuşuyor?” diye düşün. İkincide soruları cevapla.'), ust, calistir(C, u, alistirmalar(u, 'dinle'), o => {
    ilk = o; const iki = alistirmalar(u, 'duyduklarin'), son = x => bitti((ilk + x) / 2); ust.append(kutu('details', 'in-ceviri', el('summary', 'Transkript ve Türkçesi'), transkript(C, u)));
    kap.lastChild.replaceWith(kutu('div', '', el('p', 'Şimdi duyduğunu yaz. Transkript yukarıda açıldı; önce bakmadan dene.', 'muted'), calistir(C, u, iki, son)));
  })); return kap;
}

// ---- Konuşma
const sn = x => x.toFixed(1).replace('.', ',') + ' sn';
function geriBildirim(C, u, { hedef = null, olcum, duyulan, odak, model = [], ornekSure = null }) {
  const B = [], ekle = (a, ...m) => B.push(kutu('div', '', el('dt', a), kutu('dd', '', ...m)));
  ekle('Telaffuz', 'Puan verilmez; bu sitede güvenilir ses çözümlemesi yok. Örnekle art arda dinle. ' + (odak ?? ''));
  if (duyulan && hedef) { const F = farkBul(hedef, duyulan), n = F.filter(x => x.d !== 'fazla').length, t = F.filter(x => x.d === 'ayni').length; ekle('Anlaşılabilirlik', `Cihazın tanıma özelliği ${n} sözcüğün ${t} tanesini duydu. Tanıma yanılabilir; kesin ölçü değildir.`, farkGoster(F)); }
  else if (duyulan) ekle('Anlaşılabilirlik', 'Cihazın duyduğu: ', en('“' + duyulan + '”'), ' Söylediğinle aynı mı?');
  else ekle('Anlaşılabilirlik', 'Ölçülmedi. Kaydını dinle: her sözcük ayrı ayrı seçiliyor mu?');
  ekle('Akıcılık', !olcum ? 'Bu kaydın süresi ölçülemedi.' : olcum.sessiz ? 'Kayıtta ses bulunamadı. Mikrofona yaklaşıp yeniden dene.' : `Konuşma ${sn(olcum.konusma)}${ornekSure ? `, örnek ${sn(ornekSure)}` : ''}; ${olcum.duraklama ? olcum.duraklama + ' belirgin duraklama' : 'belirgin duraklama yok'}.`);
  if (duyulan && !hedef) { const r = yaziDenetle(duyulan), m = [...r.bulgu.dil, ...r.bulgu.kelime]; ekle('Dil bilgisi', m.length ? m.join(' ') : 'Duyulan metinde bilinen hata kalıplarından biri yok. Bu, hatasız olduğu anlamına gelmez.'); } else if (!hedef) ekle('Dil bilgisi', 'Örnek cevapla karşılaştır: fiil var mı, -s ve is / are yerinde mi?');
  if (!hedef && model.length) { const M = [...new Set(model.flatMap(sozcukler).map(x => x.toLowerCase()).filter(x => x.length > 3))].slice(0, 8), S = new Set(sozcukler(duyulan ?? '').map(x => x.toLowerCase())), v = M.filter(x => S.has(x)); ekle('Kelime kullanımı', duyulan ? `Örnekteki sözlerden kullandıkların: ${v.join(', ') || 'yok'}. Başka sözcükler de doğru olabilir.` : 'Şu sözlerden hangilerini kullandın: ', duyulan ? null : en(M.join(', '))); }
  return kutu('dl', 'in-bildirim', ...B);
}
/** Söyleme alanı: mikrofon varsa kayıt, kendini dinleme ve karşılaştırma; yoksa süre tutarak sesli söyleme. */
export function soyle(C, u, { hedef = null, kim = ana(u), enCok = 30, model = [], odak = null, bitince = () => {} } = {}) {
  const kap = kutu('div', 'in-soyle'), durum = el('p', '', 'in-durum'), cikti = el('div'); durum.setAttribute('role', 'status'); let K = null, T = null, sayac = null, bas = 0, tamam = false;
  const bitir = () => { if (!tamam) { tamam = true; bitince(); } };
  const mikrofonsuz = (neden = '') => {
    const b = dugme('Sesli söyle, süreyi başlat', () => { if (sayac) { clearInterval(sayac); sayac = null; b.textContent = 'Yeniden dene'; durum.textContent = `${Math.round((Date.now() - bas) / 1000)} saniye konuştun. Şimdi örneği dinleyip karşılaştır.`; return bitir(); } bas = Date.now(); b.textContent = 'Bitirdim'; sayac = setInterval(() => { durum.textContent = `${Math.round((Date.now() - bas) / 1000)} sn`; }, 500); });
    kap.replaceChildren(neden ? el('p', neden, 'warning') : '', kutu('div', 'in-dugmeler', b), durum, cikti);
  };
  const dur = async () => {
    clearInterval(sayac); sayac = null; durum.textContent = 'Kayıt hazırlanıyor…'; const r = await K.bitir(), duyulan = T ? await T.bitir() : ''; K = T = null; C.birak = null; if (!r) return; C.adresler.push(r.url);
    const ses = Object.assign(new Audio(r.url), {}), ben = dugme('Kendini dinle', () => { C.calar.dur(); ses.currentTime = 0; ses.play(); }), yan = hedef ? dugme('Önce örnek, sonra sen', async () => { try { if (await C.calar.cal(u.id, kim, hedef, C.d.tercih.hiz)) { ses.currentTime = 0; ses.play(); } } catch (e) { sesUyar(C, e); } }) : null;
    durum.textContent = 'Kayıt yalnız bu sayfada duruyor; ekrandan çıkınca silinir.'; const y = C.calar.yer(u.id, kim, hedef); cikti.replaceChildren(kutu('div', 'in-dugmeler', ben, yan), geriBildirim(C, u, { hedef, olcum: r.olcum, duyulan, odak, model, ornekSure: y ? y[1] : null })); kayit.replaceChildren(ikon('mik'), 'Yeniden kaydet'); kayit.classList.remove('kayitta'); bitir();
  };
  const kayit = dugme('', async () => {
    if (K) return dur(); C.calar.dur(); C.birak?.(); K = new Kaydedici({ enCok });
    try { const iz = await K.basla(() => dur()); if (C.tanima === 'hazir') T = tani(iz, u.aksan === 'us' ? 'en-US' : 'en-GB'); }
    catch (e) { K = null; C.mikrofonsuz = true; return mikrofonsuz(IZIN[e.name] ?? 'Mikrofon açılamadı. Mikrofonsuz çalışmayla devam edebilirsin.'); }
    C.birak = () => { clearInterval(sayac); K?.iptal(); K = null; }; bas = Date.now(); kayit.classList.add('kayitta'); kayit.replaceChildren(ikon('bitir'), 'Bitir'); sayac = setInterval(() => { durum.textContent = `Kaydediyor… ${Math.round((Date.now() - bas) / 1000)} sn`; }, 250);
  }, 'in-kayit');
  const mikrofonlu = () => { kayit.replaceChildren(ikon('mik'), 'Kaydet'); kap.replaceChildren(kutu('div', 'in-dugmeler', kayit), durum, cikti); };
  C.mikrofonsuz || !mikrofonVar() ? mikrofonsuz() : mikrofonlu(); return kap;
}
const ornekCevap = (C, u, L, kim = ana(u)) => kutu('details', 'in-ceviri', el('summary', L.length > 1 ? 'Örnek cevaplar' : 'Örnek cevap'), kutu('ul', 'in-ornekler', ...L.map(m => kutu('li', '', C.calar.yer(u.id, kim, m) ? sesDugmesi(C, u.id, kim, m) : el('span', '', 'in-ses-yok'), en(m)))), el('small', 'Başka doğru söyleyişler de vardır; önemli olan anlaşılman.'));
export function ozDegerlendir(C, bitti) {
  const S = { 1: 'Rahat', .6: 'İdare eder', .2: 'Zor' }, sec = {}, tamam = dugme('Dersi bitir', () => { const L = Object.values(sec); for (const [k, v] of Object.entries(sec)) C.d.oz[k] = [...(C.d.oz[k] ?? []), v].slice(-10); bitti(L.reduce((a, b) => a + b, 0) / L.length); }, 'primary'); tamam.disabled = true;
  return panel('Kendini değerlendir', yonerge('Bu senin görüşün; ölçülmüş puan değildir. Ne çalışacağını seçmekte kullanılır.'), ...Object.entries(OZ_BASLIK).map(([k, ad]) => { const g = kutu('div', 'in-secenek', ...['1', '0.6', '0.2'].map(v => { const b = dugme(S[+v], () => { sec[k] = +v; [...g.children].forEach(x => x.setAttribute('aria-pressed', String(x === b))); tamam.disabled = Object.keys(sec).length < 5; }); b.setAttribute('aria-pressed', 'false'); return b; })); g.setAttribute('role', 'group'); g.setAttribute('aria-label', ad); return kutu('div', 'in-oz', el('strong', ad), g); }), kutu('div', 'in-dugmeler', tamam));
}
export function rol(C, u) {
  const r = u.konus.rol, kap = panel('Karşılıklı konuşma', el('p', r.durum)), akis = kutu('ol', 'in-rol'), alan = el('div'); let i = 0; akis.setAttribute('aria-live', 'polite'); kap.append(akis, alan);
  const adim = async (oku = true) => {
    if (i >= r.adim.length) { alan.replaceChildren(el('p', 'Konuşma bitti. Bir de rolleri değiştirip baştan dene.'), kutu('div', 'in-dugmeler', dugme('Baştan', () => { i = 0; akis.replaceChildren(); adim(); }))); return; }
    const [kim, m, model] = r.adim[i];
    if (kim) { akis.append(kutu('li', 'karsi', el('small', kim), en(m), sesDugmesi(C, u.id, karsi(u), m))); i++; if (oku) C.calar.cal(u.id, karsi(u), m, C.d.tercih.hiz).catch(() => {}); return adim(); }
    const ileri = dugme('Devam', () => { akis.append(kutu('li', 'sen', el('small', 'Sen'), en(model[0]))); i++; adim(); }, 'primary'); alan.replaceChildren(el('p', 'Sıra sende: ' + m, 'in-gorev'), soyle(C, u, { enCok: 20, model, odak: u.konus.odak }), ornekCevap(C, u, model), kutu('div', 'in-dugmeler', ileri));
  };
  kap.prepend(); alan.append(kutu('div', 'in-dugmeler', dugme('Konuşmayı başlat', () => adim(), 'primary'))); return kap;
}
function golge(C, u) {
  const L = u.dinle.satir, satir = kutu('p', 'in-golge'), durum = el('p', '', 'in-durum'); durum.setAttribute('role', 'status'); let calan = false;
  const b = dugme('Gölgelemeyi başlat', async () => {
    if (calan) { calan = false; C.calar.dur(); return; } calan = true; b.textContent = 'Durdur';
    try { for (const [k, m] of L) { if (!calan || !b.isConnected) break; satir.replaceChildren(en(m)); durum.textContent = 'Dinle'; const t = Date.now(); if (!await C.calar.cal(u.id, u.dinle.kisi[k][1], m, C.d.tercih.hiz)) break; durum.textContent = 'Şimdi sen söyle'; await new Promise(r => setTimeout(r, (Date.now() - t) * 1.25 + 400)); } } catch (e) { sesUyar(C, e); }
    calan = false; b.textContent = 'Baştan'; durum.textContent = '';
  });
  return panel('Gölgeleme (shadowing)', yonerge('Dinleme metnindeki konuşmayı satır satır duyacaksın. Her satırdan sonra aynı ezgi ve hızla hemen tekrarla; kayıt gerekmez.'), satir, durum, kutu('div', 'in-dugmeler', b, hizSecici(C)));
}
export function konus(C, u, bitti) {
  const k = u.konus, kim = ana(u), bolum = [
    () => panel('Dinle ve tekrarla', el('p', k.odak), ...k.tekrar.map(m => kutu('div', 'in-tekrar', kutu('p', '', sesDugmesi(C, u.id, kim, m), en(m, 'strong')), soyle(C, u, { hedef: m, kim, enCok: 12, odak: k.odak })))),
    () => golge(C, u), () => rol(C, u),
    () => panel('Hazırlıksız cevap ver', yonerge('Soruyu dinle, üç saniye düşün, yazmadan konuş.'), ...k.soru.map(([s, t, o]) => kutu('div', 'in-tekrar', kutu('p', '', sesDugmesi(C, u.id, karsi(u), s.replace(/\s*\(.*\)$/, '')), en(s, 'strong')), el('small', t), soyle(C, u, { enCok: 45, model: o, odak: k.odak }), ornekCevap(C, u, o)))),
    () => panel('Gördüğünü anlat', el('p', k.gorsel.y), sahneCiz(k.gorsel.sahne), soyle(C, u, { enCok: 45, model: k.gorsel.model, odak: k.odak }), ornekCevap(C, u, k.gorsel.model)),
    () => ozDegerlendir(C, bitti)];
  const kap = el('div'); let i = 0;
  const goster = () => { C.calar.dur(); C.birak?.(); const son = i === bolum.length - 1; kap.replaceChildren(kutu('div', 'in-konus-ust', kutu('p', 'in-sira', `Bölüm ${i + 1} / ${bolum.length}`), mikrofonVar() && !son ? dugme(C.mikrofonsuz ? 'Mikrofonla çalış' : 'Mikrofonsuz çalış', () => { C.mikrofonsuz = !C.mikrofonsuz; goster(); }, 'in-sade') : null), bolum[i](), son ? '' : kutu('div', 'in-dugmeler', i ? dugme('Önceki bölüm', () => { i--; goster(); }) : null, dugme('Sonraki bölüm', () => { i++; goster(); kap.scrollIntoView({ block: 'start' }); }, 'primary'))); };
  goster(); return kap;
}

// ---- Yazma: taslak, denetim, düzeltme, sonra model
const YB = { gorev: 'Görevi karşılama', dil: 'Dil bilgisi', kelime: 'Kelime seçimi', yazim: 'Yazım ve noktalama', akicilik: 'Akıcılık' };
const YN = { gorev: 'İstenen bilgiler var görünüyor.', dil: 'Bilinen hata kalıplarından biri bulunmadı.', kelime: 'Bilinen yanlış kullanım bulunmadı.', yazim: 'Bilinen yazım hatası bulunmadı.', akicilik: 'Sesli oku: takıldığın yer var mı?' };
export function yaziGorevi(C, u, bitti) {
  const g = u.yaz.gorev, eski = C.d.yazi[u.id], alan = Object.assign(el('textarea'), { rows: 8, value: eski?.son ?? '', spellcheck: false }), sayac = el('small'), sonuc = el('div'), alt = el('div'); let tur = 0; alan.lang = 'en'; alan.setAttribute('aria-label', 'Yazın'); sonuc.setAttribute('role', 'status');
  const say = () => { const n = sozcukler(alan.value).length; sayac.textContent = `${n} sözcük · en az ${g.enaz}`; }; alan.oninput = say; say();
  const denetle = dugme('Yazımı denetle', () => {
    const r = yaziDenetle(alan.value, g); if (!r.sozcuk) { alan.focus(); return; } tur++; const y = C.d.yazi[u.id]; C.d.yazi[u.id] = { g: C.gun(), ilk: tur === 1 ? alan.value : y?.ilk || alan.value, son: alan.value }; C.kaydet();
    sonuc.replaceChildren(el('h3', r.toplam ? 'Bir daha bakman gereken yerler' : 'Kurallara takılan bir yer yok'), kutu('dl', 'in-bildirim', ...Object.entries(YB).map(([k, ad]) => kutu('div', r.bulgu[k].length ? 'var' : '', el('dt', ad), kutu('dd', '', r.bulgu[k].length ? kutu('ul', '', ...r.bulgu[k].map(m => metinDil(m, 'li'))) : el('span', YN[k], 'muted'))))), el('p', 'Bu denetim bilinen kalıplara bakar; puan vermez ve her hatayı bulamaz.', 'muted'));
    denetle.textContent = 'Düzelttim, yeniden denetle';
    const kutular = g.kontrol.map(m => { const c = Object.assign(el('input'), { type: 'checkbox' }); return [c, kutu('label', 'in-onay', c, metinDil(m))]; });
    alt.replaceChildren(el('h3', 'Kontrol listen'), ...kutular.map(x => x[1]), kutu('details', 'in-ceviri', el('summary', 'Örnek yazılar'), ...g.model.map(m => en(m, 'p', 'in-model')), el('small', 'Bunlar iki olası cevap. Seninki farklı olup doğru olabilir; işine yarayan bir kalıbı alıp yazını geliştir.')), kutu('div', 'in-dugmeler', dugme('Dersi bitir', () => { C.d.yazi[u.id].son = alan.value; C.kaydet(); bitti(); }, 'primary')));
  }, 'primary');
  return panel('Serbest yazma', metinDil(g.y, 'p'), g.kalip.length ? kutu('p', 'in-ek', 'İşine yarayabilir: ', en(g.kalip.join(' · '))) : null, alan, sayac, kutu('div', 'in-dugmeler', denetle), sonuc, alt);
}
export function yaz(C, u, bitti) {
  const kap = el('div'); kap.append(calistir(C, u, alistirmalar(u, 'yaz'), o => { kap.replaceChildren(yaziGorevi(C, u, () => bitti(o))); kap.scrollIntoView({ block: 'start' }); })); return kap;
}
export const DERSLER = { kelime, dil, telaffuz, oku, dinle, konus, yaz };
export { bag };
