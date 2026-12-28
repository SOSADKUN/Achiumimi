import {balanceAtSnapshot, reportTotals, sumAmounts, type Transaction} from './finance.ts';

export type AccountSnapshot = {id?:string; date:string; time?:string; amount:number; sequence?:number; source?:'manual'; createdAt?:string};
export type WalletAccount = {id:string; name:string; type:string; provider?:'publicBank'|'tng'|'unsupported'; archived?:boolean; snapshots:AccountSnapshot[]};
export type WalletTransaction = Transaction & {description:string; category:string; source:'manual'|'import'; batchId?:string; transferId?:string; reference?:string; references?:string[]; notes?:string; sourceType?:string; counterparty?:string; counterpartyAccount?:string; classificationOrigin?:'manual'|'identity'|'auto'; autoMatchBlocked?:boolean};
export type OwnIdentity = {id:string;name:string;accountIdentifier?:string};
export type ImportBatch = {reconciliationSnapshotId?:string;balanceAdjustment?:number;reconciliationRelations?:{id:string;before:WalletTransaction;afterFingerprint:string}[];id:string; accountId:string; hash:string; createdAt:string; fileName?:string; duplicateCount?:number; balanceImpact?:number|null; linkChanges?:{before:WalletTransaction;afterFingerprint:string;transferId:string}[]; coverage?:{start:string;end:string;completeness:'complete'|'partial'|'unknown';completeBeforeEnd?:boolean;generatedAt?:string;cutoff?:string}; transactions:{id:string; fingerprint:string}[]; fileRows?:{sourceKey:string;outcome:'imported'|'excluded';transactionId?:string}[]};
export type Bill = {id:string; name:string; amount:number; paid:number; due:string; frequency?:BillFrequency; seriesId?:string; anchorDay?:number; anchorMonth?:number; stopped?:boolean};
export type BillFrequency = 'once'|'weekly'|'monthly'|'yearly';
export type SavingsGoal = {id:string; name:string; target:number; allocated:number};
export type SetupDraft = {id:string;name:string;type:string;provider:'publicBank'|'tng'|'unsupported';archived?:boolean};
export type Setup = {step:'accounts'|'balances'|'imports'|'summary';draft:SetupDraft[]};
export type WalletData = {version:1; accounts:WalletAccount[]; ownIdentities?:OwnIdentity[]; setup?:Setup; transactions?:WalletTransaction[]; imports?:ImportBatch[]; bills?:Bill[]; goals?:SavingsGoal[]; privacy?:boolean; budget?:{protectedSavings:number; bills:number; spendingLimit:number|null; targetDaily:number|null; endDate:string}};

