import type {ImportBatch,WalletData} from './model.ts';

/** Undo only when imported records and automatically linked counterparts are unchanged. */
export function undoImport(data:WalletData,batch:ImportBatch):WalletData {
 const transactions=data.transactions??[],batches=data.imports??[],index=batches.findIndex(x=>x.id===batch.id);
 if(index<0||batches.some((x,i)=>i>index&&x.accountId===batch.accountId))throw Error('Later import');
 const relations=batch.reconciliationRelations??[];
 const account=data.accounts.find(a=>a.id===batch.accountId);
 if(batch.reconciliationSnapshotId&&account?.snapshots.at(-1)?.id!==batch.reconciliationSnapshotId)throw Error('Later balance snapshot');
 for(const r of relations){if(JSON.stringify(transactions.find(t=>t.id===r.id))!==r.afterFingerprint)throw Error('Changed reconciliation');}
 const original=transactions.map(t=>relations.find(r=>r.id===t.id)?.before??t);
 const changes=batch.linkChanges??[];
 for(const item of batch.transactions){const tx=transactions.find(x=>x.id===item.id);if(!tx||JSON.stringify(tx)!==item.fingerprint||(tx.transferId&&!changes.some(c=>c.transferId===tx.transferId)))throw Error('Changed import');}
 for(const change of changes){const current=original.find(x=>x.id===change.before.id);if(!current||JSON.stringify(current)!==change.afterFingerprint)throw Error('Changed counterpart');}
 const ids=new Set(batch.transactions.map(x=>x.id)),restore=new Map(changes.map(x=>[x.before.id,x.before]));
 return {...data,accounts:data.accounts.map(a=>a.id===batch.accountId&&batch.reconciliationSnapshotId?{...a,snapshots:a.snapshots.filter(s=>s.id!==batch.reconciliationSnapshotId)}:a),transactions:original.filter(x=>!ids.has(x.id)).map(x=>restore.get(x.id)??x),imports:batches.filter(x=>x.id!==batch.id)};
}
