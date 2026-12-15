export class GlossyDirectionalRadianceCache {
    constructor(options?: {});
    resolution: number;
    cascadeCount: number;
    baseExtent: number;
    extentScale: number;
    lobeCount: number;
    baseSharpness: number;
    temporalBlend: number;
    maxRadiance: number;
    center: number[];
    frame: number;
    uploadProvider: any;
    rayGenerator: any;
    disposed: boolean;
    cascades: {
        index: number;
        extent: number;
        lobes: Float32Array<ArrayBuffer>;
        age: Uint32Array<ArrayBuffer>;
        dirty: boolean;
    }[];
    stats: {
        injections: number;
        rejected: number;
        replacements: number;
        samples: number;
        uploads: number;
        rayUpdates: number;
    };
    assertAlive(): void;
    cellSize(cascade: any): number;
    configure(center: any): this;
    index(x: any, y: any, z: any): any;
    position(cascade: any, x: any, y: any, z: any): number[];
    chooseCascade(position: any): number;
    location(position: any, cascade: any): number[];
    inject(sample: any): boolean;
    evaluateProbe(cascade: any, probe: any, direction: any, roughness: any): number[];
    sample(position: any, reflectionDirection: any, roughness?: number): number[];
    invalidate(bounds: any): number;
    updateFromRays(provider: any, options?: {}): Promise<any>;
    upload(): any;
    snapshot(): {
        version: number;
        center: number[];
        frame: number;
        resolution: number;
        lobeCount: number;
        cascades: {
            lobes: Float32Array<ArrayBuffer>;
            age: Uint32Array<ArrayBuffer>;
        }[];
    };
    restore(state: any): this;
    report(): {
        resolution: number;
        cascadeCount: number;
        lobeCount: number;
        basis: string;
        stats: {
            injections: number;
            rejected: number;
            replacements: number;
            samples: number;
            uploads: number;
            rayUpdates: number;
        };
        limitations: {
            visibility: string;
            gpu: string;
        };
    };
    dispose(): this;
}
export class GlossyProbeRayGenerator {
    constructor(options?: {});
    raysPerProbe: number;
    maxDistance: number;
    seed: number;
    stats: {
        calls: number;
        probes: number;
        rays: number;
        hits: number;
        misses: number;
    };
    generate(cache: any, provider: any, options?: {}): Promise<{
        ray: {
            origin: any;
            direction: number[];
            maxDistance: any;
            cascade: any;
            probe: any;
        };
        result: any;
        radiance: number[];
    }[]>;
    report(): {
        raysPerProbe: number;
        maxDistance: number;
        stats: {
            calls: number;
            probes: number;
            rays: number;
            hits: number;
            misses: number;
        };
    };
}
export const glossyRadianceEvaluationWGSL: "\nstruct GlossyCacheParameters { lobeCount: u32, probeStride: u32, roughness: f32, maxMip: f32 };\n@group(0) @binding(0) var<uniform> glossyParameters: GlossyCacheParameters;\n@group(0) @binding(1) var<storage, read> glossyLobes: array<vec4<f32>>;\nfn sampleGlossyProbe(probe: u32, reflectionDirection: vec3<f32>, roughness: f32) -> vec3<f32> {\n  var result = vec3<f32>(0.0);\n  let normalizedDirection = normalize(reflectionDirection);\n  for (var lobe = 0u; lobe < glossyParameters.lobeCount; lobe++) {\n    let base = probe * glossyParameters.probeStride + lobe * 3u;\n    let axisSharpness = glossyLobes[base];\n    let amplitudeConfidence = glossyLobes[base + 1u];\n    if (amplitudeConfidence.w <= 0.0) { continue; }\n    let effectiveSharpness = axisSharpness.w * pow(max(0.02, 1.0 - roughness), 2.0);\n    result += amplitudeConfidence.xyz * exp(effectiveSharpness * (dot(axisSharpness.xyz, normalizedDirection) - 1.0));\n  }\n  return result;\n}";
