import { readFileSync } from 'node:fs';
import { test, expect } from './ortak.js';

const oku = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));
const TELEFON = { width: 390, height: 844 };
const tasmaYok = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

for (const tema of ['light', 'dark']) test('Yıllara göre tarife: telefonda ağaç açılır, kodu değişen satır işaretli (' + tema + ')', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema });
  await page.setViewportSize(TELEFON);
  await page.goto('/tarife-yil/');
  await expect(page.locator('#yil')).toHaveValue('2026');
  await expect(page.locator('#agac-baslik')).toHaveText('2026 tarife ağacı');
  await expect(page.locator('#agac>li')).toHaveCount(21);
  await expect(page.locator('#kaynak')).toContainText('10781 sayılı');
  await page.locator('#agac>li>details>summary', { hasText: 'Bölüm XVI' }).filter({ hasText: 'XVI' }).first().click();
  await page.locator('.yil-fasillar summary', { hasText: /^85/ }).first().click();
  await page.locator('.agac-pozlar summary', { hasText: /^85\.17/ }).click();
  const satir = page.locator('.agac-kodlar a', { hasText: '8517.62.00.90.11' });
  await expect(satir).toContainText('11.07.2026: yeni kod');
  expect(await tasmaYok(page)).toBe(true);
  await satir.click();
  await expect(page.locator('#kod-baslik')).toHaveText('8517.62.00.90.11');
  await expect(page.locator('#kod-gecisler')).toContainText('8517.62.00.90.00');
  await expect(page.locator('#kod-gecisler')).toContainText('Resmî eşleştirme değildir');
  expect(await tasmaYok(page)).toBe(true);
  // Yazı alanı ve düğme telefonda ekranın içinde ve dokunulacak boyda.
  for (const id of ['#yil', '#kod', '#secim button']) { const k = await page.locator(id).boundingBox(); expect(k.height).toBeGreaterThanOrEqual(38); expect(k.x + k.width).toBeLessThanOrEqual(TELEFON.width); }
  expect(hatalar).toEqual([]);
});

test('Yıllara göre tarife: kaldırılan kodun olası karşılıkları ve değişiklik listesi', async ({ page }) => {
  await page.setViewportSize(TELEFON);
  await page.goto('/tarife-yil/?gtip=848190000019');
  await expect(page.locator('#kod-yillar')).toContainText('2026: yok');
  const kutu = page.locator('#kod-gecisler .gecis-kutu').last();
  await expect(kutu).toContainText('11.07.2026 tarihinde kaldırıldı');
  await expect(kutu.locator('.yeni-kodlar button')).toHaveText(['8481.90.00.00.21', '8481.90.00.00.22', '8481.90.00.00.29']);
  await expect(kutu.getByRole('link', { name: /11507/ })).toHaveAttribute('href', /resmigazete\.gov\.tr/);
  await kutu.getByRole('button', { name: '8481.90.00.00.22' }).click();
  await expect(page).toHaveURL(/yil=2026&gtip=848190000022/);
  await expect(page.locator('#agac a[aria-current="true"]')).toContainText('8481.90.00.00.22');
  await expect(page.locator('#kod-gecisler a', { hasText: 'Araştırma' })).toHaveAttribute('href', '../kart/?gtip=848190000022');
  await expect(page.locator('#gecis-ozet')).toHaveText('44 kod kaldırıldı, 94 kod açıldı.');
  await page.locator('#gecis-liste summary', { hasText: 'Fasıl 95' }).click();
  await expect(page.locator('.degisim-liste>li', { hasText: '9503.00.10.19.19' })).toContainText('aday');
  await page.locator('#kod').fill('8517.62'); await page.getByRole('button', { name: 'Bul' }).click();
  await expect(page.locator('#durum')).toHaveText('8517.62 altında 2026 cetvelinde 3 kod var.');
  await page.locator('#kod').fill('7701'); await page.getByRole('button', { name: 'Bul' }).click();
  await expect(page.locator('#durum')).toContainText('77 numaralı fasıl');
  expect(await tasmaYok(page)).toBe(true);
});

