import { test, expect } from './ortak.js';

test('Yolculuk sahnesi çizilir, tam ekranda taşıt seçilir, Escape ile kapanır', async ({ page }) => {
  const hata = []; page.on('pageerror', e => hata.push(e.message));
  await page.goto('/');
  const sahne = page.locator('#yolculuk');
  await expect(sahne).toHaveClass(/canli/, { timeout: 15000 });
  // Boş tuval birkaç KB'lık düz bir resim olurdu; çizilmiş sahne çok daha büyüktür.
  await expect.poll(async () => (await sahne.locator('canvas').screenshot()).length, { timeout: 10000 }).toBeGreaterThan(40000);
  await expect(sahne.getByRole('group', { name: 'Taşıt seç' })).toBeHidden();
  await sahne.getByRole('button', { name: 'Tam ekran aç' }).click();
  await expect(sahne).toHaveClass(/tam/);
  await expect(page.locator('#uygulama-araclari')).toHaveJSProperty('inert', true);
  await sahne.getByRole('button', { name: 'Gemi' }).click();
  await expect(sahne.getByRole('button', { name: 'Gemi' })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(sahne).not.toHaveClass(/tam/);
  await expect(sahne.getByRole('button', { name: 'Tam ekran aç' })).toBeFocused();
  await expect(page.locator('#uygulama-araclari')).toHaveJSProperty('inert', false);
  expect(hata).toEqual([]);
});

test('Hareketi azalt açıkken yolculuk sahnesi yüklenmez, durağan resim kalır', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const istek = []; page.on('request', r => istek.push(r.url()));
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  await expect(page.locator('#yolculuk canvas')).toHaveCount(0);
  await expect(page.locator('#yolculuk > img')).toBeVisible();
  await expect(page.locator('#yolculuk .yol-tus')).toBeHidden();
  expect(istek.some(u => u.includes('yolculuk.js'))).toBeFalsy();
});

test('Telefonda çalışma yerlerinin altı kartı da ilk ekranda kalır', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  await expect(page.locator('.hero + .arac-cevrimdisi')).toBeVisible();   // sonradan eklenen kutu da yer kaplar
  const son = await page.locator('.mua-grup > summary').boundingBox(), alt = await page.locator('.mobile-nav').boundingBox();
  expect(son.y + son.height).toBeLessThanOrEqual(alt.y);
  expect(await page.locator('#workspace').evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
});
