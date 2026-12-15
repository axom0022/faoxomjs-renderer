export class GPUOpticalFlowEstimator {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    searchRadius: number;
    errorScale: any;
    width: number;
    height: number;
    pipeline: any;
    disposed: boolean;
    uniformBuffer: any;
    stats: {
        frames: number;
        pixels: number;
        candidateComparisons: number;
        resizes: number;
    };
    assertAlive(): void;
    resize(width: any, height: any): this;
    flowTexture: any;
    flowView: any;
    ensurePipeline(): void;
    encode(encoder: any, inputs: any, options?: {}): this;
    execute(inputs: any, options: any): this;
    bindings(): {
        flow: any;
        flowTexture: any;
    };
    report(): {
        width: number;
        height: number;
        searchRadius: number;
        stats: {
            frames: number;
            pixels: number;
            candidateComparisons: number;
            resizes: number;
        };
        limitations: {
            flow: string;
        };
    };
    dispose(): this;
}
export class ArtifactGatedFrameInterpolator {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    confidenceThreshold: any;
    differenceThreshold: any;
    reactiveThreshold: any;
    width: number;
    height: number;
    pipeline: any;
    disposed: boolean;
    uniformBuffer: any;
    sampler: any;
    fallbackReactive: any;
    stats: {
        frames: number;
        pixels: number;
        resizes: number;
        artifactGating: boolean;
    };
    assertAlive(): void;
    resize(width: any, height: any): this;
    outputTexture: any;
    artifactTexture: any;
    outputView: any;
    artifactView: any;
    ensurePipeline(): void;
    encode(encoder: any, inputs: any, options?: {}): this;
    execute(inputs: any, options: any): this;
    bindings(): {
        output: any;
        outputTexture: any;
        artifactMap: any;
        artifactTexture: any;
    };
    report(): {
        width: number;
        height: number;
        thresholds: {
            confidence: any;
            difference: any;
            reactive: any;
        };
        stats: {
            frames: number;
            pixels: number;
            resizes: number;
            artifactGating: boolean;
        };
        limitations: {
            synthesis: string;
        };
    };
    dispose(): this;
}
export const opticalFlowWGSL: "\nstruct Parameters { dimensions: vec4<u32>, settings: vec4<f32> };\n@group(0) @binding(0) var<uniform> parameters: Parameters;\n@group(0) @binding(1) var previousColor: texture_2d<f32>;\n@group(0) @binding(2) var currentColor: texture_2d<f32>;\n@group(0) @binding(3) var outputFlow: texture_storage_2d<rgba16float,write>;\nfn luminance(value: vec3<f32>) -> f32 { return dot(value,vec3<f32>(0.2126,0.7152,0.0722)); }\n@compute @workgroup_size(8,8)\nfn main(@builtin(global_invocation_id) id: vec3<u32>){\n if(id.x>=parameters.dimensions.x||id.y>=parameters.dimensions.y){return;} let pixel=vec2<i32>(id.xy);let size=vec2<i32>(parameters.dimensions.xy);let radius=i32(parameters.dimensions.z);var bestError=1e20;var secondError=1e20;var best=vec2<i32>(0);let current=luminance(textureLoad(currentColor,pixel,0).rgb);\n for(var y=-4;y<=4;y++){if(abs(y)>radius){continue;}for(var x=-4;x<=4;x++){if(abs(x)>radius){continue;}let offset=vec2<i32>(x,y);var error=0.0;for(var py=-1;py<=1;py++){for(var px=-1;px<=1;px++){let local=vec2<i32>(px,py);let a=luminance(textureLoad(currentColor,clamp(pixel+local,vec2<i32>(0),size-1),0).rgb);let b=luminance(textureLoad(previousColor,clamp(pixel+offset+local,vec2<i32>(0),size-1),0).rgb);error+=abs(a-b);}}if(error<bestError){secondError=bestError;bestError=error;best=offset;}else if(error<secondError){secondError=error;}}}\n let normalizedError=bestError/9.0;let uniqueness=clamp((secondError-bestError)/max(secondError,0.0001),0.0,1.0);let confidence=exp(-normalizedError*parameters.settings.x)*uniqueness;let flow=vec2<f32>(best)/vec2<f32>(parameters.dimensions.xy);let staticDifference=abs(current-luminance(textureLoad(previousColor,pixel,0).rgb));textureStore(outputFlow,pixel,vec4<f32>(flow,confidence,staticDifference));}";
export const frameInterpolationWGSL: "\nstruct Parameters { dimensions: vec4<u32>, settings: vec4<f32> };\n@group(0) @binding(0) var<uniform> parameters: Parameters;\n@group(0) @binding(1) var previousColor: texture_2d<f32>;\n@group(0) @binding(2) var currentColor: texture_2d<f32>;\n@group(0) @binding(3) var flowTexture: texture_2d<f32>;\n@group(0) @binding(4) var reactiveTexture: texture_2d<f32>;\n@group(0) @binding(5) var linearSampler: sampler;\n@group(0) @binding(6) var outputColor: texture_storage_2d<rgba16float,write>;\n@group(0) @binding(7) var artifactMap: texture_storage_2d<rgba16float,write>;\n@compute @workgroup_size(8,8)\nfn main(@builtin(global_invocation_id) id: vec3<u32>){if(id.x>=parameters.dimensions.x||id.y>=parameters.dimensions.y){return;}let uv=(vec2<f32>(id.xy)+0.5)/vec2<f32>(parameters.dimensions.xy);let flow=textureLoad(flowTexture,vec2<i32>(id.xy),0);let reactive=textureSampleLevel(reactiveTexture,linearSampler,uv,0.0).r;let t=parameters.settings.x;let previousUv=clamp(uv+flow.xy*t,vec2<f32>(0.0),vec2<f32>(1.0));let currentUv=clamp(uv-flow.xy*(1.0-t),vec2<f32>(0.0),vec2<f32>(1.0));let previous=textureSampleLevel(previousColor,linearSampler,previousUv,0.0).rgb;let current=textureSampleLevel(currentColor,linearSampler,currentUv,0.0).rgb;let rejected=flow.z<parameters.settings.y||flow.w>parameters.settings.z||reactive>parameters.settings.w;let synthesized=mix(previous,current,t);let nearest=select(previous,current,t>=0.5);let result=select(synthesized,nearest,rejected);textureStore(outputColor,vec2<i32>(id.xy),vec4<f32>(result,1.0));textureStore(artifactMap,vec2<i32>(id.xy),vec4<f32>(flow.z,flow.w,reactive,select(0.0,1.0,rejected)));}";
