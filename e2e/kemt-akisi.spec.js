import { expect, test } from './ortak.js';

// Tarih, depodaki örnek GV/İGV/ÖTV kayıtlarıyla eşleşir. Bu test güncel tarife teyidi değildir.
const taxDate = '2026-12-17';
const item = 'Dyson Airwrap (tarayıcı testi)';
const code = '8516.32.00.00.19';
const rateInputs = { gv: '2.7', igv: '30', otvTotal: '6.7', kdv: '20' };

test('KEMT: GTİP seç, hesapla, kaydet, havuzdan doldur ve sepeti belgeye aktar', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/kemt/');
  const dialog = page.locator('#row-dialog');
  const field = name => dialog.locator(`input[name="${name}"]`);
  const calculate = dialog.getByRole('button', { name: 'Hesapla', exact: true });
  const save = dialog.getByRole('button', { name: 'Kaydet', exact: true });
  const docRows = page.locator('#lines tbody tr');

  async function expectRates() {
    for (const [key, rate] of Object.entries(rateInputs)) {
      await expect(field(key + '-rate')).toHaveValue(rate);
    }
  }

  await test.step('GTİP önerisini seç; uygulanmayan bandrol ve kültür kesintisi otomatik sıfır', async () => {
    await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
    await field('description').fill(item);
    await field('taxDate').fill(taxDate);
    await field('quantity').fill('1');
    await field('unit').fill('adet');
    await field('directValue').fill('11000');
    await field('gtip').fill('851632');
    await dialog.getByRole('option', { name: /8516\.32\.00\.00\.19/ }).click();
    await expect(field('gtip')).toHaveValue(code);
    await expectRates();

    await expect(dialog.locator('#calc-preview')).not.toContainText('Koşullu');
    await expect(dialog.locator('#calc-preview')).toContainText('7690,00 TL');
    await expect(field('trt-amount')).toHaveValue('0');
    await expect(field('culture-amount')).toHaveValue('0');
  });

  async function confirmOptionalTaxesAndExpectTotal(total) {
    await expect(field('culture-amount')).toHaveValue('0');
    await calculate.click();
    await expect(dialog.locator('#calc-preview')).toContainText(total + ' TL');
    await expect(dialog.locator('#calc-preview')).not.toContainText('Koşullu');
    await expect(save).toBeEnabled();
  }

  await test.step('Hesabı kaydet; ürünü açıkça havuza ekle', async () => {
    await confirmOptionalTaxesAndExpectTotal('7690,00');
    for (const amount of ['297,00 TL', '3300,00 TL', '978,00 TL', '3115,00 TL']) {
      await expect(dialog.locator('#calc-result-lines').getByText(amount, { exact: true })).toBeVisible();
    }
    await dialog.getByRole('button',{name:'Kaydet ve havuza ekle',exact:true}).click();
    await expect(dialog).not.toBeVisible();
    await expect(docRows).toHaveCount(1);
    await page.locator('#tax-bank > summary').click();
    const product = page.locator('#bank-products article');
    await expect(product).toHaveCount(1);
    await expect(product.getByRole('heading', { name: item, exact: true })).toBeVisible();
    await page.locator('#tax-bank > summary').click();
  });

  await test.step('Yeni kalemi ürün adıyla doldur; miktarı değiştir ve kaydet', async () => {
    await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
    await expect(field('gtip')).toHaveValue('');
    await field('taxDate').fill(taxDate);
    await field('description').fill(item);
    await expect(dialog.locator('#pool-fill-note')).not.toBeEmpty();
    await expect(field('gtip')).toHaveValue(code);
    await expect(field('unit')).toHaveValue('adet');
    await expect(field('directValue')).toHaveValue('11000.00');
    await expectRates();
    await field('quantity').fill('2');
    await expect(field('directValue')).toHaveValue('22000.00');
    await confirmOptionalTaxesAndExpectTotal('15380,00');
    await save.click();
    await expect(dialog).not.toBeVisible();
    await expect(docRows).toHaveCount(2);
  });

  await test.step('Başka tarihte önceki oran taşınmaz; elle girilen oran korunur', async () => {
    await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
    await field('taxDate').fill(taxDate);
    await field('description').fill(item);
    await expectRates();
    await field('taxDate').fill('2027-01-01');
    await expect(field('gtip')).toHaveValue(code);
    await expect(field('directValue')).toHaveValue('11000.00');
    for (const key of ['gv', 'igv', 'otvTotal']) await expect(field(key + '-rate')).toHaveValue('');
    await field('gv-rate').fill('4.5');
    await field('taxDate').fill(taxDate);
    await expect(field('gv-rate')).toHaveValue('4.5');
    await expect(field('igv-rate')).toHaveValue('30');
    await dialog.press('Escape');
    await expect(dialog).not.toBeVisible();
  });

  await test.step('Havuzdan üç adet sepete ekle ve tek belgeye aktar', async () => {
    await page.locator('#tax-bank > summary').click();
    const products = page.locator('#bank-products');
    await page.locator('#bank-date').fill('2027-01-01');
    await expect(products.getByRole('button', { name: item + ' sepete ekle' })).toBeEnabled();
    await expect(products).toContainText('Eski vergiler aktarılmaz');
    await expect(page.locator('#bank-badge')).toHaveText('Sepet: 0');
    await page.locator('#bank-date').fill(taxDate);
    await expect(products.locator('article')).toHaveCount(1);
    await expect(products.locator('article')).toContainText(taxDate);
    await products.getByRole('spinbutton', { name: item + ' adedi' }).fill('3');
    await products.getByRole('button', { name: item + ' sepete ekle' }).click();
    await expect(page.locator('#bank-badge')).toHaveText('Sepet: 1');
    await expect(page.locator('#bank-totals')).toContainText('3 adet');
    await page.getByRole('button', { name: 'Sepeti belgeye aktar' }).click();

    await expect(page.locator('#bank-badge')).toHaveText('Sepet: 0');
    await expect(page.locator('#sheet-count')).toHaveText('3 kalem');
    await expect(docRows).toHaveCount(3);
    const transferred = docRows.nth(2);
    await expect(transferred.getByRole('cell', { name: item, exact: true })).toBeVisible();
    await expect(transferred).not.toContainText('17.12.2026');
    await page.locator('#event-date').fill('2026-12-15');
    await page.locator('#detection-date').fill('2026-12-16');
    await page.evaluate(() => { window.print = () => document.body.dataset.printInvoked = 'yes'; });
    await page.locator('#print').click();
    await expect(page.locator('body')).toHaveAttribute('data-print-invoked', 'yes');
    await page.emulateMedia({ media: 'print' });
    await expect(transferred.getByRole('cell', { name: item, exact: true })).toBeVisible();
    await expect(page.locator('#document')).not.toContainText('Hesap kaydı');
    await expect(page.locator('#document')).not.toContainText('17.12.2026');
    await expect(page.locator('#metadata')).toContainText('15.12.2026');
    await expect(page.locator('#metadata')).toContainText('16.12.2026');
    for (const value of [code, '33.000,00']) {
      await expect(transferred.getByRole('cell', { name: value, exact: true })).toBeVisible();
    }
    await expect(page.locator('#summary')).toContainText('46.140,00 TL');
  });

  expect(pageErrors).toEqual([]);
});

