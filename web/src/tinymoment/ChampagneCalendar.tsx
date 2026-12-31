import {useState,type CSSProperties} from 'react';
import {localDayStart,nextLocalDay} from './calendarTransitions';

const pad=(n:number)=>String(n).padStart(2,'0');
function RollingStack({from,to,elapsed}:{from:string;to:string;elapsed:number}){
 const [initialElapsed]=useState(elapsed);
 return <span className="calendar-roll-stack" style={{animationDelay:`-${initialElapsed}ms`} as CSSProperties}><span>{from}</span><span>{to}</span></span>;
}
function RollingValue({from,to,elapsed,kind}:{from:string;to:string;elapsed:number;kind:string}){
 const rolling=from!==to&&elapsed>=0&&elapsed<3000;
 return <span className={`calendar-roll calendar-part-${kind}`} aria-hidden="true">{rolling?<RollingStack from={from} to={to} elapsed={elapsed}/>:<span>{to}</span>}</span>;
}
function Digits({from,to,elapsed,kind}:{from:string;to:string;elapsed:number;kind:string}){
 const old=from.padStart(to.length,'0');
 return <>{Array.from(to).map((value,index)=><RollingValue key={`${kind}-${index}`} from={old[index]??value} to={value} elapsed={elapsed} kind={kind}/>)}</>;
}
export default function ChampagneCalendar({timestamp,locale,countdownTarget}:{timestamp:number;locale:string;countdownTarget?:number}){
 const date=new Date(timestamp),start=localDayStart(timestamp),previous=new Date(start-1),elapsed=timestamp-start;
 const month=(d:Date)=>new Intl.DateTimeFormat(locale,{month:'long'}).format(d).toLocaleUpperCase(locale);
 const zh=locale.startsWith('zh'),hour=date.getHours(),time=`${pad(hour%12||12)}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
 const remaining=countdownTarget===undefined?null:Math.max(0,Math.ceil((countdownTarget-timestamp)/1000));
 const countdown=remaining===null?'':`${pad(Math.floor(remaining/86400))}:${pad(Math.floor(remaining/3600)%24)}:${pad(Math.floor(remaining/60)%60)}:${pad(remaining%60)}`;
 return <div className="champagne-calendar" data-midnight-near={nextLocalDay(timestamp)-timestamp<=10000}>
  <div className="calendar-year" aria-label={String(date.getFullYear())}><Digits from={String(previous.getFullYear())} to={String(date.getFullYear())} elapsed={elapsed} kind="year"/></div>
  <div className="calendar-date" aria-label={new Intl.DateTimeFormat(locale,{day:'numeric',month:'long'}).format(date)}>{zh&&<RollingValue from={month(previous)} to={month(date)} elapsed={elapsed} kind="month"/>}<span className="calendar-day"><Digits from={pad(previous.getDate())} to={pad(date.getDate())} elapsed={elapsed} kind="day"/></span>{zh?<span>日</span>:<RollingValue from={month(previous)} to={month(date)} elapsed={elapsed} kind="month"/>}</div>
  <div className="calendar-time" aria-label={`${time} ${hour<12?'AM':'PM'}`}><span>{time}</span><span className="calendar-meridiem">{hour<12?'AM':'PM'}</span></div>
  {remaining!==null&&remaining>0&&<div className="calendar-countdown" aria-label={countdown}>{countdown}</div>}
 </div>;
}
