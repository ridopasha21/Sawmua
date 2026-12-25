import { test, expect } from './ortak.js';

test('Muayene menüsünden ihracat ve transit iki ayrı giriş olarak açılır', async ({ page }) => {
  await page.goto('/');
  const menu = page.locator('.mua-grup');
  await menu.locator('summary').click();
  await menu.getByRole('link', { name: /İhracat ve Özel Gümrük Rejimleri/ }).click();
  await expect(page.locator('h1')).toContainText('İhracat');
  await expect(page.locator('#rehber-sekmeler a')).toHaveCount(6);
  await page.locator('[data-mode="transit"]').click();
  await expect(page.locator('h1')).toContainText('Transit');
  await expect(page.getByRole('navigation', { name:'Muayene araçları' }).getByRole('link', { name:'Hızlı Kargo' })).toBeVisible();
});

test('İhracat: kod yönlendirir, eksik HİR izni kesin sonuç vermez, PDF işaretliyken çalışır', async ({ page }) => {
  await page.goto('/muayene-rehber/?mod=ihracat#islem');
  const f = page.locator('#rehber-form');
  await f.locator('[name="date"]').fill('2026-12-25');
  await f.locator('[name="description"]').fill('ÖRNEK_GİRDİ_GİZLİ');
  await f.locator('[name="amount"]').fill('1 adet');
  await f.locator('[name="code"]').fill('2100');
  await f.getByRole('button', {name:'Beyannamemi İncele'}).click();
  await expect(page.locator('.rehber-status')).toHaveAttribute('data-status','eksik');
  await expect(page.locator('#rehber-sonuc')).toContainText('İşlem türü:');
  const first = page.locator('.rehber-checks select').first();
  await expect(first).toHaveValue('');
  await first.selectOption('review');
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const print = page.locator('#rehber-baski');
  await expect(print).toContainText('İnceleme gerekli');
  await expect(print).toContainText('İşaretlenmedi');
  await expect(print).not.toContainText('ÖRNEK_GİRDİ_GİZLİ');
  await expect(print).not.toContainText('2100:');
  await f.locator('[name="permit"]').selectOption('yes');
  await expect(page.locator('#rehber-sonuc')).toBeEmpty();
});

test('Mobil transit: mühür riski, rol, delil ve kaynak gösterilir; örnek numara dışarı çıkmaz', async ({ page }) => {
  await page.setViewportSize({width:390,height:800});
  const outbound = [];
  page.on('request', r => { if (r.method() !== 'GET' || !r.url().startsWith('http://127.0.0.1:4173/')) outbound.push(r.url()); });
  await page.goto('/muayene-rehber/?mod=transit#islem');
  const f = page.locator('#rehber-form');
  await f.locator('[name="date"]').fill('2026-12-25');
  await f.locator('[name="transitType"]').selectOption('ortak');
  await f.locator('[name="stage"]').selectOption('varis');
  await f.locator('[name="description"]').fill('Makine parçası');
  await f.locator('[name="amount"]').fill('2 kap');
  await f.locator('[name="sampleMrn"]').fill('GIZLI_EGITIM_17');
  await f.locator('[name="seal"]').selectOption('broken');
  await f.locator('[name="issue"]').selectOption('eksik');
  await f.getByRole('button', {name:'Transit Beyannamesinde Ne Yapmalıyım?'}).click();
  await expect(page.locator('.rehber-status')).toHaveAttribute('data-status','risk');
  const out = page.locator('#rehber-sonuc');
  await expect(out).toContainText('Mühür');
  await expect(out).toContainText('Kap eksiği ve fazlası');
  await expect(out).toContainText('m.240/1');
  await expect(out).not.toContainText('GIZLI_EGITIM_17');
  await out.getByText('Yargısal risk', {exact:true}).click();
  await expect(out.getByRole('link', {name:/Yaptırım dayanakları/})).toHaveAttribute('href',/^\.\.\/mevzuat\//);
  await expect(page.locator('#rehber-sonuc').locator('details').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(outbound).toEqual([]);
});
test('Eğitim: vaka yanıtı kullanıcı seçmeden açılmaz ve testten ayrı kalır', async ({ page }) => {
  await page.goto('/muayene-rehber/?mod=transit#analiz');
  const scenario = page.locator('#analiz');
  await expect(scenario.getByRole('radio')).toHaveCount(5);
  await expect(scenario.getByText('En uygun yaklaşım:',{exact:false})).toHaveCount(0);
  await scenario.getByRole('radio').first().check();
  await scenario.getByRole('button', {name:'Yanıtı değerlendir'}).click();
  await expect(scenario.getByText('En uygun yaklaşım:',{exact:false})).toBeVisible();
  await page.locator('#rehber-sekmeler a[href="#testler"]').click();
  const tests = page.locator('#testler');
  await tests.getByRole('button',{name:'Testi başlat'}).click();
  await expect(tests.getByRole('radio')).toHaveCount(5);
  await expect(tests.getByText('En uygun yaklaşım:',{exact:false})).toHaveCount(0);
});
