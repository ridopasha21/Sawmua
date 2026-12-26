import { test, expect } from './ortak.js';

test('Mevzuat yapılan işe göre başlıklarla açılır; alt başlık, arama ve geri dönüş çalışır', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(String(e)));
  await page.goto('/mevzuat/');
  const isler = page.getByRole('region', { name: 'Ne yapıyorsun?' });
  await expect(isler.getByRole('listitem')).toHaveCount(10);
  await isler.getByRole('link', { name: /İthalat yapıyorum/ }).click();
  await expect(page).toHaveURL(/#is=ithalat$/);
  await expect(isler).toBeHidden();
  await expect(page.getByRole('heading', { name: 'İthalat yapıyorum' })).toBeVisible();
  await expect(page.locator('#count')).toContainText('tanesi yürürlükte ve üstte');
  const alt = page.getByRole('group', { name: 'Alt başlıklar' });
  await alt.getByRole('link', { name: /Geçici ithalat/ }).click();
  await expect(alt.locator('[aria-current]')).toContainText('Geçici ithalat');
  await page.getByRole('searchbox', { name: 'Ara' }).fill('ata karnesi');
  await expect(page.locator('#kutuphane li').first()).toContainText('ATA');
  await expect(page.getByRole('heading', { name: 'İthalat yapıyorum' })).toBeVisible();
  await page.locator('#kutuphane li a').first().click();
  await expect(page.locator('#belge-gorunum h1')).toBeVisible();
  await page.getByRole('link', { name: '‹ Mevzuat listesi' }).click();
  await expect(alt.locator('[aria-current]')).toContainText('Geçici ithalat');
  await page.getByRole('searchbox', { name: 'Ara' }).fill('');
  await page.getByRole('link', { name: '‹ Bütün başlıklar' }).click();
  await expect(isler).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(hatalar).toEqual([]);
});

test('Sınıflanmayan belgeler ayrı görünür; başlıklar yüklenmezse liste yine çalışır', async ({ page }) => {
  await page.goto('/mevzuat/#is=yok');
  await expect(page.getByRole('heading', { name: 'Sınıflanmadı' })).toBeVisible();
  await expect(page.locator('#kutuphane li').first()).toBeVisible();
  await page.route('**/is.json', r => r.abort());
  await page.goto('/mevzuat/?yeni');
  await expect(page.locator('#count')).toContainText('en çok anılanlar üstte');
  await expect(page.locator('#is-bolum')).toBeHidden();
});
