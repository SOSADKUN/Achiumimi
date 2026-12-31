import {useCallback,useEffect,useRef,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {useLanguage} from '../contexts/LanguageContext';
import {Actor,characters,exclusive,cast,Gesture,type Pose} from '../tinyparty/Actor';
import {World,Chair,Icon,Table,themes,type Theme} from '../tinyparty/Scene';
import {words,type Words} from '../tinyparty/words';
import type {Character} from '../tinyparty/game';
import ClapClash from './ClapClash';
import {Poster} from '../tinyparty/Poster';
import './TinyParty.css';
import {partyWords} from '../tinyparty/partyWords';
import {GameArt,Library,Shop,useWardrobe,type Setup} from '../tinyparty/Arcade';
import {games,type Game} from '../tinyparty/party';
import {art,Hero,tone} from '../tinyparty/Stage';

type Screen='title'|'maps'|'invite'|'link'|'rules'|'shop'|'library'|'cast'|'match';
type Room={id:string;theme:Theme;pax:number};
function parseRoom(value:string):Room|null{
 const match=value.trim().match(/#(room-[a-z0-9]+)\/(canteen|cloud|garden|sunset)\/([2-8])\/?$/i);
 return match?{id:match[1].toLowerCase(),theme:match[2].toLowerCase() as Theme,pax:Number(match[3])}:null;
}
function path(room:Room){return '/TinyParty/#'+room.id+'/'+room.theme+'/'+room.pax+'/'}

function Picker({t,confirm,store}:{store:ReturnType<typeof useWardrobe>;t:Words;confirm:(c:Character,name:string)=>void}){
 const unlocked=characters.filter(c=>!exclusive(c)||store.closet.owned.includes(c));
 const [kind,set]=useState<Character>(store.closet.favorite),[pose,show]=useState<Pose>('idle');
 const [nickname,type]=useState(''),[replay,bump]=useState(0);
 const previews=['idle','charge','attack','block','joy'] as const;
 function preview(p:Pose){show(p);bump(v=>v+1)}
 function pick(c:Character){set(c);preview('idle')}
 function cycle(delta:number){pick(unlocked[(unlocked.indexOf(kind)+delta+unlocked.length)%unlocked.length])}
 return <form className="tp-picker" style={tone(kind)} onSubmit={e=>{e.preventDefault();confirm(kind,nickname.trim()||cast[kind].name)}}>
  <h1>{t.choose}</h1>
  <div className="tp-showcase">
   <button className="tp-btn round" type="button" aria-label={t.back} onClick={()=>cycle(-1)}><Icon name="back"/></button>
   <button type="button" className="tp-model" aria-label={cast[kind].name+'!'} onClick={()=>preview(pose==='joy'?'smug':'joy')}>
    <div className="rush-show" key={kind+replay}>{pose==='idle'?<Hero kind={kind} skin={store.closet.equipped[kind]}/>:<Actor kind={kind} skin={store.closet.equipped[kind]} pose={pose}/>}</div>
   </button>
   <button className="tp-btn round" type="button" aria-label={t.choose} onClick={()=>cycle(1)}><Icon name="next"/></button>
  </div>
  <div className="tp-bio"><b>{cast[kind].name}</b> {t[kind]}</div>
  <div className="tp-previews">{previews.map(p=><button key={p} type="button" aria-pressed={pose===p} onClick={()=>preview(p)}>{t[p]}</button>)}</div>
  <div className="tp-portraits">{unlocked.map(c=><button key={c} type="button" aria-label={cast[c].name} aria-pressed={c===kind} onClick={()=>pick(c)}><Actor kind={c} skin={store.closet.equipped[c]}/></button>)}</div>
  <div className="tp-join"><input value={nickname} aria-label={t.name} placeholder={t.name} maxLength={18} onChange={e=>type(e.target.value)}/><button className="tp-btn yellow">JOIN! <Icon name="next"/></button></div>
 </form>
}

export default function TinyParty(){
 const {language,setLanguage,t:translate}=useLanguage(),t=words[language];
 const store=useWardrobe(),w=partyWords[language];
 const [setup,configure]=useState<Setup>({mode:'random',limit:5,double:false});
 const [guide,describe]=useState<Game>('clap');
 const location=useLocation(),navigate=useNavigate(),room=parseRoom(location.hash);
 const [screen,go]=useState<Screen>(room?'cast':'title');
 const [theme,map]=useState<Theme>('canteen'),[pax,count]=useState(4);
 const [buddy,setBuddy]=useState({character:'muaji' as Character,nickname:''});
 const [link,edit]=useState(''),[invalid,error]=useState(false),[copied,mark]=useState(false);
 const settings=useRef<HTMLDialogElement>(null);
 const [motion,animate]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [full,setFull]=useState(!!document.fullscreenElement),[sound,mute]=useState(true);
 const audio=useRef<AudioContext|null>(null),enabled=useRef(sound);
 const fx=useCallback((hz:number)=>{
  if(!enabled.current||!window.AudioContext)return;
  const ctx=audio.current??=new AudioContext();
  if(hz<=150){
   const n=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.27),ctx.sampleRate),data=n.getChannelData(0);
   for(let i=0;i<data.length;i++){
    const s=i/ctx.sampleRate;
    data[i]=(.28*Math.sin(6.283*s*(hz-160*s))+.17*(Math.random()-.5))*Math.exp(-16*s)
   }
   const source=ctx.createBufferSource();source.buffer=n;source.connect(ctx.destination);source.start();return;
  }
  if(hz===800){
   const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.085),ctx.sampleRate);
   const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++) samples[i]=(Math.random()-.5)*.22*Math.exp(-6*i/samples.length);
   for(const delay of [0,.31]){const clap=ctx.createBufferSource();clap.buffer=noise;clap.connect(ctx.destination);clap.start(ctx.currentTime+delay)}
   return;
  }
  const osc=ctx.createOscillator(),volume=ctx.createGain(),now=ctx.currentTime;
  osc.frequency.setValueAtTime(hz,now);osc.frequency.exponentialRampToValueAtTime(hz*.48,now+.11);
  volume.gain.setValueAtTime(.06,now);volume.gain.exponentialRampToValueAtTime(.0001,now+.15);
  osc.connect(volume).connect(ctx.destination);osc.start();osc.stop(now+.16);
 },[]);
 useEffect(()=>{
  function resize(){setFull(!!document.fullscreenElement)}
  document.addEventListener('fullscreenchange',resize);
  return()=>{document.removeEventListener('fullscreenchange',resize);void audio.current?.close();audio.current=null};
 },[]);
 useEffect(()=>{
  document.title='TinyParty · Achiumimi';
  for(const k of [...characters,'duel-cat','duel-ham','rps','lat','stones','poker']){const img=new Image();img.src=art(k)}
  for(const k of [...themes,...characters,'muaji-play','kopi-play','kaya-play']){const img=new Image();img.src='/tinyparty/'+k+'.webp'}
 },[language]);
 useEffect(()=>{
  go(parseRoom(location.hash)?location.state?.created?'invite':'cast':'title');
  mark(false);error(false)
 },[location.key,location.hash]);
 useEffect(()=>{
  if(!copied)return;
  const timer=setTimeout(()=>mark(false),1800);return()=>clearTimeout(timer);
 },[copied]);
 function leave(){navigate('/TinyParty',{replace:true})}
 const invite=room?window.location.origin+path(room):'';
 async function copy(){
  try{await navigator.clipboard.writeText(invite);mark(true)}
  catch{window.prompt(t.copy,invite)}
 }
 const copyButton=<button className="tp-btn blue" type="button" onClick={copy}><Icon name={copied?'tick':'copy'}/>{copied?t.copied:t.copy}</button>;
 const current=room?.theme??(screen==='maps'?theme:'canteen');
 return <div className={'tp screen-'+screen+' map-'+current+(motion?'':' tp-still')} onClickCapture={e=>{if((e.target as Element).closest('button'))fx(525)}}>
  {screen!=='title'&&<World theme={current}/>}
  <div className="tp-tools">
   {screen==='title'?<Link to="/" className="tp-btn round" aria-label="Achiumimi"><Icon name="home"/></Link>:
    screen!=='match'&&<button className="tp-btn round" aria-label={t.back} onClick={()=>room?leave():go('title')}><Icon name="back"/></button>}
   <div className="tp-settings">
    <button className="tp-btn round" aria-label={t.settings} onClick={()=>settings.current?.showModal()}><Icon name="settings"/></button>
    <select className="tp-btn" value={language} aria-label={translate('language')} onChange={e=>setLanguage(e.target.value as typeof language)}><option value="en">EN</option><option value="zh">中文</option><option value="ms">BM</option></select>
    <button className="tp-btn round" aria-label={t.sound} aria-pressed={sound} onClick={()=>{enabled.current=!sound;mute(!sound)}}><Icon name={sound?'sound':'mute'}/></button>
    {document.fullscreenEnabled&&<button className="tp-btn round" aria-label={t.full} aria-pressed={full} onClick={()=>void (full?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>setFull(!!document.fullscreenElement))}><Icon name={full?'exit':'full'}/></button>}
   </div>
  </div>
  <dialog ref={settings} className="tp-options">
   <form method="dialog"><b>{t.settings}</b>
    <label>{t.motion}<input type="checkbox" checked={motion} onChange={e=>animate(e.target.checked)}/></label>
    <label>{t.sound}<input type="checkbox" checked={sound} onChange={e=>{enabled.current=e.target.checked;mute(enabled.current)}}/></label>
    <button className="tp-btn yellow">{translate('close')}</button>
   </form>
  </dialog>
  {screen==='match'&&room?<ClapClash key={room.id} {...buddy} w={w} initial={setup} reward={store.reward} skinsBySeat={{0:store.closet.equipped[buddy.character]??'original'}} theme={current} pax={room.pax} code={room.id} t={t} copy={copyButton} onExit={leave} fx={fx}/>:<div className="tp-page" key={screen}>
   {screen==='title'&&<>
    <Poster/>
    <div className="tp-menu">
     <button className="tp-btn yellow" onClick={()=>go('maps')}><Icon name="plus"/>{t.create}</button>
     <button className="tp-btn blue" onClick={()=>{error(false);edit('');go('link')}}><Icon name="play"/>{t.join}</button>
    </div>
    <div className="poster-links">
     <button className="tp-btn tp-guide" onClick={()=>go('library')}>{w.games}</button>
     <button className="tp-btn tp-guide" onClick={()=>{describe(setup.mode==='random'?'clap':setup.mode);go('rules')}}>{t.how}</button>
     <button className="tp-btn tp-guide" onClick={()=>go('shop')}><Icon name="star"/>{w.shop}</button>
    </div>
   </>}
   {screen==='shop'&&<Shop store={store} w={w}/>}
   {screen==='library'&&<Library w={w} count={pax} setup={setup} save={s=>{configure(s);go('maps')}}/>}
   {screen==='maps'&&<>
    <h1>{t.map}</h1>
    <div className="tp-map-stage">
     {[0,1,2].map(i=><Chair theme={theme} key={i}/>)}<Table theme={theme}/>
     <strong>{t[theme]}</strong>
    </div>
    <div className="tp-maps">{themes.map(m=><button key={m} aria-pressed={theme===m} onClick={()=>map(m)}>
     <img alt="" src={'/tinyparty/'+m+'.webp'}/><b>{t[m]}</b>{m===theme&&<i><Icon name="tick"/></i>}
    </button>)}</div>
    <div className="tp-create">
     <div className="tp-pax"><button aria-label={t.players+' −'} disabled={pax===2} onClick={()=>{if(pax===3&&setup.mode==='lat')configure({...setup,mode:'clap'});count(pax-1)}}><Icon name="minus"/></button>{pax} {t.players}<button aria-label={t.players+' +'} disabled={pax===8} onClick={()=>count(pax+1)}><Icon name="plus"/></button></div>
     <button className="tp-btn yellow" onClick={()=>navigate(path({id:'room-'+Math.random().toString(36).slice(2,8),pax,theme}),{state:{created:true}})}>{t.create}<Icon name="next"/></button>
    </div>
   </>}

   {screen==='rules'&&<div className="tp-sheet">
    <h1>{t.how}</h1>
    <select className="arc-help" value={guide} aria-label={w.pick} onChange={e=>describe(e.target.value as Game)}>
     {games.map(g=><option key={g} value={g}>{w.names[g]}</option>)}
    </select>
    {guide==='clap'?<>
    {(['charge','attack','block'] as const).map((pose,i)=><div className="tp-rule" key={pose}><Gesture kind="mimi" pose={pose}/><div><b>{t[pose]}</b> {t.guide[i]}</div></div>)}
    <strong>{t.rules}</strong>
    </>:<>
     <GameArt mode={guide}/><strong>{w.tips[guide]}</strong>
     {guide==='poker'&&<small>{w.hand.join(' < ')}</small>}
     {guide==='lat'&&<small>{w.need}</small>}
    </>}
    <button className="tp-btn yellow" onClick={()=>{configure({...setup,mode:guide});if(guide==='lat'&&pax<3)count(3);go('maps')}}>{t.create}<Icon name="next"/></button>
   </div>}
   {screen==='link'&&<form className="tp-sheet" onSubmit={e=>{e.preventDefault();const r=parseRoom(link);if(r)navigate(path(r));else error(true)}}>
    <Actor kind="kai" pose="joy"/><h1>{t.join}</h1>
    <input aria-label={t.paste} placeholder={t.paste} value={link} onChange={e=>{edit(e.target.value);error(false)}}/>
    {invalid&&<b role="alert">{t.invalid}</b>}
    <button className="tp-btn yellow">{t.join}<Icon name="next"/></button>
   </form>}
   {screen==='invite'&&room&&<div className="tp-sheet">
    <Actor kind="muaji" pose="joy"/><h1>{t.link}</h1>
    <b>{t[current]} · {room.pax} {t.players}</b>
    <input readOnly aria-label={t.link} value={invite} onFocus={e=>e.currentTarget.select()}/>
    <div className="tp-menu">{copyButton}<button className="tp-btn yellow" onClick={()=>go('cast')}>{t.join}<Icon name="next"/></button></div>
   </div>}
   {screen==='cast'&&room&&<Picker store={store} t={t} confirm={(character,nickname)=>{setBuddy({character,nickname});go('match')}}/>}
   {['title','invite','link'].includes(screen)&&<small className="tp-note">{t.local}</small>}
  </div>}
 </div>
}
