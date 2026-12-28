import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const sourceURL = new URL("../renderer-root.js", import.meta.url);
const builtURL = new URL("../dist/faoxomrenderer.js", import.meta.url);
assert.ok(existsSync(fileURLToPath(builtURL)), "run npm run build:optimized first");
const [ source, built, direct, webgpu ] = await Promise.all([
  import(sourceURL),
  import(builtURL),
  import(new URL("../dist/renderers/WebGLRenderer.js", import.meta.url)),
  import(new URL("../dist/webgpu.js", import.meta.url))
]);
const sourceNames = Object.keys(source).sort();
const builtNames = Object.keys(built).sort();
assert.deepEqual(builtNames, sourceNames, "focused source and optimized root exports must match");
assert.ok(sourceNames.length >= 40 && sourceNames.length < 100, `expected focused renderer root, found ${sourceNames.length} exports`);
for (const name of [ "FaoxomRenderer", "WebGLRenderer", "Scene", "PerspectiveCamera", "Mesh", "BoxGeometry", "Material", "Texture", "Vector3" ]) {
  assert.ok(name in built, `missing renderer-root export ${name}`);
}
for (const name of [ "PhysicsWorld", "ModifierStack", "AudioListener", "WebGPURenderer" ]) {
  assert.ok(!(name in built), `non-root capability ${name} must not inflate the synchronous root`);
}
assert.ok("WebGPURenderer" in webgpu, "focused WebGPU entry is required");
assert.strictEqual(built.WebGLRenderer, direct.WebGLRenderer, "root/direct WebGL constructor identity must be shared");
const output = readFileSync(builtURL, "utf8");
assert.ok(!/from["']faoxomjs/.test(output), "optimized standalone root must not import the FaoxomJS engine at runtime");

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url)));
assert.equal(pkg.version, "15.0.0");
assert.ok(!pkg.dependencies?.faoxomjs && !pkg.peerDependencies?.faoxomjs, "renderer package must not depend on the engine at runtime");
assert.equal(pkg.exports["."].import, "./dist/faoxomrenderer.js");
assert.equal(pkg.exports["./webgpu"].import, "./dist/webgpu.js");
for (const path of [ "./legacy", "./facade", "./full" ]) assert.strictEqual(pkg.exports[path], null);
console.log(`Focused standalone renderer root validated (${builtNames.length} exports); WebGPU is isolated and direct WebGL identity is preserved.`);
