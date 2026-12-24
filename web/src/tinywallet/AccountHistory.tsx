import {orderedSnapshots,type WalletAccount,type WalletData} from './model';
import {reconcileAccount} from './reconciliation';
export default function AccountHistory({account,data,language,hidden}:{account:WalletAccount;data:WalletData;language:'en'|'zh';hidden:boolean}){
 const title=language==='zh'?'余额历史':'Balance history';
 const labels=language==='zh'?{reconcile:'余额差异',boundary:'日期界限需要确认',incomplete:'记录可能不完整',difference:'差异'}:{reconcile:'Balance differences',boundary:'Boundary transactions require review',incomplete:'History may be incomplete',difference:'Difference'};
 const fmt=(n:number)=>hidden?'••••':`${n<0?'-':''}RM ${Math.floor(Math.abs(n)/100)}.${String(Math.abs(n)%100).padStart(2,'0')}`;
 let intervals:ReturnType<typeof reconcileAccount>=[],failed=false;try{intervals=reconcileAccount(account,data.transactions??[],data.imports??[]);}catch{failed=true;}
 return <details><summary>{title}</summary><ul>{orderedSnapshots(account.snapshots).reverse().map((s,i)=><li key={s.id??`${s.date}-${i}`}><span>{s.date}<small>{s.createdAt??''}</small></span><strong>{fmt(s.amount)}</strong></li>)}</ul>{failed&&<p role="alert">{labels.incomplete}</p>}{intervals.length>0&&<><strong>{labels.reconcile}</strong><ul>{intervals.map((item,i)=><li key={`${item.start}-${item.end}-${i}`}><span>{item.start} – {item.end}<small>{item.boundaries.length?labels.boundary:!item.coverageComplete?labels.incomplete:''}</small></span><strong>{item.boundaries.length?'—':`${labels.difference}: ${fmt(item.difference)}`}</strong></li>)}</ul></>}</details>;
}
