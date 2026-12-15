export class DirectionalProbeRayGenerator {
    constructor(options?: {});
    raysPerProbe: number;
    maxDistance: any;
    seed: number;
    stats: {
        calls: number;
        probes: number;
        rays: number;
        hits: number;
        misses: number;
    };
    generate(cache: any, provider: any, options?: {}): Promise<{
        position: any;
        direction: number[];
        radiance: number[];
        distance: number;
        weight: number;
        cascade: any;
    }[]>;
    report(): {
        raysPerProbe: number;
        maxDistance: any;
        stats: {
            calls: number;
            probes: number;
            rays: number;
            hits: number;
            misses: number;
        };
    };
}
export class GPUDirectionalRadianceCache {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    cache: any;
    ownsCache: boolean;
    probeCount: number;
    totalProbes: number;
    coefficientBuffers: any[];
    validityBuffers: any[];
    distanceBuffer: any;
    uniformBuffers: any[];
    activeIndex: number;
    pipeline: any;
    bindGroups: Map<any, any>;
    rayGenerator: any;
    stats: {
        uploads: number;
        uploadedBytes: number;
        propagationCalls: number;
        propagationIterations: number;
        dispatches: number;
        rayUpdates: number;
    };
    ensurePipeline(): void;
    syncFromCPU(): this;
    bind(input: any, output: any, cascade: any): any;
    encodePropagation(encoder: any, iterations?: number): this;
    propagate(iterations?: number): this;
    updateFromRays(provider: any, options?: {}): Promise<any>;
    configure(center: any): this;
    invalidate(bounds: any): any;
    sample(position: any, normal: any): any;
    bindings(): {
        coefficients: any;
        validity: any;
        distance: any;
        resolution: any;
        cascadeCount: any;
        center: any;
        extents: any;
    };
    report(): {
        activeBuffer: number;
        probeCount: number;
        totalProbes: number;
        cpu: any;
        rayGenerator: any;
        stats: {
            uploads: number;
            uploadedBytes: number;
            propagationCalls: number;
            propagationIterations: number;
            dispatches: number;
            rayUpdates: number;
        };
        limitations: {
            rayBackend: string;
            readback: string;
        };
    };
    dispose(): this;
}
export const gpuDirectionalRadiancePropagationWGSL: "\nstruct Parameters { resolution: u32, cascade: u32, probeCount: u32, totalProbes: u32, decay: f32, leakThreshold: f32, cellSize: f32, padding: f32 };\n@group(0) @binding(0) var<uniform> parameters: Parameters;\n@group(0) @binding(1) var<storage, read> coefficientsIn: array<f32>;\n@group(0) @binding(2) var<storage, read> validityIn: array<f32>;\n@group(0) @binding(3) var<storage, read> distanceIn: array<f32>;\n@group(0) @binding(4) var<storage, read_write> coefficientsOut: array<f32>;\n@group(0) @binding(5) var<storage, read_write> validityOut: array<f32>;\nfn probeIndex(x: u32, y: u32, z: u32) -> u32 { return x + parameters.resolution * (y + parameters.resolution * z); }\n@compute @workgroup_size(64)\nfn main(@builtin(global_invocation_id) invocation: vec3<u32>) {\n  let local = invocation.x;\n  if (local >= parameters.probeCount) { return; }\n  let baseProbe = parameters.cascade * parameters.probeCount;\n  let probe = baseProbe + local;\n  let resolution2 = parameters.resolution * parameters.resolution;\n  let z = local / resolution2;\n  let remainder = local - z * resolution2;\n  let y = remainder / parameters.resolution;\n  let x = remainder - y * parameters.resolution;\n  var sum: array<f32, 12>;\n  var neighbors = 0.0;\n  let currentDistance = distanceIn[probe];\n  let directions = array<vec3<i32>, 6>(vec3<i32>(1,0,0),vec3<i32>(-1,0,0),vec3<i32>(0,1,0),vec3<i32>(0,-1,0),vec3<i32>(0,0,1),vec3<i32>(0,0,-1));\n  for (var direction = 0u; direction < 6u; direction++) {\n    let coordinate = vec3<i32>(i32(x), i32(y), i32(z)) + directions[direction];\n    if (any(coordinate < vec3<i32>(0)) || any(coordinate >= vec3<i32>(i32(parameters.resolution)))) { continue; }\n    let neighborLocal = probeIndex(u32(coordinate.x), u32(coordinate.y), u32(coordinate.z));\n    let neighbor = baseProbe + neighborLocal;\n    if (validityIn[neighbor] <= 0.0) { continue; }\n    let neighborDistance = distanceIn[neighbor];\n    if (parameters.leakThreshold > 0.0 && currentDistance > 0.0 && neighborDistance > 0.0 && abs(currentDistance - neighborDistance) > parameters.cellSize * parameters.leakThreshold) { continue; }\n    for (var coefficient = 0u; coefficient < 12u; coefficient++) { sum[coefficient] += coefficientsIn[neighbor * 12u + coefficient]; }\n    neighbors += 1.0;\n  }\n  let blend = parameters.decay / 6.0;\n  for (var coefficient = 0u; coefficient < 12u; coefficient++) {\n    let source = coefficientsIn[probe * 12u + coefficient];\n    coefficientsOut[probe * 12u + coefficient] = select(source, source * (1.0 - blend) + sum[coefficient] / neighbors * blend, neighbors > 0.0);\n  }\n  validityOut[probe] = select(validityIn[probe], max(validityIn[probe], min(1.0, validityIn[probe] + 0.05)), neighbors > 0.0);\n}";
