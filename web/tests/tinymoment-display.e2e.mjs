import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';

const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
const page=await browser.newPage({viewport:{width:1280,height:900},timezoneId:'Asia/Kuala_Lumpur',reducedMotion:'reduce'});
page.setDefaultTimeout(10000);
try{
 await page.clock.install({time:new Date('2026-12-29T15:59:55Z')});
 await page.goto('http://127.0.0.1:5174/TinyMoment');
 await page.getByRole('button',{name:'Clock',exact:true}).waitFor();await page.clock.pauseAt(await page.evaluate(()=>Date.now()+100));await page.clock.setSystemTime(new Date('2026-12-29T15:59:55Z'));await page.clock.fastForward(250);
 assert.equal(await page.locator('.moment-date').innerText(),'Tuesday, 29 December 2026');
 assert.equal(await page.locator('.moment-display').getAttribute('aria-label'),'23:59:55');
 await page.getByRole('button',{name:'Display settings'}).click();
 await page.getByLabel('Time format').selectOption('12');
 assert.match(await page.locator('.moment-display').getAttribute('aria-label'),/^11:59:/);assert.equal(await page.locator('.moment-period').innerText(),'PM');
 await page.getByLabel('Show seconds').uncheck();assert.equal(await page.locator('.moment-unit').count(),2);
 await page.getByLabel('Show date').uncheck();assert.equal(await page.locator('.moment-date').innerText(),'Tuesday');
 await page.getByLabel('Show weekday').uncheck();assert.equal(await page.locator('.moment-date').innerText(),'');
 await page.reload();await page.clock.fastForward(1000);await page.getByRole('button',{name:'Display settings'}).click();assert.equal(await page.getByLabel('Time format').inputValue(),'12');assert.equal(await page.getByLabel('Show seconds').isChecked(),false);assert.equal(await page.getByLabel('Show date').isChecked(),false);assert.equal(await page.getByLabel('Show weekday').isChecked(),false);
 await page.getByLabel('Show date').check();await page.getByLabel('Show weekday').check();
 for(const theme of ['minimal','flip','cloud','midnight','celebration','champagne']){await page.getByRole('button',{name:'Themes',exact:true}).click();await page.locator(`[data-theme="${theme}"]`).getByRole('button',{name:'Apply',exact:true}).click();assert.ok(await page.locator('section.moment-app').evaluate((el,t)=>el.classList.contains(`theme-${t}`),theme));if(theme==='champagne')assert.equal(await page.locator('.calendar-date').getAttribute('aria-label'),'29 December');else assert.equal(await page.locator('.moment-date').innerText(),'Tuesday, 29 December 2026')}
 await page.clock.fastForward(6000);assert.equal(await page.locator('.calendar-date').getAttribute('aria-label'),'30 December');assert.match(await page.locator('.calendar-time').getAttribute('aria-label'),/^12:00.*AM/);
 await page.evaluate(()=>localStorage.setItem('achiumimi-language','zh'));await page.reload();await page.clock.fastForward(1000);assert.ok((await page.locator('.calendar-date').getAttribute('aria-label')).includes('月'));
 await page.setViewportSize({width:320,height:720});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 console.log('Display defaults, preferences, persistence, themes, midnight, Chinese and mobile checks passed.');
}finally{await browser.close()}
