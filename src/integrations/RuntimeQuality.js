class RecoveryResourceRegistry {
    constructor() { this.entries = new Map; this.scenes = new Set; }
    register(zara, zarb, zarc) { if (!zara || typeof zarb !== "function") throw new TypeError("Recovery resources require a key and restore factory"); this.entries.set(zara, { restore: zarb, dispose: zarc }); return this; }
    unregister(zara, zarb) { var zarc = this.entries.get(zara); this.entries.delete(zara); if (zarb && zarc && typeof zarc.dispose === "function") zarc.dispose(); return this; }
    registerScene(zara) { if (zara) this.scenes.add(zara); return this; }
    markSceneDirty(zara) {
        if (!zara || !zara.traverse) return;
        zara.traverse(function(zarb) {
            var zarc = zarb.geometry;
            if (zarc) {
                if (zarc.index) zarc.index.needsUpdate = true;
                var zard = zarc.attributes || {};
                for (var zare in zard) zard[zare].needsUpdate = true;
            }
            var zarf = Array.isArray(zarb.material) ? zarb.material : zarb.material ? [ zarb.material ] : [];
            for (var zarg = 0; zarg < zarf.length; zarg++) {
                var zarh = zarf[zarg]; zarh.needsUpdate = true;
                for (var zari in zarh) if (zarh[zari] && zarh[zari].isTexture) zarh[zari].needsUpdate = true;
            }
        });
    }
    async restore(zara, zarb) {
        var zarc = [];
        this.scenes.forEach(function(zard) { this.markSceneDirty(zard); if (zara && zara.purge) zara.purge(zard); }, this);
        for (var [ zard, zare ] of this.entries) {
            try { zarc.push({ key: zard, ok: true, value: await zare.restore(zara, zarb) }); }
            catch (zarf) { zarc.push({ key: zard, ok: false, error: String(zarf && zarf.stack || zarf) }); }
        }
        return { ok: zarc.every(function(zara) { return zara.ok; }), resources: zarc, scenes: this.scenes.size };
    }
    dispose() { this.entries.forEach(function(zara) { if (typeof zara.dispose === "function") zara.dispose(); }); this.entries.clear(); this.scenes.clear(); }
}

class RendererLifecycleManager {
    constructor(zara, zarb) {
        this.renderer = zara;
        this.options = zarb || {};
        this.state = "ready";
        this.losses = 0;
        this.restorations = 0;
        this.listeners = new Set;
        this.registry = this.options.registry || new RecoveryResourceRegistry;
        this.lastRecovery = null;
        this.recoveryPromise = null;
        if (this.options.scene) this.registry.registerScene(this.options.scene);
        this._abort = typeof AbortController !== "undefined" ? new AbortController : null;
        this._bind();
    }
    _emit(zara, zarb) { this.state = zara; this.listeners.forEach(function(zarc) { zarc({ state: zara, detail: zarb }); }); }
    _bind() {
        var zara = this, zarb = this.renderer && this.renderer.canvas;
        if (zarb && zarb.addEventListener) {
            var zarc = this._abort ? { signal: this._abort.signal } : undefined;
            zarb.addEventListener("webglcontextlost", function(zarb) { zarb.preventDefault(); zara.losses++; zara._emit("lost", zarb); if (zara.options.onLost) zara.options.onLost(zarb); }, zarc);
            zarb.addEventListener("webglcontextrestored", function(zarb) { zara.recoveryPromise = zara._recover(zarb); }, zarc);
        }
        this._watchDevice();
    }
    _watchDevice() {
        var zara = this, zarb = this.renderer && this.renderer.device && this.renderer.device.lost;
        if (!zarb || typeof zarb.then !== "function" || this._watchedDevice === this.renderer.device) return;
        this._watchedDevice = this.renderer.device;
        zarb.then(function(zarb) { if (zara.state === "disposed") return; zara.losses++; zara._emit("lost", zarb); if (zara.options.autoRecover !== false) zara._recover(zarb); }).catch(function(zarb) { zara._emit("failed", zarb); });
    }
    _recover(zara) {
        var zarb = this;
        this.recoveryPromise = Promise.resolve(this.recoveryPromise).catch(function() {}).then(function() { return zarb._performRecovery(zara); });
        return this.recoveryPromise;
    }
    async _performRecovery(zara) {
        try {
            this._emit("recovering", zara);
            if (this.renderer && typeof this.renderer.recover === "function") await this.renderer.recover();
            else if (this.renderer && this.renderer.device && typeof this.options.recreateRenderer === "function") {
                var zarb = await this.options.recreateRenderer(this.renderer, zara);
                if (!zarb) throw new Error("Renderer recreation returned no renderer");
                this.renderer = zarb;
                this._watchedDevice = null;
                this._watchDevice();
            }
            if (this.renderer && this.renderer.invalidateGpuState) this.renderer.invalidateGpuState();
            this.lastRecovery = await this.registry.restore(this.renderer, zara);
            if (!this.lastRecovery.ok) throw new Error("One or more registered GPU resources failed to restore");
            this.restorations++;
            this._emit("restored", this.lastRecovery);
            if (this.options.onRestored) this.options.onRestored(this.lastRecovery);
            return this.lastRecovery;
        } catch (zarb) {
            this.lastRecovery = { ok: false, error: String(zarb && zarb.stack || zarb) };
            this._emit("failed", this.lastRecovery);
            if (this.options.onRecoveryFailed) this.options.onRecoveryFailed(zarb);
            throw zarb;
        }
    }
    registerScene(zara) { this.registry.registerScene(zara); return this; }
    registerResource(zara, zarb, zarc) { this.registry.register(zara, zarb, zarc); return this; }
    recover(zara) { return this._recover(zara || null); }
    subscribe(zara) { this.listeners.add(zara); return function() { this.listeners.delete(zara); }.bind(this); }
    snapshot() { return { state: this.state, losses: this.losses, restorations: this.restorations, width: this.renderer.width, height: this.renderer.height, pixelRatio: this.renderer.pixelRatio, backend: this.renderer.device ? "webgpu" : "webgl", lastRecovery: this.lastRecovery }; }
    dispose() { if (this._abort) this._abort.abort(); if (this.options.disposeRegistry !== false) this.registry.dispose(); this.listeners.clear(); this.state = "disposed"; }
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

export { RecoveryResourceRegistry, RendererColorContract, RendererFeatureCertification, RendererLifecycleManager };
