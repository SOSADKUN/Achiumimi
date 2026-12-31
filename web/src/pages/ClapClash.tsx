import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react';
import {botAction,resolveTurn,type Action,type Fighter,type Character,type Resolution} from '../tinyparty/game';
import {Actor,cast,characters,exclusive,skins,type Skin,type Pose} from '../tinyparty/Actor';
import {Chair,Icon,Table,type Theme} from '../tinyparty/Scene';
import type {Words} from '../tinyparty/words';
import {Library,type Setup} from '../tinyparty/Arcade';
import {spin,standings,type Game,type Standing,type Totals} from '../tinyparty/party';
import {art,Arrival,Lobby,Spinner,Briefing,useAfter} from '../tinyparty/Stage';
import {Board,MiniGame} from '../tinyparty/MiniGames';
import type {Copy} from '../tinyparty/partyWords';

type Props={initial:Setup;w:Copy;reward:()=>void;skinsBySeat?:Record<number,Skin>;theme:Theme;pax:number;character:Character;nickname:string;t:Words;code:string;onExit:()=>void;copy:React.ReactNode;fx:(tone:number)=>void};
type Phase='arrival'|'guide'|'winner'|'lobby'|'intro'|'choose'|'reveal'|'finished'|'library'|'wheel'|'mini';
type Move=Action['type'];
const moves:Move[]=['charge','attack','block'];
function roster({pax,character,nickname,t}:Props):Fighter[]{
 const pool=characters.filter(c=>c!==character&&!exclusive(c)).sort((a,b)=>Number(b==='mimi')-Number(a==='mimi'));
 return Array.from({length:pax},(_,id)=>{
  const kind=id?pool[(id-1)%pool.length]:character;
  const suffix=id>pool.length?' '+Math.ceil(id/pool.length):'';
  return {id,name:id?cast[kind].name+suffix:nickname.trim()||t.you,character:kind,hp:3,charges:0};
 });
}
function Stats({fighter:f}:{fighter:Fighter}){
 return <span className="tp-stats" aria-label={f.hp+' HP, '+f.charges}>
  {[1,2,3].map(n=><span key={n} className={f.hp<n?'lost':''}><Icon name="heart"/></span>)}
  <Icon name="bolt"/>{f.charges}
 </span>
}

function Controls({skin,choice,choose,players,t,ready,seconds,expanded,expand}:{skin:Skin;choice:Action;choose:(a:Action)=>void;players:Fighter[];t:Words;ready:()=>void;seconds:number;expanded:boolean;expand:(open:boolean)=>void}){
 const Gesture=skins[skin].Hands;
 const me=players[0], mode=choice.type;
 const level=choice.type==='charge'?1:choice.level;
 const target=choice.type==='attack'?choice.target:players.find(p=>p.id&&p.hp)?.id;
 function pick(type:Move,n:number){
  if(type==='attack'&&target) choose({type,level:n,target});
  else if(type==='block') choose({type,level:n});
  else choose({type:'charge'});
 }
 return <>
  <div className="tp-tray">
   {mode!=='charge'&&expanded&&<div className="tp-levels">
    {Array.from({length:mode==='attack'?5:4},(_,i)=>i+1).map(n=>
     <button key={n} aria-label={t[mode]+' '+n} aria-pressed={n===level} disabled={mode==='attack'&&n>me.charges} onClick={()=>pick(mode,n)}>
      <Gesture kind={me.character} pose={mode} level={n}/><b>{n}{mode==='attack'&&<Icon name="bolt"/>}</b>
     </button>)}
   </div>}
   <div className="tp-cards">
    {moves.map(m=>{
     const selected=m===mode;
     return <button key={m} className={'tp-card card-'+m} aria-pressed={selected} aria-expanded={m==='charge'?undefined:selected&&expanded} disabled={m==='attack'&&!me.charges} onClick={()=>{
      expand(m!=='charge'&&(!selected||!expanded));pick(m,selected?level:1)
     }}>
      <b>{t[m]}{m!=='charge'&&selected&&!expanded?' '+level:''}</b>
     </button>
    })}
   </div>
  </div>
  <button className="tp-btn mint tp-lock" disabled={seconds<=3} onClick={ready}><Icon name="tick"/>{t.ready}</button>
 </>
}

