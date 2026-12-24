export type PdfCell={text:string;x:number;y:number};
const months='January February March April May June July August September October November December'.split(' ');
function iso(d:string,m:string,y:string){const s=`${y}-${String(m).padStart(2,'0')}-${d.padStart(2,'0')}`;if(new Date(s+'T00:00:00Z').toISOString().slice(0,10)!==s)throw Error('Invalid date');return s;}
export function tngPassword(phone:string){let p=phone.replace(/[\s()-]/g,'');if(p.startsWith('+60'))p=p.slice(3);else if(p.startsWith('0'))p=p.slice(1);if(!/^1\d{8,9}$/.test(p))throw Error('Invalid Malaysian mobile number');return p;}
export function tngDirection(type:string):number|undefined {const t=type.toLowerCase().replace(/[^a-z0-9]/g,'');if(['payment','duitnowqr','duitnowqrtngd','paydirectpayment','transfertowallet'].includes(t))return -1;if(['duitnowreceivefrom','cashback','reload','receivefromwallet','directcredit','duitnowqrreversal'].includes(t))return 1;}
export function parseTngPages(pages:PdfCell[][]){
 const header=pages[0].map(c=>c.text).join(' ');if(!header.includes('TNG WALLET TRANSACTION HISTORY'))throw Error('Not a TNG statement');
 const dates=[...header.matchAll(/(\d{1,2}) ([A-Za-z]+) (\d{4})/g)];const range=/(\d{1,2}) ([A-Za-z]+) (\d{4})\s*-\s*(\d{1,2}) ([A-Za-z]+) (\d{4})/.exec(header);if(!range)throw Error('Missing statement period');
 const date=(d:string,m:string,y:string)=>iso(d,String(months.indexOf(m)+1),y);
 const start=date(range[1],range[2],range[3]),end=date(range[4],range[5],range[6]);
 const g=/(\d{1,2}) ([A-Za-z]+) (\d{4}) (\d{1,2}):(\d{2}) (AM|PM)/i.exec(header);if(!g)throw Error('Missing generation date');
 const generatedAt=date(g[1],g[2],g[3])+'T'+String(Number(g[4])%12+(g[6].toUpperCase()==='PM'?12:0)).padStart(2,'0')+':'+g[5];
 const records:{date:string;description:string;amount:number;references:string[];transactionType:string}[]=[];let previous:number|undefined;let opening=0;const refs=new Set<string>();
 const money=(s:string)=>{if(!/^RM\s*[\d,]+\.\d{2}$/.test(s))throw Error('Invalid TNG amount');return Math.round(Number(s.replace(/RM|,|\s/g,''))*100);};
 for(const page of pages){const anchors=page.filter(c=>c.x<80&&/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(c.text)).sort((a,b)=>a.y-b.y);
 for(let i=0;i<anchors.length;i++){const a=anchors[i],bottom=anchors[i+1]?.y??535;const cells=page.filter(c=>c.y>=a.y-2&&c.y<bottom-2);const col=(lo:number,hi:number,join=' ')=>cells.filter(c=>c.x>=lo&&c.x<hi).sort((a,b)=>Math.abs(a.y-b.y)<2?a.x-b.x:a.y-b.y).map(c=>c.text).join(join).trim();
 const status=col(80,135),rawType=col(135,229).replace(/\s/g,'').toLowerCase(),merged=/^(.*?)(\d{11})$/.exec(rawType),type=merged?merged[1]:rawType,ref=(merged?merged[2]:'')+col(229,294,''),description=col(294,455),value=money(col(650,750)),balance=money(col(750,842));
 if(status!=='Success')throw Error('Unsupported transaction status');if(!ref||!description||refs.has(ref))throw Error('Invalid or repeated reference');refs.add(ref);
 const direction=tngDirection(type);let amount:number;if(previous!==undefined){amount=balance-previous;if(Math.abs(amount)!==value||(direction!==undefined&&Math.sign(amount)!==direction))throw Error('Wallet balance mismatch');}else{if(direction===undefined)throw Error('Unknown opening transaction direction');amount=direction*value;opening=balance-amount;}
 const [d,m,y]=a.text.split('/');const day=iso(d,m,y);if(day<start||day>end||!amount)throw Error('Invalid transaction');records.push({date:day,description,amount,references:['TNG:'+ref],transactionType:type});previous=balance;
 }}
 if(!records.length)throw Error('No TNG transactions');return {records,errors:[],start,end,generatedAt,opening,closing:previous!};
}
