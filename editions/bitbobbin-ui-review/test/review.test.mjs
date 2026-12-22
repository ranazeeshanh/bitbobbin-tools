import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createReport} from '../lib/report.mjs';
const cli=fileURLToPath(new URL('../bin/review.mjs',import.meta.url));
const fixture=name=>fileURLToPath(new URL(`fixtures/${name}.html`,import.meta.url));
const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});
test('known issues are detected and the clean control is clear',()=>{
 const bad=run(fixture('problem'),'--json');assert.equal(bad.status,2);assert.equal(JSON.parse(bad.stdout).findings.length,5);
 const clean=run(fixture('clean'),'--json');assert.equal(clean.status,0);assert.equal(JSON.parse(clean.stdout).findings.length,0);
});
test('missing source and unsupported options return errors',()=>{
 assert.equal(run('does-not-exist.html','--json').status,1);
 assert.equal(run('--platform','invalid',fixture('clean')).status,1);
 assert.equal(run('--unknown').status,1);
});
test('reports preserve readable findings and refuse overwrites',()=>{
 const dir=mkdtempSync(join(tmpdir(),'bitbobbin-review-'));try{
  const output=join(dir,'review.html');const r=run(fixture('problem'),'--html',output);assert.equal(r.status,2);
  const html=readFileSync(output,'utf8');assert.ok(html.includes('Bitbobbin UI Review'));assert.ok(html.includes('Erkam Yaman'));
  assert.ok(html.includes('zoom-disabled'));writeFileSync(output,'keep me');assert.equal(run(fixture('clean'),'--html',output).status,1);assert.equal(readFileSync(output,'utf8'),'keep me');
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('report content cannot inject markup',()=>{
 const html=createReport({filesScanned:1,findings:[{rule:'<script>alert(1)</script>',file:'<img onerror=x>',message:'&',snippet:'</code><script>x</script>'}]});
 assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));assert.ok(html.includes('&amp;'));
});
test('version identifies both Bitbobbin and the upstream detector',()=>{
 const r=run('--version');assert.equal(r.status,0);assert.match(r.stdout,/Bitbobbin.*0.1.0.*Unslop Anything.*4.0.0/);
});
