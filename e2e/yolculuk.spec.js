import { BUGUN, test, expect as temel } from './ortak.js';
const expect = temel.configure({ timeout: 25_000 });   // geçiş birkaç saniye sürer

// Sayfa geçişini tarayıcı kendisi iptal edebilir (yeni sayfanın stili geç geldiyse); geçiş oynamadan sayfa açılır, sitenin hatası değildir.
const hataTopla = page => { const l = []; page.on('pageerror', e => { if (!/^(Transition was|ViewTransition)/.test(e.message)) l.push(e.message); }); return l; };
const sahneAcik = page => page.addInitScript(() => { delete window.sahneKapali; });
// Site yavaş cihazda sahneyi bilerek atlar ya da erken bitirir (gecis.js: BEKLE, anasayfa-yolculuk.js: yavas). Test makinesi yavaşken sınanan bu olmasın diye sayfanın saati durdurulur: sahne hazırlanırken süre işlemez.
async function saatiDurdur(page) { const an = new Date(BUGUN + 'T12:00:00+03:00'); await page.clock.setFixedTime(an); await page.clock.pauseAt(an); }
/** Bölüm bağlantısına dokunur; sahne ekrana gelince saat yeniden işler. */
async function gecir(page, dokun, parca = '.gecis canvas') {
  await saatiDurdur(page);
  await dokun();
  await expect(page.locator(parca)).toBeAttached();
  await page.clock.resume();
}

for (const tema of ['light', 'dark']) test('Siteye ilk girişte sahne oynar, dokununca normal sayfaya döner: ' + tema, async ({ page }) => {
  test.setTimeout(90_000);
  const hata = hataTopla(page); page.on('console', m => { if (m.type() === 'warning' && /Sahne/.test(m.text())) hata.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema });
  await page.setViewportSize({ width: 390, height: 664 });
  await sahneAcik(page);
  await saatiDurdur(page);
  await page.goto('/');
  const sahne = page.locator('.yolculuk');
  await expect(sahne.locator('canvas')).toBeVisible();
  // Boş tuval birkaç KB'lık düz bir resim olurdu; çizilmiş sahne çok daha büyüktür.
  await expect.poll(async () => { await page.clock.runFor(200); return (await sahne.locator('canvas').screenshot()).length; }).toBeGreaterThan(40000);
  await expect(sahne).not.toHaveClass(/donuyor/);
  await sahne.locator('canvas').click({ position: { x: 190, y: 200 } });
  await expect(sahne).toHaveClass(/donuyor/);   // sayfaya kendiliğinden değil, dokunulduğu için döner
  await page.clock.resume();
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
  test.setTimeout(60_000);
  const hata = hataTopla(page);
  await sahneAcik(page);
  await page.goto('/mevzuat/');
  await page.waitForLoadState('networkidle');
  await gecir(page, () => page.locator(`a[href="../${bolum}/"]:visible`).first().click({ noWaitAfter: true }), parca);
  await expect(page).toHaveURL(new RegExp(`/${bolum}/$`));
  await expect(page.locator('.gecis')).toHaveCount(0);
  await expect(page.locator('main')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/mevzuat\/$/);
  await expect(page.locator('.gecis')).toHaveCount(0);
  expect(hata).toEqual([]);
});

