export const games=['clap','poker','rps','stones','lat'] as const;
export type Game=typeof games[number];
export type Mode=Game|'random';
export type Totals=Record<number,number>;
export type Standing={id:number;rank:number;delta:number;total:number};
export const entryPoints=1000;
export const awards:Record<number,number[]>={
 2:[50,-50],3:[150,-50,-100],4:[300,-50,-100,-150],
 5:[400,-25,-75,-125,-175],6:[500,-20,-60,-100,-140,-180],
 7:[600,-25,-55,-85,-115,-145,-175],8:[700,-10,-40,-70,-100,-130,-160,-190]
};
export function available(count:number){
 return games.filter(g=>g!=='lat'||count>=3);
}
export function spin(count:number,previous?:Game,random=Math.random){
 const pool=available(count).filter(g=>g!==previous);
 return pool[Math.floor(random()*pool.length)];
}

// Scores are keyed by seat id, including when the host removes bots.
// Ties pool occupied places. Rotate odd points across the tied seats each game.
export function standings(ids:number[],scores:Totals,totals:Totals,round:number,double=false):Standing[]{
 const order=[...ids].sort((a,b)=>scores[b]-scores[a]);
 const payouts=awards[order.length];
 const rows:Standing[]=[];
 for(let i=0;i<order.length;){
  let end=i+1;
  while(end<order.length&&scores[order[i]]===scores[order[end]])end++;
  const n=end-i;
  const pool=payouts.slice(i,end).reduce((a,b)=>a+b,0)*(double?2:1);
  const base=Math.floor(pool/n);
  for(let j=i;j<end;j++){
   const id=order[j],delta=base+Number((j-i+round-1)%n<pool-base*n);
   rows.push({id,rank:i+1,delta,total:(totals[id]??entryPoints)+delta});
  }
  i=end;
 }
 return rows;
}

// A win against each other seat earns one. Lat Tali Lat rewards the smaller group.
export function throws(moves:number[],lat:boolean){
 return moves.map(m=>lat
  ? Number(moves.filter(n=>n===m).length*2<moves.length)
  : moves.filter(n=>(m-n+3)%3===1).length);
}

export function deck(random=Math.random){
 const cards=Array.from({length:52},(_,i)=>i);
 for(let i=cards.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [cards[i],cards[j]]=[cards[j],cards[i]];
 }
 return cards;
}
export const rankOf=(card:number)=>card%13+2;
export const suitOf=(card:number)=>Math.floor(card/13);
// Category followed by tie-break ranks, encoded as a fixed-width base-15 number.
export function evaluate(cards:number[]){
 const ranks=cards.map(rankOf);
 const groups=Array.from(new Set(ranks),value=>({value,count:ranks.filter(r=>r===value).length}))
  .sort((a,b)=>b.count-a.count||b.value-a.value);
 const values=groups.map(g=>g.value);
 const flush=cards.every(c=>suitOf(c)===suitOf(cards[0]));
 const wheel=values.join(',')==='14,5,4,3,2';
 const straight=groups.length===5&&(wheel||values[0]-values[4]===4);
 const a=groups[0].count,b=groups[1].count;
 const category=straight&&flush?8:a===4?7:a===3&&b===2?6:flush?5:straight?4:a===3?3:a===2&&b===2?2:a===2?1:0;
 const kickers=straight?[wheel?5:values[0]]:values;
 let score=category;
 for(let i=0;i<5;i++)score=score*15+(kickers[i]??0);
 return {category,score};
}
export const swapLimit=(count:number)=>Math.min(3,Math.floor(52/count)-5);
export function draw(cards:number[],count:number,swap:number[]){
 const limit=swapLimit(count);
 if(swap.length>limit||new Set(swap).size!==swap.length||swap.some(i=>!Number.isInteger(i)||i<0||i>=5))throw Error('Invalid swap');
 let next=count*5;
 return Array.from({length:count},(_,i)=>{
  const hand=cards.slice(i*5,i*5+5);
  const replace=i===0?swap:evaluate(hand).category>=4?[]:
   [0,1,2,3,4].filter(j=>hand.filter(c=>rankOf(c)===rankOf(hand[j])).length===1)
    .sort((a,b)=>rankOf(hand[a])-rankOf(hand[b])).slice(0,limit);
  for(const j of replace)hand[j]=cards[next++];
  return hand;
 });
}

