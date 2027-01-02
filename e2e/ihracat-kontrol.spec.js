import { test, expect } from './ortak.js';

// İhracat kontrolü ayrı sayfa değildir: yalnız ilgili GTİP’te, Araştırma kartının “Belgeler ve izinler” bölümünde tek kapalı satır.
const sigar = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

for (const [tema, en] of [['light', 390], ['dark', 390], ['light', 1280]]) test(`İhracat kontrolü: kapalı satır açılır, taşmaz (${tema}, ${en})`, async ({ page }, bilgi) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema }); await page.setViewportSize({ width: en, height: 844 });
  await page.goto('/kart/?gtip=440795990000#tum-bilgiler');
  const p = page.locator('#belge-bolum .ihr-panel');
  await expect(p).toHaveCount(1); await expect(p).not.toHaveAttribute('open');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse şartlı kayıt, şartlı CITES belgesi · yasak olabilir');
  await p.locator('summary').first().click();
  await expect(p.locator('[data-no=Y5] .ptr-sonuc')).toHaveText('Doğrulanmadı');
  await expect(p.locator('[data-no=K48] .ptr-sonuc')).toHaveText('Kod listede, şarta bağlı');
  await expect(p.locator('[data-tur=yasak]')).toContainText('dışbudak');
  expect(await sigar(page)).toBe(true); expect(hatalar).toEqual([]);
  await p.scrollIntoViewIfNeeded(); await p.screenshot({ path: bilgi.outputPath('ihracat.png') });
});

test('İhracat kontrolü: kod değişince yenilenir, ilgisiz kodda satır yok; kesin olmayan “olabilir” yazar', async ({ page }) => {
  await page.goto('/kart/?gtip=121190860018#tum-bilgiler');
  const p = page.locator('.ihr-panel');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse kayıt olabilir');
  await page.fill('#q', '842410000011'); await page.press('#q', 'Enter');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse şartlı yasak, şartlı izin');
  await expect(p).toHaveCount(1);
  await page.fill('#q', '610910000000'); await page.press('#q', 'Enter');
  await expect(page.locator('#belgeler .onlem-satir').first()).toBeVisible();
  await expect(p).toHaveCount(0);
});

test('İhracat kontrolü: koda bağlanamayan maddeler GTİP seçmeden de açılır', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/#ihracat-genel');
  const g = page.locator('#ihracat-genel');
  await expect(g).toHaveAttribute('open', '');
  await expect(g.locator('li')).toHaveCount(16);
  await expect(g).toContainText('Datça hurması'); await expect(g).toContainText('ihracatın serbest olduğu anlamına gelmez');
  expect(await sigar(page)).toBe(true);
});

for (const [tema, en] of [['light', 390], ['dark', 1280]]) test(`İhracat kontrolü: kimyasal silah maddesi, kodu değişen satır ve uzun madde adı taşmaz (${tema}, ${en})`, async ({ page }, bilgi) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema }); await page.setViewportSize({ width: en, height: 844 });
  await page.goto('/kart/?gtip=293159900011#tum-bilgiler');
  const p = page.locator('#belge-bolum .ihr-panel');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse yasak, izin olabilir');
  await p.locator('summary').first().click();
  await expect(p.locator('[data-no=S1] .ptr-sonuc')).toHaveText('Madde listede, kod karşılığı teyit gerekli');
  await expect(p.locator('[data-no=S1]')).toContainText('2931.39.90.00.14');
  await expect(p.locator('[data-no=S1b]')).toContainText('uygunluk belgesi');
  await p.screenshot({ path: bilgi.outputPath('kimyasal.png') });
  await page.fill('#q', '293149800029'); await page.press('#q', 'Enter');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse yasak, izin olabilir');
  await p.locator('summary').first().click();
  await expect(p.locator('[data-no=S1] .ptr-sonuc')).toHaveText('Doğrulanmadı');
  // Bu kodda sayfanın tarife ağacı dar ekranda ayrıca taşıyor; burada yalnız ihracat satırı ölçülür.
  expect(await p.evaluate(e => e.scrollWidth <= e.clientWidth && e.getBoundingClientRect().right <= innerWidth)).toBe(true); expect(hatalar).toEqual([]);
});

