import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const repo = resolve(new URL("..", import.meta.url).pathname);
const dir = await mkdtemp(join(tmpdir(), "faoxom-renderer-install-"));
const run = (command, args, cwd = repo) => {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", env: { ...process.env, npm_config_audit: "false", npm_config_fund: "false" } });
  assert.equal(result.status, 0, `${command} ${args.join(" ")} failed\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
};
try {
  const packed = JSON.parse(run("npm", [ "pack", "--ignore-scripts", "--json", "--pack-destination", dir ]));
  assert.equal(packed.length, 1);
  assert.ok(packed[0].size <= 1500000, `package archive exceeds 1.5 MB budget: ${packed[0].size}`);
  assert.ok(packed[0].unpackedSize <= 4800000, `unpacked package exceeds 4.8 MB budget: ${packed[0].unpackedSize}`);
  const archive = join(dir, packed[0].filename);
  const names = new Set(packed[0].files.map(file => file.path));
  for (const required of [ "package.json", "README.md", "dist/faoxomrenderer.js", "dist/webgpu.js", "types/index.d.ts" ]) assert.ok(names.has(required), `packed package is missing ${required}`);
  assert.ok(![...names].some(name => name.startsWith("src/")), "development source must not create a runtime engine dependency");

  await writeFile(join(dir, "package.json"), JSON.stringify({ type: "module", private: true }));
  run("npm", [ "install", "--ignore-scripts", archive ], dir);
  const probe = join(dir, "probe.mjs");
  await writeFile(probe, `
    import assert from 'node:assert/strict';
    import * as renderer from 'faoxomjs-renderer';
    import { WebGLRenderer } from 'faoxomjs-renderer/WebGLRenderer';
    import { WebGPURenderer } from 'faoxomjs-renderer/webgpu';
    assert.ok(Object.keys(renderer).length >= 40 && Object.keys(renderer).length < 100);
    assert.strictEqual(renderer.WebGLRenderer, WebGLRenderer);
    assert.equal(typeof WebGPURenderer, 'function');
    assert.equal('WebGPURenderer' in renderer, false);
    for (const path of ['legacy', 'facade', 'full']) await assert.rejects(import('faoxomjs-renderer/' + path), error => error?.code === 'ERR_PACKAGE_PATH_NOT_EXPORTED');
  `);
  run(process.execPath, [ probe ], dir);
  assert.equal(await stat(join(dir, "node_modules/faoxomjs")).then(() => true, () => false), false, "standalone renderer must not install the FaoxomJS engine");
  await writeFile(join(dir, "consumer.ts"), `import { WebGLRenderer, Scene, PerspectiveCamera, Vector3 } from 'faoxomjs-renderer'; import { WebGPURenderer } from 'faoxomjs-renderer/webgpu'; const values: unknown[] = [new WebGLRenderer(), new Scene(), new PerspectiveCamera(), new Vector3(), WebGPURenderer]; void values;\n`);
  await writeFile(join(dir, "tsconfig.json"), JSON.stringify({ compilerOptions: { module: "NodeNext", moduleResolution: "NodeNext", target: "ES2020", strict: true, skipLibCheck: false, noEmit: true }, include: [ "consumer.ts" ] }));
  run(process.execPath, [ join(repo, "node_modules/typescript/bin/tsc"), "-p", join(dir, "tsconfig.json") ], dir);

  const bundleEntry = join(dir, "bundle-entry.js");
  const bundleOutput = join(dir, "bundle.js");
  await writeFile(bundleEntry, `export { SafeGPUResourceRegistry } from 'faoxomjs-renderer/SafeGPUResourceRegistry';\n`);
  await build({ entryPoints: [ bundleEntry ], outfile: bundleOutput, absWorkingDir: dir, bundle: true, format: "esm", platform: "browser", minify: true, logLevel: "silent" });
  const bundleBytes = (await stat(bundleOutput)).size;
  const gzipBytes = gzipSync(await readFile(bundleOutput)).byteLength;
  assert.ok(bundleBytes < 10000, `focused browser entry is too large: ${bundleBytes} bytes`);
  assert.ok(gzipBytes < 4000, `focused browser entry gzip is too large: ${gzipBytes} bytes`);

  const installed = JSON.parse(await readFile(join(dir, "node_modules/faoxomjs-renderer/package.json")));
  assert.match(installed.version, /^15\./);
  console.log(`Standalone packed-install smoke passed (${packed[0].files.length} files, ${packed[0].size} package bytes; focused bundle ${bundleBytes} bytes, ${gzipBytes} gzip).`);
} finally { await rm(dir, { recursive: true, force: true }); }
