import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,channel:process.env.PARTY_BROWSER||(process.platform==='win32'?'msedge':undefined)});
const base=process.env.PARTY_URL||'http://localhost:5173/TinyParty';
const dir=process.env.PARTY_SHOTS;
if(dir)await mkdir(dir,{recursive:true});
const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1366,height:768}});
page.setDefaultTimeout(9000);
const issues=[];
page.on('pageerror',e=>issues.push(e.message));
const by=s=>page.locator(s);
const click=s=>by(s).first().click();
const btn=name=>page.getByRole('button',{name,exact:true}).click();
async function layout(name){
 for(const [width,height] of [[360,800],[844,390],[1366,768]]){
  await page.setViewportSize({width,height});
  await page.evaluate(()=>document.fonts.ready);
  if(dir)await page.screenshot({path:dir+'/'+name+width+'.jpg',quality:90});
  const clips=await page.evaluate(()=>[...document.querySelectorAll('.arc-paper button,.arc-paper h2,.arc-ledger>div,.arc-paper p,.arc-paper small,.arc-poker-row')].filter(n=>{
   const r=n.getBoundingClientRect();return r.left < -1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.top<0
  }).map(n=>n.className||n.textContent));
  if(clips.length)issues.push([name,width,clips]);
 }
}
async function advance(ms){
 while(ms>0){
  const step=Math.min(ms,200);
  await page.clock.runFor(step);
  await page.evaluate(()=>new Promise(resolve=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();c.port2.close();resolve(true)};c.port2.postMessage('')}));
  ms-=step;
 }
}
async function board(name){
 await advance(2250);
 await by('.arc-board').waitFor();
 const sum=await by('.arc-ledger>div>strong:last-child').evaluateAll(nodes=>nodes.reduce((s,n)=>s+Number(n.textContent.replaceAll(',','')),0));
 assert.equal(sum,8000);
 await layout(name);
}
async function ready(){
 await click('.rush-ready');await advance(5700);
}
async function skip(){
 await click('.rush-skip');await advance(3900);
}
async function next(random){
 await page.evaluate(n=>{Math.random=()=>n},random);
 await advance(8150);await by('.rush-spin').waitFor();
 await advance(4400);await layout('guide'+random);await skip();
}
try{
 await page.clock.install({time:new Date('2026-01-01T12:00:00Z')});
 await page.goto(base);await by('.tp-logo').waitFor();
 await page.clock.pauseAt(new Date('2026-01-01T12:01:00Z'));
 await btn('Character shop');await layout('shop');
 await btn('Kai');assert.ok(await by('.arc-buy').isDisabled());
 await btn('Mimi');await click('.arc-buy');await layout('owned');
 assert.equal(await by('.arc-stars').innerText(),'20');
 await page.clock.resume();await page.reload();await btn('Character shop');await page.clock.pauseAt(new Date('2026-01-01T12:02:00Z'));await btn('Mimi');
 assert.ok(await by('.arc-buy').isDisabled());
 await btn('Back');await btn('Games');await layout('library');
 await by('.arc-tiles button').nth(5).click();
 await btn('3');await btn('Final ×2');await click('.arc-library>.tp-btn');
 for(let i=0;i<4;i++)await btn('Players +');
 await btn('Create Room');await btn('Join Room');await btn('Mimi');
 assert.equal(await by('.tp-model .tp-costume').count(),1);
 await click('.tp-join button');await advance(1800);
 await page.evaluate(()=>{Math.random=()=>.26});
 await ready();await advance(1620);await layout('wheel');await advance(1000);await layout('pokerGuide');await skip();
 await click('.arc-hand-cards button');await layout('poker');
 assert.equal(await by('.arc-hand-cards button:disabled').count(),4);
 await btn('Swap');await layout('pokerReveal');await advance(3150);await board('pokerBoard');
 await next(.4);await layout('rps');
 for(let i=0;i<3;i++){
  await btn('Scissors');await advance(1500);
 }
 await board('rpsBoard');await next(.92);
 for(let i=0;i<5;i++){
  await btn('Palm up');if(i===0)await layout('lat');await advance(1500);
 }
 await board('champion');assert.match(await by('.arc-board h2').innerText(),/Champion/i);
 await click('.arc-board footer button');await by('.arc-tiles button').nth(3).click();await click('.arc-library>.tp-btn');await ready();await layout('stonesGuide');await skip();await layout('stones');
 for(let i=0;i<5;i++){
  await btn('Toss '+(i+1)+' / 5');
  if(i===0){await advance(2900);await page.getByText('Dropped!',{exact:true}).waitFor()}
  else{
   if(i===1&&dir)await page.screenshot({path:dir+'/toss.jpg'});
   while(await by('.arc-ground button:enabled').count())await click('.arc-ground button:enabled');
   await btn('Catch!');await page.getByText('Caught!',{exact:true}).waitFor();
  }
 }
 await advance(1400);await board('stonesBoard');
 await btn('Back to room');await btn('Leave');await btn('Character shop');
 assert.equal(await by('.arc-stars').innerText(),'100');
 await btn('Kopi');await click('.arc-buy');await layout('kopi');
 assert.equal(await by('.arc-stars').innerText(),'0');
 await page.clock.resume();await page.goto(base+'/#room-bonus/canteen/4/');await page.reload();
 await by('.tp-model img[src$="stage-kopi.webp"]').waitFor();
 assert.equal(await by('.tp-portraits button').count(),5);
 await page.clock.pauseAt(new Date('2026-01-01T12:10:00Z'));await click('.tp-join button');await advance(2000);await click('.rush-mode');await click('.arc-tiles button');await click('.arc-library>.tp-btn');await ready();await skip();await by('.phase-choose').waitFor();
 await btn('Block');await layout('kopiPlay');
 assert.deepEqual(issues,[]);
 console.log('Shop persistence, game selection, five game series features, payouts and layouts passed');
} catch(e){console.log(issues,(await by('body').innerText()).slice(-600));throw e}
finally{await browser.close()}
