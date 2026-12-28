import type {WalletTransaction} from './model';
import type {OwnIdentity} from './model';
import {transferCandidates} from './matching.ts';
import {matchesIdentity,normalizeIdentity,validIdentity} from './identities.ts';
export type Classification='income'|'expense'|'transferIn'|'transferOut'|'refund'|'adjustment';
export function classification(tx:WalletTransaction):Classification{return tx.type==='transfer'?(tx.amount>0?'transferIn':'transferOut'):tx.type;}
export function classify(txs:WalletTransaction[],id:string,value:Classification){const tx=txs.find(x=>x.id===id);if(!tx)throw Error('Missing transaction');if((value==='income'||value==='transferIn'||value==='refund')&&tx.amount<=0||(value==='expense'||value==='transferOut')&&tx.amount>=0)throw Error('Direction mismatch');return txs.map(x=>x.id===id?{...x,type:value==='transferIn'||value==='transferOut'?'transfer' as const:value,transferId:undefined,classificationOrigin:'manual' as const,autoMatchBlocked:value==='transferIn'||value==='transferOut'?false:true}:tx.transferId&&x.transferId===tx.transferId?{...x,transferId:undefined,autoMatchBlocked:true}:x);}
export function candidates(tx:WalletTransaction,txs:WalletTransaction[]){if(tx.transferId||tx.type==='refund'||tx.type==='adjustment')return [];const ids=new Set(transferCandidates(tx,txs).map(x=>x.id));return txs.filter(x=>ids.has(x.id)&&!x.transferId&&x.type!=='refund'&&x.type!=='adjustment'&&(tx.type==='transfer'||x.type==='transfer'));}
export function link(txs:WalletTransaction[],a:string,b:string,id:string){const tx=txs.find(x=>x.id===a);if(!tx||!candidates(tx,txs).some(x=>x.id===b))throw Error('Invalid pair');return txs.map(x=>x.id===a||x.id===b?{...x,type:'transfer' as const,transferId:id,classificationOrigin:x.type==='transfer'?x.classificationOrigin:'auto' as const}:x);}
export function unlink(txs:WalletTransaction[],id:string){return txs.map(x=>x.transferId===id?{...x,transferId:undefined,autoMatchBlocked:true}:x);}

/** Apply remembered identities only to eligible, unmodified imported transfers. */
export function applyIdentityRules(txs:WalletTransaction[],identities:OwnIdentity[]){
 return txs.map(tx=>{
  const eligible=tx.source==='import'&&!tx.transferId&&!tx.autoMatchBlocked&&tx.classificationOrigin!=='manual'&&((tx.amount>0&&/^(?:reload|duitnowreceivefrom|receivefromwallet)$/i.test(tx.sourceType??''))||(tx.amount<0&&/^(?:bankdirect|transfertowallet)$/i.test(tx.sourceType??'')));
  return eligible&&matchesIdentity(identities,tx.counterparty,tx.counterpartyAccount,tx.sourceType==='bankdirect')?{...tx,type:'transfer' as const,classificationOrigin:'identity' as const}:tx;
 });
}

/** Link unique candidates and equivalent, explicitly classified own-transfer occurrences. */
export function autoLink(txs:WalletTransaction[],newIds:ReadonlySet<string>,makeId:()=>string,identities:OwnIdentity[]=[]){
 const qr=(tx:WalletTransaction)=>/^DUITNOW\s+QR\s+DR\s+NO\s*:/i.test(tx.description.trim())||/^(?:payment|duitnowqr|duitnowqrtngd|paydirectpayment)$/i.test(tx.sourceType??'');
 const sourceEligible=(tx:WalletTransaction)=>tx.source==='import'&&tx.classificationOrigin!=='manual'&&((tx.amount>0&&/^(?:reload|duitnowreceivefrom|receivefromwallet)$/i.test(tx.sourceType??''))||(tx.amount<0&&/^(?:bankdirect|transfertowallet)$/i.test(tx.sourceType??'')));
 const samePerson=(a:WalletTransaction,b:WalletTransaction)=>!!a.counterparty&&!!b.counterparty&&validIdentity(a.counterparty)&&normalizeIdentity(a.counterparty)===normalizeIdentity(b.counterparty)&&(!a.counterpartyAccount||!b.counterpartyAccount||normalizeIdentity(a.counterpartyAccount)===normalizeIdentity(b.counterpartyAccount));
 const confirmed=(tx:WalletTransaction)=>matchesIdentity(identities,tx.counterparty,tx.counterpartyAccount,tx.sourceType==='bankdirect');
 const compatible=(a:WalletTransaction,b:WalletTransaction)=>{
  if(a.autoMatchBlocked||b.autoMatchBlocked||qr(a)||qr(b))return false;
  if(a.counterparty&&b.counterparty&&!samePerson(a,b))return false;
  if(a.type==='transfer'&&b.type==='transfer')return true;
  const own=a.type==='transfer'?a:b.type==='transfer'?b:undefined,other=own===a?b:a;
  if(!own||!sourceEligible(other))return false;
  return samePerson(own,other)||confirmed(other);
 };
 const matches=(tx:WalletTransaction)=>candidates(tx,txs).filter(x=>x.date===tx.date&&compatible(tx,x));
 const pairs=txs.filter(x=>x.amount<0&&!x.transferId).flatMap(x=>{const m=matches(x);return m.length===1&&matches(m[0]).length===1&&(newIds.has(x.id)||newIds.has(m[0].id))?[[x.id,m[0].id]]:[];});
 let result=txs;for(const [a,b] of pairs)result=link(result,a,b,makeId());
 // Repeated equal amounts are indistinguishable across institutions. Pair by
 // occurrence only when both sides are already confirmed own transfers, each
 // direction belongs to one account, and all occurrences can be paired.
 const groups=new Map<string,WalletTransaction[]>();
 for(const tx of result){if(tx.transferId||tx.autoMatchBlocked||qr(tx)||!tx.amount||(tx.type!=='transfer'&&!sourceEligible(tx)))continue;const key=JSON.stringify([tx.date,Math.abs(tx.amount)]);groups.set(key,[...(groups.get(key)??[]),tx]);}
 for(const group of groups.values()){
  const outgoing=group.filter(tx=>tx.amount<0),incoming=group.filter(tx=>tx.amount>0);
  if(outgoing.length<2||outgoing.length!==incoming.length||new Set(outgoing.map(x=>x.accountId)).size!==1||new Set(incoming.map(x=>x.accountId)).size!==1||outgoing[0].accountId===incoming[0].accountId)continue;
  if(!outgoing.every(a=>incoming.every(b=>compatible(a,b))) )continue;
  // A pair must involve this import; leave the entire group unchanged if
  // this cannot be achieved rather than manufacturing a historical link.
  const orderedIn=[...incoming.filter(x=>!newIds.has(x.id)),...incoming.filter(x=>newIds.has(x.id))];
  const orderedOut=[...outgoing.filter(x=>newIds.has(x.id)),...outgoing.filter(x=>!newIds.has(x.id))];
  if(orderedOut.some((x,i)=>!newIds.has(x.id)&&!newIds.has(orderedIn[i].id)))continue;
  for(let i=0;i<orderedOut.length;i++)result=link(result,orderedOut[i].id,orderedIn[i].id,makeId());
 }
 return result;
}
