import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = await mkdtemp(join(tmpdir(), 'faoxom-renderer-bundle-'));
try {
  const entry = join(dir, 'entry.js');
  const outfile = join(dir, 'bundle.js');
  await writeFile(entry, `export { SafeGPUResourceRegistry } from ${JSON.stringify(new URL('../src/renderers/SafeGPUResourceRegistry.js', import.meta.url).pathname)};\n`);
  const result = await build({
    entryPoints: [entry], outfile, bundle: true, format: 'esm', platform: 'browser', minify: true,
    external: ['faoxomjs', 'node:*'], metafile: true, logLevel: 'silent'
  });
  const bytes = (await stat(outfile)).size;
  const gzipBytes = gzipSync(await readFile(outfile)).byteLength;
  assert.ok(bytes < 10000, `focused browser entry is too large: ${bytes} bytes`);
  assert.ok(gzipBytes < 4000, `focused browser entry gzip is too large: ${gzipBytes} bytes`);
  console.log(`Browser tree-shake smoke: ${bytes} bytes (${gzipBytes} gzip), ${Object.keys(result.metafile.inputs).length} inputs.`);
} finally { await rm(dir, { recursive: true, force: true }); }
