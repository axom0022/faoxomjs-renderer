export class VirtualGeometryGPUHierarchy {
    constructor(device: any, visibility: any, options: any);
    device: any;
    visibility: any;
    geometry: any;
    pipeline: any;
    bindGroup: any;
    clusterBuffer: any;
    instanceBuffer: any;
    emittedBuffer: any;
    historyBuffer: any;
    requestBuffer: any;
    requestReadback: any;
    nodeCapacity: number;
    invocationCapacity: number;
    pageCapacity: number;
    nodeCount: number;
    instanceCount: number;
    pageIds: any[];
    signature: string;
    feedbackPending: Promise<any[]>;
    stats: {
        frames: number;
        hierarchyUploads: number;
        residencyUploads: number;
        uploadedBytes: number;
        feedbackReads: number;
        requestedPages: number;
    };
    setGeometry(geometry: any): this;
    setVisibility(visibility: any): this;
    destroyBuffer(name: any): void;
    ensureBuffers(nodes: any, instances: any, pages: any, draws: any): void;
    sync(): this;
    ensurePipeline(): void;
    encode(encoder: any, camera: any, options: any): this;
    readRequests(): Promise<any[]>;
    requestPages(context: any): Promise<any[]>;
    report(): {
        nodes: number;
        instances: number;
        pages: number;
        stats: {
            frames: number;
            hierarchyUploads: number;
            residencyUploads: number;
            uploadedBytes: number;
            feedbackReads: number;
            requestedPages: number;
        };
    };
    dispose(): this;
}
export const virtualGeometryHierarchyWGSL: "\nstruct Uniforms {\n    viewProjection: mat4x4<f32>,\n    planes: array<vec4<f32>, 6>,\n    misc: vec4<f32>,\n    viewport: vec4<f32>,\n    camera: vec4<f32>,\n    selection: vec4<f32>,\n    hierarchy: vec4<u32>,\n};\nstruct Cluster {\n    sphere: vec4<f32>,\n    cone: vec4<f32>,\n    lod: vec4<f32>,\n    draw: vec4<u32>,\n    state: vec4<u32>,\n};\nstruct DrawIndirect { vertexCount: u32, instanceCount: u32, firstVertex: u32, firstInstance: u32 };\nstruct Metadata { cluster: u32, material: u32, instance: u32, level: u32, translation: vec4<f32> };\nstruct Counters {\n    visible: atomic<u32>, frustumCulled: atomic<u32>, coneCulled: atomic<u32>, occlusionCulled: atomic<u32>,\n    triangles: atomic<u32>, budgetCulled: atomic<u32>, pageRequests: atomic<u32>, padding: atomic<u32>,\n};\n@group(0) @binding(0) var<uniform> uniforms: Uniforms;\n@group(0) @binding(1) var<storage, read> clusters: array<Cluster>;\n@group(0) @binding(2) var<storage, read> instances: array<vec4<f32>>;\n@group(0) @binding(3) var<storage, read_write> emitted: array<atomic<u32>>;\n@group(0) @binding(4) var<storage, read_write> history: array<u32>;\n@group(0) @binding(5) var<storage, read_write> requests: array<atomic<u32>>;\n@group(0) @binding(6) var<storage, read_write> commands: array<DrawIndirect>;\n@group(0) @binding(7) var<storage, read_write> metadata: array<Metadata>;\n@group(0) @binding(8) var<storage, read_write> counters: Counters;\n@group(0) @binding(9) var hierarchyDepth: texture_2d<f32>;\nfn projectedError(cluster: Cluster, translation: vec3<f32>) -> f32 {\n    let center = cluster.sphere.xyz + translation;\n    let distance = max(0.001, length(uniforms.camera.xyz - center) - cluster.sphere.w);\n    let projectionScale = uniforms.viewport.y / max(0.001, 2.0 * tan(uniforms.viewport.z * 0.5));\n    return cluster.lod.x * projectionScale / distance;\n}\nfn frustumVisible(cluster: Cluster, translation: vec3<f32>) -> bool {\n    let center = cluster.sphere.xyz + translation;\n    for (var plane = 0u; plane < 6u; plane++) {\n        if (dot(uniforms.planes[plane].xyz, center) + uniforms.planes[plane].w < -cluster.sphere.w) { return false; }\n    }\n    return true;\n}\nfn coneVisible(cluster: Cluster, translation: vec3<f32>) -> bool {\n    if (uniforms.misc.y < 0.5 || cluster.lod.w < 0.5) { return true; }\n    let center = cluster.sphere.xyz + translation;\n    var direction = uniforms.camera.xyz - center;\n    let distance = max(length(direction), 0.000001); direction /= distance;\n    let cosine = dot(direction, cluster.cone.xyz);\n    let sine = sqrt(max(0.0, 1.0 - cosine * cosine));\n    let coneSine = sqrt(max(0.0, 1.0 - cluster.cone.w * cluster.cone.w));\n    let bound = cosine * cluster.cone.w + sine * coneSine;\n    return !(cosine < cluster.cone.w && bound < -0.000001 && distance * -bound >= cluster.sphere.w);\n}\nfn occlusionVisible(cluster: Cluster, translation: vec3<f32>) -> bool {\n    if (uniforms.misc.z < 0.5) { return true; }\n    let center = cluster.sphere.xyz + translation;\n    let clip = uniforms.viewProjection * vec4<f32>(center, 1.0);\n    if (clip.w <= 0.000001) { return true; }\n    let ndc = clip.xyz / clip.w;\n    let uv = ndc.xy * vec2<f32>(0.5, -0.5) + vec2<f32>(0.5);\n    if (any(uv < vec2<f32>(0.0)) || any(uv > vec2<f32>(1.0))) { return true; }\n    let radiusPixels = max(1.0, cluster.sphere.w * uniforms.viewport.y * 0.5 / abs(clip.w));\n    let mip = u32(clamp(floor(log2(radiusPixels * 2.0)), 0.0, max(0.0, uniforms.misc.w - 1.0)));\n    let dimensions = textureDimensions(hierarchyDepth, i32(mip));\n    let pixel = clamp(vec2<i32>(uv * vec2<f32>(dimensions)), vec2<i32>(0), vec2<i32>(dimensions) - vec2<i32>(1));\n    let depth = textureLoad(hierarchyDepth, pixel, i32(mip)).r;\n    let depthRadius = cluster.sphere.w / abs(clip.w);\n    if (uniforms.viewport.w > 0.5) { return ndc.z + depthRadius >= depth - uniforms.camera.w; }\n    return ndc.z - depthRadius <= depth + uniforms.camera.w;\n}\nfn reserveDraw() -> u32 {\n    let limit = u32(uniforms.selection.y);\n    loop {\n        let current = atomicLoad(&counters.visible);\n        if (current >= limit) { return limit; }\n        let result = atomicCompareExchangeWeak(&counters.visible, current, current + 1u);\n        if (result.exchanged) { return current; }\n    }\n}\n@compute @workgroup_size(64)\nfn main(@builtin(global_invocation_id) invocation: vec3<u32>) {\n    let nodeCount = uniforms.hierarchy.x;\n    let total = nodeCount * uniforms.hierarchy.y;\n    if (invocation.x >= total) { return; }\n    let instanceIndex = invocation.x / nodeCount;\n    let originalNode = invocation.x - instanceIndex * nodeCount;\n    let translation = instances[instanceIndex].xyz;\n    let cluster = clusters[originalNode];\n    let previous = history[invocation.x] != 0u;\n    let hysteresis = uniforms.selection.w;\n    let threshold = uniforms.selection.x * select(1.0 + hysteresis, 1.0 - hysteresis, previous);\n    let acceptable = projectedError(cluster, translation) <= threshold;\n    var parentAcceptable = false;\n    let parentValue = i32(cluster.lod.y);\n    if (parentValue >= 0) { parentAcceptable = projectedError(clusters[u32(parentValue)], translation) <= threshold; }\n    let desired = acceptable && (parentValue < 0 || !parentAcceptable);\n    history[invocation.x] = select(0u, 1u, desired);\n    if (!desired) { return; }\n    var selectedNode = originalNode;\n    if (clusters[selectedNode].state.z == 0u) {\n        let page = clusters[selectedNode].state.x;\n        if (atomicExchange(&requests[page], 1u) == 0u) { atomicAdd(&counters.pageRequests, 1u); }\n        loop {\n            let parent = i32(clusters[selectedNode].lod.y);\n            if (parent < 0) { return; }\n            selectedNode = u32(parent);\n            if (clusters[selectedNode].state.z != 0u) { break; }\n        }\n    }\n    let emitIndex = instanceIndex * nodeCount + selectedNode;\n    if (atomicExchange(&emitted[emitIndex], 1u) != 0u) { return; }\n    let selected = clusters[selectedNode];\n    if (!frustumVisible(selected, translation)) { atomicAdd(&counters.frustumCulled, 1u); return; }\n    if (!coneVisible(selected, translation)) { atomicAdd(&counters.coneCulled, 1u); return; }\n    if (!occlusionVisible(selected, translation)) { atomicAdd(&counters.occlusionCulled, 1u); return; }\n    let triangleCount = selected.state.y;\n    let oldTriangles = atomicAdd(&counters.triangles, triangleCount);\n    if (oldTriangles + triangleCount > u32(uniforms.selection.z)) { atomicSub(&counters.triangles, triangleCount); atomicAdd(&counters.budgetCulled, 1u); return; }\n    let output = reserveDraw();\n    if (output >= u32(uniforms.selection.y)) { atomicSub(&counters.triangles, triangleCount); atomicAdd(&counters.budgetCulled, 1u); return; }\n    commands[output].vertexCount = selected.draw.x;\n    commands[output].instanceCount = 1u;\n    commands[output].firstVertex = selected.draw.y;\n    commands[output].firstInstance = output;\n    metadata[output].cluster = selected.draw.w;\n    metadata[output].material = selected.draw.z;\n    metadata[output].instance = u32(instances[instanceIndex].w);\n    metadata[output].level = u32(selected.lod.z);\n    metadata[output].translation = vec4<f32>(translation, 1.0);\n}";
