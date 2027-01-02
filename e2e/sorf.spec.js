import { readFile } from 'node:fs/promises';
import { xlsxOku } from '../modules/xlsx-mini.js';
import { test, expect, BUGUN } from './ortak.js';

test('GTİP Sörfü: fasıl gezme, önlem süzgeci, ayrıntı ve Excel', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', e => hatalar.push(e.message));
  await page.route('**/data/gumruk/gozetim.json', route => route.fulfill({
    json: { meta: { kontrol: BUGUN }, tebligler: { 'Örnek': { kiymet: 'CIF' } }, kurallar: [['961380000011', 'Örnek', '1800', 'ton-brut', '', 0, 0]] },
  }));
  await page.goto('/sorf/#96');
  await expect(page.locator('.sorf-satir').first()).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#durum')).toContainText('Fasıl 96');
  await page.locator('#onlem-secim label', { hasText: 'Damping' }).click();
  await expect(page.locator('#durum')).toContainText('süzgece uyan');
  const satir = page.locator('.sorf-satir', { hasText: '9613.80.00.00.11' });
  await expect(satir.locator('.sorf-rozet', { hasText: 'Damping' })).toBeVisible();
  await expect(satir.locator('.sorf-rozet', { hasText: '474 vergi haddi:' })).toBeVisible();
  await satir.locator('summary').click();
  await expect(satir.locator('.sorf-git')).toHaveAttribute('href', `../kart/?gtip=961380000011&tarih=${BUGUN}`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#excel')]);
  expect(dl.suggestedFilename()).toBe(`gtip-sorfu-fasil-96-${BUGUN}.xlsx`);
  const [baslik, ...satirlar] = await xlsxOku(await readFile(await dl.path()));
  expect(baslik.slice(0, 9)).toEqual(['GTİP', 'Üst tanımlar', 'Eşyanın tanımı', 'Ürün güvenliği ve denetimi', 'Gözetim', 'GV', 'İGV', 'ÖTV', 'KDV']);
  const hedef = satirlar.find(r => r[0] === '9613.80.00.00.11');
  expect(hedef[1]).not.toBe('');
  expect(hedef[2]).not.toBe('');
  expect(hedef[baslik.indexOf('474 vergi haddi')]).toMatch(/^%\d+/);
  expect(hedef[baslik.indexOf('474 vergi haddi kaynağı')]).toContain('ticaret.gov.tr');
  expect(hedef[4]).toBe('Örnek · Birim CIF eşiği: 1.800 ABD $/ton (brüt ağırlık)');
  // Sonraki fasıl
  await page.locator('#onlem-secim label', { hasText: 'Damping' }).click();
  await page.click('#fasil-sonraki');
  await expect(page.locator('#durum')).toContainText('Fasıl 97');
  // Başka fasıldan kod yazınca o fasla geçer
  await page.fill('#ara', '8517');
  await expect(page.locator('#durum')).toContainText('Fasıl 85', { timeout: 20000 });
  await expect(page.locator('.sorf-kod').first()).toContainText('8517.');
  expect(hatalar).toEqual([]);
});

test('Sörf: cetvel çizgileri eşya adında, GTİP ve bağlantı değişmez', async ({ page }) => {
  await page.goto('/sorf/#05');
  const satir = kod => page.locator('.sorf-satir').filter({ has: page.getByText(kod, { exact: true }) });
  const sac = satir('0501.00.00.00.00');
  await expect(sac.locator('.sorf-tanim')).toContainText('İnsan saçı');
  await expect(sac.locator('.sorf-tanim .sorf-tire')).toHaveCount(0);
  await expect(satir('0502.90.00.00.00').locator('.sorf-tanim .sorf-tire')).toHaveText('-');
  await expect(satir('0502.10.00.10.00').locator('.sorf-tanim .sorf-tire')).toHaveText('- -');

  await page.locator('#ara').fill('851713000011');
  const saat = satir('8517.13.00.00.11');
  await expect(saat.locator('.sorf-tanim')).toHaveText('- - - Akıllı saatler (8517.62 alt pozisyonundakiler hariç)');
  await expect(saat.locator('.sorf-kod')).toHaveText('8517.13.00.00.11');
  await saat.locator('summary').click();
  await expect(saat.locator('.sorf-git')).toHaveAttribute('href', `../kart/?gtip=851713000011&tarih=${BUGUN}`);
});

