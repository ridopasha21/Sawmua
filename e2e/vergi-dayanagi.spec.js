import { test, expect } from './ortak.js';

test('Sörf: ilgili GTİP kartında vergi dayanağı ve resmî bağlantısı', async ({ page }) => {
  await page.goto('/sorf/#911390004000');
  const row = page.locator('.sorf-satir[data-gtip="911390004000"]');
  await expect(row.getByText('Vergi dayanağı', { exact: true })).toBeVisible();
  await row.locator('summary').click();
  await expect(row.getByRole('heading', { name: 'Vergi dayanakları' })).toBeVisible();
  await expect(row.locator('.vergi-dayanak-panel')).toContainText('Özelge');
  await expect(row.locator('.vergi-dayanak-panel')).toContainText('hesabı değiştirmez');
  await expect(row.getByRole('link', { name: 'Resmî kaynağı aç' })).toHaveAttribute('href', 'https://gib.gov.tr/mevzuat/kanun/436/ozelge/32091');
});

test('Araştırma: seçili GTİP değişince önceki dayanak kalmaz', async ({ page }) => {
  await page.goto('/kart/?gtip=230990510000');
  const p = page.locator('#vergi-dayanaklari');
  await expect(p.getByRole('heading', { name: 'Vergi dayanakları' })).toBeVisible();
  await expect(p.getByRole('link', { name: 'Resmî kaynağı aç' })).toHaveCount(3);
  await expect(p).toContainText('Seri No: 57');
  await expect(p).toContainText('başvurunun koşullarına');
  await page.goto('/kart/?gtip=620520000018');
  await expect(page.locator('#vergi-bolum')).toBeVisible();
  await expect(p).toBeHidden();
});

test('Araştırma: 6, 8 ve 10 haneli aramada kamera dayanaklarını kod kapsamıyla gösterir', async ({ page }) => {
  await page.goto('/kart/?gtip=852589');
  const panel = page.locator('#oneriler .vergi-dayanak-panel');
  await expect(panel).toContainText('Tarife bağlantısı 8525.89');
  for (const code of ['8525.89.00', '8525.89.00.00']) {
    await page.locator('#q').fill(code);
    const escaped = code.replaceAll('.', '\\.');
    await expect(page.locator('.oneri-pozisyon .agac-kod')).toHaveText(new RegExp('^' + escaped + '$'));
    await expect(panel).toContainText('Yalnız ilgili alt kod: 8525.89.00.00.00');
  }
  await page.locator('#q').fill('8525.83.00');
  await expect(page.locator('.oneri-pozisyon .agac-kod')).toHaveText('8525.83.00');
  await expect(panel).toHaveCount(0);
});

test('Sörf: 10 haneli kamera aramasında alt kod uyarısı, satırda ayrı vergi dayanakları', async ({ page }) => {
  await page.goto('/sorf/#8525890000');
  const group = page.locator('#liste > .vergi-dayanak-panel');
  await expect(group).toContainText('Yalnız ilgili alt kod: 8525.89.00.00.00');
  const row = page.locator('.sorf-satir[data-gtip="852589000000"]');
  await row.locator('summary').click();
  const panel = row.locator('.vergi-dayanak-panel');
  await expect(panel).toContainText('GTİP değişikliği ve ÖTV kapsamı');
  await expect(panel).toContainText('yayın alma özelliği ve TRT bandrolü');
});

test('kamera özelgelerinde numaralar var, nüsha ve vergi sonucu yok', async ({ page }) => {
  for (const yol of ['/sorf/#852589', '/kart/?gtip=852589']) {
    await page.goto(yol);
    const panel = page.locator(yol.includes('sorf') ? '#liste > .vergi-dayanak-panel' : '#oneriler .vergi-dayanak-panel');
    for (const no of ['E-39044742-135-92912', '39044742-ÖTV 01.MADDE GENEL-1493']) {
      const item = panel.getByRole('listitem').filter({ hasText: no });
      await expect(item).toContainText('Resmî nüsha doğrulanmadı');
      await expect(item).toContainText('8525.80.91.00.00');
      await expect(item.getByRole('link')).toHaveCount(0);
    }
  }
});

test('diğer GTİP’te belge numarası kart açılmadan ve Araştırma sonuçlarında görünür', async ({ page }) => {
  await page.goto('/sorf/#854939000000');
  const row = page.locator('.sorf-satir[data-gtip="854939000000"]');
  const no = 'Özelge E-84974990-130[KDV-3/İ/17-2026/10]-262001';
  await expect(row.locator('summary .vergi-kunye-ozeti')).toContainText(no);
  await expect(row).not.toHaveAttribute('open', '');
  await page.goto('/kart/?gtip=854939');
  const aramaKunye = page.locator('#oneriler button .vergi-kunye-ozeti').filter({ hasText: no });
  await expect(aramaKunye).toBeVisible();
  await page.locator('#tarih').fill('2026-04-29');
  await page.locator('#tarih').dispatchEvent('change');
  await expect(aramaKunye).toHaveCount(0);
});
