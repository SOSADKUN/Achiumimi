/** Currency values are integer sen. Dates are ISO local calendar dates. */
export type Snapshot = { accountId: string; date: string; amount: number; time?: string; id?:string };
export type Transaction = {
  id: string; accountId: string; date: string; amount: number; time?: string; snapshotRelation?: 'included' | 'after'; snapshotId?:string;
  type: 'income' | 'expense' | 'transfer' | 'refund' | 'adjustment';
};

function money(value: number): number {
  if (!Number.isSafeInteger(value)) throw new Error('Amount must be integer minor units');
  return value;
}
export function sumAmounts(values: number[]): number {
  return values.reduce((sum, value) => money(sum + money(value)), 0);
}

export function parseAmount(value: string): number {
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) throw new Error('Invalid amount');
  const cents = Number(match[2]) * 100 + Number((match[3] || '').padEnd(2, '0'));
  return money(match[1] ? -cents : cents);
}

/** Date-only snapshots do not establish ordering within a day. */
export function balanceAtSnapshot(snapshot: Snapshot, transactions: Transaction[]) {
  let balance = money(snapshot.amount);
  const ambiguous: string[] = [];
  for (const transaction of transactions) {
    if (transaction.accountId !== snapshot.accountId) continue;
    money(transaction.amount);
    if (transaction.date === snapshot.date) {
      const validTime = (value:string|undefined) => value !== undefined && /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(value);
      const relation=snapshot.id ? (transaction.snapshotId===snapshot.id?transaction.snapshotRelation:undefined) : (transaction.snapshotId===undefined?transaction.snapshotRelation:undefined);
      if (relation === 'after') balance = money(balance + transaction.amount);
      else if (relation === 'included') continue;
      else if (validTime(snapshot.time) && validTime(transaction.time) && transaction.time! > snapshot.time!) balance = money(balance + transaction.amount);
      else if (!(validTime(snapshot.time) && validTime(transaction.time) && transaction.time! < snapshot.time!)) ambiguous.push(transaction.id);
    } else if (transaction.date > snapshot.date) balance = money(balance + transaction.amount);
  }
  return { balance, ambiguous };
}

/** A statement generated before the snapshot cannot contain a later posted transaction. */
export function statementPrecedesSnapshot(snapshot:Snapshot, generatedAt:string):boolean {
  if(!snapshot.time||!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(generatedAt)||!/^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(snapshot.time))return false;
  const cutoff=generatedAt.length===16?`${generatedAt}:59`:generatedAt;
  return cutoff<`${snapshot.date}T${snapshot.time}`;
}

export function latestSnapshot(snapshots: Snapshot[]): Snapshot | null {
  if (!snapshots.length) return null;
  const sorted = [...snapshots].sort((a, b) => b.date.localeCompare(a.date));
  if (sorted.length > 1 && sorted[0].date === sorted[1].date) throw new Error('Ambiguous snapshots');
  return sorted[0];
}

export function reportTotals(transactions: Transaction[], start: string, end: string) {
  let income = 0, expenses = 0;
  for (const transaction of transactions) {
    if (transaction.date < start || transaction.date > end) continue;
    const amount = money(transaction.amount);
    if (transaction.type === 'income' || transaction.type === 'refund') income = money(income + amount);
    if (transaction.type === 'expense') expenses = money(expenses - amount);
  }
  return { income, expenses };
}

export function planning(balance: number, protectedSavings: number, unpaidBills: number,
  remainingDays: number | null, targetDaily: number | null, budgetRemaining: number | null) {
  for (const value of [balance, protectedSavings, unpaidBills, targetDaily, budgetRemaining]) if (value !== null) money(value);
  if (protectedSavings < 0 || unpaidBills < 0 || (targetDaily !== null && targetDaily < 0)) throw new Error('Invalid planning amount');
  if (remainingDays !== null && (!Number.isSafeInteger(remainingDays) || remainingDays < 1)) throw new Error('Invalid planning horizon');
  const available = money(balance - protectedSavings - unpaidBills);
  const safe = budgetRemaining === null ? Math.max(0, available) : Math.max(0, Math.min(available, budgetRemaining));
  return { available, safe, dailyAllowance: remainingDays === null ? null : Math.floor(Math.max(0, available) / remainingDays),
    runwayDays: targetDaily ? Math.max(0, available) / targetDaily : null };
}
