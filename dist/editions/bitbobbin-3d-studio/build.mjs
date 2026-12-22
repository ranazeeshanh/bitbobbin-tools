import * as esbuild from 'esbuild';
import path from 'node:path';
await esbuild.build({entryPoints:['app.mjs'],outfile:'app.js',bundle:true,format:'iife',minify:true,legalComments:'inline',alias:{three:path.resolve('vendor/build/three.module.js')}});
