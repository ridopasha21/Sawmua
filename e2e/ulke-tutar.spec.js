import { test, expect } from './ortak.js';

// Araştırma, “Bütün menşeler”: ülkelere göre oran, damping ve CIF kıymet yazılınca ödenecek tutar.
const ac = async page => { if (!await page.locator('#mense-kap').evaluate(x => x.open)) await page.locator('#mense-kap > summary').click(); await expect(page.locator('#mense-tablo table')).toBeVisible(); };
const satir = (page, ad) => page.locator('#mense-tablo tbody tr').filter({ hasText: ad });

for (const [ad, genislik, tema] of [['telefon', 390, 'light'], ['telefon', 390, 'dark'], ['bilgisayar', 1280, 'light']]) test(`kıymet yazılınca ödenecek tutar ve damping (${ad}, ${tema})`, async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema });
  await page.setViewportSize({ width: genislik, height: 844 });
  await page.goto('/kart/?gtip=390410000019#tum-bilgiler'); await ac(page);
  await expect(satir(page, /^%6,5%0ABD/)).toContainText('Damping %7,93');
  await expect(page.locator('#mense-tablo')).not.toContainText('Vergi tutarı (TL)');
  await page.fill('[name=mense-kiymet]', '100.000');
  await expect(satir(page, 'ABD').first()).toContainText('damping uygulanırsa37.316,00uygulanmazsa27.800,00');
  await expect(satir(page, 'Diğer Ülkeler ve').first()).toContainText('27.800,00');
  await expect(page.locator('#mense-tablo')).toContainText('Tutara girmeyenler: KKDF');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // Menşe seçilince kıymet silinmez
  await page.selectOption('#mense', 'ABD');
  await expect(page.locator('#mense-tablo tr.secili')).toContainText('37.316,00');
  await expect(page.locator('[name=mense-kiymet]')).toHaveValue('100.000');
  expect(hatalar).toEqual([]);
});

test('koşula bağlı KDV sorulur; özel ÖTV’de Vergi Masası’na gider', async ({ page }) => {
  await page.goto('/kart/?gtip=300610902019#tum-bilgiler'); await ac(page);
  await page.fill('[name=mense-kiymet]', '100000');
  await expect(satir(page, 'Almanya').first()).toContainText('EksikKDV');
  await page.fill('[name=mense-kdv]', '10');
  await expect(satir(page, 'Almanya').first()).toContainText('10.000,00');
  await page.goto('/kart/?gtip=220830300000#tum-bilgiler'); await ac(page);
  await page.fill('[name=mense-kiymet]', '100000');
  await page.getByRole('link', { name: 'Vergi Masası’nı aç' }).click();
  await expect(page.locator('[name=gtip]').first()).toHaveValue('2208.30.30.00.00');
});

test('birden çok menşe rejiminde her tutar adıyla; korunma varsa ara toplam', async ({ page }) => {
  await page.goto('/kart/?gtip=030191900011#tum-bilgiler'); await ac(page);
  await page.fill('[name=mense-kiymet]', '100000');
  const m = satir(page, /Malezya$/).last();
  for (const x of ['26.250,00', '35.340,00', '38.370,00', 'Eldeki menşe belgesine uyanı geçerlidir.']) await expect(m).toContainText(x);
  await page.goto('/kart/?gtip=550320000011#tum-bilgiler'); await ac(page);
  await page.fill('[name=mense-kiymet]', '100000');
  await expect(satir(page, 'Diğer Ülkeler ve')).toContainText('ara toplam, önlem hariç');
});

test('önlem listesi yüklenmezse tutarın yanında yazar; gramaj şartı tutarda görünür', async ({ page }) => {
  await page.goto('/kart/?gtip=540761301000#tum-bilgiler'); await ac(page);
  await page.fill('[name=mense-kiymet]', '100000');
  await expect(satir(page, /Çin/).locator('.mense-tutar').filter({ hasText: '110 g/m² ve altı %21,13; üstü %42,44' })).toHaveCount(1);
  await page.route('**/tpsa.json', r => r.abort());
  await page.goto('/kart/?gtip=390410000019#tum-bilgiler'); await ac(page);
  await page.fill('[name=mense-kiymet]', '100000');
  await expect(satir(page, 'Diğer Ülkeler ve').locator('.mense-tutar')).toContainText('ara toplam, önlem doğrulanmadı');
});

test('tarım payı olan kodda pay sütunu durur, tutar eksik sayılır', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/?gtip=190531300000#tum-bilgiler'); await ac(page);
  await page.fill('[name=mense-kiymet]', '100000');
  await expect(satir(page, 'Diğer Ülkeler ve').locator('.mense-pay')).toContainText('bileşime göre');
  await expect(satir(page, 'Diğer Ülkeler ve').locator('.mense-tutar')).toHaveText('EksikTarım payı');
  await expect(page.locator('.mense-durum').getByRole('link', { name: 'Vergi Masası’nı aç' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
