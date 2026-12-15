export class VirtualShadowTransmittanceAtlas {
    constructor(deviceOrRenderer?: any, options?: {});
    device: any;
    pageSize: number;
    pageCount: number;
    layerCount: number;
    mergeEpsilon: number;
    texels: number;
    depth: Float32Array<ArrayBuffer>;
    transmittance: Float32Array<ArrayBuffer>;
    dirty: Set<any>;
    depthTexture: any;
    colorTexture: any;
    uniformBuffer: any;
    bindGroup: any;
    stats: {
        insertions: number;
        merged: number;
        compactions: number;
        rejected: number;
        clears: number;
        uploads: number;
        uploadedBytes: number;
        samples: number;
    };
    disposed: boolean;
    assertAlive(): void;
    ensureGPU(): void;
    validate(page: any, x: any, y: any): boolean;
    depthIndex(page: any, layer: any, x: any, y: any): any;
    read(page: any, x: any, y: any): {
        depth: number;
        transmittance: number[];
    }[];
    writeLayers(page: any, x: any, y: any, layers: any): void;
    insert(page: any, x: any, y: any, depth: any, transmittance: any): boolean;
    insertMaterial(page: any, x: any, y: any, depth: any, material: any, thickness?: number, sampledColor?: number[]): boolean;
    clearPage(page: any): boolean;
    sample(page: any, u: any, v: any, receiverDepth: any, filter?: boolean): number[];
    sampleTexel(page: any, x: any, y: any, receiverDepth: any): number[];
    upload(pages?: Set<any>): number;
    bindings(layout?: any): {
        depth: Float32Array<ArrayBuffer>;
        transmittance: Float32Array<ArrayBuffer>;
        pageSize: number;
        pageCount: number;
        layerCount: number;
        uniform?: undefined;
        color?: undefined;
        bindGroup?: undefined;
    } | {
        uniform: any;
        depth: any;
        color: any;
        bindGroup: any;
        pageSize: number;
        pageCount: number;
        layerCount: number;
        transmittance?: undefined;
    };
    report(): {
        pageSize: number;
        pageCount: number;
        layerCount: number;
        dirtyPages: number;
        memoryBytes: number;
        stats: {
            insertions: number;
            merged: number;
            compactions: number;
            rejected: number;
            clears: number;
            uploads: number;
            uploadedBytes: number;
            samples: number;
        };
        limitations: {
            layers: string;
            filtering: string;
        };
    };
    dispose(): this;
}
export function beerLambertTransmittance(attenuationColor?: number[], attenuationDistance?: number, thickness?: number): number[];
export function materialShadowTransmittance(material?: {}, thickness?: number, sampledColor?: number[]): number[];
export const virtualShadowTransmittanceWGSL: "\nstruct TransmittanceParameters { pageSize: u32, layerCount: u32, pageCount: u32, padding: u32 };\n@group(0) @binding(0) var<uniform> transmittanceParameters: TransmittanceParameters;\n@group(0) @binding(1) var transmittanceDepth: texture_2d_array<f32>;\n@group(0) @binding(2) var transmittanceColor: texture_2d_array<f32>;\nfn sampleVirtualShadowTransmittance(page: u32, uv: vec2<f32>, receiverDepth: f32) -> vec3<f32> {\n  if (page >= transmittanceParameters.pageCount) { return vec3<f32>(1.0); }\n  let maximum = i32(transmittanceParameters.pageSize) - 1;\n  let pixel = clamp(vec2<i32>(uv * f32(transmittanceParameters.pageSize)), vec2<i32>(0), vec2<i32>(maximum));\n  var result = vec3<f32>(1.0);\n  for (var layer = 0u; layer < transmittanceParameters.layerCount; layer++) {\n    let slice = i32(page * transmittanceParameters.layerCount + layer);\n    let depth = textureLoad(transmittanceDepth, pixel, slice, 0).x;\n    if (depth >= 0.0 && depth < receiverDepth) { result *= textureLoad(transmittanceColor, pixel, slice, 0).rgb; }\n  }\n  return clamp(result, vec3<f32>(0.0), vec3<f32>(1.0));\n}";
