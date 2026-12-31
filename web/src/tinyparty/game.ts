export type Character = 'muaji'|'mimi'|'kai'|'lulu'|'kopi'|'kaya';
export type Fighter = {id:number; name:string; character:Character; hp:number; charges:number};
export type Action = {type:'charge'}|{type:'block'; level:number}|{type:'attack'; level:number; target:number};
export type Resolution = {
 gained:number[];
 fighters:Fighter[]; actions:Record<number,Action>; damage:Record<number,number>;
 blocked:number[]; winner:Fighter|null; suddenDeath:boolean
};
export function resolveTurn(fighters:Fighter[], choices:Record<number,Action>):Resolution {
 const alive=fighters.filter(p=>p.hp>0);
 const actions:Record<number,Action>={};
 for(const player of alive){
  const choice=choices[player.id];
  if(choice?.type==='block' && Number.isInteger(choice.level) && choice.level>=1 && choice.level<=4) actions[player.id]=choice;
  else if(choice?.type==='attack' && Number.isInteger(choice.level) && choice.level>=1 && choice.level<=5 && choice.level<=player.charges && alive.some(p=>p.id===choice.target && p.id!==player.id)) actions[player.id]=choice;
  else actions[player.id]={type:'charge'};
 }
 const next=fighters.map(p=>({...p})); const damage:Record<number,number>={}; const blocked:number[]=[], gained:number[]=[];
 for(const player of alive){
  const action=actions[player.id]; const updated=next.find(p=>p.id===player.id)!;
  if(action.type==='charge') {if(updated.charges<5){updated.charges++;gained.push(player.id)}}
  else if(action.type==='attack'){
   updated.charges-=action.level;
   const target=alive.find(p=>p.id===action.target)!; const defence=actions[target.id];
   if(action.level<5 && defence.type==='block' && defence.level===action.level) blocked.push(player.id);
   else damage[target.id]=(damage[target.id]||0)+1;
  }
 }
 for(const p of next) p.hp=Math.max(0,p.hp-(damage[p.id]||0));
 const survivors=next.filter(p=>p.hp>0);
 const suddenDeath=!survivors.length && alive.length>1;
 if(suddenDeath) for(const p of next) if(actions[p.id]){p.hp=1;p.charges=0;}
 return {fighters:next,actions,damage,blocked,gained,winner:survivors.length===1?survivors[0]:null,suddenDeath};
}
export function botAction(player:Fighter,fighters:Fighter[],random=Math.random):Action {
 const targets=fighters.filter(p=>p.hp>0&&p.id!==player.id); const roll=random();
 if(player.charges>0 && targets.length && roll<.48){const level=1+Math.floor(random()*player.charges);return {type:'attack',level,target:targets[Math.floor(random()*targets.length)].id};}
 if(roll<.7)return {type:'block',level:1+Math.floor(random()*4)};
 return {type:'charge'};
}
