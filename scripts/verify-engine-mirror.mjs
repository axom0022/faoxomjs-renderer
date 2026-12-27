import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
const rendererRoot = resolve(new URL("..", import.meta.url).pathname);
const engineRoot = resolve(process.argv[2] || "../engine");
const stripImports = source => source.replace(/^\s*import\s+[^;]+;\s*$/gm, "").replace(/\n{3,}/g, "\n\n").trim();
const names = (await readdir(resolve(rendererRoot, "src/renderers"))).filter(name => name.endsWith(".js") && name !== "index.js").sort();
const mismatches = [];
for (const name of names) {
  const canonical = stripImports(await readFile(resolve(rendererRoot, "src/renderers", name), "utf8"));
  const compatibility = stripImports(await readFile(resolve(engineRoot, "src/renderers", name), "utf8"));
  if (canonical !== compatibility) mismatches.push(name);
}
if (mismatches.length) {
  console.error(`Standalone renderer source bodies differ from the FaoxomJS engine renderer: ${mismatches.join(", ")}`);
  process.exitCode = 1;
} else console.log(`Verified ${names.length} standalone renderer source bodies against FaoxomJS.`);
