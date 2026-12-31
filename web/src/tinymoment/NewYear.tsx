import type {CSSProperties} from 'react';
import {remaining,splitTime} from './model';

const pad=(n:number)=>String(n).padStart(2,'0');
export default function NewYear({target,now,zh,clean,incoming,finalSeconds,champagne=false}:{target:number;now:number;zh:boolean;clean:boolean;incoming:number;finalSeconds?:number;champagne?:boolean}){
 const left=remaining(target,now),outgoing=incoming-1,finished=now>=target;
 const date=champagne?new Intl.DateTimeFormat(zh?'zh-CN':'en-GB',{day:'numeric',month:'long',year:'numeric'}).format(new Date(now)).toUpperCase():'';
 if(finished){const from=String(outgoing),to=String(incoming);return <div className="newyear-finished">{champagne&&<div className="champagne-kicker">{zh?'新的开始':'A NEW BEGINNING'}</div>}<div className="newyear-roll" aria-label={String(incoming)}>{Array.from(to).map((digit,i)=><span className="newyear-digit" key={i}>{from[i]===digit?<span>{digit}</span>:<span className="newyear-changing"><span>{from[i]}</span><span>{digit}</span></span>}</span>)}</div>{champagne&&<div className="champagne-date">{date}</div>}<h1 className="newyear-greeting">{zh?'新年快乐':'Happy New Year'} {incoming}</h1></div>}
 if(!Number.isFinite(target))return <div className="newyear-countdown"><div className="newyear-current">{outgoing}</div></div>;
 const threshold=finalSeconds??10;
 if(left<=threshold)return <div className="champagne-final-wrap">
  {finalSeconds!==undefined&&<div className="year-caption">{outgoing}</div>}
  <div className="moment-final newyear-final" style={{'--intensity':(threshold+1-left)/threshold,'--digits':String(left).length} as CSSProperties} key={left}>{left}</div>
  {champagne&&<div className="champagne-date">{date}</div>}
 </div>;
 const units=Object.values(splitTime(left)),labels=zh?['天','时','分','秒']:['Days','Hours','Minutes','Seconds'];
 return <div className="newyear-countdown">{champagne&&<div className="champagne-kicker">{zh?'新年前夜':"NEW YEAR’S EVE"}</div>}<div className="newyear-current">{outgoing}</div>{champagne&&<div className="champagne-date">{date}</div>}<div className="newyear-remaining" aria-label={units.map(pad).join(':')}>{units.map((value,i)=><div key={labels[i]}><strong>{pad(value)}</strong>{!clean&&<span>{labels[i]}</span>}</div>)}</div></div>
}
