import { expect, test } from './ortak.js';
import { cevrimdisiAraclar } from '../modules/cevrimdisi-ekran.js';

for (const ad of cevrimdisiAraclar) test('Çevrimdışı ekran: ' + (ad || 'ana sayfa'), async ({ page, context }) => {
  test.setTimeout(160_000);
  const link = ad ? '/' + ad + '/' : '/';
  const hata = [], eksik = [];
  page.on('pageerror', x => hata.push(x.message));
  await page.goto(link);
  await page.getByText('Çevrimdışı kullanım', { exact: true }).click();
  await page.getByRole('button', { name: 'Bu ekranı çevrimdışı kullanıma hazırla' }).click();
  await expect(page.locator('.arac-cevrimdisi [role=status]')).toContainText('Bu cihazda hazır', { timeout: 115_000 });
  await context.route('**/*', route => route.abort());
  await context.setOffline(true);
  page.on('response', r => { if (r.status() === 503) eksik.push(r.url()); });
  await page.reload();
  await expect(page.locator('.arac-cevrimdisi [role=status]')).toContainText('Çevrimdışı kopya.');
  await expect(page.locator('main')).toBeVisible();
  if (ad === 'kemt') {
    await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
    const dialog = page.locator('#row-dialog');
    await dialog.locator('input[name=gtip]').fill('6205.20');
    const list = dialog.getByRole('listbox', { name: 'GTİP önerileri' });
    await expect(list.getByRole('option')).toHaveCount(3);
    await expect(list.getByRole('option').first()).toContainText('Denimden');
    const alan = name => dialog.locator('input[name="' + name + '"]');
    await alan('description').fill('Tarayıcı testi');
    await alan('taxDate').fill('2026-12-17');
    await alan('quantity').fill('1');
    await alan('unit').fill('adet');
    await alan('directValue').fill('11000');
    await alan('gtip').fill('851632');
    await list.getByRole('option', { name: /8516\.32\.00\.00\.19/ }).click();
    await expect(alan('kdv-rate')).toHaveValue('20');
    await dialog.getByRole('button', { name: 'Hesapla', exact: true }).click();
    await expect(dialog.locator('#calc-preview')).toContainText('7690,00 TL');
    await dialog.getByRole('button', { name: 'Kaydet ve kapat', exact: true }).click();
    await expect(page.locator('#lines tbody tr')).toHaveCount(1);
  }
  if (ad === 'mevzuat') {
    await page.getByRole('searchbox', { name: 'Ara' }).fill('gk 235');
    await page.getByRole('link', { name: /Gümrük Kanunu, madde 235/ }).click();
    await expect(page.getByRole('heading', { name: 'Gümrük Kanunu', level: 1 })).toBeVisible();
    await expect(page.locator('#m-235')).toContainText('Madde 235');
  }
  expect(hata).toEqual([]);
  expect(eksik).toEqual([]);
});

test('KEMT çevrimdışı paneli masaüstünde sepet sütunlarını kaydırmaz', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/kemt/');
  const panel = page.locator('main.workspace > .arac-cevrimdisi');
  await expect(panel).toBeVisible();
  const konum = async () => Promise.all([
    panel.boundingBox(), page.locator('.workspace > .controls').boundingBox(),
    page.locator('#kemt-summary').boundingBox(),
  ]);
  for (const genislik of [1280, 1131, 1130]) {
    await page.setViewportSize({ width: genislik, height: 800 });
    const [ayar, alan, ozet] = await konum();
    expect(Math.abs(ayar.x - alan.x)).toBeLessThan(2);
    if (genislik > 1130) {
      expect(alan.x + alan.width).toBeLessThan(ozet.x);
      expect(Math.abs(alan.y - ozet.y)).toBeLessThan(2);
      expect(Math.abs(ayar.x + ayar.width - ozet.x - ozet.width)).toBeLessThan(2);
    }
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.locator('#event-date').fill('2026-12-22');
  await page.locator('#tax-bank > summary').click();
  await page.locator('#hazir > summary').click();
  await page.locator('#hazir-ara').fill('Parfüm (EDP) 50');
  await page.locator('#hazir-esyalar article').getByRole('button', { name: /sepete ekle/ }).click();
  await expect(page.locator('#bank-cart')).toContainText('Tahmini CIF: 3.850,00 TL');
});
