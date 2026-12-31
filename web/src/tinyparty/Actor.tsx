import {memo,useId} from 'react';
import type {Action,Character} from './game';

export const cast = {
 muaji: {name:'Muaji', coat:'#ef995b', shade:'#bf6451', pad:'#ff9597'},
 mimi: {name:'Mimi', coat:'#ffb360', shade:'#ea8050', pad:'#ff9587'},
 kai: {name:'Kai', coat:'#ffe466', shade:'#ffaf43', pad:'#ffaf43'},
 lulu: {name:'Lulu', coat:'#d5b5fa', shade:'#aa87de', pad:'#fa9dbd'},
 kopi: {name:'Kopi', coat:'#ab5c37', shade:'#703116', pad:'#f09573'},
 kaya: {name:'Kaya', coat:'#b2cd71', shade:'#58874a', pad:'#628446'},
};
export const exclusive=(c:Character)=>c==='kopi'||c==='kaya';
export const characters = Object.keys(cast) as Character[];
export type Pose = 'idle'|'sleep'|'ready'|'joy'|'hurt'|'out'|'smug'|'clink'|'clap'|Action['type'];
const ink='#432c49';
function Paw({kind,gun=false,palm=false,fill}:{kind:Character;gun?:boolean;palm?:boolean;fill:string}){
 const {shade,pad}=cast[kind];
 return <g fill={fill}>
  <path d={gun?'M-15 46L-19 11Q-25 7-23-2L-20-22C-18-34-4-31-5-21L-5-12L28-17C41-18 41-3 32-2L15 2Q23 11 14 15Q18 23 11 26L14 46Z':
   kind==='kai'?'M-14 43Q-33 8-25-10Q-21-19-12-7Q-12-34 1-22Q8-20 10-8C23-22 36-9 21 14L15 43Z':
   'M-14 44L-17 17C-33 9-31-15-15-14C-10-31 8-31 13-16C27-19 36 0 20 12L15 17L16 44Z'}/>
  <path stroke="none" fill={shade} opacity=".65" d="M-14 15Q-4 24 13 15L12 22Q0 31-13 23Z"/>
  {palm&&!gun&&kind!=='kai'?<g fill={pad} stroke="none"><path d="M-11 6Q0-12 11 6Q15 16 0 13Q-15 16-11 6"/><circle cx="-17" cy="-4" r="5"/><circle cy="-14" r="5"/><circle cx="16" cy="-6" r="5"/></g>:
  <path fill="none" strokeWidth="2.8" d={gun?'M15 2L3 4M14 15L4 16':'M-15-12l3 6m25-9-2 7'}/>}
 </g>
}

