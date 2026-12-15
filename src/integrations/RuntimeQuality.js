class RendererLifecycleManager {
    constructor(zara, zarb) {
        this.renderer = zara;
        this.options = zarb || {};
        this.state = "ready";
        this.losses = 0;
        this.restorations = 0;
        this.listeners = new Set;
        this._abort = typeof AbortController !== "undefined" ? new AbortController : null;
        this._bind();
    }
    _emit(zara, zarb) { this.state = zara; this.listeners.forEach(function(zarc) { zarc({ state: zara, detail: zarb }); }); }
    _bind() {
        var zara = this, zarb = this.renderer && this.renderer.canvas;
        if (zarb && zarb.addEventListener) {
            var zarc = this._abort ? { signal: this._abort.signal } : undefined;
            zarb.addEventListener("webglcontextlost", function(zarb) { zarb.preventDefault(); zara.losses++; zara._emit("lost", zarb); if (zara.options.onLost) zara.options.onLost(zarb); }, zarc);
            zarb.addEventListener("webglcontextrestored", function(zarb) { zara.restorations++; if (zara.renderer.invalidateGpuState) zara.renderer.invalidateGpuState(); zara._emit("restored", zarb); if (zara.options.onRestored) zara.options.onRestored(zarb); }, zarc);
        }
        var zard = this.renderer && this.renderer.device && this.renderer.device.lost;
        if (zard && typeof zard.then === "function") zard.then(function(zarb) { zara.losses++; zara._emit("lost", zarb); if (zara.options.autoRecover && zara.renderer.recover) return zara.renderer.recover().then(function() { zara.restorations++; zara._emit("restored", null); }); }).catch(function(zarb) { zara._emit("failed", zarb); });
    }
    subscribe(zara) { this.listeners.add(zara); return function() { this.listeners.delete(zara); }.bind(this); }
    snapshot() { return { state: this.state, losses: this.losses, restorations: this.restorations, width: this.renderer.width, height: this.renderer.height, pixelRatio: this.renderer.pixelRatio, backend: this.renderer.device ? "webgpu" : "webgl" }; }
    dispose() { if (this._abort) this._abort.abort(); this.listeners.clear(); this.state = "disposed"; }
}

class RendererColorContract {
    constructor(zara) {
        zara = zara || {};
        this.outputColorSpace = zara.outputColorSpace || "srgb";
        this.workingColorSpace = zara.workingColorSpace || "linear-srgb";
        this.toneMapping = zara.toneMapping === undefined ? "aces" : zara.toneMapping;
        this.exposure = zara.exposure === undefined ? 1 : zara.exposure;
    }
    apply(zara) { zara.outputColorSpace = this.outputColorSpace; zara.toneMapping = this.toneMapping; zara.exposure = this.exposure; return zara; }
    texture(zara, zarb) {
        if (!zara) return zara;
        var zarc = zarb === "color" || zarb === "emissive" || zarb === "environment";
        zara.colorSpace = zarc ? "srgb" : "linear";
        if (zarb === "normal" || zarb === "roughness" || zarb === "metalness" || zarb === "occlusion") zara.flipY = false;
        zara.needsUpdate = true;
        return zara;
    }
    validate(zara) {
        var zarb = [];
        if (zara.outputColorSpace !== this.outputColorSpace) zarb.push("outputColorSpace");
        if (zara.exposure !== this.exposure) zarb.push("exposure");
        return { ok: zarb.length === 0, mismatches: zarb };
    }
}

class RendererFeatureCertification {
    constructor(zara) { this.options = zara || {}; this.probes = []; }
    add(zara, zarb, zarc) { if (!zara || typeof zarb !== "function") throw new TypeError("Certification probes require a name and function"); this.probes.push({ name: zara, run: zarb, requirements: zarc || {} }); return this; }
    async run(zara) {
        var zarb = { format: "faoxom-renderer-certification-1", environment: zara || {}, startedAt: new Date().toISOString(), probes: [], passed: 0, failed: 0 };
        for (var zarc = 0; zarc < this.probes.length; zarc++) {
            var zard = this.probes[zarc], zare = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
            try {
                var zarf = await zard.run(zara || {});
                var zarg = zarf && zarf.ok !== undefined ? !!zarf.ok : true;
                zarb.probes.push({ name: zard.name, ok: zarg, durationMs: (typeof performance !== "undefined" && performance.now ? performance.now() : Date.now()) - zare, evidence: zarf || null, requirements: zard.requirements });
                if (zarg) zarb.passed++; else zarb.failed++;
            } catch (zarh) { zarb.failed++; zarb.probes.push({ name: zard.name, ok: false, durationMs: (typeof performance !== "undefined" && performance.now ? performance.now() : Date.now()) - zare, error: String(zarh && zarh.stack || zarh), requirements: zard.requirements }); }
        }
        zarb.ok = zarb.failed === 0; zarb.finishedAt = new Date().toISOString(); return zarb;
    }
    static pixelEvidence(zara, zarb, zarc) {
        var zard = 0, zare = 0, zarf = 255, zarg = 0;
        for (var zarh = 0; zarh < zara.length; zarh += 4) { var zari = zara[zarh] + zara[zarh + 1] + zara[zarh + 2]; if (zari > (zarc || 0)) zard++; zare += zari; zarf = Math.min(zarf, zara[zarh], zara[zarh + 1], zara[zarh + 2]); zarg = Math.max(zarg, zara[zarh], zara[zarh + 1], zara[zarh + 2]); }
        var zarj = zara.length / 4; return { ok: zard >= (zarb || 1), nonBlackPixels: zard, coverage: zarj ? zard / zarj : 0, meanRGB: zarj ? zare / (zarj * 3) : 0, min: zarf, max: zarg };
    }
}

export { RendererColorContract, RendererFeatureCertification, RendererLifecycleManager };
