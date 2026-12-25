import { PROFILLER, KARARLAR, KONTROL_TARIHI } from '../data/hukuki-guvence.js';
import { profilBul, kontroller, degerlendir, belgeDenetle, kararKarsilastir } from '../modules/hukuki-guvence.js';

const byId = id => document.getElementById(id);
const make = (tag, text) => {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  return node;
};
const arr = value => Array.isArray(value) ? value : [];
const say = value => arr(value).length ? value.join(', ') : String(value ?? '').trim();
const byCase = new Map(KARARLAR.map(k => [k.id, k]));
const verified = k => k?.dogrulama === 'tam';
const trDate = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso ?? '') ? iso.split('-').reverse().join('.') : iso;
const fmt = k => k ? [k.mahkeme, k.daire, k.esas ? 'E. ' + k.esas : '', k.karar ? 'K. ' + k.karar : '', k.basvuru ? 'B. No ' + k.basvuru : ''].filter(Boolean).join(' · ') : '';
const appendOptions = (select, entries) => {
  for (const [value, label] of entries) {
    const opt = make('option', label);
    opt.value = value;
    select.append(opt);
  }
};
const link = (url, title) => {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' || !u.hostname.endsWith('.gov.tr') || u.username || u.password) return null;
    const a = make('a', title);
    a.href = u.href;
    a.rel = 'noopener noreferrer';
    a.target = '_blank';
    return a;
  } catch {
    return null;
  }
};
const plain = (container, id, text) => {
  if (!arr(text).length) return;
  const block = make('div');
  block.append(make('h4', id));
  const list = make('ul');
  for (const x of text) list.append(make('li', [x.ad, x.not].filter(Boolean).join(' · ')));
  block.append(list);
  container.append(block);
};

const profil = byId('profil');
const date = byId('olay-tarihi');
const ictihat = byId('ictihat');
const answerLabels = [
  ['bilinmiyor', 'Bilinmiyor / doğrulanmadı'],
  ['evet', 'Karşılanıyor'],
  ['hayir', 'Karşılanmıyor'],
  ['risk', 'Tereddüt / risk var']
];
const resultLabels = {
  gri: 'Gri · Sonuç verilemedi',
  yesil: 'Yeşil · Temel kontroller karşılanıyor',
  turuncu: 'Turuncu · İnceleme gerekli',
  kirmizi: 'Kırmızı · Önemli eksiklik'
};
const answerEls = new Map();
function evaluate() {
  const yanitlar = Object.fromEntries([...answerEls].map(([id, elm]) => [id, elm.value]));
  const r = degerlendir({ profilId: profil.value, tarih: date.value, yanitlar, ictihat: ictihat.value });
  const status = byId('sonuc');
  status.dataset.durum = Object.hasOwn(resultLabels, r.durum) ? r.durum : 'gri';
  const summary = resultLabels[status.dataset.durum];
  if (byId('sonuc-ozet').textContent !== summary) byId('sonuc-ozet').textContent = summary;
  byId('sonuc-baslik').textContent = r.baslik || 'Hukuki denetim özeti';
  byId('sonuc-not').textContent = r.not || '';
  const surface = byId('sonuc-detay');
  surface.replaceChildren();
  plain(surface, 'İşleme engel olabilecek noktalar', r.engel);
  plain(surface, 'Eksik / doğrulanmamış kontroller', r.eksik);
  plain(surface, 'Risk veya tereddüt', r.risk);

  const file = byId('dosya-rapor');
  file.replaceChildren();
  file.append(make('p', summary + '. ' + (r.not || '')));
  plain(file, 'Önce ele alınacak önemli eksiklikler', r.engel);
  plain(file, 'Mevcut dosyada doğrulanacak hususlar', r.eksik);
  plain(file, 'İptal riski veya çelişki yönünden incelenecekler', r.risk);
  plain(file, 'Dosyada bulunduğu kullanıcı tarafından işaretlenen dayanaklar', r.ok);
  const tercih = profilBul(profil.value);
  plain(file, 'Olası itirazlar · somut dosyayla karşılaştır', arr(tercih.iptal).map(x => ({ ad:x.neden, not:x.not })));
  if (r.durum === 'kirmizi') file.append(make('p', 'İşlem zaten tesis edildiyse, yetkili birimle mevzuatın izin verdiği düzeltme, geri alma veya kaldırma yollarını incele. Mevcut delili ve ilk gerekçeyi koru; sonradan yeni olgu veya delil üretme.'));
  const n = make('p');
  n.append(make('strong', 'İlgili kararlar: '));
  for (const id of arr(tercih.emsaller)) {
    const k = byCase.get(id);
    const a = k && link(k.url, fmt(k) + (verified(k) ? '' : ' · Tam hüküm doğrulanmadı'));
    if (a) n.append(a, ' · ');
  }
  if (n.childNodes.length > 1) file.append(n);
}

