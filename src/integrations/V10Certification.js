function now() { return typeof performance !== "undefined" && performance.now ? performance.now() : Date.now(); }
function percentile(values, fraction) { if (!values.length) return 0; var sorted = values.slice().sort(function(a, b) { return a - b; }); return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))]; }
function timeout(promise, milliseconds, label) { if (!Number.isFinite(milliseconds)) return promise; return new Promise(function(resolve, reject) { var timer = setTimeout(function() { reject(new Error((label || "Operation") + " timed out after " + milliseconds + "ms")); }, milliseconds); Promise.resolve(promise).then(function(value) { clearTimeout(timer); resolve(value); }, function(error) { clearTimeout(timer); reject(error); }); }); }

class HardwareCapabilityProfile {
    static async negotiate(options) {
        options = options || {}; var gpu = options.gpu || (typeof navigator !== "undefined" ? navigator.gpu : null), errors = [];
        if (options.preferWebGPU !== false && gpu && gpu.requestAdapter) {
            try {
                var adapter = await gpu.requestAdapter({ powerPreference: options.powerPreference || "high-performance", forceFallbackAdapter: !!options.forceFallbackAdapter });
                if (adapter) {
                    var required = (options.requiredFeatures || []).filter(function(feature) { return adapter.features && adapter.features.has(feature); });
                    var device = await adapter.requestDevice({ requiredFeatures: required, requiredLimits: options.requiredLimits || {} });
                    var webgpu = await HardwareCapabilityProfile.inspect({ device: device, adapter: adapter }); return { ok: true, backend: "webgpu", adapter: adapter, device: device, profile: webgpu, errors: errors };
                }
                errors.push("No WebGPU adapter available");
            } catch (error) { errors.push(String(error && error.message || error)); }
        }
        var canvas = options.canvas || (typeof document !== "undefined" ? document.createElement("canvas") : null), attributes = options.contextAttributes || {};
        if (canvas && canvas.getContext) {
            var gl = canvas.getContext("webgl2", attributes) || (options.allowWebGL1 ? canvas.getContext("webgl", attributes) : null);
            if (gl) { var webgl = await HardwareCapabilityProfile.inspect(gl); return { ok: true, backend: webgl.backend, gl: gl, canvas: canvas, profile: webgl, errors: errors }; }
        }
        errors.push("No compatible GPU backend available"); return { ok: false, backend: "none", errors: errors, profile: await HardwareCapabilityProfile.inspect(null) };
    }
    static applyQuality(renderer, profile) {
        if (!renderer || !profile) return renderer; var quality = profile.quality || {};
        if (renderer.shadowMap && quality.shadows) renderer.shadowMap.size = quality.shadows;
        renderer.hardwareProfile = profile; renderer.textureBudgetMB = quality.textureBudgetMB; renderer.computeQuality = quality.compute; return renderer;
    }
    static async inspect(source) {
        source = source || {};
        var device = source.device || (source.queue && source.limits ? source : null), gl = source.gl || source.context || (!device && source.getParameter ? source : null);
        var report = { backend: device ? "webgpu" : gl ? (typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext ? "webgl2" : "webgl") : "none", adapter: {}, limits: {}, features: [], compression: [], risks: [], tier: "unsupported" };
        if (device) {
            var adapter = source.adapter || null, info = adapter && adapter.info || source.adapterInfo || {};
            report.adapter = { vendor: info.vendor || "unknown", architecture: info.architecture || "unknown", device: info.device || "unknown", description: info.description || "unknown" };
            var limits = device.limits || adapter && adapter.limits || {}; Object.keys(limits).forEach(function(key) { if (typeof limits[key] === "number") report.limits[key] = limits[key]; });
            var features = device.features || adapter && adapter.features; if (features) report.features = Array.from(features.values ? features.values() : features);
            report.compression = [ "texture-compression-astc", "texture-compression-bc", "texture-compression-etc2" ].filter(function(name) { return report.features.indexOf(name) >= 0; });
            var storage = report.limits.maxStorageBufferBindingSize || 0, workgroups = report.limits.maxComputeWorkgroupsPerDimension || 0;
            report.tier = storage >= 268435456 && workgroups >= 65535 ? "high" : storage >= 134217728 ? "medium" : "low";
            if (!report.features.includes("timestamp-query")) report.risks.push("GPU timestamp queries unavailable");
        } else if (gl) {
            var debug = gl.getExtension && gl.getExtension("WEBGL_debug_renderer_info");
            report.adapter = { vendor: debug ? gl.getParameter(debug.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR), renderer: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), version: gl.getParameter(gl.VERSION), shadingLanguage: gl.getParameter(gl.SHADING_LANGUAGE_VERSION) };
            var names = [ "MAX_TEXTURE_SIZE", "MAX_CUBE_MAP_TEXTURE_SIZE", "MAX_RENDERBUFFER_SIZE", "MAX_VERTEX_ATTRIBS", "MAX_COMBINED_TEXTURE_IMAGE_UNITS", "MAX_VERTEX_UNIFORM_VECTORS", "MAX_FRAGMENT_UNIFORM_VECTORS" ];
            names.forEach(function(name) { if (gl[name] !== undefined) report.limits[name] = gl.getParameter(gl[name]); });
            var extensions = gl.getSupportedExtensions ? gl.getSupportedExtensions() || [] : []; report.features = extensions;
            if (extensions.some(function(name) { return /astc/i.test(name); })) report.compression.push("astc");
            if (extensions.some(function(name) { return /s3tc|bptc/i.test(name); })) report.compression.push("bc");
            if (extensions.some(function(name) { return /etc/i.test(name); })) report.compression.push("etc");
            if (extensions.some(function(name) { return /pvrtc/i.test(name); })) report.compression.push("pvrtc");
            var size = report.limits.MAX_TEXTURE_SIZE || 0, units = report.limits.MAX_COMBINED_TEXTURE_IMAGE_UNITS || 0;
            report.tier = size >= 16384 && units >= 32 ? "high" : size >= 8192 && units >= 16 ? "medium" : "low";
            if (!extensions.includes("EXT_disjoint_timer_query_webgl2") && !extensions.includes("EXT_disjoint_timer_query")) report.risks.push("GPU timer queries unavailable");
        }
        report.quality = report.tier === "high" ? { shadows: 4096, textureBudgetMB: 1024, postProcessing: "full", compute: "full" } : report.tier === "medium" ? { shadows: 2048, textureBudgetMB: 512, postProcessing: "balanced", compute: "balanced" } : { shadows: 1024, textureBudgetMB: 192, postProcessing: "reduced", compute: "fallback" };
        report.ok = report.backend !== "none"; return report;
    }
}

