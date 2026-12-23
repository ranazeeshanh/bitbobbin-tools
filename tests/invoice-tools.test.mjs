import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const file=p=>readFileSync(p,'utf8');

import {createRequire} from 'node:module';
const fromHere=createRequire(import.meta.url);
const api=fromHere('../docs/invoices/invoice-core.js');
const original=fromHere('../editions/bitbobbin-document-sorter/document-core.js');
const asset=name=>file('docs/invoices/'+name);
const check=rows=>api.inspect('Supplier,Invoice No.,Currency,Total,Date\r\n'+rows);
test('Live sorter exports match CSV and reviewed JSON with the same record order',()=>{
 const a=api.inspect(asset('register.json')),b=api.inspect(asset('sample-register.csv'));
 assert.deepEqual(a,b);
 assert.deepEqual([a.total,a.invoices,a.excluded,a.repeats,a.conflicts,a.incomplete],[8,5,2,1,1,1]);
 assert.deepEqual(a.findings.map(g=>g.ids),[[1,2],[3,4],[8]]);
 assert.equal(a.findings[0].row.reference,'00042');
 assert.equal(original.registerCSV([]),asset('invoice-register.csv'));
 assert.throws(()=>api.inspect(asset('invoice-register.csv')),/at least one record/);
});
test('CSV quoting, commas, decimals, vendor case, spaces, leading zeros and separate suppliers',()=>{
 const r=check('"A, ""Co""",0027,USD,"1,200.00",\n"a,  ""co""",0027,usd,1200,\n"A, ""Co""",27,USD,1200,\nX,0027,USD,1200,');
 assert.equal(r.repeats,1);assert.deepEqual(r.findings[0].ids,[1,2]);
 assert.equal(check('"A\nY",D 9,PKR,83.40,\nA Y,d   9,PKR,83.4,').repeats,1);
 assert.equal(check("Co,XY,GBP,-3,\nCo,XY,GBP,'-3.00,").repeats,1);
 assert.equal(check('X,23,USD,1.234,\nX,23,USD,,\nX,23,?,7,').incomplete,3);
});
test('Dates, amounts and currencies conflict only in an existing group',()=>{
 for(const v of ['USD,3.01,2026-03-17','EUR,3,2026-03-17','USD,3,2026-03-18']){
  assert.equal(check('A,10,USD,3,2026-03-17\nA,10,'+v).conflicts,1);
 }
 assert.equal(check('A,10,USD,3,\nA,10,USD,3,2026-03-17').repeats,1);
 assert.equal(check('A,10,USD,3,\nA,1-0,USD,3,2026-03-17').repeats,0);
});
test('Incomplete CSV, wrong encoding, unreviewed or oversized data fail with a readable error',()=>{
 for(const v of ['','[1]','{','\0','Supplier,Vendor,Reference,Currency,Total\nA,B,7,GBP,1','Supplier,Reference\nA,42','x'.repeat(2097153)])assert.throws(()=>api.inspect(v));
 const j=JSON.parse(asset('register.json'));j.documents[0].reviewed=false;assert.throws(()=>api.inspect(JSON.stringify(j)),/reviewed/);
 for(const s of ['"bad,ref,USD,1,','bad,A,USD,4','bo"b,x,USD,8,','"Bad"X,ref,USD,2,','A,B,USD,1,\n'.repeat(5001)])assert.throws(()=>check(s));
 assert.equal(check('A,B,USD,1,\n'.repeat(5000)).findings[0].ids.length,5000);
});
test('Review CSV never exports the supplier, reference or a spreadsheet formula',()=>{
 const input=check('=123,+555,USD,1,\n=123,+555,USD,1,\n<img>,@A,$,2,');
 assert.equal(api.report(input),'\ufeffFinding,Data records\r\nPossible repeat,"1, 2"\r\nCheck fields,"3"\r\n');
});
test('Costs include setup once and keep negative outcomes visible',()=>{
 assert.deepEqual(api.estimate([300,6,2,18,80,1200]),{hours:20,net:280,annual:2160,payback:1200/280});
 assert.equal(api.estimate([300,6,2,18,80,0]).payback,0);
 assert.deepEqual(api.estimate([60,4,5,10,20,100]),{hours:-1,net:-30,annual:-460,payback:null});
 assert.equal(api.estimate([60,5,4,10,10,100]).payback,null);
 for(const a of [[0,3,5,1,2,3],[0.1,3,5,1,2,3],[1,0,4,2,2,2],[1,2,3,1,-1,2],[1,2,3,1,NaN,2]])assert.throws(()=>api.estimate(a));
});
test('Benchmark fields reproduce from the actual reader output with the published failure counts',()=>{
 const bench=JSON.parse(asset('benchmark.json'));assert.equal(bench.outputs.length,32);
 const rows=asset('field-results.csv').trimEnd().split('\r\n');assert.equal(rows.length,193);
 const state={document:{getElementById:()=>({})}};runInNewContext(asset('research.js'),state);
 for(const [mode,correct,missing,wrong,docs] of [['text',43,0,0,8],['28',43,0,0,8],['12',41,2,0,6],['9',9,30,4,0]]){
  const group=bench.outputs.filter(x=>x.mode===mode);
  assert.equal(new Set(group.map(r=>r.label)).size,8);
  for(const o of group){
   const f=original.analyse(o.raw);assert.deepEqual([f.suggested||'',f.reference,f.supplier,f.date,f.currency,f.total],o.actual);
  }
  const score=state.scoreMode(bench.items,group);
  assert.deepEqual([score.ok,score.blank,score.wrong,score.docs,score.withhold,score.unsafe],[correct,missing,wrong,docs,5,0]);
 }
 assert.equal(rows.filter(x=>x.endsWith('"Wrong"')).length,4);
});
test('Local editions contain their dependencies and do not send requests',()=>{
 for(const key of ['duplicate-invoice-checker','invoice-processing-cost-calculator']){
  const html=asset(key+'.html');assert(html.includes('noindex,follow'));
  assert(html.includes("connect-src 'none'"));
  assert(!/<script[^>]* src=|<link |fetch\(|XMLHttpRequest|\.sendBeacon\(/.test(html));
  assert(html.includes(asset('invoice-core.js')));assert(html.includes(asset('worksheet.js')));
  assert(!/tool-analytics|clarity\.ms/.test(html));
 }
});
