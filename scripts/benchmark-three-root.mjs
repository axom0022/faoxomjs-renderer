import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const samples = Math.max(11, Number(process.env.FAOXOM_BENCH_SAMPLES || 41) | 1);
const [ rendererAPI, threeAPI ] = await Promise.all([ import("faoxomjs-renderer"), import("three") ]);
assert.equal(typeof rendererAPI.WebGLRenderer, "function", "Renderer root must synchronously expose WebGLRenderer");
assert.equal(typeof threeAPI.WebGLRenderer, "function", "Three.js root must synchronously expose WebGLRenderer");
const threePackage = JSON.parse(await (await import("node:fs/promises")).readFile(new URL("../node_modules/three/package.json", import.meta.url), "utf8"));
assert.equal(threePackage.version, "0.188.0", "comparison baseline must remain pinned");
const targets = {
  renderer: "faoxomjs-renderer",
  three: "three"
};
const results = { renderer: [], three: [] };

function measure(specifier) {
  const code = `const t=performance.now();await import(${JSON.stringify(specifier)});console.log(performance.now()-t);`;
  const run = spawnSync(process.execPath, [ "--input-type=module", "-e", code ], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return Number(run.stdout.trim());
}

// Warm filesystem caches equally; every recorded sample still uses a fresh process.
measure(targets.renderer);
measure(targets.three);
for (let index = 0; index < samples; index++) {
  const order = index % 2 ? [ "three", "renderer" ] : [ "renderer", "three" ];
  for (const name of order) results[name].push(measure(targets[name]));
}
function summary(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  return {
    minimumMs: sorted[0],
    medianMs: sorted[Math.floor(sorted.length / 2)],
    p95Ms: sorted[Math.floor((sorted.length - 1) * .95)],
    maximumMs: sorted[sorted.length - 1]
  };
}
const report = {
  format: "faoxom-renderer-three-root-1",
  environment: { node: process.version, platform: process.platform, arch: process.arch },
  samples,
  renderer: summary(results.renderer),
  three: summary(results.three)
};
console.log(JSON.stringify(report, null, 2));
for (const metric of [ "minimumMs", "medianMs", "maximumMs" ]) {
  assert.ok(report.renderer[metric] < report.three[metric], `Renderer ${metric} (${report.renderer[metric]}) must beat Three.js (${report.three[metric]})`);
}
assert.ok(report.renderer.minimumMs < 25, `Renderer minimum exceeds 25 ms startup budget: ${report.renderer.minimumMs}`);
assert.ok(report.renderer.medianMs < 30, `Renderer median exceeds 30 ms startup budget: ${report.renderer.medianMs}`);
assert.ok(report.renderer.maximumMs < 75, `Renderer maximum exceeds 75 ms startup budget: ${report.renderer.maximumMs}`);
