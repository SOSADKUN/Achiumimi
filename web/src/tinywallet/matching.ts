export type MatchRecord = {id: string; accountId: string; date: string; amount: number; description: string; reference?: string};
const normalise = (value: string) => value.trim().replace(/\s+/g, ' ').toLocaleLowerCase();

/** Suggestions always require review: repeated legitimate purchases are possible. */
export function duplicateCandidates(record: MatchRecord, existing: MatchRecord[]) {
  return existing.filter(item => item.id !== record.id && item.accountId === record.accountId && item.amount === record.amount &&
    ((record.reference && item.reference && normalise(record.reference) === normalise(item.reference)) ||
     (item.date === record.date && normalise(item.description) === normalise(record.description))));
}

/** A matching amount and date alone cannot prove an internal transfer. */
export function transferCandidates(record: MatchRecord, existing: MatchRecord[], maxDays = 3) {
  const date = Date.parse(`${record.date}T00:00:00Z`);
  if (!Number.isFinite(date) || !Number.isSafeInteger(record.amount) || !record.amount || !Number.isInteger(maxDays) || maxDays < 0) return [];
  return existing.filter(item => item.id !== record.id && item.accountId !== record.accountId && item.amount === -record.amount &&
    Math.abs(Date.parse(`${item.date}T00:00:00Z`) - date) <= maxDays * 86400000);
}

/** Each existing occurrence can match at most one incoming occurrence. */
export function matchOccurrences(incoming:MatchRecord[], existing:MatchRecord[], confirmedOverlap:boolean) {
  const used = new Set<string>();
  return incoming.map(record=>{
    const candidates=duplicateCandidates(record,existing).filter(item=>!used.has(item.id) && item.date===record.date && normalise(item.description)===normalise(record.description));
    if(!candidates.length)return {record,status:'new' as const};
    if(!confirmedOverlap)return {record,status:'review' as const,candidates:candidates.map(item=>item.id)};
    used.add(candidates[0].id);
    return {record,status:'matched' as const,existingId:candidates[0].id};
  });
}
