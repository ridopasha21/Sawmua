const ilkYer = location.hash;   // sayfaların sekme kodu tanımadığı adresi silmeden önce okunur
// Only the non-sensitive theme setting is persisted. No case data leaves the page.
const themeButton = document.querySelector('[data-theme-toggle]');
const savedKey = 'saw-gumruk-theme';
const system = matchMedia('(prefers-color-scheme: dark)');
let choice;
try { choice = localStorage.getItem(savedKey); } catch {}
function update() {
  const theme = ['dark','light'].includes(choice) ? choice : (system.matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  if (themeButton) {
    const label = theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç';
    themeButton.setAttribute('aria-label', label);
    themeButton.title = label;
    themeButton.querySelector('[data-theme-text]').textContent = theme === 'dark' ? 'Açık tema' : 'Koyu tema';
  }
}
system.addEventListener('change', update);
themeButton?.addEventListener('click', () => {
  choice = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(savedKey, choice); } catch {}
  update();
});
update();

// Ortak dijital kimliğin tarayıcı sekmesi simgesi; mevcut sayfa simgesi korunur.
if (!document.querySelector('link[rel~="icon"]')) {
  const ikon = document.createElement('link');
  ikon.rel = 'icon'; ikon.type = 'image/svg+xml';
  ikon.href = new URL('./assets/marka/favicon.svg', import.meta.url).href;
  document.head.append(ikon);
}

// İki rehber aynı sayfayı paylaşır; etkin bağlantıyı sorgu parametresi belirler.
const rehberMenu = document.querySelectorAll('[data-rehber-nav]');
if (rehberMenu.length) {
  const mod = new URLSearchParams(location.search).get('mod') === 'transit' ? 'transit' : 'ihracat';
  for (const link of rehberMenu) {
    if (link.dataset.rehberNav === mod) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

// Telefonda alt menü beş düğmedir; diğer modüller “Tümü” ile açılır. Betik çalışmazsa bütün bağlantılar görünür kalır.
const mobil = document.querySelector('.mobile-nav');
if (mobil) {
  const sayfa = mobil.querySelector('[aria-current=page]');
  const ana = [...mobil.querySelectorAll('a')].filter(a => /(^\.\.?\/$)|(hesap|kart|kemt)\/$/.test(a.getAttribute('href')));
  // Açık sayfa ikincil modüllerdense Araştırma’nın yerini alır; kullanıcı nerede olduğunu görür.
  if (sayfa && !ana.includes(sayfa)) ana.splice(ana.findIndex(a => /kart\/$/.test(a.getAttribute('href'))), 1, sayfa);
  for (const a of mobil.querySelectorAll('a')) a.classList.toggle('ikincil', !ana.includes(a));
  const dugme = Object.assign(document.createElement('button'), { type: 'button', className: 'mobil-menu', textContent: 'Tümü' });
  const ac = acik => { mobil.classList.toggle('acik', acik); mobil.classList.toggle('kisa', !acik); dugme.setAttribute('aria-expanded', String(acik)); dugme.textContent = acik ? 'Kapat' : 'Tümü'; };
  dugme.addEventListener('click', () => ac(!mobil.classList.contains('acik')));
  document.addEventListener('pointerdown', e => { if (!mobil.contains(e.target)) ac(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && mobil.classList.contains('acik')) { ac(false); dugme.focus(); } });
  mobil.append(dugme); ac(false);
}

// Her sayfanın altında aynı hata bildirme bölümü durur. Site hiçbir şey göndermez; bağlantı kullanıcının kendi e-posta uygulamasını açar.
const HATA_ADRESI = 'rdeucalion@gmail.com';
const anaAlan = document.querySelector('main');
if (anaAlan) {
  const yap = (ad, ozellik, ...cocuk) => { const o = Object.assign(document.createElement(ad), ozellik); o.append(...cocuk); return o; };
  const sayfaAdi = document.title.split(/\s[|·–—-]\s/).find(p => !/^sawmua$/i.test(p.trim())) || document.title;
  const posta = `mailto:${HATA_ADRESI}?subject=${encodeURIComponent('SAWMUA hata bildirimi: ' + sayfaAdi.trim())}`;
  const durum = yap('span', { className: 'hata-durum' });
  durum.setAttribute('role', 'status');
  const kopya = yap('button', { type: 'button', className: 'hata-kopya', textContent: 'Adresi kopyala' });
  kopya.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(HATA_ADRESI); durum.textContent = 'Adres kopyalandı.'; }
    catch { durum.textContent = 'Kopyalanamadı; adresi elle seçebilirsin.'; }
  });
  const bolum = yap('section', { className: 'hata-bildirme no-print' },
    yap('h2', { id: 'hata-bildirme-baslik', textContent: 'Gözüne bir hata mı takıldı?' }),
    yap('p', {}, 'Bu site, onu kullananların dikkatiyle daha doğru hâle geliyor. Yanlış bir oran, açılmayan bir bağlantı ya da eksik bir bilgi gördüysen ',
      yap('a', { href: posta, textContent: HATA_ADRESI }), ' adresine yazman yeterli. Hangi sayfada ne gördüğünü kısaca anlat; gerisini birlikte düzeltelim.'),
    yap('p', { className: 'hata-not', textContent: 'Lütfen kişi bilgisi, beyanname numarası veya kurum içi belge ekleme.' }),
    yap('div', { className: 'hata-dugmeler' }, kopya, durum));
  bolum.setAttribute('aria-labelledby', 'hata-bildirme-baslik');
  const altNot = [...anaAlan.children].find(o => o.matches('footer.footer'));
  if (altNot) altNot.before(bolum); else anaAlan.append(bolum);
}

