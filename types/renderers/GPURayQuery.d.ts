export class GPURayQuery {
    constructor(zatda: any);
    renderer: any;
    device: any;
    pipeline: any;
    parambuffer: any;
    nodebuffer: any;
    trilistbuffer: any;
    tridatabuffer: any;
    raybuffer: any;
    hitbuffer: any;
    readback: any;
    raycapacity: number;
    matrix: any[];
    instmatrix: any;
    stats: {
        objects: number;
        instances: number;
        triangles: number;
        nodes: number;
        leaves: number;
        maxdepth: number;
        buildms: number;
        tracems: number;
        rays: number;
    };
    nodestats: {
        nodes: number;
        leaves: number;
        maxdepth: number;
    };
    ensurepipeline(): void;
    build(zatda: any): this;
    buildnodes(zatda: any, zatdb: any, zatdc: any, zatdd: any, zatde: any): void;
    trace(zatda: any, zatdb: any, zatdc: any): any;
    dispose(): void;
}
export const RQCORE: "struct rqhit {\n    t: f32,\n    u: f32,\n    v: f32,\n    tri: u32,\n    nx: f32,\n    ny: f32,\n    nz: f32,\n};\n@group(0) @binding(1) var<storage, read> nodes: array<f32>;\n@group(0) @binding(2) var<storage, read> trilist: array<u32>;\n@group(0) @binding(3) var<storage, read> tridata: array<f32>;\nfn rqtrace(o: vec3<f32>, d: vec3<f32>) -> rqhit {\n    var inv = vec3<f32>(select(3.0e30, 1.0 / d.x, abs(d.x) > 1.0e-12), select(3.0e30, 1.0 / d.y, abs(d.y) > 1.0e-12), select(3.0e30, 1.0 / d.z, abs(d.z) > 1.0e-12));\n    var bestt = 3.0e38;\n    var besttri = 4294967295u;\n    var bestu = 0.0;\n    var bestv = 0.0;\n    var stack = array<i32, 64>();\n    stack[0] = 0;\n    var sp = 1;\n    while (sp > 0) {\n        sp = sp - 1;\n        var ni = u32(stack[sp]);\n        var t1 = (vec3<f32>(nodes[ni * 8u], nodes[ni * 8u + 1u], nodes[ni * 8u + 2u]) - o) * inv;\n        var t2 = (vec3<f32>(nodes[ni * 8u + 3u], nodes[ni * 8u + 4u], nodes[ni * 8u + 5u]) - o) * inv;\n        var tmin = min(t1, t2);\n        var tmax = max(t1, t2);\n        var enter = max(max(tmin.x, tmin.y), tmin.z);\n        var exitv = min(min(tmax.x, tmax.y), tmax.z);\n        if (enter > exitv || exitv < 0.0 || enter > bestt) {\n            continue;\n        }\n        var count = u32(nodes[ni * 8u + 7u]);\n        if (count > 0u) {\n            var first = u32(nodes[ni * 8u + 6u]);\n            for (var ti = 0u; ti < count; ti = ti + 1u) {\n                var gtri = trilist[first + ti];\n                var b = gtri * 12u;\n                var v0 = vec3<f32>(tridata[b], tridata[b + 1u], tridata[b + 2u]);\n                var v1 = vec3<f32>(tridata[b + 3u], tridata[b + 4u], tridata[b + 5u]);\n                var v2 = vec3<f32>(tridata[b + 6u], tridata[b + 7u], tridata[b + 8u]);\n                var e1 = v1 - v0;\n                var e2 = v2 - v0;\n                var pv = cross(d, e2);\n                var det = dot(e1, pv);\n                if (det > -1.0e-9 && det < 1.0e-9) {\n                    continue;\n                }\n                var invdet = 1.0 / det;\n                var tv = o - v0;\n                var uu = dot(tv, pv) * invdet;\n                if (uu < -1.0e-6 || uu > 1.000001) {\n                    continue;\n                }\n                var qv = cross(tv, e1);\n                var vv = dot(d, qv) * invdet;\n                if (vv < -1.0e-6 || uu + vv > 1.000001) {\n                    continue;\n                }\n                var t = dot(e2, qv) * invdet;\n                if (t > 1.0e-4 && t < bestt) {\n                    bestt = t;\n                    besttri = gtri;\n                    bestu = uu;\n                    bestv = vv;\n                }\n            }\n        } else {\n            var left = u32(nodes[ni * 8u + 6u]);\n            if (sp < 62) {\n                stack[sp] = i32(left + 1u);\n                sp = sp + 1;\n                stack[sp] = i32(left);\n                sp = sp + 1;\n            }\n        }\n    }\n    var result = rqhit(3.0e38, 0.0, 0.0, 4294967295u, 0.0, 0.0, 0.0);\n    if (besttri != 4294967295u) {\n        var bb = besttri * 12u;\n        var e1w = vec3<f32>(tridata[bb + 3u], tridata[bb + 4u], tridata[bb + 5u]) - vec3<f32>(tridata[bb], tridata[bb + 1u], tridata[bb + 2u]);\n        var e2w = vec3<f32>(tridata[bb + 6u], tridata[bb + 7u], tridata[bb + 8u]) - vec3<f32>(tridata[bb], tridata[bb + 1u], tridata[bb + 2u]);\n        var nrm = normalize(cross(e1w, e2w));\n        result = rqhit(bestt, bestu, bestv, besttri, nrm.x, nrm.y, nrm.z);\n    }\n    return result;\n}";
