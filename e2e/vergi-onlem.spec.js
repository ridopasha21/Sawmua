import { test, expect } from './ortak.js';

test('GTİP araştırması: dört verginin altında diğer yükümlülükler ve ticaret politikası önlemleri', async ({ page }) => {
  await page.goto('/gtip/');
  await page.fill('#tariff-search', '0302.13.00.00.00');
  const o = page.locator('#tariff-onlemler');
  await expect(o.getByRole('heading', { name: 'Diğer vergi ve yükümlülükler' })).toBeVisible();
  await expect(o.getByRole('heading', { name: 'Ticaret politikası önlemleri' })).toBeVisible();
  await expect(o.locator('.onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Ek Mali Yükümlülük' }) })).toContainText('%14 (Diğer Ülkeler)');
  await expect(o.locator('.onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'TRT bandrol ücreti' }) })).toContainText('Yok');
  await expect(o.locator('.onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Gözetim' }) }).first()).toContainText('Var');
  await expect(o.locator('.onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Gözetim' }) }).first()).toContainText('Tebliğ 2022/1');
  await expect(o.locator('.onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Damping ve telafi edici vergi' }) }).getByRole('link')).toHaveAttribute('href', /ticaret\.gov\.tr/);
});

test('GTİP kartı: vergiler, belgeler ve önlemler ayrı; satırlar tekrar edilmez', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000019#tum-bilgiler');
  const metin = kap => page.locator(kap + ' .onlem-bas strong');
  await expect(metin('#onlemler')).toHaveText(['Damping ve telafi edici vergi', 'Korunma önlemi (ek gümrük vergisi)', 'Tarife kontenjanı ve kota']);
  await expect(metin('#diger-vergiler')).toHaveText(['TRT bandrol ücreti', 'KKDF']);
  await expect(page.locator('#diger-vergiler .onlem-satir').filter({ hasText: 'KKDF' })).toContainText('%6 · vadeli ithalatta');
  await expect(metin('#belgeler')).toHaveText(['Ürün güvenliği ve denetimi', 'İthalatı izne tabi eşya', 'İhtisas gümrüğü', 'Kullanılmış veya yenileştirilmiş eşya']);
  await expect(page.locator('.panel-vergi #vergiler')).toBeVisible();
  await expect(page.locator('#onlem-bolum #gozetim')).toBeVisible();
});

test('GTİP araştırması: televizyonda TRT bandrol oranları listeden gelir', async ({ page }) => {
  await page.goto('/gtip/');
  await page.fill('#tariff-search', '8528.72.00.00.00');
  const trt = page.locator('#tariff-onlemler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'TRT bandrol ücreti' }) });
  await expect(trt).toContainText('Var');
  await expect(trt).toContainText('Televizyon %16');
  await expect(trt.getByRole('link', { name: /2022\/5610/ })).toHaveAttribute('href', /trt\.net\.tr\/bandrol/);
});

test('GTİP kartı: damping menşe seçimine göre, korunma vergiye esas tarihe göre', async ({ page }) => {
  await page.goto('/kart/?gtip=902129000000&tarih=2026-12-31&mense=G%C3%BCney%20Kore#tum-bilgiler');
  const d = page.locator('#onlemler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Damping ve telafi edici vergi' }) });
  await expect(d).toContainText('Var');
  await expect(d).toContainText('Güney Kore menşeli eşyada önlem var');
  await expect(d).toContainText('firmaya göre');
  await expect(d.getByRole('link')).toHaveAttribute('href', /ticaret\.gov\.tr/);
  await page.goto('/kart/?gtip=902129000000&tarih=2026-12-31&mense=ABD#tum-bilgiler');
  await expect(page.locator('#onlemler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Damping ve telafi edici vergi' }) })).toContainText('ABD menşei için önlem yok');
  // 11509 m.2: 30 Aralık dahil 120, 31 Aralık itibarıyla 115 USD/ton.
  await page.goto('/kart/?gtip=390761000000&tarih=2026-12-30#tum-bilgiler');
  const k = page.locator('#onlemler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Korunma önlemi' }) });
  await expect(k).toContainText('Var');
  await expect(k).toContainText('120 ABD Doları/Ton');
  await page.goto('/kart/?gtip=390761000000&tarih=2026-12-31#tum-bilgiler');
  await expect(k).toContainText('Var');
  await expect(k).toContainText('115 ABD Doları/Ton');
  // 12174 ile kod iki alt koda bölündü; eski kod üzerinden 2027 önlemi tahmin edilmez.
  await page.goto('/kart/?gtip=390761000000&tarih=2027-01-15#tum-bilgiler');
  await expect(page.locator('#bos')).toContainText(/2027 cetvelinde yok|cetvelden kaldırıldı/);
  await expect(page.locator('#icerik')).toBeHidden();
});

test('GTİP araştırması: önlemsiz GTİP’te damping ve korunma “Yok”', async ({ page }) => {
  await page.goto('/gtip/');
  await page.fill('#tariff-date', '2026-12-31');
  await page.fill('#tariff-search', '8516.32.00.00.19');
  const o = page.locator('#tariff-onlemler');
  await expect(o.locator('.onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Damping ve telafi edici vergi' }) })).toContainText('Yok');
  await expect(o.locator('.onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Korunma önlemi' }) })).toContainText('Yok');
});