// Read actual seat positions so the trails also line up after portrait reflow.
function Impacts({result,t}:{result:Resolution;t:Words}){
 const ref=useRef<SVGSVGElement>(null);
 const [points,setPoints]=useState<Record<number,number[]>>({});
 useLayoutEffect(()=>{
  const root=ref.current!.parentElement!;
  const observer=new ResizeObserver(()=>{
   const rect=root.getBoundingClientRect(),coords:Record<number,number[]>={};
   root.querySelectorAll<HTMLElement>('[data-seat]').forEach(node=>{
    const r=node.getBoundingClientRect();
    coords[Number(node.dataset.seat)]=[r.left+r.width/2-rect.left,r.top+r.height*.6-rect.top];
   });
   setPoints(coords);
  });
  observer.observe(root);return()=>observer.disconnect();
 },[]);
 return <svg className="tp-rays" ref={ref} aria-hidden="true">
 {result.fighters.map(({id})=>{
  const a=result.actions[id];if(a?.type!=='attack'||!points[id]||!points[a.target])return null;
  const [x,y]=points[id],[u,v]=points[a.target];
  const path='M'+x+' '+y+' Q'+(x+u)/2+' '+((y+v)/2+65)+' '+u+' '+v;
  return <g key={id}><path d={path} pathLength="1" stroke="#583756" strokeWidth="15"/><path d={path} pathLength="1" stroke={result.blocked.includes(id)?'#89edff':'#ffdf6e'} strokeWidth="9"/>
   {result.blocked.includes(id)&&<text x={(x+u)/2} y={(y+v)/2+32}>{t.miss}</text>}</g>
 })}
 </svg>
}

