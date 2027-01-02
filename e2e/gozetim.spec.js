import { test, expect } from './ortak.js';

test('GTİP kartı: kıymet eşikli gözetim, eşik karşılaştırması ve kaynak', async ({ page }) => {
  await page.goto('/kart/?gtip=870899939917#tum-bilgiler');
  const g = page.locator('#gozetim');
  await expect(g).toContainText('10 ABD $/kg (brüt ağırlık)');
  await expect(g.getByRole('link', { name: /Tebliğ No: 2026\/45/ })).toHaveAttribute('href', /mevzuat\.gov\.tr\/mevzuat\?MevzuatNo=46246/);
  await expect(g).toContainText('yürürlük 10.08.2026');
  const kiymet = g.getByLabel('Beyan edilen birim kıymet (ABD $/kg (brüt ağırlık))');
  await kiymet.fill('9,5');
  await expect(g.getByRole('status')).toHaveText('9,5 eşiğin altında: gözetim belgesi gerekir.');
  await kiymet.fill('10');
  await expect(g.getByRole('status')).toHaveText('10 eşiğin altında değil: bu satıra göre gözetim belgesi gerekmez.');
});

test('GTİP kartı: koşula bağlı eşikler tek tabloda, kayda alma ve kodu değişmiş satır uyarısı', async ({ page }) => {
  await page.goto('/kart/?gtip=870321109019#tum-bilgiler');
  const g = page.locator('#gozetim');
  await expect(g.locator('.gozetim-tablo tbody tr')).toHaveCount(5);
  await g.locator('input').fill('24.000');
  await expect(g.locator('.gozetim-hucre.gozetim-alti')).toHaveCount(3);
  await page.goto('/kart/?gtip=610910000000#tum-bilgiler');
  await expect(page.locator('#gozetim')).toContainText('Kayda alma');
  await expect(page.locator('#gozetim')).toContainText('İstanbul Tekstil ve Konfeksiyon');
  // 2026/37 tebliği 11507 ile bölünen eski kodu (8481.80.81.00.00) yazıyor: yeni kodda “olası” uyarısı
  await page.goto('/kart/?gtip=848180810011#tum-bilgiler');
  await expect(page.locator('#gozetim .gozetim-olasi')).toHaveAttribute('open', '');
  await expect(page.locator('#gozetim')).toContainText('8481.80.81.00.00');
});

test('GTİP araştırması: kod girilince gözetim satırı gelir', async ({ page }) => {
  await page.goto('/gtip/');
  await page.fill('#tariff-search', '8708.99.93.99.17');
  await expect(page.locator('#tariff-onlemler')).toContainText('birim gümrük kıymeti 10 ABD $/kg (brüt ağırlık) altındaysa gözetim belgesi');
  await expect(page.locator('#tariff-onlemler').getByRole('link', { name: 'Tebliğ 2026/45' })).toBeVisible();
  await page.fill('#tariff-search', '0101.21.00.00.00');
  await expect(page.locator('#tariff-onlemler')).toContainText('yürürlükteki gözetim tebliğlerinde kayıt yok');
});

test('karpuz: 31 Aralık eski gözetim eşiği, 1 Ocak Kayıt Belgesi', async ({page}) => {
  await page.goto('/kart/?gtip=080711000000&tarih=2026-12-31#tum-bilgiler');
  const g = page.locator('#gozetim');
  await expect(g).toContainText('300 ABD $/ton (brüt ağırlık)');
  await expect(g).not.toContainText('Kayda alma');
  await page.goto('/kart/?gtip=080711000000&tarih=2027-01-01#tum-bilgiler');
  await expect(g).toContainText('Kayda alma');
  await expect(g).toContainText('Kayıt Belgesi');
  await expect(g).toContainText('Akdeniz İhracatçı Birlikleri');
  await expect(g).not.toContainText('300 ABD $/ton');
  await expect(g.getByRole('link',{name:'31.12.2026 tarihli değişiklik'})).toHaveAttribute('href', /20261231-21\.htm/);
  await expect(g.locator('input')).toHaveCount(0);
});

