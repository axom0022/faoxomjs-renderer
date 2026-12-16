class LongDurationReliabilityRunner {
    constructor(zasa, zasb, zasc, zasd) {
        if (!zasa || typeof zasa.render !== "function") throw new TypeError("Reliability runner requires a renderer");
        this.renderer = zasa; this.scene = zasb; this.camera = zasc; this.options = zasd || {}; this.cancelled = false;
    }
    cancel() { this.cancelled = true; }
    async run(zasa) {
        zasa = Object.assign({ frames: 36000, durationMs: Infinity, batchSize: 60, sampleEvery: 60, warmup: 30, contextLossEvery: 0, restoreDelayMs: 50 }, this.options, zasa);
        this.cancelled = false;
        var zasb = typeof performance !== "undefined" ? performance.now() : Date.now(), zasc = [], zasd = [], zase = [], zasf = [], zasg = 0, zash = 0, zasi = null;
        var zasj = this.renderer.gl && this.renderer.gl.getExtension ? this.renderer.gl.getExtension("WEBGL_lose_context") : null;
        for (var zask = 0; zask < zasa.frames && !this.cancelled; zask++) {
            var zasl = typeof performance !== "undefined" ? performance.now() : Date.now();
            try {
                if (zasa.onFrame) await zasa.onFrame(zask, this);
                this.renderer.render(this.scene, this.camera);
                if (this.renderer.gl && zasa.synchronize) this.renderer.gl.finish();
            } catch (zasm) { zasf.push({ frame: zask, error: String(zasm && zasm.stack || zasm) }); if (zasa.stopOnError) break; }
            var zasn = (typeof performance !== "undefined" ? performance.now() : Date.now()) - zasl;
            if (zask >= zasa.warmup) zasc.push(zasn);
            if (zask % zasa.sampleEvery === 0) {
                var zaso = typeof performance !== "undefined" && performance.memory ? performance.memory.usedJSHeapSize : null;
                if (zaso !== null) zasd.push({ frame: zask, bytes: zaso });
                zase.push({ frame: zask, calls: this.renderer.info && this.renderer.info.render ? this.renderer.info.render.calls : null, triangles: this.renderer.info && this.renderer.info.render ? this.renderer.info.render.triangles : null });
            }
            if (zasj && zasa.contextLossEvery > 0 && zask > 0 && zask % zasa.contextLossEvery === 0) {
                zasj.loseContext(); zasg++; await new Promise(resolve => setTimeout(resolve, zasa.restoreDelayMs));
                zasj.restoreContext(); zash++; await new Promise(resolve => setTimeout(resolve, zasa.restoreDelayMs));
            }
            if ((typeof performance !== "undefined" ? performance.now() : Date.now()) - zasb >= zasa.durationMs) break;
            if ((zask + 1) % zasa.batchSize === 0) await new Promise(function(zasa) { setTimeout(zasa, 0); });
        }
        var zasp = zasc.slice().sort(function(zasa, zasb) { return zasa - zasb; });
        var zasq = function(zasa) { return zasp.length ? zasp[Math.min(zasp.length - 1, Math.floor(zasa * zasp.length))] : 0; };
        if (zasd.length > 1) zasi = (zasd[zasd.length - 1].bytes - zasd[0].bytes) / Math.max(1, zasd[zasd.length - 1].frame - zasd[0].frame);
        return { format: "faoxom-long-duration-reliability-1", ok: zasf.length === 0 && !this.cancelled, frames: zasc.length, durationMs: (typeof performance !== "undefined" ? performance.now() : Date.now()) - zasb, frameTime: { mean: zasc.length ? zasc.reduce(function(zasa, zasb) { return zasa + zasb; }, 0) / zasc.length : 0, p50: zasq(.5), p95: zasq(.95), p99: zasq(.99), max: zasp.length ? zasp[zasp.length - 1] : 0 }, memorySamples: zasd, bytesPerFrameSlope: zasi, renderSamples: zase, contextLosses: zasg, contextRestorations: zash, errors: zasf, cancelled: this.cancelled };
    }
}

export { LongDurationReliabilityRunner };