class LoaderConformanceSuite {
    constructor(loader, options) { this.loader = loader; this.options = options || {}; this.cases = []; }
    add(name, source, expected) { this.cases.push({ name: name, source: source, expected: expected || {} }); return this; }
    async _load(test) {
        var loader = this.loader, source = test.source;
        if (test.expected.parse || source instanceof ArrayBuffer || typeof source === "object") {
            if (!loader.parse) throw new Error("Loader does not provide parse()"); return loader.parse(source, test.expected.basePath || "");
        }
        if (loader.loadAsync) return loader.loadAsync(source);
        if (loader.load) return new Promise(function(resolve, reject) { loader.load(source, resolve, undefined, reject); });
        throw new Error("Loader does not provide load(), loadAsync(), or parse()");
    }
    async run(environment) {
        var report = { format: "faoxom-loader-conformance-1", environment: environment || {}, cases: [], passed: 0, failed: 0 };
        for (var index = 0; index < this.cases.length; index++) {
            var test = this.cases[index], started = now();
            try {
                var asset = await timeout(this._load(test), test.expected.timeoutMs || this.options.timeoutMs || 30000, test.name), failures = [];
                if (test.expected.validate) { var result = await test.expected.validate(asset); if (result === false) failures.push("custom validation"); else if (Array.isArray(result)) failures.push.apply(failures, result); }
                if (test.expected.failure) failures.push("expected failure but load succeeded");
                var entry = { name: test.name, ok: failures.length === 0, durationMs: now() - started, failures: failures };
                report.cases.push(entry); if (entry.ok) report.passed++; else report.failed++;
            } catch (error) {
                var expected = !!test.expected.failure, item = { name: test.name, ok: expected, durationMs: now() - started, expectedFailure: expected, error: String(error && error.message || error) };
                report.cases.push(item); if (expected) report.passed++; else report.failed++;
            }
        }
        report.ok = report.failed === 0; return report;
    }
}