function showCase(id) {
  byId('karar-ara').value = '';
  byId('karar-filtre').value = '';
  byId('profil-filtre').checked = false;
  drawCases();
  const target = byId('karar-' + id);
  if (!target) return;
  target.open = true;
  target.querySelector('summary').focus();
  target.scrollIntoView({ block: 'start' });
}

function updateProfile() {
  const p = profilBul(profil.value);
  byId('profil-kapsam').textContent = [p.madde, p.kapsam].filter(Boolean).join(' · ');
  const dayanak = byId('dayanak');
  dayanak.replaceChildren();
  for (const item of arr(p.dayanak)) {
    const li = make('li');
    li.append(link(item.url, item.ad) ?? make('span', item.ad));
    dayanak.append(li);
  }
  const checks = byId('kontrol-listesi');
  checks.replaceChildren();
  answerEls.clear();
  for (const rule of kontroller(p.id)) {
    const li = make('li');
    const label = make('label');
    label.append(make('span', rule.ad + (rule.kritik ? ' · Kritik' : '')));
    const select = make('select');
    appendOptions(select, answerLabels);
    select.addEventListener('change', evaluate);
    label.append(select);
    li.append(label);
    if (rule.not) {
      const remark = make('p', rule.not);
      remark.id = 'kontrol-aciklama-' + answerEls.size;
      select.setAttribute('aria-describedby', remark.id);
      li.append(remark);
    }
    checks.append(li);
    answerEls.set(rule.id, select);
  }

  const causes = byId('iptal-listesi');
  causes.replaceChildren();
  for (const issue of arr(p.iptal)) {
    const li = make('li');
    li.append(make('strong', issue.neden), make('p', issue.not));
    for (const id of arr(issue.kararlar)) {
      const k = byCase.get(id);
      if (!k) continue;
      const button = make('button', fmt(k) + (verified(k) ? '' : ' · Doğrulanmadı'));
      button.className = 'secondary';
      button.type = 'button';
      button.addEventListener('click', () => showCase(id));
      li.append(button);
    }
    causes.append(li);
  }
  if (!causes.firstChild) causes.append(make('li', 'Bu profil için ayrıntılı iptal nedeni kaydı yok. Genel kontrolleri tamamlayın ve resmî dayanağı inceleyin.'));
  ictihat.value = 'bilinmiyor';
  evaluate();
  drawCases();
}

