'use strict';
(() => {
 const core=BitbobbinDocuments,$=id=>document.getElementById(id),reader=new BitbobbinReaders();
 let queue=[],register=[],selected=null,serial=0,busy=false,controller=null,previewURL=null;
 const keys=['kind','reference','supplier','date','currency','total'];
 const node=k=>$(k==='kind'?'filing-kind':'field-'+k),current=()=>queue.find(x=>x.id===selected),say=text=>$('filing-status').textContent=text;
 const values=()=>Object.fromEntries(keys.map(k=>[k,node(k).value.trim()]));
 function saveDraft(){const item=current();if(item?.status==='review'&&!$('file-form').hidden)item.draft=values();}
 function select(id){saveDraft();selected=id;say('');renderQueue();renderEditor();}
 function renderQueue(){
  $('queue-count').textContent=`${queue.length} ${queue.length===1?'document':'documents'}`;$('empty-queue').hidden=!!queue.length;$('clear-queue').disabled=busy||!queue.length;
  $('sample-files').disabled=busy;$('document-files').disabled=busy;$('stop-reading').hidden=!busy;$('queue').replaceChildren();
  for(const item of queue){const li=document.createElement('li'),button=document.createElement('button'),name=document.createElement('strong'),state=document.createElement('span');
   button.type='button';button.setAttribute('aria-pressed',String(item.id===selected));button.className='queue-item';name.textContent=item.name;
   state.textContent=({queued:'Waiting',reading:'Reading',review:'Needs review',approved:'Confirmed',error:'Could not read'})[item.status];state.className='queue-state state-'+item.status;
   button.append(name,state);button.addEventListener('click',()=>select(item.id));li.append(button);$('queue').append(li);
  }
 }
 function releasePreview(){if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null;}$('source-preview').removeAttribute('src');$('source-preview').hidden=true;$('original-link').hidden=true;$('original-link').removeAttribute('href');}
 function renderEditor(){
  const item=current();releasePreview();$('review-empty').hidden=!!item;$('review-content').hidden=!item;
  for(const id of ['file-form','read-failure','text-panel','edit-approved'])$(id).hidden=true;$('warnings').replaceChildren();
  if(!item)return;
  $('selected-name').textContent=item.name;$('selected-method').textContent=item.method?`${item.method} · ${item.pages||1} ${(item.pages||1)===1?'page':'pages'}`:'LOCAL DOCUMENT';
  $('suggestion-reason').textContent=item.analysis?.reason||'';$('remove-document').disabled=item.status==='reading';
  if(item.file&&item.status!=='reading'){
   const ext=item.name.split('.').pop().toLowerCase(),type=({pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',txt:'text/plain'})[ext]||'application/octet-stream';
   previewURL=URL.createObjectURL(new Blob([item.file],{type}));$('original-link').href=previewURL;$('original-link').hidden=false;
   if(/\.(png|jpe?g|webp)$/i.test(item.name)){$('source-preview').src=previewURL;$('source-preview').hidden=false;}
  }
  if(['queued','reading'].includes(item.status)){$('suggestion-reason').textContent=item.status==='queued'?'Waiting to read this document.':'Reading on this device…';return;}
  if(item.status==='error'){$('read-failure').hidden=false;$('read-error').textContent=item.error;$('retry-file').disabled=busy;return;}
  for(const message of [...(item.warnings||[]),...(item.analysis?.warnings||[])]){const li=document.createElement('li');li.textContent=message;$('warnings').append(li);}
  $('text-panel').hidden=false;$('extracted-text').value=item.text;$('extracted-text').disabled=item.status==='approved';$('read-fields').disabled=item.status==='approved';$('edit-approved').hidden=item.status!=='approved';
  if(item.status==='approved'){say('Confirmed. This document is included in your exports.');return;}
  $('file-form').hidden=false;
  const draft=item.draft||{kind:item.analysis.suggested||'',reference:item.analysis.reference,supplier:item.analysis.supplier,date:item.analysis.date,currency:item.analysis.currency,total:item.analysis.total};
  for(const k of keys)node(k).value=draft[k]||'';$('reviewed-check').checked=false;
 }
 function renderRegister(){
  $('record-count').textContent=`${register.length} ${register.length===1?'document':'documents'}`;$('empty-register').hidden=!!register.length;$('records').replaceChildren();
  for(const entry of [...register].reverse()){
   const li=document.createElement('li');
   for(const [tag,text] of [['strong',`${entry.kind} · ${entry.reference||'No reference'}`],['span',entry.supplier||entry.filename],['span',entry.total?`${entry.currency} ${entry.total}`:'Unconfirmed total'],['small',[entry.date||'Unconfirmed date',entry.filename].join(' · ')]]){const el=document.createElement(tag);el.textContent=text;li.append(el);}
   $('records').append(li);
  }
  for(const id of ['export-csv','export-json','clear-register'])$(id).disabled=!register.length;
 }
 function applyRead(item,result){Object.assign(item,result,{analysis:core.analyse(result.text),status:'review',draft:null});}
 async function processQueue(){
  if(busy)return;busy=true;controller=new AbortController();const signal=controller.signal;renderQueue();
  try{for(const item of queue.filter(x=>x.status==='queued')){
   if(signal.aborted)break;if(!queue.includes(item))continue;item.status='reading';renderQueue();if(selected===item.id)renderEditor();
   try{const result=await reader.read(item.file,{signal,onProgress:text=>$('reading-status').textContent=`${item.name}: ${text}`});if(signal.aborted)throw new DOMException('Reading stopped.','AbortError');applyRead(item,result);}
   catch(error){item.status='error';item.error=error.name==='AbortError'?'Reading stopped. You can try this file again.':error.message||'This document could not be read.';}
   renderQueue();if(selected===item.id)renderEditor();
  }}finally{
   for(const item of queue.filter(x=>x.status==='queued')){item.status='error';item.error='Not read because the queue was stopped. Try again when ready.';}
   await reader.close();busy=false;controller=null;renderQueue();if(current()?.status==='error')renderEditor();$('reading-status').textContent=signal.aborted?'Reading stopped. Choose a stopped document to try it again.':'Reading finished. Review each document before exporting.';
  }
 }
 function addFiles(files){
  $('input-error').textContent='';if(busy)return;const list=Array.from(files);if(!list.length)return;
  if(queue.length+list.length>core.limits.files){$('input-error').textContent='A queue can hold 20 files. Clear the queue to start another batch. Confirmed register entries are kept.';return;}
  if(list.reduce((n,f)=>n+f.size,0)+queue.reduce((n,x)=>n+(x.file?.size||0),0)>core.limits.batchBytes){$('input-error').textContent='This queue exceeds 50 MB. Choose fewer files.';return;}
  for(const file of list){const error=core.validateFile(file);queue.push({id:++serial,name:file.name,file,status:error?'error':'queued',error});}
  if(!selected)selected=queue[0].id;renderQueue();renderEditor();void processQueue();
 }
 $('document-files').addEventListener('change',event=>{addFiles(event.target.files);event.target.value='';});
 for(const name of ['dragenter','dragover'])$('drop-zone').addEventListener(name,event=>{event.preventDefault();$('drop-zone').classList.add('dragging');});
 for(const name of ['dragleave','drop'])$('drop-zone').addEventListener(name,event=>{event.preventDefault();$('drop-zone').classList.remove('dragging');if(name==='drop')addFiles(event.dataTransfer.files);});
 $('stop-reading').addEventListener('click',()=>{controller?.abort();void reader.close();$('reading-status').textContent='Stopping the reader…';});
 $('clear-queue').addEventListener('click',()=>{if(busy)return;if(queue.some(x=>x.status!=='approved')&&!confirm('Clear this queue? Unconfirmed documents will be removed. Confirmed register entries are kept.'))return;queue=[];selected=null;renderQueue();renderEditor();$('reading-status').textContent='Queue cleared. Your confirmed register is kept.';say('');});
 $('remove-document').addEventListener('click',()=>{const item=current();if(!item||item.status==='reading')return;queue=queue.filter(x=>x.id!==item.id);selected=queue[0]?.id||null;renderQueue();renderEditor();say('Removed from the queue. Any confirmed register entry is kept.');});
 $('retry-file').addEventListener('click',()=>{const item=current();if(!item||busy)return;item.status='queued';void processQueue();});
 const samples=[{name:'PKR invoice',text:'INVOICE\nInvoice no: BB-510\nSupplier: Lahore Paper Studio\nDate: 22 December 2026\nPrinting and binding services supplied.\nTotal: PKR 12,500.00\nPayment due within fourteen days.'},...BitbobbinSorter.samples.slice(1)];
 for(const sample of samples){const button=document.createElement('button');button.type='button';button.textContent=sample.name;button.addEventListener('click',()=>{$('document-text').value=sample.text;updateCount();});$('samples').append(button);}
 function updateCount(){$('character-count').textContent=`${$('document-text').value.length.toLocaleString()} / 20,000`;}
 $('document-text').value=samples[0].text;updateCount();$('document-text').addEventListener('input',updateCount);
 $('sort-form').addEventListener('submit',event=>{
  event.preventDefault();const text=$('document-text').value.trim();if(!text)return;
  if(queue.length>=core.limits.files){$('input-error').textContent='Clear the queue before adding more than 20 documents.';return;}
  const item={id:++serial,name:`Pasted document ${serial}`,status:'review'};applyRead(item,{text,pages:1,method:'Pasted text',warnings:[]});queue.push(item);select(item.id);$('review-title').focus();
 });
 for(const k of keys)node(k).addEventListener('input',()=>{$('reviewed-check').checked=false;saveDraft();say('');});
 $('file-form').addEventListener('submit',event=>{
  event.preventDefault();const item=current();if(!item)return;if(register.length>=core.limits.register){say('The register has 200 entries. Export it and clear the register before continuing.');return;}
  try{const record=core.reviewedRecord(item,values(),$('reviewed-check').checked);register.push(record);item.draft=values();item.status='approved';renderRegister();renderQueue();renderEditor();$('register-title').focus();}catch(error){say(error.message);}
 });
 $('edit-approved').addEventListener('click',()=>{const item=current();if(item?.status!=='approved')return;register=register.filter(x=>x.id!==item.id);item.status='review';renderRegister();renderQueue();renderEditor();say('Editing removes this document from exports until you confirm it again.');});
 $('extracted-text').addEventListener('input',()=>{$('reviewed-check').checked=false;say('Read the fields again after correcting the extracted text.');});
 $('read-fields').addEventListener('click',()=>{const item=current();if(!item||item.status!=='review')return;try{applyRead(item,{text:$('extracted-text').value,pages:item.pages,method:item.method,warnings:item.warnings});renderEditor();say('Suggestions updated. Check every field again.');}catch(error){say(error.message);}});
 function download(data,type,name){if(!register.length)return;const url=URL.createObjectURL(new Blob([data],{type})),link=document.createElement('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 $('export-csv').addEventListener('click',()=>download(core.registerCSV(register),'text/csv;charset=utf-8','Bitbobbin_Document_Register.csv'));
 $('export-json').addEventListener('click',()=>download(JSON.stringify({format:'bitbobbin-document-register',version:2,documents:register},null,2),'application/json','Bitbobbin_Document_Register.json'));
 $('clear-register').addEventListener('click',()=>{if(!confirm('Clear the confirmed register? Export it first if you need a copy.'))return;register=[];for(const item of queue)if(item.status==='approved')item.status='review';renderRegister();renderQueue();renderEditor();say('Register cleared. Confirm documents again to include them in a new export.');});
 $('sample-files').addEventListener('click',async()=>{
  $('sample-files').disabled=true;$('input-error').textContent='';
  try{const examples=[['sample-invoice.pdf','application/pdf'],['sample-credit.png','image/png'],['sample-quote.txt','text/plain'],['sample-scanned-invoice.pdf','application/pdf']],files=[];
   for(const [name,type] of examples){const response=await fetch(new URL('samples/'+name,document.baseURI));if(!response.ok)throw new Error('Sample files could not load. Try pasted text instead.');files.push(new File([await response.blob()],name,{type}));}addFiles(files);
  }catch(error){$('input-error').textContent=error.message;}finally{$('sample-files').disabled=busy;}
 });
 $('local-notice').hidden=location.protocol!=='file:';
 window.addEventListener('beforeunload',event=>{if(queue.length||register.length){event.preventDefault();event.returnValue='';}});
 renderQueue();renderRegister();
})();
