import {expect,test} from './ortak.js';

async function calculate(page,label,withCif){
  await page.getByRole('button',{name:'Kalem ekle',exact:true}).click();
  const dialog=page.locator('#row-dialog');
  const field=name=>dialog.locator('input[name="'+name+'"]');
  await field('description').fill(label);
  await field('quantity').fill('1');
  await field('unit').fill('adet');
  await field('manualTariff').check();
  if(withCif){
    await dialog.getByText('Ayrıntılı kıymet girişi',{exact:true}).click();
    await field('cif').fill('1000');
  } else await field('directValue').fill('1000');
  for(const key of ['gv','igv','otvTotal','kdv','trt','culture'])
    await field(key+'-amount').fill(key==='gv'?'100':'0');
  await dialog.locator('#all-taxes').check();
  await dialog.getByRole('button',{name:'Hesapla',exact:true}).click();
  return dialog;
}

test('Hesapla, kaydetmeden kalemi ve belge toplamını gösterir',async({page})=>{
  await page.goto('/kemt/');
  let dialog=await calculate(page,'Birinci test kalemi',true);
  await expect(dialog.locator('#calc-preview')).toContainText('Kalemin gümrüklenmiş değeri: 1.100,00 TL');
  await expect(dialog.locator('#calc-preview')).toContainText('Belge toplam gümrüklenmiş değeri (önizleme): 1.100,00 TL');
  await expect(page.locator('#sheet-count')).toHaveText('0 kalem');
  await dialog.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  dialog=await calculate(page,'İkinci test kalemi',true);
  await expect(dialog.locator('#calc-preview')).toContainText('Belge toplam gümrüklenmiş değeri (önizleme): 2.200,00 TL');
  await expect(page.locator('#sheet-count')).toHaveText('1 kalem');
  await dialog.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await page.locator('#preview').click();
  await expect(page.locator('#summary .customs-value').last()).toHaveText('2.200,00 TL');
  await expect(page.locator('#lines tbody tr td.customs-value')).toHaveText(['1.100,00','1.100,00']);
  // Tek çıktı: varakanın kendisi; çıktıda taslak veya “resmî değildir” ifadesi yok (19.12.2026).
  await expect(page.locator('#document-title')).toHaveText('Kaçak Eşyaya Mahsus Tespit Varakası');
  await expect(page.locator('#document')).not.toContainText(/taslak|resmî belge değil|yerine geçmez/i);
  await expect(page.locator('#document-signatures')).toContainText('Kaçakçı');
  await expect(page.locator('#document-handover')).toContainText('Yukarıda yazılı eşyanın tahakkuku tarafımdan yapılmıştır.');
  await expect(page.locator('#document-handover')).toContainText('Muayene Memuru');
  await expect(page.locator('#print-mode')).toHaveCount(0);
});

test('Doğrudan kıymette gümrüklenmiş değer boş kalır; uyarı yalnız ekranda, yazdırma serbest',async({page})=>{
  // Proje sahibinin kararı (19.12.2026): eksik kalem yazdırmayı engellemez; o kalemin değeri ve genel toplam “-” kalır.
  await page.addInitScript(()=>{window.__printCalls=0;window.print=()=>{window.__printCalls++;};});
  await page.goto('/kemt/');
  const valid=await calculate(page,'CIF üzerinden test',true);
  await valid.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  const dialog=await calculate(page,'Kıymet üzerinden test',false);
  await expect(dialog.locator('#calc-preview')).toContainText('Belge toplam gümrüklenmiş değeri (önizleme): —');
  await expect(dialog.locator('#calc-preview')).toContainText('Kıymet + hesaplanan vergi (ön hesap): 1.100,00 TL');
  await expect(dialog.locator('#calc-bases')).toContainText('CIF gerekli');
  await dialog.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await expect(page.locator('#print-check')).toContainText('2. kalemi kontrol et');
  await expect(page.locator('#print-check')).toHaveClass(/no-print/);
  await expect(page.locator('#summary .customs-value').last()).toHaveText('-');
  await expect(page.locator('#lines tbody tr td.customs-value')).toHaveText(['1.100,00','-']);
  await page.locator('#print').click();
  expect(await page.evaluate(()=>window.__printCalls)).toBe(1);
  await expect(page.locator('#document')).not.toContainText(/taslak/i);
});

