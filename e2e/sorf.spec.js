import { test, expect } from '@playwright/test';

test('GTİP Sörfü: fasıl gezme, önlem süzgeci, ayrıntı ve Excel', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('/sorf/#96');
  await expect(page.locator('.sorf-satir').first()).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#durum')).toContainText('Fasıl 96');
  await page.locator('#onlem-secim label', { hasText: 'Damping' }).click();
  await expect(page.locator('#durum')).toContainText('süzgece uyan');
  const satir = page.locator('.sorf-satir', { hasText: '9613.80.00.00.11' });
  await expect(satir.locator('.sorf-rozet', { hasText: 'Damping' })).toBeVisible();
  await satir.locator('summary').click();
  await expect(satir.locator('.sorf-git')).toHaveAttribute('href', '../kart/?gtip=961380000011');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#excel')]);
  expect(dl.suggestedFilename()).toBe(`gtip-sorfu-fasil-96-${new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date())}.xlsx`);
  // Sonraki fasıl
  await page.locator('#onlem-secim label', { hasText: 'Damping' }).click();
  await page.click('#fasil-sonraki');
  await expect(page.locator('#durum')).toContainText('Fasıl 97');
  // Başka fasıldan kod yazınca o fasla geçer
  await page.fill('#ara', '8517');
  await expect(page.locator('#durum')).toContainText('Fasıl 85', { timeout: 20000 });
  await expect(page.locator('.sorf-kod').first()).toContainText('8517.');
  expect(hatalar).toEqual([]);
});

test('Sörf: cetvel çizgileri eşya adında, GTİP ve bağlantı değişmez', async ({ page }) => {
  await page.goto('/sorf/#05');
  const satir = kod => page.locator('.sorf-satir').filter({ has: page.getByText(kod, { exact: true }) });
  const sac = satir('0501.00.00.00.00');
  await expect(sac.locator('.sorf-tanim')).toContainText('İnsan saçı');
  await expect(sac.locator('.sorf-tanim .sorf-tire')).toHaveCount(0);
  await expect(satir('0502.90.00.00.00').locator('.sorf-tanim .sorf-tire')).toHaveText('-');
  await expect(satir('0502.10.00.10.00').locator('.sorf-tanim .sorf-tire')).toHaveText('- -');

  await page.locator('#ara').fill('851713000011');
  const saat = satir('8517.13.00.00.11');
  await expect(saat.locator('.sorf-tanim')).toHaveText('- - - Akıllı saatler (8517.62 alt pozisyonundakiler hariç)');
  await expect(saat.locator('.sorf-kod')).toHaveText('8517.13.00.00.11');
  await saat.locator('summary').click();
  await expect(saat.locator('.sorf-git')).toHaveAttribute('href', '../kart/?gtip=851713000011');
});
