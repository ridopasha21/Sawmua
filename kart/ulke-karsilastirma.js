// “Bütün menşeler” tablosu: ülkelere göre oranlar, damping ve CIF kıymet yazılınca ödenecek tutar. Hesap modules/ulke-tutar.js’te.
import { araToplamNedeni, ortakOnlemNotlari, satirTutarlari, tutarHazirla, ulkeSatirlari } from '../modules/ulke-tutar.js';

const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const yuzde = v => v === null ? '—' : '%' + v.replace('.', ',');
const tl = k => (k / 100n).toLocaleString('tr-TR') + ',' + (k % 100n).toString().padStart(2, '0');
const muted = metin => el('p', metin, 'muted');

// Kıymet, kod değişse de sayfa açık kaldıkça durur; elle yazılan oran yalnız kendi kodu ve tarihi içindir.
let kiymet = '', oranlar = {}, oranKodu = '';

function alan(yazi, ad, deger, yaz) {
  const l = el('label', yazi), i = el('input');
  Object.assign(i, { name: ad, inputMode: 'decimal', maxLength: 24, autocomplete: 'off', value: deger });
  i.addEventListener('input', () => yaz(i.value)); l.append(i);
  return l;
}

function ulkeHucresi(s, secili) {
  const td = el('td', '', 'mense-ulkeler');
  if (s.ulkeler.length > 8) {
    const det = el('details');
    det.append(el('summary', (s.digerUlkeler ? 'Diğer Ülkeler ve ' : '') + s.ulkeler.length + ' ülke' + (s.ulkeler.includes(secili) ? ' · ' + secili + ' dahil' : '')), el('span', s.ulkeler.join(', ')));
    td.append(det);
  } else td.append(el('span', s.ulkeler.join(', ')));
  for (const m of s.onlem?.satirlar ?? []) td.append(el('p', m, 'mense-onlem'));
  if (s.gtsDisi.length) td.append(muted('GTS hariç sektörü nedeniyle indirimsiz: ' + s.gtsDisi.join(', ')));
  return td;
}

function tutarHucresi(s, tutarlar, araToplam) {
  const td = el('td', '', 'num mense-tutar');
  for (const t of tutarlar) {
    if (t.rejim) td.append(el('small', t.rejim, 'mense-rejim'));
    if (t.toplam === null) td.append(el('span', 'Eksik', 'mense-onlem'), el('small', t.eksik.join(', ')));
    else if (t.damping) {
      const { enAz, enCok, sart } = t.damping;
      td.append(el('small', 'damping uygulanırsa'), el('strong', enAz === enCok ? tl(enAz) : tl(enAz) + ' – ' + tl(enCok)), ...(sart ? [el('small', sart)] : []), el('small', 'uygulanmazsa'), el('strong', tl(t.toplam)));
      if (araToplam) td.append(el('small', 'ara toplam, ' + araToplam));
    } else td.append(el('strong', tl(t.toplam)), ...(s.onlem || araToplam ? [el('small', 'ara toplam, ' + (araToplam || 'önlem hariç'))] : []));
  }
  if (tutarlar.length > 1) td.append(el('small', 'Eldeki menşe belgesine uyanı geçerlidir.'));
  return td;
}

