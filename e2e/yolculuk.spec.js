import { test, expect } from './ortak.js';

// Sayfa geçişini tarayıcı kendisi iptal edebilir (yeni sayfanın stili geç geldiyse); geçiş oynamadan sayfa açılır, sitenin hatası değildir.
const hataTopla = page => { const l = []; page.on('pageerror', e => { if (!/^(Transition was|ViewTransition)/.test(e.message)) l.push(e.message); }); return l; };
const sahneAcik = page => page.addInitScript(() => { delete window.sahneKapali; });

for (const tema of ['light', 'dark']) test('Siteye ilk girişte sahne oynar, dokununca normal sayfaya döner: ' + tema, async ({ page }) => {
  test.setTimeout(90_000);
  const hata = hataTopla(page); page.on('console', m => { if (m.type() === 'warning' && /Sahne/.test(m.text())) hata.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema });
  await page.setViewportSize({ width: 390, height: 664 });
  await sahneAcik(page);
  await page.goto('/');
  const sahne = page.locator('.yolculuk');
  await expect(sahne.locator('canvas')).toBeVisible();
  // Boş tuval birkaç KB'lık düz bir resim olurdu; çizilmiş sahne çok daha büyüktür.
  await expect.poll(async () => (await sahne.locator('canvas').screenshot()).length, { timeout: 10000 }).toBeGreaterThan(40000);
  await sahne.locator('canvas').click({ position: { x: 190, y: 200 } });
  await expect(sahne).toHaveCount(0, { timeout: 20000 });
  await expect(page.locator('html')).not.toHaveClass(/acilis/);
  await expect(page.getByRole('heading', { name: 'Gümrük Asistanı' })).toBeVisible();
  expect(await page.evaluate(() => [scrollY, document.documentElement.scrollWidth <= innerWidth])).toEqual([0, true]);
  // Site içinden ana sayfaya dönünce açılış değil, bölüm geçişi oynar.
  await page.locator('a[href="./hesap/"]:visible').first().click();
  await expect(page).toHaveURL(/\/hesap\/$/);
  await page.locator('a[href="../"]:visible').first().click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await page.waitForTimeout(600);
  await expect(sahne).toHaveCount(0);
  expect(hata).toEqual([]);
});

for (const [bolum, parca] of [['akademi', '.gecis-dunya'], ['kart', '.gecis-tarama']]) test('Bölüme geçerken ' + parca + ' oynar, geri dönünce örtü kalmaz', async ({ page }) => {
  const hata = hataTopla(page);
  await sahneAcik(page);
  await page.goto('/mevzuat/');
  await page.waitForLoadState('networkidle');
  await page.locator(`a[href="../${bolum}/"]:visible`).first().click({ noWaitAfter: true });
  await expect(page.locator(parca)).toBeAttached({ timeout: 2000 });
  await expect(page).toHaveURL(new RegExp(`/${bolum}/$`));
  await expect(page.locator('.gecis')).toHaveCount(0);
  await expect(page.locator('main')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/mevzuat\/$/);
  await expect(page.locator('.gecis')).toHaveCount(0);
  expect(hata).toEqual([]);
});

