export class GPUAnimationPipeline {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    maxInstances: number;
    vertexCount: number;
    jointCount: number;
    paletteCount: number;
    instanceCount: number;
    vertexBuffer: any;
    boneBuffer: any;
    instanceBuffer: any;
    currentPositionBuffer: any;
    previousPositionBuffer: any;
    normalBuffer: any;
    uniformBuffer: any;
    readbackBuffer: any;
    pipeline: any;
    bindGroup: any;
    instanceData: ArrayBuffer;
    instanceUints: Uint32Array<ArrayBuffer>;
    instanceFloats: Float32Array<ArrayBuffer>;
    instances: any[];
    disposed: boolean;
    stats: {
        frames: number;
        dispatches: number;
        vertices: number;
        instances: number;
        palettes: number;
        poseShares: number;
        uploads: number;
        uploadedBytes: number;
    };
    assertAlive(): void;
    usage(...names: any[]): any;
    replaceBuffer(name: any, options: any): any;
    setMesh(attributes: any): this;
    setPalettes(palettes: any): this;
    addInstance(values?: {}): number;
    updateInstance(id: any, values?: {}, initialize?: boolean): this;
    uploadInstances(): this;
    ensureOutputBuffers(): void;
    ensurePipeline(): void;
    encode(encoder: any): this;
    execute(): this;
    readPositions(instance?: number, previous?: boolean): Promise<Float32Array<ArrayBuffer>>;
    bindings(): {
        currentPositions: any;
        previousPositions: any;
        normals: any;
        vertexCount: number;
        instanceCount: number;
    };
    report(): {
        vertexCount: number;
        jointCount: number;
        paletteCount: number;
        instanceCount: number;
        stats: {
            frames: number;
            dispatches: number;
            vertices: number;
            instances: number;
            palettes: number;
            poseShares: number;
            uploads: number;
            uploadedBytes: number;
        };
        limitations: {
            palettes: string;
        };
    };
    dispose(): this;
}
export const gpuAnimationSkinningWGSL: "\nstruct Uniforms { counts: vec4<u32> };\nstruct SkinVertex {\n    position: vec4<f32>,\n    normal: vec4<f32>,\n    joints: vec4<u32>,\n    weights: vec4<f32>,\n    morph: vec4<f32>,\n};\nstruct AnimationInstance {\n    palettes: vec4<u32>,\n    params: vec4<f32>,\n};\n@group(0) @binding(0) var<uniform> uniforms: Uniforms;\n@group(0) @binding(1) var<storage, read> vertices: array<SkinVertex>;\n@group(0) @binding(2) var<storage, read> bones: array<mat4x4<f32>>;\n@group(0) @binding(3) var<storage, read> instances: array<AnimationInstance>;\n@group(0) @binding(4) var<storage, read_write> currentPositions: array<vec4<f32>>;\n@group(0) @binding(5) var<storage, read_write> previousPositions: array<vec4<f32>>;\n@group(0) @binding(6) var<storage, read_write> currentNormals: array<vec4<f32>>;\n\nfn blendedBone(paletteA: u32, paletteB: u32, joint: u32, blend: f32) -> mat4x4<f32> {\n    let indexA = min(paletteA, uniforms.counts.w - 1u) * uniforms.counts.z + min(joint, uniforms.counts.z - 1u);\n    let indexB = min(paletteB, uniforms.counts.w - 1u) * uniforms.counts.z + min(joint, uniforms.counts.z - 1u);\n    let a = bones[indexA]; let b = bones[indexB];\n    return mat4x4<f32>(mix(a[0], b[0], blend), mix(a[1], b[1], blend), mix(a[2], b[2], blend), mix(a[3], b[3], blend));\n}\n\nfn skinPosition(vertex: SkinVertex, paletteA: u32, paletteB: u32, blend: f32, morphWeight: f32) -> vec4<f32> {\n    let position = vec4<f32>(vertex.position.xyz + vertex.morph.xyz * morphWeight, 1.0);\n    var result = vec4<f32>(0.0); var total = 0.0;\n    for (var influence = 0u; influence < 4u; influence++) {\n        let weight = vertex.weights[influence];\n        if (weight > 0.0) { result += (blendedBone(paletteA, paletteB, vertex.joints[influence], blend) * position) * weight; total += weight; }\n    }\n    return select(position, result / max(total, 0.000001), total > 0.0);\n}\n\n@compute @workgroup_size(64)\nfn main(@builtin(global_invocation_id) invocation: vec3<u32>) {\n    let total = uniforms.counts.x * uniforms.counts.y;\n    if (invocation.x >= total || uniforms.counts.z == 0u || uniforms.counts.w == 0u) { return; }\n    let instanceId = invocation.x / uniforms.counts.x;\n    let vertexId = invocation.x - instanceId * uniforms.counts.x;\n    let vertex = vertices[vertexId]; let instance = instances[instanceId];\n    currentPositions[invocation.x] = skinPosition(vertex, instance.palettes.x, instance.palettes.y, clamp(instance.params.x, 0.0, 1.0), instance.params.z);\n    previousPositions[invocation.x] = skinPosition(vertex, instance.palettes.z, instance.palettes.w, clamp(instance.params.y, 0.0, 1.0), instance.params.w);\n    var normal = vec3<f32>(0.0); var totalWeight = 0.0;\n    for (var influence = 0u; influence < 4u; influence++) {\n        let weight = vertex.weights[influence];\n        if (weight > 0.0) { normal += (blendedBone(instance.palettes.x, instance.palettes.y, vertex.joints[influence], clamp(instance.params.x, 0.0, 1.0)) * vec4<f32>(vertex.normal.xyz, 0.0)).xyz * weight; totalWeight += weight; }\n    }\n    currentNormals[invocation.x] = vec4<f32>(normalize(select(vertex.normal.xyz, normal / max(totalWeight, 0.000001), totalWeight > 0.0)), 0.0);\n}";
