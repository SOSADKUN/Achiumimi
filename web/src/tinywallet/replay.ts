import type {ImportBatch,WalletTransaction} from './model.ts';

/** An identical file is not proof that every row was accepted previously. */
export function priorFileDecision(accountId:string, hash:string, sourceKey:string, batches:ImportBatch[], transactions:WalletTransaction[]) {
  const prior=batches.filter(batch=>batch.accountId===accountId&&batch.hash===hash);
  const rows=prior.flatMap(batch=>batch.fileRows??[]).filter(row=>row.sourceKey===sourceKey);
  if(rows.some(row=>row.outcome==='imported'&&transactions.some(tx=>tx.id===row.transactionId)))return 'confirmed' as const;
  if(rows.some(row=>row.outcome==='excluded')||prior.some(batch=>!batch.fileRows))return 'review' as const;
  return 'new' as const;
}
