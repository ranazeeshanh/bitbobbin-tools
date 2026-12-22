'use strict';
document.getElementById('run').addEventListener('click',async()=>{
 const button=document.getElementById('run'),list=document.getElementById('results'),summary=document.getElementById('summary'),progress=document.getElementById('progress');button.disabled=true;list.replaceChildren();let passed=0,failed=0;const reader=new BitbobbinReaders(),c=BitbobbinDocuments;
 const assert=(value,message)=>{if(!value)throw new Error(message);};
 const file=async(name,type)=>{const r=await fetch('../samples/'+name);if(!r.ok)throw new Error('Fixture missing: '+name);return new File([await r.blob()],name,{type});};
 const read=async(name,type)=>reader.read(await file(name,type),{onProgress:text=>progress.textContent=text});
 const expectError=async(fn,pattern)=>{try{await fn();throw new Error('Expected rejection did not occur');}catch(e){assert(pattern.test(e.message),e.message);}};
 const cases=[
  ['UTF-8 text file',async()=>{const r=await read('sample-quote.txt','text/plain'),a=c.analyse(r.text);assert(a.suggested==='Quote'&&a.reference==='BB-314'&&a.total==='185.00','Wrong text extraction');}],
  ['PDF text, supplier, date and PKR total',async()=>{const r=await read('sample-invoice.pdf','application/pdf'),a=c.analyse(r.text);assert(r.method==='PDF text'&&r.pages===1,'Wrong PDF route');assert(a.reference==='BB-510'&&a.supplier==='Lahore Paper Studio'&&a.date==='2026-12-22'&&a.currency==='PKR'&&a.total==='12500.00','Wrong PDF fields: '+JSON.stringify(a));}],
  ['PNG image OCR',async()=>{const r=await read('sample-credit.png','image/png'),a=c.analyse(r.text);assert(r.method==='Image OCR'&&a.suggested==='Credit note'&&a.reference==='BB-092'&&a.total==='32.00','Wrong OCR fields: '+JSON.stringify(a));}],
  ['Scanned PDF OCR',async()=>{const r=await read('sample-scanned-invoice.pdf','application/pdf'),a=c.analyse(r.text);assert(r.method==='PDF with OCR'&&a.currency==='PKR'&&a.total==='12500.00','Wrong scanned PDF result: '+JSON.stringify(a));}],
  ['Short PDF fallback font rendering and OCR',async()=>{const r=await read('sample-short-pdf.pdf','application/pdf');assert(r.method==='PDF with OCR'&&/INVOICE/.test(r.text)&&/12500/.test(r.text),'Fallback font rendering failed: '+r.text);}],
  ['Both pages are read',async()=>{const r=await read('sample-two-pages.pdf','application/pdf');assert(r.pages===2&&r.text.match(/BB-510/g).length===2,'Second page was lost');assert(c.analyse(r.text).total==='12500.00','Identical repeated total became a conflict');}],
  ['Conflicting totals and ambiguous date',async()=>{const r=await read('sample-conflict.txt','text/plain'),a=c.analyse(r.text);assert(!a.total&&!a.date&&a.warnings.length>=2,'Ambiguous fields were accepted');}],
  ['PDF page limit',()=>expectError(()=>read('sample-too-many-pages.pdf','application/pdf'),/more than 20 pages/)],
  ['Corrupt PDF fails visibly',()=>expectError(()=>read('sample-corrupt.pdf','application/pdf'),/Invalid PDF|invalid|structure/i)],
  ['Unsupported file rejected',()=>expectError(()=>reader.read(new File(['x'],'test.svg',{type:'image/svg+xml'})),/Use PDF/)],
  ['Empty file rejected',()=>expectError(()=>reader.read(new File([],'empty.txt',{type:'text/plain'})),/empty/)],
  ['Oversized file rejected',()=>expectError(()=>reader.read({name:'large.pdf',size:c.limits.bytes+1}),/10 MB/)],
  ['Invalid UTF-8 rejected',()=>expectError(()=>reader.read(new File([new Uint8Array([255,254,0,120])],'bad.txt')),/UTF-8/)],
  ['Cancellation before reading',async()=>{const ctrl=new AbortController();ctrl.abort();await expectError(()=>reader.read(new File(['test'],'stopped.txt'),{signal:ctrl.signal}),/stopped/);}],
 ];
 try{for(const [name,run] of cases){progress.textContent=name;const li=document.createElement('li');try{await run();li.textContent='PASS: '+name;passed++;}catch(e){li.textContent='FAIL: '+name+' | '+e.message;failed++;}list.append(li);}}finally{await reader.close();button.disabled=false;progress.textContent='Finished';summary.textContent=`${passed} passed, ${failed} failed`;}
});
