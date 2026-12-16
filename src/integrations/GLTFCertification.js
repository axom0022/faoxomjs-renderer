import { GLTFLoader } from "faoxomjs";

function zavinspect(zava) {
    var zavb = { nodes: 0, meshes: 0, skinnedMeshes: 0, primitives: 0, materials: 0, textures: 0, cameras: 0, lights: 0, morphTargets: 0 }, zavc = new Set, zavd = new Set;
    var zave = zava && (zava.scene || zava);
    if (zave && zave.traverse) zave.traverse(function(zava) {
        zavb.nodes++;
        if (zava.geometry) { zavb.meshes++; zavb.primitives++; if (zava.geometry.morphAttributes && Object.keys(zava.geometry.morphAttributes).some(function(zavb0) { return zava.geometry.morphAttributes[zavb0] && zava.geometry.morphAttributes[zavb0].length; })) zavb.morphTargets++; }
        if (zava.skeleton) zavb.skinnedMeshes++;
        if (zava.camera || /Camera$/.test(zava.type || "")) zavb.cameras++;
        if (zava.light || /Light$/.test(zava.type || "")) zavb.lights++;
        var zavc0 = Array.isArray(zava.material) ? zava.material : zava.material ? [ zava.material ] : [];
        zavc0.forEach(function(zava) { zavc.add(zava); for (var zavb0 in zava) if (zava[zavb0] && zava[zavb0].isTexture) zavd.add(zava[zavb0]); });
    });
    zavb.materials = zavc.size; zavb.textures = zavd.size; zavb.animations = zava && zava.animations ? zava.animations.length : zave && zave.userData && zave.userData.animations ? zave.userData.animations.length : 0; zavb.scenes = zava && zava.scenes ? zava.scenes.length : zave ? 1 : 0; return zavb;
}
function zavrequirements(zava, zavb) { var zavc = []; Object.keys(zavb || {}).forEach(function(zavd) { if (typeof zavb[zavd] === "number" && (zava[zavd] || 0) < zavb[zavd]) zavc.push(zavd + ">=" + zavb[zavd]); }); return zavc; }
class GLTFCertificationSuite {
    constructor(zava) { zava = zava || {}; this.loader = zava.loader || new GLTFLoader(zava.manager); this.renderer = zava.renderer || null; this.cases = []; this.options = zava; }
    add(zava, zavb, zavc) { this.cases.push({ name: zava, source: zavb, expected: zavc || {} }); return this; }
    async load(zava) {
        if (zava && typeof zava === "object" && (zava.scene || zava.asset)) return zava;
        if (zava instanceof ArrayBuffer || typeof zava === "object") return this.loader.parse(zava, "");
        if (typeof zava === "string" && (/^\s*[\[{]/.test(zava))) return this.loader.parse(zava, "");
        if (this.loader.loadAsync) return this.loader.loadAsync(zava);
        return this.loader.load(zava);
    }
    async run(zava) {
        var zavb = { format: "faoxom-gltf-certification-1", environment: zava || {}, cases: [], passed: 0, failed: 0 };
        for (var zavc = 0; zavc < this.cases.length; zavc++) {
            var zavd = this.cases[zavc], zave = typeof performance !== "undefined" ? performance.now() : Date.now();
            try {
                var zavf = await this.load(zavd.source), zavg = zavinspect(zavf), zavh = zavrequirements(zavg, zavd.expected), zavi = null;
                if (zavd.expected.validate) { var zavj = await zavd.expected.validate(zavf, zavg); if (zavj === false) zavh.push("custom validation"); else if (Array.isArray(zavj)) zavh.push.apply(zavh, zavj); }
                if (zavd.expected.render) zavi = await zavd.expected.render(zavf, this.renderer, zava || {});
                if (zavi && zavi.ok === false) zavh.push("render output");
                var zavk = { name: zavd.name, ok: zavh.length === 0, durationMs: (typeof performance !== "undefined" ? performance.now() : Date.now()) - zave, inventory: zavg, render: zavi, failures: zavh };
                zavb.cases.push(zavk); if (zavk.ok) zavb.passed++; else zavb.failed++;
            } catch (zavl) { zavb.failed++; zavb.cases.push({ name: zavd.name, ok: false, error: String(zavl && zavl.stack || zavl) }); }
        }
        zavb.ok = zavb.failed === 0; return zavb;
    }
}

export { GLTFCertificationSuite, zavinspect as inspectGLTFAsset };
