import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,channel:process.env.PARTY_BROWSER||(process.platform==='win32'?'msedge':undefined)});
const base=process.env.PARTY_URL||'http://localhost:5173/TinyParty';
const dir=process.env.PARTY_SHOTS;
if(dir)await mkdir(dir,{recursive:true});
const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1366,height:768}});
const errors=[];
const layoutErrors=[];
page.on('pageerror',error=>{console.log(error.message);errors.push(error.message)});
page.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())});
page.setDefaultTimeout(8000);
page.setDefaultNavigationTimeout(30000);
const by=s=>page.locator(s);
const click=s=>by(s).first().click();
const btn=name=>page.getByRole('button',{name,exact:true}).click();
async function snap(name){
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()))});
 if(dir)await page.screenshot({path:dir+'/'+name+'.jpg',quality:89});
}
const sizes=[[1920,1080],[1366,768],[1280,720],[1024,768],[844,390],[390,844],[360,800],[1912,912],[768,1024]];
async function resize(i){const [width,height]=sizes[i];await page.setViewportSize({width,height})}
async function layout(prefix,all=true){
 for(const i of all?[0,1,2,3,4,5,6,7,8]:[1,4,6]){
  await resize(i);
  await snap(prefix+sizes[i][0]);
  if(prefix==='title'){
   const cast=await by('.poster-cast img').evaluateAll(nodes=>nodes.map(n=>n.naturalWidth));
   assert.equal(cast.length,4);
   assert.ok(cast.every(width=>width>200));
   assert.equal(await by('.tp-logo svg').count(),1);
   assert.equal(await by('.tp-menu button,.poster-links button').count(),5);
  }
  if(prefix==='lobby'||prefix==='eightLobby'){
   const count=prefix==='lobby'?4:8;
   assert.equal(await by('.rush-panels').evaluate(node=>getComputedStyle(node).display),'grid');
   const centers=await by('.rush-panel').evaluateAll(nodes=>nodes.map(n=>{
    const {x,y,width,height}=n.getBoundingClientRect();
    return [Math.round(x+width/2),Math.round(y+height/2)];
   }));
   const [width,height]=sizes[i];
   assert.equal(centers.length,count);
   assert.ok(centers.every(([x,y])=>x>0&&x<width&&y>0&&y<height));
   assert.equal(new Set(centers.map(([,y])=>y)).size,count/(width>height?4:2));
   assert.equal(new Set(centers.map(([x,y])=>x+','+y)).size,count);
  }
  const problems=await page.evaluate(()=>{
   const issues=[];
   for(const b of document.querySelectorAll('.rush-bar button,.rush-console button,.rush-remove,.screen-title button')){
    const r=b.getBoundingClientRect();
    if(!r.width)continue;
    if(!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push('blocked '+b.className);
   }
   const boxes=[...document.querySelectorAll('.rush-ready,.rush-mode,.tp-btn,.tp-nameplate,.tp-levels button,.tp-card,.tp-timer,.tp-invite,.tp-join input,.tp-bio,.tp-previews,.tp-map-stage strong,.tp-match-head,.tp-portraits button')];
   for(const [j,a] of boxes.entries()){
    const r=a.getBoundingClientRect();
    if(r.left<-2||r.right>innerWidth+2||r.bottom>innerHeight+2||r.top<-2)issues.push('clip '+a.className);
    for(const b of boxes.slice(j+1)){
     if(a.contains(b)||b.contains(a))continue;
     const s=b.getBoundingClientRect();
     if(Math.min(r.right,s.right)-Math.max(r.left,s.left)>4&&Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top)>4)issues.push(a.className+' vs '+b.className)
    }
   }
   return [...new Set(issues)]
  });
  if(problems.length)layoutErrors.push([prefix,sizes[i],problems])
 }
 await resize(1)
}
async function advance(ms){
 while(ms>0){
  const step=Math.min(ms,200);
  await page.clock.runFor(step);
  await page.evaluate(()=>new Promise(resolve=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();c.port2.close();resolve(true)};c.port2.postMessage('')}));
  ms-=step;
 }
}
async function customClap(){
 await click('.rush-mode');await click('.arc-tiles button');await click('.arc-library>.tp-btn');
 await click('.rush-ready');await advance(5300);await by('.rush-guide').waitFor();
 await click('.rush-skip');await advance(3900);
}
async function round(){
 await btn('Ready');await advance(3450);
 await by('.phase-reveal').waitFor();
 await advance(3200);
}
try{
 await page.clock.install({time:new Date('2026-01-01T12:00:00Z')});
 await page.goto(new URL('/',base).href);
 await by('.brand-home').waitFor();
 for(const i of [0,6,1]){
  await resize(i);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
  if(i!==1)await snap('home'+sizes[i][0]);
 }
 await snap('achiumimi');
 assert.equal(await by('[data-slide]').last().evaluate(node=>getComputedStyle(node).opacity),'0');
 await page.mouse.click(72,400);
 await by('[data-slide]').first().locator('a').click();
 await by('.tp-logo').waitFor();
 await page.clock.pauseAt(new Date('2026-01-01T12:01:00Z'));
 await layout('title');
 await btn('How to Play');await snap('how');await btn('Create Room');
 await layout('map',false);
 await btn('Cloud Kingdom');await snap('cloud');await btn('Secret Garden');await snap('garden');await btn('Sunset Beach');await snap('sunset');
 await by('.tp-maps button').first().click();
 await btn('Create Room');await snap('invite');
 const link=await by('.tp-sheet input').inputValue();
 await btn('Join Room');await layout('cast',false);
 for(const name of ['Mimi','Kai','Muaji','Lulu']){
  await btn(name);await snap(name);
  await btn('Attack');await snap('preview'+name);
 }
 await snap('preview');
 await btn('Muaji');await by('.tp-join input').fill('SOSAD');await click('.tp-join button');
 await layout('join',false);await advance(3400);await layout('lobby');
 await click('.rush-remove');await snap('partial');
 await click('.rush-remove');await click('.rush-remove');await snap('empty');
 assert.equal(await by('.vacant').count(),3);
 await click('.rush-ready');await click('.rush-ready');await snap('allready');await advance(1300);
 await layout('guide',false);await advance(10000);await snap('count');await advance(3900);
 await by('.phase-choose').waitFor();await layout('game');
 await round();
 await click('.card-attack');await btn('Kai');await layout('attack');
 await btn('Ready');await advance(4300);await snap('hit');await advance(2400);
 await click('.card-block');await click('.card-block');await snap('cross');
 assert.equal(await by('.tp-levels').count(),0);
 await click('.card-block');await btn('Block 3');await snap('block');
 await btn('Back to room');await btn('Leave');
 await btn('Join Room');await by('.tp-sheet input').fill(link);await btn('Join Room');await by('.tp-picker').waitFor();
 await page.goto(link.replace('/canteen/4/', '/garden/8/'));await click('.tp-join button');await advance(6000);await layout('eightLobby');
 await customClap();await click('.card-block');await layout('eight');
 for(const win of [true,false]){
  await page.goto(link.replace('/canteen/4/',win?'/cloud/2/':'/sunset/2/'));
  await click('.tp-join button');await advance(1850);await customClap();
  for(let n=0;n<6;n++){
   await page.evaluate(charge=>{Math.random=()=>charge?.95:.1},win||n%2===0);
   if(win&&n%2===1)await click('.card-attack');
   await round()
  }
  await snap('winner');await advance(2050);await by('.phase-finished').waitFor();await snap(win?'victory':'defeat');
  assert.match(await by('.tp-pop').innerText(),win?/You win/i:/Mimi wins/i);
  await advance(8200);await by('.rush-guide').waitFor()
 }
 await page.clock.resume();
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto(new URL('/',base).href);
 await by('.brand-home').waitFor();
 await by('.brand-home').press('ArrowLeft');
 await page.waitForFunction(()=>Math.abs(document.querySelector('[data-slide]').getBoundingClientRect().left)<1.5);
 await snap('entry');
 await by('[data-slide]').first().locator('a').click();
 await by('.tp-logo').waitFor();
 await by('.tp-settings select').selectOption('zh');
 await btn('创建房间');await btn('创建房间');await btn('加入房间');
 await by('.tp-join input').fill('Muaji');
 await click('.tp-join button');await by('.rush-entry').waitFor();await click('.rush-mode');await click('.arc-tiles button');await click('.arc-library>.tp-btn');
 await click('.rush-ready');await click('.rush-skip');
 await by('.phase-choose').waitFor();
 await by('.tp-settings select').selectOption('ms');
 await btn('Sekat');await btn('Sekat 2');
 assert.equal(await by('.tp-levels button').nth(1).getAttribute('aria-pressed'),'true');
 await snap('malay');
 assert.deepEqual(errors,[]);
 assert.deepEqual(layoutErrors,[]);
 console.log('Room, battle, replay and viewport checks complete.');
}catch(e){console.log((await page.locator('body').innerText()).slice(0,500));throw e}
finally{await browser.close()}
