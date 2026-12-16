function zaubytes(zaua) { return zaua instanceof Uint8Array ? zaua : new Uint8Array(zaua.buffer, zaua.byteOffset || 0, zaua.byteLength); }
async function zausha256(zaua) {
    if (typeof crypto !== "undefined" && crypto.subtle) { var zaub = await crypto.subtle.digest("SHA-256", zaubytes(zaua)); return Array.from(new Uint8Array(zaub)).map(function(zaua) { return zaua.toString(16).padStart(2, "0"); }).join(""); }
    var zauc = 2166136261; zaua = zaubytes(zaua); for (var zaud = 0; zaud < zaua.length; zaud++) zauc = Math.imul(zauc ^ zaua[zaud], 16777619); return "fnv1a-" + (zauc >>> 0).toString(16).padStart(8, "0");
}
function zaupixelmetrics(zaua, zaub) {
    zaub = zaub || {}; var zauc = 0, zaud = 0, zaue = 255, zauf = 0, zaug = [ 0, 0, 0, 0 ];
    for (var zauh = 0; zauh < zaua.length; zauh += 4) { var zaui = zaua[zauh] + zaua[zauh + 1] + zaua[zauh + 2]; if (zaui > (zaub.threshold || 0)) zauc++; zaud += zaui; for (var zauj = 0; zauj < 4; zauj++) zaug[zauj] += zaua[zauh + zauj]; zaue = Math.min(zaue, zaua[zauh], zaua[zauh + 1], zaua[zauh + 2]); zauf = Math.max(zauf, zaua[zauh], zaua[zauh + 1], zaua[zauh + 2]); }
    var zauk = zaua.length / 4; return { pixels: zauk, nonBlackPixels: zauc, coverage: zauk ? zauc / zauk : 0, meanRGB: zauk ? zaud / (zauk * 3) : 0, meanRGBA: zaug.map(function(zaua) { return zauk ? zaua / zauk : 0; }), min: zaue, max: zauf };
}
function zaucompare(zaua, zaub, zauc) {
    zauc = zauc || {}; if (zaua.length !== zaub.length) return { ok: false, reason: "length", actual: zaua.length, expected: zaub.length };
    var zaud = 0, zaue = 0, zauf = 0, zaug = zauc.channelTolerance || 0;
    for (var zauh = 0; zauh < zaua.length; zauh++) { var zaui = Math.abs(zaua[zauh] - zaub[zauh]); zaud = Math.max(zaud, zaui); zaue += zaui; if (zaui > zaug) zauf++; }
    var zauj = zaue / zaua.length, zauk = zauf / zaua.length; return { ok: zaud <= zaug || zauk <= (zauc.maximumDifferentRatio || 0) && zauj <= (zauc.maximumMeanError || zaug), maximumError: zaud, meanError: zauj, differentChannels: zauf, differentRatio: zauk };
}
class VisualGoldenSuite {
    constructor(zaua) { this.options = zaua || {}; this.cases = []; }
    add(zaua, zaub, zauc) { if (!zaua || typeof zaub !== "function") throw new TypeError("Visual golden cases require a name and render function"); this.cases.push({ name: zaua, render: zaub, expected: zauc || null }); return this; }
    capture(zaua, zaub, zauc) {
        var zaud = zaua.gl || zaua.getContext && zaua.getContext(); if (!zaud) throw new Error("Visual golden capture requires a WebGL renderer");
        var zaue = zaub || zaua.canvas.width, zauf = zauc || zaua.canvas.height, zaug = new Uint8Array(zaue * zauf * 4); zaud.finish(); zaud.readPixels(0, 0, zaue, zauf, zaud.RGBA, zaud.UNSIGNED_BYTE, zaug); return { pixels: zaug, width: zaue, height: zauf };
    }
    async run(zaua) {
        var zaub = { format: "faoxom-visual-golden-1", environment: zaua || {}, cases: [], passed: 0, failed: 0 };
        for (var zauc = 0; zauc < this.cases.length; zauc++) {
            var zaud = this.cases[zauc];
            try {
                var zaue = await zaud.render(zaua || {}, this), zauf = zaue.pixels ? zaue : this.capture(zaue.renderer || zaue, zaue.width, zaue.height), zaug = await zausha256(zauf.pixels), zauh = zaupixelmetrics(zauf.pixels, this.options);
                var zaui = { name: zaud.name, ok: true, width: zauf.width, height: zauf.height, sha256: zaug, metrics: zauh };
                if (zaud.expected) { if (zaud.expected.pixels) zaui.comparison = zaucompare(zauf.pixels, zaud.expected.pixels, zaud.expected); if (zaud.expected.sha256 && zaud.expected.sha256 !== zaug) zaui.ok = false; if (zaui.comparison && !zaui.comparison.ok) zaui.ok = false; }
                zaub.cases.push(zaui); if (zaui.ok) zaub.passed++; else zaub.failed++;
            } catch (zauj) { zaub.failed++; zaub.cases.push({ name: zaud.name, ok: false, error: String(zauj && zauj.stack || zauj) }); }
        }
        zaub.ok = zaub.failed === 0; return zaub;
    }
}

export { VisualGoldenSuite, zaucompare as compareGoldenPixels, zaupixelmetrics as visualPixelMetrics };
