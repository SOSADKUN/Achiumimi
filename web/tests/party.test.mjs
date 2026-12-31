import {test} from 'node:test';
import assert from 'node:assert/strict';
import {awards,standings,available,spin,evaluate,deck,draw,swapLimit,throws} from '../src/tinyparty/party.ts';
test('all room sizes conserve points, even with removed seats, ties and doubling',()=>{
 for(let n=2;n<=8;n++){
  const ids=Array.from({length:n},(_,i)=>i*2);
  const expected=awards[n];
  for(const multiplier of [1,2]){
   for(let ties=1;ties<=n;ties++){
    const scores=Object.fromEntries(ids.map((id,i)=>[id,100-Math.floor(i/ties)]));
    const rows=standings(ids,scores,{},2,multiplier===2);
    assert.equal(rows.reduce((s,r)=>s+r.total,0),1000*n);
    if(ties===1)assert.deepEqual(rows.map(r=>r.delta),expected.map(x=>x*multiplier));
    if(ties===n)assert.ok(rows.every(r=>r.delta===0));
   }
  }
 }
});
test('totals can go negative and carry across games',()=>{
 const rows=standings([0,1,2,3],{0:1,1:4,2:3,3:2},{0:10,1:1990},5,true);
 assert.deepEqual(rows.map(r=>r.total),[2590,900,800,-290]);
});
test('wheel filters and avoids repeats',()=>{
 assert.ok(!available(2).includes('lat'));
 for(const prev of available(4)) for(const random of [0,.3,.7,.9999])assert.notEqual(spin(4,prev,()=>random),prev);
});
test('hands count rivals and minority',()=>{
 assert.deepEqual(throws([0,1,2,2],false),[2,1,1,1]);
 assert.deepEqual(throws([0,1,0],true),[0,1,0]);
 assert.deepEqual(throws([1,0],true),[0,0]);
});
test('poker hand categories and kicker order',()=>{
 const samples=[[0,14,29,46,12],[0,13,29,46,12],[0,13,2,15,12],[0,13,26,46,12],[0,14,2,3,4],[0,2,4,7,8],[0,13,26,4,17],[0,13,26,39,12],[8,9,10,11,12]];
 samples.forEach((h,i)=>assert.equal(evaluate(h).category,i));
 assert.ok(evaluate([12,0,1,2,16]).score<evaluate(samples[4]).score);
 assert.ok(evaluate([0,13,29,46,11]).score<evaluate(samples[1]).score);
 assert.equal(evaluate([0,1,2,3,4]).score,evaluate([13,14,15,16,17]).score);
});
test('no duplicate cards or overdraw with 2 to 8 players',()=>{
 for(let n=2;n<=8;n++)for(let run=0;run<50;run++){
  const cards=deck(),swap=[0,1,2].slice(0,swapLimit(n)),all=draw(cards,n,swap).flat();
  assert.equal(new Set(all).size,n*5);
  assert.ok(all.every(c=>Number.isInteger(c)&&c>=0&&c<52));
 }
 assert.throws(()=>draw(deck(),8,[1,2]));
});
