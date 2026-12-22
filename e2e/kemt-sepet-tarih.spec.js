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

test('KEMT: başka tarihli altın takı doğrulanmış KDV yokken girdileri taslak kaydeder',async({page},testInfo)=>{
  await page.addInitScript(()=>localStorage.setItem('saw-gumruk-tax-recipes-v1',JSON.stringify([
    {id:'test-altin',name:'Test altın takı',date:'2026-12-21',gtip:'7113.19.00.00.11',
      unit:'gram',unitValue:'6.150,00',valueBasis:'CIF',kulce:{milyem:'916',fiyat:'4500'},
      rates:{gv:{rate:'2.5'},igv:{rate:'47.5'},otvTotal:{rate:'0'},kdv:{rate:'20'}}}
  ])));
  await page.goto('/kemt/');
  await page.locator('#event-date').fill('2026-12-22');
  await page.locator('#tax-bank > summary').click();
  await page.getByRole('spinbutton',{name:'Test altın takı miktarı (gram)',exact:true}).fill('3');
  await page.getByRole('button',{name:'Test altın takı sepete ekle'}).click();
  await expect(page.locator('#bank-cart')).toContainText('Gümrüklenmiş değer ön hesabı: 33.210,00 TL');
  await expect(page.locator('#bank-cart [data-cart-tax-preview]')).toContainText('KDV: 5.535,00 TL');
  await expect(page.locator('#bank-cart [data-cart-tax-preview]')).toContainText('GV: 461,25 TL');
  await page.getByRole('button',{name:'Sepeti belgeye aktar'}).click();
  await expect(page.locator('[data-archive-value-preview]').last()).toContainText('33.210,00 TL');
  const kdvHucre=page.getByLabel('1. kalem Katma değer vergisi (KDV)',{exact:true});
  await expect(kdvHucre).toHaveAttribute('placeholder','5.535,00');
  await expect(kdvHucre).toHaveValue('');
  await expect(page.locator('#row-dialog')).not.toBeVisible();
  const reopen=()=>page.getByRole('button',{name:'1. kalemi yeniden hesapla'}).click();
  await reopen();
  const d=page.locator('#row-dialog'),f=n=>d.locator('input[name="'+n+'"]');
  const calc=()=>d.getByRole('button',{name:'Hesapla',exact:true}).click();
  const saveDraft=()=>d.getByRole('button',{name:'Taslak kaydet ve kapat',exact:true}).click();
  await expect(f('cif')).toHaveValue('');
  await expect(f('kulceFiyat')).toHaveValue('');
  await calc();
  await expect(d.locator('#calc-result-lines')).toContainText('5535,00 TL');
  await saveDraft();
  await expect(page.locator('#status')).toContainText('Arşiv taslağı kaydedildi.');
  await expect(page.locator('#lines tbody [data-column=kdv]')).toHaveText('-');
  await expect(page.locator('#lines tbody td.customs-value')).toHaveText('-');
  await reopen();
  await d.getByRole('button',{name:'Doğrulanmış CIF olarak kullan'}).click();
  await d.locator('#kulce-uygula').check();
  await f('kulceMilyem').fill('916');
  await calc();
  await saveDraft();
  await expect(page.locator('#lines tbody [data-column=cif]')).toHaveText('18.450,00');
  await expect(page.locator('#lines tbody [data-column=kdv]')).toHaveText('-');
  await expect(page.locator('#draft-status')).toHaveText('Belge bu sekmede kaydedildi.');
  await page.reload();
  await page.emulateMedia({media:'print'});
  await expect(page.locator('#document')).toBeHidden();
  await expect(page.locator('#kemt-print-blocker')).toBeVisible();
  await page.pdf({path:testInfo.outputPath('altin-taslagi.pdf')});
  await page.emulateMedia({media:'screen'});
  await reopen();
  await expect(f('cif')).toHaveValue('18450.00');
  await expect(f('kulceMilyem')).toHaveValue('916');
  await expect(f('kulceFiyat')).toHaveValue('');
  await expect(d.locator('#all-taxes')).not.toBeChecked();
  for(const name of ['ÖTV','TRT','Kültür kesintisi']){
    const tax=d.locator('#calc-result-lines tr').filter({has:page.getByRole('rowheader',{name,exact:true})});
    await expect(tax.locator('td.amount')).toHaveText('-');
  }
  await expect(f('trt-amount')).toHaveValue('0');
  await f('kulceFiyat').fill('6000');
  await d.locator('#all-taxes').check();
  await calc();
  await d.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await expect(page.locator('#lines tbody [data-column=kdv]')).toHaveText('2.237,40');
  await expect(page.locator('#lines tbody td.customs-value')).toHaveText('29.912,40');
  await page.emulateMedia({media:'print'});
  await expect(page.locator('#kemt-print-blocker')).toBeHidden();
  await expect(page.locator('#document')).toBeVisible();
  await page.pdf({path:testInfo.outputPath('altin-tamamlandi.pdf')});
});