test('Çıktıda boş ve sıfır vergi tire, hesapta sıfır korunur; kişi bilgileri kaydedilmez',async({page})=>{
  await page.goto('/kemt/');
  await page.locator('#paste').fill(['Örnek eşya','','','1','adet','','1000','','','100','0','','','0','15'].join('\t'));
  await page.locator('#append').click();
  await expect(page.locator('#summary dt').filter({hasText:'Hesaplanan vergiler'}).locator('+ dd')).toHaveText('115,00 TL');
  await expect(page.locator('#lines thead').getByRole('columnheader',{name:'Hesaplanan vergiler',exact:true})).toBeVisible();
  await expect(page.locator('#lines tbody tr').first().locator('td[data-column=igv]')).toHaveText('-');
  await expect(page.getByLabel('1. kalem İlave gümrük vergisi (İGV)',{exact:true})).toHaveValue('0');
  await expect(page.locator('#tax-summary dt').filter({hasText:'İlave gümrük vergisi'}).locator('+ dd')).toHaveText('-');
  await expect(page.locator('#tax-summary dt').filter({hasText:'TRT bandrolü'}).locator('+ dd')).toHaveText('-');
  await expect(page.locator('#lines tbody [data-column=trt]')).toHaveText('-');
  await expect(page.locator('#lines tbody [data-column=culture]')).toHaveText('15,00');
  await expect(page.locator('#document')).not.toContainText(/koşullu|kısmi|kalem eksik/i);
  await expect(page.locator('#case-people')).toHaveAttribute('open','');
  for(const [i,ad,soyad,passport] of [[0,'Örnek','Bir','KURGU-123'],[1,'Örnek','İki','KURGU-456']]){
    await page.getByRole('button',{name:'Kişi ekle',exact:true}).click();
    await page.getByLabel('Adı',{exact:true}).nth(i).fill(ad);
    await page.getByLabel('Soyadı',{exact:true}).nth(i).fill(soyad);
    await page.getByLabel('Pasaport no',{exact:true}).nth(i).fill(passport);
    await expect(page.locator('#document-people li').nth(i)).toHaveText('Adı soyadı: '+ad+' '+soyad+' · Pasaport no: '+passport);
  }
  await page.getByRole('button',{name:'Kişiyi kaldır',exact:true}).first().click();
  await expect(page.locator('#document-people')).not.toContainText('KURGU-123');
  await expect(page.locator('#draft-status')).toHaveText('Belge bu sekmede kaydedildi.');
  const saved=await page.evaluate(()=>JSON.stringify([Object.entries(sessionStorage),Object.entries(localStorage)]));
  expect(saved).not.toMatch(/KURGU-|Örnek İki/);
  await page.reload();
  await expect(page.locator('#case-person-entries input')).toHaveCount(0);
  await expect(page.locator('#document-people')).not.toContainText('KURGU-456');
  await expect(page.locator('#sheet-count')).toHaveText('1 kalem');
});

test('Doğrulanmış CIF seçilince aynı tutar gümrüklenmiş değere ve imzalanabilir döküme geçer',async({page})=>{
  await page.goto('/kemt/');
  const dialog=await calculate(page,'Doğrulanmış kıymet',false);
  await dialog.locator('input[name=directValue]').fill('11000');
  for(const [key,amount] of Object.entries({gv:297,igv:3300,otvTotal:978,kdv:3115}))
    await dialog.locator('input[name="'+key+'-amount"]').fill(String(amount));
  await dialog.getByRole('button',{name:'Hesapla',exact:true}).click();
  await expect(dialog.locator('#calc-preview')).toContainText('18.690,00 TL');
  await dialog.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await page.locator('#editor').getByRole('button',{name:'1. kalemi hesapla',exact:true}).click();
  await dialog.getByRole('button',{name:'Doğrulanmış CIF olarak kullan'}).click();
  await expect(dialog.locator('input[name=cif]')).toHaveValue('11000.00');
  await expect(dialog.locator('input[name=directValue]')).toHaveValue('');
  await dialog.getByRole('button',{name:'Hesapla',exact:true}).click();
  await expect(dialog.locator('#calc-preview')).toContainText('Kalemin gümrüklenmiş değeri: 18.690,00 TL');
  await dialog.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await expect(page.locator('#print-check')).toHaveText('');
  await expect(page.locator('#summary dt').filter({hasText:'Toplam gümrüklenmiş değer'}).locator('+ dd')).toHaveText('18.690,00 TL');
});

