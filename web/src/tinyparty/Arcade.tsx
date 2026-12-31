import {useState} from 'react';
import {Actor,cast,characters,exclusive,type Skin} from './Actor';
import {Icon} from './Scene';
import type {Character} from './game';
import type {Copy} from './partyWords';
import {available,awards,games,type Mode} from './party';

type Closet={favorite:Character;stars:number;owned:Character[];equipped:Partial<Record<Character,Skin>>};
const key='tinyparty.closet.v1';
export const gameReward=20;
const prices={muaji:100,mimi:80,kai:120,lulu:100,kopi:100,kaya:140};
function read():Closet{
 try{
  const data=JSON.parse(localStorage.getItem(key)||'null');
  if(data&&Number.isSafeInteger(data.stars)&&data.stars>=0&&Array.isArray(data.owned)){
   const owned=characters.filter(c=>data.owned.includes(c));
   return {favorite:characters.includes(data.favorite)&&(!exclusive(data.favorite)||owned.includes(data.favorite))?data.favorite:'muaji',stars:data.stars,owned,equipped:Object.fromEntries(owned.filter(c=>!exclusive(c)&&data.equipped?.[c]==='festival').map(c=>[c,'festival']))};
  }
 }catch{/* Storage can be disabled in private windows. */}
 return {favorite:'muaji',stars:100,owned:[],equipped:{}};
}
export function useWardrobe(){
 const [closet,set]=useState(read),[offline,warn]=useState(false);
 function save(data:Closet){
  set(data);
  try{localStorage.setItem(key,JSON.stringify(data))}catch{warn(true)}
 }
 function equip(kind:Character,skin:Skin){
  const cost=(exclusive(kind)||skin==='festival')&&!closet.owned.includes(kind)?prices[kind]:0;
  if(cost>closet.stars)return;
  save({favorite:kind,stars:closet.stars-cost,owned:cost?[...closet.owned,kind]:closet.owned,equipped:{...closet.equipped,[kind]:skin}});
 }
 return {closet,equip,offline,reward:()=>save({...closet,stars:closet.stars+gameReward})};
}
export function Shop({w,store}:{w:Copy;store:ReturnType<typeof useWardrobe>}){
 const {closet,equip,offline}=store;
 const [kind,select]=useState<Character>('muaji'),[skin,preview]=useState<Skin>('festival');
 const owned=(!exclusive(kind)&&skin==='original')||closet.owned.includes(kind);
 const equipped=exclusive(kind)?owned&&closet.favorite===kind:skin===(closet.equipped[kind]??'original');
 const price=prices[kind],short=!owned&&price>closet.stars;
 const name=w.outfits[characters.indexOf(kind)];
 return <div className="arc-shop arc-paper">
  <header><h2>{w.shop}</h2><b className="arc-stars"><Icon name="star"/>{closet.stars}</b></header>
  <div className="arc-dressing">
   <div className="arc-model"><Actor key={kind+skin} kind={kind} skin={skin}/><b>{cast[kind].name}</b></div>
   <div className="arc-merch">
    <div className="arc-shelf">{characters.map(c=><button key={c} aria-label={cast[c].name} aria-pressed={kind===c} onClick={()=>{select(c);preview(exclusive(c)?'original':'festival')}}>
     <Actor kind={c} skin={exclusive(c)?'original':'festival'}/><b>{closet.owned.includes(c)?<Icon name="tick"/>:<><Icon name="star"/>{prices[c]}</>}</b>
    </button>)}</div>
    <div className="arc-switch">{exclusive(kind)?<b>{w.buddy} · {cast[kind].name}</b>:(['original','festival'] as const).map(s=><button key={s} aria-pressed={s===skin} onClick={()=>preview(s)}>{s==='original'?w.base:name}</button>)}</div>
    <button className="tp-btn yellow arc-buy" disabled={equipped||short} onClick={()=>equip(kind,skin)}>
     {equipped?w.wearing:short?w.short:owned?w.wear:<>{w.buy} <Icon name="star"/>{price}</>}
    </button>
   </div>
  </div>
  <small>{offline?w.storage:w.gift}</small>
 </div>
}