test('GTİP kartı: tarım kontenjanı menşeye göre, dipnotuyla', async ({ page }) => {
  await page.goto('/kart/?gtip=060311000000&mense=%C4%B0ran#tum-bilgiler');
  const k = page.locator('#onlemler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Tarife kontenjanı ve kota' }) });
  await expect(k).toContainText('Var');
  await expect(k).toContainText('Güller');
  await expect(k).toContainText('50 ton');
  await expect(k).toContainText('%50');
});

test('GTİP kartı: ürün güvenliği tebliğ, ek ve sıra ile; dökme alkol ithal yasağı', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011#tum-bilgiler');
  const u = page.locator('#belgeler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Ürün güvenliği ve denetimi' }) });
  await expect(u).toContainText('Var');
  await expect(u).toContainText('2026/9');
  await expect(u).toContainText('sıra 177');
  await page.goto('/kart/?gtip=220830300000#tum-bilgiler');
  const a = page.locator('#belgeler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Ürün güvenliği ve denetimi' }) });
  await expect(a).toContainText('ithali yasak');
  await expect(a).toContainText('dökme');
});

test('GTİP kartı: sanayi ürünü tarife kontenjanı menşeden bağımsız gösterilir', async ({ page }) => {
  await page.goto('/kart/?gtip=850760000021#tum-bilgiler');
  const k = page.locator('#onlemler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Tarife kontenjanı ve kota' }) });
  await expect(k).toContainText('Var');
  await expect(k).toContainText('yazarkasa');
  await expect(k).toContainText('10792');
});

test('GTİP kartı: kullanılmış eşya Ek-1 satırı yaş ve birim kıymetle', async ({ page }) => {
  await page.goto('/kart/?gtip=843352000012#tum-bilgiler');
  const k = page.locator('#belgeler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Kullanılmış veya yenileştirilmiş eşya' }) });
  await expect(k).toContainText('0970');
  await expect(k).toContainText('en çok 10 yıl');
});

test('GTİP kartı: insansız hava aracında SHGM uygunluk yazısı (İthalat 2026/8)', async ({ page }) => {
  await page.goto('/kart/?gtip=880623000000#tum-bilgiler');
  const s = page.locator('#belgeler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'İthalatı izne tabi eşya' }) });
  await expect(s).toContainText('Var');
  await expect(s).toContainText('Sivil Havacılık Genel Müdürlüğü');
});

test('ÜGD: Araştırma ve GTİP kartında seçilen tarih tebliğin yürürlüğüne göre uygulanır', async ({ page }) => {
  const denetim = kap => page.locator(kap + ' .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Ürün güvenliği ve denetimi' }) });
  await page.goto('/gtip/');
  await page.fill('#tariff-date', '2026-09-24');
  await page.fill('#tariff-search', '1302.39.00.10.00');
  await expect(denetim('#tariff-onlemler')).toContainText('25.09.2026 günü başladı');
  await page.fill('#tariff-date', '2026-09-25');
  await expect(denetim('#tariff-onlemler')).toContainText('(2026/35)');
  await page.goto('/kart/?gtip=130239001000&tarih=2026-09-25#tum-bilgiler');
  await expect(denetim('#belgeler')).toContainText('(2026/35)');
  await page.fill('#tarih', '2026-09-24');
  await expect(denetim('#belgeler')).toContainText('25.09.2026 günü başladı');
});


test('GTİP araştırması: 2015/7511 liste kapsamındaki eşyada KKDF başlığı %6 göstermez', async ({ page }) => {
  await page.goto('/gtip/');
  await page.fill('#tariff-date', '2026-12-20');
  await page.fill('#tariff-search', '2401.10.35.00.00');
  const kkdf = page.locator('#tariff-onlemler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'KKDF' }) });
  await expect(kkdf.locator('.onlem-durum')).toHaveText('Bilgi');
  await expect(kkdf).toContainText('2015/7511');
  await expect(kkdf.getByRole('link')).toHaveAttribute('href', /20150410-21-1\.pdf/);
});

test('ÜGD: 2026 taşıt ve pamuk koşulları ve tarih', async ({ page }) => {
  const denetim = page.locator('#belgeler .onlem-satir').filter({ has: page.locator('.onlem-bas strong', { hasText: 'Ürün güvenliği ve denetimi' }) });
  await page.goto('/kart/?gtip=870380100021&tarih=2026-12-31#tum-bilgiler');
  await expect(denetim).toContainText('2026/33');
  await expect(denetim).toContainText('serbest dolaşıma giriş rejimine');
  await expect(denetim).toContainText('Go-kart');
  await page.goto('/kart/?gtip=520100900011&tarih=2026-12-31#tum-bilgiler');
  await expect(denetim).toContainText('2023/24');
  await expect(denetim).toContainText('ikincil işlem görmüş ürünlerin ithalatı ve ihracatı kapsam dışıdır');
});
