import { build } from "esbuild";
import { readdir, rm } from "node:fs/promises";

const renderers = (await readdir("src/renderers")).filter(name => name.endsWith(".js"));
const integrations = (await readdir("src/integrations")).filter(name => name.endsWith(".js"));
const entryPoints = {
  faoxomrenderer: "faoxomrenderer.js",
  namespace: "namespace.js",
  "namespace-full": "namespace-full.js",
  ...Object.fromEntries(renderers.map(name => [ `renderers/${name.slice(0, -3)}`, `src/renderers/${name}` ])),
  ...Object.fromEntries(integrations.map(name => [ `integrations/${name.slice(0, -3)}`, `src/integrations/${name}` ]))
};
await rm("dist", { recursive: true, force: true });
await build({
  entryPoints,
  outdir: "dist",
  bundle: true,
  splitting: true,
  format: "esm",
  platform: "neutral",
  target: "es2020",
  minify: true,
  entryNames: "[dir]/[name]",
  chunkNames: "chunks/[name]-[hash]",
  external: [ "faoxomjs", "react", "react/*", "node:*" ],
  logLevel: "info"
});
