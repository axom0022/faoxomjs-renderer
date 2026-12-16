import { WebGPUReSTIRDirectLighting, restirDirectInitialWGSL, restirDirectSpatialWGSL } from "../renderers/WebGPUReSTIRDirectLighting.js";
import { restirIndirectCandidateWGSL, restirIndirectSpatialWGSL } from "../renderers/WebGPUReSTIRIndirectLighting.js";
import { WebGPUVCMPipeline, vcmCompositeWGSL } from "../renderers/WebGPUVCMPipeline.js";
import { WebGPUFoveatedShadingMap, foveatedClassifyWGSL, foveatedFinalizeWGSL } from "../renderers/WebGPUFoveatedShadingMap.js";
import { polarizationWavefrontStageWGSL } from "../renderers/WebGPUPolarizationTransport.js";
import { WebGPUSpectralPathTracingProvider, webgpuSpectralPathTracingWGSL } from "../renderers/WebGPUSpectralPathTracingProvider.js";
import { WebGPUNeuralRadianceCache, neuralCacheInferenceWGSL } from "../renderers/WebGPUNeuralRadianceCache.js";
import { wavefrontStagePreludeWGSL } from "../renderers/WebGPUWavefrontPipeline.js";

function zasusage() { return typeof GPUBufferUsage !== "undefined" ? GPUBufferUsage : { MAP_READ: 1, COPY_SRC: 4, COPY_DST: 8, STORAGE: 128 }; }
function zasmap() { return typeof GPUMapMode !== "undefined" ? GPUMapMode : { READ: 1 }; }