// Coordinates are wrist rotations about the palm. The same poses drive cards and actors.
export function Gesture({kind,pose,level=1,pov=false}:{kind:Character;pose:Pose;level?:number;pov?:boolean}){
 const id=useId();
 const texture='url(#'+id+')';
 const line={muaji:'#994b32',mimi:ink,kai:'#202f70',lulu:'#392039',kopi:'#482118',kaya:'#364725'}[kind];
 const fur=kind==='mimi'||exclusive(kind)?cast[kind].coat:texture;
 const handColor=kind==='muaji'?'url(#'+id+'-pink)':kind==='lulu'?'url(#'+id+'-paper)':kind==='mimi'?'#fff0ce':fur;
 let left='translate(32 65) rotate(25)',right='translate(128 65) rotate(-25)';
 let arms=['M26 81L-15 157','M134 81L175 157'];
 let palm=false,gun=false,second=true;
 if(pose==='charge'){left='translate(72 78) rotate(90)';right='translate(96 29) rotate(-2)';palm=true}
 if(pov&&pose==='charge'){
  left='translate(55 55) rotate(37)';right='translate(108 43) rotate(-22)';
  arms=['M43 71Q19 99 -23 139','M116 64Q137 108 190 142'];
 }
 if(pose==='block'||pose==='clink'){
  palm=true;
  [left,right]=[
   ['translate(106 29) rotate(49) scale(1 1.22)','translate(53 29) rotate(-49) scale(1 1.22)'],
   ['translate(49 27) scale(1 1.45)','translate(111 27) scale(1 1.45)'],
   ['translate(43 42) rotate(-14) scale(1.27)','translate(117 42) rotate(14) scale(1.27)'],
   ['translate(107 27) rotate(90) scale(1 1.6)','translate(54 79) rotate(-90) scale(1 1.6)']
  ][level-1];
  arms=[
   ['M86 47Q44 87 -56 142','M73 47Q115 87 216 142'],
   ['M49 53Q49 97 10 151','M111 53Q111 97 150 151'],
   ['M50 68L71 154','M110 68L89 154'],
   ['M73 27Q6 27 -15 148','M87 79Q156 79 199 151']
  ][level-1];
 }
 if(pose==='attack'){
  gun=level<=2;second=level!==1;palm=!gun;
  [left,right]=[
   ['translate(73 52) rotate(-18) scale(1.32)',''],
   ['translate(35 54) rotate(-14)','translate(125 54) rotate(14) scale(-1 1)'],
   ['translate(54 48) rotate(22)','translate(106 48) rotate(-22)'],
   ['translate(101 29) rotate(62) scale(1 1.7)','translate(82 74) rotate(-83)'],
   ['translate(27 48) rotate(27)','translate(133 48) rotate(-27)']
  ][level-1];
  arms=[
   ['M83 82L109 159',''],
   ['M41 77L55 160','M119 77L105 160'],
   ['M45 70L8 155','M115 70L152 155'],
   ['M67 47Q18 72 -27 148','M103 77Q148 85 187 151'],
   ['M16 69L-27 151','M144 69L187 151']
  ][level-1];
 }
 if(pose==='joy'){left='translate(11 18) rotate(-34)';right='translate(149 18) rotate(34)';palm=true}
 if(pose==='clap'){left='translate(56 41) rotate(33)';right='translate(104 41) rotate(-33)'}
 if(pose==='ready'){left='translate(38 44)';right='translate(122 44)'}
 if(pose==='ready')arms=['M38 70L36 162','M122 70L124 162'];
 if(pose==='clap')arms=['M44 60L-15 151','M116 60L175 151'];
 function hand(side:number,transform:string){
  const width=pose==='attack'&&level===1?40:32;
  return <g className={side?'tp-right':'tp-left'}>
   {pov&&<><path d={arms[side]} strokeWidth={width+7}/><path d={arms[side]} stroke={fur} strokeWidth={width-2}/></>}
   <g transform={transform}><Paw fill={handColor} kind={kind} palm={palm} gun={gun}/></g>
  </g>
 }
 return <svg viewBox="0 0 160 108" className="tp-gesture" aria-hidden="true" overflow="visible" fill="none" stroke={line} strokeWidth={kind==='muaji'?2:4.5} strokeLinecap="round" strokeLinejoin="round">
  <defs>
   {kind==='lulu'&&['','#'].map((variant,i)=><pattern key={variant} id={id+(i?'-paper':'')} width="3.8" height="3.8" patternUnits="userSpaceOnUse" stroke="none">
    <rect width="4" height="4" fill={i?'#fff1e8':'#efb4ed'}/><circle cx="1" cy="1" r=".69" fill={i?'#eac0bc':'#ad68aa'}/><circle cx="2.9" cy="2.9" r=".69" fill={i?'#eac0bc':'#ad68aa'}/>
   </pattern>)}
   {kind==='kai'&&<pattern id={id} width="12" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
    <rect width="13" height="16" stroke="none" fill="#ffcf1c"/><path stroke="#fff1aa" strokeWidth=".85" d="M1 2v8M.7 13v2M6 4v11M9 0v5"/><path stroke="#ffae0a" strokeWidth="1.5" d="M4 0v11M10 9v6"/>
   </pattern>}
   {kind==='muaji'&&<><linearGradient id={id}><stop stopColor="#ffd8aa"/><stop offset=".46" stopColor="#c87940"/><stop offset="1" stopColor="#854226"/></linearGradient>
    <radialGradient id={id+'-pink'} cx=".32" cy=".19" r=".83"><stop stopColor="#ffb1a5"/><stop offset=".68" stopColor="#ed8872"/><stop offset="1" stopColor="#b75b49"/></radialGradient></>}
  </defs>
  {pose==='attack'&&<path d="M25 18L14 5M37 13L34 0M119 16l8-12m5 20 17-6M14 37 2 34" />}
  {pose==='charge'&&<path transform={pov?'translate(44 -5) scale(.74)':undefined} fill="#ffda38" d="M39 4L15 39L33 38L24 60L59 23L42 24L53 4Z"/>}
  {hand(0,left)}
  {second&&hand(1,right)}
  {pose==='attack'&&level>=3&&<path className="tp-spark" fill={level===5?'#ff6c7b':'#fff788'} d={level===4?'M127 9l7 12 19-8-10 16 13 12-19-3-8 12-3-16-13-7 13-4Z':'M80 2L90 29L111 23L98 45L116 59L92 60L83 85L70 61L47 67L59 45L44 34L68 30Z'}/>}
  {(pose==='block'||pose==='clink')&&<path d="M12 19L2 9M9 33L-3 32M148 18L158 6M151 32L164 30"/>}
 </svg>
}


