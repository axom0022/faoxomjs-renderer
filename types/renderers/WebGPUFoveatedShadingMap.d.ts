export class WebGPUFoveatedShadingMap {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    tileSize: number;
    innerRadius: number;
    middleRadius: number;
    motionThreshold: number;
    varianceThreshold: number;
    saliencyThreshold: number;
    lensDistortion: number;
    width: number;
    height: number;
    tilesX: number;
    tilesY: number;
    tileCount: number;
    historyIndex: number;
    historyValid: boolean;
    buffers: {};
    classifyPipeline: any;
    finalizePipeline: any;
    stats: {
        frames: number;
        tiles: number;
        resizes: number;
        metricUploads: number;
    };
    usage(): any;
    create(name: any, size: any, usage: any): void;
    resize(width: any, height: any): this;
    read(): any;
    write(): any;
    pipelines(): void;
    queueHeader(buffer: any): void;
    encode(encoder: any, inputs: any, options?: {}): {
        rates: any;
        fullQueue: any;
        halfQueue: any;
        quarterQueue: any;
        indirect: any;
        tilesX: number;
        tilesY: number;
        tileSize: number;
    };
    bindings(): {
        rates: any;
        fullQueue: any;
        halfQueue: any;
        quarterQueue: any;
        indirect: any;
        tilesX: number;
        tilesY: number;
        tileSize: number;
    };
    report(): {
        backend: string;
        width: number;
        height: number;
        tilesX: number;
        tilesY: number;
        historyValid: boolean;
        stats: {
            frames: number;
            tiles: number;
            resizes: number;
            metricUploads: number;
        };
    };
    reset(): this;
    dispose(): this;
}
export const foveatedClassifyWGSL: "\nstruct TileMetric{values:vec4<f32>};struct Queue{count:atomic<u32>,capacity:u32,overflow:atomic<u32>,pad:u32,indices:array<u32>};struct Settings{dimensions:vec4<u32>,radii:vec4<f32>,thresholds:vec4<f32>,gaze0:vec4<f32>,gaze1:vec4<f32>};@group(0)@binding(0)var<storage,read>metrics:array<TileMetric>;@group(0)@binding(1)var<storage,read>previousRates:array<u32>;@group(0)@binding(2)var<storage,read_write>rates:array<u32>;@group(0)@binding(3)var<storage,read_write>fullQueue:Queue;@group(0)@binding(4)var<storage,read_write>halfQueue:Queue;@group(0)@binding(5)var<storage,read_write>quarterQueue:Queue;@group(0)@binding(6)var<uniform>settings:Settings;fn append(queue:ptr<storage,read_write,Queue>,index:u32){let slot=atomicAdd(&(*queue).count,1u);if(slot<(*queue).capacity){(*queue).indices[slot]=index;}else{atomicAdd(&(*queue).overflow,1u);}}fn gazeDistance(uv:vec2<f32>,g:vec4<f32>)->f32{if(g.z<=0.0){return 1e9;}let delta=(uv-g.xy)*vec2<f32>(settings.radii.w,1.0);let r2=dot(delta,delta);return sqrt(r2)*(1.0+settings.thresholds.w*r2);}@compute @workgroup_size(64)fn main(@builtin(global_invocation_id)id:vec3<u32>){let index=id.x;if(index>=settings.dimensions.z){return;}let x=index%settings.dimensions.x;let y=index/settings.dimensions.x;let uv=(vec2<f32>(f32(x),f32(y))+.5)/vec2<f32>(f32(settings.dimensions.x),f32(settings.dimensions.y));var eccentricity=gazeDistance(uv,vec4<f32>(settings.gaze0.xy,1.0,0.0));if(settings.gaze1.z>1.0){eccentricity=min(eccentricity,gazeDistance(uv,vec4<f32>(settings.gaze0.zw,1.0,0.0)));}if(settings.gaze1.z>2.0){eccentricity=min(eccentricity,gazeDistance(uv,vec4<f32>(settings.gaze1.xy,1.0,0.0)));}let m=metrics[index].values;var desired=2u;if(eccentricity<=settings.radii.x){desired=0u;}else if(eccentricity<=settings.radii.y){desired=1u;}if(m.x>=settings.thresholds.x||m.y>=settings.thresholds.y||m.z>=settings.thresholds.z){desired=min(desired,1u);}let previous=previousRates[index];var rate=desired;if(settings.dimensions.w>0u){if(desired>previous){rate=min(desired,previous+1u);}else if(desired<previous){rate=max(desired,previous-1u);}}rates[index]=rate;if(rate==0u){append(&fullQueue,index);}else if(rate==1u){append(&halfQueue,index);}else{append(&quarterQueue,index);}}";
export const foveatedFinalizeWGSL: "struct Queue{count:atomic<u32>,capacity:u32,overflow:atomic<u32>,pad:u32,indices:array<u32>};struct Arguments{x:u32,y:u32,z:u32,pad:u32};@group(0)@binding(0)var<storage,read_write>fullQueue:Queue;@group(0)@binding(1)var<storage,read_write>halfQueue:Queue;@group(0)@binding(2)var<storage,read_write>quarterQueue:Queue;@group(0)@binding(3)var<storage,read_write>arguments:array<Arguments>;@compute @workgroup_size(1)fn main(){arguments[0]=Arguments((atomicLoad(&fullQueue.count)+63u)/64u,1u,1u,0u);arguments[1]=Arguments((atomicLoad(&halfQueue.count)+63u)/64u,1u,1u,0u);arguments[2]=Arguments((atomicLoad(&quarterQueue.count)+63u)/64u,1u,1u,0u);}";
