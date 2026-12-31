import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';

const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,timezoneId:'Asia/Kuala_Lumpur',reducedMotion:'reduce'});
page.setDefaultTimeout(10000);
try{
 await page.clock.install({time:new Date('2026-12-30T04:00:00Z')});await page.goto('http://127.0.0.1:5174/TinyMoment');
 const enter=async()=>{await page.getByRole('button',{name:'Fullscreen',exact:true}).click();await page.waitForFunction(()=>!!document.fullscreenElement);assert.equal(await page.locator('.moment-toolbar').isVisible(),false);assert.equal(await page.locator('.moment-controls').isVisible(),false);assert.equal(await page.locator('.moment-label').isVisible(),false);assert.equal(await page.locator('.moment-unit>span').first().isVisible().catch(()=>false),false)};
 const exit=async()=>{await page.evaluate(()=>document.exitFullscreen());await page.waitForFunction(()=>!document.fullscreenElement)};
 await page.waitForFunction(()=>localStorage.getItem('achiumimi-tinymoment-display-v1')!==null);const pref=await page.evaluate(()=>localStorage.getItem('achiumimi-tinymoment-display-v1'));
 await enter();assert.equal(await page.locator('.moment-date').isVisible(),true);assert.equal(await page.evaluate(()=>localStorage.getItem('achiumimi-tinymoment-display-v1')),pref);
 await page.clock.fastForward(3100);assert.equal(await page.locator('.moment-app').evaluate(el=>getComputedStyle(el).cursor),'none');await page.mouse.move(100,100);assert.notEqual(await page.locator('.moment-app').evaluate(el=>getComputedStyle(el).cursor),'none');assert.equal(await page.locator('.moment-toolbar').isVisible(),false);await page.clock.fastForward(3100);assert.equal(await page.locator('.moment-app').evaluate(el=>getComputedStyle(el).cursor),'none');
 await page.touchscreen.tap(350,350);await page.touchscreen.tap(350,350);await page.waitForFunction(()=>!document.fullscreenElement);assert.equal(await page.locator('.moment-toolbar').isVisible(),true);assert.equal(await page.evaluate(()=>localStorage.getItem('achiumimi-tinymoment-display-v1')),pref);
 await page.getByRole('button',{name:'Timer',exact:true}).click();await page.getByRole('button',{name:'Start',exact:true}).click();const timerBefore=await page.evaluate(()=>localStorage.getItem('achiumimi-tinymoment-v1'));await enter();await page.clock.fastForward(5000);await exit();assert.equal(await page.evaluate(()=>localStorage.getItem('achiumimi-tinymoment-v1')),timerBefore);assert.equal(await page.getByRole('button',{name:'Pause',exact:true}).isVisible(),true);
 await page.getByRole('button',{name:'Countdown',exact:true}).click();const target=await page.locator('input[type=datetime-local]').inputValue();await enter();await exit();assert.equal(await page.locator('input[type=datetime-local]').inputValue(),target);
 await page.getByRole('button',{name:'New Year',exact:true}).click();await enter();assert.equal(await page.locator('.newyear-current').isVisible(),true);assert.equal(await page.locator('.newyear-remaining span').count(),0);await exit();
 await page.getByRole('button',{name:'Clean display',exact:true}).click();const cleanPref=await page.evaluate(()=>localStorage.getItem('achiumimi-tinymoment-display-v1'));await enter();await exit();assert.equal(await page.evaluate(()=>localStorage.getItem('achiumimi-tinymoment-display-v1')),cleanPref);assert.equal(await page.locator('.moment-label').isVisible(),false);
 console.log('Fullscreen immediate hiding, cursor, touch exit, repeated toggles, modes and saved state passed.');
}finally{await browser.close()}
