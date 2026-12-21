import { BELGELER, DEGISIKLIKLER, RESMI_ALANLAR } from '../data/mevzuat.js';
import { GUNDEM_SECIMI } from '../data/gundem.js';

const iso = /^\d{4}-\d{2}-\d{2}$/;
const key = d => d.belge + '-' + d.tarih;
const resmi = url => {
  try { const u = new URL(url); return u.protocol === 'https:' && RESMI_ALANLAR.includes(u.hostname); } catch { return false; }
};

export function gundemKartlari(bugun, secim = GUNDEM_SECIMI, degisiklikler = DEGISIKLIKLER, belgeler = BELGELER) {
  const dizin = new Map(degisiklikler.map(d => [key(d), d]));
  const belgelerDizini = new Map(belgeler.map(b => [b.id, b]));
  const all = secim.flatMap(s => {
    const d = dizin.get(key(s)), b = belgelerDizini.get(s.belge);
    if (!d || !b || !iso.test(d.tarih) || d.tarih > bugun || !iso.test(d.yururluk) ||
        b.yururluk !== d.yururluk || !b.rg?.sayi || b.rg.tarih !== d.tarih || !resmi(d.url) ||
        !s.baslik || !s.kapsam || !s.kontrol) return [];
    const tarife = d.yururluk <= bugun && typeof s.tarifeGtip === 'string' && d.gtipler?.includes(s.tarifeGtip) && s.tarifeGtip.replace(/\D/g, '').length === 12
      ? './kart/?' + new URLSearchParams({gtip: s.tarifeGtip.replace(/\D/g, ''), tarih: d.yururluk}) : null;
    return [{...s, ...d, sayi: b.rg.sayi, kunye: b.no, mevzuat: './mevzuat/#degisiklik-' + key(d), tarife}];
  }).sort((a, b) => b.tarih.localeCompare(a.tarih));
  return {
    yururlukte: all.filter(d => d.yururluk <= bugun).slice(0, 3),
    gelecek: all.filter(d => d.yururluk > bugun).slice(0, 3),
  };
}
