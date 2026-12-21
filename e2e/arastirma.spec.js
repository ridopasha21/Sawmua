import { test, expect } from '@playwright/test';

test('Araştırma: tek kutuda GTİP ve mevzuat sonuçları ayrı başlıklarla', async ({ page }) => {
  await page.goto('/kart/');
  await expect(page.getByRole('heading', { level: 1, name: 'Araştırma' })).toBeVisible();
  await page.fill('#q', 'yolcu');
  const ol = page.locator('#oneriler');
  await expect(ol.locator('.oneri-grup').first()).toContainText('GTİP');
  await expect(ol.locator('.oneri-grup').nth(1)).toContainText('Mevzuat ve rehberler');
  await expect(ol.locator('.oneri-mevzuat').first()).toBeVisible();
  // Kodla aramada yalnız GTİP sonuçları
  await page.fill('#q', '8516.32');
  await expect(ol.locator('button').first()).toContainText('8516.32');
  await expect(ol.locator('.oneri-grup')).toHaveCount(0);
});

test('Araştırma: rehber sonucu sayfadaki rehberi açar; KEMT bağlantısı ve kopyalama düğmesi', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011');
  await expect(page.getByRole('link', { name: 'KEMT varakasına geç' })).toHaveAttribute('href', '../kemt/');
  await expect(page.getByRole('button', { name: 'GTİP’i kopyala' })).toBeVisible();
  await page.fill('#q', 'KEMT');
  const rehber = page.locator('#oneriler .oneri-mevzuat button').first();
  await expect(rehber).toBeVisible();
  await rehber.click();
  await expect(page.locator('#rehberler details[open]')).toHaveCount(1);
});

test('Ana sayfa: altı çalışma yeri', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.tool-card')).toHaveCount(6);
  await expect(page.locator('.nav-list .nav-link')).toHaveText([/Ana sayfa/, /Araştırma/, /KEMT varakası/, /Tarife Karşılaştırma/, /Yabancı plakalı taşıt/, /Yolcu muayenesi/, /GTİP sörfü/]);
});

test('Araştırma: tarife saptırması riski katlanmış; açınca iki yönlü liste ve ihtisas satırı', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011');
  const kap = page.locator('#saptirma-kap');
  await expect(kap).not.toHaveAttribute('open', '');
  await kap.locator('summary').click();
  await expect(page.locator('#saptirma h3')).toHaveText(['Bu eşya şu kodlara saptırılabilir', 'Bu kod beyan edildiyse eşya aslında şu olabilir'], { timeout: 15000 });
  await expect(page.locator('#saptirma .saptirma-liste').first()).toContainText('8516.90');
  await expect(page.locator('#belgeler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'İhtisas gümrüğü' }) })).toContainText('Bilgi');
  await page.goto('/kart/?gtip=220830300000');
  await expect(page.locator('#belgeler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'İhtisas gümrüğü' }) })).toContainText('Alkollü içkiler');
});

test('Araştırma: menşeye göre vergiler tablosu ve seçilen menşe için İGV', async ({ page }) => {
  await page.goto('/kart/?gtip=640399930000');
  // Geniş ekranda “Bütün menşeler” tablosu açık gelir.
  await expect(page.locator('#mense-kap')).toHaveAttribute('open', '');
  const t = page.locator('#mense-tablo table');
  await expect(t).toBeVisible();
  await expect(t.locator('tbody tr').first()).toContainText('%0');
  await expect(t).toContainText('Pakistan');
  await page.selectOption('#mense', 'Çin');
  await expect(page.locator('#vergiler')).toContainText('Menşe Çin: İGV %40');
  await expect(page.locator('#mense-tablo tr.secili')).toContainText('%40');
});

test('Araştırma: mobilde bütün bölümlere kısayoldan geçilir ve BTB açılır', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/');
  const nav = page.getByRole('navigation', { name: 'Araştırma bölümleri' });
  await expect(nav.getByRole('link', { name: 'BTB arama', exact: true })).toHaveAttribute('href', '../gtip/#btb');
  await expect(nav.getByRole('link', { name: 'BTB emsalleri' })).toBeHidden();
  await page.getByRole('link', { name: '8516.32.00.00.11', exact: true }).first().click();
  await expect(nav.getByRole('link')).toHaveCount(9);
  expect(await nav.evaluate(el => Boolean(el.compareDocumentPosition(document.querySelector('.kart-agac')) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  for (const [ad, hedef] of [
    ['Vergiler', '#vergi-bolum'], ['Belgeler ve izinler', '#belge-bolum'],
    ['Gözetim ve önlemler', '#onlem-bolum'], ['BTB emsalleri', '#btb-kap'],
    ['Tarife karşılaştırma', '#saptirma-kap'], ['Kod ve fasıl notları', '#kod-ayrinti'],
    ['Mevzuat ve rehberler', '#mevzuat'], ['Takip listem', '#takip-bolum'], ['Veri güncelliği', '#guncel-bolum'],
  ]) {
    await nav.getByRole('link', { name: ad, exact: true }).click();
    await expect(page.locator(hedef)).toBeInViewport();
    await expect(page).toHaveURL(url => url.hash === hedef);
  }
  await expect(page.locator('#btb-kap')).toHaveAttribute('open', '');
  await expect(page.locator('#saptirma-kap')).toHaveAttribute('open', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('Araştırma: BTB doğrudan bağlantısı ve iki temada kısayol kontrastı', async ({ page }) => {
  await page.goto('/kart/?gtip=401519000019#btb-kap');
  await expect(page.locator('#btb-kap > summary')).toBeFocused();
  await expect(page.locator('#btb-kap')).toBeInViewport();
  await expect(page.locator('#btb .btb-kayit').first()).toBeVisible();
  for (const theme of ['light', 'dark']) {
    const contrast = await page.evaluate(theme => {
      document.documentElement.dataset.theme = theme;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext('2d');
      const luma = color => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const rgb = [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3).map(n => n / 255)
          .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
        return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
      };
      return [...document.querySelectorAll('.kisayol-liste a:not([hidden])')].map(a => {
        const { color, backgroundColor } = getComputedStyle(a);
        const p = luma(color) + .05, q = luma(backgroundColor) + .05;
        return Math.max(p, q) / Math.min(p, q);
      });
    }, theme);
    expect(contrast).toHaveLength(9);
    for (const ratio of contrast) expect(ratio).toBeGreaterThanOrEqual(4.5);
  }
});