for (const tekSayfa of [false, true]) test('Telefonda bölüm geçişi kesilmeden görünür' + (tekSayfa ? ' (sayfa geçişi olmayan tarayıcı)' : ''), async ({ page }) => {
  test.setTimeout(60_000);
  const hata = hataTopla(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await sahneAcik(page);
  if (tekSayfa) await page.addInitScript(() => { delete window.CSSViewTransitionRule; });
  const yarilar = []; page.on('console', m => { if (m.text().startsWith('GECIS ')) yarilar.push(m.text().slice(6)); });   // yeni sayfada oynayan yarı
  await page.addInitScript(() => addEventListener('pagereveal', e => e.viewTransition?.ready.then(() => console.log('GECIS ' + document.getAnimations().map(a => a.animationName).filter(a => /^gecis/.test(a)).sort().join()), () => {})));
  await page.goto('/mevzuat/');
  await page.waitForLoadState('networkidle');
  // Eski sayfada geçişin süresi, çekicinin önü ve arkasıyla ekranda kaldığı süre (ms), dünyada parlak nokta sayısı
  const olc = () => page.evaluate(() => {
    let bas = 0, ilk = 0, sayildi = false; sessionStorage.clear();
    const bak = t => {
      const d = document.querySelector('.gecis-dunya,.gecis-tarama'), r = document.querySelector('.gecis-yari-tir img')?.getBoundingClientRect();
      if (d) { bas ||= t; sessionStorage.sure = t - bas; if (document.querySelector('.gecis-cikis')) sessionStorage.cikis = 1; }
      if (r?.width && r.left >= 0 && r.right <= innerWidth) { ilk ||= t; sessionStorage.cekici = t - ilk; }
      if (d?.matches('canvas') && t - bas > 900 && !sayildi) { sayildi = true; const v = d.getContext('2d').getImageData(0, 0, d.width, d.height).data; let n = 0, altin = 0; for (let i = 0; i < v.length; i += 4) { if (v[i + 1] > 150) n++; if (v[i] > 180 && v[i + 2] < 140) altin++; } sessionStorage.parlak = n; sessionStorage.altin = altin; }
      requestAnimationFrame(bak);
    };
    requestAnimationFrame(bak);
  }), oku = () => page.evaluate(() => Object.fromEntries(Object.entries(sessionStorage).map(([k, v]) => [k, Number(v)])));
  await olc();
  await page.evaluate(() => document.querySelector('a[href="../akademi/"]').click());
  await expect(page).toHaveURL(/\/akademi\/$/);
  await expect(page.locator('.gecis')).toHaveCount(0);
  const dunya = await oku();
  expect(dunya.sure).toBeGreaterThan(1800); expect(dunya.parlak).toBeGreaterThan(2000); expect(dunya.altin).toBeGreaterThan(600); expect(dunya.cikis).toBe(tekSayfa ? 1 : undefined);
  await page.waitForLoadState('networkidle');
  await olc();
  await page.evaluate(() => document.querySelector('a[href="../kart/"]').click());
  await expect(page).toHaveURL(/\/kart\/$/);
  await expect(page.locator('.gecis')).toHaveCount(0);
  const kart = await oku();
  if (!tekSayfa) expect(yarilar).toEqual(['gecis-dunya,gecis-uzay,gecis-uzay', 'gecis-ac,gecis-tarama']);
  expect(kart.cekici).toBeGreaterThan(500); expect(kart.cikis).toBe(tekSayfa ? 1 : undefined);
  expect(hata).toEqual([]);
});

test('Animasyonlar kapatılınca açılış ve geçiş oynamaz, tercih kalır; açılınca sahne oynar', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 360, height: 740 });
  await sahneAcik(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Animasyonları kapat', exact: true }).click();
  await expect(page.locator('.yolculuk')).toHaveCount(0, { timeout: 10000 });
  const tus = page.getByRole('switch', { name: 'Animasyon' });
  await expect(tus).toHaveAttribute('aria-checked', 'false');
  await page.reload();
  await page.waitForTimeout(600);
  await expect(page.locator('.yolculuk')).toHaveCount(0);
  await expect(tus).toHaveAttribute('aria-checked', 'false');
  await page.locator('a[href="./hesap/"]:visible').first().click({ noWaitAfter: true });
  await expect(page.locator('.gecis')).toHaveCount(0);
  await expect(page).toHaveURL(/hesap/);
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await tus.click();
  await expect(tus).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.yolculuk canvas')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.yolculuk')).toHaveCount(0, { timeout: 20000 });
});

test('Hareketi azalt açıkken sahne ve geçiş yüklenmez, anahtarla açılır', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await sahneAcik(page);
  const istek = []; page.on('request', r => istek.push(r.url()));
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await expect(page.locator('.yolculuk')).toHaveCount(0);
  await page.locator('a[href="./mevzuat/"]:visible').first().click();
  await expect(page).toHaveURL(/mevzuat/);
  expect(istek.some(u => /yolculuk|gecis-(ucak|tir|rontgen|dunya)/.test(u))).toBeFalsy();
  await page.goto('/');
  const tus = page.getByRole('switch', { name: 'Animasyon' });
  await expect(tus).toHaveAttribute('aria-checked', 'false');
  await tus.click();
  await expect(tus).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.yolculuk canvas')).toBeVisible();
});

test('Telefonda, paylaşılan bağlantıdan ve yenileyince de açılış dokunmadan başlar', async ({ browser }) => {
  const baglam = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), page = await baglam.newPage();
  await page.goto('/?utm_source=paylasim');
  await expect(page.locator('.yolculuk canvas')).toBeVisible();
  // İki küçük düğme ortada; dokunma alanı görünen boydan geniş.
  const [a, b] = await page.locator('.yolculuk-tuslar button').evaluateAll(l => l.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.height]; }));
  expect(Math.abs((a[0] + b[1]) / 2 - 195)).toBeLessThan(1.5); expect(Math.max(a[2], b[2])).toBeLessThan(25);
  expect(await page.evaluate(([x]) => document.elementFromPoint(x, document.querySelector('.yolculuk-tuslar button').getBoundingClientRect().top - 9)?.textContent, [(a[0] + a[1]) / 2])).toBe('Animasyonları kapat');
  // Çerçevesiz ve zeminsiz: göz düğmeye değil sahneye gider.
  await expect(page.locator('.yolculuk-tuslar button').first()).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('.yolculuk-tuslar button').first()).toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)');
  await page.reload();
  await expect(page.locator('.yolculuk canvas')).toBeVisible();
  await baglam.close();
});
