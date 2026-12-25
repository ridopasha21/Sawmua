// Rehberin görsel parçaları. Hepsi veri dosyasındaki isteğe bağlı alanlardan çizilir; alan yoksa parça görünmez.
import { element, add, zengin, p, h, panel, kutu, list, button, select, field, input, details, trTarih } from './ortak.js';
import { sureSonu } from '../modules/muayene-rehber.js';

/** İşlem şeması. adimlar: [[kim, ne]] */
export const sema = adimlar => adimlar?.length ? add(element('ol', '', { class: 'rehber-sema', 'aria-label': 'İşlem şeması' }),
  ...adimlar.map(([kim, ne, dal]) => add(element('li', '', dal ? { class: 'dal' } : {}), element('strong', kim), element('span', ne)))) : null;

/** Zaman çizelgesi. olaylar: [[an, ne olur]] */
export const cizelge = olaylar => olaylar?.length ? add(element('ol', '', { class: 'rehber-cizelge' }),
  ...olaylar.map(([an, ne]) => add(element('li'), element('strong', an), p(ne)))) : null;

/** Ders içi bölümler. b: { baslik, p:[…], l:[…], tablo:{ bas:[…], satir:[[…]] } } */
export const bolum = b => kutu('rehber-bolum', h(b.baslik, 4), ...(b.p ?? []).map(t => p(t)), b.tablo ? tablo(b.tablo) : null, b.l ? list(b.l) : null);
export const tablo = t => add(element('div', '', { class: 'rehber-tablo', tabindex: '0', role: 'region', 'aria-label': t.ad ?? t.bas.join(', ') }), add(element('table'),
  add(element('thead'), add(element('tr'), ...t.bas.map(x => element('th', x, { scope: 'col' })))),
  add(element('tbody'), ...t.satir.map(s => add(element('tr'), ...s.map((x, i) => i ? zengin('td', x) : element('th', x, { scope: 'row' })))))));

/** Hata ile doğrusu yan yana. x: metin ya da [hata, doğrusu] */
export const hatalar = l => add(element('ul', '', { class: 'rehber-hatalar' }), ...l.map(x => Array.isArray(x)
  ? add(element('li'), kutu('', element('strong', 'Hata: '), x[0]), add(zengin('p', x[1]))) : zengin('li', x)));

/** Kurgusal belge örneği. b: { ad, alanlar:[[etiket, değer, ne kontrol edilir]], bak:[…] } */
export const ornekBelge = b => details('Belge örneği: ' + b.ad,
  p('Kurgusal örnektir; firma, numara ve tutarlar gerçek değildir.', 'muted kucuk'),
  add(element('dl', '', { class: 'rehber-belge' }), ...b.alanlar.flatMap(([ad, deger, not]) =>
    [element('dt', ad), add(element('dd'), element('span', deger, { class: 'deger' }), not ? p(not, 'muted') : null)])),
  b.bak ? h('Bu belgede neye bakılır?', 4) : null, b.bak ? list(b.bak) : null);

/** Yaptırım öncesi hukuki denetim. g: { ad, hukum, unsur:[…], delil:[…], usul:[…], iptal:[…], gerekce } */
export const guvence = g => details(g.ad, p(g.hukum),
  h('Hangi şartların hepsi gerçekleşmeli?', 4), list(g.unsur),
  h('Hangi deliller aranır?', 4), list(g.delil),
  h('Hangi usul uygulanır?', 4), list(g.usul),
  h('İşlem hangi hâllerde iptal edilebilir?', 4), list(g.iptal),
  h('Karar nasıl gerekçelendirilir?', 4), p(g.gerekce));

/** Örnek olayın ayrıntılı çözümü. */
const ZINCIR = [['olay', 'Olay'], ['nitelik', 'Hukuki nitelendirme'], ['delil', 'Deliller'], ['makam', 'Yetkili makam'], ['islem', 'İşlem'], ['dayanak', 'Dayanak']];
export const zincirListesi = z => add(element('dl', '', { class: 'rehber-zincir' }),
  ...ZINCIR.filter(([a]) => z[a]).flatMap(([a, ad]) => [element('dt', ad), Array.isArray(z[a]) ? add(element('dd'), list(z[a], a === 'islem')) : zengin('dd', z[a])]));
export const cozum = c => {
  const k = c.cozum ?? {}, dizi = x => Array.isArray(x) ? x : [x], n = element('div', '', { class: 'rehber-cozum' });
  const ek = (ad, icerik) => { if (icerik) add(n, h(ad, 4), icerik); };
  ek('Diğer seçenekler neden uymuyor?', k.diger ? (Array.isArray(k.diger) ? list(k.diger) : p(k.diger)) : null);
  ek('Olay farklı olsaydı?', k.baska ? p(k.baska) : null);
  ek('İşlem sırası', k.sira ? list(k.sira, true) : null);
  ek('İstenecek belgeler', k.belge ? list(dizi(k.belge)) : null);
  ek('Kontrol edilecek bilgiler', k.kontrol ? list(dizi(k.kontrol)) : null);
  ek('Kim karar verir?', k.makam ? p(k.makam) : null);
  ek('Sık yapılan hata', k.hata ? list(dizi(k.hata)) : null);
  ek('Bu bilgiyle karar verilemeyen nokta', k.eksik ? p(k.eksik) : null);
  ek('Hangi hüküm, ne diyor?', k.dayanak ? list(k.dayanak) : null);
  if (c.zincir) add(n, h('Olaydan işleme', 4), zincirListesi(c.zincir));
  return n.childElementCount ? n : null;
};