for (const [tema, en] of [['light', 390], ['dark', 1280]]) test(`İhracat kontrolü: CITES belgesi, kota ve uzun tür listesi taşmaz (${tema}, ${en})`, async ({ page }, bilgi) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema }); await page.setViewportSize({ width: en, height: 844 });
  await page.goto('/kart/?gtip=030192100000#tum-bilgiler');
  const p = page.locator('#belge-bolum .ihr-panel');
  await expect(p.locator('summary').first()).toContainText('şartlı CITES belgesi');
  await p.locator('summary').first().click();
  await expect(p.locator('[data-no=C1]')).toContainText('Anguilla anguilla');
  await expect(p.locator('[data-no=C1]')).toContainText('Belgeyi veren: ');
  await expect(p.locator('[data-no=C3]')).toContainText('kota');
  await page.fill('#q', '440795990000'); await page.press('#q', 'Enter');
  await expect(p.locator('summary').first()).toContainText('yasak olabilir');
  await p.locator('summary').first().click();
  await expect(p.locator('[data-no=C2]')).toContainText('Swietenia macrophylla');
  await p.locator('[data-no=C2]').screenshot({ path: bilgi.outputPath('cites.png') });
  expect(await sigar(page)).toBe(true); expect(hatalar).toEqual([]);
});

for (const [tema, en] of [['light', 390], ['dark', 1280]]) test(`İhracat kontrolü: IMEI ve BTK uygunluk yazısı (${tema}, ${en})`, async ({ page }, bilgi) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema }); await page.setViewportSize({ width: en, height: 844 });
  await page.goto('/kart/?gtip=851713000019#tum-bilgiler');
  const p = page.locator('#belge-bolum .ihr-panel');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse şartlı BTK uygunluk yazısı');
  await p.locator('summary').first().click();
  await expect(p.locator('[data-no=B1] .ptr-sonuc')).toHaveText('Tebliğ kod yazmıyor, şarta bağlı');
  await expect(p.locator('[data-no=B1]')).toContainText('Yazıyı veren: Bilgi Teknolojileri');
  await expect(p.locator('[data-tur=imei]')).toContainText('Tek Pencere');
  await p.screenshot({ path: bilgi.outputPath('imei.png') });
  expect(await p.evaluate(e => e.scrollWidth <= e.clientWidth && e.getBoundingClientRect().right <= innerWidth)).toBe(true); expect(hatalar).toEqual([]);
});

for (const [tema, en] of [['light', 390], ['dark', 1280]]) test(`İhracat kontrolü: zararlı kimyasal bildirimi ve yasağı (${tema}, ${en})`, async ({ page }, bilgi) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema }); await page.setViewportSize({ width: en, height: 844 });
  await page.goto('/kart/?gtip=290382000000#tum-bilgiler');
  const p = page.locator('#belge-bolum .ihr-panel');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse şartlı yasak, şartlı ihracat bildirimi');
  await p.locator('summary').first().click();
  await expect(p.locator('[data-no=Z1]')).toContainText('Aldrin (CAS 309-00-2)');
  await expect(p.locator('[data-no=Z1] .ptr-sonuc')).toHaveText('Ek’teki kod, eşya kapsamı teyit edilmeli');
  await expect(p.locator('[data-no=Z2]')).toContainText('Yazıyı veren: Çevre');
  await expect(p.locator('[data-tur=bildirim]')).toContainText('35 gün');
  await p.screenshot({ path: bilgi.outputPath('zararli.png') });
  await page.fill('#q', '380859000000'); await page.press('#q', 'Enter');
  await p.locator('summary').first().click();
  await p.locator('[data-no=Z2] details summary').click();
  await expect(p.locator('[data-no=Z2] details li').first()).toBeVisible();
  await p.screenshot({ path: bilgi.outputPath('zararli-liste.png') });
  expect(await p.evaluate(e => e.scrollWidth <= e.clientWidth && e.getBoundingClientRect().right <= innerWidth)).toBe(true); expect(hatalar).toEqual([]);
});