type ArtProps={kind:Character;pose:Pose;level:number};
function MimiFace({pose}:{pose:Pose}){
 const hurt=pose==='hurt'||pose==='out';
 return <g transform="translate(0 -1)">
  {[-1,1].map(side=><g key={side} transform={'translate('+(120+side*41)+' 103) scale('+side+' 1)'}>
   <path d="M12 22l-6 6m17-6-6 7m15-6-5 6" stroke="#ee7666" strokeWidth="4" opacity=".8"/>
   {hurt?<path d="M-12-8L11 10M-11 10L10-10"/>:pose==='joy'||pose==='clink'?<path fill="none" d="M-19 5Q-4-22 19 3M-10-4L0-15"/>:
    <g className="tp-blink">
     <path fill="#fff9e7" d="M-24-2Q-21 16 1 14Q21 13 22-7Z"/>
     <ellipse className="tp-pupil" cx="-7" cy="2" rx="6.5" ry="7.2" fill={ink} stroke="none"/>
     <path d={pose==='smug'||pose==='attack'?'M-25 1L24-12M-16-9l18-13':'M-26-2L24-8M-15-15q8 2 15-5'} fill="none" strokeWidth="5"/>
    </g>}
  </g>)}
  {hurt?<ellipse fill="#a44461" cx="120" cy="129" rx="9" ry="12"/>:
    <><path fill="#ff8d98" d="M102 128Q120 134 145 118Q134 162 102 128Z"/>
    <path d="M114 115L120 120L127 114Z" fill={ink}/></>}
 </g>
}

function Mimi({pose,level}:ArtProps){
 const action=hasHands(pose);
 return <>
  <svg viewBox="0 0 240 224" fill={cast.mimi.coat} stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" overflow="visible">
   <g className="tp-head">
    <image href="/tinyparty/mimi.webp" width="240" height="224" preserveAspectRatio="none"/>
    <MimiFace pose={pose}/>
   </g>
   {!action&&[-1,1].map(s=><g key={s} transform={'translate('+(120+s*57)+' 191) scale('+s+' 1)'}>
    <g className="tp-arm"><path fill="#fff0ce" d="M-21 4Q-25-11-4-15Q25-16 24 5Q22 20 9 16Q-1 24-10 17Q-22 18-21 4Z"/>
     <path d="M-10 16l-1-7m20 7-1-7" strokeWidth="3.5"/></g>
   </g>)}
  </svg>
  {action&&<Gesture kind="mimi" pose={pose} level={level}/>}
 </>
}

function hasHands(pose:Pose){
 return ['attack','block','charge','clap','clink','ready','joy'].includes(pose);
}