for (const ekran of [
  { ad: 'mobil koyu', width: 390, height: 844, colorScheme: 'dark' },
  { ad: 'masaüstü açık', width: 1200, height: 900, colorScheme: 'light' },
]) {
  test(`Sörf: GTİP her zaman eşya adının üstünde (${ekran.ad})`, async ({ page }) => {
    await page.setViewportSize({ width: ekran.width, height: ekran.height });
    await page.emulateMedia({ colorScheme: ekran.colorScheme });
    await page.goto('/sorf/#8501');
    await expect(page.locator('#durum')).toHaveText(/Fasıl 85.*GTİP/, { timeout: 20000 });
    for (const [gtip, ad] of [
      ['8501.10.91.00.00', '- - - Üniversal alternatif akım/doğru akım (AC/DC) motorları'],
      ['8501.20.00.90.00', '- - Diğerleri'],
    ]) {
      const satir = page.locator('.sorf-satir').filter({ has: page.getByText(gtip, { exact: true }) });
      const kod = satir.locator('.sorf-kod');
      const tanim = satir.locator('.sorf-tanim');
      await expect(kod).toBeVisible();
      await expect(tanim).toHaveText(ad);
      const [k, t] = await Promise.all([kod.boundingBox(), tanim.boundingBox()]);
      expect(t.y).toBeGreaterThanOrEqual(k.y + k.height);
      expect(t.x).toBe(k.x);
      await expect(satir.locator('.sorf-vergi')).toHaveCount(4);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(ekran.width);
  });
}

test('Sörf: masaüstünde Araştırma yeni sekmede, arama ve kart açık kalır', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto('/sorf/#8501');
  await expect(page.locator('#fasil')).toHaveValue('85');
  await expect(page.locator('#durum')).toHaveText(/Fasıl 85.*GTİP/);
  await page.locator('#ara').fill('850110910000');
  await expect(page).toHaveURL(/#850110910000$/);
  const satir = page.locator('.sorf-satir').filter({ has: page.getByText('8501.10.91.00.00', { exact: true }) });
  await satir.locator('summary').click();
  const baglanti = satir.locator('.sorf-git');
  await expect(baglanti).toHaveAttribute('target', '_blank');
  await expect(baglanti).toHaveAttribute('rel', 'noopener');
  await expect(page.locator('.sidebar a[href="../kart/"]')).toHaveAttribute('target', '_blank');
  const asilAdres = page.url();
  const [yeni] = await Promise.all([page.waitForEvent('popup'), baglanti.click()]);
  await expect(yeni).toHaveURL(/\/kart\/\?gtip=850110910000&tarih=2026-12-22$/);
  await expect(page).toHaveURL(asilAdres);
  await expect(page.locator('#ara')).toHaveValue('850110910000');
  await expect(satir).toHaveAttribute('open', '');
});

test.describe('Sörf dokunmatik mobil', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  test('Araştırma kartı aynı sekmede açılır', async ({ page }) => {
    await page.goto('/sorf/#8501');
    const satir = page.locator('.sorf-satir').filter({ has: page.getByText('8501.10.91.00.00', { exact: true }) });
    await satir.locator('summary').tap();
    const baglanti = satir.locator('.sorf-git');
    await expect(baglanti).not.toHaveAttribute('target');
    await expect(page.locator('.mobile-nav a[href="../kart/"]')).not.toHaveAttribute('target');
    await baglanti.tap();
    await expect(page).toHaveURL(/\/kart\/\?gtip=850110910000&tarih=2026-12-22$/);
    expect(page.context().pages()).toEqual([page]);
  });
});

test('Sörf: pozitif KKDF aynı rozet grubunda, muaf motor ve belirsiz kodda yok', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-21T09:00:00Z'));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/sorf/#851632');
  const ara = page.locator('#ara');
  const satir = kod => page.locator('.sorf-satir').filter({ has: page.getByText(kod, { exact: true }) });
  const airwrap = satir('8516.32.00.00.19');
  const rozet = airwrap.locator('.sorf-rozetler .sorf-rozet').filter({ hasText: /^KKDF$/ });
  await expect(rozet).toBeVisible();
  await expect(rozet).toHaveAttribute('title', /Genel vadeli ithalatta %6/);
  await expect(airwrap.locator('.sorf-vergi')).toHaveCount(4);
  for (const [ham, gtip] of [['850110910000', '8501.10.91.00.00'], ['853951000000', '8539.51.00.00.00']]) {
    await ara.fill(ham);
    const s = satir(gtip);
    await expect(s).toBeVisible();
    await expect(s.locator('.sorf-rozet').filter({ hasText: /^KKDF$/ })).toHaveCount(0);
  }
});


