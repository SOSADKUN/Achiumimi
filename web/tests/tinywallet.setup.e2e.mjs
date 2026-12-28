import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
const context=await browser.newContext({viewport:{width:1280,height:900}});
const page=await context.newPage();page.setDefaultTimeout(15000);
try{
 await page.goto('http://127.0.0.1:5174/TinyWallet');
 await page.getByLabel('Vault passphrase').fill('synthetic passphrase');
 await page.getByLabel('Confirm passphrase').fill('synthetic passphrase');
 await page.getByLabel('I understand').check();await page.getByRole('button',{name:'Create vault'}).click();
 await page.getByRole('heading',{name:'Accounts',exact:true}).waitFor();await page.setViewportSize({width:390,height:844});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));await page.setViewportSize({width:1280,height:900});
 for(const [name,type] of [['Bank','Bank'],['TNG','eWallet'],['Cash','Cash']]){
  await page.getByLabel('Account name').fill(name);await page.getByLabel('Account type').selectOption({label:type});
  await page.getByLabel('Statement format').selectOption({label:'Manual'});await page.getByRole('button',{name:'Add account'}).click();
  await page.locator('li').filter({hasText:name}).waitFor();
 }
 await page.reload();await page.getByLabel('Vault passphrase').fill('synthetic passphrase');await page.getByRole('button',{name:'Unlock'}).click();
 await page.getByRole('heading',{name:'Accounts',exact:true}).waitFor();
 assert.equal(await page.locator('li').count(),3);await page.getByRole('button',{name:'Continue'}).click();
 for(const [name,value] of [['Bank','482.16'],['TNG','1.53'],['Cash','4.00']])await page.getByLabel(name,{exact:true}).fill(value);
 await page.getByRole('button',{name:'Save balances'}).click();
 await page.getByRole('heading',{name:'Current month statements'}).waitFor();
 await page.reload();await page.getByLabel('Vault passphrase').fill('synthetic passphrase');await page.getByRole('button',{name:'Unlock'}).click();
 await page.getByRole('heading',{name:'Current month statements'}).waitFor();await page.getByRole('button',{name:'Continue'}).click();
 await page.getByText('Total balance: RM 487.69').waitFor();await page.getByRole('button',{name:'Finish setup'}).click();
 await page.getByRole('button',{name:'Accounts',exact:true}).click();
 assert.match(await page.locator('.tw-account-list').innerText(),/482\.16/);
 await page.getByRole('button',{name:'Overview',exact:true}).click();assert.match(await page.locator('.tw-content').innerText(),/487\.69/);
 await page.getByRole('button',{name:'Budget',exact:true}).click();
 await page.getByLabel('Protected savings (MYR)').fill('10');await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.waitForFunction(()=>!document.querySelector('.tw-content form button[type="submit"], .tw-content form button:not([type])')?.hasAttribute('disabled'));
 await page.getByRole('button',{name:'Settings',exact:true}).click();
 page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Reset records (keep accounts)'}).click();
 await page.getByRole('heading',{name:'Current balances'}).waitFor();
 for(const [name,value] of [['Bank','482.16'],['TNG','1.53'],['Cash','0']])await page.getByLabel(name,{exact:true}).fill(value);
 await page.getByRole('button',{name:'Save balances'}).click();await page.getByRole('heading',{name:'Current month statements'}).waitFor();
 await page.getByRole('button',{name:'Continue'}).click();await page.getByText('Total balance: RM 483.69').waitFor();
 await page.getByRole('button',{name:'Finish setup'}).click();await page.getByRole('button',{name:'Budget',exact:true}).click();
 assert.equal(await page.getByLabel('Protected savings (MYR)').inputValue(),'10.00');
 console.log('PASS: encrypted setup resume, manual accounts, zero balances, dashboard consistency and reset preserving budget');
}finally{await context.close();await browser.close();}