export function malaysiaNow(now=new Date()) {const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value]));return {date:`${parts.year}-${parts.month}-${parts.day}`,time:`${parts.hour}:${parts.minute}:${parts.second}`};}
export function localToday() {return malaysiaNow().date;}
/** Same-day ordering exists only when the user has explicitly confirmed it. */
export function orderedSnapshots(snapshots:AccountSnapshot[]):AccountSnapshot[] {
  const groups=new Map<string,AccountSnapshot[]>();for(const snapshot of snapshots)groups.set(snapshot.date,[...(groups.get(snapshot.date)??[]),snapshot]);
  for(const group of groups.values())if(group.length>1&&(group.some(s=>!Number.isSafeInteger(s.sequence)||s.sequence!<0)||new Set(group.map(s=>s.sequence)).size!==group.length))throw new Error('Ambiguous snapshot ordering');
  return [...snapshots].sort((a,b)=>a.date.localeCompare(b.date)||(a.sequence??0)-(b.sequence??0));
}
/** Caller must confirm that a same-day snapshot follows the existing ones. */
export function appendConfirmedSnapshot(account:WalletAccount,date:string,amount:number,time?:string):WalletAccount {
  orderedSnapshots(account.snapshots);
  if(time&&!/^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(time))throw new Error('Invalid snapshot time');
  const now=malaysiaNow();if(time&&date===now.date&&time>now.time)throw new Error('Future snapshot time');
  const same=account.snapshots.filter(s=>s.date===date);
  const snapshots=account.snapshots.map(s=>s.date===date&&same.length===1&&s.sequence===undefined?{...s,sequence:0}:s);
  const sequence=same.length?Math.max(...snapshots.filter(s=>s.date===date).map(s=>s.sequence!))+1:0;
  if(!Number.isSafeInteger(sequence))throw new Error('Invalid snapshot ordering');
  return {...account,snapshots:[...snapshots,{id:crypto.randomUUID(),date,time:time||undefined,amount,sequence,source:'manual',createdAt:new Date().toISOString()}]};
}
export function selectAccountSnapshot(account:WalletAccount,asOf=localToday()) {
  const snapshot=orderedSnapshots(account.snapshots.filter(s=>s.date<=asOf)).at(-1);
  if(!snapshot)throw new Error('Account has no balance snapshot');return snapshot;
}
export function accountBalance(account:WalletAccount, transactions:WalletTransaction[], asOf=localToday()) {
  const snapshot = selectAccountSnapshot(account,asOf);
  return balanceAtSnapshot({accountId:account.id,...snapshot},transactions.filter(tx=>tx.date<=asOf));
}
export function totals(data:WalletData, start:string, end:string) {
  const balances=data.accounts.map(account=>accountBalance(account,data.transactions??[]));
  return {balance:sumAmounts(balances.map(item=>item.balance)), ambiguous:balances.flatMap(item=>item.ambiguous), ...reportTotals(data.transactions??[],start,end)};
}
/** Goal allocations are subdivisions of protected savings, never additional deductions. */
export function allocatedSavings(data:WalletData) {return sumAmounts((data.goals??[]).map(goal=>goal.allocated));}
export function nextBillDate(bill:Bill):string {
  const d=new Date(bill.due+'T00:00:00Z');
  if(bill.frequency==='weekly')d.setUTCDate(d.getUTCDate()+7);
  else {const day=bill.anchorDay??d.getUTCDate();d.setUTCDate(1);if(bill.frequency==='yearly'){d.setUTCFullYear(d.getUTCFullYear()+1);d.setUTCMonth(bill.anchorMonth??d.getUTCMonth());}else d.setUTCMonth(d.getUTCMonth()+1);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));}
  return d.toISOString().slice(0,10);
}
export function expandBills(bills:Bill[], horizon=localToday()):Bill[] {
  const result=[...bills];const latest=new Map<string,Bill>();
  for(const b of bills){if(!b.seriesId||b.due>horizon)continue;const old=latest.get(b.seriesId);if(!old||old.due<b.due)latest.set(b.seriesId,b);}
  for(let b of latest.values()){if(b.stopped||!b.frequency||b.frequency==='once')continue;while(b.due<horizon){const due=nextBillDate(b);if(due>horizon)break;const existing=result.find(x=>x.seriesId===b.seriesId&&x.due===due);b=existing??{...b,id:`${b.seriesId}:${due}`,due,paid:0};if(!existing)result.push(b);if(b.stopped||b.frequency==='once')break;}}
  return result;
}
export function reservedBills(data:WalletData, horizon:string) {
  const end=horizon||localToday().slice(0,7)+'-31';
  return sumAmounts([data.budget?.bills??0,...expandBills(data.bills??[],end).filter(bill=>bill.due<=end).map(bill=>Math.max(0,bill.amount-bill.paid))]);
}
export function categoryExpenses(transactions:WalletTransaction[],start:string,end:string) {
  const groups=new Map<string,number>();
  for(const tx of transactions){if(tx.type!=='expense'||tx.date<start||tx.date>end)continue;const key=tx.category.trim();groups.set(key,sumAmounts([groups.get(key)??0,-tx.amount]));}
  return [...groups].map(([category,amount])=>({category,amount})).sort((a,b)=>b.amount-a.amount);
}