// İki yıllı hâl: uydurma 2027 verisi yalnız bu testte, ağ isteği taklit edilerek verilir.
test('Yıllara göre tarife: yıl seçilince o yılın ağacı gelir, 2027’de olmayan kod 2026 ağacında işaretli', async ({ page }) => {
  await page.setViewportSize(TELEFON);
  const ver = (yol, json) => page.route('**/data/' + yol, r => r.fulfill({ json }));
  const y = oku('tarife/yillar.json'), genel = oku('tarife/genel.json'), a = oku('tarife/agac/85.json'), eski = structuredClone(a);
  const i = a.satirlar.findIndex(r => r[0] === '851629990012'), tanim = a.satirlar[i];
  a.satirlar.splice(i, 1, ['', tanim[1], tanim[2]], ['851629990021', tanim[1] + 1, 'Deneme bir'], ['851629990029', tanim[1] + 1, 'Diğerleri']);
  const yol = 'Deneme › ' + tanim[2];
  await ver('tarife/yillar.json', { yillar: [{ yil: 2026, agac: 'arsiv/2026/tarife/agac/', genel: 'arsiv/2026/tarife/genel.json' }, { yil: 2027, agac: 'tarife/agac/', genel: 'tarife/genel.json' }],
    gecisler: [...y.gecisler, { id: '2026-2027', ad: '2026 → 2027', eski: 2026, yeni: 2027, yururluk: '2027-01-01', karar: 'Deneme kararı', rg: 'deneme', url: 'https://www.resmigazete.gov.tr/', dosya: 'tarife/korelasyon/2026-2027.json' }] });
  await ver('tarife/korelasyon/2026-2027.json', { resmi: null, kalkan: { '851629990012': { t: yol, d: 'bolunen', y: ['851629990021', '851629990029'] } }, eklenen: { '851629990021': yol + ' › Deneme bir', '851629990029': yol + ' › Diğerleri' }, degisen: [] });
  await ver('arsiv/2026/tarife/genel.json', genel); await ver('arsiv/2026/tarife/agac/85.json', eski);
  await ver('tarife/genel.json', { ...genel, kaynak: { ...genel.kaynak, yururluk: '2027-01-01' } }); await ver('tarife/agac/85.json', a);

  await page.goto('/tarife-yil/?gtip=851629990012');
  await expect(page.locator('#yil')).toHaveValue('2027');
  await expect(page.locator('#durum')).toContainText('2027 ağacında yok');
  await expect(page.locator('#kod-yillar li')).toHaveText([/2026: var/, /2027: yok/]);
  await expect(page.locator('#kod-gecisler .gecis-kutu').last().locator('.yeni-kodlar button')).toHaveText(['8516.29.99.00.21', '8516.29.99.00.29']);
  await page.locator('#yil').selectOption('2026');
  await expect(page.locator('#agac-baslik')).toHaveText('2026 tarife ağacı');
  await expect(page.locator('#agac a[aria-current="true"]')).toContainText('2027: kod yok');
  await expect(page).toHaveURL(/yil=2026&gtip=851629990012/);
  await page.locator('#gecis').selectOption('2026-ici');
  await expect(page.locator('#gecis-ozet')).toContainText('44 kod kaldırıldı');
});

