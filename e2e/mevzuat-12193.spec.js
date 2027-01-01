import { test, expect } from './ortak.js';

test('Mevzuat: 12193 Muafiyet Kararına işlendi; 2026 işlemi eski metni görür', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-02T10:00:00+03:00'));
  const hatalar = []; page.on('pageerror', e => hatalar.push(String(e)));
  await page.goto('/mevzuat/#belge=20.5.200915481&m=62');
  await expect(page.locator('.mvz-rg-ek')).toContainText('12193 sayılı Karar (RG 31.12.2026/33477) bu metne işlendi; 01.01.2027 gününden beri yürürlükte.');
  await expect(page.locator('[id="m-62"]')).toContainText('Bilimsel ve teknolojik araştırma');
  await page.locator('[id="m-62"]').getByRole('button', { name: 'Madde 62 değişik, eski hâline git' }).click();
  const kutu = page.locator('#eski-m-62');
  await kutu.getByLabel('İşlem tarihi').fill('2026-12-31');
  await expect(kutu).toContainText('07.02.2026 ile 31.12.2026 arasında yürürlükte olan metin');
  await expect(kutu.locator('blockquote')).not.toContainText('Bilimsel ve teknolojik');
  await kutu.getByLabel('İşlem tarihi').fill('2026-01-15');
  await expect(kutu).toContainText('Maddenin 07.02.2026 gününden önceki metni burada yok.');
  await expect(page.locator('.mvz-eskiler')).toContainText('07.02.2026 ile 02.01.2027 arasında değişmedi');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(hatalar).toEqual([]);
});
