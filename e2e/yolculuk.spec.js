import { test, expect } from './ortak.js';

const sahneAcik = page => page.addInitScript(() => { delete window.sahneKapali; });

for (const tema of ['light', 'dark']) test('Ana sayfaya her gelişte sahne oynar, dokununca normal sayfaya döner: ' + tema, async ({ page }) => {
  test.setTimeout(90_000);
  const hata = []; page.on('pageerror', e => hata.push(e.message)); page.on('console', m => { if (m.type() === 'warning' && /Sahne/.test(m.text())) hata.push(m.text()); });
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
  await page.reload();   // aynı gün ikinci geliş
  await expect(sahne.locator('canvas')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sahne).toHaveCount(0, { timeout: 20000 });
  expect(hata).toEqual([]);
});

test('Bölüme geçerken uçak geçer, geri dönünce örtü kalmaz', async ({ page }) => {
  await sahneAcik(page);
  await page.goto('/mevzuat/');
  await page.waitForLoadState('networkidle');
  await page.locator('a[href="../akademi/"]:visible').first().click({ noWaitAfter: true });
  await expect(page.locator('.gecis-ucak')).toBeAttached({ timeout: 2000 });
  await expect(page).toHaveURL(/\/akademi\/$/);
  await expect(page.locator('.gecis')).toHaveCount(0);
  await expect(page.locator('main')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/mevzuat\/$/);
  await expect(page.locator('.gecis')).toHaveCount(0);
});

test('Hareketi azalt açıkken sahne ve uçak yüklenmez', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await sahneAcik(page);
  const istek = []; page.on('request', r => istek.push(r.url()));
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await expect(page.locator('.yolculuk')).toHaveCount(0);
  await page.locator('a[href="./mevzuat/"]:visible').first().click();
  await expect(page).toHaveURL(/mevzuat/);
  expect(istek.some(u => /yolculuk|gecis-ucagi/.test(u))).toBeFalsy();
});
