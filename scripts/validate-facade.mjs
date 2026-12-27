import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { FaoxomRenderer, RendererPluginRegistry, defineRendererPlugin } from "../facade.js";
assert.equal(typeof FaoxomRenderer, "function");
assert.equal(typeof RendererPluginRegistry, "function");
assert.equal(typeof defineRendererPlugin, "function");
const events=[];const renderer=new FaoxomRenderer;renderer.use(defineRendererPlugin("validation",{priority:1,capabilities:["validation"],beforeFrame:()=>events.push("before"),afterFrame:()=>events.push("after")}));renderer.backend={render:()=>events.push("render")};renderer.backendName="mock";renderer.initialized=true;renderer.render({},{});assert.deepEqual(events,["before","render","after"]);assert.equal(renderer.capability("validation"),true);renderer.dispose();
const entry=new URL("../facade.js",import.meta.url).href;const probe=spawnSync(process.execPath,["--input-type=module","-e",`const t=performance.now();const m=await import(${JSON.stringify(entry)});console.log(JSON.stringify({ms:performance.now()-t,exports:Object.keys(m).sort()}));`],{encoding:"utf8"});assert.equal(probe.status,0,probe.stderr);const cold=JSON.parse(probe.stdout.trim());assert.ok(cold.ms<30,`Facade cold import exceeded budget: ${cold.ms}`);assert.deepEqual(cold.exports,["FaoxomRenderer","RendererPluginRegistry","defineRendererPlugin"]);console.log(JSON.stringify({format:"faoxomjs-renderer-facade-1",coldImportMs:cold.ms,exports:cold.exports,correctness:true},null,2));
