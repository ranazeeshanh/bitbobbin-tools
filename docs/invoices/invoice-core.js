/* Bitbobbin invoice register checks. MIT. No dependencies. */
(function(root){
'use strict';
const aliases={
 supplier:['supplier','vendor','vendor name','supplier name'],
 reference:['reference','invoice number','invoice no','invoice #','invoice id'],
 currency:['currency','currency code'],
 total:['total','amount','invoice total','total amount'],
 date:['date','document date','invoice date'],kind:['type','document type','kind']
};
const invalid=message=>{throw Error(message)};
const normal=v=>String(v??'').trim().replace(/\s+/g,' ').toLowerCase();
function csvRows(text){
 const out=[];let row=[],v='',quoted=false,closed=false;
 function field(){if(row.length>=80)invalid('Use at most 80 columns.');row.push(v);v='';closed=false}
 function end(){field();if(row.some(x=>x.trim()))out.push(row);row=[];if(out.length>5001)invalid('Use at most 5000 data records.')}
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){
   if(c!=='"')v+=c;
   else if(text[i+1]==='"'){v+='"';i++}
   else{quoted=false;closed=true}
  }else if(c===',')field();
  else if(c==='\r'||c==='\n'){end();if(c==='\r'&&text[i+1]==='\n')i++}
  else if(c==='"'&&!v&&!closed)quoted=true;
  else if(closed||c==='"')invalid('Check the quotation marks in your CSV.');
  else v+=c;
 }
 if(quoted)invalid('The last quoted field in your CSV is incomplete.');
 if(v||row.length||closed)end();
 return out;
}
function parse(input){
 if(typeof input!=='string'||input.length>2097152)invalid('Choose a CSV or JSON register up to 2 MB.');
 const text=input.replace(/^\ufeff/,'').trim();
 if(!text||text.includes('\0'))invalid('Choose a nonempty UTF8 CSV or a Document Sorter JSON register.');
 let rows;
 if(text.startsWith('{')||text.startsWith('[')){
  let doc;try{doc=JSON.parse(text)}catch{invalid('The JSON file could not be read. Export it again from Document Sorter.')}
  if(!doc||doc.format!=='bitbobbin-document-register'||doc.version!==2||!Array.isArray(doc.documents))invalid('Choose a version 2 Document Sorter JSON register.');
  if(doc.documents.length>5000)invalid('Use at most 5000 data records.');
  rows=doc.documents.map(d=>{
   if(!d||d.reviewed!==true||!Object.keys(aliases).every(k=>typeof d[k]==='string'))invalid('Use the reviewed JSON export from Document Sorter.');
   return Object.fromEntries(Object.keys(aliases).map(k=>[k,d[k]]));
  });
 }else{
  const [header,...body]=csvRows(text);
  if(!header)invalid('Use the CSV template to add your column names.');
  const labels=header.map(normal),columns={};
  for(const [k,choices] of Object.entries(aliases)){
   const at=labels.flatMap((s,index)=>choices.includes(s.replace(/\.$/,''))?[index]:[]);
   if(at.length>1)invalid('Use only one column for '+k+'.');
   if(!at.length&&!['kind','date'].includes(k))invalid('Missing '+k+' column. Use the comma separated template.');
   columns[k]=at[0];
  }
  rows=body.map((r,j)=>{
   if(r.length!==header.length)invalid('Data record '+(j+1)+' has a different column count. Check commas and quotation marks.');
   return Object.fromEntries(Object.entries(columns).map(([k,i])=>[k,i===undefined?(k==='kind'?'Invoice':''):r[i].trim()]));
  });
 }
 if(!rows.length)invalid('Add at least one record under the column names.');
 return rows;
}
function amount(value){
 const s=String(value).trim().replace(/^'(?=-)/,'');
 if(!/^-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?$/.test(s))return null;
 const [whole,fraction='']=s.replaceAll(',','').split('.');
 return BigInt(whole+fraction.padEnd(2,'0')).toString();
}
function inspect(input){
 const rows=parse(input), groups=new Map(), findings=[];
 let excluded=0,incomplete=0,invoices=0,conflicts=0,repeats=0;
 rows.forEach((row,j)=>{
  const kind=normal(row.kind),id=j+1;
  if(['quote','quotation','credit note','credit memo'].includes(kind)){excluded++;return}
  const supplier=normal(row.supplier),ref=normal(row.reference),currency=normal(row.currency),total=amount(row.total);
  if(kind!=='invoice'||!supplier||!ref||!/^[a-z]{3}$/.test(currency)||total===null){
   incomplete++;findings.push({ids:[id],reason:'Check fields',row});return
  }
  invoices++;
  const key=JSON.stringify([supplier,ref]);
  if(!groups.has(key))groups.set(key,{row,ids:[],values:new Set(),dates:new Set()});
  const g=groups.get(key);g.ids.push(id);g.values.add(currency+':'+total);
  if(row.date.trim())g.dates.add(row.date.trim());
 });
 for(const g of groups.values()){
  if(g.ids.length<2)continue;
  const conflict=g.values.size>1||g.dates.size>1;
  if(conflict)conflicts++;else repeats++;
  findings.push({ids:g.ids,row:g.row,reason:conflict?'Conflicting values':'Possible repeat'});
 }
 findings.sort((a,b)=>a.ids[0]-b.ids[0]);
 return {total:rows.length,invoices,excluded,incomplete,conflicts,repeats,findings};
}
// The CSV contains only fixed labels and generated numbers. Never copy a cell into it.
function report(scan){
 return '\ufeffFinding,Data records\r\n'+scan.findings.map(g=>g.reason+',"'+g.ids.join(', ')+'"').join('\r\n')+'\r\n';
}
function estimate(values){
 if(values.length!==6||values.some(v=>!Number.isFinite(v)||v<0||v>10000000)||!Number.isInteger(values[0])||values[0]===0||!values[1]||values[2]>10080||values[1]>10080)invalid('Check the input limits and use a whole number of invoices.');
 const [n,before,after,hourly,fee,setup]=values;
 const hours=n*(before-after)/60,net=hours*hourly-fee;
 return {hours,net,annual:net*12-setup,payback:net>0?setup/net:null};
}
const api={inspect,report,estimate,parse};
if(typeof module!=='undefined')module.exports=api;
else root.BitbobbinInvoices=api;
})(globalThis);
