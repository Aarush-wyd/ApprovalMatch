// Experimental document routing only. All examples are invented; no financial decisions use this model.
export const LABELS={approval:'Assistance approval',bill:'Provider bill',payment:'Payment / refund record',eob:'Insurance EOB'};
export const TRAIN={
 approval:[
 'Financial assistance approved. Your eligible hospital charges receive a full charity care discount.',
 'We approved your application for an eighty percent reduction of patient responsibility.',
 'Charity care determination: eligible services on the covered account are approved for assistance.',
 'Approval notice. Your financial assistance application meets the income requirements.',
 'Your request for hospital financial aid has been granted for the specified service period.',
 'Determination letter: we have awarded a seventy five percent assistance discount.',
 'Your charity care eligibility is confirmed. Please retain this approval letter.',
 'Financial aid approval applies to medically necessary care during the covered dates.',
 'We grant full financial assistance for eligible charges on your hospital account.',
 'Application decision: approved assistance with a reduced patient share for this period.',
 'Your completed charity care application was approved under the hospital financial assistance policy.',
 'Eligibility determination and approval of charity care discount for the listed account.'
 ],
 bill:[
 'Hospital billing statement. Patient balance due. Please pay the amount due by the due date.',
 'Account statement: total charges less insurance adjustment and payments leaves a balance due.',
 'Provider invoice. Current amount due for medical services. Send payment with this bill.',
 'Your hospital bill lists service date, account number, and patient responsibility.',
 'Medical center statement: balance forward, current charges, adjustments, and total due.',
 'Billing office invoice. Pay your outstanding patient balance using the payment coupon.',
 'Monthly patient statement. Amount due after insurance. Please remit by the due date.',
 'Clinic bill showing charges and remaining balance owed to the provider.',
 'This billing statement requests payment of the outstanding hospital account balance.',
 'Provider statement: your insurance has processed the charges and this amount is now due.',
 'Hospital invoice with a payment due date and a current balance to pay.',
 'Patient account bill: date of service and itemized charges. Payment requested.'
 ],
 payment:[
 'Payment receipt. Thank you for your payment. Transaction processed successfully.',
 'Refund confirmation. A credit has been returned to your original payment method.',
 'Card payment received. Receipt number and transaction date. Amount paid.',
 'Your payment was posted to the hospital account. Keep this receipt for your records.',
 'Refund issued for account overpayment. Transaction reference and amount refunded.',
 'Payment history: received funds, payment method, and confirmation number.',
 'This receipt confirms a completed payment by debit card for the amount shown.',
 'Account refund processed. Funds returned by check to the patient.',
 'Thank you. Your online payment has been completed and a receipt is enclosed.',
 'Patient payment confirmation with transaction ID, paid amount, and payment date.',
 'Refund receipt for a previously collected payment. Credit issued to card.',
 'Payments posted: transaction number, received date, and total paid.'
 ],
 eob:[
 'Explanation of benefits. This is not a bill. Allowed amount, plan paid, deductible, coinsurance.',
 'Insurance claim summary: billed charges, allowed amount, insurer payment, and member responsibility.',
 'Your health plan explanation of benefits shows claim adjudication and deductible applied.',
 'Not a bill. Benefits statement for medical claim with copay and plan discounts.',
 'Insurance EOB: claim number, provider charge, negotiated allowed amount, and plan payment.',
 'Explanation of benefits lists insurer paid, deductible, coinsurance and patient responsibility.',
 'Health insurance claim processed. Your plan benefits and member cost sharing are summarized.',
 'Benefits notice from the insurer: amount allowed, amount paid by plan, copayment.',
 'This insurance explanation is not a payment request. It describes how benefits were calculated.',
 'Adjudicated claim summary from health plan. Deductible and coinsurance applied to allowed charges.',
 'EOB from insurer: in network discount, plan covered amount, and member share.',
 'Health plan benefits statement with claim status, negotiated rate, and insurance payment.'
 ]};
