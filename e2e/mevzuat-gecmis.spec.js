import { test, expect } from './ortak.js';

test('Maddenin eski hâli: işlem tarihine göre metin, kaynağı ve paylaşılabilir adres', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(String(e)));
  await page.goto('/mevzuat/#belge=1.5.4458&m=234');
  const kutu = page.locator('#eski-m-234');
  // Kutu maddenin üstünde değil, kanunun en altındaki bölümde; maddeden “* Değişik” iziyle gidilir.
  await expect(page.locator('.mvz-metin > :last-child')).toHaveClass('mvz-eskiler');
  await expect(page.locator('.mvz-madde .mvz-eski')).toHaveCount(0);
  await page.locator('[id="m-234"]').getByRole('button', {name: 'Madde 234 değişik, eski hâline git'}).click();
  await expect(kutu.locator('summary')).toBeInViewport();
  await kutu.getByLabel('İşlem tarihi').fill('2012-05-10');
  await expect(kutu).toContainText('07.10.2009 ile 10.04.2013 arasında yürürlükte olan metin');
  await expect(kutu.locator('blockquote')).toContainText('yüzde onbeş nisbetinde');
  await expect(kutu.getByRole('link', {name: '5911 sayılı Kanun m.60'})).toHaveAttribute('href', /resmigazete\.gov\.tr/);
  expect(page.url()).toContain('m=234&t=2012-05-10');
  await page.reload();
  await expect(kutu.locator('summary')).toBeInViewport();
  await expect(kutu.locator('blockquote')).toContainText('yüzde onbeş nisbetinde');
  await kutu.getByRole('button', {name: 'Bugünkü metne git'}).click();
  await expect(page.locator('[id="m-234"] h3')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  await page.goto('/mevzuat/#belge=1.5.4458&m=244&t=2010-06-01');
  const uzlasma = page.locator('#eski-m-244');
  await expect(uzlasma).toContainText('Bu dönemde madde yürürlükte değildi.');
  await uzlasma.getByLabel('İşlem tarihi').fill('1998-01-01');
  await expect(uzlasma).toContainText('Daha eski tarihin metni burada yok.');
  await expect(page.locator('#eski-m-2')).toHaveCount(0);   // hiç değişmeyen madde
  await expect(page.locator('.mvz-eski-git')).toHaveCount(170);
  await expect(page.locator('[id="eski-m-5/A"] summary')).toHaveText('* Madde 5/A · 07.10.2009 günü eklendi');
  expect(hatalar).toEqual([]);
});

test('Eski hâli: sonunda bölüm başlığı ya da dipnot olan maddede son dönem doğrulanır; iptal kararı günüyle görünür', async ({ page }) => {
  for (const [m, t, yazi] of [['238', '2025-01-15', 'bugünkü metin yürürlükteydi'], ['241', '2026-06-03', 'bugünkü metin yürürlükteydi'], ['245', '2010-01-01', 'Bu dönemde madde yürürlükte değildi.'], ['222', '2014-01-01', '10.10.2013: 666 sayılı KHK’nin bu maddeyi kaldıran hükmü iptal edildi.']]) {
    await page.goto(`/mevzuat/?${m}#belge=1.5.4458&m=${m}&t=${t}`);
    const kutu = page.locator(`#eski-m-${m} .mvz-eski-metin`);
    await expect(kutu).toContainText(yazi);
    await expect(kutu).not.toContainText('Doğrulanmadı');
  }
});

test('Eski hâli: adresteki gelecek tarih reddedilir; işlenmemiş değişiklikte son dönem “Doğrulanmadı” kalır', async ({ page }) => {
  await page.goto('/mevzuat/#belge=1.5.4458&m=234&t=2099-01-01');
  const kutu = page.locator('#eski-m-234');
  await expect(kutu).toContainText('Bu tarih henüz gelmedi.');
  await expect(kutu).not.toContainText('bugünkü metin yürürlükteydi');

  await page.route('**/data/mevzuat/metin/1.5.4458.json', async r => {
    const y = await r.fetch(), m = await y.json(); m.find(x => x.n === '234').t += '\n7. Yeni fıkra.';
    await r.fulfill({ response: y, json: m });
  });
  await page.goto('/mevzuat/?yeni#belge=1.5.4458&m=234&t=2020-01-01');
  await expect(kutu.locator('.mvz-eski-metin')).toContainText('Doğrulanmadı');
  await expect(kutu).not.toContainText('bugünkü metin yürürlükteydi');
  await expect(kutu).not.toContainText('– bugün');
  await kutu.getByLabel('İşlem tarihi').fill('2012-05-10');
  await expect(kutu.locator('blockquote')).toContainText('yüzde onbeş nisbetinde');
});

