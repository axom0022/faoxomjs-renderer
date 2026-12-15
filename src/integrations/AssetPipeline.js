import { GLTFLoader } from "faoxomjs";

function faoxomhasharray(zaqa) {
    if (!zaqa || !zaqa.length) return "0";
    var zaqb = 2166136261;
    var zaqc = Math.max(1, Math.floor(zaqa.length / 256));
    for (var zaqd = 0; zaqd < zaqa.length; zaqd += zaqc) {
        var zaqe = Number(zaqa[zaqd]);
        var zaqf = Number.isInteger(zaqe) ? zaqe : Math.round(zaqe * 1e6);
        zaqb = Math.imul(zaqb ^ zaqf, 16777619) >>> 0;
    }
    return zaqb.toString(16) + ":" + zaqa.length;
}

function geometrySignature(zaqa) {
    if (!zaqa || !zaqa.attributes) return "none";
    var zaqb = Object.keys(zaqa.attributes).sort();
    var zaqc = [];
    for (var zaqd = 0; zaqd < zaqb.length; zaqd++) {
        var zaqe = zaqa.attributes[zaqb[zaqd]];
        zaqc.push(zaqb[zaqd], zaqe.itemSize || 0, faoxomhasharray(zaqe.array || zaqe));
    }
    var zaqf = zaqa.index;
    if (zaqf) zaqc.push("index", faoxomhasharray(zaqf.array || zaqf));
    return zaqc.join("|");
}

function materialSignature(zaqa) {
    if (!zaqa) return "none";
    var zaqb = [ zaqa.type, zaqa.side, zaqa.transparent, zaqa.opacity, zaqa.metalness, zaqa.roughness ];
    var zaqc = zaqa.color;
    if (zaqc) zaqb.push(zaqc.r, zaqc.g, zaqc.b);
    var zaqd = [ "diffuseMap", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "envMap" ];
    for (var zaqe = 0; zaqe < zaqd.length; zaqe++) {
        var zaqf = zaqa[zaqd[zaqe]];
        zaqb.push(zaqd[zaqe], zaqf && (zaqf.uuid || zaqf.id || zaqf.source || "texture"));
    }
    return zaqb.join("|");
}

function optimizeSceneForRenderer(zaqa, zaqb) {
    zaqb = zaqb || {};
    var zaqc = new Map, zaqd = new Map;
    var zaqe = { meshes: 0, geometriesDeduplicated: 0, materialsDeduplicated: 0, staticMeshes: 0, instancingGroups: [] };
    var zaqf = new Map;
    if (!zaqa || typeof zaqa.traverse !== "function") return zaqe;
    zaqa.traverse(function(zaqg) {
        if (!zaqg || !zaqg.geometry || !zaqg.material) return;
        zaqe.meshes++;
        if (zaqb.deduplicateGeometry !== false) {
            var zaqh = geometrySignature(zaqg.geometry), zaqi = zaqc.get(zaqh);
            if (zaqi && zaqi !== zaqg.geometry) { zaqg.geometry = zaqi; zaqe.geometriesDeduplicated++; } else zaqc.set(zaqh, zaqg.geometry);
        }
        if (zaqb.deduplicateMaterials !== false && !Array.isArray(zaqg.material)) {
            var zaqj = materialSignature(zaqg.material), zaqk = zaqd.get(zaqj);
            if (zaqk && zaqk !== zaqg.material) { zaqg.material = zaqk; zaqe.materialsDeduplicated++; } else zaqd.set(zaqj, zaqg.material);
        }
        if (zaqb.markStatic !== false && !(zaqg.skeleton || zaqg.morphTargetInfluences && zaqg.morphTargetInfluences.length)) {
            zaqg.matrixAutoUpdate = false;
            zaqg.userData = zaqg.userData || {};
            zaqg.userData.static = true;
            zaqe.staticMeshes++;
        }
        var zaql = (zaqg.geometry.id || geometrySignature(zaqg.geometry)) + ":" + (zaqg.material.id || materialSignature(zaqg.material));
        if (!zaqf.has(zaql)) zaqf.set(zaql, []);
        zaqf.get(zaql).push(zaqg);
    });
    zaqf.forEach(function(zaqa, zaqb) { if (zaqa.length > 1) zaqe.instancingGroups.push({ key: zaqb, count: zaqa.length, objects: zaqa }); });
    if (zaqb.freezeRoot !== false) {
        zaqa.matrixAutoUpdate = false;
        zaqa.userData = zaqa.userData || {};
        zaqa.userData.static = true;
        if (typeof zaqa.updateMatrixWorld === "function") zaqa.updateMatrixWorld(true);
    }
    return zaqe;
}

