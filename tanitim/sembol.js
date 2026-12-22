// Hazır eşya çizimini HTML düğümü olarak verir: kendi çizimlerimiz veya oyunlar/gorsel.svg içindeki sembol.
import { hazirGorsel } from '../modules/tanitim.js';
import { cizim } from './cizim.js';
const YOL = new URL('../oyunlar/gorsel.svg', import.meta.url).pathname, NS = 'http://www.w3.org/2000/svg';
export function hazirCizim(no, sinif = 'kagit') {
  const g = hazirGorsel(no); if (!g) return null;
  const n = document.createElement('span'); n.className = sinif;
  if (g.tur === 'cizim') { n.innerHTML = cizim(g.id); return n; }
  const s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use');
  // 32×32 sembol, diğer çizimlerle aynı 4:3 kâğıtta ortalanır.
  s.setAttribute('viewBox', '0 0 240 180'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
  for (const [k, v] of Object.entries({ href: YOL + '#' + g.id, x: 48, y: 18, width: 144, height: 144 })) u.setAttribute(k, v);
  s.append(u); n.append(s); return n;
}