test('Gümrük Yönetmeliği: eski madde, bugünkü metinde olmayan madde ve mahkeme kararı', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(String(e)));
  await page.goto('/mevzuat/#belge=7.5.13472&m=575&t=2018-01-15');
  const kutu = page.locator('#eski-m-575');
  await expect(kutu.locator('summary')).toBeInViewport();
  await expect(kutu.locator('blockquote')).toContainText('Yetkilendirilmiş gümrük müşavirinin sorumluluğu');
  await expect(kutu).toContainText('hangi metnin yürürlükte olduğu kesin değil'); await expect(kutu).not.toContainText('yürürlükte olan metin:');
  await expect(kutu.getByRole('link', {name: 'Değişiklik Yönetmeliği m.31'})).toHaveAttribute('href', /resmigazete\.gov\.tr/);
  await expect(page.locator('[id="eski-m-Geçici 1"]')).toHaveCount(1);
  await kutu.getByLabel('İşlem tarihi').fill('2009-01-01');
  await expect(kutu).toContainText('Bu Yönetmelik 07.10.2009 tarihinde yürürlüğe girdi.');

  await page.goto('/mevzuat/?285#belge=7.5.13472&m=285&t=2012-05-10');   // 2013'te kalkan transit maddesi
  const eski = page.locator('#eski-m-285');
  await expect(eski.locator('summary')).toBeInViewport();
  await expect(eski.locator('summary')).toContainText('bugünkü metinde yok');
  await expect(eski.locator('blockquote')).not.toBeEmpty();
  await expect(eski.getByRole('button', {name: 'Bugünkü metne git'})).toHaveCount(0);
  await eski.getByLabel('İşlem tarihi').fill('2020-01-01');
  await expect(eski).toContainText('Bu dönemde madde yürürlükte değildi.');

  await page.goto('/mevzuat/?10#belge=7.5.13472&m=10');   // tarihsiz adres boşluğu söyler, eski metne götürür
  await page.getByRole('button', {name: 'Eski metnini gör'}).click();
  await expect(page.locator('#eski-m-10 summary')).toBeInViewport();

  await page.goto('/mevzuat/?94#belge=7.5.13472&m=94&t=2026-06-01');
  const karar = page.locator('#eski-m-94 .mvz-eski-metin');
  await expect(karar).toContainText('mahkeme kararı var; hangi gün uygulanmaya başladığı doğrulanmadı'); await expect(karar).toContainText('30.04.2026: Danıştay Onuncu Dairesi');
  await expect(karar).not.toContainText('bugünkü metin yürürlükteydi');
  await page.locator('#eski-m-94').getByLabel('İşlem tarihi').fill('2026-04-29');
  await expect(karar).toContainText('bugünkü metin yürürlükteydi');

  await page.goto('/mevzuat/?559#belge=7.5.13472&m=559&t=2014-12-02');   // kararın günü bilinmiyor: sonuca katılmaz
  await expect(page.locator('#eski-m-559 .mvz-eski-donem').first()).toHaveText('02.12.2014 ile 29.06.2015 arasında yürürlükte olan metin:');
  await expect(page.locator('#eski-m-559')).toContainText('seçtiğin tarihe etkisi doğrulanmadı');
  await page.goto('/mevzuat/?64#belge=7.5.13472&m=64&t=2020-01-01');
  await expect(page.locator('#eski-m-64 .mvz-eski-metin')).toContainText('hâlâ “68 nci” yazar'); await expect(page.locator('#eski-m-64 blockquote')).toContainText('bilgilerinin 67 nci maddede');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(hatalar).toEqual([]);
});
