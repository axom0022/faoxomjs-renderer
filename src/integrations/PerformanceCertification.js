import { visualParityMetrics } from "./V10Certification.js";

function pnow() { return typeof performance !== "undefined" && performance.now ? performance.now() : Date.now(); }
function ppercentile(values, amount) { if (!values.length) return 0; var sorted = values.slice().sort(function(a, b) { return a - b; }); return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * amount))]; }
function psummary(values) { return { samples: values.length, meanMs: values.length ? values.reduce(function(a, b) { return a + b; }, 0) / values.length : 0, medianMs: ppercentile(values, .5), p95Ms: ppercentile(values, .95), p99Ms: ppercentile(values, .99), minMs: values.length ? Math.min.apply(Math, values) : 0, maxMs: values.length ? Math.max.apply(Math, values) : 0 }; }
async function pmeasure(operation, rounds) { var values = []; for (var index = 0; index < rounds; index++) { var started = pnow(); await operation(index); values.push(pnow() - started); } return psummary(values); }

const RequiredPerformanceWorkloads = Object.freeze([
    "large-animated-scenes",
    "skinning",
    "morph-targets",
    "shadow-heavy",
    "transparency-heavy",
    "texture-heavy-pbr",
    "post-processing",
    "gltf-loading",
    "shader-compilation",
    "startup",
    "memory",
    "endurance"
]);

class PerformanceWorkloadAdapter {
    constructor(definition) { Object.assign(this, definition || {}); }
}