export function Hand({move}:{move:number}){
 const shapes=[
  'M16 63L11 45Q-1 37 8 25L17 14Q23 9 29 15Q34 8 42 14Q50 10 55 19Q69 21 63 37L52 63Z',
  'M20 63L4 34Q0 23 10 25L19 34L12 13Q10 3 20 6L28 26L27 7Q33 -3 38 7L39 26L44 10Q52 2 54 13L49 30L57 19Q66 16 65 25L53 62Z',
  'M16 63L11 41Q10 32 20 32L10 11Q8 1 18 3L34 27L47 6Q56 2 57 12L46 34Q65 30 57 50L50 63Z',
  'M12 59L4 37Q-1 25 11 29L21 36L16 14Q17 6 25 11L30 27L30 8Q35 0 40 8L40 28L45 13Q55 8 54 18L51 33L61 25Q70 26 65 35L48 61Z'
 ];
 return <svg viewBox="0 0 70 68" className="arc-hand" aria-hidden="true" stroke="#502038" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
  <path fill={move===4?'#c795dd':'#fff0c7'} d={shapes[Math.min(move,3)]}/>
  <path fill="none" d={move===0?'M10 31Q27 22 38 36L30 41L20 39M28 16L26 23M41 15L38 25M55 19L51 29':move===2?'M19 34Q35 29 39 40L23 45M47 34L44 44':move===4?'M25 40L36 34L47 40':'M19 34Q34 34 35 50M36 35L48 32'}/>
 </svg>
}
export function Bag({i}:{i:number}){
 return <svg viewBox="0 0 80 72" aria-hidden="true" className="arc-bag" stroke="#55223a" strokeWidth="3.2" strokeLinejoin="round">
  <path fill={['#ff7871','#ffc640','#8cddc1','#b698ef','#73bafc'][i]} d="M6 56L32 8L48 7L74 48L53 65L19 63Z"/>
  <path fill="#752a402b" d="M48 8L53 64L73 48Z"/><path d="M12 55L48 59L44 12" strokeDasharray="4 4" strokeWidth="2" fill="none"/>
  <path fill="#fff3cf" strokeWidth="1.5" d="M32 24L35 32L43 35L36 39L33 48L29 39L21 36L29 33Z"/>
 </svg>
}
export function GameArt({mode}:{mode:Mode}){
 if(mode==='rps'||mode==='lat')return <div className="arc-art"><Hand move={mode==='rps'?2:3}/><Hand move={mode==='rps'?0:4}/></div>;
 if(mode==='stones')return <div className="arc-art"><Bag i={2}/><Bag i={0}/></div>;
 if(mode==='clap')return <div className="arc-art"><Actor kind="mimi" pose="attack"/></div>;
 if(mode==='poker')return <div className="arc-art"><i>A♠</i><i>K♥</i></div>;
 return <div className="arc-art"><span className="arc-dial"><Icon name="star"/></span></div>
}
export type Setup={mode:Mode;limit:number;double:boolean};
export function Library({w,count,setup,save,locked=false}:{w:Copy;count:number;setup:Setup;save:(s:Setup)=>void;locked?:boolean}){
 const [config,set]=useState(setup);
 const {mode,limit,double}=config;
 return <div className="arc-library arc-paper">
  <h2>{w.pick}</h2>
  <div className="arc-tiles">{([...games,'random'] as Mode[]).map(m=>{
   const disabled=m!=='random'&&!available(count).includes(m);
   return <button key={m} disabled={disabled} aria-pressed={mode===m} onClick={()=>set({...config,mode:m})}>
    <GameArt mode={m}/><span>{w.names[m]}</span>{disabled&&<small>{w.need}</small>}
   </button>
  })}</div>
  <p>{w.tips[mode]}</p>
  <div className="arc-config">
   <div className="arc-switch"><b>{w.rounds}</b>{[3,5,10,0].map(n=><button key={n} disabled={locked} aria-pressed={limit===n} onClick={()=>set({...config,limit:n,double:n?double:false})}>{n||'∞'}</button>)}</div>
   <button className="arc-double" aria-pressed={double} disabled={locked||!limit} onClick={()=>set({...config,double:!double})}>{w.final}</button>
  </div>
  <small>{w.payout} · {awards[count]?.join(' / ')}</small>
  <button className="tp-btn yellow" onClick={()=>save(config)}><Icon name="tick"/>{w.names[mode]}</button>
 </div>
}
