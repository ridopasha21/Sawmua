// Adresteki yer (sayfa/#yer) kapalı bir sekmenin ya da açılır bölümün içindeyse onu açıp ekrana getirir. Sayfaların kendi sekme kodu değişmez.
const DENEME = 40, ARA = 100;

/** Yeri ekrana getirir: alanı ortaya, formu başlığıyla birlikte üste. Sayfanın üstü sonradan dolarsa kısa süre yeniden hizalar; kullanıcı kaydırınca bırakır. */
function getir(el) {
  let hedef = el; const block = el.matches('input,select,textarea') ? 'center' : 'start';
  if (el.matches('form')) {
    let b = el.previousElementSibling; while (b && !b.matches('h2,h3')) b = b.previousElementSibling;
    if (b && el.getBoundingClientRect().top - b.getBoundingClientRect().top < innerHeight * .5) hedef = b;
  }
  const dur = new AbortController(), kaydir = () => hedef.scrollIntoView({ block, behavior: 'instant' });
  for (const o of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(o, () => dur.abort(), { signal: dur.signal, passive: true });
  kaydir(); let kalan = 15;
  const sayac = setInterval(() => { if (dur.signal.aborted || !kalan--) { clearInterval(sayac); dur.abort(); } else kaydir(); }, ARA);
}

/** Yeri açar. false: henüz sayfada yok (sonradan çiziliyor olabilir). zorla: zaten açık olsa da ekrana getirir. */
function ac(id, zorla) {
  const sekme = document.getElementById('t-' + id);
  if (sekme?.matches('[role=tab]')) {
    const kapali = sekme.getAttribute('aria-selected') !== 'true';
    if (kapali) sekme.click();
    if ((kapali || zorla) && sekme.getBoundingClientRect().top > innerHeight * .4) sekme.scrollIntoView({ block: 'start' });
    return true;
  }
  const el = document.getElementById(id); if (!el) return false;
  if (!el.closest('main')) return true;
  let acildi = false;
  for (let p = el.closest('[role=tabpanel][hidden]'); p; p = p.parentElement?.closest('[role=tabpanel][hidden]')) {
    const t = document.querySelector(`[role=tab][aria-controls="${CSS.escape(p.id)}"]`) ?? document.getElementById(p.getAttribute('aria-labelledby')); if (!t) break;
    t.click(); acildi = true;
  }
  for (let d = el.closest('details'); d; d = d.parentElement?.closest('details')) if (!d.open) { d.open = true; acildi = true; }
  if (!acildi && !zorla) return true;
  if (location.hash !== '#' + id) history.replaceState(history.state, '', '#' + id);   // sekme kodu adresi kendi adına çevirmiş olabilir
  getir(el);
  const odak = el.matches('input,select,textarea,summary') ? el : el.matches('details') ? el.querySelector('summary') : null;
  odak?.focus({ preventScroll: true });
  return true;
}

export function yerAc(hash, zorla = false) {
  const id = decodeURIComponent(hash.slice(1));
  if (!/^[\w-]+$/.test(id) || id === 'workspace') return;
  let kalan = DENEME; const dene = () => { if (!ac(id, zorla) && --kalan) setTimeout(dene, ARA); };
  setTimeout(dene);
}