test('KEMT: DTÖ üyeliğine bağlı GV kendiliğinden dolmaz, elle yazılınca hesap tamamlanır', async ({ page }) => {
  await page.goto('/kemt/');
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  const form = page.locator('#row-calc'), field = n => form.locator(`[name="${n}"]`);
  await field('taxDate').fill('2026-12-17');
  await field('gtip').fill('5503.20.00.00.11');
  await expect(page.locator('#calc-tariff-note')).toContainText('GV oranı menşeye bağlı, elle yaz. Menşe ülke DTÖ üyesiyse %4');
  await expect(field('gv-rate')).toHaveValue('');
  await expect(field('gv-rate')).toBeEditable();
  await field('gv-rate').fill('20');
  await expect(field('gv-rate')).toHaveValue('20');
});

test('KEMT: açık sıfır ÖTV ile kaydet, havuzdan gör ve Vergi Masası’ndan varakaya dön', async ({page})=>{
  await page.goto('/kemt/');
  await page.getByRole('button',{name:'Kalem ekle',exact:true}).click();
  const dialog=page.locator('#row-dialog');
  const field=name=>dialog.locator(`input[name="${name}"]`);
  await field('description').fill('ÖTV uygulanmayan kalem');
  await field('taxDate').fill(taxDate);
  await field('quantity').fill('1');
  await field('unit').fill('adet');
  await field('directValue').fill('1000');
  await field('gtip').fill('9608.10.10.10.00');
  await dialog.getByRole('option',{name:/9608\.10\.10\.10\.00/}).click();
  await expect(field('otvTotal-rate')).toHaveValue('0');
  await field('otvTotal-amount').fill('0');
  await dialog.getByRole('button',{name:'Hesapla',exact:true}).click();
  await expect(dialog.getByRole('button',{name:'Kaydet',exact:true})).toBeEnabled();
  await dialog.getByRole('button',{name:'Kaydet ve havuza ekle',exact:true}).click();
  await expect(page.locator('#status')).toContainText('havuza eklendi');
  await page.locator('#tax-bank > summary').click();
  const products=page.locator('#bank-products');
  await expect(products.getByRole('heading',{name:'ÖTV uygulanmayan kalem'})).toBeVisible();
  await page.getByRole('link',{name:'Vergi Masası’nda hesapla',exact:true}).click();
  await expect(page).toHaveURL(/\/hesap\/$/);
  await page.getByRole('link',{name:'KEMT varakasına dön',exact:true}).click();
  await expect(page).toHaveURL(/\/kemt\/$/);
  await expect(page.locator('#lines tbody tr')).toHaveCount(1);
  await expect(products.getByRole('heading',{name:'ÖTV uygulanmayan kalem'})).toBeVisible();
});

