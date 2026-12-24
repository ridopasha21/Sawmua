import { test, expect } from './ortak.js';

const SEKMELER = ['belge', 'temel', 'belgeler', 'kumulasyon', 'hesap', 'anlasmalar', 'ithalat', 'ihracat', 'sss', 'olaylar', 'mevzuat'];

test('Menşe: belge, süre, kümülasyon, hesap, anlaşma, olay ve mevzuat; veri dışarı gitmez, hata yok', async ({ page }) => {
  const hatalar = [], istekler = [];
  page.on('pageerror', e => hatalar.push(e.message));
  page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('request', r => { if (r.method() !== 'GET') istekler.push(r.url()); });
  await page.goto('/mense/');
  await expect(page.locator('[role=tab]')).toHaveCount(SEKMELER.length);

  await page.selectOption('[name=ulke]', 'Almanya'); await page.selectOption('[name=esya]', 'sanayi');
  await page.click('#belge-form button[type=submit]');
  await expect(page.locator('#belge-sonuc .sonuc-baslik')).toHaveText('A.TR Dolaşım Belgesi');
  await page.selectOption('[name=ulke]', 'Sırbistan'); await page.fill('[name=kiymet]', '8.500');
  await page.click('#belge-form button[type=submit]');
  await expect(page.locator('#belge-sonuc')).toContainText('beyanı yalnız onaylanmış ihracatçı yazabilir');

  await page.fill('#sure-tarih', '2026-03-10'); await page.fill('#sure-ibraz', '2026-07-20');
  await page.click('#sure-form button[type=submit]');
  await expect(page.locator('#sure-sonuc')).toContainText('Süre 10.07.2026 günü doldu');
  await expect(page.locator('#sure-sonuc')).toContainText('A.TR yine kabul edilir');

  await page.click('#t-kumulasyon');
  await page.selectOption('#c-g1', 'MA'); await page.selectOption('#c-v', 'CH'); await page.click('#capraz-form button[type=submit]');
  await expect(page.locator('#capraz-sonuc .sonuc-baslik')).toHaveText('Çapraz kümülasyon kurulmaz');
  await page.selectOption('#c-g1', 'NO'); await page.click('#capraz-form button[type=submit]');
  await expect(page.locator('#capraz-sonuc .sonuc-baslik')).toHaveText('Çapraz kümülasyon kurulur');

  await page.click('#t-hesap');
  await page.selectOption('#h-anlasma', 'karadag'); await page.fill('#h-fabrika', '1.000'); await page.fill('#h-yabanci', '320'); await page.fill('#h-disi', '90'); await page.selectOption('#h-basit', '0');
  await page.click('#hesap-form button[type=submit]');
  await expect(page.locator('#hesap-sonuc')).toContainText('%32');
  await expect(page.locator('#hesap-sonuc .sonuc-baslik')).toHaveText('Bu verilerle menşe koşulu sağlanıyor');

  await page.click('#t-anlasmalar'); await page.fill('#anl-q', 'katar');
  await expect(page.locator('.anl')).toHaveCount(1);
  // Dayanağa dokununca maddenin metni kitaplıktan, yerinde açılır
  await page.locator('.anl [data-ref="katar:m.24"]').click();
  await expect(page.locator('.anl .atif-panel')).toContainText('dört ay');

  await page.click('#t-olaylar');
  await page.locator('.olay').first().getByRole('radio').first().check(); await page.locator('[data-olay="0"]').click();
  await expect(page.locator('.olay').first().locator('.olay-cevap')).toContainText('Ne yapılır?');

  await page.click('#t-mevzuat'); await page.fill('#ara-q', 'teknik ret'); await page.click('#ara-form button');
  await expect(page.locator('#ara-sonuc')).toContainText('PEM m.30');
  expect(hatalar).toEqual([]); expect(istekler).toEqual([]);
});

test('Menşe: telefonda ve bilgisayarda hiçbir bölüm yana taşmaz', async ({ page }) => {
  for (const [w, h] of [[390, 844], [1366, 850]]) {
    await page.setViewportSize({ width: w, height: h }); await page.goto('/mense/');
    for (const s of SEKMELER) {
      await page.click('#t-' + s);
      await page.locator('#' + s).evaluate(b => b.querySelectorAll('details').forEach(d => { d.open = true; }));
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${s} ${w}`).toBeLessThanOrEqual(0);
    }
  }
});