for (const [tema, en] of [['light', 390], ['dark', 1280]]) test(`İhracat kontrolü: petrol, LPG ve asfaltta karayolu ve demiryolu kısıtı (${tema}, ${en})`, async ({ page }, bilgi) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema }); await page.setViewportSize({ width: en, height: 844 });
  await page.goto('/kart/?gtip=271019440011#tum-bilgiler');
  const p = page.locator('#belge-bolum .ihr-panel');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse karayolu ve demiryolu kısıtı');
  await p.locator('summary').first().click();
  await expect(p.locator('[data-no=P1] .ptr-sonuc')).toHaveText('Kod EPDK kararında');
  await expect(p.locator('[data-no=P1]')).toContainText('İzni veren kurum: Ticaret Bakanlığı');
  await expect(p.locator('[data-no=P1] .ptr-dayanak a')).toHaveCount(4);
  await expect(p.locator('[data-tur=tasima]')).toContainText('deniz, hava ve boru hattıyla');
  await p.screenshot({ path: bilgi.outputPath('petrol.png') });
  expect(await p.evaluate(e => e.scrollWidth <= e.clientWidth && e.getBoundingClientRect().right <= innerWidth)).toBe(true); expect(hatalar).toEqual([]);
});

for (const [tema, en] of [['light', 390], ['dark', 1280]]) test(`İhracat kontrolü: harp malzemesinde izin ve transit yazısı ayrı gösterilir, taşmaz (${tema}, ${en})`, async ({ page }, bilgi) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema }); await page.setViewportSize({ width: en, height: 844 });
  await page.goto('/kart/?gtip=930200000000#tum-bilgiler');
  const p = page.locator('#belge-bolum .ihr-panel');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse izin, transitte uygunluk yazısı olabilir');
  await p.locator('summary').first().click();
  for (const no of ['İ1', 'H1']) await expect(p.locator(`[data-no=${no}] .ptr-sonuc`)).toHaveText('Doğrulanmadı');
  await expect(p.locator('[data-no=H1]')).toContainText('Yazıyı veren: Ticaret Bakanlığı');
  await expect(p.locator('[data-no=İ1] .ptr-dayanak a').nth(1)).toHaveAttribute('href', /20260630-2\.htm$/);
  expect(await sigar(page)).toBe(true); expect(hatalar).toEqual([]);
  await p.scrollIntoViewIfNeeded(); await p.screenshot({ path: bilgi.outputPath('harp.png') });
});

test('İhracat kontrolü: harp malzemesinde tarih geriye alınınca 2026 listesinin hükmü ve bağlantısı görünmez', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const p = page.locator('#belge-bolum .ihr-panel'), ac = async t => { await page.goto('/kart/?gtip=930200000000&tarih=' + t + '#tum-bilgiler'); await p.locator('summary').first().click(); };
  await ac('2026-03-16');
  await expect(p.locator('[data-no=İ1]')).toContainText('seçilen tarihteki liste işlenmedi'); await expect(p.locator('[data-no=H1]')).toHaveCount(0);
  await ac('2026-06-29');
  for (const no of ['İ1', 'H1']) { await expect(p.locator(`[data-no=${no}]`)).toContainText('seçilen tarihteki liste işlenmedi'); await expect(p.locator(`[data-no=${no}]`)).not.toContainText('Liste m.1/1'); }
  await expect(p.locator('a[href*="20260630-2"]')).toHaveCount(0);
  await ac('2026-06-30');
  await expect(p.locator('[data-no=İ1]')).toContainText('Liste m.1/1-i-5'); await expect(p.locator('[data-no=H1] a[href*="20260630-2"]')).toHaveCount(1);
});
