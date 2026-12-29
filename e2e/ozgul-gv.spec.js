import { test, expect } from './ortak.js';

// Beklenen tutarlar 3350 sayılı Karar II sayılı listeden elle hesaplandı.
const alan = (page, n) => page.locator(`#kalem [name=${n}]`);
const CEKIM = process.env.CEKIM;
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date('2026-12-22T12:00:00+03:00')); });
const tasma = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const [ad, viewport, colorScheme] of [['telefon', { width: 390, height: 844 }, 'dark'], ['masaustu', { width: 1280, height: 900 }, 'light']]) {
  test('Saat ve romda maktu ya da bileşik gümrük vergisi: ' + ad, async ({ page }) => {
    const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => m.type() === 'error' && hatalar.push(m.text()));
    await page.setViewportSize(viewport); await page.emulateMedia({ colorScheme });
    await page.goto('/hesap/');
    await alan(page, 'gtip').fill('9101.11.00.00.00'); await alan(page, 'kiymet').fill('100000'); await alan(page, 'miktar').fill('10');
    await expect(page.locator('#ozgul-not')).toHaveText('Gümrük vergisi %4,5 (en az 0,3 €/adet, en çok 0,8 €/adet).');
    await expect(page.getByLabel('GV tutarı (TL)', { exact: true })).toHaveValue('361,60'); await expect(alan(page, 'gvDerece')).toBeHidden(); // deneme kuru 45,20
    await alan(page, 'gvKur').fill('50');
    await expect(page.getByLabel('GV tutarı (TL)', { exact: true })).toHaveValue('400,00');
    if (CEKIM) await page.screenshot({ path: `${CEKIM}/vergi-masasi-${ad}.png`, fullPage: true });
    expect(await tasma(page)).toBeLessThanOrEqual(0);
    // Özel ÖTV alanı dereceyi zaten soruyor; ikinci kez sorulmaz. Kur kod değişince kalır.
    await alan(page, 'gtip').fill('2208.40.11.00.00'); await alan(page, 'birim').selectOption('şişe'); await alan(page, 'miktar').fill('1000');
    await alan(page, 'hacim').fill('700'); await alan(page, 'derece').fill('40');
    await expect(alan(page, 'gvDerece')).toBeHidden(); await expect(page.getByLabel('GV tutarı (TL)', { exact: true })).toHaveValue('9.520,00');
    await alan(page, 'gtip').fill('8516.32.00.00.11'); await expect(page.locator('#ozgul-alan')).toBeHidden();
    expect(hatalar).toEqual([]);
  });

  test('GTİP kartında maktu vergi yazar: ' + ad, async ({ page }) => {
    await page.setViewportSize(viewport); await page.emulateMedia({ colorScheme });
    await page.goto('/kart/?gtip=910111000000#tum-bilgiler');
    await expect(page.locator('#vergiler')).toContainText('%4,5 (en az 0,3 €/adet, en çok 0,8 €/adet)');
    if (!await page.locator('#mense-kap').evaluate(x => x.open)) await page.locator('#mense-kap summary').first().click();
    await expect(page.locator('#mense-tablo')).toContainText('%2,9 (en az 0,2 €/adet, en çok 0,5 €/adet)');
    expect(await tasma(page)).toBeLessThanOrEqual(0);
    // Kıymet yazılınca vergisi yüzde olmayan ülkede tutar verilmez, Vergi Masası gösterilir.
    await page.fill('[name=mense-kiymet]', '100000');
    await expect(page.locator('#mense-tablo tbody tr').filter({ hasText: 'Diğer Ülkeler ve' }).first()).toContainText('EksikGV');
    await expect(page.locator('.mense-durum a')).toHaveAttribute('href', /hesap\/\?gtip=910111000000/);
    expect(await tasma(page)).toBeLessThanOrEqual(0);
    if (CEKIM) { await page.locator('#vergiler').scrollIntoViewIfNeeded(); await page.screenshot({ path: `${CEKIM}/kart-${ad}.png` }); await page.locator('#mense-tablo').scrollIntoViewIfNeeded(); await page.screenshot({ path: `${CEKIM}/mense-${ad}.png` }); }
  });
}

test('KEMT: maktu vergi açıklanır, yazılmadan KDV hesaplanmaz', async ({ page }) => {
  await page.goto('/kemt/');
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  const f = n => page.locator(`#row-dialog input[name="${n}"]`);
  for (const [n, v] of Object.entries({ description: 'Kol saati', taxDate: '2026-12-22', quantity: '10', unit: 'adet', directValue: '100000', gtip: '9101.11.00.00.00' })) await f(n).fill(v);
  await expect(page.locator('#row-dialog')).toContainText('Gümrük vergisi %4,5 (en az 0,3 €/adet, en çok 0,8 €/adet) (Diğer Ülkeler)');
  await expect(f('gv-rate')).toHaveValue('');
  await page.locator('#row-dialog').getByRole('button', { name: 'Hesapla', exact: true }).click();
  await expect(f('kdv-amount')).toHaveValue('');
});