class WebXRPlatformCertification {
    constructor(options) { this.options = options || {}; }
    async run(environment) {
        environment = environment || {}; var xr = environment.xr || (typeof navigator !== "undefined" ? navigator.xr : null);
        var modes = [ "inline", "immersive-vr", "immersive-ar" ], support = {}, report = { format: "faoxom-webxr-platform-1", secureContext: typeof isSecureContext === "undefined" ? null : isSecureContext, available: !!xr, modes: support, features: {}, platform: environment.platform || (typeof navigator !== "undefined" ? navigator.userAgent : "unknown"), physicalSessionExecuted: false, limitations: [] };
        if (!xr) { report.ok = this.options.requireXR !== true; report.limitations.push("WebXR API unavailable"); return report; }
        for (var index = 0; index < modes.length; index++) { var mode = modes[index]; try { support[mode] = xr.isSessionSupported ? await xr.isSessionSupported(mode) : mode === "inline"; } catch (_) { support[mode] = false; } }
        var requested = this.options.sessionMode;
        if (requested && support[requested] && this.options.requestSession) {
            var session = await this.options.requestSession(xr, requested, this.options.sessionInit || {}); report.physicalSessionExecuted = true;
            report.features = { inputs: session.inputSources ? session.inputSources.length : 0, visibilityState: session.visibilityState || null, frameRate: session.frameRate || null, supportedFrameRates: session.supportedFrameRates ? Array.from(session.supportedFrameRates) : [] };
            if (this.options.validateSession) report.sessionEvidence = await this.options.validateSession(session);
            if (session.end) await session.end();
        } else report.limitations.push("No physical immersive session executed");
        report.ok = support.inline !== false && (!this.options.requireImmersiveVR || support["immersive-vr"]) && (!this.options.requireImmersiveAR || support["immersive-ar"]); return report;
    }
}

function visualParityMetrics(actual, expected, options) {
    options = options || {}; if (actual.length !== expected.length) return { ok: false, reason: "length", actualLength: actual.length, expectedLength: expected.length };
    var count = actual.length, absolute = 0, squared = 0, maximum = 0, different = 0, tolerance = options.channelTolerance || 0;
    var meanA = 0, meanB = 0; for (var index = 0; index < count; index++) { meanA += actual[index]; meanB += expected[index]; } meanA /= count; meanB /= count;
    var varianceA = 0, varianceB = 0, covariance = 0;
    for (var i = 0; i < count; i++) { var delta = Math.abs(actual[i] - expected[i]); absolute += delta; squared += delta * delta; maximum = Math.max(maximum, delta); if (delta > tolerance) different++; var a = actual[i] - meanA, b = expected[i] - meanB; varianceA += a * a; varianceB += b * b; covariance += a * b; }
    varianceA /= count; varianceB /= count; covariance /= count;
    var c1 = 6.5025, c2 = 58.5225, ssim = ((2 * meanA * meanB + c1) * (2 * covariance + c2)) / ((meanA * meanA + meanB * meanB + c1) * (varianceA + varianceB + c2));
    var mae = absolute / count, rmse = Math.sqrt(squared / count), differentRatio = different / count, psnr = rmse === 0 ? Infinity : 20 * Math.log10(255 / rmse);
    var ok = mae <= (options.maximumMeanError === undefined ? tolerance : options.maximumMeanError) && differentRatio <= (options.maximumDifferentRatio || 0) && ssim >= (options.minimumSSIM === undefined ? 1 : options.minimumSSIM);
    return { ok: ok, meanAbsoluteError: mae, rootMeanSquareError: rmse, maximumError: maximum, differentChannels: different, differentRatio: differentRatio, psnr: psnr, ssim: ssim };
}

class VisualParitySuite {
    constructor(options) { this.options = options || {}; this.cases = []; }
    add(name, renderers, options) { this.cases.push({ name: name, renderers: renderers, options: options || {} }); return this; }
    async run(environment) {
        var report = { format: "faoxom-visual-parity-1", environment: environment || {}, cases: [], passed: 0, failed: 0 };
        for (var index = 0; index < this.cases.length; index++) {
            var test = this.cases[index], outputs = {}, names = Object.keys(test.renderers), failures = [];
            try {
                for (var n = 0; n < names.length; n++) outputs[names[n]] = await test.renderers[names[n]](environment || {});
                var referenceName = test.options.reference || names[0], reference = outputs[referenceName], comparisons = {};
                for (var j = 0; j < names.length; j++) if (names[j] !== referenceName) { comparisons[names[j]] = visualParityMetrics(outputs[names[j]].pixels || outputs[names[j]], reference.pixels || reference, Object.assign({}, this.options, test.options)); if (!comparisons[names[j]].ok) failures.push(names[j]); }
                var item = { name: test.name, ok: failures.length === 0, reference: referenceName, comparisons: comparisons, failures: failures }; report.cases.push(item); if (item.ok) report.passed++; else report.failed++;
            } catch (error) { report.failed++; report.cases.push({ name: test.name, ok: false, error: String(error && error.stack || error) }); }
        }
        report.ok = report.failed === 0; return report;
    }
}