class AdvancedFeatureExecutionSuite {
    constructor(zata, zatb) { this.device = zata && zata.device ? zata.device : zata; if (!this.device) throw new Error("Advanced execution requires a WebGPU device"); this.options = zatb || {}; this.probes = []; }
    add(zata, zatb) { if (!zata || typeof zatb !== "function") throw new TypeError("Advanced probes require a name and function"); this.probes.push({ name: zata, run: zatb }); return this; }
    shaders() {
        return {
            restirDirectInitialWGSL,
            restirDirectSpatialWGSL,
            restirIndirectCandidateWGSL,
            restirIndirectSpatialWGSL,
            vcmCompositeWGSL,
            foveatedClassifyWGSL,
            foveatedFinalizeWGSL,
            polarizationWavefrontStageWGSL: wavefrontStagePreludeWGSL(16, 16) + polarizationWavefrontStageWGSL,
            webgpuSpectralPathTracingWGSL,
            neuralCacheInferenceWGSL: neuralCacheInferenceWGSL(24, 32)
        };
    }
    async compileShaders() {
        var zata = {}, zatb = this.shaders();
        for (var zatc in zatb) {
            var zatd = this.device.createShaderModule({ label: zatc, code: zatb[zatc] });
            var zate = zatd.getCompilationInfo ? await zatd.getCompilationInfo() : { messages: [] };
            var zatf = Array.from(zate.messages || []).map(function(zata) { return { type: zata.type, message: zata.message, line: zata.lineNum, column: zata.linePos }; });
            zata[zatc] = { bytes: new TextEncoder().encode(zatb[zatc]).length, errors: zatf.filter(function(zata) { return zata.type === "error"; }), warnings: zatf.filter(function(zata) { return zata.type === "warning"; }) };
        }
        return zata;
    }
    createBuffer(zata, zatb, zatc) { var zatd = this.device.createBuffer({ size: Math.max(16, (zata + 15) & -16), usage: zatb }); if (zatc) this.device.queue.writeBuffer(zatd, 0, zatc); return zatd; }
    async read(zata, zatb) {
        var zatc = zasusage(), zatd = this.createBuffer(zatb, zatc.COPY_DST | zatc.MAP_READ), zate = this.device.createCommandEncoder();
        zate.copyBufferToBuffer(zata, 0, zatd, 0, zatb); this.device.queue.submit([ zate.finish() ]); await zatd.mapAsync(zasmap().READ);
        var zatf = new Uint8Array(zatd.getMappedRange().slice(0)); zatd.unmap(); zatd.destroy(); return zatf;
    }
    async executeReSTIRDirect() {
        var zata = zasusage(), zatb = this.createBuffer(80, zata.STORAGE | zata.COPY_DST), zatc = this.createBuffer(48, zata.STORAGE | zata.COPY_DST);
        var zatd = new ArrayBuffer(80), zate = new Uint32Array(zatd), zatf = new Float32Array(zatd); zate.set([ 0, 0, 0, 1 ]); zatf.set([ 1, 0, 0, 0 ], 4); zatf.set([ 0, 2, 0, 0 ], 8); zatf.set([ 0, -1, 0, 1 ], 12); zatf.set([ 4, 4, 4, 1 ], 16); this.device.queue.writeBuffer(zatb, 0, zatd);
        var zatg = new Float32Array(12); zatg.set([ 0, 0, 0, 1 ], 0); zatg.set([ 0, 1, 0, .5 ], 4); zatg.set([ 1, 1, 1, 0 ], 8); this.device.queue.writeBuffer(zatc, 0, zatg);
        var zath = new WebGPUReSTIRDirectLighting(this.device, { candidatesPerPixel: 1, spatialSamples: 0 }), zati = this.device.createCommandEncoder(); zath.encode(zati, { candidates: zatb, surfaces: zatc, width: 1, height: 1 }, { width: 1, height: 1 }); this.device.queue.submit([ zati.finish() ]); await this.device.queue.onSubmittedWorkDone();
        var zatj = await this.read(zath.bindings().radiance, 16), zatk = Array.from(new Float32Array(zatj.buffer)); var zatl = zatk.every(Number.isFinite) && zatk.some(function(zata) { return zata > 0; });
        zatb.destroy(); zatc.destroy(); zath.dispose(); return { ok: zatl, radiance: zatk };
    }
    async executeFoveated() {
        var zata = new WebGPUFoveatedShadingMap(this.device, { tileSize: 16 }), zatb = this.device.createCommandEncoder(); zata.encode(zatb, { width: 16, height: 16, metrics: new Float32Array([ 0, 0, 0, 0 ]) }, { width: 16, height: 16, gaze: [ [ .5, .5 ] ] }); this.device.queue.submit([ zatb.finish() ]); await this.device.queue.onSubmittedWorkDone();
        var zatc = await this.read(zata.bindings().rates, 4), zatd = new Uint32Array(zatc.buffer)[0], zate = zatd <= 2; zata.dispose(); return { ok: zate, rate: zatd };
    }
    async executeVCM() {
        var zata = new WebGPUVCMPipeline(this.device, { candidates: 1, mergeRadius: 1 }), zatb = this.device.createCommandEncoder();
        var zatc = [ { position: [ 0, 1, 0 ], normal: [ 0, -1, 0 ], throughput: [ 2, 2, 2 ], pathPdf: 1, forwardPdf: 1 } ];
        var zatd = [ { position: [ 0, 0, 0 ], normal: [ 0, 1, 0 ], throughput: [ 1, 1, 1 ], pathPdf: 1, forwardPdf: 1 } ];
        var zate = zata.encode(zatb, zatc, zatd, { visibility: [ 1 ], lightPaths: 1, radius: 1 }); this.device.queue.submit([ zatb.finish() ]); await this.device.queue.onSubmittedWorkDone();
        var zatf = await this.read(zate.buffer, 16), zatg = Array.from(new Float32Array(zatf.buffer)), zath = zatg.every(Number.isFinite) && zatg.slice(0, 3).some(function(zata) { return zata > 0; }); zata.dispose(); return { ok: zath, radiance: zatg };
    }
    async executeNeuralCache() {
        var zata = { inputSize: 2, hidden: 2, pack: function() { var zata = new Float32Array(21); zata[18] = 1; zata[19] = 1; zata[20] = 1; return zata; }, encode: function(zata) { return zata; } };
        var zatb = new WebGPUNeuralRadianceCache(this.device, zata, { capacity: 1 }), zatc = await zatb.infer([ [ .25, .75 ] ]), zatd = Array.from(zatc), zate = zatd.length === 3 && zatd.every(Number.isFinite) && zatd.every(function(zata) { return zata > 1; }); zatb.dispose(); return { ok: zate, radiance: zatd };
    }
    async executeSpectralPathTracing() {
        var zata = new WebGPUSpectralPathTracingProvider(this.device, { width: 2, height: 2, maxBounces: 2, textureSize: 1 });
        var zatb = { materials: [ { color: [ .8, .7, .6 ] } ], spheres: [ { center: [ 0, 0, 0 ], radius: 1, material: 0 } ], environment: [ .2, .3, .4 ] };
        var zatc = await zata.renderSample(zatb, { position: [ 0, 0, 3 ], target: [ 0, 0, 0 ], fov: 45 }), zatd = Array.from(zatc), zate = zatd.length === 16 && zatd.every(Number.isFinite) && zatd.some(function(zata) { return zata > 0; }); var zatf = zata.report(); zata.dispose(); return { ok: zate, checksum: zatd.reduce(function(zata, zatb) { return zata + zatb; }, 0), report: zatf };
    }
    async run(zata) {
        var zatb = { format: "faoxom-advanced-execution-1", environment: zata || {}, shaders: await this.compileShaders(), probes: {}, startedAt: new Date().toISOString() };
        zatb.probes.restirDirect = await this.executeReSTIRDirect();
        zatb.probes.foveated = await this.executeFoveated();
        zatb.probes.vcm = await this.executeVCM();
        zatb.probes.neuralRadianceCache = await this.executeNeuralCache();
        zatb.probes.spectralPathTracing = await this.executeSpectralPathTracing();
        for (var zatc = 0; zatc < this.probes.length; zatc++) { var zatd = this.probes[zatc]; try { zatb.probes[zatd.name] = await zatd.run(this.device, zata || {}); } catch (zate) { zatb.probes[zatd.name] = { ok: false, error: String(zate && zate.stack || zate) }; } }
        var zatf = Object.values(zatb.shaders).every(function(zata) { return zata.errors.length === 0; }), zatg = Object.values(zatb.probes).every(function(zata) { return zata && zata.ok !== false; }); zatb.ok = zatf && zatg; zatb.finishedAt = new Date().toISOString(); return zatb;
    }
}

export { AdvancedFeatureExecutionSuite };