for (const tekSayfa of [false, true]) test('Telefonda bölüm geçişi kesilmeden görünür' + (tekSayfa ? ' (sayfa geçişi olmayan tarayıcı)' : ''), async ({ page }) => {
  test.setTimeout(90_000);
  const hata = hataTopla(page); page.on('console', m => { if (m.type() === 'error' && /Sahne|WebGL/.test(m.text())) hata.push(m.text()); });
  await page.setViewportSize({ width: 390, height: 844 });
  await sahneAcik(page);
  if (tekSayfa) await page.addInitScript(() => { delete window.CSSViewTransitionRule; });
  const yarilar = []; page.on('console', m => { if (m.text().startsWith('GECIS ')) yarilar.push(m.text().slice(6)); });   // yeni sayfada oynayan yarı
  await page.addInitScript(() => addEventListener('pagereveal', e => e.viewTransition?.ready.then(() => console.log('GECIS ' + document.getAnimations().map(a => a.animationName).filter(a => /^gecis/.test(a)).sort().join()), () => {})));
  await page.goto('/mevzuat/');
  await page.waitForLoadState('networkidle');
  // Eski sayfada sahnenin süresi (ms) ve ilerledikçe renkleri: kara ışığı, altın, röntgenin mavisi (nokta sayısı)
  const olc = () => page.evaluate(() => {
    let bas = 0, son = 0; sessionStorage.clear();
    const bak = t => {
      const d = document.querySelector('.gecis canvas');
      if (d) {
        bas ||= t; sessionStorage.sure = t - bas; if (document.querySelector('.gecis-cikis')) sessionStorage.cikis = 1;
        if (t - son > 700 && !sessionStorage.cikis) {
          son = t; const k = Object.assign(document.createElement('canvas'), { width: 390, height: 844 }), c = k.getContext('2d'); c.drawImage(d, 0, 0, 390, 844); const v = c.getImageData(0, 0, 390, 844).data, n = { parlak: 0, altin: 0, mavi: 0 };
          for (let i = 0; i < v.length; i += 4) { if (v[i + 1] > 110) n.parlak++; if (v[i] > 110 && v[i + 2] < v[i] * .55) n.altin++; if (v[i + 2] > 70 && v[i] < v[i + 2] * .45) n.mavi++; }
          for (const ad in n) sessionStorage[ad] = Math.max(sessionStorage[ad] || 0, n[ad]);
        }
      }
      requestAnimationFrame(bak);
    };
    requestAnimationFrame(bak);
  }), oku = () => page.evaluate(() => Object.fromEntries(Object.entries(sessionStorage).map(([k, v]) => [k, Number(v)])));
  await olc();
  await gecir(page, () => page.evaluate(() => document.querySelector('a[href="../akademi/"]').click()));
  await expect(page).toHaveURL(/\/akademi\/$/);
  await expect(page.locator('.gecis')).toHaveCount(0);
  const dunya = await oku();
  expect(dunya.sure).toBeGreaterThan(8500); expect(dunya.parlak).toBeGreaterThan(2000); expect(dunya.altin).toBeGreaterThan(300); expect(dunya.cikis).toBe(tekSayfa ? 1 : undefined);
  await page.waitForLoadState('networkidle');
  await olc();
  await gecir(page, () => page.evaluate(() => document.querySelector('a[href="../kart/"]').click()));
  await expect(page).toHaveURL(/\/kart\/$/);
  await expect(page.locator('.gecis')).toHaveCount(0);
  const kart = await oku();
  if (!tekSayfa) expect(yarilar).toEqual(['gecis-dunya,gecis-uzay,gecis-uzay', 'gecis-ac,gecis-ac']);
  expect(kart.sure).toBeGreaterThan(4000); expect(kart.altin).toBeGreaterThan(1500); expect(kart.mavi).toBeGreaterThan(3000); expect(kart.cikis).toBe(tekSayfa ? 1 : undefined);
  expect(hata).toEqual([]);
});

test('Bir ziyarette tam sahne ilk geçişte, kısası sonrakilerde oynar', async ({ page }) => {
  test.setTimeout(90_000);
  await sahneAcik(page);
  const gec = async bolum => {
    await page.waitForLoadState('networkidle');
    await gecir(page, () => page.evaluate(b => { const bak = t => { if (document.querySelector('.gecis canvas')) { const bas = Number(sessionStorage.bas ||= t); sessionStorage.gecen = t - bas; } requestAnimationFrame(bak); }; delete sessionStorage.bas; requestAnimationFrame(bak); document.querySelector(`a[href="../${b}/"]`).click(); }, bolum));
    await expect(page).toHaveURL(new RegExp(`/${bolum}/$`));
    return page.evaluate(() => Number(sessionStorage.gecen));
  };
  await page.goto('/mevzuat/');
  const ilk = await gec('akademi'), sonraki = await gec('mevzuat');
  expect(ilk).toBeGreaterThan(8500); expect(sonraki).toBeGreaterThan(3500); expect(sonraki).toBeLessThan(ilk - 2500);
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
  expect(istek.some(u => /yolculuk|gecis-(ucak|rontgen|dunya)/.test(u))).toBeFalsy();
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
