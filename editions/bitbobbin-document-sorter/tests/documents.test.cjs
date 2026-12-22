const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const c=require('../document-core.js');
const invoice='INVOICE\nInvoice no: BB-510\nSupplier: Lahore Paper Studio\nDate: 22 December 2026\nTotal: PKR 12,500.00';
test('PKR invoice returns all five fields from explicit labels',()=>{
 const r=c.analyse(invoice);assert.deepEqual([r.suggested,r.reference,r.supplier,r.date,r.currency,r.total],['Invoice','BB-510','Lahore Paper Studio','2026-12-22','PKR','12500.00']);assert.equal(r.warnings.length,0);
});
test('quotes and credit notes accept their own reference labels',()=>{
 assert.equal(c.analyse('QUOTATION\nQuote no: Q-31\nTotal: EUR 185.00').reference,'Q-31');
 assert.equal(c.analyse('CREDIT NOTE\nCredit note no: CR-2\nTotal: GBP -32.00').suggested,'Credit note');
});
test('document date never falls back to a payment due date',()=>{
 assert.equal(c.analyse('INVOICE\nDue date: 2027-01-15').date,'');
 assert.equal(c.analyse(invoice+'\nDue date: 2027-01-15').date,'2026-12-22');
});
test('ambiguous numeric dates require review',()=>{
 for(const v of ['03/04/2026','04-03-2026','1/2/26'])assert.equal(c.normalizeDate(v),null);
 assert.equal(c.normalizeDate('31/12/2026'),'2026-12-31');assert.equal(c.normalizeDate('12/31/2026'),'2026-12-31');
});
test('date validation handles leap years and rejects impossible days',()=>{
 for(const v of ['2026-02-29','2026-13-22','31 April 2026','2026-00-01','2026-01-00'])assert.equal(c.normalizeDate(v),null);
 assert.equal(c.normalizeDate('29 Feb 2024'),'2024-02-29');assert.equal(c.normalizeDate('December 22, 2026'),'2026-12-22');
});
test('conflicting fields stay empty and repeated identical labels are safe',()=>{
 const r=c.analyse(invoice+'\nInvoice no: BB-511\nSupplier: Another Studio\nDate: 2026-12-23\nTotal: PKR 12,600.00');
 for(const k of ['reference','supplier','date','currency','total'])assert.equal(r[k],'');assert.equal(r.warnings.length,4);
 assert.equal(c.analyse(invoice+'\nTotal: PKR 12500.00').total,'12500.00');
});
test('invalid extra date or total does not silently retain the valid one',()=>{
 assert.equal(c.analyse(invoice+'\nDate: tomorrow').date,'');assert.equal(c.analyse(invoice+'\nTotal: Rs 1,000').total,'');
});
test('money accepts explicit PKR and rejects locale ambiguity',()=>{
 assert.deepEqual(c.parseMoney('PKR 1,234.00'),{currency:'PKR',total:'1234.00'});
 for(const v of ['$100.00','Rs 100.00','100.00','PKR 1,23.00','PKR 1.234,00','PKR 10.000','USD 12.00 plus tax'])assert.equal(c.parseMoney(v),null);
});
test('a colon can separate total labels without a space',()=>assert.equal(c.analyse('INVOICE\nTotal:PKR 100.00').total,'100.00'));
test('conflicting document titles require a manual type',()=>{
 assert.equal(c.analyse('INVOICE\nQUOTATION\nTotal: PKR 10.00').suggested,null);
});
test('supplier uses a label and does not guess an unlabeled business name',()=>{
 assert.equal(c.analyse('ACME LIMITED\nINVOICE').supplier,'');assert.equal(c.analyse('Supplier:\nAcme Limited\nTotal: PKR 1.00').supplier,'Acme Limited');
});
test('review gate requires a ready item, type and explicit checkbox',()=>{
 const fields={kind:'Invoice',reference:'BB-1',supplier:'Demo',date:'2026-12-22',currency:'PKR',total:'125.50'};
 assert.throws(()=>c.reviewedRecord({status:'reading'},fields,true));assert.throws(()=>c.reviewedRecord({status:'review'},fields,false));assert.throws(()=>c.reviewedRecord({status:'review'},{...fields,kind:''},true));
 assert.equal(c.reviewedRecord({id:1,name:'test.pdf',status:'review'},fields,true).reviewed,true);
});
test('manual totals require a currency and valid decimal digits',()=>{
 const f={kind:'Invoice',date:'',reference:'',supplier:'',currency:'PKR',total:'1,234'};
 assert.match(c.validateReview(f,true),/decimal/);assert.match(c.validateReview({...f,total:'23',currency:''},true),/currency/);
 assert.match(c.validateReview({...f,total:'',currency:'PKR'},true),/total/);assert.equal(c.validateReview({...f,total:'',currency:''},true),null);
});
test('CSV excludes unchecked records and neutralizes spreadsheet formulas',()=>{
 const row={reviewed:true,filename:'=malicious.pdf',kind:'Invoice',reference:'@A1',supplier:'  +SUM(1,2)',date:'2026-12-22',currency:'PKR',total:'120.00',pages:1,method:'Text'};
 const csv=c.registerCSV([row,{...row,reviewed:false,filename:'unchecked.pdf'}]);assert.ok(!csv.includes('unchecked.pdf'));
 assert.ok(csv.includes('"\'=malicious.pdf"'));assert.ok(csv.includes('"\'@A1"'));assert.ok(csv.includes('"\'  +SUM(1,2)"'));
 assert.ok(c.registerCSV([{...row,supplier:'A "quoted" name'}]).includes('"A ""quoted"" name"'));
});
test('file limits reject unsupported, oversized and empty files',()=>{
 assert.equal(c.validateFile({name:'invoice.PDF',size:20}),null);assert.match(c.validateFile({name:'invoice.svg',size:20}),/Use PDF/);
 assert.match(c.validateFile({name:'invoice.pdf',size:c.limits.bytes+1}),/10 MB/);assert.match(c.validateFile({name:'x.txt',size:0}),/empty/);
});
test('text limit stops huge documents without truncating silently',()=>assert.throws(()=>c.analyse('x'.repeat(c.limits.text+1)),/limit/));
test('PDF text reconstruction preserves labels on separate lines',()=>{
 const text=c.pdfText([{str:'INVOICE',transform:[1,0,0,1,0,700]},{str:'Reference:',transform:[1,0,0,1,0,670]},{str:'BB-51',transform:[1,0,0,1,60,670],hasEOL:true},{str:'Total: PKR 50.00',hasEOL:true}]);
 assert.equal(c.analyse(text).reference,'BB-51');assert.equal(c.analyse(text).total,'50.00');
});
test('app uses text nodes, same origin reader assets and no document persistence',()=>{
 const app=readFileSync(__dirname+'/../app.js','utf8'),reader=readFileSync(__dirname+'/../readers.js','utf8'),page=readFileSync(__dirname+'/../index.html','utf8');
 assert.doesNotMatch(app+reader,/localStorage|sessionStorage|sendBeacon|XMLHttpRequest|WebSocket|innerHTML\s*=/);
 assert.match(page,/connect-src 'self'/);assert.match(page,/object-src 'none'/);assert.match(reader,/isEvalSupported:false/);assert.match(reader,/cacheMethod:'none'/);
 assert.doesNotMatch(reader,/https?:\/\//);assert.doesNotMatch(app,/method\s*:\s*['"]POST/);
});
