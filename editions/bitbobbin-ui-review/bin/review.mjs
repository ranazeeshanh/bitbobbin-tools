#!/usr/bin/env node
import {spawnSync} from 'node:child_process';
import {writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createReport} from '../lib/report.mjs';

const args=process.argv.slice(2);
const help=`Bitbobbin UI Review 0.1.0
Source review with the MIT licensed Unslop Anything detector by Erkam Yaman.

Usage: node bin/review.mjs <source paths> [--platform web|mobile|universal]
       [--json] [--html fresh-report.html]

Reads source files without executing or changing them. Defaults to web rules.
Exit codes: 0 no findings, 2 findings, 1 error or incomplete scan.
Reports can contain source snippets and file paths. Check them before sharing.
`;
if(args.includes('--help')||args.includes('-h')){console.log(help);process.exit(0)}
if(args.includes('--version')){console.log('Bitbobbin UI Review 0.1.0 (Unslop Anything detector 4.0.0)');process.exit(0)}
const paths=[];let platform='web',html=null,json=false;
function fail(message){console.error(message);process.exit(1)}
for(let i=0;i<args.length;i++){
 const arg=args[i];
 if(arg==='--platform'){platform=args[++i];if(!['web','mobile','universal'].includes(platform))fail('Choose platform web, mobile or universal.');}
 else if(arg==='--html'){html=args[++i];if(!html||html.startsWith('-'))fail('Give --html a fresh output file path.');}
 else if(arg==='--json')json=true;
 else if(arg==='--'){paths.push(...args.slice(i+1).map(p=>resolve(p)));break;}
 else if(arg.startsWith('-'))fail(`Unknown option: ${arg}. Use --help.`);
 else paths.push(resolve(arg));
}
if(!paths.length)fail(help);
if(html&&existsSync(html))fail(`Report already exists: ${html}. Choose a fresh file path.`);
const run=spawnSync(process.execPath,[fileURLToPath(new URL('../upstream/detect.cjs',import.meta.url)),...paths,'--platform',platform,'--json'],{encoding:'utf8',maxBuffer:64*1024*1024});
if(run.error)fail(`Detector could not run: ${run.error.message}`);
let result;try{result=JSON.parse(run.stdout)}catch{fail(run.stderr||'Detector did not return a complete report.')}
if(html){try{writeFileSync(html,createReport(result),{flag:'wx'})}catch(error){fail(`Report could not be saved: ${error.message}`)}}
if(json)process.stdout.write(run.stdout);
else{
 console.log(`Bitbobbin UI Review\n${result.filesScanned} files scanned. ${result.findings.length} findings.`);
 for(const item of result.findings)console.log(`\n[${item.severity}] ${item.file}:${item.line}\n${item.message}\nSuggested change: ${item.fix}`);
 console.log('\nSource review only. Confirm findings in the running interface.');
 if(html)console.log(`Report: ${resolve(html)}`);
}
if(run.stderr)process.stderr.write(run.stderr);
process.exitCode=run.status===null?1:run.status;