// Eye and arm anchors are in the same coordinates as the transparent portraits.
const eyes={
 muaji:[[97,80],[162,88]],kai:[[85,69],[134,76]],lulu:[[88,143],[163,135]],kopi:[[83,79],[160,71]],kaya:[[80,100],[163,96]]
};
function Original(props:ArtProps){
 const {kind,pose,level}=props;
 const clip=useId();
 if(kind==='mimi')return <Mimi {...props}/>;
 const action=hasHands(pose)&&pose!=='joy';
 const image=(kind==='muaji'||exclusive(kind))&&action?kind+'-play':kind;
 const hurt=pose==='out'||pose==='hurt';
 const cover=exclusive(kind)?cast[kind].coat:kind==='kai'?'#ffce18':kind==='lulu'?'#f4bfed':'#cb7a3e';
 const shift=kind==='muaji'&&action?-7:0;
 return <>
  <svg viewBox="0 0 240 224" overflow="visible">
   <defs><clipPath id={clip}>
    {kind==='kai'?<path d="M53 33L79 27L90 0H238V88L181 93Q175 123 148 141L137 152Q154 177 166 224H35Q38 173 71 149L80 143Q43 113 53 69Z"/>:<rect width="240" height="224"/>}
   </clipPath></defs>
   <g className="tp-head">
    <image href={'/tinyparty/'+image+'.webp'} width="240" height="224" preserveAspectRatio="none" clipPath={action?'url(#'+clip+')':undefined}/>
    {eyes[kind].map(([x,y],i)=><g key={i} transform={'translate('+(x+shift*.55)+' '+(y+shift)+')'}>
     <g className={hurt?'':'tp-lids'} strokeLinecap="round">
      <ellipse rx={kind==='kai'?20:26} ry="14" fill={cover}/>
      <path d={hurt?'M-10 -10L10 10M-10 10L10-10':'M-16 -2Q0 10 16-2'} stroke={kind==='kai'?'#223270':'#382033'} fill="none" strokeWidth="5"/>
     </g>
    </g>)}
    {pose==='joy'&&<path fill="#ffda4f" stroke="#673532" strokeWidth="2" d="M31 22L36 36L49 40L36 44L31 58L26 44L13 40L26 36ZM211 54L216 67L228 72L216 76L211 89L206 76L194 72L206 67Z"/>}
   </g>
  </svg>
  {action&&<Gesture kind={kind} pose={pose} level={level}/>}
 </>
}

function Festival(props:ArtProps){
 return <>
  <Original {...props}/>
  <svg className="tp-costume" viewBox="0 0 240 224" overflow="visible" stroke="#4d2131" strokeWidth="4" strokeLinejoin="round">
   {props.kind==='muaji'?<g transform="rotate(-8 120 30)">
    <path d="M76 3L101 22L119 -6L140 22L165 3L154 43Q120 34 86 43Z" fill="#ffd450"/>
    <path d="M85 36Q120 25 155 36L155 45Q120 36 86 45Z" fill="#ff933b"/>
    <path d="M119 10L129 22L119 32L109 22Z" fill="#ff5170"/>
    {[76,119,165].map(x=><circle key={x} cx={x} cy={x===119?-6:3} r="5" fill="#fff5ae"/>)}
   </g>:props.kind==='mimi'?<g transform="rotate(9 130 36)">
    <path fill="#fff9dc" d="M77 49L73 29C41 12 67 -16 90 1C99 -20 135 -20 144 -1C176 -15 196 22 165 34L160 50Z"/>
    <path fill="#ff788b" d="M75 37Q123 26 164 38L162 54Q121 44 77 54Z"/>
    <path fill="#ed364a" d="M109 29Q106 14 120 17Q143 14 130 33L121 40Z"/>
    <path d="M121 18L109 11L119 12L125 6L126 13L136 12Z" fill="#6ec582" strokeWidth="2"/>
   </g>:props.kind==='kai'?<g transform="rotate(11 120 37)">
    <path fill="#253965" d="M43 15L77 20Q111 -32 154 18L192 12L176 56Q114 42 58 58Z"/>
    <path fill="#e9603e" d="M56 49Q119 34 179 47L176 58Q114 47 57 60Z"/>
    <path d="M114 14V36M99 25Q113 47 129 25M105 21H123" stroke="#ffda5e" fill="none"/>
    <circle cx="114" cy="12" r="5" fill="#fff7ce"/>
   </g>:<g fill="#ffd857">
    <path d="M68 110Q112 86 174 110L180 94Q129 71 62 97Z" fill="#724baa"/>
    {[74,120,168].map(x=><path key={x} transform={'translate('+x+' '+(x===120?88:101)+')'} d="M0 -21L7 -6L23 -5L11 6L15 22L0 13L-15 22L-11 6L-23 -5L-7 -6Z"/>)}
   </g>}
  </svg>
 </>
}
// Each seat resolves its own renderer. Combat never reads skin or accessory data.
export const skins={original:{Body:Original,Hands:Gesture},festival:{Body:Festival,Hands:Gesture}};
export type Skin=keyof typeof skins;
export const Actor=memo(function Actor({kind,pose='idle',level=1,skin='original'}:Partial<ArtProps>&{kind:Character;skin?:Skin}){
 const {Body}=skins[skin];
 return <div className={'tp-actor tp-'+kind+' pose-'+pose} aria-hidden="true">
  <Body kind={kind} pose={pose} level={level}/>
 </div>
})
