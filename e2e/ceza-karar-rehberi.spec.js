import { test, expect } from '@playwright/test';

for (const [yol, beklenen, karar] of [
  ['/kargo/#ceza', 'Operatör hatası', /E\.2025\/269/],
  ['/yolcu/#g2353', 'Beyan ve eşya karşılaştırması', /2020\/9691/],
  ['/tasit/#rehber', 'Tarihler ve rejim', /E\.2025\/269/],
  ['/muayene-kontrol/', 'Farkı kalem bazında göster', /E\.2025\/269/],
]) {
  test('Ceza rehberi: ' + yol, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(yol);
    const rehber = page.locator('.ceza-karar-rehberi');
    await rehber.locator('summary').click();
    await expect(rehber).toContainText(beklenen);
    await expect(rehber).toContainText('Delil ve karşı açıklama');
    await expect(rehber).toContainText('dava sonucunu garanti etmez');
    await expect(rehber.getByRole('link', { name: karar })).toHaveAttribute('href', /^https:\/\/.*anayasa\.gov\.tr\//);
    await expect(rehber.getByRole('link', { name: /2022\/47497/ })).toHaveAttribute('href', /^https:\/\/www\.resmigazete\.gov\.tr\//);
    await expect(rehber.locator('input, textarea, select')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
