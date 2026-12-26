import { test, expect } from './ortak.js';

// Beklenen tutarlar 3350 sayılı Karar III sayılı liste, Tablo 1 ve Tablo 2’den elle hesaplandı.
const alan = (page, n) => page.locator(`#kalem [name=${n}]`);
const CEKIM = process.env.CEKIM;
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date('2026-12-22T12:00:00+03:00')); });
const tasma = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const [ad, viewport, colorScheme] of [['telefon', { width: 390, height: 844 }, 'dark'], ['masaustu', { width: 1280, height: 900 }, 'light']]) {
  test('Çikolatada GV gelir, tarım payı bileşim yazılınca hesaplanır: ' + ad, async ({ page }) => {
    const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => m.type() === 'error' && hatalar.push(m.text()));
    await page.setViewportSize(viewport); await page.emulateMedia({ colorScheme });
    await page.goto('/hesap/');
    await alan(page, 'gtip').fill('1806.32.10.00.00'); await alan(page, 'kiymet').fill('100000');
    await expect(page.locator('#tarim-alan')).toBeVisible();
    await expect(page.locator('#tarim-not')).toContainText('bileşime göre (T1)');
    await expect(page.getByLabel('GV tutarı (TL)', { exact: true })).toHaveValue('8.300,00');
    await expect(page.getByLabel('Tarım payı tutarı (TL)')).toHaveValue('');
    if (CEKIM) await page.screenshot({ path: `${CEKIM}/${ad}-eksik.png`, fullPage: true });
    await alan(page, 'tpSart').selectOption({ label: 'Şartı karşılamıyor' });
    for (const [n, v] of Object.entries({ tpKg: '1000', tpKur: '50', tpYag: '0', tpProtein: '0', tpNisasta: '0', tpSeker: '10' })) await alan(page, n).fill(v);
    await expect(page.getByLabel('Tarım payı tutarı (TL)')).toHaveValue('5.150,00');   // 10,3 € × 10 × 50
    await expect(page.locator('#tarim-not')).toContainText('bileşim kodu 7001');
    await expect(page.locator('#deger')).toHaveText('114.584,50 TL');                   // (100.000 + 8.300 + 5.150) × 1,01
    if (CEKIM) await page.screenshot({ path: `${CEKIM}/${ad}-tamam.png`, fullPage: true });
    expect(await tasma(page)).toBeLessThanOrEqual(0); expect(hatalar).toEqual([]);
    // Kod değişince ağırlık ve bileşim silinir, kur kalır. Makarnada pay sabit: bileşim sorulmaz. Tarım ürünü olmayan kodda alan görünmez.
    await alan(page, 'gtip').fill('1902.19.10.00.19'); await alan(page, 'tpKg').fill('1000');
    await expect(alan(page, 'tpYag')).toBeHidden(); await expect(alan(page, 'tpSart')).toBeHidden(); await expect(page.getByLabel('Tarım payı tutarı (TL)')).toHaveValue('5.335,00');
    await alan(page, 'gtip').fill('8516.32.00.00.11'); await expect(page.locator('#tarim-alan')).toBeHidden();
  });

  test('GTİP kartında tarım payı GV’nin yanında yazar: ' + ad, async ({ page }) => {
    await page.setViewportSize(viewport); await page.emulateMedia({ colorScheme });
    await page.goto('/kart/?gtip=190219100019');
    await expect(page.locator('#vergiler')).toContainText('10,67 €/100 kg net');
    if (CEKIM) await page.locator('#vergiler').scrollIntoViewIfNeeded().then(() => page.screenshot({ path: `${CEKIM}/${ad}-kart.png` }));
    expect(await tasma(page)).toBeLessThanOrEqual(0);
  });
}

test('KEMT: tarım payı sorulur, yazılmadan KDV hesaplanmaz', async ({ page }) => {
  await page.goto('/kemt/');
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  const f = n => page.locator(`#row-dialog input[name="${n}"]`);
  for (const [n, v] of Object.entries({ description: 'Makarna', taxDate: '2026-12-22', quantity: '1000', unit: 'kg', directValue: '100000', gtip: '1902.19.10.00.19' })) await f(n).fill(v);
  await expect(page.locator('#calc-emy-note')).toContainText('Tarım payı: 10,67 €/100 kg net');
  await expect(f('gv-rate')).toHaveValue('7.7');
  await page.locator('#row-dialog').getByRole('button', { name: 'Hesapla', exact: true }).click();
  if (CEKIM) { await page.locator('#calc-emy-note').scrollIntoViewIfNeeded(); await page.screenshot({ path: `${CEKIM}/kemt.png` }); }
  await expect(f('kdv-amount')).toHaveValue('');
  await f('emy-amount').fill('5335');
  await page.locator('#row-dialog').getByRole('button', { name: 'Hesapla', exact: true }).click();
  await expect(page.locator('#calc-preview')).toContainText('Vergi toplamı (ön hesap): 24265,35 TL');   // 100.000 + 7.700 + 10.000 + 5.335 + KDV 1.230,35
});
