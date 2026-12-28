import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const repo = resolve(new URL('..', import.meta.url).pathname);
const dir = await mkdtemp(join(tmpdir(), 'faoxom-renderer-install-'));
const run = (command, args, cwd = repo) => {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', env: { ...process.env, npm_config_audit: 'false', npm_config_fund: 'false' } });
  assert.equal(result.status, 0, `${command} ${args.join(' ')} failed\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
};

try {
  const packed = JSON.parse(run('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', dir]));
  assert.equal(packed.length, 1);
  const archive = join(dir, packed[0].filename);
  const names = new Set(packed[0].files.map(file => file.path));
  for (const required of ['package.json', 'README.md', 'faoxomrenderer.js', 'dist/faoxomrenderer.js', 'types/index.d.ts']) {
    assert.ok(names.has(required), `packed package is missing ${required}`);
  }
  assert.ok(!names.has('facade.js') && !names.has('full.js'), 'removed compatibility roots must not be packed');

  await writeFile(join(dir, 'package.json'), JSON.stringify({ type: 'module', private: true }));
  run('npm', ['install', '--ignore-scripts', archive, 'faoxomjs@12.8.0'], dir);
  const probe = join(dir, 'probe.mjs');
  await writeFile(probe, `
    import assert from 'node:assert/strict';
    import * as renderer from 'faoxomjs-renderer';
    import { WebGLRenderer } from 'faoxomjs-renderer/WebGLRenderer';
    import { Vector3 } from 'faoxomjs';
    assert.ok(Object.keys(renderer).length >= 1200);
    assert.strictEqual(renderer.WebGLRenderer, WebGLRenderer);
    assert.strictEqual(renderer.Vector3, Vector3);
    for (const path of ['legacy', 'facade', 'full']) {
      await assert.rejects(import('faoxomjs-renderer/' + path), error => error?.code === 'ERR_PACKAGE_PATH_NOT_EXPORTED');
    }
  `);
  run(process.execPath, [probe], dir);

  const bundleEntry = join(dir, 'bundle-entry.js');
  const bundleOutput = join(dir, 'bundle.js');
  await writeFile(bundleEntry, `export { SafeGPUResourceRegistry } from 'faoxomjs-renderer/SafeGPUResourceRegistry';\n`);
  const bundle = await build({
    entryPoints: [bundleEntry], outfile: bundleOutput, absWorkingDir: dir, bundle: true,
    format: 'esm', platform: 'browser', minify: true, external: ['faoxomjs'], metafile: true, logLevel: 'silent'
  });
  const bundleBytes = (await stat(bundleOutput)).size;
  const gzipBytes = gzipSync(await readFile(bundleOutput)).byteLength;
  assert.ok(bundleBytes < 10000, `packed focused browser entry is too large: ${bundleBytes} bytes`);
  assert.ok(gzipBytes < 4000, `packed focused browser entry gzip is too large: ${gzipBytes} bytes`);
  assert.ok(Object.keys(bundle.metafile.inputs).some(path => path.includes('src/renderers/SafeGPUResourceRegistry.js')), 'browser condition did not resolve the focused source entry');

  const installed = JSON.parse(await readFile(join(dir, 'node_modules/faoxomjs-renderer/package.json')));
  assert.equal(installed.version, '14.0.0');
  console.log(`Packed-install smoke passed (${packed[0].files.length} files, ${packed[0].size} package bytes; focused bundle ${bundleBytes} bytes, ${gzipBytes} gzip).`);
} finally {
  await rm(dir, { recursive: true, force: true });
}
