// Run with Node from the root of the repository. Only fictional examples are used.
import {readFileSync as read} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const req=createRequire(import.meta.url);
const core=slug=>req('../editions/bitbobbin-'+slug+'/core.js');
const example=file=>read('docs/examples/'+file,'utf8');
const json=file=>JSON.parse(example(file));
test('One PDF register row, one ambiguous source and one pending item',()=>{
 const c=req('../editions/bitbobbin-document-sorter/document-core.js');
 const source='INVOICE\nInvoice no: BB-510\nSupplier: Lahore Paper Studio\nDate: 22 December 2026\nTotal: PKR 12,500.00';
 const data=c.analyse(source);
 const row=c.reviewedRecord({status:'review',name:'sample-invoice.pdf',pages:1,method:'PDF text'},{...data,kind:data.suggested},true);
 assert.equal(c.registerCSV([row,{reviewed:false}]),example('register.csv'));
 const conflict=c.analyse(read('editions/bitbobbin-document-sorter/samples/sample-conflict.txt','utf8'));
 assert(!conflict.total&&!conflict.date&&conflict.warnings.length>=2);
});
test('Three badge layers and an SVG carrying the same label',()=>{
 const b=core('vector-studio').validate(json('badge.json'));
 assert.equal(b.shapes.length,3);
 assert(example('badge.svg').includes(b.shapes[2].text));
 assert(example('badge.svg').includes('viewBox="0 0 960 540"'));
});
test('The sample Lottie timing and frame viewport agree',()=>{
 const p=core('lottie-player').validate(JSON.parse(read('editions/bitbobbin-lottie-player/sample.json','utf8')));
 assert.equal((p.op-p.ip)/p.fr,2);assert.equal(30/p.fr,.5);
 assert(example('frame30.svg').includes('viewBox="0 0 '+p.w+' '+p.h+'"'));
});
test('CSS matches the motion exporter and all four easing choices',()=>{
 const c=core('motion-studio'),preset=c.validate(json('slide.json'));
 assert.equal(c.css(preset),example('slide.css'));
 for(const ease of ['linear','inOutSine','outExpo','outBounce']){
  const css=c.css({...preset,ease});
  assert(css.includes('1200ms '+(ease==='linear'?'linear':'ease-in-out')+' infinite alternate'));
  assert(css.includes('prefers-reduced-motion: reduce'));
 }
});
test('Board includes two shapes, two text labels and a connector',()=>{
 const p=json('idea.excalidraw');assert.equal(p.type,'excalidraw');
 assert.deepEqual(p.elements.map(x=>x.type).sort(),['arrow','rectangle','rectangle','text','text']);
 assert.equal(new Set(p.elements.map(e=>e.id)).size,5);
});
