// Adresteki yer (sayfa/#yer) kapalı bir sekmenin ya da açılır bölümün içindeyse onu açıp ekrana getirir. Sayfaların kendi sekme kodu değişmez.
const DENEME = 40, ARA = 100;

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
  el.scrollIntoView({ block: 'start' });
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
