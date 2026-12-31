import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import {Actor,cast,type Skin} from './Actor';
import {Bag,Hand,type Setup} from './Arcade';
import {Icon,type Theme} from './Scene';
import type {Character,Fighter} from './game';
import {available,entryPoints,type Game,type Totals} from './party';
import type {Words} from './words';
import type {Copy} from './partyWords';

export const palette={muaji:'#ffca00',mimi:'#ff3425',kai:'#00c6f2',lulu:'#9846ea',kopi:'#ff763d',kaya:'#ace833'};
export const art=(key:string)=>'/tinyparty/stage-'+key+'.webp';
export const tone=(kind:Character)=>({'--tone':palette[kind]} as CSSProperties);
type Cue=(pitch:number)=>void;

// Visual rerenders (e.g. switching language) must not restart a running deadline.
export function useAfter(key:string|number,delay:number|null,callback:()=>void){
 const current=useRef(callback);
 useLayoutEffect(()=>{current.current=callback});
 useEffect(()=>{
  if(delay===null)return;
  const id=window.setTimeout(()=>current.current(),delay);
  return ()=>clearTimeout(id);
 },[key,delay]);
}
function Brand(){return <div className="rush-logo">TinyParty<span>.</span></div>}
export function Hero({kind,skin='original'}:{kind:Character;skin?:Skin}){
 return skin==='festival'?<Actor kind={kind} skin={skin}/>:<img draggable={false} alt="" src={art(kind)}/>;
}

export function Arrival({player,seat,skin,victory,winText}:{player:Fighter;seat:number;skin:Skin;victory?:boolean;winText?:string}){
 const kind=player.character;
 return <section role="status" className={'rush rush-entry'+(victory?' champion':'')} style={tone(kind)}>
  <Brand/>
  <div className="rush-eye"><img alt="" src={art(kind)} className={'eye-'+kind}/></div>
  <div className="rush-hero"><Hero kind={kind} skin={skin}/></div>
  <div className="rush-entry-text">
   <strong>{victory?'WIN!':'JOIN!!!'}</strong>
   <span>P{seat}　{player.name}</span><b>{winText||cast[kind].name}</b>
  </div>
  <div className="rush-streaks"/>
 </section>
}

type LobbyProps={players:Fighter[];empty:number[];toggle:(id:number)=>void;fill:()=>void;locked:boolean;totals:Totals;setup:Setup;code:string;played:number;skin:Skin;copy:ReactNode;w:Copy;t:Words;choose:()=>void;leave:()=>void;start:()=>void;fx:Cue};
export function Lobby({players,empty,toggle,fill,locked,totals,setup,code,played,skin,copy,w,t,choose,leave,start,fx}:LobbyProps){
 const [ready,setReady]=useState(false),[bots,setBots]=useState(0);
 const [react,tap]=useState<number|null>(null);
 const count=players.length;
 const seats=[...players.slice(1),players[0]];
 const present=seats.filter(p=>!empty.includes(p.id));
 const confirmed=(id:number)=>id===0?ready:id<=bots;
 const n=present.filter(p=>confirmed(p.id)).length;
 const everyone=ready&&n===count;
 useAfter(react??-1,react===null?null:850,()=>tap(null));
 useEffect(()=>{
  const timers=Array.from({length:count-1},(_,i)=>setTimeout(()=>{setBots(i+1);fx(370)},460+i*Math.min(480,2200/(count-1))));
  return()=>timers.forEach(clearTimeout);
 },[count,fx]);
 useAfter('ready',everyone?1050:null,start);
 useEffect(()=>{if(everyone)fx(120)},[everyone,fx]);
 return <section className={'rush rush-room size-'+count+(everyone?' full':'')} style={{'--pax':count} as CSSProperties}>
  <div className="rush-bar">
   <button aria-label={t.leave} onClick={leave}><Icon name="back"/><Brand/></button>
   <div className="rush-code">{t.room} #{code.replace(/^room-/i,'').toUpperCase()} {copy}</div>
   <strong aria-live="polite">{n}/{count} {t.ready}</strong>
  </div>
  <div className="rush-panels">{seats.map((p,i)=>{
   const vacant=empty.includes(p.id),local=p.id===0;
   return <article data-seat={p.id} key={p.id} style={{...tone(p.character),'--i':i} as CSSProperties} className={'rush-panel'+(vacant?' vacant':'')}>
    <div className="rush-panel-content">
     <span className="rush-px">P{i+1} {local?<Icon name="crown"/>:!vacant&&<small>{t.bot}</small>}</span>
     {!local&&!locked&&!ready&&!vacant&&<button className="rush-remove" onClick={()=>toggle(p.id)} aria-label={t.remove+' '+p.name}><Icon name="minus"/></button>}
     <button className="rush-face" disabled={everyone} aria-label={vacant?t.add:p.name} onClick={()=>vacant?toggle(p.id):tap(p.id)}>
      <Actor kind={p.character} skin={local?skin:'original'} pose={react===p.id?'joy':p.character==='mimi'?'attack':'idle'}/>
     </button>
     {vacant?<button className="rush-join" onClick={()=>toggle(p.id)}>+ JOIN?</button>:<div className="rush-info">
      {confirmed(p.id)?<strong className="rush-stamp">{t.ready}</strong>:local&&<span className="rush-you">{t.you}</span>}
      <b>{p.name===t.you?cast[p.character].name:p.name}</b>
      <small><Icon name="star"/> {(totals[p.id]??entryPoints).toLocaleString('en')}</small>
     </div>}
    </div>
   </article>
  })}</div>
  <div className="rush-console">
   <button className="rush-mode" aria-label={w.pick} disabled={ready} onClick={choose}>{w.names[setup.mode]} <Icon name="next"/></button>
   {empty.length?<button className="rush-ready" onClick={fill}>{t.fill} »</button>:
   <button className="rush-ready" aria-pressed={ready} disabled={everyone} onClick={()=>{fx(145);setReady(!ready)}}>{ready?w.wait:t.ready+'! »'}</button>}
   <span>{t.round} {played+1}/{setup.limit||'∞'}</span>
  </div>
  {everyone&&<div className="rush-all"><strong>LET’S GET LOUD!</strong></div>}
 </section>
}

