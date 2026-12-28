export class VirtualShadowMap {
    constructor(device: any, options: any);
    device: any;
    pagePool: any;
    transmittanceAtlas: any;
    ownsTransmittanceAtlas: boolean;
    pageSize: any;
    pagesPerSide: number;
    clipLevels: number;
    physicalPages: any;
    baseExtent: any;
    depthRange: any;
    maxPagesPerFrame: any;
    feedbackStride: number;
    reverseDepth: boolean;
    totalVirtualPages: number;
    clipMatrices: any[];
    resident: Map<any, any>;
    tileOwners: any[];
    freeTiles: number[];
    tableData: Uint32Array<ArrayBuffer>;
    frame: number;
    casters: any[];
    fxomCasters: any[];
    casterExtensions: any[];
    feedbackPipeline: any;
    feedbackBindGroup: any;
    feedbackDepthView: any;
    casterPipeline: any;
    fxomPipeline: any;
    feedbackUniform: any;
    requestBuffer: any;
    weightBuffer: any;
    feedbackReadback: any;
    pageUniforms: any[];
    pageBinds: any[];
    modelBuffer: any;
    modelBind: any;
    pendingFeedback: Promise<({
        id: any;
        level: number;
        x: number;
        y: number;
    } & {
        weight: number;
    })[]>;
    stats: {
        frames: number;
        feedbackDispatches: number;
        feedbackReads: number;
        requested: number;
        rendered: number;
        allocated: number;
        evicted: number;
        cacheHits: number;
        dirtyPages: number;
        casterDraws: number;
    };
    createResources(): void;
    physicalTexture: any;
    physicalView: any;
    pageTableTexture: any;
    pageTableView: any;
    comparisonSampler: any;
    pageId(level: any, x: any, y: any): any;
    pageFromId(id: any): {
        id: any;
        level: number;
        x: number;
        y: number;
    };
    resolveLightDirection(light: any): any;
    configure(camera: any, light: any): this;
    pageProjection(page: any): Matrix4;
    ensureFeedback(depthView: any): void;
    encodeFeedback(encoder: any, cameraDepthView: any, camera: any, light: any, options: any): this;
    feedback(cameraDepthView: any, camera: any, light: any, options: any): this;
    readFeedback(): Promise<({
        id: any;
        level: number;
        x: number;
        y: number;
    } & {
        weight: number;
    })[]>;
    allocate(page: any): any;
    onPagePoolEvict(pageId: any, tile: any): boolean;
    schedule(requests: any, maxPages: any): any[];
    invalidate(bounds: any): number;
    pin(level: any, x: any, y: any, pinned: any): boolean;
    flushPageTable(): this;
    addCaster(object: any): this;
    addFXOMCaster(fxom: any): this;
    removeCaster(object: any): this;
    addCasterExtension(extension: any, owned: any): this;
    removeCasterExtension(extension: any): boolean;
    uploadCaster(caster: any): any;
    ensureCasterPipelines(casterCount: any): void;
    renderPages(pages: any): this;
    updateFromFeedback(maxPages: any): Promise<{
        requests: ({
            id: any;
            level: number;
            x: number;
            y: number;
        } & {
            weight: number;
        })[];
        pages: any[];
    }>;
    bindings(): {
        pageTable: any;
        physicalPages: any;
        sampler: any;
        clipMatrices: any[];
        transmittance: any;
    };
    sampleWGSL(name: any): string;
    report(): {
        pageSize: any;
        pagesPerSide: number;
        clipLevels: number;
        physicalPages: any;
        sharedPagePool: boolean;
        coloredTransmittance: boolean;
        residentPages: number;
        freePages: any;
        stats: {
            frames: number;
            feedbackDispatches: number;
            feedbackReads: number;
            requested: number;
            rendered: number;
            allocated: number;
            evicted: number;
            cacheHits: number;
            dirtyPages: number;
            casterDraws: number;
        };
    };
    dispose(): this;
}
export const virtualShadowCasterWGSL: "\nstruct PageUniform { pageProjection: mat4x4<f32> };\n@group(0) @binding(0) var<uniform> page: PageUniform;\n@group(1) @binding(0) var<storage, read> models: array<mat4x4<f32>>;\nstruct VertexOutput { @builtin(position) position: vec4<f32> };\n@vertex\nfn vertexMain(@location(0) position: vec3<f32>, @builtin(instance_index) instanceIndex: u32) -> VertexOutput {\n    var output: VertexOutput;\n    output.position = page.pageProjection * models[instanceIndex] * vec4<f32>(position, 1.0);\n    output.position.z = output.position.z * 0.5 + output.position.w * 0.5;\n    return output;\n}";
export const virtualShadowFXOMWGSL: "\nstruct PageUniform { pageProjection: mat4x4<f32> };\n@group(0) @binding(0) var<uniform> page: PageUniform;\n@group(1) @binding(0) var<storage, read> positions: array<f32>;\n@group(1) @binding(1) var<storage, read> indices: array<u32>;\n@group(1) @binding(2) var<storage, read> translations: array<vec4<f32>>;\nstruct VertexOutput { @builtin(position) position: vec4<f32> };\n@vertex\nfn vertexMain(@builtin(vertex_index) invocation: u32, @builtin(instance_index) instanceIndex: u32) -> VertexOutput {\n    let vertexIndex = indices[invocation];\n    let base = vertexIndex * 3u;\n    let position = vec3<f32>(positions[base], positions[base + 1u], positions[base + 2u]) + translations[instanceIndex].xyz;\n    var output: VertexOutput;\n    output.position = page.pageProjection * vec4<f32>(position, 1.0);\n    output.position.z = output.position.z * 0.5 + output.position.w * 0.5;\n    return output;\n}";
export const virtualShadowFeedbackWGSL: "\nstruct FeedbackUniforms {\n    inverseViewProjection: mat4x4<f32>,\n    clipMatrices: array<mat4x4<f32>, 8>,\n    misc: vec4<u32>,\n    depth: vec4<f32>,\n};\n@group(0) @binding(0) var<uniform> uniforms: FeedbackUniforms;\n@group(0) @binding(1) var cameraDepth: texture_depth_2d;\n@group(0) @binding(2) var<storage, read_write> requests: array<atomic<u32>>;\n@group(0) @binding(3) var<storage, read_write> weights: array<atomic<u32>>;\nfn requestPage(level: u32, page: vec2<u32>, weight: u32) {\n    let side = uniforms.misc.y;\n    let index = level * side * side + page.y * side + page.x;\n    atomicStore(&requests[index], 1u);\n    atomicMax(&weights[index], weight);\n}\n@compute @workgroup_size(8, 8)\nfn main(@builtin(global_invocation_id) invocation: vec3<u32>) {\n    let dimensions = textureDimensions(cameraDepth);\n    let stride = max(1u, uniforms.misc.z);\n    let pixel = invocation.xy * stride;\n    if (pixel.x >= dimensions.x || pixel.y >= dimensions.y) { return; }\n    let depth = textureLoad(cameraDepth, vec2<i32>(pixel), 0);\n    if ((uniforms.misc.w == 0u && depth >= 0.999999) || (uniforms.misc.w != 0u && depth <= 0.000001)) { return; }\n    let uv = (vec2<f32>(pixel) + vec2<f32>(0.5)) / vec2<f32>(dimensions);\n    let clip = vec4<f32>(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, depth * 2.0 - 1.0, 1.0);\n    let worldH = uniforms.inverseViewProjection * clip;\n    let world = worldH.xyz / worldH.w;\n    let levels = min(uniforms.misc.x, 8u);\n    for (var level = 0u; level < levels; level++) {\n        let shadowH = uniforms.clipMatrices[level] * vec4<f32>(world, 1.0);\n        let shadow = shadowH.xyz / shadowH.w;\n        if (all(abs(shadow.xy) <= vec2<f32>(1.0)) && shadow.z >= -1.0 && shadow.z <= 1.0) {\n            let shadowUV = shadow.xy * vec2<f32>(0.5, -0.5) + vec2<f32>(0.5);\n            let side = uniforms.misc.y;\n            let page = min(vec2<u32>(shadowUV * f32(side)), vec2<u32>(side - 1u));\n            let center = vec2<f32>(page) + vec2<f32>(0.5);\n            let local = abs(shadowUV * f32(side) - center);\n            let centerWeight = u32(max(0.0, 1024.0 - dot(local, local) * 512.0));\n            let levelWeight = select((levels - level) * 4096u, 65535u, level + 1u == levels);\n            requestPage(level, page, levelWeight + centerWeight);\n            if (uniforms.depth.x > 0.5) {\n                if (page.x > 0u) { requestPage(level, page - vec2<u32>(1u, 0u), 256u); }\n                if (page.y > 0u) { requestPage(level, page - vec2<u32>(0u, 1u), 256u); }\n                if (page.x + 1u < side) { requestPage(level, page + vec2<u32>(1u, 0u), 256u); }\n                if (page.y + 1u < side) { requestPage(level, page + vec2<u32>(0u, 1u), 256u); }\n            }\n        }\n    }\n}";
import { Matrix4 } from "../runtime/index.js";
