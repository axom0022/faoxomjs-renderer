export class GPUDrivenVisibilityBuffer {
    constructor(world: any, options?: {});
    world: any;
    device: any;
    width: number;
    height: number;
    colorFormat: any;
    outputFormat: any;
    depthFormat: any;
    reverseDepth: any;
    visibilityTexture: any;
    visibilityView: any;
    depthTexture: any;
    depthView: any;
    outputTexture: any;
    outputView: any;
    materialBuffer: any;
    materialCapacity: number;
    materialCount: number;
    visibilityPipeline: any;
    shadePipeline: any;
    visibilityBindGroup: any;
    visibilityResources: any;
    shadeBindGroup: any;
    disposed: boolean;
    stats: {
        frames: number;
        visibilityPasses: number;
        shadePasses: number;
        materialUploads: number;
        uploadedBytes: number;
    };
    assertAlive(): void;
    textureUsage(): any;
    bufferUsage(): any;
    destroyTexture(name: any): void;
    resize(width: any, height: any): this;
    setMaterials(materials: any): this;
    ensurePipelines(): void;
    ensureBindGroups(): void;
    encodeVisibility(encoder: any, options?: {}): this;
    encodeShade(encoder: any): this;
    execute(camera: any, options?: {}): this;
    bindings(): {
        visibility: any;
        depth: any;
        shaded: any;
        materials: any;
        compactVisibility: any;
    };
    report(): {
        width: number;
        height: number;
        colorFormat: any;
        outputFormat: any;
        depthFormat: any;
        materials: number;
        stats: {
            frames: number;
            visibilityPasses: number;
            shadePasses: number;
            materialUploads: number;
            uploadedBytes: number;
        };
        ids: {
            material: string;
            meshlet: string;
            instance: string;
            geometry: string;
            clear: number;
        };
    };
    dispose(): this;
}
export const gpuDrivenVisibilityWGSL: "\nstruct Uniforms {\n    planes: array<vec4<f32>, 6>,\n    counts: vec4<u32>,\n    viewProjection: mat4x4<f32>,\n    occlusion: vec4<f32>,\n    lod: vec4<f32>,\n};\nstruct Metadata { resources: vec4<u32>, state: vec4<u32> };\nstruct GeometryRecord {\n    indexCount: u32,\n    firstIndex: u32,\n    baseVertex: i32,\n    flags: u32,\n    nextLod: u32,\n    lodThreshold: f32,\n    subpixelThreshold: f32,\n    meshletGroup: u32,\n    quantOffset: vec4<f32>,\n    quantScale: vec4<f32>,\n};\nstruct VisibilityRecord { objectId: u32, geometryId: u32, lodFactor: f32, flags: u32 };\nstruct VertexOutput {\n    @builtin(position) position: vec4<f32>,\n    @location(0) @interpolate(flat) materialId: u32,\n    @location(1) @interpolate(flat) meshletId: u32,\n    @location(2) @interpolate(flat) objectId: u32,\n    @location(3) @interpolate(flat) geometryId: u32,\n};\n@group(0) @binding(0) var<uniform> uniforms: Uniforms;\n@group(0) @binding(1) var<storage, read> transforms: array<mat4x4<f32>>;\n@group(0) @binding(2) var<storage, read> metadata: array<Metadata>;\n@group(0) @binding(3) var<storage, read> visibility: array<VisibilityRecord>;\n@group(0) @binding(4) var<storage, read> geometry: array<GeometryRecord>;\n\n@vertex\nfn vertexMain(@location(0) position: vec3<f32>, @builtin(instance_index) compactIndex: u32) -> VertexOutput {\n    let record = visibility[compactIndex];\n    let objectId = record.objectId;\n    let geometryId = record.geometryId;\n    var output: VertexOutput;\n    output.position = uniforms.viewProjection * transforms[objectId] * vec4<f32>(position, 1.0);\n    output.materialId = metadata[objectId].resources.y;\n    output.meshletId = geometry[geometryId].meshletGroup;\n    output.objectId = objectId;\n    output.geometryId = geometryId;\n    return output;\n}\n\n@fragment\nfn fragmentMain(input: VertexOutput) -> @location(0) vec4<u32> {\n    return vec4<u32>(input.materialId, input.meshletId, input.objectId, input.geometryId);\n}";
export const gpuDrivenQuantizedVisibilityWGSL: string;
export const gpuDrivenVisibilityShadeWGSL: "\nstruct MaterialRecord { baseColor: vec4<f32>, emissiveRoughness: vec4<f32> };\n@group(0) @binding(0) var ids: texture_2d<u32>;\n@group(0) @binding(1) var<storage, read> materials: array<MaterialRecord>;\n@group(0) @binding(2) var outputTexture: texture_storage_2d<rgba16float, write>;\n\nfn diagnosticTint(meshletId: u32, objectId: u32) -> vec3<f32> {\n    let hash = f32((meshletId * 1664525u + objectId * 1013904223u) & 255u) / 255.0;\n    return vec3<f32>(0.92 + hash * 0.08, 0.94 + hash * 0.06, 1.0);\n}\n\n@compute @workgroup_size(8, 8)\nfn main(@builtin(global_invocation_id) invocation: vec3<u32>) {\n    let dimensions = textureDimensions(outputTexture);\n    if (invocation.x >= dimensions.x || invocation.y >= dimensions.y) { return; }\n    let pixel = vec2<i32>(invocation.xy);\n    let visibility = textureLoad(ids, pixel, 0);\n    if (visibility.x == 0xffffffffu) {\n        textureStore(outputTexture, pixel, vec4<f32>(0.0, 0.0, 0.0, 1.0));\n        return;\n    }\n    let materialCount = arrayLength(&materials);\n    if (visibility.x >= materialCount) {\n        textureStore(outputTexture, pixel, vec4<f32>(1.0, 0.0, 1.0, 1.0));\n        return;\n    }\n    let material = materials[visibility.x];\n    let color = material.baseColor.rgb * diagnosticTint(visibility.y, visibility.z) + material.emissiveRoughness.rgb;\n    textureStore(outputTexture, pixel, vec4<f32>(color, material.baseColor.a));\n}";
