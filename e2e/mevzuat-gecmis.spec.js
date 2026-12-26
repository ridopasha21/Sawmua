import { test, expect } from './ortak.js';

test('Maddenin eski hâli: işlem tarihine göre metin, kaynağı ve paylaşılabilir adres', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(String(e)));
  await page.goto('/mevzuat/#belge=1.5.4458&m=234');
  const kutu = page.locator('[id="m-234"] .mvz-eski');
  await kutu.locator('summary').click();
  await kutu.getByLabel('İşlem tarihi').fill('2012-05-10');
  await expect(kutu).toContainText('07.10.2009 ile 10.04.2013 arasında yürürlükte olan metin');
  await expect(kutu.locator('blockquote')).toContainText('yüzde onbeş nisbetinde');
  await expect(kutu.getByRole('link', {name: '5911 sayılı Kanun m.60'})).toHaveAttribute('href', /resmigazete\.gov\.tr/);
  expect(page.url()).toContain('m=234&t=2012-05-10');
  await page.reload();
  await expect(kutu.locator('blockquote')).toContainText('yüzde onbeş nisbetinde');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  await page.goto('/mevzuat/#belge=1.5.4458&m=244&t=2010-06-01');
  const uzlasma = page.locator('[id="m-244"] .mvz-eski');
  await expect(uzlasma).toContainText('Bu dönemde madde yürürlükte değildi.');
  await uzlasma.getByLabel('İşlem tarihi').fill('1998-01-01');
  await expect(uzlasma).toContainText('Daha eski tarihin metni burada yok.');
  await expect(page.locator('[id="m-235"] .mvz-eski')).toHaveCount(0);
  expect(hatalar).toEqual([]);
});
