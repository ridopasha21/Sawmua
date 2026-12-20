// Atıf yapılan maddenin resmî metni: “GK m.235/3” gibi bir atfa tıklanınca madde metni yerinde açılır.
// Metinler data/mevzuat-metin.js’te (scripts/mevzuat-metin.py üretir); ilk tıklamada yüklenir.

// Modül belge kimliği → metin kaynağı
const KAYNAK = {
  anayasa: 'ANAYASA', kanun: 'GK', k5607: '5607', karar: 'KARAR', yonetmelik: 'GY', k32: 'K32', teblig: 'TEBLIG1', genelge: 'GENELGE',
};
let yukleniyor;
export const metinleriYukle = () => (yukleniyor ??= import('../data/mevzuat-metin.js'));

// Metin kaynağının kendi kimlikleri (data/mevzuat-metin.js): serbest metindeki atıflar bunlarla bağlanır (ör. 'OTV:m.12/2-b').
const DOGRUDAN = new Set(['ANAYASA', 'GK', '5607', 'KARAR', 'GY', 'K32', 'TEBLIG1', 'GENELGE', 'OTV', 'KDV', 'TRT', 'KDVK', 'KKDF']);

/** “kanun:m.235/3” → { anahtar: 'GK:235', fikra: 3 }; metni olmayan belgeler (SSS, sözleşme, Ek-9) için null. */
export function metinAnahtari(ref) {
  const [did, no] = String(ref).split(':');
  const k = KAYNAK[did] ?? (DOGRUDAN.has(did) ? did : null); const m = /^m\.(\d+)(?:\/(\d+))?/.exec(no ?? '');
  return k && m ? { anahtar: `${k}:${m[1]}`, fikra: m[2] ? Number(m[2]) : null } : null;
}

/** Madde metnini fıkralara böler: “(1) … (2) …” ya da Gümrük Kanunundaki “1. … 2. …” düzeni. Numaralar sırayla gelmezse bölmez. */
export function fikralar(metin) {
  const aday = [...metin.matchAll(/(?:^|\s)(\((\d{1,2})\)|(\d{1,2})\s?\.)\s/g)];
  const parca = []; let beklenen = 1, tur = null;
  for (const m of aday) {
    const n = Number(m[2] ?? m[3]); const t = m[2] ? 'parantez' : 'nokta';
    if (n !== beklenen || (tur && t !== tur)) continue;
    tur = t; parca.push({ no: n, bas: m.index + (m[0].startsWith(' ') ? 1 : 0) }); beklenen++;
  }
  if (parca.length < 2) return [{ no: null, metin }];
  const out = [{ no: null, metin: metin.slice(0, parca[0].bas).trim() }];
  parca.forEach((p, i) => out.push({ no: p.no, metin: metin.slice(p.bas, i + 1 < parca.length ? parca[i + 1].bas : metin.length).trim() }));
  return out.filter(p => p.metin);
}

/** Atfın metni: { metin, fikralar, fikra, kaynak:{ad,url}, indirme } ya da metin yoksa null. */
export async function maddeMetni(ref) {
  const a = metinAnahtari(ref); if (!a) return null;
  const { METIN, KAYNAKLAR, INDIRME } = await metinleriYukle();
  const metin = METIN[a.anahtar]; if (!metin) return null;
  return { metin, fikralar: fikralar(metin), fikra: a.fikra, kaynak: KAYNAKLAR[a.anahtar.split(':')[0]], indirme: INDIRME };
}

