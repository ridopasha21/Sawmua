import { test, expect } from './ortak.js';

test('Atıklar · Ek-1 arşivi, koşullu pozisyon ve Ek-2/B ve atık kodu ayrımı', async ({ page }) => {
  const row = page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  const kart = (gtip, tarih='2027-01-01') => page.goto('/kart/?gtip='+gtip+'&tarih='+tarih+'#tum-bilgiler');
  await kart('262011000000','2026-12-31');
  await expect(row).toContainText('(2026/3)');
  await expect(row).not.toContainText('(2027/3)');
  await kart('262011000000');
  for(const s of ['(2027/3)','>%90 Zn','<%90 Zn','tam eşitse veya nitelikler örtüşüyor ya da çelişiyorsa kapsam doğrulanmadı','yetkili idare incelemesi gereklidir','Uygunluk Yazısı','3 iş günü','45 gün','Avrupa Atık Kataloğu','Ek-2/A’da 01–20 bölümleri işlendi. Eşleşmeme izin veya muafiyet sağlamaz']) await expect(row).toContainText(s);
  await expect(row).not.toContainText('(2026/3) · Ek-1');
  await expect(row.getByRole('link',{name:/2027\/3 —/})).toHaveAttribute('href',/20261231M4-29.pdf$/);
  await kart('390110100000');
  for(const s of ['sıra 5','39.01 pozisyonu','Serbest Bölge Müdürlüğünden izin','Ek-7 Üretici Belgesi']) await expect(row).toContainText(s);
  await kart('251720000011');
  await expect(row).toContainText('m.12/3’ün ilk cümlesi yalnız Ek-1 atıklarına uygulanır');
  await expect(row).toContainText('m.7/4 · Yasak atık tespitinde');
  await expect(row).toContainText('Ek-2/A’da 01–20 bölümleri işlendi. Eşleşmeme izin veya muafiyet sağlamaz');
  await expect(row).toContainText('Ek-2/B, sıra 1 · Moloz');
  await expect(row).not.toContainText('(2026/3) · Ek-2/B');
  await kart('262190009000');
  for(const s of ['ISO-11126-4','93924-19-7','71630-92-7','onaylı tercümesi','m.9/5','Transit izni ithalat izni sağlamaz']) await expect(row).toContainText(s);
  await kart('854999900000');
  for(const s of ['Ek-1, sıra 39','Ek-2/B, sıra 62','Yalnızca baskı devre kartları','Baskı devre kartları hariç']) await expect(row).toContainText(s);
  await expect(row.getByRole('link',{name:/2027\/3 —/})).toHaveCount(1);
});

test('Ek-2/A · mobil kartta GTİP’ten bağımsız tam kod, yıldız ve m.5/6 koşulları', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  const kart=t=>page.goto('/kart/?gtip=251720000011&tarih='+t+'#tum-bilgiler');
  const panel=page.locator('#atik-kodu');
  const satir=page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  await kart('2026-12-31');
  await expect(satir).toContainText('(2026/3)');
  await expect(panel).toBeHidden();
  await kart('2027-01-01');
  await expect(satir).toContainText('Ek-2/B, sıra 1');
  await panel.locator('summary').click();
  const alan=panel.getByLabel(/Avrupa Atık Kataloğu kodu/);
  const sonuc=panel.getByRole('status');
  await expect(alan).toHaveValue('');
  await alan.fill('010304');
  await alan.press('Enter');
  for(const s of ['01 03 04*','Sülfürlü cevherlerin','Tehlikeli atık','girişi yasaktır','Transit izni','45 gün']) await expect(sonuc).toContainText(s);
  await alan.fill('01 05 07');
  await expect(sonuc).toBeEmpty();
  await panel.getByRole('button',{name:'Atık kodu ara'}).click();
  await expect(sonuc).toContainText('Yıldızsız kayıt');
  await expect(sonuc).toContainText('Ek-2/A s.10');
  for(const [kod,ad,sayfa] of [
    ['020108','Tehlikeli maddeler içeren zirai kimyasal atıklar',10],
    ['03 01 04*','Tehlikeli maddeler içeren talaş',11],
    ['030105','03 01 04 dışındaki talaş',12],
    ['040214','Organik çözücüler içeren perdah atıkları',13],
    ['050701','Cıva içeren atıklar',14],
    ['050799','05 07 99',14],
    ['060101','Sülfürik asit ve sülfüröz asit',14],
    ['070213','üretim artıkları (takozlar, telefler) hariç',17],
    ['080315','08 05 14 dışındaki mürekkep çamurları',20],
    ['090111','tek kullanımlık fotoğraf makineleri',21],
    ['10 14 01*','Gaz temizlemeden kaynaklanan cıva içeren atıklar',27],
    ['110105','Sıyırma asitleri',28],
    ['160216','Baskı devre kartları hariç',32],
    ['200399','Başka bir şekilde tanımlanmamış belediye atıkları',42],
  ]){
    await alan.fill(kod);
    await alan.press('Enter');
    await expect(sonuc).toContainText(ad);
    await expect(sonuc).toContainText('Ek-2/A s.'+sayfa+',');
  }
  await alan.fill('110104');
  await alan.press('Enter');
  await expect(sonuc).toContainText('Doğrulanmadı');
  await alan.fill('19 12 04');
  await alan.press('Enter');
  for(const s of ['Ek-2/A s.40','4004.00.00.00.19','15 01 02','m.5/6','belgelenirse','m.5/1']) await expect(sonuc).toContainText(s);
  await alan.fill('150102');
  await alan.press('Enter');
  await expect(sonuc).toContainText('Doğrulanmadı');
  await expect(sonuc).toContainText('izin veya muafiyet sağlamaz');
  await expect(satir).toContainText('Ek-2/B, sıra 1');
  await expect(panel.locator('a')).toHaveAttribute('href',/20261231M4-29.pdf$/);
});
