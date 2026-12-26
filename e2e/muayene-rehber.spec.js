import { test, expect } from './ortak.js';

test('Muayene menüsünden ihracat ve transit iki ayrı giriş olarak açılır', async ({ page }) => {
  await page.setViewportSize({width:1280,height:800});
  await page.goto('/');
  const menu = page.locator('.mua-grup');
  await menu.locator('summary').click();
  await menu.getByRole('link', { name: /İhracat ve Özel Gümrük Rejimleri/ }).click();
  await expect(page.locator('h1')).toContainText('İhracat');
  await expect(page.locator('#rehber-sekmeler a')).toHaveCount(6);
  await expect(page.locator('main > header a')).toHaveCount(0);
  const sidebar = page.locator('.sidebar');
  await expect(sidebar).toBeVisible();
  await expect(sidebar.locator('[data-rehber-nav=ihracat]')).toHaveAttribute('aria-current','page');
  const transitNav = sidebar.locator('[data-rehber-nav=transit]');
  await expect(transitNav.locator('.nav-code')).not.toHaveCSS('mask-image', 'none');
  await transitNav.click();
  await expect(page.locator('h1')).toContainText('Transit');
  await expect(sidebar.getByRole('link', { name:/Hızlı kargo/i })).toBeVisible();
  await expect(transitNav).toHaveAttribute('aria-current','page');
});

test('İhracat: kod yönlendirir, eksik HİR izni kesin sonuç vermez, PDF işaretliyken çalışır', async ({ page }) => {
  await page.goto('/muayene-rehber/?mod=ihracat#islem');
  const f = page.locator('#rehber-form');
  await page.getByText('Bilgileri kendim gireceğim', {exact:true}).click();
  await f.locator('[name="date"]').fill('2026-12-25');
  await f.locator('[name="description"]').fill('ÖRNEK_GİRDİ_GİZLİ');
  await f.locator('[name="amount"]').fill('1 adet');
  await f.locator('[name="code"]').fill('2100');
  await f.getByRole('button', {name:'Beyannamemi İncele'}).click();
  await expect(page.locator('.rehber-status')).toHaveAttribute('data-status','eksik');
  await expect(page.locator('#rehber-sonuc')).toContainText('İşlem türü:');
  const first = page.locator('.rehber-checks select').first();
  await expect(first).toHaveValue('');
  await first.selectOption('review');
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const print = page.locator('#rehber-baski');
  await expect(print).toContainText('İnceleme gerekli');
  await expect(print).toContainText('İşaretlenmedi');
  await expect(print).toContainText('İşlemin hukuki dayanağı');
  await expect(print).toContainText('4458');
  await expect(print).not.toContainText('ÖRNEK_GİRDİ_GİZLİ');
  await expect(print).not.toContainText('2100:');
  await f.locator('[name="permit"]').selectOption('yes');
  await expect(page.locator('#rehber-sonuc')).toBeEmpty();
  await f.locator('[name="permit"]').selectOption('no');
  await f.getByRole('button', {name:'Beyannamemi İncele'}).click();
  await expect(page.locator('.rehber-status')).toHaveAttribute('data-status','risk');
  const out = page.locator('#rehber-sonuc');
  await out.getByText('Yargısal risk', {exact:true}).click();
  const link = out.getByRole('link', {name:/Hukuki Güvence ve Yargı Denetimi/});
  await expect(link).toHaveAttribute('href','../hukuki-guvence/');
  await expect(link).toHaveAttribute('referrerpolicy','no-referrer');
  await link.click();
  await expect(page).toHaveURL(/\/hukuki-guvence\/$/);
  await expect(page.getByRole('heading', {level:1})).toHaveText('Hukuki Güvence ve Yargı Denetimi');
});

