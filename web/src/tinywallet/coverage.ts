export type Coverage = {accountId:string; start:string; end:string; completeness:'complete'|'partial'|'unknown'; batchId:string; completeBeforeEnd?:boolean; generatedAt?:string; cutoff?:string};

function calendarDate(date:string):number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Invalid date');
  const value = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(value) || new Date(value).toISOString().slice(0,10)!==date) throw new Error('Invalid date');
  return value;
}

/** Only explicit complete coverage establishes a covered day; partial and unknown stay unresolved. */
export function coverageGaps(accountId:string, start:string, end:string, intervals:Coverage[]) {
  const first=calendarDate(start), last=calendarDate(end), day=86400000;
  if (last<first || (last-first)/day>3660) throw new Error('Invalid range');
  const relevant=intervals.filter(x=>x.accountId===accountId).map(x=>({start:calendarDate(x.start),end:calendarDate(x.end),complete:x.completeness==='complete',completeBeforeEnd:x.completeness==='partial'&&x.completeBeforeEnd===true}));
  if (relevant.some(x=>x.end<x.start)) throw new Error('Invalid coverage');
  const gaps:{start:string;end:string}[]=[];
  for(let time=first;time<=last;time+=day) {
    const covered=relevant.some(x=>x.start<=time&&((x.complete&&time<=x.end)||(x.completeBeforeEnd&&time<x.end)));
    if(!covered){const date=new Date(time).toISOString().slice(0,10);const previous=gaps[gaps.length-1];
      if(previous && calendarDate(previous.end)===time-day)previous.end=date;else gaps.push({start:date,end:date});}
  }
  return gaps;
}