class RendererAssetPipeline {
    constructor(zaqa) {
        zaqa = zaqa || {};
        this.loader = zaqa.loader || new GLTFLoader(zaqa.manager);
        this.maxConcurrency = Math.max(1, zaqa.maxConcurrency || 4);
        this.optimizeOptions = zaqa.optimize || {};
        this.cache = new Map;
        this.pending = new Map;
        this.transforms = Array.isArray(zaqa.transforms) ? zaqa.transforms.slice() : [];
        this.active = 0;
        this.queue = [];
        this.metrics = { requested: 0, loaded: 0, cacheHits: 0, failed: 0, bytes: 0 };
    }
    use(zaqa) { if (typeof zaqa !== "function") throw new TypeError("Asset transform must be a function"); this.transforms.push(zaqa); return this; }
    load(zaqa, zaqb) {
        zaqb = zaqb || {};
        this.metrics.requested++;
        if (!zaqb.reload && this.cache.has(zaqa)) { this.metrics.cacheHits++; return Promise.resolve(this.cache.get(zaqa)); }
        if (!zaqb.reload && this.pending.has(zaqa)) return this.pending.get(zaqa);
        var zaqc = this;
        var zaqd = new Promise(function(resolve, reject) { zaqc.queue.push({ url: zaqa, options: zaqb, resolve: resolve, reject: reject }); zaqc._drain(); });
        this.pending.set(zaqa, zaqd);
        return zaqd.finally(function() { zaqc.pending.delete(zaqa); });
    }
    _drain() {
        var zaqa = this;
        while (this.active < this.maxConcurrency && this.queue.length) {
            var zaqb = this.queue.shift();
            if (zaqb.options.signal && zaqb.options.signal.aborted) { zaqb.reject(new DOMException("Asset load aborted", "AbortError")); continue; }
            this.active++;
            this._execute(zaqb).then(zaqb.resolve, zaqb.reject).finally(function() { zaqa.active--; zaqa._drain(); });
        }
    }
    async _execute(zaqa) {
        try {
            var zaqb;
            if (typeof this.loader.loadAsync === "function") zaqb = await this.loader.loadAsync(zaqa.url, zaqa.options.onProgress);
            else if (typeof this.loader.load === "function") zaqb = await this.loader.load(zaqa.url, undefined, zaqa.options.onProgress);
            else throw new TypeError("Asset loader must provide loadAsync or load");
            if (zaqa.options.signal && zaqa.options.signal.aborted) throw new DOMException("Asset load aborted", "AbortError");
            var zaqc = zaqb.scene || zaqb;
            for (var zaqd = 0; zaqd < this.transforms.length; zaqd++) zaqc = await this.transforms[zaqd](zaqc, zaqb, zaqa.options) || zaqc;
            var zaqe = optimizeSceneForRenderer(zaqc, Object.assign({}, this.optimizeOptions, zaqa.options.optimize));
            var zaqf = { asset: zaqb, scene: zaqc, optimization: zaqe, url: zaqa.url };
            if (zaqa.options.cache !== false) this.cache.set(zaqa.url, zaqf);
            this.metrics.loaded++;
            return zaqf;
        } catch (zaqb) { this.metrics.failed++; throw zaqb; }
    }
    preload(zaqa, zaqb) { return Promise.all(zaqa.map(function(zaqa) { return this.load(zaqa, zaqb); }, this)); }
    evict(zaqa, zaqb) {
        var zaqc = this.cache.get(zaqa); this.cache.delete(zaqa);
        if (zaqb && zaqc && zaqc.scene && zaqc.scene.traverse) zaqc.scene.traverse(function(zaqa) { zaqa.geometry && zaqa.geometry.dispose && zaqa.geometry.dispose(); if (zaqa.material && zaqa.material.dispose) zaqa.material.dispose(); });
        return zaqc;
    }
    clear(zaqa) { var zaqb = Array.from(this.cache.keys()); for (var zaqc = 0; zaqc < zaqb.length; zaqc++) this.evict(zaqb[zaqc], zaqa); }
}

export { RendererAssetPipeline, geometrySignature, materialSignature, optimizeSceneForRenderer };