export default function ClapClash(props:Props){
 const {t,w,theme,code,pax,fx,onExit}=props;
 const [players,setPlayers]=useState(()=>roster(props));
 const [empty,setEmpty]=useState<number[]>([]);
 const [phase,setPhase]=useState<Phase>('arrival');
 const [setup,configure]=useState<Setup>(()=>props.initial.mode==='lat'&&pax<3?{...props.initial,mode:'random'}:props.initial);
 const [game,select]=useState<Game>('clap');
 const [played,setPlayed]=useState(0);
 const [rows,setRows]=useState<Standing[]>([]);
 const [detail,setDetail]=useState<Totals>({});
 const [last,setLast]=useState<Game>();
 const eliminated=useRef<Totals>({});
 const settled=useRef(false);
 const [turn,setTurn]=useState(1), [seconds,setSeconds]=useState(15);
 const [choice,choose]=useState<Action>({type:'charge'});
 const [expanded,expand]=useState(false);
 const [result,setResult]=useState<Resolution|null>(null);
 const [impact,setImpact]=useState(false);
 const [count,countTo]=useState(3);
 const lobby=phase==='lobby', reveal=phase==='reveal', done=phase==='finished', choosing=phase==='choose';
 const [clapping,clap]=useState(false);
 const skin=props.skinsBySeat?.[0]??'original', Hands=skins[skin].Hands;
 const me=players[0];
 const active=players.filter(p=>!empty.includes(p.id));
 const seriesDone=played>0&&played===setup.limit;
 const locked=played>0&&!seriesDone;
 const totals=Object.fromEntries(rows.map(r=>[r.id,r.total]));
 const canPlay=active.length>=(setup.mode==='lat'?3:2);
 function finish(scores:Totals){
  if(settled.current)return;
  settled.current=true;
  const number=played+1;
  const ranking=standings(players.map(p=>p.id),scores,totals,number,setup.double&&setup.limit===number);
  setRows(ranking);setPlayed(number);setLast(game);
  setDetail(scores);
  setPhase('winner');props.reward();fx(120);
 }
 function play(){countTo(3);setPhase('intro')}
 function start(){
  if(!canPlay)return;
  if(seriesDone){setPlayed(0);setRows([])}
  const g=setup.mode==='random'?spin(active.length,last):setup.mode;
  settled.current=false;eliminated.current={};select(g);
  clap(false);setImpact(false);choose({type:'charge'});
  setPlayers(roster(props).filter(p=>!empty.includes(p.id)));
  setResult(null);setTurn(1);setPhase(setup.mode==='random'?'wheel':'guide');
 }
 function back(){if(seriesDone){setPlayed(0);setRows([])}clap(false);setResult(null);setPlayers(roster(props));setPhase('lobby');setImpact(false)}
 function next(spectating=false){
  setResult(null);setImpact(false);choose({type:'charge'});setSeconds(spectating?2:15);setPhase('choose');
 }
 useAfter(phase,phase==='arrival'?1500:phase==='wheel'?4200:phase==='winner'?2000:null,()=>{
  setPhase(phase==='arrival'?'lobby':phase==='wheel'?'guide':'finished');
 });
 useEffect(()=>{if(phase==='arrival')fx(120);if(phase==='intro')fx(count?370:800)},[phase,count,fx]);
 useAfter(count,phase==='intro'?(count?1000:550):null,()=>{
  if(count)countTo(count-1);
  else if(game==='clap')next();
  else setPhase('mini');
 });
 // Updating a selection must never restart the turn clock.
 useEffect(()=>{
  if(!choosing||seconds===0)return;
  const timer=setTimeout(()=>setSeconds(n=>n-1),1000);
  return()=>clearTimeout(timer);
 },[seconds,choosing]);
 useEffect(()=>{
  if(!choosing||seconds!==0)return;
  const actions:Record<number,Action>={0:choice};
  for(const bot of players.slice(1))if(bot.hp)actions[bot.id]=botAction(bot,players);
  setResult(resolveTurn(players,actions));setPhase('reveal');fx(650);
 },[choosing,seconds,players,choice,fx]);
 useEffect(()=>{
  if(!reveal||!result)return;
  const hit=setTimeout(()=>{setPlayers(result.fighters);setImpact(true);fx(result.damage[0]?125:490)},770);
  const prep=setTimeout(()=>{if(!result.winner){clap(true);fx(800)}},2350);
  const end=setTimeout(()=>{
   for(const p of result.fighters)if(!p.hp&&eliminated.current[p.id]===undefined)eliminated.current[p.id]=turn;
   if(result.winner)finish({...eliminated.current,[result.winner.id]:turn+1})
   else{clap(false);setTurn(n=>n+1);next(!result.fighters[0].hp)}
  },3000);
  return()=>{clearTimeout(hit);clearTimeout(prep);clearTimeout(end)};
 },[reveal,result,fx]);

 function seat(p:Fighter,index:number){
  const {id,name,character,hp}=p, local=id===0;
  const a=result?.actions[id];
  const damage=result?.damage[id]||0;
  const clink=result?.blocked.some(k=>{const shot=result.actions[k];return shot.type==='attack'&&shot.target===id});
  const targeted=choosing&&choice.type==='attack'&&choice.target===id;
  const aim=choosing&&choice.type==='attack'&&!!me.hp&&!local&&!!hp;
  let pose:Pose='idle';
  if(clapping&&hp)pose='clap';
  else if(reveal&&a)pose=impact&&damage?'hurt':impact&&clink?'clink':a.type;
  else if(!hp)pose='out';
  else if(local)pose=choice.type;
  const level=a&&a.type!=='charge'?a.level:local&&choice.type!=='charge'?choice.level:1;
  const offset=players.length===2?0:Math.abs(2*index-(players.length-2))/Math.max(1,players.length-2);
  const pov=local;
  return <div key={id} data-seat={id} style={{'--rise':offset*offset,'--delay':-id*.47+'s'} as CSSProperties}
    className={'tp-seat '+(local?'tp-local ':'')+(targeted?'tp-aim ':'')+(pov?'tp-pov pose-'+(clapping?'clap':pose):'')}>
   {pov?<> {hp>0&&<Hands pov kind={character} pose={clapping?'clap':pose==='hurt'&&a?a.type:pose} level={level}/>} </>:<><Chair theme={theme}/>
   <button className="tp-body" disabled={!aim} aria-label={name}
    onClick={()=>{if(aim)choose({...choice,target:id})}}>
    <Actor skin={props.skinsBySeat?.[id]} kind={character} pose={pose} level={level}/>
   </button></>}
   <div className="tp-nameplate"><b><span>{name}</span></b><Stats fighter={p}/></div>
   {reveal&&impact&&!clapping&&a&&(damage>0||clink||result?.gained.includes(id))&&
    <svg className="tp-impact" viewBox="0 0 160 100" aria-hidden="true" stroke="#462945" strokeWidth="3" strokeLinejoin="round">
     {damage>0&&<path fill="#ff8470" d="M80 1L90 29L117 7L111 36L150 33L119 55L147 83L104 71L98 98L77 79L51 98L52 76L13 87L37 57L10 34L47 37L45 10L67 26Z"/>}
     <path fill={clink?'#94f6ff':'#ffea69'} d="M17 2L21 15L32 19L21 23L17 37L13 23L2 19L13 15ZM134 10L139 21L150 23L140 28L138 39L132 29L121 27L131 22ZM142 60L147 74L159 78L147 82L143 96L139 82L127 78L139 74Z"/>
    </svg>}
   {reveal&&!clapping&&a&&<div className={'tp-burst burst-'+a.type} key={turn}>
    {impact&&damage>0?<b>{t.hit} −{damage}</b>:impact&&clink?<b>{t.stop}</b>:a.type==='charge'?<>{result?.gained.includes(id)?'+1':t.max}<Icon name="bolt"/></>:t[a.type]+' '+level}
    {impact&&damage>0&&clink&&<small>{t.stop}</small>}
   </div>}
   {!reveal&&!hp&&<span className="tp-out">{t.out}</span>}
   {targeted&&<span className="tp-out">{t.target}</span>}
  </div>
 }
 const roundProps={game,round:played+1,setup,fx,t,w};
 const top=players.find(p=>p.id===rows[0]?.id);
 if(phase==='arrival')return <Arrival player={me} seat={pax} skin={skin}/>;
 if(lobby)return <Lobby {...{players,empty,locked,totals,setup,code,played,skin,w,t,start,fx}}
  toggle={id=>setEmpty(ids=>ids.includes(id)?ids.filter(n=>n!==id):[...ids,id])} fill={()=>setEmpty([])}
  copy={props.copy} choose={()=>setPhase('library')} leave={onExit}/>;
 if(phase==='wheel')return <Spinner {...roundProps} players={players} skin={skin}/>;
 if(phase==='guide')return <Briefing {...roundProps} theme={theme} go={play}/>;
 if(phase==='intro')return <section className="rush rush-count">
  <div className="rush-rays"/><b>{w.names[game]} {setup.double&&played+1===setup.limit?'×2':''}</b>
  <strong key={count}>{count||'GO!'}</strong>
 </section>;
 if(phase==='winner')return !top||rows[1]?.rank===1?
  <section className="rush rush-count draw"><div className="rush-rays"/><strong>{w.tie}</strong></section>:
  <Arrival victory player={top} seat={top.id||pax} skin={top.id?'original':skin} winText={'+'+rows[0].delta+' '+w.points}/>;
 if(phase==='library'||phase==='mini'||done){
  return <div className={'tp-match arc-overlay phase-'+phase}>
   {phase==='mini'&&<div className="arc-stage-bg" style={{backgroundImage:'url('+art(game)+')'}}/>}
   <button className="tp-btn tp-leave" onClick={seriesDone?onExit:back}><Icon name="back"/>{seriesDone?t.leave:t.exit}</button>
   {phase==='library'&&<Library w={w} count={active.length} setup={setup} locked={locked} save={s=>{
    if(seriesDone){setPlayed(0);setRows([])}
    configure(s);back()
   }}/>}
   {phase==='mini'&&<MiniGame {...{w,game,players,skin,finish,fx}}/>}
   {done&&<>
    <Board w={w} players={players} skin={skin} rows={rows} game={game} detail={detail} round={played} setup={setup}
     again={start} pick={()=>{setPlayed(0);setRows([]);setPlayers(roster(props));setPhase('library')}}
     winText={rows[1]?.rank===1?w.tie:top?.id===0?t.won:top?.name+' '+t.win}/>
    <div className="tp-confetti" aria-hidden="true">{Array.from({length:36},(_,i)=><i key={i} style={{left:(i*37%100)+'%',animationDelay:-(i%13)*.22+'s'}}/>)}</div>
   </>}
  </div>
 }
 return <div className={'tp-match phase-'+phase+(choosing&&choice.type!=='charge'&&expanded?' expanded':'')+(players.length>5?' crowded':'')+(players.length>4?' many':'')}>
  <div className="tp-match-head">
   <b>Clap Clash</b><span>{t.round} {turn}</span>
  </div>
  <button className="tp-btn tp-leave" onClick={back}><Icon name="back"/>{t.exit}</button>
  <div className="tp-set">
   <div className="tp-rivals">
    {players.length>5&&<div className="tp-back-table"><Table theme={theme}/></div>}
    {players.slice(1).map(seat)}
   </div>
   {theme==='canteen'?<div className="tp-foreground"/>:<Table theme={theme}/>}
   {seat(me,0)}
   {reveal&&result&&<Impacts result={result} t={t}/>}
  </div>
  <div className="tp-focus" aria-live="polite">
   {choosing&&<div className={'tp-timer'+(seconds<=3?' urgent':'')} key={seconds}>{seconds}</div>}
   {reveal&&<strong className="tp-pop">{clapping?t.go:result?.suddenDeath&&impact?t.sudden:impact&&result?.damage[0]?t.hit:impact&&result?.blocked.some(k=>{const a=result.actions[k];return a.type==='attack'&&a.target===0})?t.stop:t.go}</strong>}
  </div>
  {choosing&&(me.hp?<Controls skin={skin} choice={choice} choose={choose} players={players} t={t} seconds={seconds} expanded={expanded} expand={expand} ready={()=>setSeconds(3)}/>:<b className="tp-watch">{t.watch}</b>)}
 </div>
}
