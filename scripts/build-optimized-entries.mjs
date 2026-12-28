import { build } from "esbuild";
import { readdir, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const deferFacadeBackends = {
  name: "defer-facade-backends",
  setup(build) {
    build.onResolve({ filter: /^\.\/WebGLRenderer\.js$/ }, args => args.kind === "dynamic-import" ? { path: "faoxomjs-renderer", external: true } : undefined);
    build.onResolve({ filter: /^\.\/WebGPURenderer\.js$/ }, args => args.kind === "dynamic-import" ? { path: "faoxomjs-renderer/webgpu", external: true } : undefined);
  }
};

const common = {
  bundle: true,
  format: "esm",
  platform: "neutral",
  target: "es2020",
  alias: { faoxomjs: resolve("scripts/renderer-runtime-bridge.js") },
  minify: true,
  external: [ "react", "react/*", "node:*" ],
  logLevel: "info"
};

await rm("dist", { recursive: true, force: true });

// The normal root is deliberately one self-contained rendering module. It bundles
// the exact low-level engine primitives used by the renderer, avoiding an eager
// import of the complete FaoxomJS engine and avoiding chunk-loader overhead.
await build({
  ...common,
  entryPoints: [ "renderer-root.js" ],
  outfile: "dist/faoxomrenderer.js",
  plugins: [ deferFacadeBackends ]
});

// WebGPU is a focused entry, matching the separation used by modern renderer
// packages. It does not penalize the synchronous WebGL package root.
await build({ ...common, entryPoints: [ "webgpu.js" ], outfile: "dist/webgpu.js" });
await build({ ...common, entryPoints: [ "postprocessing.js" ], outfile: "dist/postprocessing.js" });

const renderers = (await readdir("src/renderers")).filter(name => name.endsWith(".js") && ![ "index.js", "WebGLRenderer.js", "WebGPURenderer.js" ].includes(name));
const integrations = (await readdir("src/integrations")).filter(name => name.endsWith(".js"));
const entryPoints = {
  ...Object.fromEntries(renderers.map(name => [ `renderers/${name.slice(0, -3)}`, `src/renderers/${name}` ])),
  ...Object.fromEntries(integrations.map(name => [ `integrations/${name.slice(0, -3)}`, `src/integrations/${name}` ]))
};
await build({
  ...common,
  entryPoints,
  outdir: "dist",
  splitting: true,
  entryNames: "[dir]/[name]",
  chunkNames: "chunks/[name]-[hash]"
});

// These shims guarantee constructor identity with the canonical package roots.
await writeFile("dist/renderers/WebGLRenderer.js", "export { WebGLRenderer } from \"../faoxomrenderer.js\";\n");
await writeFile("dist/renderers/WebGLRenderTarget.js", "export { WebGLRenderTarget } from \"../faoxomrenderer.js\";\n");
await writeFile("dist/renderers/WebGPURenderer.js", "export { WebGPURenderer } from \"../webgpu.js\";\n");
await writeFile("dist/namespace.js", "import * as Renderer from \"./faoxomrenderer.js\"; export * from \"./faoxomrenderer.js\"; export default Renderer;\n");