export const HOLDOUT=[
 ['approval','The assistance committee granted our family a complete financial aid discount for eligible hospital services.'],
 ['approval','Please keep this decision notice confirming approval of your charity care application.'],
 ['approval','Hospital financial assistance is awarded at 100 percent for the covered treatment dates.'],
 ['approval','Eligibility review complete: your financial assistance request is approved.'],
 ['bill','The medical office asks you to pay the outstanding balance listed on this invoice.'],
 ['bill','Patient billing statement for your visit. Current balance due after adjustments.'],
 ['bill','Please return the payment coupon with the amount due on your hospital bill.'],
 ['bill','Account charges have been reviewed. This invoice requests the remaining patient balance.'],
 ['payment','Receipt: your card transaction completed and the payment was posted.'],
 ['payment','We issued a refund check for the overpayment recorded on your account.'],
 ['payment','Confirmation of funds received. The total paid appears with the transaction reference.'],
 ['payment','Your credit was returned to the original card. Retain this refund receipt.'],
 ['eob','Your insurer has processed the claim: allowed charge, deductible and coinsurance are shown.'],
 ['eob','Explanation of benefits only, not a bill. Amount paid by health plan and member share.'],
 ['eob','Insurance claim adjudication summary with negotiated amount and copayment.'],
 ['eob','Benefits statement: your health plan applied deductible to the allowed medical charge.']
];
const STOP=new Set('a an and are as at be been by for from has have in is it of on or our please the their this to was we were with your you'.split(' '));
export function tokenize(text){return String(text).toLowerCase().match(/[a-z]{2,}/g)?.filter(x=>!STOP.has(x))||[];}
export function train(data=TRAIN){const vocab=new Set(),counts={},totals={},docs={};let n=0;for(const [label,rows] of Object.entries(data)){counts[label]=new Map();totals[label]=0;docs[label]=rows.length;n+=rows.length;for(const row of rows)for(const t of tokenize(row)){vocab.add(t);counts[label].set(t,(counts[label].get(t)||0)+1);totals[label]++;}}return {vocab,counts,totals,docs,n};}
export const MODEL=train();
export function classify(text,model=MODEL){const all=tokenize(text),words=all.filter(w=>model.vocab.has(w));const unique=[...new Set(words)];if(unique.length<4||all.length===0||words.length/all.length<.3)return {label:'unknown',reason:'Too little recognizable evidence. Choose the type yourself.',scores:[],tokens:unique.length};const scores=Object.keys(model.docs).map(label=>({label,log:Math.log(model.docs[label]/model.n)+words.reduce((s,w)=>s+Math.log(((model.counts[label].get(w)||0)+1)/(model.totals[label]+model.vocab.size)),0)})).sort((a,b)=>b.log-a.log);const max=scores[0].log;const total=scores.reduce((s,v)=>s+Math.exp(v.log-max),0);for(const x of scores)x.score=Math.exp(x.log-max)/total;const top=scores[0],margin=top.log-scores[1].log;const unknown=top.score<.72||margin<1;const evidence=unique.map(token=>({token,weight:Math.log(((model.counts[top.label].get(token)||0)+1)/(model.totals[top.label]+model.vocab.size))-Math.log(((model.counts[scores[1].label].get(token)||0)+1)/(model.totals[scores[1].label]+model.vocab.size))})).filter(x=>x.weight>0).sort((a,b)=>b.weight-a.weight).slice(0,6);return {label:unknown?'unknown':top.label,suggested:top.label,scores,evidence,margin,tokens:unique.length,reason:unknown?'The model does not separate the document types clearly. Confirm manually.':'A suggested filing category, requiring your review.'};}
export function keywordBaseline(text){const t=text.toLowerCase();if(/explanation of benefits|\beob\b|not a bill/.test(t))return 'eob';if(/refund|receipt|transaction/.test(t))return 'payment';if(/approved|approval|awarded|granted/.test(t))return 'approval';if(/balance|invoice|amount due|billing statement/.test(t))return 'bill';return 'unknown';}
export function evaluate(){const labels=Object.keys(LABELS),matrix=Object.fromEntries(labels.map(l=>[l,Object.fromEntries([...labels,'unknown'].map(c=>[c,0]))]));let correct=0,answered=0,base=0;for(const [truth,text] of HOLDOUT){const r=classify(text);matrix[truth][r.label]++;if(r.label!=='unknown')answered++;if(r.label===truth)correct++;if(keywordBaseline(text)===truth)base++;}return {total:HOLDOUT.length,correct,answered,baseline:base,matrix,trainCount:MODEL.n};}
export const MODEL_EVALUATION=evaluate();
export const EXAMPLE_DOCS={approval:'FICTIONAL EXAMPLE\nFinancial assistance approval\nYour charity care application is approved for a 100% discount on eligible hospital charges. Covered account: DEMO-H01. Covered service date: 2026-09-15.',bill:'FICTIONAL EXAMPLE\nOverlake Medical Center & Clinics\nPatient billing statement\nAccount #: DEMO-H01\nDate of Service: 09/15/2026\nPatient balance due: $4,200.00\nPlease pay the amount due by the due date.',payment:'FICTIONAL EXAMPLE\nPayment receipt\nYour card payment of $600.00 was received and posted to account DEMO-H01. Transaction confirmation: DEMO-PAY-19. Keep this receipt for your records.',eob:'FICTIONAL EXAMPLE\nExplanation of benefits — this is not a bill.\nYour insurance claim was processed. Allowed amount, plan paid, deductible, coinsurance, and member responsibility appear below.'};
