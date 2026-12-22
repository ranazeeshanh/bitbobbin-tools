/* Local PDF and OCR readers. Documents never leave this browser. MIT. */
(function(root){
'use strict';
const {limits,pdfText,validateFile}=root.BitbobbinDocuments;
const readerBase=new URL('.',document.currentScript?.src||document.baseURI);
const asset=path=>new URL(path,readerBase).href;
const stopped=()=>new DOMException('Reading stopped.','AbortError');
function check(signal){if(signal?.aborted)throw stopped();}
function bounded(promise,signal,ms=120000){
  return new Promise((resolve,reject)=>{
    let timer; const abort=()=>finish(reject,stopped());
    const finish=(fn,value)=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);fn(value);};
    signal?.addEventListener('abort',abort,{once:true});timer=setTimeout(()=>finish(reject,new Error('Reading took too long. Try a smaller or clearer document.')),ms);
    if(signal?.aborted){abort();return;}
    Promise.resolve(promise).then(value=>finish(resolve,value),error=>finish(reject,error));
  });
}
function script(src){return new Promise((resolve,reject)=>{
  const node=document.createElement('script');node.src=src;node.onload=resolve;node.onerror=()=>{node.remove();reject(new Error('The local OCR reader could not load. Reload the app and try again.'));};document.head.append(node);
});}
class DocumentReaders{
  worker=null;workerPromise=null;pdfTask=null;closing=null;progress=()=>{};
  async pdfLibrary(){
    if(location.protocol==='file:')throw new Error('For PDF and image reading, start the downloaded app with Start.command or node start.mjs. Pasted text still works here.');
    if(!this.pdfPromise)this.pdfPromise=import('./vendor/pdf/pdf.min.mjs').then(lib=>{lib.GlobalWorkerOptions.workerSrc=asset('vendor/pdf/pdf.worker.min.mjs');return lib;}).catch(error=>{this.pdfPromise=null;throw error;});
    return this.pdfPromise;
  }
  async ocr(signal){
    if(location.protocol==='file:')throw new Error('For PDF and image reading, start the downloaded app with Start.command or node start.mjs.');
    if(!root.Tesseract)await bounded(script(asset('vendor/ocr/tesseract.min.js')),signal,30000);
    if(!this.workerPromise){
      this.workerPromise=root.Tesseract.createWorker('eng',1,{
        workerPath:asset('vendor/ocr/worker.min.js'),corePath:asset('vendor/ocr/core/'),langPath:asset('vendor/ocr/lang'),
        workerBlobURL:false,cacheMethod:'none',gzip:true,
        logger:m=>this.progress(m.status==='recognizing text'?`Reading text ${Math.round(m.progress*100)}%`:'Preparing the local OCR reader…'),
      }).then(worker=>{this.worker=worker;return worker;}).catch(error=>{this.workerPromise=null;throw error;});
    }
    return bounded(this.workerPromise,signal,60000);
  }
  async recognize(canvas,signal){
    const worker=await this.ocr(signal);check(signal);
    const result=await bounded(worker.recognize(canvas),signal);
    check(signal);return {text:result.data.text||'',confidence:result.data.confidence};
  }
  async read(file,{signal,onProgress=()=>{}}={}){
    const error=validateFile(file);if(error)throw new Error(error);check(signal);this.progress=onProgress;
    const ext=file.name.split('.').pop().toLowerCase();
    try{
      if(ext==='txt'){
        const bytes=await bounded(file.arrayBuffer(),signal,10000);
        let text;
        try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{throw new Error('Use a UTF-8 text file.');}
        if(text.includes('\u0000')||text.includes('\ufffd'))throw new Error('Use a UTF-8 text file.');
        if(!text.trim())throw new Error('No text was found in this file.');
        if(text.length>limits.text)throw new Error('This file exceeds 100,000 text characters.');
        return {text,pages:1,method:'Text',warnings:[]};
      }
      if(ext==='pdf')return await this.readPDF(file,signal,onProgress);
      return await this.readImage(file,signal);
    }catch(error){
      if(error.name==='AbortError')throw error;
      if(error.name==='PasswordException')throw new Error('Password protected PDFs are not supported.');
      throw error;
    }
  }
  async readImage(file,signal){
    const url=URL.createObjectURL(file),image=new Image();
    try{
      image.src=url;await bounded(image.decode(),signal,15000);check(signal);
      if(!image.naturalWidth||image.naturalWidth*image.naturalHeight>limits.pixels)throw new Error('Use an image with fewer than 20 million pixels.');
      const scale=Math.min(1,3000/Math.max(image.naturalWidth,image.naturalHeight)),canvas=document.createElement('canvas');
      canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale);
      const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
      try{
        const result=await this.recognize(canvas,signal);
        if(!result.text.trim())throw new Error('No readable English text was found. Try a clearer image.');
        if(result.text.length>limits.text)throw new Error('This image exceeds the text limit.');
        return {text:result.text,pages:1,method:'Image OCR',warnings:['OCR can misread characters. Check every field against the original.',...(result.confidence<75?['OCR confidence is low. Check the extracted text carefully.']:[])]};
      }finally{canvas.width=canvas.height=0;}
    }finally{image.src='';URL.revokeObjectURL(url);}
  }
  async readPDF(file,signal,onProgress){
    const lib=await this.pdfLibrary();check(signal);
    const data=new Uint8Array(await file.arrayBuffer());check(signal);
    const task=lib.getDocument({data,isEvalSupported:false,enableXfa:false,useSystemFonts:false,
      cMapUrl:asset('vendor/pdf/cmaps/'),cMapPacked:true,standardFontDataUrl:asset('vendor/pdf/standard_fonts/'),wasmUrl:asset('vendor/pdf/wasm/')});
    this.pdfTask=task;const abort=()=>{void task.destroy();};signal?.addEventListener('abort',abort,{once:true});
    let rejectPassword;const password=new Promise((_,reject)=>{rejectPassword=reject;});
    task.onPassword=()=>rejectPassword(Object.assign(new Error('Password protected PDFs are not supported.'),{name:'PasswordException'}));
    try{
      const pdf=await bounded(Promise.race([task.promise,password]),signal,30000);
      if(pdf.numPages>limits.pages)throw new Error('This PDF has more than 20 pages. Split it into smaller files.');
      const parts=[];let ocrPages=0,length=0;
      for(let i=1;i<=pdf.numPages;i++){
        check(signal);onProgress(`Reading PDF page ${i} of ${pdf.numPages}`);
        const page=await bounded(pdf.getPage(i),signal,15000);
        try{
          const content=await bounded(page.getTextContent(),signal,20000);let text=pdfText(content.items);
          if(text.trim().length<40){
            onProgress(`Reading scanned page ${i} of ${pdf.numPages}`);
            const original=page.getViewport({scale:1}),scale=Math.min(2,2500/Math.max(original.width,original.height),Math.sqrt(5000000/(original.width*original.height)));
            if(!Number.isFinite(scale)||scale<=0)throw new Error('The PDF page size could not be read.');
            const viewport=page.getViewport({scale}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
            try{
              await bounded(page.render({canvas,canvasContext:canvas.getContext('2d'),viewport,background:'rgb(255,255,255)'}).promise,signal,30000);
              text=(await this.recognize(canvas,signal)).text;ocrPages++;
            }finally{canvas.width=canvas.height=0;}
          }
          if(!text.trim())throw new Error(`Page ${i} has no readable text. Review it separately.`);
          length+=text.length;if(length>limits.text)throw new Error('This PDF exceeds 100,000 text characters.');
          parts.push(text);
        }finally{page.cleanup();}
      }
      return {text:parts.join('\n\n'),pages:pdf.numPages,method:ocrPages?'PDF with OCR':'PDF text',warnings:ocrPages?[`${ocrPages} page${ocrPages===1?' was':'s were'} read with OCR. Check the original carefully.`]:[]};
    }finally{signal?.removeEventListener('abort',abort);await task.destroy();if(this.pdfTask===task)this.pdfTask=null;}
  }
  async close(){
    if(this.closing)return this.closing;
    const promise=this.workerPromise;this.workerPromise=null;this.worker=null;
    this.progress=()=>{};
    if(this.pdfTask){void this.pdfTask.destroy();this.pdfTask=null;}
    this.closing=(async()=>{if(promise)try{const worker=await promise;await worker.terminate();}catch{}})();
    try{await this.closing;}finally{this.closing=null;this.worker=null;}
  }
}
root.BitbobbinReaders=DocumentReaders;
})(globalThis);
