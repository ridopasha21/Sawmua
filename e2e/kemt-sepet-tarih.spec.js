import {expect,test} from '@playwright/test';

test('KEMT: farklı tarihli havuz kayıtları aynı sepete girer, eski oranlar aktarılmaz',async({page},testInfo)=>{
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
  await page.locator('#event-date').fill('2026-12-20');
  await expect(page.locator('#bank-date')).toHaveValue('2026-12-20');
  await expect(page.locator('#bank-date-note')).toHaveText('Olay tarihinden alındı.');
  await page.locator('#bank-date').fill('2026-12-22');
  await page.locator('#event-date').fill('2026-12-19');
  await expect(page.locator('#bank-date')).toHaveValue('2026-12-22');
  await expect(page.locator('#bank-date-note')).toHaveText('Elle seçildi.');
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
  await expect(page.locator('[data-archive-value-preview]').last()).toHaveText('Ön hesap: 75.575,50 TL · CIF onaysız');
  await expect(page.getByLabel('2. kalem Gümrük vergisi (GV)',{exact:true})).toHaveValue('');
  await page.getByRole('button',{name:'2. kalemi yeniden hesapla'}).click();
  await expect(page.locator('#calc-preview')).toContainText('Gümrüklenmiş değer ön hesabı (CIF onaysız): 75.575,50 TL');
  await expect(page.locator('#row-calc [name=cif]')).toHaveValue('');
  await page.locator('#calc-close').click();
  await page.emulateMedia({media:'print'});
  await expect(page.locator('#document')).toBeHidden();
  await expect(page.locator('#kemt-print-blocker')).toBeVisible();
  await page.pdf({path:testInfo.outputPath('arsiv-bekliyor.pdf')});
  await page.emulateMedia({media:'screen'});
  await page.evaluate(()=>{window.print=()=>document.body.dataset.printInvoked='yes';});
  await page.locator('#print').click();
  await expect(page.locator('#status')).toContainText('Yazdırmadan önce');
  await expect(page.locator('body')).not.toHaveAttribute('data-print-invoked','yes');
  await page.reload();
  await expect(page.locator('#sheet-count')).toHaveText('2 kalem');
  await expect(page.locator('#bank-date')).toHaveValue('2026-12-22');
  await page.getByLabel('2. kalem Miktar',{exact:true}).fill('12');
  await expect(page.locator('[data-archive-value-preview]').last()).toBeHidden();
  await page.getByRole('button',{name:'2. kalemi yeniden hesapla'}).click();
  const d=page.locator('#row-dialog'),f=n=>d.locator('input[name="'+n+'"]');
  await expect(d.locator('#bank-review-note')).toContainText('eski toplam kıymet kaldırıldı');
  await expect(f('taxDate')).toHaveValue('2026-12-22');
  await expect(f('gv-rate')).toHaveValue('12');
  await expect(f('cif')).toHaveValue('');
  await expect(f('directValue')).toHaveValue('');
  await expect(d.getByRole('button',{name:'Doğrulanmış CIF olarak kullan'})).toBeHidden();
  await f('directValue').fill('42000');
  await d.getByRole('button',{name:'Doğrulanmış CIF olarak kullan'}).click();
  await expect(f('cif')).toHaveValue('42000');
  // Hesap penceresinde de miktar tekrar değiştirilirse doğrulanan eski CIF kalmamalı.
  await f('quantity').fill('11');
  await expect(f('cif')).toHaveValue('');
  await expect(f('directValue')).toHaveValue('');
  await f('quantity').fill('12');
  await f('directValue').fill('42000');
  await d.getByRole('button',{name:'Doğrulanmış CIF olarak kullan'}).click();
  await d.locator('#all-taxes').check();
  await d.getByRole('button',{name:'Kaydet ve kapat'}).click();
  await expect(page.getByRole('button',{name:'2. kalemi hesapla'})).toBeVisible();
  await expect(page.locator('#lines tbody td.customs-value').last()).toHaveText('69.762,00');
  await page.emulateMedia({media:'print'});
  await expect(page.locator('#kemt-print-blocker')).toBeHidden();
  await expect(page.locator('#document')).toBeVisible();
  await page.pdf({path:testInfo.outputPath('arsiv-dogrulandi.pdf')});
});

test('KEMT: yıl değişince arşiv oranları ve kültür kesintisi sıfırı aktarılmaz',async({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('saw-gumruk-tax-recipes-v1',JSON.stringify([
      {id:'old',name:'Yıl sonu deneme kaydı',date:'2026-12-31',gtip:'6205.20.00.00.18',unitValue:'3500,00',valueBasis:'CIF',
        rates:{gv:{rate:'12'},igv:{rate:'39'},otvTotal:{rate:'0'},kdv:{rate:'10'}}}
    ]));
  });
  await page.goto('/kemt/');
  await page.locator('#event-date').fill('2027-01-01');
  await page.locator('#tax-bank > summary').click();
  await expect(page.locator('#bank-date')).toHaveValue('2027-01-01');
  await page.getByRole('button',{name:'Yıl sonu deneme kaydı sepete ekle'}).click();
  await page.getByRole('button',{name:'Sepeti belgeye aktar'}).click();
  await page.getByRole('button',{name:'1. kalemi yeniden hesapla'}).click();
  const d=page.locator('#row-dialog'),f=n=>d.locator('input[name="'+n+'"]');
  await expect(f('taxDate')).toHaveValue('2027-01-01');
  await expect(f('directValue')).toHaveValue('3500.00');
  await expect(page.locator('[data-archive-value-preview]').last()).toBeHidden();
  await expect(f('cif')).toHaveValue('');
  for(const key of ['gv-rate','igv-rate','otvTotal-rate','kdv-rate','culture-amount'])await expect(f(key)).toHaveValue('');
});