// Akademi ve Sörf kendi çevrimdışı ekranını yönetir. Diğer ekranlarda ortak isteğe bağlı paket.
const yolOffline = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).slice(-1)[0];
if (!['akademi', 'sorf'].includes(yolOffline)) {
  import('./modules/cevrimdisi-ekran.js').then(m => m.offlineKontrol()).catch(() => {});
}

// Bölümler arası geçiş ve animasyon tercihi (modules/animasyon.js).
import('./modules/gecis.js').catch(() => {});

// Adresle gelinen yer kapalı bir sekmede ya da bölümdeyse açılır (modules/yer-ac.js).
const yereGit = (hash, zorla) => { if (hash.length > 1) import('./modules/yer-ac.js').then(m => m.yerAc(hash, zorla)).catch(() => {}); };
yereGit(ilkYer, true);
addEventListener('hashchange', e => yereGit(new URL(e.newURL).hash));
addEventListener('yer-ac', e => yereGit(e.detail, true));

// Site araması: ana sayfada en üstteki alan, diğer sayfalarda üst satırdaki “Ara” düğmesi. Arama kodu ve listeleri ancak kullanılınca iner.
const aramaFormu = document.querySelector('form.site-arama');
const aramaYukle = () => {
  if (!document.querySelector('link[href$="modules/site-arama.css"]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('./modules/site-arama.css', import.meta.url).href }));
  return import('./modules/site-arama-ekran.js');
};
let aramaAc;
if (aramaFormu) {
  const alan = aramaFormu.querySelector('input'); let kuruldu;
  const kur = () => { kuruldu ??= aramaYukle().then(m => m.aramaKur(aramaFormu)).catch(() => { kuruldu = null; }); };
  alan.addEventListener('focus', kur); alan.addEventListener('input', kur); if (alan.value || document.activeElement === alan) kur();
  aramaAc = () => { alan.scrollIntoView({ block: 'center' }); alan.focus(); alan.select(); };
} else if (themeButton) {
  const dugme = Object.assign(document.createElement('button'), { type: 'button', className: 'ara-ac', title: 'Sitede ara (Ctrl K)' });
  dugme.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><span>Ara</span>';
  dugme.setAttribute('aria-label', 'Sitede ara'); dugme.setAttribute('aria-haspopup', 'dialog');
  aramaAc = () => aramaYukle().then(m => m.pencereAc()).catch(() => { location.href = new URL('./', import.meta.url); });
  dugme.addEventListener('click', aramaAc);
  themeButton.before(dugme);
}
if (aramaAc) document.addEventListener('keydown', e => {
  const yaziyor = e.target.closest?.('input,select,textarea,[contenteditable]'), k = (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k';
  if (!(k || (e.key === '/' && !yaziyor && !e.ctrlKey && !e.metaKey && !e.altKey)) || document.querySelector('dialog[open]')) return;
  e.preventDefault(); aramaAc();
});
