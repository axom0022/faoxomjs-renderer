import assert from "node:assert/strict";
import { build } from "esbuild";
import { gzipSync } from "node:zlib";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";

const scenarios = {
  vector3: pkg => `export { Vector3 } from ${JSON.stringify(pkg)};`,
  webgl: pkg => `export { WebGLRenderer } from ${JSON.stringify(pkg)};`,
  minimalScene: pkg => pkg === "three" ? `import { Scene, PerspectiveCamera, Mesh, BoxGeometry, MeshBasicMaterial, WebGLRenderer } from "three"; const scene=new Scene(),camera=new PerspectiveCamera(),mesh=new Mesh(new BoxGeometry(),new MeshBasicMaterial());scene.add(mesh);globalThis.__rendererProbe=[scene,camera,WebGLRenderer];` : `import { Scene, PerspectiveCamera, Mesh, BoxGeometry, BasicMaterial, WebGLRenderer } from "faoxomjs-renderer"; const scene=new Scene(),camera=new PerspectiveCamera(),mesh=new Mesh(new BoxGeometry(),new BasicMaterial());scene.add(mesh);globalThis.__rendererProbe=[scene,camera,WebGLRenderer];`,
  namespace: pkg => `import * as Renderer from ${JSON.stringify(pkg)}; globalThis.__rendererNamespace=Renderer;`
};
const report = { format: "faoxom-renderer-three-bundles-1", esbuild: "0.25.12", platform: "browser", target: "es2020", results: {} };
for (const [ scenario, source ] of Object.entries(scenarios)) {
  report.results[scenario] = {};
  for (const [ name, pkg ] of [ [ "renderer", "faoxomjs-renderer" ], [ "three", "three" ] ]) {
    const dir = await mkdtemp(join(process.cwd(), ".bundle-comparison-"));
    try {
      const entry = join(dir, "entry.js"), output = join(dir, "output.js");
      await writeFile(entry, source(pkg));
      await build({ entryPoints: [ entry ], outfile: output, bundle: true, format: "esm", platform: "browser", target: "es2020", minify: true, logLevel: "silent" });
      const bytes = (await stat(output)).size;
      report.results[scenario][name] = { bytes, gzipBytes: gzipSync(await readFile(output)).byteLength };
    } finally { await rm(dir, { recursive: true, force: true }); }
  }
}
console.log(JSON.stringify(report, null, 2));
for (const scenario of [ "webgl", "minimalScene", "namespace" ]) {
  assert.ok(report.results[scenario].renderer.gzipBytes < report.results[scenario].three.gzipBytes, `${scenario} Renderer gzip must beat Three.js`);
}
