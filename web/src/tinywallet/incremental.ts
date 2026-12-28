type Row={id:string;accountId:string;date:string;time?:string;amount:number;description:string;references?:string[];source?:string};
const norm=(s:string)=>s.trim().replace(/\s+/g,' ').toLowerCase();
const same=(a:Row,b:Row)=>a.accountId===b.accountId&&a.date===b.date&&a.amount===b.amount;
const refs=(r:Row)=>(r.references??[]).filter(Boolean);
const shared=(a:Row,b:Row)=>refs(a).some(r=>refs(b).includes(r));
export function incrementalMatch(incoming:Row[],existing:Row[]){
 const used=new Set<string>();
 return incoming.map(row=>{
  const available=existing.filter(x=>x.source==='import'&&!used.has(x.id)&&same(row,x));
  const exact=available.find(x=>shared(row,x));
   const fallback=available.find(x=>norm(x.description)===norm(row.description)&&(!x.time||!row.time||x.time===row.time)&&(!refs(row).length||!refs(x).length));
  const match=exact??fallback;
  if(match){used.add(match.id);return {status:'skip' as const,existingId:match.id};}
  const conflict=existing.some(x=>x.accountId===row.accountId&&shared(row,x)&&!same(row,x));
  const manual=existing.some(x=>x.source!=='import'&&same(row,x)&&norm(x.description)===norm(row.description));
  return {status:conflict||manual?'review' as const:'new' as const};
 });
}