function ArtMark({index}:{index:number}){
 if(index===1)return <div className="rush-aces"><i>A♠</i><i>♥</i></div>;
 if(index===2)return <Hand move={2}/>;
 if(index===3)return <div className="rush-bags"><Bag i={0}/><Bag i={1}/><Bag i={4}/></div>;
 if(index===4)return <div className="rush-palms"><Hand move={4}/><Hand move={3}/></div>;
 return <svg viewBox="0 0 120 84" className="rush-fingers" stroke="#161419" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" fill="#fff0c8" aria-hidden="true">
  {index===0?<><path d="M55 70L43 30Q39 15 49 19L58 33L80 7Q88 1 90 12L101 16L108 23L112 31L78 76Z"/>
  <path d="M18 61L30 47L31 22Q34 14 40 21L42 34L68 4Q76 -1 76 9L74 15L78 10Q88 5 86 18L90 16Q100 15 95 25L89 34Q104 23 102 35L70 69Q65 74 52 77L42 82Z"/>
  <path d="M74 15L53 38M86 18L61 44M89 34L69 50M15 9L23 18M4 22L16 27M4 40L16 38" fill="none"/></>:
  index===5?<path d="M5 72L23 45L26 11Q33 -4 41 12L44 31L103 24C120 22 119 42 105 42L77 45Q89 57 76 61Q78 80 47 79L30 81ZM76 45L55 47M76 61L56 61"/>:
  <><path d="M10 78L69 36Q66 22 81 21Q95 1 110 16Q123 23 113 41Q104 51 90 50L44 82Z"/>
   <path d="M107 80L52 37Q56 16 38 18Q27 1 14 12Q-5 17 7 38Q12 50 30 50L76 82Z"/>
   <path d="M15 12L27 24M12 26L21 34M38 18L40 26M109 17L99 29M110 32L103 39" fill="none"/></>}
 </svg>
}
function LessonArt({game,i}:{game:Game;i:number}){
 if(game==='clap')return <ArtMark index={[0,5,6][i]}/>;
 if(game==='rps')return <Hand move={i}/>;
 if(game==='lat')return i===2?<ArtMark index={4}/>:<Hand move={3+i}/>;
 if(game==='poker')return i===2?<Icon name="crown"/>:i===1?<div className="rush-swap">⇄</div>:<ArtMark index={1}/>;
 return i===1?<ArtMark index={3}/>:<div className="rush-toss"><Bag i={0}/>{i===0?'↑':'↓'}</div>;
}
const title={clap:'Clap Clash',poker:'Poker',rps:'RPS',stones:'Batu Seremban',lat:'Lat Tali Lat'};
const colors={clap:'#fa3225',poker:'#ffce07',rps:'#06c6ed',stones:'#9534e9',lat:'#b9e608'};
type RoundProps={game:Game;round:number;setup:Setup;fx:Cue;t:Words;w:Copy};
function Round({round,t,setup}:RoundProps){
 return <strong className="rush-round">{t.round} {round}/{setup.limit||'∞'}{round===setup.limit&&setup.double?' ×2':''}</strong>
}
export function Spinner(props:RoundProps&{players:Fighter[];skin:Skin}){
 const {game,players,fx,skin}=props;
 const pool=available(players.length),span=360/pool.length;
 const angle=1800-pool.indexOf(game)*span;
 const [stop,setStop]=useState(false);
 useAfter('stop',3510,()=>{setStop(true);fx(122)});
 useEffect(()=>{
  const timers=Array.from({length:pool.length*5},(_,i)=>setTimeout(()=>fx(970-i*10),Math.round(3510*(1-Math.pow(1-i/(pool.length*5),.39)))));
  return()=>timers.forEach(clearTimeout);
 },[pool.length,fx]);
 const byCorner=[...players.slice(1,4),players[0]];
 return <section className={'rush rush-spin crowd-'+byCorner.length+(stop?' stopped':'')}>
  <Brand/><Round {...props}/>
  <div className="rush-rays"/>
  {byCorner.map((p,i)=><div key={p.id} className={'rush-corner slot-'+i}>
   <Actor kind={p.character} skin={!p.id?skin:'original'} pose={p.character==='mimi'?'attack':p.character==='kai'?'joy':'idle'}/>
  </div>)}
  <div className="rush-wheel">
   <div className="rush-disk" style={{background:'conic-gradient(from -'+span/2+'deg,'+pool.map((g,i)=>colors[g]+' '+span*i+'deg '+span*(i+1)+'deg').join(',')+')',transform:'rotate('+angle+'deg)'}}>
    {pool.map((g,i)=><div key={g} className={'rush-slice slice-'+g+(g===game?' selected':'')} style={{transform:'rotate('+i*span+'deg)'}}>
     <div className="rush-label" style={{rotate:(pool.indexOf(game)-i)*span+'deg'}}><ArtMark index={i}/><b>{title[g]}</b></div>
     <i style={{rotate:span/2+'deg'}}/>
    </div>)}
    <div className="rush-hub"><Icon name="star"/></div>
   </div>
   <div className="rush-pin"/>
  </div>
 </section>
}