test('Sörf mobil: KKDF filtresi yalnız rozetli satırları gösterir ve seçim kaldırılabilir', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-21T09:00:00Z'));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/sorf/#85');
  const filtre = page.getByRole('checkbox', { name: 'KKDF', exact: true });
  const ara = page.locator('#ara');
  const kart = kod => page.locator('.sorf-satir').filter({ has: page.getByText(kod, { exact: true }) });
  await expect(filtre).toBeVisible();
  await expect(page.locator('#fasil')).toHaveValue('85');
  await expect(page.locator('#durum')).toHaveText(/Fasıl 85.*GTİP/);
  await ara.fill('850110910000');
  await expect(kart('8501.10.91.00.00')).toBeVisible();
  await filtre.check();
  await expect(page.getByText('Süzgece uyan GTİP yok.')).toBeVisible();
  await ara.fill('851632000019');
  await expect(kart('8516.32.00.00.19').locator('.sorf-rozet').filter({ hasText: /^KKDF$/ })).toBeVisible();
  await ara.fill('853951000000');
  await expect(page.getByText('Süzgece uyan GTİP yok.')).toBeVisible();
  await filtre.uncheck();
  await expect(kart('8539.51.00.00.00')).toBeVisible();
});

test('Sörf: AB EBTI gerçek arşivle süzülür, emsal metni ve resmî fotoğraf gösterilir', async ({ page }) => {
  const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aT6sAAAAASUVORK5CYII=', 'base64');
  await page.route('**/PLBTIWIT-2024-000173_thumbnail363542.jpeg', r => r.fulfill({ contentType: 'image/png', body: image }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/sorf/#8516');
  await expect(page.locator('#durum')).toContainText('Fasıl 85');
  const filter = page.getByRole('checkbox', { name: 'AB EBTI' });
  const row = page.locator('.sorf-satir').filter({ has: page.getByText('8516.32.00.00.19', { exact: true }) });
  await expect(row.locator('.sorf-ebti-rozet')).toHaveText('AB EBTI');
  await filter.check();
  await expect(page.locator('#durum')).toContainText('süzgece uyan');
  await expect(row).toBeVisible();
  await expect(page.getByText('8516.21.00.00.00', { exact: true })).toHaveCount(0);
  await expect(page.locator('.sorf-satir')).toHaveCount(43);
  await expect(page.locator('.sorf-ebti-rozet')).toHaveCount(43);
  await row.locator(':scope > summary').click();
  await row.getByText(/AB EBTI emsalleri/).click();
  const card = row.locator('.ebti-karar').filter({ hasText: 'PLBTIWIT-2024-000173' });
  await expect(card).toContainText('Eşyanın açıklaması');
  await expect(card).toContainText('Sınıflandırma gerekçesi');
  await expect(card.locator('img')).toBeVisible();
  await expect.poll(() => card.locator('img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await row.getByText(/ABD CROSS emsalleri/).click();
  await expect(row.getByRole('link', { name: 'CBP CROSS resmî araması' })).toHaveAttribute('href', 'https://rulings.cbp.gov/home');
});

test('Sörf: AB dosyası alınamazsa süzgeç pasif, yerli BTB etkilenmez', async ({ page }) => {
  await page.route('**/data/ebti/index.json?*', r => r.abort());
  await page.goto('/sorf/#851632');
  await expect(page.locator('.sorf-satir').first()).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'AB EBTI' })).toBeDisabled();
  await expect(page.locator('#onlem-secim input[value="btb"]')).toBeEnabled();
  await expect(page.locator('#ebti-durum')).toContainText('yüklenemedi');
  await expect(page.locator('.sorf-ebti-rozet')).toHaveCount(0);
});

test('Sörf: mobil ABD CROSS filtresi, karar açıklaması ve gerçek kaynak', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/sorf/#8516');
  const filter = page.getByRole('checkbox', { name: 'ABD CROSS' });
  // Süzgeç 250 ms sonra listeyi yeniden çizer; satıra ondan önce dokunulursa açılan satır kapanır.
  await expect(page.locator('.sorf-satir').first()).toBeVisible();
  const onceki = await page.locator('#durum').textContent();
  await filter.check();
  await expect(page.locator('#durum')).not.toHaveText(onceki);
  const row = page.locator('.sorf-satir').filter({ has: page.getByText('8516.32.00.00.19', { exact: true }) });
  await expect(row.locator('.sorf-cross-rozet')).toHaveText('ABD CROSS');
  await expect(page.locator('.sorf-satir').filter({ hasText: '8516.40.' })).toHaveCount(0);
  await row.locator(':scope > summary').click();
  await row.locator('.cross-emsaller summary').click();
  const card = row.locator('.cross-emsaller article');
  await expect(card).toContainText('H157778');
  await expect(card).toContainText('8516.32.0040');
  await expect(card).toContainText('Sınıflandırma gerekçesi:');
  await expect(card).toContainText('Doğrulanmış kamuya açık eşya fotoğrafı yok.');
  await expect(card.getByRole('link')).toHaveAttribute('href', 'https://www.cbp.gov/sites/default/files/documents/Vol_49_No_43_Title.pdf#page=55');
  await expect(row.locator('.cross-emsaller')).toContainText('tam CROSS arşivi değil');
  await page.locator('#ara').fill('851640');
  await expect(page.getByText('Süzgece uyan GTİP yok.')).toBeVisible();
});

