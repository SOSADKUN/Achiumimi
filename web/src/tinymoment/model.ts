export type Mode = 'clock'|'countdown'|'timer'|'year2027';
export type YearTimer = {seconds:number; target:number|null};
export const maxFinalSeconds=86400;
export function readYearTimer(timer?:YearTimer):YearTimer{
 const seconds=timer?.seconds??10;
 const target=timer?.target??null;
 return {
  seconds:Number.isInteger(seconds)&&seconds>=1&&seconds<=maxFinalSeconds?seconds:10,
  target:target!==null&&Number.isFinite(new Date(target).getTime())&&typeof target==='number'?target:null
 };
}
export const themes = ['minimal','flip','cloud','midnight','celebration','champagne'] as const;
export type Theme = typeof themes[number];
export function nextNewYear(now:number){return new Date(new Date(now).getFullYear()+1,0,1).getTime()}
export function remaining(target:number,now:number){return Math.max(0,Math.ceil((target-now)/1000))}
export function splitTime(seconds:number){return {days:Math.floor(seconds/86400),hours:Math.floor(seconds/3600)%24,minutes:Math.floor(seconds/60)%60,seconds:seconds%60}}
export function localInput(timestamp:number){const d=new Date(timestamp);const pad=(n:number)=>String(n).padStart(2,'0');return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`}