function fold(t) {
  return String(t || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i');
}
function infoPairs(k) {
  return [
    ['Tür / yargılama aşaması', k.tur],
    ['Karar tarihi', trDate(k.tarih)],
    ['Uyuşmazlığın konusu', k.konu],
    ['Uygulanan mevzuat', k.mevzuat],
    ['İdarenin işlemi', k.islem],
    ['İtiraz / iddia', k.itiraz],
    ['Mahkemenin kendi değerlendirmesi', k.degerlendirme],
    ['Hüküm', k.hukum],
    ['Kesinleşme veya sonraki yargılama', k.sonrasi],
    ['Hukuki etkisi ve bağlayıcılığı', k.baglayicilik],
    ['Dosyada neyi farklı yapmalı?', k.ders],
    ['Somut olaya aktarımın sınırı', k.sinir]
  ];
}
function drawCases() {
  const terms = fold(byId('karar-ara').value).trim().split(/\s+/).filter(Boolean);
  const status = byId('karar-filtre').value;
  const currentIds = new Set(arr(profilBul(profil.value).emsaller));
  const isRestricted = byId('profil-filtre').checked;
  const selected = KARARLAR.filter(k => {
    if ((status && k.dogrulama !== status) || (isRestricted && !currentIds.has(k.id))) return false;
    const search = [fmt(k), k.konu, k.tur, say(k.mevzuat), ...arr(k.etiketler)];
    return terms.every(term => fold(search.join(' ')).includes(term));
  }).sort((a, b) => Number(verified(b)) - Number(verified(a)) || String(b.tarih ?? '').localeCompare(String(a.tarih ?? '')));
  byId('karar-sayisi').textContent = selected.length + ' kayıt · ' + selected.filter(verified).length + ' tam metin doğrulandı';
  const container = byId('kararlar');
  container.replaceChildren();
  for (const k of selected) {
    const card = make('details');
    card.className = 'case';
    card.id = 'karar-' + k.id;
    const badge = make('p', verified(k) ? 'Tam metin doğrulandı' : 'Tam metin doğrulanmadı');
    badge.className = 'badge';
    card.append(make('summary', fmt(k)), badge);
    if (verified(k)) {
      const dl = make('dl');
      for (const [key, value] of infoPairs(k)) {
        dl.append(make('dt', key), make('dd', say(value) || 'Doğrulanmadı'));
      }
      card.append(dl);
    } else {
      card.append(make('p', 'Bu künye yalnız araştırma kaydıdır. Mahkemenin değerlendirmesi, hüküm veya uygulama dersi çıkarılmadı.'));
    }
    const source = link(k.url, verified(k) ? 'Resmî karar kaynağı' : 'Resmî kaydı açmayı deneyin');
    if (source) card.append(source);
    container.append(card);
  }
  if (!selected.length) container.append(make('p', 'Bu filtrelerle eşleşen karar kaydı yok. Bu, ilgili içtihadın bulunmadığı anlamına gelmez.'));
}

function compare() {
  const a = byId('karar-a').value, b = byId('karar-b').value;
  const output = byId('karsilastirma');
  output.replaceChildren();
  if (!a || !b) return;
  if (a === b) {
    output.append(make('p', 'Karşılaştırmak için iki farklı karar seçin.'));
    return;
  }
  const rows = arr(kararKarsilastir(a, b));
  if (!rows.length) {
    output.append(make('p', 'Bu kararlar için karşılaştırma üretilemedi.'));
    return;
  }
  const dl = make('dl');
  dl.className = 'comparison';
  for (const row of rows) {
    dl.append(make('dt', row.ad), make('dd', '1. karar: ' + (say(row.sol) || 'Doğrulanmadı')), make('dd', '2. karar: ' + (say(row.sag) || 'Doğrulanmadı')));
  }
  output.append(dl);
}

const docSource = byId('belge-dosya'), docText = byId('belge-metin'), docStatus = byId('belge-durum');
const docReport = byId('belge-rapor'), docFacts = byId('belge-bulgular');
const LIMIT = 200000;
let readVersion = 0;
function hideReport() {
  docFacts.replaceChildren();
  docReport.hidden = true;
}
docSource.addEventListener('change', async () => {
  const chosen = docSource.files[0];
  const version = ++readVersion;
  hideReport();
  docText.value = '';
  docStatus.textContent = '';
  if (!chosen) return;
  if (!/\.txt$/i.test(chosen.name) || chosen.size > LIMIT) {
    docStatus.textContent = 'Yalnız 200 KB veya daha küçük .txt dosyası seçin.';
    docSource.value = '';
    return;
  }
  try {
    const buffer = await chosen.arrayBuffer();
    if (version !== readVersion) return;
    const value = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    if (value.includes('\0')) throw new Error('Dosya düz metin değil.');
    docText.value = value;
    docStatus.textContent = 'Metin cihazda okundu. Kişi ve dosya bilgileri çıkarılmışsa taramayı başlatın.';
  } catch {
    if (version !== readVersion) return;
    docSource.value = '';
    docStatus.textContent = 'Dosya UTF-8 düz metin olarak okunamadı. Anonimleştirilmiş metni yapıştırabilirsiniz.';
  }
});
docText.addEventListener('input', () => {
  ++readVersion;
  docSource.value = '';
  docStatus.textContent = '';
  hideReport();
});
byId('belge-tara').addEventListener('click', () => {
  hideReport();
  const value = docText.value.trim();
  if (!value || value.length > LIMIT) {
    docStatus.textContent = 'En fazla 200.000 karakterlik anonimleştirilmiş bir metin girin.';
    return;
  }
  for (const r of belgeDenetle(value)) {
    const li = make('li');
    li.append(make('strong', r.ad + ' · ' + (r.durum === 'iz-var' ? 'İz var' : 'İz bulunamadı')), make('p', r.not));
    docFacts.append(li);
  }
  docReport.hidden = false;
  docStatus.textContent = 'Tarama tamamlandı. Raporu dosyayla karşılaştırın.';
});
byId('belge-temizle').addEventListener('click', () => {
  ++readVersion;
  docText.value = docSource.value = '';
  hideReport();
  docStatus.textContent = 'Metin ve rapor temizlendi.';
});
window.addEventListener('pagehide', () => {
  ++readVersion;
  docText.value = docSource.value = '';
  docStatus.textContent = '';
  hideReport();
});

byId('kontrol-tarihi').textContent = 'Veri kaynaklarının kontrol tarihi: ' + trDate(KONTROL_TARIHI);
appendOptions(profil, PROFILLER.map(p => [p.id, p.baslik]));
const requested = new URLSearchParams(location.search).get('profil');
profil.value = profilBul(requested).id;
profil.addEventListener('change', updateProfile);
date.addEventListener('change', evaluate);
ictihat.addEventListener('change', evaluate);
byId('sifirla').addEventListener('click', () => {
  date.value = '';
  updateProfile();
});
byId('karar-ara').addEventListener('input', drawCases);
for (const id of ['karar-filtre', 'profil-filtre']) byId(id).addEventListener('change', drawCases);
for (const id of ['karar-a', 'karar-b']) {
  const select = byId(id);
  appendOptions(select, [['', 'Doğrulanmış karar seçin'], ...KARARLAR.filter(verified).map(k => [k.id, fmt(k)])]);
  select.addEventListener('change', compare);
}
updateProfile();