test('Sörf: ABD seçkisi alınamazsa yalnız ABD filtresi kapanır', async ({ page }) => {
  await page.route('**/data/cross/kararlar.json?*', r => r.abort());
  await page.goto('/sorf/#851632');
  await expect(page.locator('.sorf-satir').first()).toBeVisible();
  await expect(page.locator('#cross-durum')).toContainText('yüklenemedi');
  await expect(page.locator('#cross-suz')).toBeDisabled();
  await expect(page.locator('#ebti-suz')).toBeEnabled();
});

test('Sörf: mobil kültür kesintisi filtresi, oran, resmî kaynak ve istisna', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-22T09:00:00+03:00'));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/sorf/#84433210');
  const filtre = page.getByRole('checkbox', { name: 'Kültür kesintisi', exact: true });
  const kart = (gtip) => page.locator('.sorf-satir').filter({ has: page.getByText(gtip, { exact: true }) });
  const yazici = kart('8443.32.10.90.12');
  const istisna = kart('8443.32.10.20.00');
  await expect(istisna).toBeVisible();
  await expect(yazici.getByText('Kültür kesintisi %1', { exact: true })).toBeVisible();
  await filtre.check();
  await expect(istisna).toHaveCount(0);
  await yazici.locator(':scope > summary').click();
  await expect(yazici.getByRole('link', { name: '10701 değişikliği' })).toHaveAttribute('href', /20251219-10\.pdf$/);
  await page.locator('#ara').fill('851713000019');
  await expect(kart('8517.13.00.00.19').getByText('Kültür kesintisi %1,2 · olası')).toBeVisible();
  await page.locator('#olasi').uncheck();
  await expect(page.getByText('Süzgece uyan GTİP yok.')).toBeVisible();
});

