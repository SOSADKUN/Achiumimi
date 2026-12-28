import type {OwnIdentity} from './model.ts';

/** Match a saved full name at the start of a bank recipient field, never an arbitrary substring. */
export function normalizeIdentity(value:string){return value.normalize('NFKC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('en-MY');}
export function validIdentity(value:string){const n=normalizeIdentity(value);return n.length>=2&&n.length<=120&&/\p{L}/u.test(n)&&!/[\r\n]/.test(value)&&!/^(?:reload|top ?up|transfer|duitnow|payment|cash|unknown|tng|e-?wallet)$/i.test(n);}
export function matchesIdentity(rules:OwnIdentity[],name:string|undefined,accountIdentifier?:string,allowReference=false){
 if(!name||!validIdentity(name))return false;
 const matches=rules.filter(r=>(normalizeIdentity(r.name)===normalizeIdentity(name)||(allowReference&&normalizeIdentity(name).startsWith(normalizeIdentity(r.name)+' '))));
 if(!matches.length)return false;
 const id=accountIdentifier?normalizeIdentity(accountIdentifier):'';
 // A rule with an account ID is useful only when the statement supplies it.
 return matches.some(r=>r.accountIdentifier?!!id&&normalizeIdentity(r.accountIdentifier)===id:!id);
}
export function rememberIdentity(rules:OwnIdentity[],name:string,makeId:()=>string):OwnIdentity[]{
 if(!validIdentity(name)||rules.some(r=>normalizeIdentity(r.name)===normalizeIdentity(name)))return rules;
 return [...rules,{id:makeId(),name:name.trim().replace(/\s+/gu,' ')}];
}

export function mergeReferenceIdentities(rules:OwnIdentity[]):OwnIdentity[]{
 return rules.filter(r=>!rules.some(base=>base.id!==r.id&&!base.accountIdentifier&&!r.accountIdentifier&&normalizeIdentity(r.name).startsWith(normalizeIdentity(base.name)+' ')));
}
