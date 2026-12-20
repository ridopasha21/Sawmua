import { test, expect } from '@playwright/test';

test('Taşıt: Tebliğ Seri No: 1 tam metni, arama ve tasarruflu yazılar', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('/tasit/#metin');
  await expect(page.locator('#t-metin')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#teblig-metin details.teblig-madde')).toHaveCount(43);
  await expect(page.locator('#teblig-metin details.teblig-ek')).toHaveCount(8);
  await page.fill('#teblig-q', 'kazaya');
  await expect(page.locator('#tm-31')).toHaveAttribute('open', '');
  await expect(page.locator('#teblig-say')).toContainText('bulundu');
  await expect(page.locator('#yazi-liste article')).toHaveCount(3);
  await page.locator('#yazi-liste [data-teblig-madde="27"]').click();
  await expect(page.locator('#tm-27')).toHaveAttribute('open', '');
  await expect(page.locator('#tm-27')).toContainText('Taşıtsız çıkacak şahıslar');
  expect(hatalar).toEqual([]);
});
