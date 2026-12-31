import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {Actor,type Skin} from './Actor';
import {Bag,Hand,gameReward,type Setup} from './Arcade';
import {Icon} from './Scene';
import {Hero,tone,useAfter} from './Stage';
import {deck,draw,evaluate,rankOf,suitOf,swapLimit,throws,type Game,type Standing,type Totals} from './party';
import type {Fighter} from './game';
import type {Copy} from './partyWords';

type TableProps={players:Fighter[];w:Copy;skin:Skin;finish:(scores:Totals)=>void;fx:(n:number)=>void};
type Props=TableProps&{game:Game};
const seatScores=(players:Fighter[],values:number[])=>Object.fromEntries(players.map((p,i)=>[p.id,values[i]]));
function Avatar({p,skin}:{p:Fighter;skin:Skin}){
 return <div className="arc-avatar"><Actor kind={p.character} skin={p.id===0?skin:'original'}/></div>
}
function Card({value}:{value:number}){
 const suit=suitOf(value);
 return <span className={'arc-playing-card suit-'+suit}>{'23456789TJQKA'[rankOf(value)-2].replace('T','10')}<i>{'♠♥♦♣'[suit]}</i></span>
}
function Poker({players,skin,w,finish,fx}:TableProps){
 const [cards]=useState(()=>deck());
 const [selected,set]=useState<number[]>([]);
 const [hands,reveal]=useState<number[][]|null>(null);
 useAfter('poker',hands?3000:null,()=>{if(hands)finish(seatScores(players,hands.map(h=>evaluate(h).score)))});
 const limit=swapLimit(players.length);
 const hand=cards.slice(0,5);
 return hands?<div className="arc-poker-results">
  {players.map((p,i)=><div className="arc-poker-row" key={p.id}>
   <Avatar p={p} skin={skin}/><b>{p.name}</b>
   <div>{hands[i].map(c=><Card key={c} value={c}/>)}</div>
   <span>{w.hand[evaluate(hands[i]).category]}</span>
  </div>)}
 </div>:<>
  <p>{w.tips.poker}</p>
  <div className="arc-opponents">{players.slice(1).map(p=><div key={p.id}><Avatar p={p} skin={skin}/><b>{p.name}</b><i>?</i></div>)}</div>
  <div className="arc-hand-cards">
   {hand.map((value,i)=>{
    const on=selected.includes(i);
    return <button key={value} aria-pressed={on} disabled={!on&&selected.length===limit} onClick={()=>set(on?selected.filter(j=>j!==i):[...selected,i])}><Card value={value}/></button>
   })}
  </div>
  <b>{w.hand[evaluate(hand).category]} · {w.swap} {selected.length}/{limit}</b>
  <button className="tp-btn yellow" onClick={()=>{reveal(draw(cards,players.length,selected));fx(710)}}>{selected.length?w.swap:w.hold}</button>
 </>;
}

function ShowHands({game,w,players,skin,finish,fx}:Props){
 const lat=game==='lat',limit=lat?5:3;
 const [turn,setTurn]=useState(1);
 const [moves,setMoves]=useState<number[]>([]);
 const [scores,setScores]=useState(()=>players.map(()=>0));
 const results=throws(moves,lat);
 useAfter(turn,moves.length?1400:null,()=>{
  if(turn===limit)finish(seatScores(players,scores));
  else{setTurn(turn+1);setMoves([])}
 });
 function choose(move:number){
  const played=players.map(p=>p.id?Math.floor(Math.random()*(lat?2:3)):move);
  const gains=throws(played,lat);
  setMoves(played);setScores(scores.map((s,i)=>s+gains[i]));fx(gains[0]?720:250);
 }
 return <>
  <p>{turn} / {limit} · {w.tips[game]}</p>
  <div className="arc-throws">
   {players.map((p,i)=><div key={p.id}>
    <Avatar p={p} skin={skin}/><b>{p.name}</b>
    {moves.length?<Hand move={moves[i]+(lat?3:0)}/>:<strong>?</strong>}
    <span>{scores[i]} {results[i]>0&&<em>+{results[i]}</em>}</span>
   </div>)}
  </div>
  {!moves.length&&<div className="arc-choices">{(lat?[3,4]:[0,1,2]).map((m,i)=><button key={m} onClick={()=>choose(i)}><Hand move={m}/>{w.moves[m]}</button>)}</div>}
 </>
}