test('GTİP ve kıymet girilince vergiler kendiliğinden hesaplanır; TRT listeden, standart ithalat kendiliğinden',async({page})=>{
  await page.goto('/kemt/');
  await page.getByRole('button',{name:'Kalem ekle',exact:true}).click();
  const dialog=page.locator('#row-dialog'), field=name=>dialog.locator('[name="'+name+'"]');
  await field('description').fill('Televizyon');
  await field('quantity').fill('1');
  await field('unit').fill('adet');
  await field('taxDate').fill('2026-12-18');
  await field('gtip').fill('8528.72.10.00.00');
  await field('directValue').fill('10000');
  await dialog.locator('#calc-trt-guide').getByRole('button',{name:'Televizyon %16'}).click();
  await expect(field('trt-rate')).toHaveValue('16');
  await expect(dialog.locator('#standard-import')).toBeChecked();
  // Bu televizyon kodu kültür kesintisi listesindeki iki 8528 kodundan biri değildir.
  await expect(field('culture-amount')).toHaveValue('0');
  await expect(dialog.locator('#calc-results')).toBeVisible();
  await expect(dialog.locator('#calc-preview')).not.toContainText('Koşullu');
  await expect(dialog.getByRole('button',{name:'Kaydet ve kapat',exact:true})).toBeEnabled();
});

test('III sayılı listedeki GTİP’te özel ÖTV hesabı açılır',async({page})=>{
  await page.goto('/kemt/');
  await page.getByRole('button',{name:'Kalem ekle',exact:true}).click();
  const dialog=page.locator('#row-dialog'), field=name=>dialog.locator('[name="'+name+'"]');
  await field('description').fill('Viski');
  await field('quantity').fill('1');
  await field('unit').fill('şişe');
  await field('taxDate').fill('2026-12-18');
  await field('gtip').fill('2208.30.30.00.00');
  await expect(dialog.locator('#calc-ozel-sec')).toBeVisible();
  // III sayılı liste kaydından kendiliğinden açılır ve dolar
  await expect(field('ozelOtv')).toBeChecked();
  await expect(dialog.locator('#calc-ozel-fields')).toBeVisible();
  await expect(field('ozelBirim')).toHaveValue('saf-litre');
  await expect(field('ozelAsgari')).toHaveValue('2227.9277');
  await expect(field('ozelYururluk')).toHaveValue('2026-07-03');
  await expect(field('ozelDerece')).toBeVisible();
  await expect(field('ozelPsf')).toBeHidden();
  await field('directValue').fill('1000');
  await field('ozelLitre').fill('0.7');
  await field('ozelDerece').fill('40');
  // 0,7 L × %40 = 0,28 saf alkol litresi × 2.227,9277 TL = 623,82 TL
  await expect(dialog.locator('#calc-results')).toContainText('623,82');
});

test('Denatüre etil alkolde KEMT içki ÖTV’si doldurmaz, önceki kodun tutarı da kalmaz',async({page})=>{
  await page.goto('/kemt/');
  await page.getByRole('button',{name:'Kalem ekle',exact:true}).click();
  const dialog=page.locator('#row-dialog'), field=name=>dialog.locator('[name="'+name+'"]');
  await field('taxDate').fill('2026-12-18');
  await field('gtip').fill('2208.30.30.00.00');
  await expect(field('ozelAsgari')).toHaveValue('2227.9277');
  await field('gtip').fill('2207.20.00.10.01');
  await expect(field('ozelOtv')).not.toBeChecked();
  await expect(field('ozelAsgari')).toHaveValue('');
  await expect(field('otvTotal-amount')).toHaveValue('');
  await expect(dialog.getByText(/Doğrulanmadı: III sayılı listedeki 2207\.20 satırı/)).toBeVisible();
});

