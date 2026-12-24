import type {WalletTransaction} from './model';
import {transferCandidates} from './matching';
export type Classification='income'|'expense'|'transferIn'|'transferOut'|'refund'|'adjustment';
export function classification(tx:WalletTransaction):Classification{return tx.type==='transfer'?(tx.amount>0?'transferIn':'transferOut'):tx.type;}
export function classify(txs:WalletTransaction[],id:string,value:Classification){const tx=txs.find(x=>x.id===id);if(!tx||tx.transferId)throw Error('Linked transaction');if((value==='income'||value==='transferIn'||value==='refund')&&tx.amount<=0||(value==='expense'||value==='transferOut')&&tx.amount>=0)throw Error('Direction mismatch');return txs.map(x=>x.id===id?{...x,type:value==='transferIn'||value==='transferOut'?'transfer' as const:value}:x);}
export function candidates(tx:WalletTransaction,txs:WalletTransaction[]){if(tx.transferId||tx.type==='refund'||tx.type==='adjustment')return [];const ids=new Set(transferCandidates(tx,txs).map(x=>x.id));return txs.filter(x=>ids.has(x.id)&&!x.transferId&&x.type!=='refund'&&x.type!=='adjustment'&&(tx.type==='transfer'||x.type==='transfer'));}
export function link(txs:WalletTransaction[],a:string,b:string,id:string){const tx=txs.find(x=>x.id===a);if(!tx||!candidates(tx,txs).some(x=>x.id===b))throw Error('Invalid pair');return txs.map(x=>x.id===a||x.id===b?{...x,type:'transfer' as const,transferId:id}:x);}
export function unlink(txs:WalletTransaction[],id:string){return txs.map(x=>x.transferId===id?{...x,transferId:undefined}:x);}

/** Auto-link only mutually unique, same-day candidates involving a newly imported entry. */
export function autoLink(txs:WalletTransaction[],newIds:ReadonlySet<string>,makeId:()=>string){
 const matches=(tx:WalletTransaction)=>candidates(tx,txs).filter(x=>x.date===tx.date);
 const pairs=txs.filter(x=>x.amount<0&&!x.transferId).flatMap(x=>{const m=matches(x);return m.length===1&&matches(m[0]).length===1&&(newIds.has(x.id)||newIds.has(m[0].id))?[[x.id,m[0].id]]:[];});
 let result=txs;for(const [a,b] of pairs)result=link(result,a,b,makeId());return result;
}