test('Mobil transit: mühür riski, rol, delil ve kaynak gösterilir; örnek numara dışarı çıkmaz', async ({ page }) => {
  await page.setViewportSize({width:390,height:800});
  const outbound = [];
  page.on('request', r => { if (r.method() !== 'GET' || !r.url().startsWith('http://127.0.0.1:4173/')) outbound.push(r.url()); });
  await page.goto('/muayene-rehber/?mod=transit#islem');
  const f = page.locator('#rehber-form');
  await f.locator('[name="date"]').fill('2026-12-25');
  await f.locator('[name="transitType"]').selectOption('ortak');
  await f.locator('[name="stage"]').selectOption('varis');
  await f.locator('[name="description"]').fill('Makine parçası');
  await f.locator('[name="amount"]').fill('2 kap');
  await f.locator('[name="sampleMrn"]').fill('GIZLI_EGITIM_17');
  await f.locator('[name="seal"]').selectOption('broken');
  await f.locator('[name="issue"]').selectOption('eksik');
  await f.getByRole('button', {name:'Transit Beyannamesinde Ne Yapmalıyım?'}).click();
  await expect(page.locator('.rehber-status')).toHaveAttribute('data-status','risk');
  const out = page.locator('#rehber-sonuc');
  await expect(out).toContainText('Mühür');
  await expect(out).toContainText('Kap eksiği ve fazlası');
  await expect(out).toContainText('m.240/1');
  await expect(out.locator('.rehber-checks')).toContainText('Bu, ibra değildir.');
  await out.getByRole('button', {name:'İşlemin hukuki dayanağına git'}).click();
  const basis = out.getByRole('heading', {name:'İşlemin hukuki dayanağı'});
  await expect(basis).toBeFocused();
  const card = basis.locator('..').locator('summary').filter({hasText:'Gümrük Yönetmeliği'}).first();
  await card.click();
  await expect(card.locator('..').getByRole('link', {name:'Resmî kaynağı aç'})).toHaveAttribute('href', /mevzuat\.gov\.tr/);
  await expect(page).toHaveURL(/#islem$/);
  await expect(out).not.toContainText('GIZLI_EGITIM_17');
  await out.getByText('Yargısal risk', {exact:true}).click();
  await expect(out.getByRole('link', {name:/Yaptırım dayanakları/})).toHaveAttribute('href',/^\.\.\/mevzuat\//);
  await expect(page.locator('#rehber-sonuc').locator('details').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(outbound).toEqual([]);
  const link = out.getByRole('link', {name:/Hukuki Güvence ve Yargı Denetimi/});
  await expect(link).toHaveAttribute('href','../hukuki-guvence/');
  await expect(link).toHaveAttribute('referrerpolicy','no-referrer');
  await link.click();
  await expect(page).toHaveURL(/\/hukuki-guvence\/$/);
  await expect(page.getByRole('heading', {level:1})).toHaveText('Hukuki Güvence ve Yargı Denetimi');
  expect(outbound).toEqual([]);
});
test('Eğitim: vaka yanıtı kullanıcı seçmeden açılmaz ve testten ayrı kalır', async ({ page }) => {
  await page.goto('/muayene-rehber/?mod=transit#analiz');
  const scenario = page.locator('#analiz');
  await expect(scenario.getByRole('radio')).toHaveCount(5);
  await expect(scenario.getByText('En uygun yaklaşım:',{exact:false})).toHaveCount(0);
  await scenario.getByRole('radio').first().check();
  await scenario.getByRole('button', {name:'Yanıtı değerlendir'}).click();
  await expect(scenario.getByText('En uygun yaklaşım:',{exact:false})).toBeVisible();
  await expect(scenario.getByRole('heading',{name:'Olayın hukuki dayanağı'})).toBeVisible();
  await page.locator('#rehber-sekmeler a[href="#testler"]').click();
  const tests = page.locator('#testler');
  await tests.getByRole('button',{name:'Testi başlat'}).click();
  await expect(tests.getByRole('radio')).toHaveCount(5);
  await expect(tests.getByText('En uygun yaklaşım:',{exact:false})).toHaveCount(0);
});

test('Rehber mobilde ortak alt gezinmeyi ve seçili simgeyi kullanır', async ({ page }) => {
  await page.setViewportSize({width:390,height:800});
  await page.goto('/muayene-rehber/?mod=transit');
  await expect(page.locator('.sidebar')).toBeHidden();
  const mobile = page.getByRole('navigation',{name:'Mobil gezinme'});
  const active = mobile.locator('[data-rehber-nav=transit]');
  await expect(active).toBeVisible();
  await expect(active).toHaveAttribute('aria-current','page');
  expect(await active.evaluate(el=>getComputedStyle(el,'::before').maskImage)).not.toBe('none');
  await mobile.getByRole('button',{name:'Tümü'}).click();
  await mobile.locator('[data-rehber-nav=ihracat]').click();
  await expect(page.locator('#rehber-title')).toContainText('İhracat');
});

test('İhracat SSS yanıtında hukuki dayanak aynı kartta yer alır', async ({ page }) => {
  await page.goto('/muayene-rehber/?mod=ihracat#sss');
  const faq = page.locator('#sss-icerik > details').nth(1);
  await faq.locator(':scope > summary').click();
  await expect(faq.getByRole('heading', {name:'Yanıtın hukuki dayanağı'})).toBeVisible();
  await expect(faq.locator('details > summary').first()).not.toBeEmpty();
});

test('İhracat dersinde adımlar, roller ve hukuki dayanak aynı akışta görünür', async ({ page }) => {
  await page.setViewportSize({width:1280,height:800});
  await page.goto('/muayene-rehber/?mod=ihracat');
  await expect(page.locator('#dersler .rehber-adimlar > li h4, #dersler .rehber-adimlar > li h3').first()).toBeVisible();
  await page.locator('[data-lesson=dir-kapatma]').click();
  await expect(page.getByRole('heading',{name:'Kısmi teminat iadesi'}).first()).toBeVisible();
  await expect(page.getByRole('heading',{name:'Kim ne yapar?'})).toBeVisible();
  await expect(page.getByRole('button',{name:'DİR Tebliği m.36/4',exact:true}).first()).toBeVisible();
  await expect(page.locator('#dersler .rehber-adimlar > li')).toHaveCount(7);
  if (process.env.REHBER_SCREENSHOTS) await page.screenshot({path:'/tmp/rehber306-ihracat.png'});
});

test('Transit kap farkında ulusal ve ortak transit mobilde ayrı adımlarda gösterilir', async ({ page }) => {
  await page.setViewportSize({width:390,height:800});
  await page.goto('/muayene-rehber/?mod=transit');
  await page.locator('[data-lesson=kap-farki]').click();
  const step = page.locator('.rehber-adimlar > li');
  await expect(step).toHaveCount(7);
  await expect(step.nth(4)).toContainText('Ulusal transitte kap eksiği');
  await expect(step.nth(5)).toContainText('Ortak transitte kap eksiği');
  await expect(step.nth(4).locator('.rehber-adim-dayanak [data-ref]').first()).toHaveText('Gümrük Yönetmeliği m.239/1-a');
  await expect(step.nth(5).locator('.rehber-adim-dayanak [data-ref]').first()).toHaveText('Gümrük Yönetmeliği m.240/1-a');
  await expect(step.nth(4)).toContainText('bildirimden itibaren 28 günde');
  await expect(step.nth(5)).toContainText('Bu, ibra değildir.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  if (process.env.REHBER_SCREENSHOTS) { await step.first().scrollIntoViewIfNeeded(); await page.screenshot({path:'/tmp/rehber306-transit.png'}); }
});

test('İhracat karar ağacı sonucu konuya ve dayanağa götürür', async ({ page }) => {
  await page.goto('/muayene-rehber/?mod=ihracat#islem');
  const agac = page.locator('.rehber-agac');
  await agac.getByRole('button', {name:'Daha önce çıkmıştı, geri geliyor'}).click();
  for (let i = 0; i < 8 && await agac.locator('.rehber-secenekler').count(); i++) await agac.locator('.rehber-secenekler button').first().click();
  await expect(agac.getByRole('heading', {name:/^Bulunan işlem: /})).toBeVisible();
  const sonuc = page.locator('#rehber-sonuc');
  await expect(sonuc.locator('.rehber-checks select').first()).toHaveValue('');
  await expect(sonuc.getByRole('heading', {name:'İşlemin hukuki dayanağı'})).toBeVisible();
  await agac.getByRole('button', {name:'Baştan başla'}).click();
  await expect(sonuc).toBeEmpty();
});

test('İhracat: bütün konular telefonda taşmadan ve hatasız açılır', async ({ page }) => {
  await page.setViewportSize({width:390,height:800});
  const hata = []; page.on('pageerror', e => hata.push(e.message)); page.on('console', m => { if (m.type() === 'error') hata.push(m.text()); });
  await page.goto('/muayene-rehber/?mod=ihracat');
  const konu = page.getByLabel('Tüm konular');
  const konular = await konu.locator('option').evaluateAll(x => x.map(o => o.value));
  expect(konular).toHaveLength(17);
  for (const id of konular) {
    await konu.selectOption(id);
    for (const seviye of ['Başlangıç','Uygulama','Uzman']) {
      await page.getByRole('button', {name:seviye, exact:true}).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), id + ' ' + seviye).toBeLessThanOrEqual(390);
    }
  }
  for (const s of ['islem','analiz','sss','ornekler','testler']) {
    await page.locator('#rehber-sekmeler a').evaluateAll((x, h) => x.find(a => a.hash === '#' + h)?.click(), s);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), s).toBeLessThanOrEqual(390);
  }
  expect(hata).toEqual([]);
});

