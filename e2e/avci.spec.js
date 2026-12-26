import { test, expect } from './ortak.js';

test('Tarife Karşılaştırma ana sayfa menüsünden mevcut adresiyle açılır', async ({ page }) => {
  await page.goto('/');
  await page.locator('.nav-grup > summary').click();
  await page.locator('.nav-list').getByRole('link', { name: /Tarife Karşılaştırma/ }).click();
  await expect(page).toHaveURL(/\/avci\/$/);
  await expect(page).toHaveTitle('Tarife Karşılaştırma · sawmua');
  await expect(page.getByRole('heading', { name: 'Tarife Karşılaştırma', exact: true })).toBeVisible();
});

test.describe('Tarife Karşılaştırma', () => {
  test('parça koduyla beyan edilen saç kurutucu: alternatif, risk, kontrol ve tablo', async ({ page }) => {
    const hatalar = [];
    page.on('pageerror', e => hatalar.push(e.message));
    page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
    const istekler = [];
    page.on('request', r => { if (r.method() !== 'GET') istekler.push(r.url()); });
    await page.goto('/avci/');
    await expect(page.locator('#yz-durum')).toContainText('gönderilmez');
    await page.fill('#gtip', '8516.90.00.00.15');
    await page.fill('#aciklama', 'Elektrikli saç kurutma makinesi, el tipi saç kurutucu 2000 W');
    await page.locator('.avci-ek summary').click();
    await page.fill('#kiymet', '10000');
    await page.click('#analiz-dugme');
    await expect(page.locator('.avci-ozet')).toBeVisible({ timeout: 30000 });
    await expect(page.locator('.avci-rozet')).toHaveText(/İnceleme gerekli|Kontrol önerilir/);
    await expect(page.locator('.avci-karsi')).toContainText('8516.31');
    await expect(page.locator('.avci-kontrol li').first()).toBeVisible();
    await expect(page.locator('.avci-tablo tbody tr')).toHaveCount(17);
    await expect(page.locator('.avci-fark').first()).toContainText('TL');
    expect(istekler).toEqual([]);
    expect(hatalar).toEqual([]);
    expect(await page.evaluate(() => Object.keys(localStorage).filter(k => !k.includes('theme')))).toEqual([]);
  });

  test('yalnız GTİP ve geçersiz kod', async ({ page }) => {
    await page.goto('/avci/?gtip=851632000011');
    await expect(page.locator('#gtip')).toHaveValue('8516.32.00.00.11');
    await page.click('#analiz-dugme');
    await expect(page.locator('.avci-ozet')).toBeVisible({ timeout: 30000 });
    await expect(page.locator('.avci-rozet')).not.toHaveText('İnceleme gerekli');
    await expect(page.locator('#sonuc')).toContainText('Eksik bilgiler');
    await page.fill('#gtip', '9999.99.99.99.99');
    await page.click('#analiz-dugme');
    await expect(page.locator('#sonuc')).toContainText('Yetersiz veri');
    await page.fill('#gtip', '8516');
    await page.click('#analiz-dugme');
    await expect(page.locator('#sonuc')).toContainText('12 haneli');
  });

  test('yalnız GTİP: karışabilecek pozisyon BTB numarasıyla, risk derecesi olmadan', async ({ page }) => {
    await page.goto('/avci/?gtip=441892000000');
    await page.click('#analiz-dugme');
    await expect(page.locator('.avci-rozet')).toHaveText('Ön tarama', { timeout: 30000 });
    await expect(page.locator('#sonuc')).toContainText('Bu kodla karışabilecek GTİP’ler');
    const ilk = page.locator('.avci-alt').first();
    await expect(ilk).toContainText('44.12');
    await expect(ilk).toContainText(/TR\d{12}/);
    await expect(ilk).toContainText('gözetim');
    await ilk.locator('.avci-karar > summary').click();
    await expect(ilk.locator('.avci-karar article').first()).toContainText('Gerekçe');
    await expect(page.locator('.avci-tablo')).toContainText('Tarife kontenjanı');
    await expect(page.locator('.avci-tablo')).toContainText('Eşya kullanılmışsa');
  });

  test('cetvelde adı geçmeyen eşya tanınır, tanınmayan ad için kod yerine soru çıkar', async ({ page }) => {
    await page.goto('/avci/?gtip=392690979029');
    await page.fill('#aciklama', 'puset');
    await page.click('#analiz-dugme');
    await expect(page.locator('.avci-karsi')).toContainText('8715', { timeout: 30000 });
    await expect(page.locator('.avci-btb-liste li').first()).toBeVisible();
    await page.fill('#aciklama', 'zırtapoz fışkıran');
    await page.click('#analiz-dugme');
    await expect(page.locator('.avci-sorular li').first()).toBeVisible();
    await expect(page.locator('.avci-alt')).toHaveCount(0);
    await page.getByRole('button', { name: 'Açıklamaya dön' }).click();
    await expect(page.locator('#aciklama')).toBeFocused();
  });

  test('işlem tarihinden sonra başlayan Türk BTB’si görünmez, tarama kapsamı açıklanır', async ({ page }) => {
    await page.goto('/avci/?gtip=950300210000');
    await page.locator('.avci-ek summary').click();
    await page.fill('#tarih', '2026-01-01');
    await page.fill('#aciklama', 'Ayak ve gövde iskeleti ahşaptan, gövde ve başlık kısmının içi elyaf dolgulu mensucattan, insan şeklinde English Home 10048776001');
    await page.click('#analiz-dugme');
    await expect(page.locator('#sonuc')).toContainText('Tarama, o gün geçerli olan tüm kararların arşivi değildir.', { timeout: 30000 });
    await expect(page.locator('#sonuc')).not.toContainText('TR340000260055');
    await page.fill('#tarih', '2026-03-30');
    await page.click('#analiz-dugme');
    await expect(page.locator('.avci-btb-liste')).toContainText('TR340000260055', { timeout: 30000 });
    await expect(page.locator('.avci-btb-liste li').filter({ hasText: 'TR340000260055' })).toContainText('Başlangıç tarihi: 30.03.2026');
    await page.fill('#aciklama', 'zırtapoz fışkıran');
    await page.click('#analiz-dugme');
    await expect(page.locator('.avci-btb')).toContainText('Taranan kayıtlarda');
    await expect(page.locator('.avci-btb')).toContainText('Bu, Bakanlık kayıtlarında hiç karar olmadığı anlamına gelmez.');
  });

  test('BTB kararları yüklenemezse eksik kaynak yazılır, analiz sürer', async ({ page }) => {
    await page.route('**/data/btb/*.json', r => r.abort());
    await page.goto('/avci/?gtip=441892000000');
    await page.click('#analiz-dugme');
    await expect(page.locator('#sonuc')).toContainText('Yüklenemeyen kaynak: BTB kararları', { timeout: 30000 });
    await expect(page.locator('.avci-ozet')).toBeVisible();
  });

  for (const [ad, tema] of [['açık', 'light'], ['koyu', 'dark']]) test('telefon genişliğinde yatay taşma yok (' + ad + ' tema)', async ({ page }) => {
    await page.emulateMedia({ colorScheme: tema });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/avci/?gtip=441892000000');
    for (const metin of ['', 'Kontrplak görünümlü çok katlı ahşap panel', 'zırtapoz fışkıran']) {
      await page.fill('#aciklama', metin);
      await page.click('#analiz-dugme');
      await expect(page.locator('.avci-ozet')).toBeVisible({ timeout: 30000 });
      for (const d of await page.locator('#sonuc details').all()) await d.evaluate(n => { n.open = true; });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), metin).toBeLessThanOrEqual(0);
      const kucuk = await page.locator('#sonuc summary, #sonuc button').evaluateAll(l => l.filter(n => n.getBoundingClientRect().height < 24).map(n => n.textContent.slice(0, 60)));
      expect(kucuk).toEqual([]);
    }
  });
});
