import { test, expect } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

for (const width of [320, 1280]) {
  test(`Hakkında: fotoğraf ana sayfadan ayrıldı, ${width}px genişlikte gezilebilir`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    const tools = page.locator('#uygulama-araclari');
    const home = page.locator('#workspace');
    await expect(home.locator('.dayanisma')).toHaveCount(0);
    await expect(tools.locator(':scope > p').last().getByRole('link', { name: 'Hakkında' })).toBeVisible();
    if (width < 400) {
      const nav = page.getByRole('navigation', { name: 'Mobil gezinme' });
      await nav.getByRole('button', { name: 'Tümü' }).click();
      await nav.getByRole('link', { name: 'Hakkında', exact: true }).click();
    } else {
      await tools.getByRole('link', { name: 'Hakkında', exact: true }).click();
    }
    await expect(page).toHaveURL(/\/hakkinda\/$/);
    await expect(home.getByRole('heading', { level: 1, name: 'Hakkında' })).toBeVisible();
    await expect(home.getByText('Gümrükte kimse yalnız değil.')).toBeVisible();
    await expect(home.getByText(/Memura, mükellefe, firmaya, herkese ücretsiz/)).toBeVisible();
    const foto = home.getByRole('img', { name: 'Gölet kenarında birlikte gülümseyen dört arkadaş' });
    await foto.scrollIntoViewIfNeeded();
    await expect.poll(() => foto.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    expect(await home.evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
  });
}
