import {expect,test} from './ortak.js';

test('KEMT GTİP: 6205 ve 6205.20 üst başlıkları görünür; klavyeyle yalnız yaprak seçilir',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/kemt/');
  await page.getByRole('button',{name:'Kalem ekle',exact:true}).click();
  const dialog=page.locator('#row-dialog');
  const gtip=dialog.locator('input[name=gtip]');
  await gtip.fill('6205');
  const list=dialog.getByRole('listbox',{name:'GTİP önerileri'});
  const heads=list.locator('.gtip-option-heading');
  await expect(heads.filter({hasText:'Erkekler ve erkek çocuklar için gömlekler'})).toBeVisible();
  await expect(heads.filter({hasText:'6205.20'})).toContainText('Pamuktan');
  await gtip.fill('6205.20');
  await expect(list.getByRole('option')).toHaveCount(3);
  await expect(list.getByRole('option')).toHaveText([
    /6205\.20\.00\.00\.12.*Denimden/, /6205\.20\.00\.00\.13.*Kadifeden/, /6205\.20\.00\.00\.18.*Diğerleri/,
  ]);
  await expect(heads).toHaveCount(2);
  await gtip.press('ArrowDown');
  await expect(list.getByRole('option').first()).toHaveAttribute('aria-selected','true');
  await gtip.press('Enter');
  await expect(gtip).toHaveValue('6205.20.00.00.12');
  await expect(list).not.toBeVisible();
});

test('KEMT GTİP: başlığa tıklayınca altındaki kodlar açılır, seçilen 12 haneli kod alana yazılır',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/kemt/');
  await page.getByRole('button',{name:'Kalem ekle',exact:true}).click();
  const dialog=page.locator('#row-dialog');
  const gtip=dialog.locator('input[name=gtip]');
  const list=dialog.getByRole('listbox',{name:'GTİP önerileri'});
  const heads=list.locator('.gtip-option-heading');
  await gtip.pressSequentially('8517');
  await heads.filter({hasText:'8517.13'}).click();
  await expect(list.getByRole('option')).toHaveText([/8517\.13\.00\.00\.11/,/8517\.13\.00\.00\.19/]);
  await expect(heads).toHaveCount(1);
  await expect(gtip).toHaveValue('8517');
  await list.getByRole('option').nth(1).click();
  await expect(gtip).toHaveValue('8517.13.00.00.19');
  await expect(list).not.toBeVisible();
});