class CrossEngineBenchmark {
    constructor(options) { this.options = options || {}; this.cases = []; }
    add(name, implementations) { this.cases.push({ name: name, implementations: implementations }); return this; }
    async run(environment) {
        var options = Object.assign({ warmup: 60, iterations: 300, rounds: 5 }, this.options), report = { format: "faoxom-cross-engine-benchmark-1", environment: environment || {}, cases: [] };
        for (var c = 0; c < this.cases.length; c++) {
            var test = this.cases[c], result = { name: test.name, implementations: {} }, names = Object.keys(test.implementations);
            for (var n = 0; n < names.length; n++) {
                var name = names[n], implementation = test.implementations[name], rounds = [];
                if (implementation.setup) await implementation.setup(environment || {});
                for (var w = 0; w < options.warmup; w++) await implementation.frame(w, true);
                for (var r = 0; r < options.rounds; r++) { var started = now(); for (var i = 0; i < options.iterations; i++) await implementation.frame(i, false); if (implementation.synchronize) await implementation.synchronize(); rounds.push((now() - started) / options.iterations); }
                result.implementations[name] = { roundsMs: rounds, meanMs: rounds.reduce(function(a, b) { return a + b; }, 0) / rounds.length, medianMs: percentile(rounds, .5), p95Ms: percentile(rounds, .95), minimumMs: Math.min.apply(Math, rounds), maximumMs: Math.max.apply(Math, rounds) };
                if (implementation.dispose) await implementation.dispose();
            }
            if (result.implementations.faoxomjs && result.implementations.threejs) result.faoxomAdvantagePercent = (result.implementations.threejs.medianMs - result.implementations.faoxomjs.medianMs) / result.implementations.threejs.medianMs * 100;
            report.cases.push(result);
        }
        report.ok = report.cases.length > 0; return report;
    }
}

const EnduranceProfiles = Object.freeze({ oneHour: { durationMs: 3600000 }, eightHours: { durationMs: 28800000 }, twentyFourHours: { durationMs: 86400000 } });
function certifyEndurance(report, thresholds) {
    thresholds = thresholds || {}; var failures = [];
    if (!report || report.ok === false) failures.push("runner failure");
    if (thresholds.minimumDurationMs && (!report || report.durationMs < thresholds.minimumDurationMs)) failures.push("duration");
    if (report && report.errors && report.errors.length > (thresholds.maximumErrors || 0)) failures.push("errors");
    if (thresholds.maximumP99Ms !== undefined && report && report.frameTime && report.frameTime.p99 > thresholds.maximumP99Ms) failures.push("p99 frame time");
    if (thresholds.maximumMemorySlope !== undefined && report && report.bytesPerFrameSlope !== null && report.bytesPerFrameSlope > thresholds.maximumMemorySlope) failures.push("memory slope");
    if (report && report.contextLosses !== report.contextRestorations) failures.push("context restoration");
    return { ok: failures.length === 0, failures: failures, requested: thresholds, evidence: report };
}
class V10CertificationMatrix {
    constructor(options) { this.options = options || {}; this.sections = []; }
    add(name, runner, required) { this.sections.push({ name: name, runner: runner, required: required !== false }); return this; }
    async run(environment) {
        var report = { format: "faoxom-v10-certification-matrix-1", version: "v10", environment: environment || {}, sections: {}, startedAt: new Date().toISOString(), limitations: [] };
        for (var index = 0; index < this.sections.length; index++) { var section = this.sections[index]; try { report.sections[section.name] = await section.runner.run(environment || {}); } catch (error) { report.sections[section.name] = { ok: false, error: String(error && error.stack || error) }; } report.sections[section.name].required = section.required; }
        report.ok = this.sections.every(function(section) { return !section.required || report.sections[section.name].ok; }); report.finishedAt = new Date().toISOString(); return report;
    }
}

export { CrossEngineBenchmark, EnduranceProfiles, HardwareCapabilityProfile, LoaderConformanceSuite, V10CertificationMatrix, VisualParitySuite, WebXRPlatformCertification, certifyEndurance, visualParityMetrics };
