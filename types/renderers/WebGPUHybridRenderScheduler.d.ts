export class WebGPUHybridRenderScheduler {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    tileSize: number;
    rasterThreshold: any;
    pathThreshold: any;
    hysteresis: number;
    weights: any;
    gaze: any;
    width: number;
    height: number;
    tilesX: number;
    tilesY: number;
    tileCount: number;
    buffers: {};
    pipelines: {};
    stats: {
        frames: number;
        clearDispatches: number;
        classifyDispatches: number;
        finalizeDispatches: number;
        resizes: number;
    };
    usage(): any;
    resize(width: any, height: any): this;
    ensurePipelines(): void;
    setGaze(x: any, y: any, inner?: any, outer?: any): this;
    encode(encoder: any, inputs: any, options?: {}): this;
    queue(type: any): {
        buffer: any;
        countOffset: number;
        indicesOffset: number;
        capacity: number;
    };
    indirect(type: any): {
        buffer: any;
        offset: number;
    };
    report(): {
        backend: string;
        size: number[];
        tiles: number[];
        tileSize: number;
        thresholds: {
            raster: any;
            path: any;
            hysteresis: number;
        };
        gaze: any;
        stats: {
            frames: number;
            clearDispatches: number;
            classifyDispatches: number;
            finalizeDispatches: number;
            resizes: number;
        };
    };
    dispose(): this;
}
export const hybridSchedulerClassifyWGSL: "\nstruct Queue { count:atomic<u32>, overflow:atomic<u32>, capacity:u32, padding:u32, indices:array<u32> };struct TileState { mode:u32, age:u32, score:f32, confidence:f32 };struct Uniforms { dimensions:vec4<u32>, gaze:vec4<f32>, thresholds:vec4<f32>, weights:vec4<f32> };@group(0) @binding(0) var depthTexture:texture_depth_2d;@group(0) @binding(1) var normalRoughness:texture_2d<f32>;@group(0) @binding(2) var varianceTexture:texture_2d<f32>;@group(0) @binding(3) var velocityTexture:texture_2d<f32>;@group(0) @binding(4) var<storage,read_write> rasterQueue:Queue;@group(0) @binding(5) var<storage,read_write> restirQueue:Queue;@group(0) @binding(6) var<storage,read_write> pathQueue:Queue;@group(0) @binding(7) var<storage,read_write> history:array<TileState>;@group(0) @binding(8) var<uniform> uniforms:Uniforms;\nfn append(queue:ptr<storage,Queue,read_write>,tile:u32){let index=atomicAdd(&(*queue).count,1u);if(index<(*queue).capacity){(*queue).indices[index]=tile;}else{atomicAdd(&(*queue).overflow,1u);}}\n@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3<u32>){let tile=id.x;if(tile>=uniforms.dimensions.z){return;}let tileX=tile%uniforms.dimensions.x;let tileY=tile/uniforms.dimensions.x;let origin=vec2<u32>(tileX*uniforms.dimensions.w,tileY*uniforms.dimensions.w);let textureSize=textureDimensions(normalRoughness);let center=min(origin+uniforms.dimensions.w/2u,textureSize-vec2<u32>(1));let end=min(origin+vec2<u32>(uniforms.dimensions.w-1u),textureSize-vec2<u32>(1));let samples=array<vec2<u32>,5>(center,origin,vec2<u32>(end.x,origin.y),vec2<u32>(origin.x,end.y),end);var variance=0.0;var velocity=0.0;var reflection=0.0;var geometrySamples=0.0;for(var sampleIndex=0u;sampleIndex<5u;sampleIndex++){let location=samples[sampleIndex];let depth=textureLoad(depthTexture,vec2<i32>(location),0);let geometry=select(1.0,0.0,depth>=.999999);geometrySamples+=geometry;variance=max(variance,max(0.0,textureLoad(varianceTexture,vec2<i32>(location),0).r)*geometry);velocity=max(velocity,length(textureLoad(velocityTexture,vec2<i32>(location),0).xy));let material=textureLoad(normalRoughness,vec2<i32>(location),0);reflection=max(reflection,(1.0-clamp(material.w,0.0,1.0))*geometry);}let uv=(vec2<f32>(center)+.5)/vec2<f32>(textureSize);let distanceToGaze=distance(uv,uniforms.gaze.xy);let foveal=1.0-smoothstep(uniforms.gaze.z,uniforms.gaze.w,distanceToGaze);let geometry=clamp(geometrySamples/5.0,0.0,1.0);let score=(variance*uniforms.weights.x+reflection*uniforms.weights.y+foveal*uniforms.weights.z)*geometry-velocity*uniforms.weights.w;var mode=0u;if(score>=uniforms.thresholds.y){mode=2u;}else if(score>=uniforms.thresholds.x){mode=1u;}let old=history[tile];let margin=uniforms.thresholds.z;if(old.age>0u&&mode!=old.mode){if(abs(score-old.score)<margin){mode=old.mode;}}let age=select(old.age+1u,1u,mode!=old.mode);history[tile]=TileState(mode,min(age,65535u),score,clamp(abs(score-select(uniforms.thresholds.x,uniforms.thresholds.y,mode==2u))/max(margin,1e-5),0.0,1.0));if(mode==0u){append(&rasterQueue,tile);}else if(mode==1u){append(&restirQueue,tile);}else{append(&pathQueue,tile);}}";
export const hybridSchedulerFinalizeWGSL: "\nstruct Queue { count:atomic<u32>, overflow:atomic<u32>, capacity:u32, padding:u32, indices:array<u32> };struct Arguments { values:array<vec4<u32>,3> };@group(0) @binding(0) var<storage,read_write> rasterQueue:Queue;@group(0) @binding(1) var<storage,read_write> restirQueue:Queue;@group(0) @binding(2) var<storage,read_write> pathQueue:Queue;@group(0) @binding(3) var<storage,read_write> arguments:Arguments;@compute @workgroup_size(1) fn main(){arguments.values[0]=vec4<u32>(min(atomicLoad(&rasterQueue.count),rasterQueue.capacity),1,1,0);arguments.values[1]=vec4<u32>(min(atomicLoad(&restirQueue.count),restirQueue.capacity),1,1,0);arguments.values[2]=vec4<u32>(min(atomicLoad(&pathQueue.count),pathQueue.capacity),1,1,0);}";