test('Transit: karar ağacı ve sekiz başlıklı yanıt, usulsüzlük olayı ve açılan madde metni', async ({ page }) => {
  await page.setViewportSize({width:390,height:800});
  await page.goto('/muayene-rehber/?mod=transit#islem');
  await page.getByText('Fark buldum: soruları yanıtla, yolu bul').click();
  for (const ad of ['Varış idaresinde','Hayır, serbest dolaşımda değil','TIR karnesi','Kap eksik']) await page.getByRole('button',{name:ad,exact:true}).click();
  const out = page.locator('#rehber-sonuc');
  await expect(out.locator('.rehber-plan')).toHaveCount(8);
  await expect(out.locator('.rehber-plan').nth(6)).toContainText('üç ay');
  await expect(out).not.toContainText('Beyan edilen miktarı birimiyle');
  await page.locator('#rehber-sekmeler a[href="#analiz"]').click();
  const olay = page.locator('#analiz details').filter({has: page.locator('summary', {hasText:/^Transit süresi aşıldı$/})});
  await olay.locator('summary').click();
  await expect(olay).toContainText('Hukuki nitelendirme');
  await olay.locator('[data-ref="T4:m.36/2"]').first().click();
  await expect(page.locator('.atif-panel')).toContainText(/süre/i);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
