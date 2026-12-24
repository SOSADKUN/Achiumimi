import test from 'node:test';
import assert from 'node:assert/strict';
import {parseAmount, balanceAtSnapshot, latestSnapshot, planning, reportTotals} from '../src/tinywallet/finance.ts';
import {readCsv, parseMappedCsv} from '../src/tinywallet/parsers/csv.ts';
import {duplicateCandidates, transferCandidates, matchOccurrences} from '../src/tinywallet/matching.ts';
import {coverageGaps} from '../src/tinywallet/coverage.ts';
import {parsePublicBankCsv} from '../src/tinywallet/parsers/publicBank.ts';
import {totals,accountBalance,allocatedSavings,reservedBills,categoryExpenses,appendConfirmedSnapshot,orderedSnapshots} from '../src/tinywallet/model.ts';
import {reconcileAccount} from '../src/tinywallet/reconciliation.ts';
import {priorFileDecision} from '../src/tinywallet/replay.ts';
import {csvCell} from '../src/tinywallet/export.ts';
import {seal, openVault} from '../src/tinywallet/vault.ts';

test('currency uses exact minor units and rejects excess precision', () => {
  assert.equal(parseAmount('-12.3'), -1230);
  assert.equal(parseAmount('0.01'), 1);
  for (const value of ['1.001', 'NaN', '1e4', '9007199254740992']) assert.throws(() => parseAmount(value));
});
test('older records are not deducted twice and same-day records need review', () => {
  const snapshot = {accountId:'a', date:'2026-02-01', amount:10000};
  const tx = (id, date, amount) => ({id, date, amount, accountId:'a', type:'expense'});
  assert.deepEqual(balanceAtSnapshot(snapshot, [tx('old','2026-01-31',-500),tx('same','2026-02-01',-100),tx('new','2026-02-02',-200)]), {balance:9800, ambiguous:['same']});
  assert.equal(latestSnapshot([snapshot,{...snapshot,date:'2026-01-01',amount:1}]), snapshot);
  assert.throws(() => latestSnapshot([snapshot,snapshot]));
});
test('a newer same-day snapshot requires review of relationships confirmed for an older snapshot', () => {
  const account={id:'a',name:'Bank',type:'bank',snapshots:[{id:'first',date:'2026-01-01',amount:10000,sequence:0}]};
  const tx={id:'x',accountId:'a',date:'2026-01-01',amount:-1000,type:'expense',description:'Shop',category:'',source:'manual',snapshotRelation:'after',snapshotId:'first'};
  assert.deepEqual(accountBalance(account,[tx],'2026-01-01'),{balance:9000,ambiguous:[]});
  const updated=appendConfirmedSnapshot(account,'2026-01-01',9000);
  assert.deepEqual(accountBalance(updated,[tx],'2026-01-01'),{balance:9000,ambiguous:['x']});
  assert.deepEqual(accountBalance(updated,[{...tx,snapshotRelation:'included',snapshotId:updated.snapshots[1].id}],'2026-01-01'),{balance:9000,ambiguous:[]});
  assert.deepEqual(reconcileAccount(updated,[tx],[])[0].boundaries,['x']);
  assert.throws(()=>orderedSnapshots([{date:'2026-01-01',amount:1},{date:'2026-01-01',amount:2}]));
  const legacy=appendConfirmedSnapshot({id:'a',name:'Legacy',type:'bank',snapshots:[{date:'2026-01-01',amount:1}]},'2026-01-01',2);
  assert.deepEqual(orderedSnapshots(legacy.snapshots).map(s=>s.sequence),[0,1]);
});
test('snapshot time distinguishes earlier, later and unknown same-day transactions', () => {
  const snapshot={accountId:'bank',date:'2026-12-22',time:'14:00:00',amount:500000};
  const tx=(id,time)=>({id,accountId:'bank',date:snapshot.date,time,amount:-5000,type:'expense'});
  assert.deepEqual(balanceAtSnapshot(snapshot,[tx('before','12:00:00'),tx('after','19:00:00'),tx('unknown',undefined)]),{balance:495000,ambiguous:['unknown']});
  assert.deepEqual(balanceAtSnapshot(snapshot,[{...tx('resolved',undefined),snapshotRelation:'included'}]),{balance:500000,ambiguous:[]});
});
test('reports exclude transfers and adjustments and treat refunds as income in their receipt period', () => {
  const tx = (type, amount) => ({id:type,accountId:'a',date:'2026-01-01',type,amount});
  assert.deepEqual(reportTotals([tx('income',10000),tx('expense',-3000),tx('refund',500),tx('transfer',-2000),tx('adjustment',100)],'2026-01-01','2026-01-31'),{income:10500,expenses:3000});
  assert.deepEqual(reportTotals([{...tx('expense',-20000),date:'2026-12-28'},{...tx('refund',20000),date:'2027-01-03'}],'2027-01-01','2027-01-31'),{income:20000,expenses:0});
});
test('planning handles limits, shortfalls, missing horizons and zero targets', () => {
  assert.deepEqual(planning(850000,650000,80000,10,3000,22000),{available:120000,safe:22000,dailyAllowance:12000,runwayDays:40});
  assert.deepEqual(planning(100,200,0,null,0,null),{available:-100,safe:0,dailyAllowance:null,runwayDays:null});
  assert.throws(() => planning(1,0,0,0,0,null));
});
test('mapped CSV handles quoted data and reports invalid rows', () => {
  const result = parseMappedCsv('Date,Description,Amount\r\n2026-01-02,"Shop, A",-12.50\r\n2026-02-30,Bad,10\r\n', {date:0,description:1,amount:2}, true);
  assert.deepEqual(result.rows, [{date:'2026-01-02',description:'Shop, A',amount:-1250,reference:undefined}]);
  assert.equal(result.errors[0].row,3);
  assert.throws(() => readCsv('"unclosed'));
  assert.throws(() => parseMappedCsv('',{date:0,description:0,amount:1},true));
});
test('matching only proposes candidates and does not treat repeated purchases as confirmed duplicates', () => {
  const a = {id:'a', accountId:'bank', date:'2026-01-01', amount:-1000, description:'Shop'};
  const repeated = {...a,id:'b'};
  const transfer = {...a,id:'c',accountId:'wallet',date:'2026-01-03',amount:1000};
  assert.deepEqual(duplicateCandidates(a,[repeated]),[repeated]);
  assert.deepEqual(transferCandidates(a,[transfer]),[transfer]);
  assert.deepEqual(transferCandidates(a,[{...transfer,date:'2026-01-10'}]),[]);
});
test('CSV cells prevent spreadsheet formula execution and quote embedded text', () => {
  assert.equal(csvCell('  =1+1'), '"\'  =1+1"');
  assert.equal(csvCell('a"b'), '"a""b"');
});
test('vault encrypts data and rejects incorrect credentials or modified ciphertext', async () => {
  const payload = await seal({amount:12345}, 'a long test passphrase');
  assert.ok(!JSON.stringify(payload).includes('12345'));
  assert.deepEqual(await openVault(payload, 'a long test passphrase'), {amount:12345});
  await assert.rejects(openVault(payload, 'wrong passphrase'));
  const bytes = Uint8Array.from(atob(payload.ciphertext), c => c.charCodeAt(0));
  bytes[0] ^= 1;
  await assert.rejects(openVault({...payload,ciphertext:btoa(String.fromCharCode(...bytes))}, 'a long test passphrase'));
});
test('partial-day coverage does not hide the remainder of that day or another account gap', () => {
  const coverage=[{accountId:'bank',start:'2026-12-01',end:'2026-12-21',completeness:'complete',batchId:'one'}, {accountId:'bank',start:'2026-12-22',end:'2026-12-22',completeness:'partial',batchId:'one'}];
  assert.deepEqual(coverageGaps('bank','2026-12-01','2026-12-31',coverage),[{start:'2026-12-22',end:'2026-12-31'}]);
  assert.deepEqual(coverageGaps('cash','2026-12-21','2026-12-22',coverage),[{start:'2026-12-21',end:'2026-12-22'}]);
  const partial=[{accountId:'bank',start:'2026-12-01',end:'2026-12-22',completeness:'partial',completeBeforeEnd:true,batchId:'first'},{accountId:'bank',start:'2026-12-23',end:'2026-12-31',completeness:'complete',batchId:'next'}];
  assert.deepEqual(coverageGaps('bank','2026-12-01','2026-12-31',partial),[{start:'2026-12-22',end:'2026-12-22'}]);
});
test('one existing purchase matches at most one repeated imported occurrence', () => {
  const one={id:'old',accountId:'bank',date:'2026-12-22',amount:-1500,description:'Restaurant A'};
  const incoming=[1,2,3].map(n=>({...one,id:String(n)}));
  assert.deepEqual(matchOccurrences(incoming,[one],true).map(x=>x.status),['matched','new','new']);
  assert.deepEqual(matchOccurrences(incoming,[one],false).map(x=>x.status),['review','review','review']);
});
test('Public Bank parser tolerates metadata and irregular rows while reporting invalid records', () => {
  const csv='Account Number,123456\nFrom Date,01/12/2026\n\nTransaction Date,Description,Debit Amount,Credit Amount,Reference 1,Reference 2\n22/12/2026,"Shop, A","1,200.50",,ref\n23/12/2026,Refund,,200.00,,other\n24/12/2026,Bad,10,10\n';
  const result=parsePublicBankCsv(csv);
  assert.deepEqual(result.records,[{date:'2026-12-22',description:'Shop, A',amount:-120050,references:['ref']},{date:'2026-12-23',description:'Refund',amount:20000,references:['other']}]);
  assert.equal(result.errors[0].row,7);
  assert.equal(result.coverage,'unknown');
  assert.ok(!JSON.stringify(result.metadata).includes('123456'));
});
test('historical imports, new expenses and confirmed internal transfers use snapshots correctly', () => {
  const accounts=[['bank',500000],['wallet',30000],['cash',10000]].map(([id,amount])=>({id,name:id,type:'other',snapshots:[{date:'2026-12-22',amount}]}));
  const tx=(id,accountId,date,amount,type,extra={})=>({id,accountId,date,amount,type,description:id,category:'',source:'manual',...extra});
  const transactions=[tx('old','bank','2026-12-01',-1500,'expense'),tx('new','bank','2026-12-22',-2000,'expense',{snapshotRelation:'after'}),tx('out','bank','2026-12-22',-10000,'transfer',{snapshotRelation:'after'}),tx('in','wallet','2026-12-22',10000,'transfer',{snapshotRelation:'after'})];
  const result=totals({version:1,accounts,transactions},'2026-12-01','2026-12-31');
  assert.equal(result.balance,538000);assert.equal(result.expenses,3500);assert.equal(result.income,0);assert.deepEqual(result.ambiguous,[]);
  const plan=planning(result.balance,300000,50000,10,null,null);assert.equal(plan.available,188000);assert.equal(plan.dailyAllowance,18800);
});
test('savings allocations are subdivisions and only unpaid bills within horizon are reserved', () => {
  const data={version:1,accounts:[],budget:{protectedSavings:300000,bills:10000,spendingLimit:null,targetDaily:null,endDate:'2026-12-31'},goals:[{id:'g',name:'Goal',target:200000,allocated:100000}],bills:[{id:'one',name:'Bill',amount:50000,paid:20000,due:'2026-12-25'},{id:'two',name:'Later',amount:9000,paid:0,due:'2027-02-01'}]};
  assert.equal(allocatedSavings(data),100000);
  assert.equal(reservedBills(data,'2026-12-31'),40000);
  assert.equal(planning(600000,data.budget.protectedSavings,reservedBills(data,'2026-12-31'),10,null,null).available,260000);
});
test('future snapshots and future transactions do not change a current recorded balance', () => {
  const account={id:'a',name:'Bank',type:'bank',snapshots:[{date:'2026-12-20',amount:10000},{date:'2026-12-30',amount:90000}]};
  const tx={id:'later',accountId:'a',date:'2026-12-28',amount:-1000,type:'expense',description:'Later',category:'',source:'manual'};
  assert.deepEqual(accountBalance(account,[tx],'2026-12-23'),{balance:10000,ambiguous:[]});
});
test('reconciliation recalculates differences without guessing boundary-day transactions', () => {
 const account={id:'a',name:'Bank',type:'bank',snapshots:[{date:'2026-12-20',amount:500000},{date:'2026-12-22',amount:450000}]};
 const tx={id:'one',accountId:'a',date:'2026-12-21',amount:-50000,type:'expense',description:'Synthetic',category:'',source:'import'};
 assert.equal(reconcileAccount(account,[],[])[0].difference,-50000);
 const result=reconcileAccount(account,[tx],[{id:'batch',accountId:'a',coverage:{start:'2026-12-20',end:'2026-12-22',completeness:'complete'}}])[0];
 assert.equal(result.difference,0);assert.equal(result.coverageComplete,true);
 assert.deepEqual(reconcileAccount(account,[{...tx,date:'2026-12-22'}],[])[0].boundaries,['one']);
});
test('reimport only excludes rows with retained prior evidence', () => {
 const batch={id:'b',accountId:'a',hash:'hash',createdAt:'2026-12-23',transactions:[],fileRows:[{sourceKey:'first',outcome:'imported',transactionId:'t1'},{sourceKey:'second',outcome:'excluded'}]};
 const transactions=[{id:'t1'}];
 assert.equal(priorFileDecision('a','hash','first',[batch],transactions),'confirmed');
 assert.equal(priorFileDecision('a','hash','second',[batch],transactions),'review');
 assert.equal(priorFileDecision('a','hash','first',[batch],[]),'new');
 assert.equal(priorFileDecision('a','hash','first',[{...batch,fileRows:undefined}],transactions),'review');
 assert.equal(priorFileDecision('other','hash','first',[batch],transactions),'new');
});
test('category spending excludes transfers and refunds', () => {
 const tx=(id,type,amount,category)=>({id,accountId:'a',date:'2026-12-20',amount,type,category,description:id,source:'manual'});
 assert.deepEqual(categoryExpenses([tx('1','expense',-1000,'Food'),tx('2','expense',-500,'Food'),tx('3','refund',1000,'Food'),tx('4','transfer',-2000,'Food')],'2026-12-01','2026-12-31'),[{category:'Food',amount:1500}]);
});
