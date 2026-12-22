import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {filterTools,csv,safeUrl,escapeHtml} from '../dist/core.mjs';
const tools=JSON.parse(readFileSync(new URL('../dist/catalog.json',import.meta.url)));
const base={q:'',category:'',licence:'',status:'',sort:'featured',saved:false};
const find=state=>filterTools(tools,{...base,...state});
test('catalogue has complete, unique entries and exactly four evidenced sample tests',()=>{
 assert.equal(tools.length,238);assert.equal(new Set(tools.map(t=>t.id)).size,238);
 assert.equal(new Set(tools.map(t=>t.category)).size,12);
 assert.deepEqual(tools.filter(t=>t.tested).map(t=>t.name).sort(),['Agentation','FFmpeg','Remotion','Unslop Anything']);
 for(const t of tools){assert.ok(t.name&&t.description&&t.notes&&t.category&&t.licence);if(t.url)assert.equal(safeUrl(t.url),t.url)}
});
test('search is case insensitive and requires every word',()=>{
 assert.equal(find({q:'UNSLOP'})[0].name,'Unslop Anything');
 assert.ok(find({q:'video react'}).some(t=>t.name==='Remotion'));
 assert.equal(find({q:'video impossible_word_928'}).length,0);
});
test('filters compose without losing the search query',()=>{
 const rows=find({q:'video',category:'Video & audio',status:'tested'});
 assert.ok(rows.length>0);assert.ok(rows.every(t=>t.tested&&t.category==='Video & audio'));
 assert.ok(find({status:'pending'}).every(t=>!t.url));
 assert.ok(find({status:'linked',licence:'Open source'}).every(t=>t.url&&t.licence==='Open source'));
});
test('saved view only returns saved IDs and can be empty',()=>{
 assert.equal(filterTools(tools,{...base,saved:true},[]).length,0);
 assert.deepEqual(filterTools(tools,{...base,saved:true},['remotion']).map(t=>t.name),['Remotion']);
});
test('name sorting is stable and input data is not mutated',()=>{
 const before=JSON.stringify(tools);const rows=find({sort:'name'});
 assert.ok(rows.every((t,i)=>!i||rows[i-1].name.localeCompare(t.name)<=0));assert.equal(JSON.stringify(tools),before);
});
test('CSV preserves commas, newlines and quotes and neutralizes formulas',()=>{
 const result=csv([{name:'=SUM(1,2)',category:'Test',description:'line 1\n"line 2"',licence:'MIT',url:null}]);
 assert.ok(result.startsWith('\ufeff'));assert.ok(result.includes('"\'=SUM(1,2)"'));assert.ok(result.includes('line 1\n""line 2""'));
});
test('external URL validation rejects executable URLs and credentials',()=>{
 for(const u of ['javascript:alert(1)','data:text/html,test','http://example.org','https://user:pass@example.org',null,'invalid'])assert.equal(safeUrl(u),null);
 assert.equal(safeUrl('https://example.org/'),'https://example.org/');
 assert.equal(escapeHtml('<img src="x">'), '&lt;img src=&quot;x&quot;&gt;');
});
