let activeWorker=null,cancelVersion=0;
export async function stopRecognition(){cancelVersion++;if(activeWorker){const w=activeWorker;activeWorker=null;await w.terminate();}}
export async function recognizeDocument(image,onProgress=()=>{}){
 const version=cancelVersion;const {default:Tesseract}=await import('./assets/ocr/tesseract.esm.min.js');
 const {createWorker}=Tesseract;
 const base=new URL('./assets/ocr/',import.meta.url).href;
 const worker=await createWorker('eng',1,{workerPath:base+'worker.min.js',corePath:base,langPath:base,workerBlobURL:false,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')onProgress(Math.round((m.progress||0)*100));}});
 if(version!==cancelVersion){await worker.terminate();throw Error('Scan cancelled');}
 activeWorker=worker;const timer=setTimeout(()=>{worker.terminate();},90000);
 try{await worker.setParameters({tessedit_pageseg_mode:'3'});const {data}=await worker.recognize(image);return {text:data.text.slice(0,12000),confidence:data.confidence};}
 finally{clearTimeout(timer);if(activeWorker===worker)activeWorker=null;await worker.terminate().catch(()=>{});}
}
