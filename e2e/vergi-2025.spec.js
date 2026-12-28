import { test, expect } from './ortak.js';

// 2025 tarihli işlem: oranlar o yılın kayıtlarından gelir, güncel hâli olan listeler 2025 için sonuç vermez.
test('Araştırma: 2025 tarihinde o yılın oranı, ülke sütunu ve ek mali yükümlülük açıklaması görünür', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('/kart/?gtip=151211910000&tarih=2025-09-21');
  await expect(page.locator('#vergiler dd').first()).toContainText('%36');
  await expect(page.locator('#vergiler')).toContainText('Menşe ABD ise');
  await page.locator('#tarih').fill('2025-10-01');
  await expect(page.locator('#vergiler dd').first()).toContainText('%30');
  await expect(page.locator('#vergiler')).not.toContainText('Menşe ABD ise');
  expect(hatalar).toEqual([]);
});

test('Vergi Masası: birden çok indirimli rejimde seçim istenir, ülke değişince seçim taşınmaz', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('[name=gtip]').fill('0301.91.90.00.11');
  await page.locator('[name=kiymet]').fill('100000');
  await page.locator('[name=mense]').evaluate(e => { e.closest('details')?.setAttribute('open', ''); });
  await page.locator('[name=mense]').selectOption('Birleşik Arap Emirlikleri');
  await page.locator('[name=belgeTuru]').selectOption('diger');
  await page.locator('[name=belgeUygun]').check();
  const secenek = page.getByRole('button', { name: /TPS-OIC.*GV %25 \+ EMY %0/ });
  await expect(secenek).toBeVisible();
  await page.getByRole('button', { name: 'Birleşik Arap Emirlikleri: GV %15 + EMY %3,5' }).click();
  await expect(page.locator('#vergiler')).toContainText('Oran: %3,5');
  await expect(secenek).toHaveAttribute('aria-pressed', 'false');
  // Malezya'da iki rejimin GV'si aynı, EMY'si farklıdır: yalnız basılan seçili görünür.
  await page.locator('[name=mense]').selectOption('Malezya');
  await page.locator('[name=belgeTuru]').selectOption('diger');
  await page.locator('[name=belgeUygun]').check();
  const du = page.getByRole('button', { name: 'Diğer Ülkeler: GV %30 + EMY %7' }), mlz = page.getByRole('button', { name: 'Malezya: GV %30 + EMY %4' });
  await du.click();
  await expect(page.locator('#vergiler')).toContainText('Oran: %7');
  await expect(du).toHaveAttribute('aria-pressed', 'true'); await expect(mlz).toHaveAttribute('aria-pressed', 'false');
  await mlz.click();
  await expect(page.locator('#vergiler')).toContainText('Oran: %4');
  await expect(du).toHaveAttribute('aria-pressed', 'false');
  await page.locator('[name=mense]').selectOption('Almanya');
  await expect(secenek).toHaveCount(0);
  await expect(page.locator('#vergiler')).not.toContainText('Oran: %3,5');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Ocak 2026: artan vergide eski oran 31 Ocak dahil gelir, 1 Şubat’ta yenisi başlar', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('/kart/?gtip=721631109011&tarih=2026-01-31');
  await expect(page.locator('#vergiler dd').first()).toContainText('%17');
  await expect(page.locator('#vergiler')).toContainText('geçici m.1: eski oran uygulanır');
  await page.locator('#tarih').fill('2026-02-01');
  await expect(page.locator('#vergiler dd').first()).toContainText('%25');
  await expect(page.locator('#vergiler')).not.toContainText('eski oran uygulanır');
  expect(hatalar).toEqual([]);
});

test('2024 ve Ocak 2025: o yılın oranı gelir, 1 Ocak’ta artan vergi 1 Şubat’ta başlar', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('/kart/?gtip=722830610000&tarih=2024-06-03');
  await expect(page.locator('#vergiler dd').first()).toContainText('%10');
  await page.locator('#tarih').fill('2025-01-31');
  await expect(page.locator('#vergiler')).toContainText('9391 sayılı Karar geçici m.1: eski oran uygulanır');
  await expect(page.locator('#vergiler dd').first()).toContainText('%10');
  await page.locator('#tarih').fill('2025-02-01');
  await expect(page.locator('#vergiler dd').first()).toContainText('%20');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(hatalar).toEqual([]);
});
