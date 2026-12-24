// Araştırma ve Sörf içindeki küçük görsel kart. Anlatımı olmayan kodda hiçbir şey çizmez.
import { kodOrnekleri, tamKodEsya } from '../modules/tanitim.js';
import { hazirCizim } from './sembol.js';
import { cizim } from './cizim.js';
/** Kartı döndürür veya null. Stil satır içi değil, panel.css içindeki .tanit-kart kuralındadır. */
const GIZLI = true; // 24.12.2026: proje sahibi bölümü gizletti; false yapılınca kart geri gelir.
export function tanitimKarti(gtip) {
  if (GIZLI) return null;
  const x = tamKodEsya(gtip), o = x ? null : kodOrnekleri(gtip, 3);
  if (!x && o.duzey !== 12) return null; // Araştırma ve Sörf’te yalnız aynı 12 hanedeki örnek gösterilir.
  const a = Object.assign(document.createElement('a'), { className: 'tanit-kart', href: '../tanitim/?gtip=' + gtip });
  const resim = x ? Object.assign(document.createElement('span'), { className: 'tanit-resim', innerHTML: cizim(x.cizim) }) : hazirCizim(o.liste[0].no, 'tanit-resim');
  const yazi = document.createElement('span');
  yazi.append(Object.assign(document.createElement('strong'), { textContent: 'Eşyayı tanı: ' + (x ? x.ad : o.liste.map(k => k.ad).join(', ')) }), Object.assign(document.createElement('span'), { textContent: x ? x.kisa : 'Bu kodda örnek eşya çizimi.' }), Object.assign(document.createElement('small'), { textContent: 'Temsilî çizim. Sınıflandırmayı kesinleştirmez.' }));
  a.append(resim, yazi);
  return a;
}