// Each toss has one deadline. Picking up bags never resets it.
function Stones({players,skin,w,finish,fx}:TableProps){
 const [attempt,setAttempt]=useState(0);
 const [scores,setScores]=useState(()=>players.map(()=>0));
 const [bags,setBags]=useState<number[]>([]);
 const [status,setStatus]=useState<'idle'|'air'|'caught'|'missed'>('idle');
 const deadline=useRef(0),timer=useRef(0);
 const target=[1,2,2,3,4][attempt]??0;
 const duration=2400+target*300;
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 useAfter(attempt,attempt===5?1300:null,()=>finish(seatScores(players,scores)));
 function end(ok:boolean){
  if(!deadline.current)return;
  deadline.current=0;clearTimeout(timer.current);
  setScores(scores.map((s,i)=>s+((i===0?ok:Math.random()<.9-target*.105)?target:0)));
  setStatus(ok?'caught':'missed');setAttempt(attempt+1);fx(ok?790:190);
 }
 function toss(){
  const ids=[1,2,3,4],picks=[];
  for(let i=0;i<target;i++)picks.push(ids.splice(Math.floor(Math.random()*ids.length),1)[0]);
  setBags(picks);setStatus('air');deadline.current=performance.now()+duration;
  timer.current=window.setTimeout(()=>end(false),duration);
 }
 return <>
  <p>{w.tips.stones}</p>
  <div className="arc-stone-scores">{players.map((p,i)=><div key={p.id}><Avatar p={p} skin={skin}/><b>{p.name}</b> {scores[i]}</div>)}</div>
  <div className="arc-stones" style={{'--flight':duration+'ms'} as CSSProperties}>
   {status==='air'?<>
    <div className="arc-timebar"/>
    <button className="arc-red" disabled={!!bags.length} onClick={()=>end(performance.now()<deadline.current)}><Bag i={0}/>{w.catch}</button>
    <div className="arc-ground">{[1,2,3,4].map(i=><button key={i} disabled={!bags.includes(i)} onClick={()=>setBags(bags.filter(b=>b!==i))}>
     <Bag i={i}/>{bags.includes(i)&&<strong>{bags.indexOf(i)+1}</strong>}
    </button>)}</div>
   </>:<>
    <div className="arc-still-bags">{[3,1,0,4,2].map(i=><Bag key={i} i={i}/>)}</div>
    {status!=='idle'&&<strong>{w[status]}</strong>}
    {attempt<5&&<button className="tp-btn yellow" onClick={toss}>{w.toss+' '+(attempt+1)+' / 5'}</button>}
   </>}
  </div>
 </>
}

export function MiniGame(props:Props){
 const {game,w}=props;
 return <section className={'arc-paper arc-game game-'+game}>
  <h2>{w.names[game]}</h2>
  {game==='poker'?<Poker {...props}/>:game==='stones'?<Stones {...props}/>:<ShowHands {...props}/>}
 </section>
}

export function Board({w,rows,players,skin,round,setup,again,pick,game,detail,winText}:{
 w:Copy;rows:Standing[];players:Fighter[];skin:Skin;round:number;setup:Setup;again:()=>void;pick:()=>void;game:Game;detail:Totals;winText:string
}){
 const final=round===setup.limit;
 const [overall,show]=useState(final);
 const [remaining,tick]=useState(8);
 useAfter(remaining,final?null:1000,()=>remaining<=1?again():tick(n=>n-1));
 const [manual,setManual]=useState(false);
 useAfter('overall',final||manual?null:3200,()=>show(true));
 function view(value:boolean){setManual(true);show(value)}
 const sorted=overall?[...rows].sort((a,b)=>b.total-a.total):rows;
 const find=(id:number)=>players.find(p=>p.id===id)!;
 const leaders=sorted.filter(r=>overall?r.total===sorted[0].total:r.rank===1);
 const leader=find(leaders[0].id);
 const tie=leaders.length>1;
 const heading=overall?(final?w.champion:w.overall)+' · '+(tie?w.tie:leader.name):winText;
 return <section className={'rush-board'+(final?' final':'')} style={tie?{'--tone':'#00c7f2'} as CSSProperties:tone(leader.character)}>
  <div className="rush-winner" aria-hidden="true" key={tie?'tie':leader.id}>
   {tie?<b>{w.tie}</b>:<Hero kind={leader.character} skin={!leader.id?skin:'original'}/>}
   <strong>{tie?w.results:leader.name}</strong>
  </div>
  <div className="arc-paper arc-board">
  <h2 className="tp-pop">{overall&&final&&<Icon name="crown"/>}{heading}</h2>
  <div className="arc-switch">
   <button aria-pressed={!overall} onClick={()=>view(false)}>{w.results} {round}{setup.limit?'/'+setup.limit:''}{final&&setup.double?' ×2':''}</button>
   <button aria-pressed={overall} onClick={()=>view(true)}>{w.overall}</button>
  </div>
  <div className="arc-ledger">
   <div className="arc-header"><span>{w.rank}</span><span>{game==='poker'?'Poker':game==='rps'?w.wins:game==='clap'?'':w.points}</span><span>+/−</span><span>{w.total}</span></div>
   {sorted.map(row=>{
    const p=find(row.id),rank=overall?sorted.findIndex(r=>r.total===row.total)+1:row.rank;
    return <div key={p.id} className={rank===1?'arc-leader':''}>
     <strong>#{rank}</strong><Avatar p={p} skin={skin}/><b>{p.name}</b><small>{game==='poker'?w.hand[Math.floor(detail[p.id]/15**5)]:game==='clap'?'':detail[p.id]}</small>
     <em className={row.delta>=0?'credit':'debit'}>{row.delta>0?'+':''}{row.delta}</em>
     <strong><Balance row={row}/></strong>
    </div>
   })}
  </div>
  <div className="arc-stars"><Icon name="star"/>+{gameReward} {w.bonus}</div>
  <footer>{final?<><button className="tp-btn" onClick={pick}>{w.settings}</button>
   <button className="tp-btn yellow" onClick={again}>{w.rematch}</button></>:
   <b className="rush-next">{remaining<=3?w.upNext:w.names[setup.mode]}　{remaining} »</b>}</footer>
  </div>
 </section>
}

function Balance({row}:{row:Standing}){
 const node=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
  const el=node.current;
  if(!el||!row.delta||el.closest('.tp-still'))return;
  const start=performance.now();
  let frame=0;
  function tick(now:number){
   const remaining=Math.max(0,1-(now-start)/800);
   if(el)el.textContent=Math.round(row.total-row.delta*remaining**2).toLocaleString('en');
   if(remaining)frame=requestAnimationFrame(tick);
  }
  tick(start);
  return()=>cancelAnimationFrame(frame);
 },[row]);
 return <span ref={node}>{row.total.toLocaleString('en')}</span>;
}
