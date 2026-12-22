// Araştırma ve Sörf içindeki küçük görsel kart. Anlatımı olmayan kodda hiçbir şey çizmez.
import { tamKodEsya } from '../modules/tanitim.js';
import { cizim } from './cizim.js';
/** Kartı döndürür veya null. Stil satır içi değil, panel.css içindeki .tanit-kart kuralındadır. */
export function tanitimKarti(gtip) {
  const x = tamKodEsya(gtip);
  if (!x) return null;
  const a = Object.assign(document.createElement('a'), { className: 'tanit-kart', href: '../tanitim/?gtip=' + gtip });
  const resim = document.createElement('span'); resim.className = 'tanit-resim'; resim.innerHTML = cizim(x.cizim);
  const yazi = document.createElement('span');
  yazi.append(Object.assign(document.createElement('strong'), { textContent: 'Eşyayı tanı: ' + x.ad }), Object.assign(document.createElement('span'), { textContent: x.kisa }), Object.assign(document.createElement('small'), { textContent: 'Temsilî çizim. Sınıflandırmayı kesinleştirmez.' }));
  a.append(resim, yazi);
  return a;
}
