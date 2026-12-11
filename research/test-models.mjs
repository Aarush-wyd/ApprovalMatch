import {createWorker} from 'tesseract.js';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {classify,evaluate,keywordBaseline} from '../dist/document-model.js';
import {extractCandidates} from '../dist/extraction.js';
const root=path.resolve(import.meta.dirname,'..');
const fixtures=JSON.parse(await readFile(path.join(root,'research/ocr-fixtures/manifest.json')));
const worker=await createWorker('eng',1,{langPath:path.join(root,'dist/assets/ocr'),cacheMethod:'none'});await worker.setParameters({tessedit_pageseg_mode:'3'});
const norm=t=>t.toLowerCase().replace(/\s+/g,' ').trim();
function distance(a,b){let previous=Array.from({length:b.length+1},(_,i)=>i);for(let i=0;i<a.length;i++){const row=[i+1];for(let j=0;j<b.length;j++)row.push(Math.min(row[j]+1,previous[j+1]+1,previous[j]+(a[i]===b[j]?0:1)));previous=row;}return previous[b.length];}
let totalChars=0,charEdits=0,fieldTotal=0,fieldCorrect=0;const rows=[];
try{for(const f of fixtures){const start=Date.now();const {data}=await worker.recognize(path.join(root,'research/ocr-fixtures',f.file));const gold=norm(f.text),actual=norm(data.text),edits=distance(gold,actual),expectedFields=f.expectedFields,actualFields=extractCandidates(data.text);const fields=Object.entries(expectedFields).map(([key,value])=>({key,expected:value,actual:actualFields[key]??null,correct:actualFields[key]===value}));fieldTotal+=fields.length;fieldCorrect+=fields.filter(x=>x.correct).length;totalChars+=gold.length;charEdits+=edits;rows.push({...f,text:undefined,extracted:data.text,cer:edits/gold.length,fields,predictedType:classify(data.text).label,ms:Date.now()-start});console.log(f.file, 'CER', (edits/gold.length*100).toFixed(2)+'%', 'fields',fields.filter(x=>x.correct).length+'/'+fields.length);}}finally{await worker.terminate();}
const challenge=[
 ['approval','Your hospital approved financial assistance for eligible services. The final charity care determination grants a discount on patient responsibility.'],
 ['bill','Current patient billing statement. Balance due after insurance payments and adjustments. Please pay the outstanding hospital invoice.'],
 ['payment','Refund receipt. The hospital returned your overpayment to the original payment card. Transaction confirmation attached.'],
 ['eob','Insurance explanation of benefits. This is not a bill. Your health plan processed the claim and applied deductible and coinsurance.'],
 ['unknown','Your financial assistance application is pending review. This notice is not an approval. No discount has been determined.'],
 ['unknown','Financial assistance denied. Your charity care request was not approved. Contact the hospital for reconsideration.'],
 ['unknown','The payment has failed. No funds were received. This is not a payment receipt.'],
 ['unknown','Approved assistance and payment receipt with insurance explanation of benefits. Mixed records merged into one document.'],
 ['unknown','Soccer practice begins at four. Bring shoes and water.'],
 ['unknown','Invoice for a bicycle repair. Balance due after payment. Transaction receipt and refund policy enclosed.'],
 ['unknown','Your account password reset request was approved. Security confirmation and reference attached.'],
 ['unknown','Please send more documentation. No decision yet.']
].map(([truth,text])=>({truth,text,predicted:classify(text).label,baseline:keywordBaseline(text)}));
const dev=evaluate();
const results={ready:true,date:'2026-10-24',scope:'Synthetic English printed documents; not patient or physical camera validation. OCR and classification model weights and thresholds are unchanged. Candidate-parser bugs were fixed during development; fields are scored against manually specified values.',ocr:{images:rows.length,cerPercent:Number((100*charEdits/totalChars).toFixed(2)),fieldCorrect,fieldTotal,typeCorrect:rows.filter((r,i)=>r.predictedType===fixtures[i].label).length,rows},router:{...dev,abstained:dev.total-dev.answered},challenge:{total:challenge.length,correct:challenge.filter(x=>x.truth===x.predicted).length,baselineCorrect:challenge.filter(x=>x.truth===x.baseline).length,rows:challenge}};
await writeFile(path.join(root,'research/model-test-results.json'),JSON.stringify(results,null,2)+'\n');
const summary={...results,ocr:{...results.ocr,rows:undefined},challenge:{...results.challenge,rows:undefined}};await writeFile(path.join(root,'dist/model-test-results.js'),'export const TEST_RESULTS='+JSON.stringify(summary)+';\n');console.log(JSON.stringify(summary,null,2));
