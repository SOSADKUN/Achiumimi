import {chromium} from '@playwright/test';
import PDFDocument from 'pdfkit';
import assert from 'node:assert/strict';
function statement(){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 const day=`${p.day} ${p.month} ${p.year}`,start=`01 ${p.month} ${p.year}`,doc=new PDFDocument({size:'A4',margin:0});const chunks=[];
 const buffer=new Promise((resolve,reject)=>{doc.on('data',c=>chunks.push(c));doc.on('end',()=>resolve(Buffer.concat(chunks)));doc.on('error',reject)});
 doc.font('Helvetica').fontSize(9);doc.text('Transaction History',10,15,{lineBreak:false});doc.text(`Search Date : ${start} to ${day}`,10,30,{lineBreak:false});doc.text(`${day} ${p.hour}:${p.minute}:${p.second}`,10,45,{lineBreak:false});
 doc.text(day,70,100,{lineBreak:false});doc.text('Synthetic lunch',150,100,{lineBreak:false});doc.text('- RM 5.00',460,100,{lineBreak:false});
 doc.text(day,70,140,{lineBreak:false});doc.text('Synthetic drink',150,140,{lineBreak:false});doc.text('- RM 1.00',460,140,{lineBreak:false});doc.end();return buffer;
}
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
const context=await browser.newContext({viewport:{width:1280,height:900}});const page=await context.newPage();page.setDefaultTimeout(15000);
try{
 await page.goto('http://127.0.0.1:5174/TinyWallet');await page.getByLabel('Vault passphrase').fill('synthetic passphrase');await page.getByLabel('Confirm passphrase').fill('synthetic passphrase');await page.getByLabel('I understand').check();await page.getByRole('button',{name:'Create vault'}).click();
 await page.getByLabel('Account name').fill('Bank');await page.getByRole('button',{name:'Add account'}).click();await page.locator('li').filter({hasText:'Bank'}).waitFor();await page.getByRole('button',{name:'Continue'}).click();
 await page.getByLabel('Bank',{exact:true}).fill('482.16');await page.getByRole('button',{name:'Save balances'}).click();await page.getByRole('heading',{name:'Current month statements'}).waitFor();
 await page.locator('.tw-import-main select').first().selectOption({label:'Bank'});const pdf=await statement();await page.locator('input[type=file]').setInputFiles({name:'synthetic-bank.pdf',mimeType:'application/pdf',buffer:pdf});await page.getByRole('button',{name:'Preview'}).click();await page.getByRole('heading',{name:/Detected rows/}).waitFor();
 await page.getByLabel('Confirm imported transactions on the recorded balance date are already included.').check();await page.getByRole('button',{name:'Confirm import'}).click();await page.getByRole('heading',{name:/Detected rows/}).waitFor({state:'hidden'});
 await page.getByRole('button',{name:'Continue'}).click();await page.getByText('Total balance: RM 482.16').waitFor();await page.getByRole('button',{name:'Finish setup'}).click();await page.getByRole('button',{name:'Import',exact:true}).click();
 await page.locator('.tw-import-main select').first().selectOption({label:'Bank'});await page.locator('input[type=file]').setInputFiles({name:'synthetic-bank.pdf',mimeType:'application/pdf',buffer:pdf});await page.getByRole('button',{name:'Preview'}).click();await page.getByRole('heading',{name:/Detected rows/}).waitFor();assert.match(await page.locator('.tw-content').innerText(),/Skipped 2/);
 await page.getByRole('button',{name:'Confirm import'}).click();await page.getByRole('heading',{name:/Detected rows/}).waitFor({state:'hidden'});await page.getByRole('button',{name:'Overview',exact:true}).click();assert.match(await page.locator('.tw-content').innerText(),/482\.16/);assert.match(await page.locator('.tw-content').innerText(),/6\.00/);
 await page.setViewportSize({width:390,height:844});for(const section of ['Overview','Accounts','Transactions','Import','Review','Budget','Savings','Bills','Reports']){await page.getByRole('button',{name:section,exact:true}).click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),`${section} overflows on mobile`);}
 await page.goto('http://127.0.0.1:5174/products');await page.getByRole('link',{name:/TinyMate/}).waitFor();await page.getByRole('link',{name:/TinyWallet/}).waitFor();await page.goto('http://127.0.0.1:5174/tinymate');await page.getByRole('button',{name:/Download for Windows/}).waitFor();
 console.log('PASS: synthetic Public Bank PDF initial import, same-day inclusion, analytics and reimport');
}catch(error){console.error('Page text:',await page.locator('body').innerText());throw error}finally{await context.close();await browser.close()}
