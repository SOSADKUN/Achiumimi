export type CalendarPreviewKind='newYear'|'newMonth'|'ordinary'|'birthday'|'multiYear';
export type CalendarPreview={kind:CalendarPreviewKind;startedAt:number;simulatedStart:number};

/** All boundaries use local calendar constructors, including DST and leap days. */
export function localDayStart(timestamp:number){const d=new Date(timestamp);return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()}
export function nextLocalDay(timestamp:number){const d=new Date(timestamp);return new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime()}
export function makeCalendarPreview(kind:CalendarPreviewKind,now:number):CalendarPreview{
 const year=new Date(now).getFullYear();
 const dates:Record<CalendarPreviewKind,[number,number,number]>={newYear:[year,11,31],newMonth:[year,0,31],ordinary:[year,1,14],birthday:[year,6,14],multiYear:[2029,11,31]};
 const [y,m,d]=dates[kind];return {kind,startedAt:now,simulatedStart:new Date(y,m,d,23,59,50).getTime()};
}
export function calendarTime(now:number,preview:CalendarPreview|null){return preview?preview.simulatedStart+Math.max(0,now-preview.startedAt):now}
export function calendarEffects(timestamp:number,preview:CalendarPreview|null){
 const start=localDayStart(timestamp),elapsed=timestamp-start,until=nextLocalDay(timestamp)-timestamp,d=new Date(timestamp);
 return {anticipating:until<=10000,intense:until<=3000,celebrating:elapsed>=0&&elapsed<14000&&((d.getMonth()===0&&d.getDate()===1)||preview?.kind==='birthday')};
}
