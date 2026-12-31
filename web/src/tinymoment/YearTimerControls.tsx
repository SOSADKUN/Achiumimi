import {useState,type FormEvent} from 'react';
import {localInput,maxFinalSeconds,type YearTimer} from './model';

type Timing='now'|'start'|'end';
type Props={timer:YearTimer;now:number;zh:boolean;locale:string;apply:(next:YearTimer)=>void};

export default function YearTimerControls({timer,now,zh,locale,apply}:Props){
 const tr=(en:string,cn:string)=>zh?cn:en;
 const [timing,setTiming]=useState<Timing>('now');
 const [input,setInput]=useState(()=>String(timer.seconds));
 const [date,setDate]=useState(()=>localInput(new Date(2027,0,1).getTime()>now?new Date(2027,0,1).getTime():now+300000));
 const [error,setError]=useState('');
 const running=timer.target!==null&&timer.target>now;
 function submit(event:FormEvent){
  event.preventDefault();
  const seconds=Number(input),stamp=Date.now();
  if(!Number.isInteger(seconds)||seconds<1||seconds>maxFinalSeconds)return;
  const chosen=timing==='now'?stamp:new Date(date).getTime();
  if(!Number.isFinite(chosen)||chosen<stamp||timing==='end'&&chosen===stamp){
   setError(tr('Choose a future local time.','请选择未来的本地时间。'));return;
  }
  setError('');
  apply({seconds,target:timing==='end'?chosen:chosen+seconds*1000});
 }
 if(timer.target!==null){
  const end=new Date(timer.target);
  return <div className="moment-settings year-actions">
   {running?<time dateTime={end.toISOString()}>{tr('Ends','结束于')} {end.toLocaleString(locale,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})}</time>:
    <button className="year-primary" onClick={()=>apply({...timer,target:Date.now()+timer.seconds*1000})}>{tr('Replay','再来一次')} · {timer.seconds}{tr('s','秒')}</button>}
   <button onClick={()=>{setInput(String(timer.seconds));apply({...timer,target:null})}}>{running?tr('Reset','重置'):tr('Edit timer','修改倒计时')}</button>
  </div>;
 }
 return <form className="moment-settings year-actions" onSubmit={submit} onChange={()=>setError('')}>
  <select aria-label={tr('Timing','计时方式')} value={timing} onChange={e=>setTiming(e.target.value as Timing)}>
   <option value="now">{tr('Start now','立即开始')}</option>
   <option value="start">{tr('Start at','指定开始时间')}</option>
   <option value="end">{tr('End at','指定结束时间')}</option>
  </select>
  {timing!=='now'&&<input type="datetime-local" required step="1" aria-label={tr('Local date and time','本地日期和时间')} value={date} onChange={e=>setDate(e.target.value)}/>}
  <label>{tr('Final countdown','最后倒数')}<input type="number" inputMode="numeric" min={1} max={maxFinalSeconds} step={1} required aria-label={tr('Countdown seconds','倒数秒数')} value={input} onChange={e=>setInput(e.target.value)}/>{tr('sec','秒')}</label>
  <button className="year-primary" type="submit">{timing==='now'?tr('Start','开始'):tr('Schedule','设定')}</button>
  {error&&<p role="alert">{error}</p>}
 </form>;
}
