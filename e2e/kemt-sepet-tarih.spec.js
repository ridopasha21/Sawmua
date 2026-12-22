import {expect,test} from '@playwright/test';

test('KEMT: farklı tarihli havuz kayıtları aynı sepete girer, eski oranlar aktarılmaz',async({page})=>{
  const rates={gv:{rate:'99'},igv:{rate:'99'},otvTotal:{rate:'99'},kdv:{rate:'99'}};
  await page.addInitScript(r=>{
    if(localStorage.getItem('saw-gumruk-tax-recipes-v1'))return;
    localStorage.setItem('saw-gumruk-tax-recipes-v1',JSON.stringify([
      {id:'a',name:'Aynı tarihli ürün',date:'2026-12-22',gtip:'6205.20.00.00.18',unitValue:'1.000,00',valueBasis:'CIF',rates:r},
      {id:'b',name:'Eski tarihli ürün',date:'2026-12-21',gtip:'6205.20.00.00.18',unitValue:'3.500,00',valueBasis:'CIF',rates:r},
    ]));
  },rates);
  await page.goto('/kemt/');
  await page.locator('#tax-bank > summary').click();
  await page.locator('#bank-date').fill('2026-12-22');
  await page.getByRole('button',{name:'Aynı tarihli ürün sepete ekle'}).click();
  await page.getByRole('spinbutton',{name:'Eski tarihli ürün adedi',exact:true}).fill('13');
  await page.getByRole('button',{name:'Eski tarihli ürün sepete ekle'}).click();
  await expect(page.locator('#bank-badge')).toHaveText('Sepet: 2');
  await expect(page.locator('#bank-cart')).toContainText('Arşiv kıymeti: 45.500,00 TL');
  await expect(page.locator('#bank-totals')).toContainText('1 kalemin kıymeti ve vergileri kontrol edilecek; toplamda yok.');
  await page.locator('#bank-date').fill('2026-12-21');
  await expect(page.locator('#bank-badge')).toHaveText('Sepet: 2');
  await expect(page.locator('#bank-cart')).toContainText('Arşiv kıymeti: 1.000,00 TL');
  await page.locator('#bank-date').fill('2026-12-22');
  await page.getByRole('button',{name:'Sepeti belgeye aktar'}).click();
  await expect(page.locator('#sheet-count')).toHaveText('2 kalem');
  await expect(page.locator('#bank-status')).toContainText('1 farklı tarihli kalem');
  await expect(page.locator('#lines tbody td.customs-value').last()).toHaveText('-');
  await expect(page.getByLabel('2. kalem Gümrük vergisi (GV)',{exact:true})).toHaveValue('');
  await page.evaluate(()=>{window.print=()=>document.body.dataset.printInvoked='yes';});
  await page.locator('#print').click();
  await expect(page.locator('#status')).toContainText('Yazdırmadan önce');
  await expect(page.locator('body')).not.toHaveAttribute('data-print-invoked','yes');
  await page.reload();
  await expect(page.locator('#sheet-count')).toHaveText('2 kalem');
  await page.getByRole('button',{name:'2. kalemi yeniden hesapla'}).click();
  const d=page.locator('#row-dialog'),f=n=>d.locator('input[name="'+n+'"]');
  await expect(d.locator('#bank-review-note')).toContainText('21.12.2026');
  await expect(f('taxDate')).toHaveValue('2026-12-22');
  await expect(f('gv-rate')).toHaveValue('12');
  await expect(f('cif')).toHaveValue('');
  await d.getByRole('button',{name:'Doğrulanmış CIF olarak kullan'}).click();
  await expect(f('cif')).toHaveValue('45500.00');
  await d.locator('#all-taxes').check();
  await d.getByRole('button',{name:'Kaydet ve kapat'}).click();
  await expect(page.getByRole('button',{name:'2. kalemi hesapla'})).toBeVisible();
  await expect(page.locator('#lines tbody td.customs-value').last()).toHaveText('75.575,50');
});
