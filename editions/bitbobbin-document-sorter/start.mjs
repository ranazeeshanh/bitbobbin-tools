#!/usr/bin/env node
import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.pdf':'application/pdf','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8','.json':'application/json','.woff2':'font/woff2','.wasm':'application/wasm','.gz':'application/gzip'};
const server=http.createServer(async(req,res)=>{
 try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
  const url=new URL(req.url,'http://localhost'),name=decodeURIComponent(url.pathname);
  if(name.includes('\0'))throw new Error('Invalid path');
  let filename=path.resolve(root,'.'+name);
  if(filename!==root&&!filename.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  const info=await stat(filename);if(info.isDirectory())filename=path.join(filename,'index.html');
  const data=await readFile(filename);
  res.writeHead(200,{'Content-Type':types[path.extname(filename)]||'application/octet-stream','Content-Length':data.length,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});res.end(req.method==='HEAD'?undefined:data);
 }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('File not found');}
});
const port=Number(process.env.BITBOBBIN_SORTER_PORT||4332);
server.on('error',error=>{console.error('Could not start Document Sorter:',error.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log(`Bitbobbin Document Sorter\nOpen http://127.0.0.1:${port}\nKeep this window open. Press Control+C to stop.\nDocuments stay in your browser.`));