/** Bölümün düğümleri: kıymet alanı, tablo ve notlar. */
export function ulkeKarsilastirma({ gtip, tarih, gv, igv, tpsa, secili }) {
  const veri = { gtip, tarih, gv, igv, tpsa }, satirlar = ulkeSatirlari(veri);
  if (oranKodu !== gtip + tarih) { oranKodu = gtip + tarih; oranlar = {}; }
  const giris = el('div', '', 'mense-giris'), elle = el('div', '', 'mense-elle'), durum = el('p', '', 'mense-durum'), tablo = el('div'), kapsam = el('div');
  durum.setAttribute('role', 'status');
  const emyVar = satirlar.some(s => Number(s.emy ?? 0) > 0);
  const payVar = satirlar.some(s => s.pay && s.pay !== 'yok');
  const ifadeVar = satirlar.some(s => s.gvIfade), gvSinif = ifadeVar ? 'mense-pay' : 'num';
  const araToplam = araToplamNedeni(tpsa, gtip, tarih);
  let sorulan = '', zaman;
  const gecikmeli = () => { clearTimeout(zaman); zaman = setTimeout(ciz, 150); };

  const ciz = () => {
    const hazir = kiymet.trim() ? tutarHazirla({ gtip, tarih, kiymet }) : null, hesap = hazir && !hazir.hata;
    const tarim = hesap && payVar, olculu = hesap && ifadeVar;
    durum.replaceChildren(hazir?.hata ?? (tarim ? 'Tarım payı net kiloya, avro kuruna ve bazı kodlarda bileşime bağlı. Payı olan ülkenin tutarını Vergi Masası’nda hesapla.' : olculu ? 'Gümrük vergisi yalnız yüzdeyle alınmıyor; miktara ve avro kuruna bağlı. Vergisi yüzde olmayan ülkenin tutarını Vergi Masası’nda hesapla.' : ''));
    if (hazir?.masa || tarim || olculu) durum.append(' ', Object.assign(el('a', 'Vergi Masası’nı aç'), { href: '../hesap/?' + new URLSearchParams({ gtip, date: tarih, kiymet }) }));
    const anahtar = hesap ? hazir.sorulacak.map(x => x.key).join() : '';
    if (anahtar !== sorulan) {
      sorulan = anahtar;
      elle.replaceChildren(...(hesap ? hazir.sorulacak : []).map(x => {
        const l = alan(x.ad + ' oranı (%)', 'mense-' + x.key, oranlar[x.key] ?? '', v => { oranlar[x.key] = v; gecikmeli(); });
        l.append(el('small', x.secenekler.length ? 'Eşyaya göre değişir: ' + x.secenekler.map(yuzde).join(' ya da ') + '.' : 'Bu kod için oran kaydı yok; doğruladığın oranı yaz.'));
        return l;
      }));
    }
    const t = el('table', '', 'mense-tablo' + (hesap ? ' tutarli' : '')), bas = el('tr'), tb = el('tbody');
    for (const [h, c] of [['GV', gvSinif], ['İGV', 'num'], ...(emyVar ? [['EMY', 'num']] : []), ...(payVar ? [['Tarım payı', 'mense-pay']] : []), ...(hesap ? [['Vergi tutarı (TL)', 'num']] : []), ['Menşe ülkeler', '']]) bas.append(Object.assign(el('th', h, c), { scope: 'col' }));
    t.append(el('thead')); t.tHead.append(bas);
    for (const s of satirlar) {
      const tr = el('tr', '', s.ulkeler.includes(secili) ? 'secili' : '');
      tr.append(el('td', s.gvIfade ?? yuzde(s.gv), gvSinif), el('td', yuzde(s.igv), 'num'), ...(emyVar ? [el('td', yuzde(s.emy), 'num')] : []), ...(payVar ? [el('td', s.pay ?? '—', 'mense-pay')] : []),
        ...(hesap ? [tutarHucresi(s, satirTutarlari(s, { ...veri, kiymet, oranlar, hazir }), araToplam)] : []), ulkeHucresi(s, secili));
      tb.append(tr);
    }
    t.append(tb);
    // Telefonda satırlar ızgara olur; ekran okuyucu tabloyu yine tablo olarak okusun.
    if (hesap) { t.setAttribute('role', 'table'); for (const n of t.querySelectorAll('tr, th, td')) n.setAttribute('role', n.tagName === 'TR' ? 'row' : n.tagName === 'TD' ? 'cell' : 'columnheader'); }
    tablo.replaceChildren(t);
    kapsam.replaceChildren(...(!hesap ? [] : [
      muted('Tutar GV, İGV, EMY, ÖTV ve KDV toplamıdır' + (hazir.trt ? '; TRT bandrolü de dahildir (yalnız yayın alabilen cihazda alınır)' : '') + '. Eşya bedeli dahil değildir.' +
        (hazir.sorulacak.some(x => String(oranlar[x.key] ?? '').trim()) ? ' Elle yazdığın oran bütün satırlarda kullanıldı.' : '')),
      muted('Tutara girmeyenler: ' + [...hazir.disarida.map(x => x.ad + ' (eşyaya bağlı)'), 'KKDF', 'damga vergisi', 'navlun sonrası giderler', 'miktara bağlı önlemler'].join(', ') + '. Alınırsa KDV’yi de artırabilir.')]));
  };
  giris.append(alan('Vergi tutarı için CIF kıymet (TL)', 'mense-kiymet', kiymet, v => { kiymet = v; gecikmeli(); }), elle, durum);
  giris.querySelector('input').placeholder = '0,00';
  ciz();

  const notlar = ortakOnlemNotlari(tpsa, gtip, tarih).map(m => el('p', m, 'mense-onlem'));
  if (satirlar.some(s => s.onlem)) notlar.push(muted('Damping yalnız tebliğdeki ürün tanımına uyan eşyada alınır; oran üretici firmaya ya da ürünün özelliğine göre değişebilir.'));
  notlar.push(muted('Listede adı geçmeyen ülkeler Diğer Ülkeler satırındadır. İndirimli oranlar yalnız geçerli dolaşım veya menşe belgesiyle (A.TR, EUR.1, EUR-MED, menşe beyanı, GTS belgesi) uygulanır; belge yoksa Diğer Ülkeler oranı alınır.'));
  if (satirlar.some(s => s.dto)) notlar.push(muted('Bu kodun dipnotunda DTÖ üyesi olmayan ülkeler için ayrı yükümlülük var. Üyeliği doğrulanmamış ülkelerde oran “—” olabilir; dipnotu görmek için ülkeyi seç.'));
  if (satirlar.some(s => s.gv === null && !s.gvIfade && !s.dto)) notlar.push(muted('“—”: bu GTİP için tabloda sayısal oran yok (ör. bileşime göre hesaplanan tarım ürünü); sıfır sayılmaz.'));
  return [giris, tablo, kapsam, ...notlar];
}