test('Tütün yerine geçen maddeden üründe III sayılı liste satırı seçilir',async({page})=>{
  await page.goto('/kemt/');
  await page.getByRole('button',{name:'Kalem ekle',exact:true}).click();
  const dialog=page.locator('#row-dialog'), field=name=>dialog.locator('[name="'+name+'"]');
  await field('description').fill('Bitkisel sigara');
  await field('quantity').fill('1');
  await field('unit').fill('paket');
  await field('taxDate').fill('2026-12-18');
  await field('gtip').fill('2402.90.00.00.00');
  await dialog.locator('#calc-ozel-guide').getByRole('button',{name:/sigaralar/}).click();
  await expect(field('ozelOtv')).toBeChecked();
  await expect(field('ozelOran')).toHaveValue('42');
  await expect(field('ozelBirim')).toHaveValue('adet');
  await expect(field('ozelMaktu')).toHaveValue('23.7404');
});

test('KEMT: dört imza aynı satırda, tahakkuk yalnız muayene memurunun altında',async({page},testInfo)=>{
  await page.goto('/kemt/');
  const birim='Örnek Gümrük Müdürlüğü';
  await page.locator('#office').fill(birim);
  const dialog=await calculate(page,'İmza yerleşimi test kalemi',true);
  await dialog.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await page.locator('#preview').click();

  const imzalar=page.locator('#document-signatures'), unvanlar=imzalar.locator('div > span');
  const imza=imzalar.locator('.imza-muayene');
  await expect(unvanlar).toHaveText(['Ambar Memuru','Teslim Eden','Kaçakçı','Muayene Memuru']);
  await expect(page.locator('#metadata')).toContainText(birim);
  await expect(page.locator('#document-handover')).not.toContainText(birim);
  await expect(imza.locator('span')).toHaveText('Muayene Memuru');
  await expect(imza.locator('span > small')).toHaveCount(0);

  for(const media of ['screen','print']){
    await page.emulateMedia({media});
    const memur=await imza.locator('span').boundingBox();
    const tahakkuk=await imza.locator('.tahakkuk').boundingBox();
    const alan=await imzalar.boundingBox();
    const kutular=await Promise.all((await unvanlar.all()).map(unvan=>unvan.boundingBox()));
    for(let i=1;i<kutular.length;i++){
      expect(kutular[i].x).toBeGreaterThanOrEqual(kutular[i-1].x+kutular[i-1].width);
      expect(Math.abs(kutular[i].y-kutular[0].y)).toBeLessThan(1);
    }
    expect(tahakkuk.y).toBeGreaterThanOrEqual(memur.y+memur.height);
    expect(Math.abs(tahakkuk.x-memur.x)).toBeLessThan(1);
    expect(memur.x).toBeGreaterThan(alan.x+alan.width/2);
  }
  await page.pdf({path:testInfo.outputPath('kemt-imza-tek-sira.pdf'),preferCSSPageSize:true});
});

test('Kültür kesintisinde otomatik sıfır yalnız kapsam dışı koda gelir; tarih ve manuel tutar korunur',async({page})=>{
  await page.goto('/kemt/');
  await page.getByRole('button',{name:'Kalem ekle',exact:true}).click();
  const dialog=page.locator('#row-dialog'), field=name=>dialog.locator('[name="'+name+'"]');
  await field('taxDate').fill('2026-12-18');
  await field('gtip').fill('8516.32.00.00.19');
  await expect(field('culture-amount')).toHaveValue('0');
  await field('gtip').fill('8517.13.00.00.19');
  await expect(field('culture-amount')).toHaveValue('');
  await field('gtip').fill('851632000099');
  await expect(field('culture-amount')).toHaveValue('');
  await field('gtip').fill('8516.32.00.00.19');
  await expect(field('culture-amount')).toHaveValue('0');
  await field('taxDate').fill('2027-01-01');
  await expect(field('culture-amount')).toHaveValue('');
  await field('culture-amount').fill('7');
  await field('taxDate').fill('2026-12-18');
  await expect(field('culture-amount')).toHaveValue('7');
});

