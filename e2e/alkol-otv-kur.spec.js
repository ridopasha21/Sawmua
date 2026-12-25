import { expect, test } from '@playwright/test';

async function viski(page) {
  await page.goto('/alkol-tutun/');
  await page.locator('#profile').selectOption('viski');
  await page.locator('#date').fill('2026-12-01');
  await page.locator('#quantity').fill('1');
  await page.locator('#ml').fill('700');
  await page.locator('#abv').fill('40');
}

test('Manuel ÖTV doğrulaması tarih veya GTİP değişince taşınmaz', async ({ page }) => {
  await viski(page);
  await page.locator('#special-gtip').fill('2208.30.11.00.00');
  await page.locator('#value').fill('1000');
  const fields = {
    'special-pct': '10', 'special-min': '1', 'special-base': '1000',
    'special-source': 'Test kaynağı', 'special-since': '2026-11-30',
  };
  const calculate = () => page.locator('#form button[type=submit]').click();
  async function confirm() {
    await page.locator('#special-rules summary').click();
    await page.locator('#special-use').check();
    for (const [id, value] of Object.entries(fields)) await page.locator('#' + id).fill(value);
    await page.locator('#special-unit').selectOption('litre');
    await calculate();
    await expect(page.locator('#result')).toContainText('ÖTV (kullanıcı doğrulamasıyla)');
  }
  async function reset() {
    await expect(page.locator('#special-use')).not.toBeChecked();
    await expect(page.locator('#special-rules')).not.toHaveAttribute('open', '');
    for (const id of [...Object.keys(fields), 'special-unit']) await expect(page.locator('#' + id)).toHaveValue('');
    await calculate();
    await expect(page.locator('#result')).toBeVisible();
    await expect(page.locator('#result')).not.toContainText('ÖTV (kullanıcı doğrulamasıyla)');
  }
  await confirm();
  await page.locator('#date').fill('2026-12-02');
  await reset();
  await confirm();
  await page.locator('#special-gtip').fill('2208.30.19.00.00');
  await reset();
});

test('FOB kuru vergiye esas tarihten sonra olamaz', async ({ page }) => {
  await viski(page);
  await page.locator('#value-mode').selectOption('fob');
  await page.locator('#currency').selectOption('USD');
  for (const [id, value] of Object.entries({
    value: '100', fx: '40', 'fx-date': '2026-12-02', 'fx-source': 'Test kaynağı',
  })) await page.locator('#' + id).fill(value);
  const calculate = () => page.locator('#form button[type=submit]').click();
  await calculate();
  await expect(page.locator('#message')).toHaveText('Kur tarihi vergiye esas tarihten sonra olamaz.');
  await expect(page.locator('#result')).toBeHidden();
  for (const date of ['2026-12-01', '2026-11-30']) {
    await page.locator('#fx-date').fill(date);
    await calculate();
    await expect(page.locator('#result')).toContainText('4.000,00 TL');
    await expect(page.locator('#message')).toBeHidden();
  }
});
