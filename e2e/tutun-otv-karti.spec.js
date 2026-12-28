import { test, expect } from './ortak.js';

for (const width of [390, 1200]) {
  test(`Sörf ve Araştırma: sigara ÖTV uyarısı ve tutarları (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/sorf/#24');
    for (const gtip of ['240220900012', '240220900018']) {
      const satir = page.locator(`.sorf-satir[data-gtip="${gtip}"]`);
      await expect(satir.locator('.sorf-vergi-tutun')).toHaveText('ÖTV Özel hesap');
      await expect(satir.locator('.sorf-otv-tutar')).toHaveText('%42 nispi · asgari maktu 2,2953 TL/adet · maktu 23,7404 TL/20 adet');
    }
    const satir = page.locator('.sorf-satir[data-gtip="240220900018"]');
    await satir.locator('summary').click();
    await expect(satir.locator('.sorf-otv-ayrinti')).toContainText('11489 sayılı Cumhurbaşkanı Kararı');
    await page.goto('/kart/?gtip=240220900018');
    const otv = page.locator('#vergiler dt').filter({ hasText: /^ÖTV$/ }).locator('+ dd');
    await expect(otv.locator('.vergi-deger')).toHaveText('Özel hesap');
    await expect(otv).toContainText('23,7404 TL/20 adet');
    await expect(otv).toContainText('perakende satış fiyatı');
  });
}
