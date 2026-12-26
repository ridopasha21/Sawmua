import { test, expect } from './ortak.js';

test('GTİP kartı: vergiler, komşu kod, takip listesi ve arama', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011');
  await expect(page.locator('#tanim')).toHaveText('Saç kıvırma cihazları');
  await expect(page.locator('#kod-serit')).toContainText('0011');
  const vergiler = page.locator('#vergiler');
  await expect(vergiler).toContainText('%2,7');
  await expect(vergiler).toContainText('%6,7');
  await page.getByRole('button', { name: 'Takibe al' }).click();
  await expect(page.locator('#takip-liste')).toContainText('8516.32.00.00.11');
  await page.locator('#sonraki').click();
  await expect(page).toHaveURL(/gtip=851632000012/);
  await expect(page.getByRole('button', { name: 'Takibe al' })).toBeVisible();
  await page.fill('#q', 'tansiyon');
  await page.locator('#oneriler button').first().click();
  await expect(page.locator('#vergiler')).toContainText('Seçim gerekir');
});

test('GTİP kartı: tarife izahnamesi kodla değişir, izahnamede olmayan fasılda bunu yazar', async ({ page }) => {
  await page.goto('/kart/?gtip=640399930000');
  const izahname = page.locator('#izahname');
  await expect(izahname.locator('details[open] summary')).toHaveText('64.03 pozisyonunun açıklaması');
  await expect(izahname).toContainText('deriden yapılmış ve dış tabanı');
  await izahname.getByText('Fasıl 64 genel açıklamaları').click();
  await expect(izahname.getByText('Astar oluşturan maddelerin sınıflandırmada herhangi bir etkisi yoktur.')).toBeVisible();
  await expect(izahname.locator('summary')).toHaveText(['64.03 pozisyonunun açıklaması', 'Fasıl 64 genel açıklamaları', 'Genel Yorum Kuralları ve açıklamaları']);
  await page.goto('/kart/?gtip=851632000011');
  await izahname.getByText('Bölüm XVI genel açıklamaları').click();
  await expect(izahname.getByText('(II) AKSAM VE PARÇALAR')).toBeVisible();
  await izahname.getByText('Genel Yorum Kuralları ve açıklamaları').click();
  await expect(izahname.getByText('KURAL 3(b)', { exact: true })).toBeVisible();
  await page.goto('/kart/?gtip=990500000000');
  await expect(izahname).toContainText('Fasıl 99 tarife izahnamesinde yok');
});
