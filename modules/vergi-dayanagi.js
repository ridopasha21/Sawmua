import { VERGI_DAYANAKLARI } from '../data/vergi-dayanaklari.js?v=dogrudan-kunye';

export function dayanakKodu(gtip) {
  const d = String(gtip ?? '').trim().replace(/[.\s]/g, '');
  return /^(?:\d{4}|\d{6}|\d{8}|\d{10}|\d{12})$/.test(d) ? d : '';
}

// Üst koda aramada alt kod belgeleri görünür; bunlar üst kodun tamamına uygulanmaz.
export function vergiDayanaklari(gtip, tarih, { altKodlar = false } = {}) {
  const d = dayanakKodu(gtip);
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(tarih ?? '')) return [];
  return VERGI_DAYANAKLARI.flatMap(x => {
    if ((x.baslangic ?? x.tarih) > tarih || x.tarih > tarih) return [];
    const dogrudan = x.kodlar.filter(k => d.startsWith(k)).sort((a, b) => b.length - a.length)[0];
    if (dogrudan) return [{ ...x, eslesen: dogrudan, altKodListesi: [] }];
    const altKodListesi = altKodlar ? x.kodlar.filter(k => k.startsWith(d)) : [];
    return altKodListesi.length ? [{ ...x, eslesen: altKodListesi[0], altKodListesi }] : [];
  }).sort((a, b) => Number(!!a.yalnizKunye) - Number(!!b.yalnizKunye) || Number(!!a.altKodListesi.length) - Number(!!b.altKodListesi.length)
    || b.eslesen.length - a.eslesen.length || b.tarih.localeCompare(a.tarih));
}

const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
const link = (label, url) => Object.assign(el('a', label), { href: url, target: '_blank', rel: 'noopener noreferrer' });
const yaziKod = d => d.slice(0, 4) + (d.length > 4 ? '.' + d.slice(4).match(/.{2}/g).join('.') : '');
const kapsamEtiketi = x => x.altKodListesi.length
  ? 'Yalnız ilgili alt kod: ' + x.altKodListesi.map(yaziKod).join(', ')
  : (x.eslesen.length === 12 ? 'Eşleşen GTİP ' : 'Tarife bağlantısı ') + yaziKod(x.eslesen);

// Kart açılmadan gösterilen referans; oran veya uygulanabilirlik iddiası değildir.
export function vergiKunyeOzeti(kayitlar) {
  if (!kayitlar.length) return null;
  const kutu = el('span', '', 'vergi-kunye-ozeti');
  for (const x of kayitlar) {
    const durum = x.yalnizKunye ? ' · nüsha doğrulanmadı' : '';
    const tarih = x.tarih.split('-').reverse().join('.');
    kutu.append(el('span', x.tur + ' ' + x.no + ' · ' + tarih + durum));
  }
  return kutu;
}

export function vergiDayanagiPanel(kayitlar, { baslik = 'Vergi dayanakları' } = {}) {
  if (!kayitlar.length) return null;
  const panel = el('div', '', 'vergi-dayanak-panel');
  panel.append(el('h3', baslik), el('p', 'Özelge yalnız ilgili başvurunun koşullarına ilişkin idari görüştür. Kod eşleşmesi sonucu tek başına belirlemez. Bu notlar oranı, istisnayı veya hesabı değiştirmez.', 'muted'));
  const liste = el('ul', '', 'vergi-dayanak-liste');
  for (const x of kayitlar) {
    const s = el('li');
    s.append(el('strong', x.vergi + ' · ' + x.baslik));
    s.append(el('p', x.tur + ' · ' + x.no + ' · Belge tarihi: ' + x.tarih.split('-').reverse().join('.') + ' · ' +
      kapsamEtiketi(x), 'muted'));
    if (x.yalnizKunye) {
      s.append(el('p', 'Resmî nüsha doğrulanmadı · yalnızca künye.', 'muted'));
      if (x.eskiGtip) s.append(el('p', 'Belgeyle ilişkilendirilen eski GTİP: ' + x.eskiGtip + '. Güncel kod araştırma bağlantısıdır.'));
      liste.append(s);
      continue;
    }
    s.append(el('p', x.sonuc), el('p', 'Kapsam: ' + x.kosul));
    const kaynak = el('p');
    kaynak.append(link('Resmî kaynağı aç', x.url));
    if (x.ilgili) kaynak.append(' · ', link(x.ilgili.ad, x.ilgili.url));
    s.append(kaynak); liste.append(s);
  }
  panel.append(liste);
  return panel;
}
