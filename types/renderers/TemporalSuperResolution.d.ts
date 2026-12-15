export class FoveatedQualityRegions {
    constructor(device: any, options: any);
    device: any;
    maxRegions: number;
    mapScale: number;
    peripheralQuality: any;
    gazeSmoothing: any;
    gaze: {
        x: number;
        y: number;
    };
    targetGaze: {
        x: number;
        y: number;
    };
    regions: any[];
    width: number;
    height: number;
    pipeline: any;
    bindGroup: any;
    texture: any;
    view: any;
    uniformBuffer: any;
    regionBuffer: any;
    stats: {
        frames: number;
        regions: number;
        updates: number;
    };
    setGaze(x: any, y: any, delta: any): this;
    setRegions(regions: any): this;
    resize(width: any, height: any): this;
    ensurePipeline(): void;
    encode(encoder: any, outputWidth: any, outputHeight: any): this;
    report(): {
        width: number;
        height: number;
        mapScale: number;
        gaze: {
            x: number;
            y: number;
        };
        stats: {
            frames: number;
            regions: number;
            updates: number;
        };
    };
    dispose(): this;
}
export class TemporalSuperResolution {
    constructor(device: any, options: any);
    device: any;
    outputWidth: number;
    outputHeight: number;
    inputWidth: number;
    inputHeight: number;
    pipeline: any;
    bindGroup: any;
    historyValid: boolean;
    historyIndex: number;
    frame: number;
    sampleIndex: number;
    historyWeight: any;
    sharpness: any;
    depthThreshold: any;
    velocityScale: any;
    currentJitter: {
        x: number;
        y: number;
    };
    previousJitter: {
        x: number;
        y: number;
    };
    savedProjection: any;
    uniformBuffer: any;
    sampler: any;
    foveation: any;
    fallbackVelocity: any;
    fallbackReactive: any;
    fallbackQuality: any;
    stats: {
        frames: number;
        resets: number;
        resizes: number;
        inputPixels: number;
        outputPixels: number;
        upscaleRatio: number;
        historyValid: boolean;
    };
    createFallback(format: any, one: any): any;
    texture(width: any, height: any, format: any, usage: any): any;
    resize(inputWidth: any, inputHeight: any, outputWidth: any, outputHeight: any): this;
    outputTexture: any;
    outputView: any;
    historyColorA: any;
    historyColorB: any;
    historyDepthA: any;
    historyDepthB: any;
    historyColorRead(): any;
    historyColorWrite(): any;
    historyDepthRead(): any;
    historyDepthWrite(): any;
    ensurePipeline(): void;
    halton(index: any, base: any): number;
    nextJitter(): {
        x: number;
        y: number;
        ndcX: number;
        ndcY: number;
    };
    applyJitter(camera: any): {
        x: number;
        y: number;
        ndcX: number;
        ndcY: number;
    };
    restoreJitter(camera: any): this;
    reset(): this;
    setGaze(x: any, y: any, delta: any): this;
    encode(encoder: any, inputs: any, options: any): this;
    execute(inputs: any, options: any): this;
    report(): {
        inputWidth: number;
        inputHeight: number;
        outputWidth: number;
        outputHeight: number;
        jitter: {
            x: number;
            y: number;
        };
        foveation: any;
        stats: {
            frames: number;
            resets: number;
            resizes: number;
            inputPixels: number;
            outputPixels: number;
            upscaleRatio: number;
            historyValid: boolean;
        };
    };
    dispose(): this;
}
export const foveatedQualityWGSL: "\nstruct Region {\n    centerInnerOuter: vec4<f32>,\n    quality: vec4<f32>,\n};\nstruct Parameters {\n    dimensions: vec4<u32>,\n    settings: vec4<f32>,\n};\n@group(0) @binding(0) var<uniform> parameters: Parameters;\n@group(0) @binding(1) var<storage, read> regions: array<Region>;\n@group(0) @binding(2) var outputMap: texture_storage_2d<r32float, write>;\n@compute @workgroup_size(8, 8)\nfn main(@builtin(global_invocation_id) invocation: vec3<u32>) {\n    if (invocation.x >= parameters.dimensions.x || invocation.y >= parameters.dimensions.y) { return; }\n    let uv = (vec2<f32>(invocation.xy) + vec2<f32>(0.5)) / vec2<f32>(parameters.dimensions.xy);\n    var quality = parameters.settings.x;\n    for (var index = 0u; index < parameters.dimensions.z; index++) {\n        let region = regions[index];\n        if (region.quality.w < 0.5) { continue; }\n        let aspectDelta = vec2<f32>((uv.x - region.centerInnerOuter.x) * parameters.settings.y, uv.y - region.centerInnerOuter.y);\n        let distance = length(aspectDelta);\n        let transition = smoothstep(region.centerInnerOuter.z, max(region.centerInnerOuter.z + 0.00001, region.centerInnerOuter.w), distance);\n        let shaped = pow(transition, max(0.01, region.quality.z));\n        let regionQuality = mix(region.quality.y, region.quality.x, shaped);\n        quality = max(quality, regionQuality);\n    }\n    textureStore(outputMap, vec2<i32>(invocation.xy), vec4<f32>(clamp(quality, 0.0, 1.0), 0.0, 0.0, 1.0));\n}";
export const temporalSuperResolutionWGSL: "\nstruct Parameters {\n    dimensions: vec4<f32>,\n    jitter: vec4<f32>,\n    resolve: vec4<f32>,\n    flags: vec4<u32>,\n};\n@group(0) @binding(0) var<uniform> parameters: Parameters;\n@group(0) @binding(1) var sourceColor: texture_2d<f32>;\n@group(0) @binding(2) var sourceDepth: texture_depth_2d;\n@group(0) @binding(3) var velocityTexture: texture_2d<f32>;\n@group(0) @binding(4) var reactiveTexture: texture_2d<f32>;\n@group(0) @binding(5) var historyColor: texture_2d<f32>;\n@group(0) @binding(6) var historyDepth: texture_2d<f32>;\n@group(0) @binding(7) var qualityMap: texture_2d<f32>;\n@group(0) @binding(8) var linearSampler: sampler;\n@group(0) @binding(9) var outputColor: texture_storage_2d<rgba16float, write>;\n@group(0) @binding(10) var nextHistoryColor: texture_storage_2d<rgba16float, write>;\n@group(0) @binding(11) var nextHistoryDepth: texture_storage_2d<r32float, write>;\nfn rgbToYCoCg(color: vec3<f32>) -> vec3<f32> {\n    let co = color.r - color.b;\n    let temporary = color.b + co * 0.5;\n    let cg = color.g - temporary;\n    return vec3<f32>(temporary + cg * 0.5, co, cg);\n}\nfn yCoCgToRgb(color: vec3<f32>) -> vec3<f32> {\n    let temporary = color.x - color.z * 0.5;\n    let green = color.z + temporary;\n    return vec3<f32>(temporary + color.y * 0.5, green, temporary - color.y * 0.5);\n}\nfn sourceSample(uv: vec2<f32>, quality: f32) -> vec3<f32> {\n    let base = textureSampleLevel(sourceColor, linearSampler, uv, 0.0).rgb;\n    if (quality < 0.45) { return base; }\n    let texel = vec2<f32>(1.0 / parameters.dimensions.x, 1.0 / parameters.dimensions.y);\n    let north = textureSampleLevel(sourceColor, linearSampler, uv + vec2<f32>(0.0, -texel.y), 0.0).rgb;\n    let south = textureSampleLevel(sourceColor, linearSampler, uv + vec2<f32>(0.0, texel.y), 0.0).rgb;\n    let east = textureSampleLevel(sourceColor, linearSampler, uv + vec2<f32>(texel.x, 0.0), 0.0).rgb;\n    let west = textureSampleLevel(sourceColor, linearSampler, uv + vec2<f32>(-texel.x, 0.0), 0.0).rgb;\n    return mix(base, (base * 4.0 + north + south + east + west) / 8.0, smoothstep(0.45, 1.0, quality));\n}\nfn neighborhood(uv: vec2<f32>) -> array<vec3<f32>, 2> {\n    let texel = vec2<f32>(1.0 / parameters.dimensions.x, 1.0 / parameters.dimensions.y);\n    var minimum = vec3<f32>(1.0e20);\n    var maximum = vec3<f32>(-1.0e20);\n    for (var y = -1; y <= 1; y++) {\n        for (var x = -1; x <= 1; x++) {\n            let sampleColor = rgbToYCoCg(textureSampleLevel(sourceColor, linearSampler, clamp(uv + vec2<f32>(f32(x), f32(y)) * texel, vec2<f32>(0.0), vec2<f32>(1.0)), 0.0).rgb);\n            minimum = min(minimum, sampleColor);\n            maximum = max(maximum, sampleColor);\n        }\n    }\n    return array<vec3<f32>, 2>(minimum, maximum);\n}\n@compute @workgroup_size(8, 8)\nfn main(@builtin(global_invocation_id) invocation: vec3<u32>) {\n    let outputDimensions = vec2<u32>(u32(parameters.dimensions.z), u32(parameters.dimensions.w));\n    if (invocation.x >= outputDimensions.x || invocation.y >= outputDimensions.y) { return; }\n    let outputUv = (vec2<f32>(invocation.xy) + vec2<f32>(0.5)) / vec2<f32>(outputDimensions);\n    let jitterDelta = (parameters.jitter.xy - parameters.jitter.zw) / vec2<f32>(parameters.dimensions.xy);\n    let sourceUv = clamp(outputUv + parameters.jitter.xy / vec2<f32>(parameters.dimensions.xy), vec2<f32>(0.0), vec2<f32>(1.0));\n    let qualityDimensions = textureDimensions(qualityMap);\n    let qualityPixel = clamp(vec2<i32>(outputUv * vec2<f32>(qualityDimensions)), vec2<i32>(0), vec2<i32>(qualityDimensions) - vec2<i32>(1));\n    let quality = textureLoad(qualityMap, qualityPixel, 0).r;\n    let current = sourceSample(sourceUv, quality);\n    let depthDimensions = textureDimensions(sourceDepth);\n    let depthPixel = clamp(vec2<i32>(sourceUv * vec2<f32>(depthDimensions)), vec2<i32>(0), vec2<i32>(depthDimensions) - vec2<i32>(1));\n    let currentDepth = textureLoad(sourceDepth, depthPixel, 0);\n    var velocity = vec2<f32>(0.0);\n    if (parameters.flags.y != 0u) { velocity = textureSampleLevel(velocityTexture, linearSampler, sourceUv, 0.0).xy * parameters.resolve.w; }\n    let historyUv = outputUv - velocity + jitterDelta;\n    let inside = all(historyUv > vec2<f32>(0.001)) && all(historyUv < vec2<f32>(0.999));\n    var history = textureSampleLevel(historyColor, linearSampler, clamp(historyUv, vec2<f32>(0.0), vec2<f32>(1.0)), 0.0);\n    let historyDepthDimensions = textureDimensions(historyDepth);\n    let historyDepthPixel = clamp(vec2<i32>(clamp(historyUv, vec2<f32>(0.0), vec2<f32>(1.0)) * vec2<f32>(historyDepthDimensions)), vec2<i32>(0), vec2<i32>(historyDepthDimensions) - vec2<i32>(1));\n    let previousDepth = textureLoad(historyDepth, historyDepthPixel, 0).r;\n    let depthDifference = abs(previousDepth - currentDepth) / max(0.0001, max(previousDepth, currentDepth));\n    let reactive = select(0.0, textureSampleLevel(reactiveTexture, linearSampler, sourceUv, 0.0).r, parameters.flags.z != 0u);\n    let motion = clamp(length(velocity) * max(parameters.dimensions.z, parameters.dimensions.w), 0.0, 1.0);\n    let historyAllowed = parameters.flags.x != 0u && inside && depthDifference <= parameters.resolve.z;\n    let limits = neighborhood(sourceUv);\n    let clampedHistory = yCoCgToRgb(clamp(rgbToYCoCg(history.rgb), limits[0], limits[1]));\n    let baseCurrentWeight = 1.0 - parameters.resolve.x;\n    let responsive = max(max(reactive, motion), select(1.0, 0.0, historyAllowed));\n    let qualityResponse = mix(0.35, 0.0, quality);\n    let currentWeight = clamp(max(baseCurrentWeight, responsive + qualityResponse), 0.02, 1.0);\n    var resolved = mix(clampedHistory, current, currentWeight);\n    let texel = vec2<f32>(1.0 / parameters.dimensions.x, 1.0 / parameters.dimensions.y);\n    let blur = (sourceSample(sourceUv + vec2<f32>(texel.x, 0.0), quality) + sourceSample(sourceUv - vec2<f32>(texel.x, 0.0), quality) + sourceSample(sourceUv + vec2<f32>(0.0, texel.y), quality) + sourceSample(sourceUv - vec2<f32>(0.0, texel.y), quality)) * 0.25;\n    resolved += (resolved - blur) * parameters.resolve.y * quality * (1.0 - reactive);\n    resolved = max(resolved, vec3<f32>(0.0));\n    let confidence = select(max(0.0, history.a * 0.95), min(1.0, history.a + 0.08), historyAllowed);\n    textureStore(outputColor, vec2<i32>(invocation.xy), vec4<f32>(resolved, 1.0));\n    textureStore(nextHistoryColor, vec2<i32>(invocation.xy), vec4<f32>(resolved, confidence));\n    textureStore(nextHistoryDepth, vec2<i32>(invocation.xy), vec4<f32>(currentDepth, 0.0, 0.0, 0.0));\n}";
