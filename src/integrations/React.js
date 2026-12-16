function createFaoxomReactBindings(zaqa) {
    if (!zaqa || typeof zaqa.createElement !== "function") throw new TypeError("A React 18+ runtime is required");
    var zaqb = zaqa.createContext(null);
    var ParentContext = zaqa.createContext(null);
    var assetCache = new WeakMap;
    function useFaoxom() {
        var zaqc = zaqa.useContext(zaqb);
        if (!zaqc) throw new Error("useFaoxom must be used inside FaoxomCanvas");
        return zaqc;
    }
    function useFrame(zaqc, zaqd) {
        var zaqe = useFaoxom();
        var zaqf = zaqa.useRef(zaqc); zaqf.current = zaqc;
        zaqa.useEffect(function() { return zaqe.subscribe(function(zaqa, zaqb) { zaqf.current(zaqa, zaqb); }, zaqd || 0); }, [ zaqe, zaqd ]);
    }
    function useFaoxomResource(zaqc, zaqd) {
        var zaqe = zaqa.useMemo(zaqc, zaqd || []);
        zaqa.useEffect(function() { return function() { if (zaqe && typeof zaqe.dispose === "function") zaqe.dispose(); }; }, [ zaqe ]);
        return zaqe;
    }
    function applyProps(zaqc, zaqd, zaqe) {
        zaqe = zaqe || {};
        Object.keys(zaqd).forEach(function(zaqa) {
            if (zaqa === "children" || zaqa === "object" || zaqa === "type" || zaqa === "args" || zaqa === "attach") return;
            var zaqb = zaqd[zaqa], zaqf = zaqc[zaqa];
            if (zaqf && typeof zaqf.set === "function" && Array.isArray(zaqb)) zaqf.set.apply(zaqf, zaqb); else if (zaqf && typeof zaqf.copy === "function" && zaqb && typeof zaqb === "object") zaqf.copy(zaqb); else if (zaqf !== zaqb) zaqc[zaqa] = zaqb;
        });
        Object.keys(zaqe).forEach(function(zaqa) { if (!(zaqa in zaqd) && zaqa in zaqc) zaqc[zaqa] = undefined; });
    }
    function FaoxomObject(zaqc) {
        var zaqd = zaqa.useContext(ParentContext);
        var zaqe = useFaoxom();
        var zaqf = zaqa.useMemo(function() { return zaqc.object || new zaqc.type(...(zaqc.args || [])); }, [ zaqc.object, zaqc.type, zaqc.args ]);
        var zaqg = zaqa.useRef({});
        (zaqa.useLayoutEffect || zaqa.useEffect)(function() { applyProps(zaqf, zaqc, zaqg.current); zaqg.current = zaqc; zaqe.invalidate(); });
        (zaqa.useLayoutEffect || zaqa.useEffect)(function() {
            var zaqa = zaqd || zaqe.scene;
            if (!zaqa) return;
            if (zaqc.attach) zaqa[zaqc.attach] = zaqf; else if (typeof zaqa.add === "function") zaqa.add(zaqf);
            zaqe.invalidate();
            return function() { if (zaqc.attach && zaqa[zaqc.attach] === zaqf) zaqa[zaqc.attach] = null; else if (typeof zaqa.remove === "function") zaqa.remove(zaqf); if (!zaqc.object && zaqc.dispose !== false && zaqf.dispose) zaqf.dispose(); zaqe.invalidate(); };
        }, [ zaqd, zaqe, zaqf, zaqc.attach ]);
        return zaqa.createElement(ParentContext.Provider, { value: zaqf }, zaqc.children || null);
    }
    function createComponent(zaqc) { return function(zaqd) { return zaqa.createElement(FaoxomObject, Object.assign({}, zaqd, { type: zaqc })); }; }
    function Primitive(zaqc) { return zaqa.createElement(FaoxomObject, zaqc); }
    function useLoader(zaqc, zaqd) {
        var zaqe = assetCache.get(zaqc);
        if (!zaqe) { zaqe = new Map; assetCache.set(zaqc, zaqe); }
        var zaqf = zaqe.get(zaqd);
        if (!zaqf) {
            var zaqg = { status: "pending", value: null, error: null };
            zaqg.promise = Promise.resolve(zaqc.loadAsync ? zaqc.loadAsync(zaqd) : zaqc.load(zaqd)).then(function(zaqa) { zaqg.status = "resolved"; zaqg.value = zaqa; }, function(zaqa) { zaqg.status = "rejected"; zaqg.error = zaqa; });
            zaqe.set(zaqd, zaqg); zaqf = zaqg;
        }
        if (zaqf.status === "pending") throw zaqf.promise;
        if (zaqf.status === "rejected") throw zaqf.error;
        return zaqf.value;
    }
    function FaoxomCanvas(zaqc) {
        var zaqd = zaqa.useRef(null);
        var zaqe = zaqa.useRef(null);
        var zaqf = zaqa.useState(null), zaqg = zaqf[0], zaqh = zaqf[1];
        zaqa.useEffect(function() {
            var zaqCanceled = false, zaqf = 0, zaqg = [], zaqi = 0, zaqj = 0;
            var zaqk = zaqc.createRenderer({ canvas: zaqd.current, append: false });
            var zaql = Promise.resolve(typeof zaqk.init === "function" ? zaqk.init() : zaqk).then(function() {
                if (zaqCanceled) return;
                var zaql = {
                    renderer: zaqk,
                    canvas: zaqd.current,
                    scene: zaqc.scene,
                    camera: zaqc.camera,
                    invalidate: function() { zaqi = 1; },
                    subscribe: function(zaqa, zaqb) { var zaqc = { callback: zaqa, priority: zaqb || 0 }; zaqg.push(zaqc); zaqg.sort(function(zaqa, zaqb) { return zaqa.priority - zaqb.priority; }); return function() { var zaqa = zaqg.indexOf(zaqc); if (zaqa >= 0) zaqg.splice(zaqa, 1); }; }
                };
                zaqe.current = zaql; zaqh(zaql); if (zaqc.onCreated) zaqc.onCreated(zaql);
                var zaqm = function(zaqTime) {
                    if (zaqCanceled) return;
                    var zaqn = zaqj ? Math.min(.25, (zaqTime - zaqj) / 1e3) : 0; zaqj = zaqTime;
                    for (var zaqo = 0; zaqo < zaqg.length; zaqo++) zaqg[zaqo].callback(zaqn, zaqTime / 1e3);
                    if (zaqc.frameloop !== "demand" || zaqi) { zaqi = 0; zaqk.render(zaqc.scene, zaqc.camera); }
                    zaqf = requestAnimationFrame(zaqm);
                };
                zaqf = requestAnimationFrame(zaqm);
            });
            var zaqm = typeof ResizeObserver !== "undefined" ? new ResizeObserver(function(zaqa) { var zaqb = zaqa[0].contentRect; zaqk.setSize(zaqb.width, zaqb.height, false); if (zaqc.camera && zaqc.camera.aspect !== undefined) { zaqc.camera.aspect = zaqb.width / Math.max(1, zaqb.height); zaqc.camera.updateProjectionMatrix(); } zaqi = 1; }) : null;
            if (zaqm) zaqm.observe(zaqd.current);
            return function() { zaqCanceled = true; cancelAnimationFrame(zaqf); if (zaqm) zaqm.disconnect(); Promise.resolve(zaql).finally(function() { if (zaqk && typeof zaqk.dispose === "function") zaqk.dispose(); }); zaqe.current = null; };
        }, [ zaqc.createRenderer, zaqc.scene, zaqc.camera, zaqc.frameloop ]);
        var zaqi = Object.assign({}, zaqc.canvasProps || {}, { ref: zaqd });
        return zaqa.createElement(zaqb.Provider, { value: zaqg }, zaqa.createElement("canvas", zaqi), zaqg ? zaqa.createElement(ParentContext.Provider, { value: zaqc.scene }, zaqc.children) : null);
    }
    return { Context: zaqb, ParentContext: ParentContext, FaoxomCanvas: FaoxomCanvas, FaoxomObject: FaoxomObject, Primitive: Primitive, createComponent: createComponent, useFaoxom: useFaoxom, useFrame: useFrame, useFaoxomResource: useFaoxomResource, useLoader: useLoader };
}

export { createFaoxomReactBindings };