// Serbest metindeki atıflar: “GK m.235/3”, “ÖTV Kanunu m.12/2-b”, “2011/2304 sayılı BKK m.4”, “4760 sayılı Kanun m.11–12” …
// Belgesi belli olmayan “Karar m.5” gibi atıflar bağlanmaz.
const BELGE_KALIBI = [
  ['KKDF', '2011/2304 sayılı (?:BKK|Bakanlar Kurulu Kararı|Karar)'],
  ['KDVK', '2007/13033 sayılı Karar(?:\\s*·)?'],
  ['KARAR', '2009/15481 sayılı Karar'],
  ['OTV', '(?:ÖTV Kanunu|4760 sayılı (?:ÖTV )?Kanun(?:u)?|Özel Tüketim Vergisi Kanunu)'],
  ['KDV', '(?:KDV Kanunu|3065 sayılı (?:KDV )?Kanun(?:u)?|Katma Değer Vergisi Kanunu)'],
  ['TRT', '3093 sayılı Kanun(?:u)?'],
  ['5607', '5607 sayılı Kanun(?:u)?'],
  ['GK', '(?:GK|Gümrük Kanunu|4458 sayılı (?:Gümrük )?Kanun(?:u)?|4458 s\\. ?K\\.)'],
  ['GY', 'Gümrük Yönetmeliği'],
];
const HARF = '0-9A-Za-zçğıöşüÇĞİÖŞÜ';
const ATIF = new RegExp('(' + BELGE_KALIBI.map(([, k]) => '(' + k + ')').join('|') + ')\\s*(?:m\\.\\s?|md\\.\\s?|madde\\s)(\\d+(?:/[' + HARF + '-]*[' + HARF + '])?)(?:\\s?[–-]\\s?(\\d+)(?![' + HARF + '/]))?', 'g');

/** Metni parçalara ayırır: [{ metin }] ve [{ metin, ref }]. */
export function atifBul(metin) {
  const out = []; let son = 0; metin = String(metin ?? '');
  for (const m of metin.matchAll(ATIF)) {
    const i = BELGE_KALIBI.findIndex((_, j) => m[2 + j] !== undefined); const belge = BELGE_KALIBI[i][0];
    const no = m[2 + BELGE_KALIBI.length], ikinci = m[3 + BELGE_KALIBI.length];
    if (m.index > son) out.push({ metin: metin.slice(son, m.index) });
    const ilk = ikinci ? m[0].slice(0, m[0].lastIndexOf(no) + no.length) : m[0];
    out.push({ metin: ilk, ref: belge + ':m.' + no });
    if (ikinci) out.push({ metin: m[0].slice(ilk.length).replace(ikinci, ''), }, { metin: ikinci, ref: belge + ':m.' + ikinci });
    son = m.index + m[0].length;
  }
  if (son < metin.length) out.push({ metin: metin.slice(son) });
  return out.filter(p => p.metin);
}

/** Atıfları dokununca açılan düğmelere çeviren DOM parçası (Araştırma, KEMT). */
export function atifliMetin(metin) {
  const f = document.createDocumentFragment();
  for (const p of atifBul(metin)) {
    if (!p.ref) { f.append(p.metin); continue; }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ref ref-metin'; b.dataset.ref = p.ref; b.textContent = p.metin;
    b.title = 'Maddenin metnini aç'; f.append(b);
  }
  return f;
}
export const atifVarMi = metin => atifBul(metin).some(p => p.ref);

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Resmî metin bloğu (HTML). Atıf yapılan fıkra vurgulanır. */
export function metinHtml(r) {
  const govde = r.fikralar.map(p => `<p${r.fikra && p.no === r.fikra ? ' class="atif-fikra"' : ''}>${esc(p.metin)}</p>`).join('');
  return `<div class="resmi-metin-govde">${govde}</div><p class="resmi-metin-kaynak">Kaynak: <a href="${esc(r.kaynak.url)}" target="_blank" rel="noopener">${esc(r.kaynak.ad)}</a> · metin ${r.indirme.split('-').reverse().join('.')} tarihli resmî metinden${r.kaynak.ad.includes('Genelge') ? ' (taranmış PDF’ten okunmuştur; asıl için belgeye bakın)' : ''}</p>`;
}

/**
 * Atıf düğmelerine tıklanınca maddeyi yerinde açar.
 * bilgi(ref) → { baslik, ozet, muayene, url, ek } (modülün kendi verisi); git(ref) → Mevzuat sekmesinde gösterir.
 */
