import {build} from 'esbuild';import {cpSync,mkdirSync,readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs';import path from 'node:path';
await build({entryPoints:['src/main.jsx'],outdir:'.',entryNames:'app',chunkNames:'chunks/[name]-[hash]',assetNames:'assets/[name]-[hash]',bundle:true,splitting:false,format:'iife',minify:true,define:{'process.env.NODE_ENV':'"production"','import.meta.env.DEV':'false'},conditions:['production'],loader:{'.woff2':'file','.woff':'file','.ttf':'file','.png':'file','.svg':'file'},legalComments:'linked'});
mkdirSync('assets/fonts',{recursive:true});cpSync('node_modules/@excalidraw/excalidraw/dist/prod/fonts','assets/fonts',{recursive:true});
const notices=[];function scan(dir){for(const ent of readdirSync(dir,{withFileTypes:true})){if(!ent.isDirectory()||ent.name==='.bin')continue;const p=path.join(dir,ent.name);if(ent.name.startsWith('@')){scan(p);continue}try{const data=JSON.parse(readFileSync(path.join(p,'package.json'),'utf8'));const files=readdirSync(p).filter(n=>/^(license|licence|copying|notice)(\.|$)/i.test(n)&&statSync(path.join(p,n)).isFile());notices.push({name:data.name,version:data.version,license:data.license||'See included licence',files:files.map(n=>({name:n,text:readFileSync(path.join(p,n),'utf8')}))});}catch{}if(ent.name==='node_modules')scan(p)}}scan('node_modules');writeFileSync('THIRD_PARTY_NOTICES.json',JSON.stringify(notices,null,2)+'\n');

// Replace the legacy Liberation font with the included unmodified OFL font.
cpSync('brand/hanken.woff2','assets/fonts/Liberation/LiberationSans-Regular.woff2');

const supplements=JSON.parse(readFileSync('licenses/sources.json','utf8'));
for(const row of notices){
 const extra=supplements.find(x=>x.name===row.name);
 if(extra?.file)row.files.push({name:extra.file,text:readFileSync(extra.file,'utf8'),source:extra.source});
 if(row.name==='@excalidraw/excalidraw')row.files.push({name:'licenses/Excalidraw-MIT.txt',text:readFileSync('licenses/Excalidraw-MIT.txt','utf8')});
 if(row.name.startsWith('@esbuild/'))row.distribution='Build dependency only; no platform binary is distributed.';
}
if(notices.some(x=>!x.files.length&&!x.distribution))throw new Error('Dependency notice missing');
writeFileSync('THIRD_PARTY_NOTICES.json',JSON.stringify(notices,null,2)+'\n');
