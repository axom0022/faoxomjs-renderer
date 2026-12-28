import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const rootURL = new URL('../faoxomrenderer.js', import.meta.url);
const builtURL = new URL('../dist/faoxomrenderer.js', import.meta.url);
assert.ok(existsSync(fileURLToPath(builtURL)), 'run npm run build:optimized first');

const [source, built, direct, engine] = await Promise.all([
  import(rootURL), import(builtURL), import(new URL('../dist/renderers/WebGLRenderer.js', import.meta.url)), import('faoxomjs')
]);
const sourceNames = Object.keys(source).sort();
const builtNames = Object.keys(built).sort();
assert.deepEqual(builtNames, sourceNames, 'source and optimized root exports must match');
assert.ok(sourceNames.length >= 1200, `expected broad root, found ${sourceNames.length} exports`);
for (const name of ['FaoxomRenderer','WebGLRenderer','WebGPURenderer','Vector3','EffectComposer','RendererAssetPipeline','createFaoxomReactBindings']) {
  assert.ok(name in source, `missing broad-root export ${name}`);
}
assert.strictEqual(built.WebGLRenderer, direct.WebGLRenderer, 'direct renderer identity must be shared');
assert.strictEqual(built.Vector3, engine.Vector3, 'engine constructor identity must be shared');

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
assert.equal(pkg.version, '14.0.0');
for (const path of ['./legacy','./facade','./full']) assert.strictEqual(pkg.exports[path], null, `${path} must remain removed`);
assert.equal(pkg.exports['.'].browser, './faoxomrenderer.js');
assert.equal(pkg.exports['.'].import, './dist/faoxomrenderer.js');
assert.equal(pkg.exports['./*'].browser, './src/renderers/*.js');
assert.equal(pkg.exports['./*'].import, './dist/renderers/*.js');

const packed = spawnSync(process.execPath, [fileURLToPath(new URL('./validate-packed-bundle.mjs', import.meta.url))], { encoding: 'utf8' });
if (packed.status !== 0) throw new Error(`${packed.stdout}\n${packed.stderr}`);
console.log(`Broad canonical root validated (${sourceNames.length} exports), with shared constructor identity and browser/source tree-shaking.`);
console.log(packed.stdout.trim());
