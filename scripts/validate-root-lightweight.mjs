import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";
import * as root from "../faoxomrenderer.js";
import * as facade from "../facade.js";
import * as full from "../full.js";
const expected=["FaoxomRenderer","RendererPluginRegistry","defineRendererPlugin"];
assert.deepEqual(Object.keys(root).sort(),expected);
assert.deepEqual(Object.keys(facade).sort(),expected);
for(const name of expected)assert.equal(root[name],facade[name]);
assert.equal(typeof full.WebGLRenderer,"function");assert.equal(typeof full.WebGPURenderer,"function");
const rootURL=new URL("../faoxomrenderer.js",import.meta.url).href;const samples=[];for(let index=0;index<7;index++){const probe=spawnSync(process.execPath,["--input-type=module","-e",`const t=performance.now();const m=await import(${JSON.stringify(rootURL)});console.log(JSON.stringify({ms:performance.now()-t,exports:Object.keys(m).sort()}));`],{encoding:"utf8"});assert.equal(probe.status,0,probe.stderr);samples.push(JSON.parse(probe.stdout.trim()));}samples.sort((a,b)=>a.ms-b.ms);const cold=samples[samples.length>>1];assert.deepEqual(cold.exports,expected);assert.ok(cold.ms<20,`Root cold import exceeded 20 ms: ${cold.ms}`);
const directory=await mkdtemp(join(tmpdir(),"faoxom-renderer-root-"));try{const entry=join(directory,"entry.js"),rootPath=new URL("../faoxomrenderer.js",import.meta.url).pathname;await writeFile(entry,`export { FaoxomRenderer } from ${JSON.stringify(rootPath)};\n`);const result=await build({entryPoints:[entry],outdir:join(directory,"out"),bundle:true,splitting:true,format:"esm",platform:"browser",target:"es2020",minify:true,metafile:true,external:["node:*"],logLevel:"silent"});const output=Object.entries(result.metafile.outputs).find(([,data])=>data.entryPoint);assert.ok(output);const bytes=(await stat(output[0])).size,gzipBytes=gzipSync(await readFile(output[0]),{level:9}).byteLength;assert.ok(gzipBytes<3000,`Root initial chunk exceeds 3 kB gzip: ${gzipBytes}`);assert.ok(output[1].imports.some(item=>item.kind==="dynamic-import"),"Root must preserve dynamic backend loading");console.log(JSON.stringify({format:"faoxomjs-renderer-light-root-1",coldImportMs:cold.ms,initialBytes:bytes,initialGzipBytes:gzipBytes,exports:expected,fullCompatibility:true,correctness:true},null,2));}finally{await rm(directory,{recursive:true,force:true});}
