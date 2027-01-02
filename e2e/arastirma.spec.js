import { test, expect } from './ortak.js';
import { readFileSync } from 'node:fs';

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

test('Araştırma: rehber sonucu sayfadaki rehberi açar; kartta KEMT yönlendirmesi yok, kopyalama düğmesi', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011');
  await expect(page.locator('.kart-eylem')).not.toContainText('KEMT');
  await expect(page.getByRole('button', { name: 'GTİP’i kopyala' })).toBeVisible();
  await page.fill('#q', 'KEMT');
  const rehber = page.locator('#oneriler .oneri-mevzuat button').first();
  await expect(rehber).toBeVisible();
  await rehber.click();
  await expect(page.locator('#rehberler details[open]')).toHaveCount(1);
});

test('Ana sayfa: işe göre giriş, bölümler, hızlı hesap ve kullanım anlatımı', async ({ page }) => {
  await page.goto('/');
  const content = page.locator('#workspace');
  await expect(content.getByRole('heading', { level: 2 })).toHaveText(['Bütün bölümler', 'Vergi hesapla', 'Nasıl kullanılır?', 'Gümrükte kimse yalnız değil.', 'Gözüne bir hata mı takıldı?']);
  const foto = content.locator('.dayanisma img'); await foto.scrollIntoViewIfNeeded(); await expect.poll(() => foto.evaluate(i => i.naturalWidth)).toBeGreaterThan(0);
  await expect(content.locator('.tool-card:visible')).toHaveCount(7);
  await content.locator('.mua-grup > summary').click();
  await expect(content.locator('.mua-grup a.tool-card:visible')).toHaveCount(10);
  await expect(content.locator('.mod-tuslari a')).toHaveText(['Genel vergi', 'Alkol', 'Sigara ve tütün', 'Altın ve ziynet', 'GK 235/3']);
  await expect(page.locator('.nav-list .nav-link')).toHaveText([/Ana sayfa/, /Mevzuat/, /Akademi/, /İngilizce/, /Oyunlar/, /Vergi Masası/, /Araştırma/, /Muayene/, /KEMT varakası/, /Tarife Karşılaştırma/, /GTİP sörfü/, /Yolcu muayenesi/, /Yabancı plakalı taşıt/, /Hızlı kargo/, /İhracat ve Özel Gümrük Rejimleri/, /Transit Muayenesi ve NCTS/, /Menşe/, /Gümrük kıymeti/]);
  await expect(page.locator('.nav-list .nav-link:visible')).toHaveCount(8);
  await page.locator('.nav-list').getByRole('link', { name: /Araştırma/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Araştırma' })).toBeVisible();
  await page.setViewportSize({width: 320, height: 720});
  await page.goto('/');
  expect(await content.evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
  await page.getByRole('navigation', {name: 'Mobil gezinme'}).getByRole('link', {name:'Araştırma', exact:true}).click();
  await expect(page).toHaveURL(/\/kart\/$/);
});

test('Araştırma: tarife saptırması riski katlanmış; açınca iki yönlü liste ve ihtisas satırı', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011#tum-bilgiler');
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
  await page.goto('/kart/?gtip=640399930000#tum-bilgiler');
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
  await expect(nav.getByRole('link')).toHaveCount(15);
  expect(await nav.evaluate(el => Boolean(el.compareDocumentPosition(document.querySelector('.kart-agac')) & Node.DOCUMENT_POSITION_PRECEDING) && el.closest('#kart')!==null)).toBe(true);
  for (const [ad, hedef] of [
    ['Vergiler', '#vergi-bolum'], ['Belgeler ve izinler', '#belge-bolum'],
    ['Gözetim ve önlemler', '#onlem-bolum'], ['BTB emsalleri', '#btb-kap'],
    ['Tarife karşılaştırma', '#saptirma-kap'], ['Fasıl, pozisyon ve alt pozisyon notları', '#kod-ayrinti'],
    ['Gerekçe sayfası', '#gerekce-kap'], ['Ne sormalı?', '#soru-bolum'], ['Kararlarım', '#karar-bolum'],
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
    expect(contrast).toHaveLength(15);
    for (const ratio of contrast) expect(ratio).toBeGreaterThanOrEqual(4.5);
  }
});

test('Araştırma: üst menü telefonda katlanır, masaüstünde hizalı ve görünür', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/kart/?gtip=851632000011');
  const ust = page.locator('.kart-ust');
  const ac = ust.getByRole('button', { name: 'Menü' });
  const moduller = ust.locator('#kart-moduller');
  await expect(ust.getByText('Tarife Araştırma', { exact: true })).toBeVisible();
  await expect(ac).toHaveAttribute('aria-expanded', 'false');
  await expect(moduller).toBeHidden();
  const tema = ust.locator('[data-theme-toggle]');
  await expect(tema).toBeVisible();
  await tema.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await ac.click();
  await expect(ac).toHaveAttribute('aria-expanded', 'true');
  await expect(moduller.locator('a')).toHaveCount(12);
  const muayene = moduller.locator('.kart-muayene > summary');
  await muayene.click();
  await expect(moduller.getByRole('link', { name: 'Yabancı plakalı taşıt' })).toHaveAttribute('href', '../tasit/');
  await moduller.getByRole('link', { name: 'GTİP sörfü' }).focus();
  await page.keyboard.press('Escape');
  await expect(moduller).toBeHidden();
  await expect(ac).toBeFocused();
  for (const width of [320, 390, 959, 960, 1280]) {
    await page.setViewportSize({ width, height: 780 });
    if (width < 960) {
      await expect(ac).toBeVisible();
      await ac.click();
    } else {
      await expect(ac).toBeHidden();
    }
    await expect(moduller).toBeVisible();
    const yataySigiyor = await ust.evaluate(header =>
      [header, ...header.querySelectorAll('a, button')].filter(e => e.getClientRects().length)
        .every(e => e.getBoundingClientRect().right <= document.documentElement.clientWidth &&
          e.getBoundingClientRect().left >= 0 && e.scrollWidth <= e.clientWidth));
    expect(yataySigiyor, `${width}px`).toBe(true);
    if (width < 960) await ac.click();
  }
  await expect(muayene).toBeVisible();
  if (!await moduller.getByRole('link', { name: 'GTİP sörfü' }).isVisible()) await muayene.click();
  await page.keyboard.press('Escape');
  await expect(moduller.getByRole('link', { name: 'GTİP sörfü' })).toBeHidden();
  await muayene.click();
  await moduller.getByRole('link', { name: 'GTİP sörfü' }).click();
  await expect(page).toHaveURL(/\/sorf\/$/);
});

test('Araştırma: alt pozisyon ve ek notlar cetveldeki ayrı başlıklarıyla gösterilir', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011#kod-ayrinti');
  const kaynak = JSON.parse(readFileSync(new URL('../data/tarife/fasil/85.json', import.meta.url), 'utf8')).notlar;
  const alt = kaynak.indexOf('Alt Pozisyon Notları');
  const ek = kaynak.indexOf('Ek Notlar');
  expect(alt).toBeGreaterThan(0);
  expect(ek).toBeGreaterThan(alt);
  const notlar = page.locator('#notlar');
  const kutu = (baslik) => notlar.locator('details').filter({ has: page.locator('summary').filter({ hasText: new RegExp('^' + baslik + '$') }) });
  await expect(kutu('Fasıl 85 notları').locator('p')).toHaveText(kaynak.slice(0, alt));
  await expect(kutu('Alt Pozisyon Notları').locator('p')).toHaveText(kaynak.slice(alt + 1, ek));
  await expect(kutu('Ek Notlar').locator('p')).toHaveText(kaynak.slice(ek + 1));
  await kutu('Alt Pozisyon Notları').locator('summary').click();
  await expect(kutu('Alt Pozisyon Notları').locator('p').first()).toBeVisible();
  await page.goto('/kart/?gtip=330300100000#kod-ayrinti');
  await expect(kutu('Fasıl 33 notları').locator('summary')).toBeVisible();
  await expect(kutu('Alt Pozisyon Notları')).toHaveCount(0);
});

test('Araştırma: ülke kodu veya adıyla menşe seçilince başlıktaki GV ve İGV yenilenir', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/?gtip=640399930000');
  const ara = page.getByRole('searchbox', { name: 'Ülke adı veya koduyla ara' });
  const sec = page.getByLabel('Menşe ülke', { exact: true });
  const gv = page.locator('#vergiler dt').filter({ hasText: /^GV$/ }).locator('+ dd > .vergi-deger');
  const igv = page.locator('#vergiler dt').filter({ hasText: /^İGV$/ }).locator('+ dd > .vergi-deger');
  await expect(ara).toBeVisible();
  const eskiGV = await gv.textContent(), eskiİGV = await igv.textContent();
  await ara.fill('004');
  await expect(sec.locator('option', { hasText: '004 · Almanya' })).toHaveCount(1);
  await ara.press('Enter');
  await expect(sec).toHaveValue('Almanya');
  await expect(gv).toHaveText('%0');
  await expect(igv).toHaveText('%0');
  await expect(page.locator('#vergiler .vergi-sart')).toHaveText(['Ülke sütunu · şartlı oran', 'Ülke sütunu · şartlı oran']);
  await expect(page.locator('#vergiler .mense-blok').first()).toContainText('Belge: A.TR Dolaşım Belgesi');
  await sec.selectOption('Güney Kore');
  await expect(page.locator('#vergiler .mense-blok').first()).toContainText('Belge: Menşe beyanı (Güney Kore)');
  await ara.fill('cin');
  await expect(sec.locator('option', { hasText: '720 · Çin' })).toHaveCount(1);
  await sec.selectOption('Çin');
  await expect(gv).toHaveText(eskiGV);
  await expect(igv).toHaveText('%40');
  await expect(page.locator('#vergi-not')).toContainText('720 · Çin');
  await expect(page.locator('#vergiler .vergi-sart')).toHaveCount(0);
  await expect(page.locator('#vergiler .mense-blok').first()).toContainText('AB’den geçerli A.TR ile gelirse');
  await page.reload();
  await expect(sec).toHaveValue('Çin');
  await sec.selectOption('');
  await expect(gv).toHaveText(eskiGV);
  await expect(igv).toHaveText(eskiİGV);
});

test('Araştırma: ülke tablosu olmayan tarih için Diğer Ülkeler oranı seçili menşeye yazılmaz', async ({ page }) => {
  await page.goto('/kart/?gtip=640399930000&tarih=2028-01-03&mense=Almanya');
  await expect(page.locator('#vergiler dt').filter({ hasText: /^GV$|^İGV$/ }).locator('+ dd > .vergi-deger')).toHaveText(['Doğrulanmadı', 'Doğrulanmadı']);
});
