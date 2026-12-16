import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
const rendererRoot = resolve(new URL("..", import.meta.url).pathname);
const engineRoot = resolve(process.argv[2] || "../engine");
const stripImports = source => source.replace(/^\s*import[^;]+;\s*$/gm, "").trim();
const names = (await readdir(resolve(rendererRoot, "src/renderers"))).filter(name => name.endsWith(".js")).sort();
const mismatches = [];
for (const name of names) {
  const canonical = stripImports(await readFile(resolve(rendererRoot, "src/renderers", name), "utf8"));
  const compatibility = stripImports(await readFile(resolve(engineRoot, "src/renderers", name), "utf8"));
  if (canonical !== compatibility) mismatches.push(name);
}
if (mismatches.length) {
  console.error(`Renderer compatibility mirror differs from authoritative faoxomjs-renderer sources: ${mismatches.join(", ")}`);
  process.exitCode = 1;
} else console.log(`Verified ${names.length} renderer sources against the engine compatibility mirror.`);
