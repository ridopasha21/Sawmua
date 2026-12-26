import { test, expect } from './ortak.js';

// Petrol muafiyeti ayrı sayfa değildir: yalnız ilgili GTİP’te, Araştırma kartında ve Sörf satırında tek kapalı satırdır.
const sigar = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const dinle = page => { const h = []; page.on('pageerror', e => h.push(e.message)); page.on('console', m => { if (m.type() === 'error') h.push(m.text()); }); return h; };

for (const tema of ['light', 'dark']) test('Araştırma: ilgili kodda kapalı satır, açılınca arama ve üretim ayrı (' + tema + ')', async ({ page }) => {
  const hatalar = dinle(page);
  await page.emulateMedia({ colorScheme: tema });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/?gtip=843049000000');
  const p = page.locator('.ptr-panel');
  await expect(p).toHaveCount(1); await expect(p).not.toHaveAttribute('open');
  await expect(p.locator('summary')).toHaveText('Petrol araması veya üretimi için mi? PETR kodları');
  expect((await p.boundingBox()).height).toBeLessThan(90);
  await p.locator('summary').click();
  const s = id => p.locator(`[data-vergi=${id}] .ptr-bas`);
  await expect(s('gv')).toHaveText('Gümrük vergisiArama ve üretim Şartla alınmaz');
  await expect(s('kdv')).toHaveText('KDVArama Şartla alınmazÜretim İstisna yok');
  for (const id of ['damping', 'emy', 'kkdf']) await expect(s(id)).toContainText('Doğrulanmadı');
  await expect(p.locator('[data-vergi=damping]')).toContainText('Gümrük idaresi: Bu davada');
  await expect(p.locator('[data-vergi=otv]')).toHaveCount(0);
  // Arama ile üretim yan yana: ayrılan vergi önde, aynı olanlar toplu
  await expect(p.locator('.ptr-fark:not(.ptr-tutarlar) tr')).toHaveText(['AramaÜretim', 'KDVŞartla alınmazİstisna yok', 'Gümrük vergisi, İlave gümrük vergisi, Damga vergisi ve harçİkisinde de aynı: şartla alınmaz', 'Dampinge karşı vergi, Ek mali yükümlülük, KKDFİkisinde de aynı: doğrulanmadı']);
  await expect(p).toContainText('Muafiyet koda değil, MAPEG’in o eşya için verdiği izne ve şartlara bağlıdır.');
  for (const ad of ['Şartlar ve belge', 'Neden bu kodda görünüyor?']) await p.locator('summary', { hasText: ad }).click();
  await expect(p).toContainText('0867'); await expect(p).toContainText('Resmî bir GTİP listesi yok');
  expect(await sigar(page)).toBe(true); expect(hatalar).toEqual([]);
  // Yeni hüküm eski tarihe yürümez
  await page.goto('/kart/?gtip=843049000000&tarih=2026-06-01');
  await page.locator('.ptr-panel summary').first().click();
  await expect(page.locator('.ptr-panel [data-vergi=igv] .ptr-bas')).toContainText('Doğrulanmadı');
  await expect(page.locator('.ptr-fark .ptr-ayni').last()).toContainText('İlave gümrük vergisi');
});

test('Araştırma: başka koda geçince satır kalkar, ilgisiz kodda hiç oluşmaz', async ({ page }) => {
  await page.goto('/kart/?gtip=870520000000');
  await page.locator('.ptr-panel summary').first().click();
  await expect(page.locator('.ptr-panel [data-vergi=otv]')).toContainText('Üretim İstisna yok');
  await expect(page.locator('.ptr-fark .ptr-ayrilan')).toHaveText(['KDVŞartla alınmazİstisna yok', 'ÖTVŞartla alınmazİstisna yok']);
  await page.fill('#q', '730411000000'); await page.press('#q', 'Enter');
  await expect(page.locator('#diger-vergiler .onlem-satir').first()).toBeVisible();
  await expect(page.locator('.ptr-panel')).toHaveCount(0);
  await page.goto('/kart/?gtip=851632000011');
  await expect(page.locator('#diger-vergiler .onlem-satir').first()).toBeVisible();
  await expect(page.locator('.ptr-panel')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('PETR1');
});

test('Araştırma: PETR1 ile aranır, kod seçilince bölüm açık gelir; “petrol” eşya aramasını bozmaz', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/');
  await page.fill('#q', 'petrol');
  await expect(page.locator('#oneriler')).toContainText('GTİP');
  await page.locator('#oneriler button', { hasText: 'Petrol arama ve üretiminde muafiyet' }).click();
  await expect(page.locator('#oneriler button', { hasText: 'sondaj' }).first()).toBeVisible();
  expect(await sigar(page)).toBe(true);
  await page.locator('#oneriler button', { hasText: '8430.41' }).click();
  await expect(page.locator('.ptr-panel')).toHaveAttribute('open', '');
  await expect(page.locator('.ptr-panel [data-vergi=kdv]')).toBeVisible();
});