export function atifAcici({ bilgi = () => null, git = null } = {}) {
  document.addEventListener('click', async e => {
    const kapat = e.target.closest('[data-atif-kapat]');
    if (kapat) { const p = kapat.closest('.atif-panel'); document.querySelectorAll(`[data-ref="${CSS.escape(p.dataset.ref)}"][aria-expanded="true"]`).forEach(x => x.setAttribute('aria-expanded', 'false')); p.remove(); return; }
    const gitB = e.target.closest('[data-atif-git]');
    if (gitB) { e.preventDefault(); git?.(gitB.dataset.atifGit); return; }
    const b = e.target.closest('[data-ref]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const ref = b.dataset.ref;
    // Panelin yeri: açılır başlıktaysa kutunun içinde başlığın altı; liste satırındaysa satırın sonu; değilse paragrafın altı.
    const ozet = b.closest('summary');
    const satir = ozet ? null : b.closest('li, dd, td');
    const blok = ozet || satir ? null : b.closest('p, h2, h3, div') ?? b.parentElement;
    const mevcut = ozet ? ozet.nextElementSibling : satir ? satir.querySelector(':scope > .atif-panel') : blok.nextElementSibling;
    if (mevcut?.classList?.contains('atif-panel')) {
      const ayni = mevcut.dataset.ref === ref; mevcut.remove();
      (ozet ?? satir ?? blok).querySelectorAll('[data-ref][aria-expanded="true"]').forEach(x => x.setAttribute('aria-expanded', 'false'));
      if (ayni) return;
    }
    if (ozet) ozet.parentElement.open = true;
    const i = bilgi(ref) ?? { baslik: ref };
    const panel = document.createElement('div');
    panel.className = 'atif-panel'; panel.dataset.ref = ref; panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', i.baslik);
    panel.innerHTML = `<div class="atif-baslik"><strong>${esc(i.baslik)}</strong><button type="button" class="atif-kapat" data-atif-kapat aria-label="Kapat">×</button></div><div class="atif-metin"><p class="muted">Madde metni yükleniyor…</p></div>`;
    if (ozet) ozet.insertAdjacentElement('afterend', panel); else if (satir) satir.append(panel); else blok.insertAdjacentElement('afterend', panel); b.setAttribute('aria-expanded', 'true');
    let r = null; try { r = await maddeMetni(ref); } catch { r = null; }
    if (!bilgi(ref) && r) { i.baslik = r.kaynak.ad + ' ' + ref.split(':')[1]; i.url = r.kaynak.url; panel.querySelector('.atif-baslik strong').textContent = i.baslik; }
    const resmi = r ? `<h4>Maddenin resmî metni</h4>${metinHtml(r)}`
      : i.ek ? i.ek
        : `<p class="muted">Bu kaynağın madde metni sitede yok${i.url ? `; <a href="${esc(i.url)}" target="_blank" rel="noopener">kaynağı açın</a>` : ''}.</p>`;
    panel.querySelector('.atif-metin').innerHTML = resmi
      + (i.ozet ? `<h4>Özet</h4><p>${esc(i.ozet)}</p>` : '')
      + (i.muayene ? `<div class="muayene"><strong>Muayenede nasıl uygulanır?</strong><p>${esc(i.muayene)}</p></div>` : '')
      + `<p class="atif-alt">${[i.url ? `<a href="${esc(i.url)}" target="_blank" rel="noopener">Resmî kaynağı aç</a>` : '', git ? `<button type="button" class="link-button" data-atif-git="${esc(ref)}">Mevzuat sekmesinde göster</button>` : ''].filter(Boolean).join(' · ')}</p>`;
  }, true);
}

/** Mevzuat sekmesindeki madde kutusuna “Maddenin resmî metni” bölümü: kutu açılınca yüklenir. */
export function resmiMetinKutusu(ref) {
  return metinAnahtari(ref) ? `<details class="resmi-metin" data-resmi="${esc(ref)}"><summary>Maddenin resmî metni</summary><p class="muted">Yükleniyor…</p></details>` : '';
}
if (typeof document !== 'undefined') document.addEventListener('toggle', async e => {
  const d = e.target; if (!(d instanceof HTMLDetailsElement) || !d.open || !d.dataset.resmi || d.dataset.yuklendi) return;
  d.dataset.yuklendi = '1';
  const r = await maddeMetni(d.dataset.resmi).catch(() => null);
  d.querySelector('p.muted')?.replaceWith(Object.assign(document.createElement('div'), { innerHTML: r ? metinHtml(r) : '<p class="muted">Metin bulunamadı.</p>' }));
}, true);
