import {coverageGaps,type Coverage} from './coverage.ts';
import {sumAmounts} from './finance.ts';
import {appendConfirmedSnapshot,orderedSnapshots,type WalletAccount,type WalletTransaction,type ImportBatch} from './model.ts';

/** Snapshot boundaries are date-only, so transactions on either boundary require review. */
export function reconcileAccount(account:WalletAccount, transactions:WalletTransaction[], imports:ImportBatch[]) {
  const snapshots=orderedSnapshots(account.snapshots);
  const coverage:Coverage[]=imports.filter(batch=>batch.accountId===account.id&&batch.coverage).map(batch=>({accountId:account.id,batchId:batch.id,...batch.coverage!}));
  return snapshots.slice(1).map((end,index)=>{
    const start=snapshots[index];
    if(start.date>end.date)throw new Error('Ambiguous snapshot dates');
    const interval=transactions.filter(tx=>tx.accountId===account.id&&tx.date>=start.date&&tx.date<=end.date);
    const boundaries=interval.filter(tx=>tx.date===start.date||tx.date===end.date).map(tx=>tx.id);
    const movement=sumAmounts(interval.filter(tx=>tx.date>start.date&&tx.date<end.date).map(tx=>tx.amount));
    const expected=sumAmounts([start.amount,movement]);
    const difference=sumAmounts([end.amount,-expected]);
    return {start:start.date,end:end.date,movement,difference,boundaries,coverageComplete:coverageGaps(account.id,start.date,end.date,coverage).length===0};
  });
}

export function draftSnapshotDifference(account:WalletAccount,data:{transactions?:WalletTransaction[];imports?:ImportBatch[]},date:string,amount:number) {
  const draft=appendConfirmedSnapshot(account,date,amount);
  return reconcileAccount(draft,data.transactions??[],data.imports??[]).filter(interval=>interval.end===date).at(-1)??null;
}
