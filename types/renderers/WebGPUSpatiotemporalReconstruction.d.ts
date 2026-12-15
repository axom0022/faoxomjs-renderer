export class WebGPUSpatiotemporalReconstruction {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    historyWeight: number;
    depthThreshold: number;
    normalThreshold: number;
    varianceGamma: number;
    motionScale: number;
    fovealHistory: number;
    varianceArtifactScale: number;
    gaze: any;
    width: number;
    height: number;
    frame: number;
    historyIndex: number;
    historyValid: boolean;
    buffers: {};
    textures: {};
    pipeline: any;
    sampler: any;
    stats: {
        frames: number;
        resizes: number;
        resets: number;
        dispatches: number;
        pixels: number;
    };
    usage(): {
        B: any;
        T: any;
    };
    resize(width: any, height: any): this;
    outputTexture: any;
    outputView: any;
    read(name: any): any;
    write(name: any): any;
    setGaze(x: any, y: any, inner?: any, outer?: any): this;
    ensurePipeline(): void;
    encode(encoder: any, inputs: any, options?: {}): this;
    reset(): this;
    bindings(): {
        output: any;
        view: any;
        width: number;
        height: number;
        format: string;
        alpha: string;
    };
    report(): {
        backend: string;
        width: number;
        height: number;
        frame: number;
        historyValid: boolean;
        gaze: any;
        settings: {
            historyWeight: number;
            depthThreshold: number;
            normalThreshold: number;
            varianceGamma: number;
        };
        stats: {
            frames: number;
            resizes: number;
            resets: number;
            dispatches: number;
            pixels: number;
        };
    };
    dispose(): this;
}
export const spatiotemporalReconstructionWGSL: "\nstruct Uniforms { dimensions:vec4<u32>, settings:vec4<f32>, gaze:vec4<f32>, controls:vec4<f32> };@group(0) @binding(0) var<uniform> uniforms:Uniforms;@group(0) @binding(1) var currentColor:texture_2d<f32>;@group(0) @binding(2) var currentDepth:texture_depth_2d;@group(0) @binding(3) var currentNormal:texture_2d<f32>;@group(0) @binding(4) var velocityTexture:texture_2d<f32>;@group(0) @binding(5) var reactiveTexture:texture_2d<f32>;@group(0) @binding(6) var historyColor:texture_2d<f32>;@group(0) @binding(7) var historyMoments:texture_2d<f32>;@group(0) @binding(8) var historyDepth:texture_2d<f32>;@group(0) @binding(9) var historyNormal:texture_2d<f32>;@group(0) @binding(10) var linearSampler:sampler;@group(0) @binding(11) var outputTexture:texture_storage_2d<rgba16float,write>;@group(0) @binding(12) var nextColor:texture_storage_2d<rgba16float,write>;@group(0) @binding(13) var nextMoments:texture_storage_2d<rgba16float,write>;@group(0) @binding(14) var nextDepth:texture_storage_2d<r32float,write>;@group(0) @binding(15) var nextNormal:texture_storage_2d<rgba16float,write>;\nfn luminance(color:vec3<f32>)->f32{return dot(color,vec3<f32>(.2126,.7152,.0722));}\n@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3<u32>){if(any(id.xy>=uniforms.dimensions.xy)){return;}let pixel=id.xy;let uv=(vec2<f32>(pixel)+.5)/vec2<f32>(uniforms.dimensions.xy);let sourceDimensions=textureDimensions(currentColor);let sourcePixel=min(vec2<i32>(uv*vec2<f32>(sourceDimensions)),vec2<i32>(sourceDimensions)-vec2<i32>(1));let current=textureSampleLevel(currentColor,linearSampler,uv,0.0).rgb;let depth=textureLoad(currentDepth,vec2<i32>(pixel),0);let normal=normalize(textureLoad(currentNormal,vec2<i32>(pixel),0).xyz*2.0-1.0);let velocity=textureLoad(velocityTexture,vec2<i32>(pixel),0).xy;let reactive=clamp(textureLoad(reactiveTexture,vec2<i32>(pixel),0).r,0.0,1.0);let previousUv=uv-velocity;let inside=all(previousUv>vec2<f32>(0))&&all(previousUv<vec2<f32>(1));let previousPixel=clamp(vec2<i32>(previousUv*vec2<f32>(uniforms.dimensions.xy)),vec2<i32>(0),vec2<i32>(uniforms.dimensions.xy)-vec2<i32>(1));let oldDepth=textureLoad(historyDepth,previousPixel,0).r;let oldNormal=normalize(textureLoad(historyNormal,previousPixel,0).xyz*2.0-1.0);let depthValid=abs(oldDepth-depth)<=uniforms.settings.y*max(1.0,abs(depth));let normalValid=dot(normal,oldNormal)>=uniforms.settings.z;let valid=uniforms.dimensions.z!=0u&&inside&&depthValid&&normalValid&&depth<.999999;var minimum=current;var maximum=current;var sum=vec3<f32>(0);var sumSquared=vec3<f32>(0);var samples=0.0;for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){let location=clamp(sourcePixel+vec2<i32>(x,y),vec2<i32>(0),vec2<i32>(sourceDimensions)-vec2<i32>(1));let value=textureLoad(currentColor,location,0).rgb;minimum=min(minimum,value);maximum=max(maximum,value);sum+=value;sumSquared+=value*value;samples+=1.0;}}let mean=sum/samples;let deviation=sqrt(max(vec3<f32>(0),sumSquared/samples-mean*mean));let lower=max(minimum,mean-deviation*uniforms.settings.w);let upper=min(maximum,mean+deviation*uniforms.settings.w);let history=textureSampleLevel(historyColor,linearSampler,previousUv,0.0).rgb;history=clamp(history,lower,upper);let oldMoments=textureSampleLevel(historyMoments,linearSampler,previousUv,0.0).xy;let motionConfidence=exp(-length(velocity)*uniforms.controls.x);let gazeDistance=distance(uv,uniforms.gaze.xy);let periphery=smoothstep(uniforms.gaze.z,uniforms.gaze.w,gazeDistance);let fovealWeight=mix(uniforms.controls.y,1.0,periphery);let confidence=select(0.0,(1.0-reactive)*motionConfidence*fovealWeight,valid);let historyWeight=clamp(uniforms.settings.x*confidence,0.0,uniforms.settings.x);let resolved=mix(current,history,historyWeight);let currentLuma=luminance(current);let moments=mix(vec2<f32>(currentLuma,currentLuma*currentLuma),oldMoments,historyWeight);let variance=max(0.0,moments.y-moments.x*moments.x);let artifact=clamp(variance*uniforms.controls.z+reactive+select(1.0,0.0,valid),0.0,1.0);textureStore(outputTexture,vec2<i32>(pixel),vec4<f32>(resolved,1.0-artifact));textureStore(nextColor,vec2<i32>(pixel),vec4<f32>(resolved,1));textureStore(nextMoments,vec2<i32>(pixel),vec4<f32>(moments,variance,confidence));textureStore(nextDepth,vec2<i32>(pixel),vec4<f32>(depth));textureStore(nextNormal,vec2<i32>(pixel),vec4<f32>(normal*.5+.5,1));}";