/** İki işlemi yan yana karşılaştırır. k: { sutunlar:[{id, ad}], satirlar:[{ ad, hucre:{ id: metin } }], ilk:[id, id] } */
export const karsilastirma = k => {
  if (!k) return null;
  const sec = k.ilk.map(id => { const s = select(k.sutunlar.map(x => [x.id, x.ad])); s.value = id; return s; });
  const host = element('div', '', { 'aria-live': 'polite' });
  const ad = id => k.sutunlar.find(x => x.id === id).ad;
  const ciz = () => host.replaceChildren(...k.satirlar.map(s => add(element('section', '', { class: 'rehber-kars-satir' }), h(s.ad, 4),
    kutu('rehber-kars-cift', ...sec.map(x => kutu('', element('strong', ad(x.value), { class: 'rehber-badge' }), p(s.hucre[x.value])))))));
  sec.forEach(s => s.addEventListener('change', ciz)); ciz();
  return add(details('İki işlemi karşılaştır'), kutu('rehber-kars-sec', field('Birinci işlem', sec[0]), field('İkinci işlem', sec[1])), host);
};

/** Son gün hesabı. sureler: [{ ad, bas, ay|gun, dayanak, not }] */
export const sureHesabi = sureler => {
  if (!sureler?.length) return null;
  const sec = select(sureler.map((s, i) => [String(i), s.ad])), tarih = input('sureBaslangic', { type: 'date', maxlength: '10' });
  const alan = field('', tarih), out = kutu('rehber-sure-sonuc'); out.setAttribute('role', 'status');
  const ciz = () => {
    const s = sureler[Number(sec.value)], son = sureSonu(tarih.value, s);
    alan.firstChild.textContent = s.bas;
    out.replaceChildren(...[son ? element('strong', 'Son gün: ' + trTarih(son)) : element('span', 'Tarihi gir, son günü gösterelim.', { class: 'muted' }), p(s.dayanak), s.not ? p(s.not, 'muted') : null].filter(Boolean));
  };
  sec.addEventListener('change', ciz); tarih.addEventListener('input', ciz); ciz();
  return add(details('Süre hesapla'), kutu('rehber-form-grid', field('Hangi süre?', sec), alan), out,
    p('Hesap takvime göredir. Son gün tatile rastlarsa süre, tatili izleyen ilk iş gününe uzayabilir; ilgili hükmü ayrıca kontrol et.', 'muted kucuk'));
};

/** Soru soran karar ağacı. agac: { kok, dugum:{ id:{ soru, not, secenek:[[metin, hedef]] } }, sonuc:{ id:{ ders, ad, … } } } */
export const kararAgaci = (agac, goster) => {
  if (!agac) return null;
  const host = element('div', '', { class: 'rehber-agac' }); let yol = [];
  const ciz = (id, odak) => {
    const d = agac.dugum[id];
    const izler = yol.length ? add(element('ol', '', { class: 'rehber-iz', 'aria-label': 'Verdiğin yanıtlar' }), ...yol.map(x => add(element('li'), element('span', agac.dugum[x.id].soru), element('strong', x.yanit)))) : null;
    const geri = button('Bir soru geri'), bas = button('Baştan başla');
    geri.addEventListener('click', () => { const x = yol.pop(); goster(null); ciz(x.id, true); });
    bas.addEventListener('click', () => { yol = []; goster(null); ciz(agac.kok, true); });
    const islem = yol.length ? kutu('rehber-islemler', geri, bas) : null;
    if (d) {
      const baslik = h((yol.length + 1) + '. ' + d.soru); baslik.tabIndex = -1;
      host.replaceChildren(...[izler, baslik, d.not ? p(d.not, 'muted') : null, kutu('rehber-secenekler', ...d.secenek.map(([metin, hedef]) => {
        const b = button(metin);
        b.addEventListener('click', () => { yol.push({ id, yanit: metin }); ciz(hedef, true); });
        return b;
      })), islem].filter(Boolean));
      if (odak) baslik.focus();
    } else {
      const s = agac.sonuc[id], baslik = h('Bulunan işlem: ' + s.ad); baslik.tabIndex = -1;
      host.replaceChildren(...[izler, baslik, p(s.aciklama), islem].filter(Boolean));
      if (odak) baslik.focus({ preventScroll: true });
      goster(s);
    }
  };
  ciz(agac.kok, false);
  return host;
};
