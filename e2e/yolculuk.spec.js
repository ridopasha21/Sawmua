import { test, expect } from './ortak.js';

const ilkGiris = page => page.addInitScript(() => { if (!sessionStorage.getItem('acildi')) { localStorage.removeItem('sawmua-acilis'); sessionStorage.setItem('acildi', '1'); } else localStorage.setItem('sawmua-acilis', '2026-12-22'); });

for (const tema of ['light', 'dark']) test('Günün ilk girişinde sahne oynar, geçilince normal ana sayfaya döner: ' + tema, async ({ page }) => {
  const hata = []; page.on('pageerror', e => hata.push(e.message)); page.on('console', m => { if (m.type() === 'warning' && /Sahne/.test(m.text())) hata.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema });
  await page.setViewportSize({ width: 390, height: 664 });
  await ilkGiris(page);
  await page.goto('/');
  const sahne = page.locator('.yolculuk');
  await expect(sahne.locator('canvas')).toBeVisible();
  // Boş tuval birkaç KB'lık düz bir resim olurdu; çizilmiş sahne çok daha büyüktür.
  await expect.poll(async () => (await sahne.locator('canvas').screenshot()).length, { timeout: 10000 }).toBeGreaterThan(40000);
  await page.keyboard.press('Escape');
  await expect(sahne).toHaveCount(0, { timeout: 20000 });
  await expect(page.locator('html')).not.toHaveClass(/acilis/);
  await expect(page.getByRole('heading', { name: 'Gümrük Asistanı' })).toBeVisible();
  expect(await page.evaluate(() => [scrollY, document.documentElement.scrollWidth <= innerWidth])).toEqual([0, true]);
  await page.reload();   // aynı gün ikinci giriş
  await page.waitForTimeout(600);
  await expect(sahne).toHaveCount(0);
  await page.getByRole('link', { name: 'Mevzuat', exact: false }).first().click();
  await expect(page).toHaveURL(/mevzuat/);
  expect(hata).toEqual([]);
});

test('Başlıktaki düğme sahneyi yeniden oynatır, Geç düğmesi kapatır', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Açılış animasyonunu oynat' }).click();
  await page.getByRole('button', { name: 'Açılış animasyonunu geç' }).click();
  await expect(page.locator('.yolculuk')).toHaveCount(0, { timeout: 20000 });
});

test('Hareketi azalt açıkken açılış sahnesi yüklenmez', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ilkGiris(page);
  const istek = []; page.on('request', r => istek.push(r.url()));
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await expect(page.locator('.yolculuk')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Açılış animasyonunu oynat' })).toBeHidden();
  expect(istek.some(u => u.includes('yolculuk.js'))).toBeFalsy();
});
