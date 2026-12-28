import { test, expect } from './ortak.js';

test('Araştırma: bira ÖTV hesabı bağımsız; asgari maktu seçilir', async ({ page }) => {
  await page.goto('/kart/?gtip=220300100000');
  const otv = page.locator('#vergiler .vergi-ozel').filter({ hasText: 'III sayılı liste' });
  await expect(otv).toContainText('17,8270');
  await otv.getByText('Hızlı ÖTV hesapla', { exact: true }).click();
  await otv.getByLabel('ÖTV hariç ithalat KDV matrahı (TL)').fill('60');
  await otv.getByLabel('Toplam hacim (L)').fill('0,5');
  await otv.getByLabel('Alkol derecesi (%)').fill('5');
  await otv.getByRole('button', { name: 'Hesapla', exact: true }).click();
  await expect(otv.locator('.hizli-otv-tutarlar dd').last()).toHaveText('44,57 TL');
  await otv.getByLabel('Alkol derecesi (%)').fill('8');
  await expect(otv.locator('.hizli-otv-tutarlar')).toHaveCount(0);
});

test('Sörf: üç sigara satırında özel ÖTV rozeti, detay ve hızlı hesap', async ({ page }) => {
  await page.goto('/sorf/#240220');
  for (const kod of ['240220100000','240220900012','240220900018']) {
    const row = page.locator('.sorf-satir[data-gtip="' + kod + '"]');
    await expect(row.locator('.sorf-vergi.v-ozel')).toHaveText('ÖTV özel', { timeout: 20000 });
    await expect(row.locator('.sorf-otv-neden')).toContainText('23,7404');
  }
  const row = page.locator('.sorf-satir[data-gtip="240220900018"]');
  await row.locator(':scope > summary').click();
  await row.getByText('Hızlı ÖTV hesapla', { exact: true }).click();
  await row.getByLabel('Toplam perakende satış fiyatı (TL)').fill('100');
  await row.getByLabel('Toplam miktar (adet)').fill('20');
  await row.getByRole('button', { name: 'Hesapla', exact: true }).click();
  await expect(row.locator('.hizli-otv-tutarlar dd').last()).toHaveText('69,65 TL');
});

test('Akaryakıtta neden özel olduğu yazar; tutar işli olmadığı için hesap açılmaz', async ({ page }) => {
  await page.goto('/sorf/#271012');
  const row = page.locator('.sorf-satir[data-gtip^="271012"]').first();
  await expect(row.locator('.sorf-vergi.v-ozel')).toHaveText('ÖTV özel', { timeout: 20000 });
  await expect(row.locator('.sorf-otv-neden')).toContainText('maktu tutardır');
  await page.goto('/kart/?gtip=' + await row.getAttribute('data-gtip'));
  await expect(page.locator('#vergiler .hizli-otv-yok')).toContainText('sitede işli değil');
  await expect(page.locator('#vergiler .hizli-otv')).toHaveCount(0);
  await expect(page.locator('#vergiler')).not.toContainText('III sayılı');
});
