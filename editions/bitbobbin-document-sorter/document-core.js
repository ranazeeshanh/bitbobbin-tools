/* Bitbobbin document review and extraction. MIT. */
(function(root){
'use strict';
const base = typeof module !== 'undefined' && module.exports ? require('./model.js') : root.BitbobbinSorter;
const limits = Object.freeze({files:20, bytes:10*1024*1024, batchBytes:50*1024*1024, pages:20, text:100000, register:200, pixels:20000000});
const currencies = ['PKR','GBP','USD','EUR'];
const extensions = new Set(['txt','pdf','png','jpg','jpeg','webp']);
const unique = values => [...new Set(values.filter(Boolean))];
const clean = value => String(value ?? '').replace(/[\u0000-\u001f\u007f]/g,' ').trim();
function validDate(y,m,d){
  const date = new Date(Date.UTC(y,m-1,d));
  return y>=1900 && y<=2199 && date.getUTCFullYear()===y && date.getUTCMonth()===m-1 && date.getUTCDate()===d
    ? `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}` : null;
}
function normalizeDate(raw){
  const text=clean(raw).replace(/,/g,''); let m;
  if((m=/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(text)))return validDate(+m[1],+m[2],+m[3]);
  const months=['january','february','march','april','may','june','july','august','september','october','november','december'];
  const month=s=>months.findIndex(x=>x===s.toLowerCase()||x.slice(0,3)===s.toLowerCase())+1;
  if((m=/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(text)))return validDate(+m[3],month(m[2]),+m[1]);
  if((m=/^([A-Za-z]+)\s+(\d{1,2})\s+(\d{4})$/.exec(text)))return validDate(+m[3],month(m[1]),+m[2]);
  if((m=/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(text))){
    const a=+m[1],b=+m[2];
    if(a>12&&b<=12)return validDate(+m[3],b,a);
    if(b>12&&a<=12)return validDate(+m[3],a,b);
    if(a===b)return validDate(+m[3],b,a);
  }
  return null;
}
function parseMoney(raw){
  const m=/^(PKR|GBP|USD|EUR|£|€)\s*(-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{2})?)$/i.exec(clean(raw));
  if(!m)return null;
  const currency=({'£':'GBP','€':'EUR'})[m[1]]||m[1].toUpperCase();
  const number=m[2].replace(/,/g,'');
  if(!Number.isFinite(Number(number)) || Math.abs(Number(number))>999999999999)return null;
  return {currency,total:Number(number).toFixed(2)};
}
function labelled(lines,pattern){return lines.flatMap((line,i)=>{
  const match=pattern.exec(line);if(!match)return [];
  const value=match[1]?.trim();return [value || (lines[i+1]&&!/^[\w ]{1,25}:/.test(lines[i+1])?lines[i+1]:'')];
});}
function analyse(text){
  if(typeof text!=='string'||text.length>limits.text)throw new Error('Document text exceeds the 100,000 character limit.');
  const original=base.sortDocument(text),lines=text.replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean),warnings=[];
  const headings=unique(lines.flatMap(line=>{
    if(/^(?:tax\s+)?invoice(?:\s*(?:no\.?|number|#|:).*)?$/i.test(line))return ['Invoice'];
    if(/^(?:quotation|quote)(?:\s*(?:no\.?|number|#|:).*)?$/i.test(line))return ['Quote'];
    if(/^credit\s+note(?:\s*(?:no\.?|number|#|:).*)?$/i.test(line))return ['Credit note'];
    return [];
  }));
  const suggested=headings.length===1?headings[0]:headings.length>1?null:original.suggested;
  const refs=unique(labelled(lines,/^(?:reference|ref\.?|document\s*(?:no\.?|number)|invoice\s*(?:no\.?|number|#)|quotation\s*(?:no\.?|number|#)|quote\s*(?:no\.?|number|#)|credit\s*note\s*(?:no\.?|number|#))\s*[:#]?\s*([A-Z0-9][A-Z0-9./_-]{0,79})$/i));
  const suppliers=unique(labelled(lines,/^(?:supplier|vendor|seller|issued by|from)\s*:\s*(.*)$/i)).filter(x=>x.length<=150);
  const dateLabels=labelled(lines,/^(?:invoice date|quotation date|quote date|document date|credit note date|issue date|date)\s*:\s*(.*)$/i);
  const dates=unique(dateLabels.map(normalizeDate));
  const moneyLabels=labelled(lines,/^(?:grand total|invoice total|total(?: amount)?|amount due|balance due)(?:\s*:\s*|\s+)(.+)$/i);
  const amounts=unique(moneyLabels.map(parseMoney).map(x=>x?JSON.stringify(x):null));
  if(headings.length>1)warnings.push('More than one document title was found. Choose the correct type.');
  if(refs.length>1)warnings.push('Conflicting references need your review.');
  if(suppliers.length>1)warnings.push('More than one supplier was found.');
  if(dateLabels.some(x=>!normalizeDate(x)))warnings.push('A date is unclear or invalid. Enter the document date yourself.');
  if(dates.length>1)warnings.push('Conflicting document dates need your review.');
  if(amounts.length>1)warnings.push('Conflicting totals need your review.');
  if(moneyLabels.some(x=>!parseMoney(x)))warnings.push('A total has an unclear currency or number format. Check it yourself.');
  const money=amounts.length===1 && moneyLabels.every(x=>parseMoney(x))?JSON.parse(amounts[0]):{};
  return {suggested,reference:refs.length===1?refs[0]:'',supplier:suppliers.length===1?suppliers[0]:'',date:dates.length===1&&dateLabels.every(normalizeDate)?dates[0]:'',currency:money.currency||'',total:money.total||'',warnings,
    reason:headings.length===1?'Suggested from the document title.':headings.length>1?'More than one document title was found.':original.reason||'Suggested from matching document wording.',
    matched:original.matched,example:original.example};
}
function validateFile(file){
  const ext=String(file.name||'').split('.').pop().toLowerCase();
  if(!extensions.has(ext))return 'Use PDF, PNG, JPG, WebP or UTF-8 text files.';
  if(!file.size)return 'This file is empty.';
  if(file.size>limits.bytes)return 'This file exceeds 10 MB.';
  return null;
}
function validateReview(fields,checked){
  if(!base.kinds.includes(fields.kind))return 'Choose a filing type.';
  if(!checked)return 'Check the original, then confirm the review checkbox.';
  if(clean(fields.reference).length>80||clean(fields.supplier).length>150)return 'The reference or supplier is too long.';
  if(fields.date && (!/^\d{4}-\d{2}-\d{2}$/.test(fields.date)||!normalizeDate(fields.date)))return 'Enter a valid document date.';
  if(fields.currency&&!currencies.includes(fields.currency))return 'Choose a supported currency.';
  if(fields.total && (!/^-?\d+(?:\.\d{1,2})?$/.test(fields.total)||Math.abs(Number(fields.total))>999999999999))return 'Enter a total using digits and a decimal point, without commas.';
  if(fields.total&&!fields.currency)return 'Choose the currency for this total.';
  if(fields.currency&&!fields.total)return 'Enter the total or clear the currency.';
  return null;
}
function reviewedRecord(item,fields,checked){
  if(!item||item.status!=='review')throw new Error('Read and review the document before confirming it.');
  const error=validateReview(fields,checked);if(error)throw new Error(error);
  return {id:item.id,filename:clean(item.name),kind:fields.kind,reference:clean(fields.reference),supplier:clean(fields.supplier),date:fields.date||'',currency:fields.currency||'',total:fields.total?Number(fields.total).toFixed(2):'',pages:item.pages||1,method:item.method||'Text',reviewed:true};
}
function safeCSV(value){
  let text=String(value??'');
  if(/^[\s\u0000-\u001f]*[=+\-@]/.test(text)||/^[\t\r\n]/.test(text))text="'"+text;
  return '"'+text.replace(/"/g,'""')+'"';
}
function registerCSV(rows){
  const approved=rows.filter(x=>x.reviewed===true);
  return '\ufeff'+[['File','Type','Reference','Supplier','Document date','Currency','Total','Pages','Read with'],...approved.map(e=>[e.filename,e.kind,e.reference,e.supplier,e.date,e.currency,e.total,e.pages,e.method])].map(row=>row.map(safeCSV).join(',')).join('\r\n')+'\r\n';
}
function pdfText(items){
  const lines=[];let line='',lastY=null;
  for(const item of items){
    if(typeof item.str!=='string')continue;
    const y=item.transform?.[5];
    if(line&&Number.isFinite(y)&&Number.isFinite(lastY)&&Math.abs(y-lastY)>3){lines.push(line);line='';}
    line+=(line?' ':'')+item.str;lastY=y;
    if(item.hasEOL){lines.push(line);line='';lastY=null;}
  }
  if(line)lines.push(line);return lines.join('\n');
}
const api={limits,currencies,analyse,normalizeDate,parseMoney,validateFile,validateReview,reviewedRecord,registerCSV,pdfText};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BitbobbinDocuments=api;
})(typeof globalThis!=='undefined'?globalThis:this);
