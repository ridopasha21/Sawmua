import { test, expect } from '@playwright/test';

const ab = 'https://ec.europa.eu/taxation_customs/dds2/ebti/ebti_consultation.jsp?Lang=en';
const abd = 'https://rulings.cbp.gov/home';

async function kaynaklariDogrula(panel) {
  for (const [ad, url] of [['AB EBTI aramasını aç', ab], ['ABD CROSS aramasını aç', abd]]) {
    const a = panel.getByRole('link', { name: ad });
    await expect(a).toBeVisible();
    await expect(a).toHaveAttribute('href', url);
    await expect(a).toHaveAttribute('target', '_blank');
    await expect(a).toHaveAttribute('rel', 'noopener noreferrer');
  }
  await expect(panel).toContainText('Türkiye’de bağlayıcı değildir');
}

test('Araştırma BTB: AB/ABD ayrı, yerli sonuçlar korunur, HS6 kopyalanır', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/kart/?gtip=401519000019#btb-kap');
  const panel = page.locator('#btb-yurtdisi');
  await kaynaklariDogrula(panel);
  await expect(panel.locator('code')).toHaveText('401519');
  await panel.getByRole('button', { name: 'HS6’yı kopyala' }).click();
  await expect(panel.getByRole('status')).toHaveText('401519 kopyalandı.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('401519');
  await expect(page.getByRole('heading', {name: 'Türkiye BTB kayıtları'})).toBeVisible();
  await expect(page.locator('#btb .btb-kayit').first()).toBeVisible();
});

test('BTB arama: mobilde AB ve ABD erişilebilir, HS öneki seçime göre değişir', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/gtip/#btb');
  const panel = page.locator('#btb-yurtdisi');
  await kaynaklariDogrula(panel);
  const gtip = page.locator('#tariff-search');
  await expect(panel.getByRole('button', {name: 'HS6’yı kopyala'})).toBeHidden();
  await gtip.fill('8516.32.00.00.19');
  await expect(panel.locator('code')).toHaveText('851632');
  await gtip.fill('8516');
  await expect(panel.getByRole('button', {name: 'HS6’yı kopyala'})).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('Araştırma: ortak HS6 AB karar kartını açar; ABD ayrı kaynak', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000019#btb-kap');
  const panel = page.locator('#btb-yurtdisi');
  await panel.locator('.btb-dis-ab .ebti-emsaller summary').click();
  await expect(panel.getByText('PLBTIWIT-2024-000173 · PL')).toBeVisible();
  await expect(panel.getByRole('link', { name: /ABD CROSS aramasını aç/ })).toBeVisible();
});

test('Araştırma ve BTB arama gerçek ABD kararını ortak HS6 ile gösterir', async ({ page }) => {
  for (const url of ['/kart/?gtip=851632000019#btb-kap', '/gtip/#btb']) {
    await page.goto(url);
    if (url.startsWith('/gtip')) await page.locator('#tariff-search').fill('8516.32.00.00.19');
    const panel = page.locator('#btb-yurtdisi .cross-emsaller');
    await expect(page.locator('#btb-yurtdisi code')).toHaveText('851632');
    await panel.locator('summary').click();
    await expect(panel.locator('h5')).toHaveText('H157778');
    await expect(panel.getByRole('link', { name: /Resmî kararın tam metni/ })).toHaveAttribute('target', '_blank');
  }
});