test('Sörf: 85.23 ara başlıkları mobilde ayrı, iç içe ve filtreye duyarlı', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/sorf/#8523');
  const basliklar = page.locator('.sorf-ara-baslik');
  const manyetik = page.getByRole('heading', { name: 'Manyetik mesnetler', exact: true });
  const optik = page.getByRole('heading', { name: 'Optik mesnetler', exact: true });
  await expect(manyetik).toBeVisible();
  await expect(optik).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Yarı iletken mesnetler', exact: true })).toBeVisible();
  await expect(manyetik.locator('+ .sorf-satir .sorf-kod')).toHaveText('8523.21.00.00.00');
  await expect(page.getByRole('heading', { name: 'Manyetik bantlar; manyetik diskler', level: 3 })).toBeVisible();
  await page.locator('#ara').fill('852329150029');
  await expect(page.locator('.sorf-satir .sorf-kod')).toHaveText(['8523.29.15.00.29']);
  await expect(basliklar).toHaveText(['Manyetik mesnetler', 'Manyetik bantlar; manyetik diskler', 'Kayıt yapılmamış olanlar']);
  await expect(optik).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('Sörf: EMY oranı ve maktu tutar görünür, menşeye bağlı dipnot kesin eşleşme sayılmaz', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-22T10:00:00+03:00'));
  const sürf = async code => {
    await page.goto('/sorf/?emy-case=' + code + '#' + code);
    const satır = page.locator('.sorf-satir').first();
    await expect(satır).toBeVisible({ timeout: 30000 });
    return satır;
  };
  let satır = await sürf('030111000000');
  await expect(satır.locator('.sorf-rozet', { hasText: 'EMY %35 · Diğer Ülkeler' })).toBeVisible();
  await page.getByRole('checkbox', { name: 'Ek mali yükümlülük (EMY)' }).check();
  await expect(satır.locator('.sorf-rozet', { hasText: 'EMY %35' })).toBeVisible();
  await satır.locator('summary').click();
  await expect(satır.getByRole('link', { name: /3350 sayılı Karar, IV sayılı Liste/ })).toHaveAttribute('href', /^https:\/\/ticaret\.gov\.tr\//);
  await expect(satır).toContainText('Veri doğrulama aralığı: 01.01.2026 – 31.12.2026');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Excel olarak indir' }).click()]);
  expect(await download.failure()).toBeNull();

  satır = await sürf('090210000000');
  await expect(satır.locator('.sorf-rozet', { hasText: 'EMY 8.686 USD/ton · dipnot' })).toBeVisible();
  await satır.locator('summary').click();
  await expect(satır).toContainText('Bosna-Hersek hariç');
  satır = await sürf('390120900018');
  await expect(satır.locator('.sorf-rozet', { hasText: 'EMY 200 USD/ton · menşeye bağlı · olası' })).toBeVisible();
  await satır.locator('summary').click();
  await expect(satır).toContainText('DTÖ üyesi olmayan ülkeler (Azerbaycan Cumhuriyeti hariç)');
  await page.getByRole('checkbox', { name: 'Ek mali yükümlülük (EMY)' }).check();
  await expect(satır).toBeVisible();
  await page.getByRole('checkbox', { name: 'Olası eşleşmeleri de göster' }).uncheck();
  await expect(page.locator('.sorf-satir')).toHaveCount(0);
});

test('Sörf Excel: fasıl yüklenirken ve hata sonrasında eski satırları indirmez; yeniden denenebilir', async ({ page }) => {
  let istek = 0, birak;
  const beklet = new Promise(resolve => { birak = resolve; });
  await page.route('**/data/tarife/agac/05.json', async route => {
    if (++istek === 1) { await beklet; await route.fulfill({ status: 503, body: '' }); }
    else await route.continue();
  });
  await page.goto('/sorf/#01');
  const excel = page.locator('#excel');
  await expect(excel).toBeEnabled({ timeout: 20_000 });
  await page.locator('#fasil').selectOption('05');
  await expect(page.locator('#durum')).toHaveText(/Fasıl 05 yükleniyor/);
  await expect(excel).toBeDisabled();
  birak();
  const tekrar = page.getByRole('button', { name: 'Yeniden dene' });
  await expect(tekrar).toBeVisible();
  await expect(excel).toBeDisabled();
  await tekrar.click();
  await expect(page.locator('.sorf-kod').first()).toHaveText('0501.00.00.00.00');
  const indirme = page.waitForEvent('download');
  await excel.click();
  const dl = await indirme;
  expect(dl.suggestedFilename()).toBe('gtip-sorfu-fasil-05-' + BUGUN + '.xlsx');
  const rows = await xlsxOku(await readFile(await dl.path()));
  expect(rows.length).toBeGreaterThan(1);
  expect(rows.slice(1).every(row => String(row[0]).startsWith('05'))).toBe(true);
  expect(istek).toBe(2);
});

test('Sörf Excel: yeni süzgeç uygulanmadan indirilemez; doğru satırlar indirilir', async ({ page }) => {
  await page.goto('/sorf/#05');
  const excel = page.locator('#excel');
  await expect(excel).toBeEnabled({ timeout: 20_000 });
  const yeniKod = '050290000000';
  expect(await page.locator('#ara').evaluate((girdi, kod) => {
    girdi.value = kod;
    girdi.dispatchEvent(new Event('input', { bubbles: true }));
    return document.getElementById('excel').disabled;
  }, yeniKod)).toBe(true);
  await expect(page.locator('.sorf-kod')).toHaveText(['0502.90.00.00.00']);
  const indirme = page.waitForEvent('download');
  await excel.click();
  const dl = await indirme;
  const rows = await xlsxOku(await readFile(await dl.path()));
  expect(rows.map(row => row[0]).slice(1)).toEqual(['0502.90.00.00.00']);
  await page.locator('#ara').fill('050999999999');
  await expect(page.getByText('Süzgece uyan GTİP yok.')).toBeVisible();
  await expect(excel).toBeDisabled();
});

test('Sörf: süzgeç uygulanırken açılan satır liste yenilenince açık kalır', async ({ page }) => {
  await page.goto('/sorf/#030111000000');
  const satır = page.locator('.sorf-satir').first();
  await expect(satır).toBeVisible({ timeout: 30000 });
  await satır.evaluate(e => { e.dataset.eski = '1'; });
  // Süzgeç 250 ms sonra listeyi yeniden çizer; satır o süre dolmadan açılır.
  await page.evaluate(() => { document.querySelector('#olasi').dispatchEvent(new Event('change')); document.querySelector('.sorf-satir summary').click(); });
  await expect(page.locator('.sorf-satir[data-eski]')).toHaveCount(0);
  await expect(satır).toHaveAttribute('open', '');
  await expect(satır).toContainText('Veri doğrulama aralığı');
});

test.describe('Sörf kısayolları', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const ac = async page => {
    await page.goto('/sorf/#851713000011');
    const satir = page.locator('.sorf-satir').filter({ has: page.getByText('8517.13.00.00.11', { exact: true }) });
    await satir.locator('summary').first().tap();
    return satir.locator('.sorf-kisa');
  };
  for (const [ad, yer, icerik] of [['Notlar', '#notlar-bolum', 'Fasıl 85 notları'], ['İzahname', '#izahname-bolum', '85.17'], ['Gerekçe', '#gerekce-kap', 'Neden bu kod?']]) {
    test(ad + ': kod ve tarih taşınır, doğru bölüm açılır', async ({ page }) => {
      const hatalar = []; page.on('pageerror', e => hatalar.push(e.message));
      const kisa = await ac(page);
      await expect(kisa.locator('a')).toHaveText(['Notlar', 'İzahname', 'Gerekçe']);
      await kisa.getByRole('link', { name: ad, exact: true }).tap();
      await expect(page).toHaveURL(new RegExp('/kart/\\?gtip=851713000011&tarih=' + BUGUN + yer + '$'));
      await expect(page.locator(yer)).toContainText(icerik, { timeout: 20000 });
      await expect(page.locator(yer)).toBeInViewport();
      await expect(page.locator(yer).locator('h2,h3').first()).toBeInViewport();
      await expect(page.locator('#tarih')).toHaveValue(BUGUN);
      await expect(page.locator('#vergi-bolum')).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      expect(hatalar).toEqual([]);
    });
  }

  test('Sörf açıkken gün değişirse satırın günü taşınır', async ({ page }) => {
    const kisa = await ac(page);
    await page.clock.setFixedTime(new Date('2026-12-23T09:00:00+03:00'));
    await kisa.getByRole('link', { name: 'Notlar' }).tap();
    await expect(page.locator('#notlar-bolum')).toContainText('Fasıl 85 notları', { timeout: 20000 });
    await expect(page.locator('#tarih')).toHaveValue(BUGUN);
  });

  // 2026 tarihinde notlar arşivden gelir; güncel cetvelin dosyası için 2027 tarihi yazılır.
  test('Notlar ya da izahname yüklenemezse bu yazılır, “not yok” denmez', async ({ page }) => {
    await page.route(/\/data\/tarife\/(fasil|izahname)\/85\.json/, r => r.fulfill({ status: 404, body: '' }));
    await page.goto('/kart/?gtip=851713000011&tarih=2027-01-05#izahname-bolum');
    await expect(page.locator('#izahname')).toContainText('İzahname yüklenemedi', { timeout: 20000 });
    await expect(page.locator('#notlar')).toContainText('Fasıl notları yüklenemedi');
  });
});

test('Sörf: 2027 KKDF rozeti ara kodu boşalan satırlarda korunur', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-02T09:00:00Z'));
  await page.goto('/sorf/#851762');
  for (const [gtip, pozitif] of [
    ['8517.62.00.90.11', true], ['9503.00.30.00.11', true],
    ['4015.12.00.00.11', false], ['0201.30.10.00.00', false],
  ]) {
    await page.locator('#ara').fill(gtip.replaceAll('.', ''));
    const satir = page.locator('.sorf-satir').filter({ has: page.getByText(gtip, { exact: true }) });
    await expect(satir).toBeVisible();
    const rozet = satir.locator('.sorf-rozet').filter({ hasText: /^KKDF$/ });
    if (pozitif) await expect(rozet).toHaveAttribute('title', /Genel vadeli ithalatta %6/);
    else await expect(rozet).toHaveCount(0);
  }
});
