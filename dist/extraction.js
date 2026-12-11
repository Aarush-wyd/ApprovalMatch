// Conservative candidates only: never inferred approval, coverage, or verification.
export function extractCandidates(text){
 const t=String(text).slice(0,30000),r={};
 const matches=pattern=>[...t.matchAll(pattern)].map(m=>m[1].trim());
 const unique=values=>{const u=[...new Set(values)];return u.length===1?u[0]:null;};
 const accounts=matches(/(?:covered\s+)?account(?:\s*(?:number|no\.?))?\s*(?:#\s*:|#|:)\s*([A-Z0-9][A-Z0-9-]{2,39})(?![A-Z0-9-])/gi);
 const account=unique(accounts);if(account)r.account=account;
 // A merged multi-account document needs manual entry; don't assign one account's amounts to another.
 if(new Set(accounts).size>1)return {};
 const uncertain=/\b(?:denied|pending|not approved|not an approval|no decision|under review|if approved|may qualify|could qualify|previously requested)\b/i.test(t);
 const insurance=/\b(?:explanation of benefits|not a bill)\b/i.test(t);
 const failed=/\b(?:payment (?:has )?failed|declined|no funds (?:were )?received|payment reversed)\b/i.test(t);
 if(!uncertain&&!insurance){const p=unique(matches(/(?:approved\s+discount|discount\s+approved|discount)\s*:?\s*(\d{1,3}(?:\.\d{1,2})?)\s*%/gi));if(p!==null&&Number(p)<=100)r.percent=p;}
 const date=(key,label)=>{const values=matches(new RegExp(label+'\\s*:?\\s*(\\d{4}-\\d{2}-\\d{2}|\\d{1,2}/\\d{1,2}/\\d{4})(?![\\d/-])','gi')).map(d=>{if(d.includes('/')){const [mo,day,year]=d.split('/');return year+'-'+mo.padStart(2,'0')+'-'+day.padStart(2,'0');}return d;});const d=unique(values);if(!d)return;const x=new Date(d+'T12:00:00Z');if(!Number.isNaN(x.getTime())&&x.toISOString().slice(0,10)===d)r[key]=d;};
 if(!uncertain&&!insurance){date('determined','(?:decision date|determination date|approval date)');date('from','(?:covered (?:care|services?) from|coverage start)');date('to','(?:covered (?:care|services?) through|coverage end)');}
 if(!insurance){date('service','(?:date of service|service date)');date('statement','statement date');}
 const amount=(key,label)=>{const values=matches(new RegExp('(?:'+label+')\\s*:?\\s*\\$?\\s*(\\d{1,3}(?:,\\d{3})+\\.\\d{2}|\\d+\\.\\d{2})(?![\\d.,])','gi')).map(s=>s.replaceAll(',',''));const s=unique(values);if(s!==null&&Number(s)<=1e9)r[key]=s;};
 if(!insurance){amount('balance','current balance|patient balance due|amount due');amount('original','responsibility before assistance|amount before assistance');if(!failed)amount('paid','total patient payments|total paid|payment amount');amount('refund','refunds received|refund amount');}
 return r;
}
export const CANDIDATE_LABELS={account:'Account number',percent:'Approved discount (%)',determined:'Approval date',from:'Covered care: from',to:'Covered care: through',service:'Service date',statement:'Statement date',balance:'Current balance ($)',original:'Before assistance ($)',paid:'Patient payments ($)',refund:'Refunds received ($)'};
export function stageCandidates(values,stage){const keys=[['account'],['percent','determined','from','to'],['account'],['service','statement','balance','original'],['paid','refund']][stage]||[];return Object.fromEntries(keys.filter(k=>Object.hasOwn(values,k)).map(k=>[k,values[k]]));}