for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
  test(`KEMT 2404.11: ÖTV ayrı, boş tutar sıfır değil (${viewport.width}px)`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/kemt/');
    await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
    const d = page.locator('#row-dialog'), field = n => d.locator(`[name="${n}"]`);
    await field('description').fill('Isıtılmış tütün');
    await field('quantity').fill('1');
    await field('unit').fill('paket');
    await field('taxDate').fill('2026-12-28');
    await field('gtip').fill('2404.11.00.00.00');
    await field('directValue').fill('1000');
    await d.getByRole('button', { name: 'Doğrulanmış CIF olarak kullan', exact: true }).click();
    await expect(d.locator('#calc-rate-summary')).toContainText('GV %16,6');
    await expect(d.locator('#calc-otv-status')).toHaveText('ÖTV oranı ve tutarı doğrulanmadı.');
    await expect(d.locator('#calc-otv-rates')).toBeHidden();
    await expect(d.locator('#calc-otv-2404-note')).toContainText('tek başına ÖTV alınmadığını göstermez');
    await expect(d.locator('#calc-ozel-sec')).toBeHidden();
    await expect(d.locator('#calc-otv-methods')).not.toHaveAttribute('open', '');
    await expect(field('otvTotal-amount')).toHaveValue('');
    await expect(d.getByRole('button', { name: 'Kaydet ve kapat', exact: true })).toBeDisabled();
    await d.getByRole('button', { name: 'ÖTV tutarına git', exact: true }).click();
    await expect(field('otvTotal-amount')).toBeFocused();
    // Temsili manuel girdi; bu ürünün gerçek ÖTV tutarı değildir.
    await field('otvTotal-amount').fill('80');
    await expect(d.locator('#calc-otv-status')).toHaveText('Elle girilen ÖTV tutarı kullanılacak.');
    await expect(d.locator('#calc-results')).toContainText('249,20');
    await expect(d.getByRole('button', { name: 'Kaydet ve kapat', exact: true })).toBeEnabled();
  });
}

test('KEMT ÖTV kartı doğrulanmış bileşenleri gösterir ve dönem dışına taşımaz', async ({ page }) => {
  await page.goto('/kemt/');
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  const d = page.locator('#row-dialog'), f = n => d.locator(`[name="${n}"]`), kart = d.locator('#calc-otv-rates');
  await f('taxDate').fill('2026-12-28');
  await f('gtip').fill('2402.20.90.00.18');
  await expect(kart).toContainText('%42');
  await expect(kart).toContainText('2,2953');
  await expect(kart).toContainText('23,7404');
  await expect(kart.getByRole('link')).toBeVisible();
  await expect(f('otvTotal-rate')).toHaveValue('');
  await f('gtip').fill('2208.30.30.00.00');
  await expect(kart).toContainText('2.227,9277 TL/saf alkol litresi');
  await f('taxDate').fill('2027-01-01');
  await expect(kart).toBeHidden();
});

test('KEMT hesap özeti: ÖTV yoksa tire, tutar varsa TL, bilinmiyorsa boş', async ({ page }) => {
  await page.goto('/kemt/');
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  const d = page.locator('#row-dialog'), f = n => d.locator(`[name="${n}"]`);
  const otv = d.locator('#calc-result-lines tr').filter({ has: page.getByRole('rowheader', { name: 'ÖTV', exact: true }) });
  await f('description').fill('Örnek eşya');
  await f('quantity').fill('1');
  await f('unit').fill('adet');
  await f('taxDate').fill('2026-12-28');
  await f('gtip').fill('9608.10.10.10.00');
  await f('directValue').fill('1000');
  await d.getByRole('button', { name: 'Doğrulanmış CIF olarak kullan', exact: true }).click();
  await expect(f('otvTotal-rate')).toHaveValue('0');
  await expect(otv.locator('td')).toHaveText(['-', '-', '-']);
  await expect(d.getByRole('button', { name: 'Kaydet ve kapat', exact: true })).toBeEnabled();

  await f('gtip').fill('2404.11.00.00.00');
  await expect(f('otvTotal-rate')).toHaveValue('');
  await expect(f('otvTotal-amount')).toHaveValue('');
  await expect(d.locator('#calc-otv-status')).toContainText('doğrulanmadı');
  await expect(otv).toHaveCount(0);
  await expect(d.getByRole('button', { name: 'Kaydet ve kapat', exact: true })).toBeDisabled();

  // Örnek elle giriş; 2404.11 için tarife iddiası değildir.
  await f('otvTotal-amount').fill('80');
  await expect(otv.locator('td').last()).toHaveText('80,00 TL');
  await expect(d.locator('#calc-results')).toContainText('249,20');
  await f('otvTotal-amount').fill('0');
  await expect(otv.locator('td')).toHaveText(['-', '-', '-']);
});