test('31 Aralık tablo değişiklikleri: eski kod geçişi ve yeni kaynak', async ({page}) => {
  const g=page.locator('#gozetim');
  await page.goto('/kart/?gtip=940511900011&tarih=2027-01-01#tum-bilgiler');
  await expect(g).toContainText('17 ABD $/kg (brüt ağırlık)');
  await expect(g.locator('a[href*="20261231M4-5.pdf"]')).toBeVisible();
  await page.goto('/kart/?gtip=850440839024&tarih=2027-01-01#tum-bilgiler');
  await expect(g).toContainText('20.000 ABD $/adet');
  await expect(g).toContainText('1 MW geçenler');
  await expect(g.locator('a[href*="20261231M4-15.pdf"]')).toBeVisible();
  await page.goto('/kart/?gtip=730840000019&tarih=2027-01-01#tum-bilgiler');
  await expect(g).toContainText('4 ABD $/kg (brüt ağırlık)');
  await expect(g.locator('a[href*="20261231M4-26.pdf"]')).toBeVisible();
});
test('31 Aralık eski aydınlatma kodunun eşiği kesin sayılmaz', async ({page}) => {
  await page.goto('/kart/?gtip=940511900000&tarih=2026-12-30#tum-bilgiler');
  const g=page.locator('#gozetim');
  await expect(g).toContainText('60 ABD $/kg');
  await page.locator('#tarih').fill('2026-12-31');
  await expect(g).toContainText('Doğrulanmadı');
  await expect(g).not.toContainText('8 ABD $/kg');
  await expect(g.locator('a[href*="20261231M4-5.pdf"]')).toBeVisible();
});

test('30 Ocak 2027: taş gözetimi eski 250 kg muafiyetinden yeni tebliğe geçiyor',async({page})=>{
 const g=page.locator('#gozetim');
 await page.goto('/kart/?gtip=680223000000&tarih=2027-01-29#tum-bilgiler');
 await expect(g).toContainText('250 kilogram');
 await expect(g).not.toContainText('TPS-0964');
 await page.goto('/kart/?gtip=680223000000&tarih=2027-01-30#tum-bilgiler');
 await expect(g).toContainText('500 ABD $/ton');
 await expect(g).toContainText('TPS-0964');
 await expect(g).not.toContainText('250 kilogram');
 await expect(g.locator('a[href*="20261231M4-4.pdf"]').first()).toBeVisible();
});
test('30 Ocak telefon ve 15.000 BTU koşulu tarihli gözetim',async({page})=>{
 const g=page.locator('#gozetim');
 await page.goto('/kart/?gtip=851713000019&tarih=2027-01-30#tum-bilgiler');
 await expect(g).toContainText('300 ABD $/adet');
 await expect(g.locator('a[href*="20261231M4-10.pdf"]')).toBeVisible();
 await page.goto('/kart/?gtip=841510900019&tarih=2027-01-30#tum-bilgiler');
 await expect(g).toContainText('250 ABD $/adet');
 await expect(g).toContainText('400 ABD $/adet');
 await expect(g).toContainText('15.000 BTU');
});
test('2027 cetvelinde bölünen akü ve forklift kodu: eski eşik uyarıyla görünür', async ({page}) => {
  const g=page.locator('#gozetim');
  await page.goto('/kart/?gtip=850760900022&tarih=2027-01-02#tum-bilgiler');
  await expect(g).toContainText('Doğrulanmadı');
  await expect(g).toContainText('8507.60.00.00.22');
  await expect(g).toContainText('12 ABD $/kg (brüt ağırlık)');
  await expect(g).not.toContainText('kayıt yok');
  await page.goto('/kart/?gtip=842720110011&tarih=2027-01-30#tum-bilgiler');
  await expect(g).toContainText('8427.20.11.00.00');
  await expect(g).toContainText('4 ABD $/kg (brüt ağırlık)');
});