test('KEMT yedeği: eklenen ürünler eski aramayla gizlenmez, katalog toplamı ve sayfalama görünür', async({page})=>{
  await page.goto('/kemt/');
  await page.locator('#tax-bank > summary').click();
  await page.locator('#bank-search').fill('altın');
  const rates={gv:{rate:'10'},igv:{rate:'0'},otvTotal:{rate:'0'},kdv:{rate:'20'}};
  const entries=Array.from({length:12},(_,i)=>({
    name:'Örnek kalem '+String(i+1).padStart(2,'0'),gtip:'9608.10.10.10.00',
    date:taxDate,unitValue:'100,00',valueBasis:'CIF',rates,
  }));
  await page.locator('#bank-file').setInputFiles({name:'yedek.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({
    format:'saw-gumruk-urun-arsivi',version:1,entries,
  }))});
  await expect(page.locator('#bank-backup-status')).toContainText('12 yeni ürün eklendi');
  await expect(page.locator('#bank-search')).toHaveValue('');
  await expect(page.locator('#bank-count')).toHaveText('12 kayıt');
  const products=page.locator('#bank-products');
  await expect(products.locator('article')).toHaveCount(10);
  await products.getByRole('navigation',{name:'Ürün kataloğu sayfaları'}).first().getByRole('button',{name:'Sonraki sayfa',exact:true}).click();
  await expect(products.locator('article')).toHaveCount(2);
  await page.locator('#bank-search').fill('kalem 12');
  await expect(page.locator('#bank-count')).toHaveText('1 / 12 kayıt');
  await expect(products.locator('article')).toHaveCount(1);
});

test('KEMT: Kaydet ve sonraki kaleme geç seçenekleri havuza kendiliğinden yazmaz',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/kemt/');
  await page.getByRole('button',{name:'Kalem ekle',exact:true}).click();
  const dialog=page.locator('#row-dialog'), field=name=>dialog.locator(`input[name="${name}"]`);
  const hesapla=dialog.getByRole('button',{name:'Hesapla',exact:true});
  const havuz=dialog.getByRole('button',{name:'Kaydet ve havuza ekle',exact:true});
  const next=dialog.getByRole('button',{name:'Kaydet ve sonraki kaleme geç',exact:true});
  async function doldur(ad) {
    await field('description').fill(ad);
    await field('taxDate').fill(taxDate);
    await field('quantity').fill('1');
    await field('unit').fill('adet');
    await field('directValue').fill('1000');
    await field('gtip').fill(code);
    await dialog.getByRole('option',{name:/8516\.32\.00\.00\.19/}).click();
    await expect(havuz).toBeDisabled();
    await hesapla.click();
    await expect(havuz).toBeEnabled();
    expect(await dialog.evaluate(d=>d.scrollWidth-d.clientWidth)).toBeLessThanOrEqual(2);
  }
  await doldur('Yalnız varakaya ilk kayıt');
  await next.click();
  await expect(dialog).toBeVisible();
  await expect(field('description')).toHaveValue('');
  await doldur('Yalnız varakaya ikinci kayıt');
  await dialog.getByRole('button',{name:'Kaydet',exact:true}).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('#lines tbody tr')).toHaveCount(2);
  await page.locator('#tax-bank > summary').click();
  await expect(page.locator('#bank-count')).toHaveText('0 kayıt');
});
