import test from 'node:test';
import assert from 'node:assert/strict';
import {parseAmount, balanceAtSnapshot, latestSnapshot, planning, reportTotals,statementPrecedesSnapshot} from '../src/tinywallet/finance.ts';
import {readCsv, parseMappedCsv} from '../src/tinywallet/parsers/csv.ts';
import {duplicateCandidates, transferCandidates, matchOccurrences} from '../src/tinywallet/matching.ts';
import {coverageGaps} from '../src/tinywallet/coverage.ts';
import {parsePublicBankCsv} from '../src/tinywallet/parsers/publicBank.ts';
import {totals,accountBalance,allocatedSavings,reservedBills,categoryExpenses,appendConfirmedSnapshot,orderedSnapshots} from '../src/tinywallet/model.ts';
import {reconcileAccount} from '../src/tinywallet/reconciliation.ts';
import {priorFileDecision} from '../src/tinywallet/replay.ts';
import {csvCell} from '../src/tinywallet/export.ts';
import {seal, openVault} from '../src/tinywallet/vault.ts';
import {incrementalMatch} from '../src/tinywallet/incremental.ts';
import {undoImport} from '../src/tinywallet/importUndo.ts';
import {parsePublicBankPages} from '../src/tinywallet/parsers/publicBankPdf.ts';
import {parseTngPages,tngPassword} from '../src/tinywallet/parsers/tng.ts';
import {applyIdentityRules,autoLink,classify,unlink} from '../src/tinywallet/transferLinks.ts';
import {matchesIdentity,rememberIdentity} from '../src/tinywallet/identities.ts';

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
test('initial and later imports respect independent snapshots and reporting',()=>{
 const accounts=[['bank',48216],['wallet',153],['cash',400]].map(([id,amount])=>({id,name:id,type:'other',snapshots:[{id:`${id}-s`,date:'2026-12-24',time:'14:00:00',amount}]}));
 const tx=(id,accountId,date,amount,type,extra={})=>({id,accountId,date,amount,type,description:id,category:'',source:'import',...extra});
 const historical=[tx('a','bank','2026-12-01',-500,'expense'),tx('b','wallet','2026-12-24',-100,'expense',{snapshotRelation:'included',snapshotId:'wallet-s'})];
 let result=accounts.map(a=>accountBalance(a,historical,'2026-12-24'));assert.deepEqual(result.map(x=>x.balance),[48216,153,400]);assert.ok(result.every(x=>!x.ambiguous.length));
 const later=[...historical,tx('in','wallet','2026-12-25',5000,'income'),tx('out','wallet','2026-12-26',-1000,'expense')];
 result=accounts.map(a=>accountBalance(a,later,'2026-12-26'));assert.deepEqual(result.map(x=>x.balance),[48216,4153,400]);
 const updated={...accounts[1],snapshots:[...accounts[1].snapshots,{id:'new',date:'2026-12-26',time:'14:00:00',amount:4153}]};
 const reviewed=later.map(x=>x.id==='out'?{...x,snapshotRelation:'included',snapshotId:'new'}:x);
 assert.deepEqual(accountBalance(updated,reviewed,'2026-12-26'),{balance:4153,ambiguous:[]});
 assert.deepEqual(accountBalance(updated,[...reviewed,tx('late','wallet','2026-12-26',-500,'expense',{time:'17:00:00'})],'2026-12-26'),{balance:3653,ambiguous:[]});
 assert.deepEqual(accountBalance(updated,[...reviewed,tx('unknown','wallet','2026-12-26',-500,'expense')],'2026-12-26').ambiguous,['unknown']);
});
test('incremental matching retains extra repeated occurrences and uses references',()=>{
 const base={accountId:'bank',date:'2026-12-21',amount:-500,description:'ABC Restaurant',source:'import'};
 const existing=[{...base,id:'1'},{...base,id:'2'}],incoming=[1,2,3].map(n=>({...base,id:`new${n}`}));
 assert.deepEqual(incrementalMatch(incoming,existing).map(x=>x.status),['skip','skip','new']);
 assert.equal(incrementalMatch([{...base,id:'x',references:['id-1']}],[{...base,id:'e',references:['id-1'],description:'changed'}])[0].status,'skip');
 assert.equal(incrementalMatch([{...base,id:'x',time:'15:00:00'}],[{...base,id:'e',time:'16:00:00'}])[0].status,'new');
});
test('statement generation only establishes earlier same-day records when timestamp evidence permits',()=>{
 const snapshot={accountId:'a',date:'2026-12-24',time:'14:00:00',amount:100};
 assert.equal(statementPrecedesSnapshot(snapshot,'2026-12-24T13:59'),true);
 assert.equal(statementPrecedesSnapshot(snapshot,'2026-12-24T14:00'),false);
 assert.equal(statementPrecedesSnapshot({...snapshot,time:undefined},'2026-12-24T13:00'),false);
});
test('undo restores an automatically linked counterpart and rejects edits',()=>{
 const before={id:'bank',accountId:'bank',date:'2026-12-25',amount:-10000,type:'expense',description:'Transfer',category:'',source:'import'};
 const bank={...before,type:'transfer',transferId:'pair'},wallet={...before,id:'wallet',accountId:'wallet',amount:10000,type:'transfer',transferId:'pair',batchId:'b'};
 const batch={id:'b',accountId:'wallet',hash:'x',createdAt:'2026-12-26T00:00:00Z',transactions:[{id:'wallet',fingerprint:JSON.stringify(wallet)}],linkChanges:[{before,afterFingerprint:JSON.stringify(bank),transferId:'pair'}]};
 const data={version:1,accounts:[],transactions:[bank,wallet],imports:[batch]};
 const undone=undoImport(data,batch);assert.deepEqual(undone.transactions,[before]);assert.deepEqual(undone.imports,[]);
 assert.throws(()=>undoImport({...data,transactions:[{...bank,description:'edited'},wallet]},batch));
 assert.throws(()=>undoImport({...data,imports:[batch,{...batch,id:'later'}]},batch));
});
test('synthetic Public Bank PDF cells preserve posted rows and exclude unposted rows',()=>{
 const cell=(text,x,y)=>({text,x,y});
 const pages=[[cell('Transaction History',5,5),cell('Search Date : 01 Dec 2026 to 28 Dec 2026',5,15),cell('28 Dec 2026 14:00:00',5,25),cell('21 Dec 2026',70,100),cell('DUITNOW QR DR NO: 123',150,100),cell('- RM 5.00',460,100),cell('22 Dec 2026',70,150),cell('Unposted',70,160),cell('Pending',150,150),cell('- RM 2.00',460,150)]];
 const parsed=parsePublicBankPages(pages);assert.equal(parsed.records.length,1);assert.equal(parsed.records[0].amount,-500);assert.equal(parsed.records[0].transactionType,'bank');assert.equal(parsed.pending,1);
});
test('Public Bank parser does not reduce a longer counterparty to the account holder prefix',()=>{
 const c=(text,x,y)=>({text,x,y});const pages=[[c('Transaction History',5,5),c('Account Holder : SIEW WEI HAN',5,10),c('Search Date : 01 Dec 2026 to 28 Dec 2026',5,15),c('28 Dec 2026 14:00:00',5,25),c('21 Dec 2026',70,100),c('DUITNOW DR NO: 123',150,100),c('SIEW WEI HAN SHOP',150,110),c('- RM 5.00',460,100)]];
 const record=parsePublicBankPages(pages).records[0];assert.equal(record.counterparty,'SIEW WEI HAN SHOP');assert.equal(matchesIdentity([{id:'i',name:'SIEW WEI HAN'}],record.counterparty),false);
});
test('synthetic TNG PDF cells check the running balance',()=>{
 const cell=(text,x,y)=>({text,x,y});
 const row=(date,y,type,ref,amount,balance)=>[cell(date,10,y),cell('Success',100,y),cell(type,150,y),cell(ref,240,y),cell('Synthetic',300,y),cell(amount,660,y),cell(balance,770,y)];
 const pages=[[cell('TNG WALLET TRANSACTION HISTORY 01 December 2026 - 28 December 2026 28 December 2026 02:00 PM',5,5),...row('21/12/2026',100,'payment','11111111111','RM 5.00','RM 95.00'),...row('22/12/2026',150,'reload','22222222222','RM 10.00','RM 105.00')]];
 const parsed=parseTngPages(pages);assert.deepEqual(parsed.records.map(x=>x.amount),[-500,1000]);assert.equal(parsed.opening,10000);assert.equal(parsed.closing,10500);assert.equal(tngPassword('+60 12-3456789'),'123456789');
});
test('automatic transfer linking preserves amounts and excludes QR payments',()=>{
 const bank={id:'bank',accountId:'bank',date:'2026-12-26',amount:-10000,type:'transfer',description:'DUITNOW DR NO: 123',category:'',source:'import',sourceType:'bankdirect',counterparty:'SYNTHETIC OWN PERSON'};
 const wallet={...bank,id:'wallet',accountId:'wallet',amount:10000,description:'Reload',type:'income',sourceType:'reload'};
 const linked=autoLink([bank,wallet],new Set(['wallet']),()=> 'pair');assert.ok(linked.every(x=>x.transferId==='pair'&&x.type==='transfer'));assert.deepEqual(reportTotals(linked,'2026-12-01','2026-12-31'),{income:0,expenses:0});
 const qr={...bank,description:'DUITNOW QR DR NO: 123',type:'expense'};
 assert.ok(autoLink([qr,wallet],new Set(['wallet']),()=> 'pair').every(x=>!x.transferId));
 const unrelated={...wallet,description:'Salary',type:'income',sourceType:'directcredit'};
 assert.ok(autoLink([bank,unrelated],new Set(['wallet']),()=> 'pair').every(x=>!x.transferId));
});
test('staged transfer imports affect only their own balances and not income or expenses',()=>{
 const accounts=[{id:'bank',name:'Bank',type:'bank',snapshots:[{id:'bank-s',date:'2026-12-20',amount:50000}]},{id:'tng',name:'TNG',type:'wallet',snapshots:[{id:'tng-s',date:'2026-12-20',amount:100}]}];
 const bank={id:'out',accountId:'bank',date:'2026-12-24',amount:-20000,type:'transfer',description:'Own transfer',category:'',source:'import',references:['PBB:200']};
 const received={id:'in',accountId:'tng',date:'2026-12-24',amount:20000,type:'transfer',description:'Own transfer',category:'',source:'import',references:['TNG:200']};
 const balance=(a,txs)=>accountBalance(a,txs,'2026-12-26').balance;
 assert.deepEqual(accounts.map(a=>balance(a,[bank])),[30000,100]);
 const linked=autoLink([bank,received],new Set(['in']),()=> 'pair');
 assert.equal(linked.length,2);assert.deepEqual(accounts.map(a=>balance(a,linked)),[30000,20100]);
 assert.equal(accounts.reduce((sum,a)=>sum+balance(a,linked),0),50100);
 assert.deepEqual(reportTotals(linked,'2026-12-01','2026-12-31'),{income:0,expenses:0});
 const unlinked=[bank,received];assert.deepEqual(accounts.map(a=>balance(a,unlinked)),accounts.map(a=>balance(a,linked)));
});
test('income, expense and transfer classifications do not change signed balance arithmetic',()=>{
 const a={id:'a',name:'A',type:'bank',snapshots:[{id:'s',date:'2026-12-20',amount:10000}]};
 const tx={id:'x',accountId:'a',date:'2026-12-21',amount:1500,type:'income',description:'x',category:'',source:'import'};
 assert.equal(accountBalance(a,[tx],'2026-12-22').balance,11500);
 assert.equal(accountBalance(a,[{...tx,type:'transfer'}],'2026-12-22').balance,11500);
 assert.equal(accountBalance(a,[{...tx,amount:-1500,type:'expense'}],'2026-12-22').balance,8500);
 assert.equal(accountBalance(a,[{...tx,amount:-1500,type:'transfer'}],'2026-12-22').balance,8500);
 assert.deepEqual(accountBalance(a,[{...tx,date:'2026-12-20',type:'transfer'}],'2026-12-22'),{balance:10000,ambiguous:['x']});
 assert.deepEqual(accountBalance(a,[{...tx,date:'2026-12-20',type:'transfer',snapshotId:'s',snapshotRelation:'included'}],'2026-12-22'),{balance:10000,ambiguous:[]});
});
test('distinct repeated own-transfer occurrences are paired one-to-one without extra records',()=>{
 const row=(id,accountId,date,amount,description,reference)=>({id,accountId,date,amount,type:'transfer',description,category:'',source:'import',references:[reference]});
 const bank=[row('b82','bank','2026-12-24',-8216,'DUITNOW DR NO: 100','PBB:100'),row('b50a','bank','2026-12-25',-5000,'DUITNOW DR NO: 101','PBB:101'),row('b50b','bank','2026-12-25',-5000,'DUITNOW DR NO: 102','PBB:102')];
 const wallet=[row('w82','tng','2026-12-24',8216,'Own reload','TNG:100'),row('w50a','tng','2026-12-25',5000,'Own reload','TNG:101'),row('w50b','tng','2026-12-25',5000,'Own reload','TNG:102')];
 let n=0;const result=autoLink([...bank,...wallet],new Set(wallet.map(x=>x.id)),()=>`pair-${++n}`);
 assert.equal(result.length,6);assert.equal(new Set(result.map(x=>x.transferId)).size,3);
 for(const id of new Set(result.map(x=>x.transferId))){const pair=result.filter(x=>x.transferId===id);assert.equal(pair.length,2);assert.equal(pair[0].amount+pair[1].amount,0);assert.notEqual(pair[0].accountId,pair[1].accountId);}
 assert.deepEqual(result.slice(0,3).map(x=>x.references[0]),['PBB:100','PBB:101','PBB:102']);
 const accounts=[{id:'bank',name:'Bank',type:'bank',snapshots:[{date:'2026-12-20',amount:50000}]},{id:'tng',name:'TNG',type:'wallet',snapshots:[{date:'2026-12-20',amount:100}]}];
 assert.deepEqual(accounts.map(a=>accountBalance(a,bank,'2026-12-26').balance),[31784,100]);
 assert.deepEqual(accounts.map(a=>accountBalance(a,result,'2026-12-26').balance),[31784,18316]);
 assert.deepEqual(reportTotals(result,'2026-12-01','2026-12-31'),{income:0,expenses:0});
 assert.deepEqual(incrementalMatch(bank.map(x=>({...x,id:`again-${x.id}`})),bank).map(x=>x.status),['skip','skip','skip']);
 const unequal=autoLink([...bank.slice(1),wallet[1]],new Set(['w50a']),()=> 'pair');assert.ok(unequal.every(x=>!x.transferId));
 const unconfirmed=autoLink([...bank.slice(1),...wallet.slice(1).map(x=>({...x,type:'income'}))],new Set(['w50a','w50b']),()=> 'pair');assert.ok(unconfirmed.every(x=>!x.transferId));
 const multipleDestinations=autoLink([...bank.slice(1),wallet[1],{...wallet[2],accountId:'other'}],new Set(['w50a','w50b']),()=> 'pair');assert.ok(multipleDestinations.every(x=>!x.transferId));
});
test('remembered names survive vault encryption and require exact normalized identity',async()=>{
 let rules=rememberIdentity([],'  SIEW   WEI HAN  ',()=> 'identity');
 rules=rememberIdentity(rules,'siew wei han',()=> 'duplicate');assert.equal(rules.length,1);
 const envelope=await seal({version:1,accounts:[],ownIdentities:rules},'synthetic identity password');
 assert.ok(!JSON.stringify(envelope).includes('SIEW'));const reopened=await openVault(envelope,'synthetic identity password');
 assert.equal(matchesIdentity(reopened.ownIdentities,'siew wei han'),true);
 assert.equal(matchesIdentity(reopened.ownIdentities,'SIEW WEI HAN MERCHANT'),false);
 const scoped=[{id:'s',name:'SIEW WEI HAN',accountIdentifier:'12345'}];
 assert.equal(matchesIdentity(scoped,'siew wei han'),false);assert.equal(matchesIdentity(scoped,'siew wei han','12345'),true);assert.equal(matchesIdentity(scoped,'siew wei han','99999'),false);
 assert.equal(rememberIdentity([],'Reload',()=> 'x').length,0);
});
test('identity-aware repeated transfers match with mixed classifications in either import order',()=>{
 const bank=(id,date,amount)=>({id,accountId:'bank',date,amount,type:'transfer',description:`DUITNOW DR NO: ${id}`,category:'',source:'import',sourceType:'bankdirect',counterparty:'SIEW WEI HAN',references:[`PBB:${id}`]});
 const wallet=(id,date,amount)=>({id,accountId:'tng',date,amount,type:'income',description:'siew wei han',category:'',source:'import',sourceType:'reload',counterparty:'siew wei han',references:[`TNG:${id}`]});
 const out=[bank('b1','2026-12-24',-8216),bank('b2','2026-12-25',-5000),bank('b3','2026-12-25',-5000)];
 const incoming=[wallet('w1','2026-12-24',8216),wallet('w2','2026-12-25',5000),wallet('w3','2026-12-25',5000)];
 for(const [first,second] of [[out,incoming],[incoming,out]]){let n=0;const result=autoLink([...first,...second],new Set(second.map(x=>x.id)),()=>`link${++n}`);assert.equal(result.length,6);assert.equal(new Set(result.map(x=>x.transferId)).size,3);assert.ok(result.every(x=>x.type==='transfer'));assert.deepEqual(reportTotals(result,'2026-12-01','2026-12-31'),{income:0,expenses:0});assert.deepEqual(result.map(x=>x.amount),[...first,...second].map(x=>x.amount));}
 const unknown=incoming.map(x=>({...x,counterparty:'ANOTHER PERSON'}));
 assert.ok(autoLink([...out,...unknown],new Set(unknown.map(x=>x.id)),()=> 'x').every(x=>!x.transferId));
});
test('manual corrections and unlink decisions block later automatic changes',()=>{
 const rules=[{id:'i',name:'SIEW WEI HAN'}];
 const bank={id:'b',accountId:'bank',date:'2026-12-25',amount:-5000,type:'transfer',description:'DUITNOW DR NO: 12',category:'',source:'import',sourceType:'bankdirect',counterparty:'SIEW WEI HAN'};
 const wallet={...bank,id:'w',accountId:'tng',amount:5000,type:'income',sourceType:'reload',description:'SIEW WEI HAN'};
 const corrected=classify([bank,wallet],'w','income');
 assert.equal(applyIdentityRules(corrected,rules)[1].type,'income');assert.ok(autoLink(corrected,new Set(['w']),()=> 'p',rules).every(x=>!x.transferId));
 const confirmed=classify(corrected,'w','transferIn');const linked=autoLink(confirmed,new Set(['w']),()=> 'p',rules);assert.ok(linked.every(x=>x.transferId==='p'));
 const detached=unlink(linked,'p');assert.ok(autoLink(detached,new Set(['b','w']),()=> 'new',rules).every(x=>!x.transferId));
 const changed=classify(linked,'w','income');assert.equal(changed.find(x=>x.id==='w').type,'income');assert.ok(changed.every(x=>!x.transferId));assert.equal(changed.find(x=>x.id==='b').autoMatchBlocked,true);
});
test('identity rules do not classify merchants or unrelated payments',()=>{
 const rules=[{id:'i',name:'SIEW WEI HAN'}],base={id:'x',accountId:'tng',date:'2026-12-25',amount:5000,type:'income',description:'SIEW WEI HAN',category:'',source:'import',counterparty:'SIEW WEI HAN'};
 assert.equal(applyIdentityRules([{...base,sourceType:'reload'}],rules)[0].type,'transfer');
 assert.equal(applyIdentityRules([{...base,amount:-5000,type:'expense',sourceType:'transfertowallet'}],rules)[0].type,'transfer');
 for(const type of ['payment','duitnowqr','directcredit'])assert.equal(applyIdentityRules([{...base,sourceType:type}],rules)[0].type,'income');
});
