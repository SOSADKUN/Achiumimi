import {readCsv} from './csv.ts';
import {parseAmount} from '../finance.ts';

export type PublicBankRecord = {date:string; description:string; amount:number; references:string[]};
const normalise=(s:string)=>s.trim().toLowerCase().replace(/\s+/g,' ');
function dateValue(raw:string):string {
  const text=raw.trim();
  const match=/^(\d{2})([\/-])(\d{2})\2(\d{4})$/.exec(text);
  const iso=match?`${match[4]}-${match[3]}-${match[1]}`:text;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||!Number.isFinite(Date.parse(`${iso}T00:00:00Z`))||new Date(`${iso}T00:00:00Z`).toISOString().slice(0,10)!==iso)throw new Error('Invalid date');
  return iso;
}
function amountValue(raw:string):number {
  const value=raw.trim();
  if(!value || value==='-')return 0;
  if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(value))throw new Error('Invalid amount');
  return parseAmount(value.replace(/,/g,''));
}

/** Based on the supplied column description; requires validation against a sanitised bank sample. */
export function parsePublicBankCsv(input:string) {
 const rows=readCsv(input), required=['transaction date','description','debit amount','credit amount'];
 const headerIndex=rows.findIndex(row=>required.every(name=>row.some(cell=>normalise(cell)===name)));
 if(headerIndex<0)throw new Error('Public Bank transaction header not found');
 const header=rows[headerIndex].map(normalise);
 if(required.some(name=>header.filter(cell=>cell===name).length!==1))throw new Error('Ambiguous header');
 const index=(name:string)=>header.indexOf(name);
 const referenceIndices=header.map((name,i)=>/^(cheque no\/ref no|reference [1-6])$/.test(name)?i:-1).filter(i=>i>=0);
 const records:PublicBankRecord[]=[], errors:{row:number;message:string}[]=[];
 rows.slice(headerIndex+1).forEach((row,i)=>{
  if(row.every(cell=>!cell.trim()))return;
  try {
   if(required.some(name=>index(name)>=row.length))throw new Error('Missing column');
   const debit=amountValue(row[index('debit amount')]),credit=amountValue(row[index('credit amount')]);
   if((debit===0)===(credit===0))throw new Error('Expected one nonzero debit or credit');
   const description=row[index('description')].trim();if(!description)throw new Error('Missing description');
   records.push({date:dateValue(row[index('transaction date')]),description,amount:credit-debit,references:referenceIndices.map(n=>(row[n]??'').trim()).filter(Boolean)});
  }catch(error){errors.push({row:headerIndex+i+2,message:error instanceof Error?error.message:'Invalid row'});}
 });
 // Account numbers are deliberately not returned. Metadata is not proof of complete coverage.
 const metadata:Record<string,string>={};
 for(const row of rows.slice(0,headerIndex)){const key=normalise(row[0]??'').replace(/:$/,'');if(['account type','from date','to date','generation date','generation time'].includes(key))metadata[key]=(row[1]??'').trim();}
 return {records,errors,metadata,coverage:'unknown' as const};
}