// Gerçek veri: 4901.10.00.10.00 2022 cetvelinde var, 2023'te kaldırıldı; karşılığı da sonra değişti.
test('Yıllara göre tarife: eski yılın ağacı açılır, kaldırılan kod bugünkü cetvele kadar izlenir, eksik yıl eksik görünür', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', e => hatalar.push(e.message));
  await page.setViewportSize(TELEFON);
  await page.goto('/tarife-yil/?yil=2022&gtip=490110001000');
  await expect(page.locator('#yil')).toHaveValue('2022');
  await expect(page.locator('#agac-baslik')).toHaveText('2022 tarife ağacı');
  await expect(page.locator('#kaynak')).toContainText('5045 sayılı');
  await expect(page.locator('#kod-yillar li', { hasText: '2022' })).toContainText('var');
  await expect(page.locator('#kod-yillar li', { hasText: '2023' })).toContainText('yok');
  await expect(page.locator('#agac a[aria-current="true"]')).toContainText('2023: kod yok');
  await expect(page.locator('#kod-bugun')).toContainText('2026 cetvelindeki olası karşılıkları');
  await expect(page.locator('#kod-bugun button').first()).toBeVisible();
  await expect(page.locator('#kod-bugun')).toContainText('Resmî eşleştirme değildir');
  for (const e of oku('tarife/yillar.json').eksik) {
    await expect(page.locator('#yil option[value="' + e.yil + '"]')).toBeDisabled();
    await expect(page.locator('#kod-yillar li', { hasText: String(e.yil) })).toContainText('cetvel eksik');
  }
  expect(await tasmaYok(page)).toBe(true);
  await page.locator('#kod-bugun button').first().click();
  await expect(page.locator('#kod-bugun')).toBeHidden();
  for (const y of oku('tarife/yillar.json').yillar) {
    await page.locator('#yil').selectOption(String(y.yil));
    await expect(page.locator('#agac-baslik')).toHaveText(y.yil + ' tarife ağacı');
    await expect(page.locator('#agac>li')).toHaveCount(21);
  }
  expect(hatalar).toEqual([]);
});

test('Araştırma: yeni kodda değişiklik notu ve yıl sayfasına geçiş; veri gelmezse kart çalışır', async ({ page }) => {
  await page.setViewportSize(TELEFON);
  await page.goto('/kart/?gtip=851762009011');
  await expect(page.locator('#kod-degisim')).toContainText('11.07.2026 tarihinde açıldı');
  await expect(page.locator('#kod-degisim')).toContainText('8517.62.00.90.00');
  expect(await tasmaYok(page)).toBe(true);
  await page.locator('#kod-degisim a').click();
  await expect(page).toHaveURL(/tarife-yil\/\?yil=2026&gtip=851762009011/);
  await page.route('**/data/tarife/yillar.json', r => r.fulfill({ status: 503, body: '' }));
  await page.goto('/kart/?gtip=851629990012');
  await expect(page.locator('#agac a[aria-current="true"]')).toBeAttached();
  await expect(page.locator('#kod-degisim')).toBeHidden();
});

// Gerçek veri: 3002.20.00.10.00, 20.03.2021 tarihinde kaldırıldı; yıl sonu ağacında yok ama yılın başında vardı.
test('Yıllara göre tarife: yıl içinde değişen kod yıl sonu hâliyle karıştırılmaz', async ({ page }) => {
  await page.setViewportSize(TELEFON);
  await page.goto('/tarife-yil/?yil=2021&gtip=300220001000');
  await expect(page.locator('#agac-ozet')).toContainText('31.12.2021 tarihindeki hâli; 20.03.2021 tarihinde değişti');
  await expect(page.locator('#kod-yillar li', { hasText: '2021:' })).toHaveText('2021: yok (20.03.2021 tarihinde kaldırıldı, öncesinde vardı)');
  await page.locator('#yil').selectOption('2018');
  await expect(page.locator('#kaynak')).toContainText('ağaç yılbaşındaki hâlidir');
  await page.locator('#yil').selectOption('2022');
  await expect(page.locator('#kaynak').getByRole('link', { name: /Resmî Gazete 30\.12\.2021/ })).toHaveAttribute('href', /resmigazete\.gov\.tr/);
  expect(await tasmaYok(page)).toBe(true);
});

test('Yıllara göre tarife: dipnot faslın altında ve yalnız göndermesi olan kodun kartında', async ({ page }) => {
  await page.setViewportSize(TELEFON);
  await page.goto('/tarife-yil/?yil=2019&gtip=392520000000');
  await expect(page.locator('#kod-dipnot')).toHaveText('(1) Çerçeve ve eşiği olsun olmasın, kapı veya pencere tek bir parça olarak kabul edilir.');
  await page.goto('/tarife-yil/?yil=2019&gtip=271600000000');
  await expect(page.locator('#kod-tanim')).toHaveText('Elektrik enerjisi');
  await expect(page.locator('#kod-dipnot')).toBeEmpty();
  await expect(page.locator('#agac .yil-fasil-ic p', { hasText: "15 °C'lik ısıda ölçülmüş" })).toBeVisible();
  expect(await tasmaYok(page)).toBe(true);
});