test('GTİP Sörfü: PETR2 yalnız ilgili 26 kodu getirir, satır ilgisiz kodda yoktur', async ({ page }) => {
  const hatalar = dinle(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/sorf/#8430');
  await page.fill('#ara', '843010');
  await expect(page.locator('.sorf-satir').first()).toBeVisible();
  await page.locator('.sorf-satir').first().click();
  await expect(page.locator('.sorf-ayrinti').first()).toBeVisible();
  await expect(page.locator('.ptr-panel')).toHaveCount(0);
  await page.fill('#ara', 'PETR2');
  await expect(page.locator('#durum')).toContainText('Tüm cetvel: 26 GTİP', { timeout: 30000 });
  const satir = page.locator('.sorf-satir[data-gtip="730520000000"]'); await satir.locator('> summary').click();
  await expect(satir.locator('.ptr-panel')).toHaveAttribute('open', '');
  await expect(satir.locator('[data-vergi=kdv]')).toContainText('Üretim İstisna yok');
  expect(await sigar(page)).toBe(true); expect(hatalar).toEqual([]);
});

for (const tema of ['light', 'dark']) test('Araştırma: kıymet girilince üç ithalatın vergisi yan yana (' + tema + ')', async ({ page }) => {
  const hatalar = dinle(page);
  await page.emulateMedia({ colorScheme: tema });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/?gtip=820713000000');
  const p = page.locator('.ptr-panel'), satir = p.locator('.ptr-tutarlar tr');
  await p.locator('summary').first().click();
  await expect(p.locator('.ptr-tutarlar')).toHaveCount(0);
  await p.locator('[name=petrol-kiymet]').fill('100000');
  await expect(satir).toHaveText(['AramaÜretimMuafiyetsiz', 'GV %2,7AlınmazAlınmaz2.700,00', 'İGV %25AlınmazAlınmaz25.000,00', 'KDV %20Alınmaz20.000,0025.540,00', 'Ara toplam0,0020.000,0053.240,00', 'Bu kalemlerdeki fark53.240,0033.240,00']);
  await expect(p.locator('.ptr-tutar')).toContainText('Dampinge karşı vergi, Ek mali yükümlülük, KKDF: Petrol ithalatında doğrulanmadı');
  await p.locator('[name=petrol-kiymet]').fill('123456789,50');
  await expect(satir.last()).toContainText('65.728');
  // Büyük tutar ortadan bölünmez, komşu sütuna taşmaz
  expect(await p.locator('.ptr-tutarlar td').evaluateAll(l => l.filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.textContent))).toEqual([]);
  expect(await sigar(page)).toBe(true);
  // Eski tarih: İGV doğrulanmadı, toplama girmez
  await page.goto('/kart/?gtip=820713000000&tarih=2026-06-01');
  await p.locator('summary').first().click(); await p.locator('[name=petrol-kiymet]').fill('100000');
  await expect(satir.nth(2)).toHaveText('İGV %25DoğrulanmadıDoğrulanmadı25.000,00');
  await expect(satir.nth(4)).toHaveText('Ara toplamen az 0,00en az 20.000,0053.240,00');
  await expect(satir.nth(5)).toHaveText('Bu kalemlerdeki farkİGV alınmazsa 53.240,00İGV alınmazsa 33.240,00');
  await expect(p.locator('.ptr-tutar')).toContainText('Muafiyet uygulanmazsa 25.000,00 TL alınır');
  // Kaydı olmayan oran sorulur, sıfır sayılmaz
  await page.goto('/kart/?gtip=870520000000');
  await p.locator('summary').first().click(); await p.locator('[name=petrol-kiymet]').fill('100000');
  await expect(satir.nth(5)).toHaveText('Ara toplam0,00EksikEksik');
  const tescil = p.locator('[name=petrol-tescil]'), elle = p.locator('[name=petrol-otvTotal]');
  await expect(elle).toBeHidden();
  await tescil.selectOption('evet'); await expect(satir.nth(5)).toHaveText('Ara toplam0,0024.800,0029.417,60');
  await expect(p.locator('.ptr-tutar .ptr-not')).not.toContainText('varsayım');
  await tescil.selectOption('hayir'); await expect(satir.nth(5)).toHaveText('Ara toplam0,0020.000,0024.440,00');
  await tescil.selectOption('elle'); await expect(satir.nth(5)).toHaveText('Ara toplam0,00EksikEksik');
  for (const v of ['0', '4']) { await elle.fill(v); await expect(p.locator('.ptr-tutar .ptr-not')).toContainText('ÖTV oranı elle yazıldı'); }
  await elle.fill('10'); await expect(satir.nth(5)).toHaveText('Ara toplam0,0032.000,0036.884,00');
  await expect(p.locator('.ptr-tutar .ptr-not')).toContainText('ÖTV oranı elle yazıldı; sonuç varsayımdır'); await expect(elle).toBeFocused();
  expect(await sigar(page)).toBe(true); expect(hatalar).toEqual([]);
});
