const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {stripTypeScriptTypes}=require('node:module');
const vm=require('node:vm');
const model=require('../model.js');
const {sortDocument,samples,registerCSV}=model;

test('all supplied samples have the expected type and field handling',()=>{
 const actual=samples.map(s=>sortDocument(s.text));
 assert.deepEqual(actual.map(r=>r.suggested),['Invoice','Quote','Credit note','Invoice',null]);
 assert.deepEqual(actual.map(r=>r.reference),['BB-208','BB-314','BB-092','BB-409','BB-117']);
 assert.deepEqual(actual.map(r=>r.amount),['GBP 240.00','GBP 185.00','GBP 32.00',null,null]);
});
test('recognizes fresh wording for all three types',()=>{
 for(const [text,kind] of [['Please pay the balance by bank transfer.','Invoice'],['Proposed price valid before ordering.','Quote'],['Returned goods overcharge refund.','Credit note']])assert.equal(sortDocument(text).suggested,kind);
});
test('empty, unsupported, repeated and conflicting input requires review',()=>{
 for(const text of ['', ' \n\t', 'invoice invoice invoice', 'Call me on Tuesday.', '你好，这是一个测试', '<script>alert(1)</script>'])assert.equal(sortDocument(text).suggested,null);
 assert.match(sortDocument('Invoice payment due. Quotation estimate valid.').reason,/Two document types/);
});
test('conflicting totals and references are not silently selected',()=>{
 assert.equal(sortDocument('Total: GBP 10.00\nTotal: GBP 22.00').amount,null);
 assert.equal(sortDocument('Ref: ABC-1\nRef: ABC-2').reference,null);
 assert.equal(sortDocument('Total: USD 10.00\nTotal: EUR 10.00').amount,null);
 assert.equal(sortDocument('Total: GBP 10.00\nTotal: GBP 10.00').amount,'GBP 10.00');
});
test('explicit formats work and unsupported financial formats stay unconfirmed',()=>{
 const r=sortDocument('  Reference: ST-302\r\n Grand total: GBP 1,240.00\r\n');
 assert.equal(r.reference,'ST-302');assert.equal(r.amount,'GBP 1,240.00');
 for(const text of ['Total: 10.00','Total: EUR 10,00','Total: GBP 1,24.00','The cost was ten pounds','Total: USD 12.00 plus tax','Total: PKR 500.00'])assert.equal(sortDocument(text).amount,null);
 assert.equal(sortDocument('Total: £-32.00').amount,'£-32.00');
 assert.equal(sortDocument('Total: $0.00').amount,'$0.00');
 assert.equal(sortDocument('Ref: <img src=x onerror=alert(1)>').reference,null);
});
test('original TypeScript and packaged JavaScript produce identical results',()=>{
 const source=stripTypeScriptTypes(readFileSync(new URL('../src/model.ts',`file://${__filename}`),'utf8')).replace(/^export /gm,'');
 const original=vm.runInNewContext(`(()=>{${source};return {sortDocument}})()`);
 const corpus=[...samples.map(s=>s.text),'invoice '.repeat(500),'Invoice payment due. Quotation estimate valid.','Ref: X-3\nTotal: USD 0.00','Credit note returned goods refund.'];
 for(const text of corpus)assert.equal(JSON.stringify(original.sortDocument(text)),JSON.stringify(sortDocument(text)));
});
test('register CSV round trip handles empty fields, commas, quotes and newlines',()=>{
 const csv=registerCSV([{kind:'Invoice',reference:'BB-208',amount:'GBP 1,240.00'},{kind:'Quote',reference:null,amount:null}]);
 assert.equal(csv,'\ufeff"Type","Reference","Total"\r\n"Invoice","BB-208","GBP 1,240.00"\r\n"Quote","",""\r\n');
 assert.match(registerCSV([{kind:'Quote',reference:'A"B',amount:null}]),/"A""B"/);
});
test('standalone app does not send or store input',()=>{
 const app=readFileSync(new URL('../app.js',`file://${__filename}`),'utf8');
 assert.doesNotMatch(app,/\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage)\b/);
 assert.doesNotMatch(app,/\.innerHTML\s*=/);
 const page=readFileSync(new URL('../index.html',`file://${__filename}`),'utf8');
 assert.match(page,/connect-src 'none'/);assert.match(page,/maxlength="4000"/);
});
