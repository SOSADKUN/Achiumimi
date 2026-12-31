import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
const page=await context.newPage();
try{
 await mkdir('../Exports',{recursive:true});
 await page.goto('http://127.0.0.1:5174/');
 const slides=page.locator('.carousel-slide');assert.equal(await slides.count(),5);assert.match(await slides.nth(0).innerText(),/TinyMoment/);assert.match(await slides.nth(1).innerText(),/TinyParty/);
 await page.locator('.brand-home').focus();await page.keyboard.press('ArrowLeft');await page.waitForFunction(()=>!document.querySelectorAll('.carousel-slide')[1].hasAttribute('inert'));await page.keyboard.press('ArrowLeft');await page.waitForFunction(()=>!document.querySelectorAll('.carousel-slide')[0].hasAttribute('inert'));
 await slides.nth(0).screenshot({path:'../Exports/TinyMoment-home.png'});await slides.nth(0).getByRole('link',{name:'Explore TinyMoment'}).click();
 await page.getByRole('button',{name:'Clock',exact:true}).waitFor();
 assert.match(await page.locator('.moment-display').getAttribute('aria-label'),/^\d\d:\d\d:\d\d$/);
 await page.screenshot({path:'../Exports/TinyMoment-clock.png'});
 await page.getByRole('button',{name:'Countdown',exact:true}).click();await page.getByRole('button',{name:'New Year',exact:true}).click();
 const expected=await page.evaluate(()=>new Date().getFullYear()+1);const target=await page.locator('input[type=datetime-local]').inputValue();assert.equal(Number(target.slice(0,4)),expected);
 await page.getByRole('button',{name:'Themes',exact:true}).click();await page.locator('[data-theme="midnight"]').getByRole('button',{name:'Apply',exact:true}).click();assert.ok(await page.locator('.moment-app').evaluate(el=>el.classList.contains('theme-midnight')));assert.equal(await page.locator('input[type=datetime-local]').inputValue(),target);await page.reload();assert.equal(await page.locator('input[type=datetime-local]').inputValue(),target);
 await page.getByRole('button',{name:'Timer',exact:true}).click();await page.getByRole('button',{name:'Start',exact:true}).click();await page.waitForTimeout(1200);await page.getByRole('button',{name:'Pause',exact:true}).click();const paused=await page.locator('.moment-display').getAttribute('aria-label');await page.waitForTimeout(1200);assert.equal(await page.locator('.moment-display').getAttribute('aria-label'),paused);
 await page.getByRole('button',{name:'Fullscreen',exact:true}).click();await page.waitForFunction(()=>!!document.fullscreenElement);await page.evaluate(()=>document.exitFullscreen());await page.waitForFunction(()=>!document.fullscreenElement);
 await page.evaluate(()=>localStorage.setItem('achiumimi-language','zh'));await page.reload();await page.getByRole('button',{name:'时钟',exact:true}).waitFor();
 await page.setViewportSize({width:375,height:812});await page.getByRole('button',{name:'时钟',exact:true}).click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'../Exports/TinyMoment-mobile.png'});
 const timed=await browser.newPage({timezoneId:'Asia/Kuala_Lumpur'});await timed.clock.install({time:new Date('2026-12-31T15:59:55Z')});await timed.goto('http://127.0.0.1:5174/TinyMoment');await timed.getByRole('button',{name:'Countdown',exact:true}).click();await timed.getByRole('button',{name:'New Year',exact:true}).click();await timed.locator('.moment-final').waitFor();await timed.clock.fastForward(6000);await timed.getByRole('heading',{name:'Happy New Year 2027'}).waitFor();await timed.close();
 console.log('TinyMoment routing, New Year, persistence, theme switching, timer, fullscreen, Chinese and mobile checks passed.');
}finally{await browser.close()}
