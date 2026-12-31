// Smoke test the automatic timings and the real CSS transitions with motion enabled.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({headless:true,channel:process.env.PARTY_BROWSER||(process.platform==='win32'?'msedge':undefined)});
const page=await browser.newPage({viewport:{width:1440,height:810},reducedMotion:'no-preference'});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const base=process.env.PARTY_URL||'http://localhost:5173/TinyParty';
const dir=process.env.PARTY_SHOTS;
if(dir)await mkdir(dir,{recursive:true});
async function shot(name){
 if(dir)await page.screenshot({path:dir+'/'+name+'.jpg',quality:92});
}
const by=s=>page.locator(s);
try{
 await page.goto(base+'/#room-abcd/canteen/4/');
 await by('button[aria-label=Lulu]').click();
 await by('.tp-join input').fill('SOSAD');
 await by('.tp-join button').click();
 await by('.rush-entry').waitFor();
 await page.waitForTimeout(860);
 await shot('joinLive');
 await by('.rush-room').waitFor();
 await page.waitForFunction(()=>document.querySelectorAll('.rush-stamp').length===3);
 await page.waitForTimeout(730);
 await shot('roomLive');
 assert.equal(await by('.rush-panel').count(),4);
 // Land on Clap Clash to exercise the same pointer alignment across runs.
 await page.evaluate(()=>{Math.random=()=>.08});
 await by('.rush-ready').click();
 await by('.rush-all').waitFor();
 await by('.rush-spin').waitFor();
 await page.waitForTimeout(500);
 const angle=()=>by('.rush-disk').evaluate(el=>getComputedStyle(el).transform);
 const from=await angle();
 await page.waitForTimeout(350);
 assert.notEqual(from,await angle());
 await by('.rush-spin.stopped').waitFor();
 await page.waitForTimeout(225);
 const chosen=await by('.rush-slice.selected').evaluate(el=>el.classList[1].slice(6));
 assert.equal(chosen,'clap');
 const pos=await by('.rush-slice.selected .rush-label').boundingBox();
 assert.ok(Math.abs(pos.x+pos.width/2-720)<5&&pos.y<260);
 await shot('wheelLive');
 // The selected slice only stays onscreen for 690ms. Measure it before encoding the screenshot.
 await page.waitForTimeout(180);
 await shot('wheelLive');
 await by('.rush-guide.for-'+chosen).waitFor();
 const start=Date.now();
 await page.waitForTimeout(950);
 await shot('guideLive');
 await by('.rush-count').waitFor();
 const ms=Date.now()-start;
 assert.ok(ms>=9400&&ms<14000,'Tutorial duration '+ms);
 await by(chosen==='clap'?'.phase-choose':'.game-'+chosen).waitFor();
 assert.deepEqual(errors,[]);
 console.log('Live JOIN, lobby, spin, '+chosen+' preview ('+ms+'ms), countdown and play passed.');
}finally{await browser.close()}