export function Briefing(props:RoundProps&{theme:Theme;go:()=>void}){
 const {game,theme,w,t,go,fx}=props;
 const [left,count]=useState(10);
 useAfter('lesson',10000,go);
 useAfter(left,left>1?1000:null,()=>count(n=>n-1));
 useEffect(()=>{fx(145)},[fx]);
 const copy=game==='clap'?[[t.charge,w.energy],[t.attack,w.aim],[t.block,w.match]]:w.steps[game];
 const pair={clap:['duel-cat','duel-ham'],poker:['kopi','lulu'],rps:['mimi','kai'],lat:['muaji','kai'],stones:['kaya','lulu']}[game];
 return <section className={'rush rush-guide for-'+game}>
  <Brand/><Round {...props}/>
  <div className="rush-clock" aria-live="off">{left}</div>
  <div className="rush-duel" style={{backgroundImage:'url('+(game==='clap'?'/tinyparty/'+theme+'.webp':art(game))+')'}}>
   {pair.map(k=><img key={k} src={art(k)} alt=""/>)}
   <h1>{game==='clap'?'Clap':game==='rps'?'Rock Paper':title[game].split(' ')[0]}<br/>{game==='clap'?'Clash':game==='rps'?'Scissors':title[game].split(' ').slice(1).join(' ')}</h1>
  </div>
  <div className="rush-lessons">
   {copy.map(([label,desc],i)=><div key={i}>
    <div className="rush-example"><LessonArt game={game} i={i}/></div>
    <strong>{label}</strong><span>{desc}</span>
   </div>)}
  </div>
  <div className="rush-progress" style={{width:left*10+'%'}}/>
  <button onClick={go} className="rush-skip">{w.skip} »</button>
 </section>
}
