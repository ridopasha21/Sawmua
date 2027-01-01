import { ATIK_URL } from '../data/ugd-atik-2027.js';
import { atikKoduAra, ek2aDonemi, ek2aKapsam, ek2aKosullari } from '../modules/ugd-atik-ek2a-2027.js';

export function atikKoduPaneli(tarih) {
  const panel = document.getElementById('atik-kodu');
  panel.hidden = !ek2aDonemi(tarih);
  panel.open = false;
  const form = panel.querySelector('form');
  const sonuc = panel.querySelector('[role="status"]');
  const girdi = form.elements.namedItem('atik');
  form.reset();
  sonuc.replaceChildren();
  girdi.oninput = () => sonuc.replaceChildren();
  panel.querySelector('.atik-kapsam').textContent = ek2aKapsam;
  const kaynak = panel.querySelector('a');
  kaynak.href = ATIK_URL;
  form.onsubmit = event => {
    event.preventDefault();
    const kayit = atikKoduAra(girdi.value, tarih);
    sonuc.replaceChildren();
    const yaz = (tag, metin) => {
      const n = document.createElement(tag);
      n.textContent = metin;
      sonuc.append(n);
    };
    if (kayit.uyari) return yaz('p', kayit.uyari);
    yaz('p', kayit.bolum);
    yaz('p', kayit.grup);
    yaz('strong', kayit.etiket+' · '+kayit.ad);
    if (kayit.yildizFarki) yaz('p', 'Girilen yıldız resmî kayıtla uyuşmuyor. Atığın kimliğini doğrulayın.');
    yaz('p', (kayit.tehlikeli ? 'Yıldızlı kayıt · Tehlikeli atık.' : 'Yıldızsız kayıt · Yıldız bulunmaması ithalat izni sağlamaz.')+' Ek-2/A s.'+kayit.sayfa+', yıldız açıklaması s.42.');
    for (const kosul of ek2aKosullari(kayit.tehlikeli, kayit.etiket)) yaz('p', kosul);
  };
}
