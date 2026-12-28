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

test('Vergi Masası: birden çok indirimli rejimde oranı eldeki belge belirler, ülke değişince belge taşınmaz', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('[name=gtip]').fill('0301.91.90.00.11');
  await page.locator('[name=kiymet]').fill('100000');
  await page.locator('#ek-alan summary').click();
  const gv = page.getByLabel('GV oranı (%)', { exact: true }), emy = page.locator('#vergiler'), sec = async (ulke, belge) => {
    await page.locator('[name=mense]').selectOption(ulke);
    if (belge) { await page.locator('[name=belge]').selectOption({ label: belge }); await page.locator('[name=belgeOnay]').check(); }
  };
  await sec('Birleşik Arap Emirlikleri', 'TR-UAE Menşe İspat Belgesi');
  await expect(gv).toHaveValue('15'); await expect(emy).toContainText('Oran: %3,5');
  await sec('Birleşik Arap Emirlikleri', 'TPS-OIC Menşe İspat Belgesi');
  await expect(gv).toHaveValue('25'); await expect(emy).not.toContainText('Oran: %3,5');
  await sec('Malezya');
  await expect(page.locator('[name=belge]')).toHaveValue(''); await expect(page.locator('#belge-onay')).toBeHidden();
  await expect(gv).toHaveValue('30'); await expect(emy).toContainText('Oran: %7');
  await sec('Malezya', 'Malezya Menşe Belgesi');
  await expect(gv).toHaveValue('30'); await expect(emy).toContainText('Oran: %4');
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