class PerformanceCertificationSuite {
    constructor(options) {
        this.options = Object.assign({ warmupFrames: 60, measuredFrames: 300, rounds: 5, minimumAdvantagePercent: 10, maximumP95RegressionPercent: 0, maximumMemoryRegressionPercent: 0, parity: { channelTolerance: 2, maximumMeanError: 1, maximumDifferentRatio: .01, minimumSSIM: .99 } }, options || {});
        this.workloads = new Map;
    }
    add(name, faoxomjs, threejs, options) { this.workloads.set(name, { name: name, faoxomjs: new PerformanceWorkloadAdapter(faoxomjs), threejs: new PerformanceWorkloadAdapter(threejs), options: options || {} }); return this; }
    missing() { var suite = this; return RequiredPerformanceWorkloads.filter(function(name) { return !suite.workloads.has(name); }); }
    async _frameWorkload(adapter, options, environment) {
        var state = adapter.setup ? await adapter.setup(environment) : environment, frameTimes = [], updateTimes = [], renderTimes = [];
        for (var warmup = 0; warmup < options.warmupFrames; warmup++) { if (adapter.update) await adapter.update(state, warmup, true); if (adapter.render) await adapter.render(state, warmup, true); }
        for (var frame = 0; frame < options.measuredFrames; frame++) {
            var frameStarted = pnow(), updateStarted = frameStarted; if (adapter.update) await adapter.update(state, frame, false); updateTimes.push(pnow() - updateStarted);
            var renderStarted = pnow(); if (adapter.render) await adapter.render(state, frame, false); if (adapter.synchronize) await adapter.synchronize(state); renderTimes.push(pnow() - renderStarted); frameTimes.push(pnow() - frameStarted);
        }
        var pixels = adapter.capture ? await adapter.capture(state) : null, memory = adapter.memory ? await adapter.memory(state) : null, diagnostics = adapter.diagnostics ? await adapter.diagnostics(state) : null;
        if (adapter.dispose) await adapter.dispose(state);
        return { frame: psummary(frameTimes), update: psummary(updateTimes), render: psummary(renderTimes), pixels: pixels && (pixels.pixels || pixels), memory: memory, diagnostics: diagnostics };
    }
    async _operationWorkload(adapter, options, environment) {
        var state = adapter.setup ? await adapter.setup(environment) : environment, rounds = options.rounds;
        var phases = {}, names = [ "load", "parse", "decode", "upload", "compile", "initialize", "firstFrame", "operation" ];
        for (var index = 0; index < names.length; index++) { var name = names[index]; if (adapter[name]) phases[name] = await pmeasure(function(round) { return adapter[name](state, round); }, rounds); }
        var pixels = adapter.capture ? await adapter.capture(state) : null, memory = adapter.memory ? await adapter.memory(state) : null, diagnostics = adapter.diagnostics ? await adapter.diagnostics(state) : null;
        if (adapter.dispose) await adapter.dispose(state);
        return { phases: phases, pixels: pixels && (pixels.pixels || pixels), memory: memory, diagnostics: diagnostics };
    }
    async _runAdapter(adapter, options, environment) { return adapter.render || adapter.update ? this._frameWorkload(adapter, options, environment) : this._operationWorkload(adapter, options, environment); }
    async run(environment) {
        environment = environment || {}; var report = { format: "faoxom-v10-performance-certification-1", version: "v10", environment: environment, required: RequiredPerformanceWorkloads.slice(), missing: this.missing(), workloads: {}, wins: 0, losses: 0, inconclusive: 0, startedAt: new Date().toISOString() };
        for (var [ name, workload ] of this.workloads) {
            var options = Object.assign({}, this.options, workload.options), entry = { name: name, options: options };
            try {
                entry.faoxomjs = await this._runAdapter(workload.faoxomjs, options, environment);
                entry.threejs = await this._runAdapter(workload.threejs, options, environment);
                var faoxomMetric = entry.faoxomjs.frame || entry.faoxomjs.phases && (entry.faoxomjs.phases.operation || entry.faoxomjs.phases.firstFrame || entry.faoxomjs.phases.load || entry.faoxomjs.phases.compile || entry.faoxomjs.phases.initialize);
                var threeMetric = entry.threejs.frame || entry.threejs.phases && (entry.threejs.phases.operation || entry.threejs.phases.firstFrame || entry.threejs.phases.load || entry.threejs.phases.compile || entry.threejs.phases.initialize);
                if (faoxomMetric && threeMetric && threeMetric.medianMs > 0) {
                    entry.advantagePercent = (threeMetric.medianMs - faoxomMetric.medianMs) / threeMetric.medianMs * 100;
                    entry.p95AdvantagePercent = threeMetric.p95Ms > 0 ? (threeMetric.p95Ms - faoxomMetric.p95Ms) / threeMetric.p95Ms * 100 : null;
                }
                if (entry.faoxomjs.pixels && entry.threejs.pixels) entry.parity = visualParityMetrics(entry.faoxomjs.pixels, entry.threejs.pixels, options.parity);
                else entry.parity = { ok: workload.options.requireParity === false, unavailable: true };
                var memoryOkay = true;
                if (entry.faoxomjs.memory && entry.threejs.memory && entry.threejs.memory.bytes > 0) { entry.memoryAdvantagePercent = (entry.threejs.memory.bytes - entry.faoxomjs.memory.bytes) / entry.threejs.memory.bytes * 100; memoryOkay = entry.memoryAdvantagePercent >= -options.maximumMemoryRegressionPercent; }
                var performanceOkay = entry.advantagePercent !== undefined && entry.advantagePercent >= options.minimumAdvantagePercent && (entry.p95AdvantagePercent === null || entry.p95AdvantagePercent >= -options.maximumP95RegressionPercent);
                entry.ok = performanceOkay && entry.parity.ok && memoryOkay; entry.classification = entry.ok ? "win" : entry.advantagePercent === undefined ? "inconclusive" : "loss";
                if (entry.classification === "win") report.wins++; else if (entry.classification === "loss") report.losses++; else report.inconclusive++;
            } catch (error) { entry.ok = false; entry.classification = "error"; entry.error = String(error && error.stack || error); report.losses++; }
            report.workloads[name] = entry;
        }
        report.finishedAt = new Date().toISOString(); report.ok = report.missing.length === 0 && report.losses === 0 && report.inconclusive === 0 && report.wins === report.required.length; return report;
    }
}

function createV10PerformanceSuite(adapters, options) {
    var suite = new PerformanceCertificationSuite(options); adapters = adapters || {};
    RequiredPerformanceWorkloads.forEach(function(name) { var workload = adapters[name]; if (workload && workload.faoxomjs && workload.threejs) suite.add(name, workload.faoxomjs, workload.threejs, workload.options); }); return suite;
}

export { PerformanceCertificationSuite, PerformanceWorkloadAdapter, RequiredPerformanceWorkloads, createV10PerformanceSuite, psummary as summarizePerformanceSamples };
