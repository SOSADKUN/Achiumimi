import {balanceAtSnapshot, reportTotals, sumAmounts, type Transaction} from './finance.ts';

export type AccountSnapshot = {id?:string; date:string; amount:number; sequence?:number; source?:'manual'; createdAt?:string};
export type WalletAccount = {id:string; name:string; type:string; archived?:boolean; snapshots:AccountSnapshot[]};
export type WalletTransaction = Transaction & {description:string; category:string; source:'manual'|'import'; batchId?:string; transferId?:string; reference?:string; references?:string[]; notes?:string};
export type ImportBatch = {id:string; accountId:string; hash:string; createdAt:string; coverage?:{start:string;end:string;completeness:'complete'|'partial'|'unknown';completeBeforeEnd?:boolean;generatedAt?:string;cutoff?:string}; transactions:{id:string; fingerprint:string}[]; fileRows?:{sourceKey:string;outcome:'imported'|'excluded';transactionId?:string}[]};
export type Bill = {id:string; name:string; amount:number; paid:number; due:string};
export type SavingsGoal = {id:string; name:string; target:number; allocated:number};
export type WalletData = {version:1; accounts:WalletAccount[]; transactions?:WalletTransaction[]; imports?:ImportBatch[]; bills?:Bill[]; goals?:SavingsGoal[]; privacy?:boolean; budget?:{protectedSavings:number; bills:number; spendingLimit:number|null; targetDaily:number|null; endDate:string}};

export function localToday() {const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
/** Same-day ordering exists only when the user has explicitly confirmed it. */
export function orderedSnapshots(snapshots:AccountSnapshot[]):AccountSnapshot[] {
  const groups=new Map<string,AccountSnapshot[]>();for(const snapshot of snapshots)groups.set(snapshot.date,[...(groups.get(snapshot.date)??[]),snapshot]);
  for(const group of groups.values())if(group.length>1&&(group.some(s=>!Number.isSafeInteger(s.sequence)||s.sequence!<0)||new Set(group.map(s=>s.sequence)).size!==group.length))throw new Error('Ambiguous snapshot ordering');
  return [...snapshots].sort((a,b)=>a.date.localeCompare(b.date)||(a.sequence??0)-(b.sequence??0));
}
/** Caller must confirm that a same-day snapshot follows the existing ones. */
export function appendConfirmedSnapshot(account:WalletAccount,date:string,amount:number):WalletAccount {
  orderedSnapshots(account.snapshots);
  const same=account.snapshots.filter(s=>s.date===date);
  const snapshots=account.snapshots.map(s=>s.date===date&&same.length===1&&s.sequence===undefined?{...s,sequence:0}:s);
  const sequence=same.length?Math.max(...snapshots.filter(s=>s.date===date).map(s=>s.sequence!))+1:0;
  if(!Number.isSafeInteger(sequence))throw new Error('Invalid snapshot ordering');
  return {...account,snapshots:[...snapshots,{id:crypto.randomUUID(),date,amount,sequence,source:'manual',createdAt:new Date().toISOString()}]};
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
export function reservedBills(data:WalletData, horizon:string) {
  return sumAmounts([data.budget?.bills??0,...(data.bills??[]).filter(bill=>!horizon||bill.due<=horizon).map(bill=>Math.max(0,bill.amount-bill.paid))]);
}
export function categoryExpenses(transactions:WalletTransaction[],start:string,end:string) {
  const groups=new Map<string,number>();
  for(const tx of transactions){if(tx.type!=='expense'||tx.date<start||tx.date>end)continue;const key=tx.category.trim();groups.set(key,sumAmounts([groups.get(key)??0,-tx.amount]));}
  return [...groups].map(([category,amount])=>({category,amount})).sort((a,b)=>b.amount-a.amount);
}
