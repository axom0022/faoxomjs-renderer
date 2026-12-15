export class WebGPUPathGuidingField {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    capacity: number;
    zBins: number;
    phiBins: number;
    bins: number;
    cellSize: number;
    fixedPointScale: number;
    prior: number;
    decay: number;
    maxProbe: number;
    minimumSamples: number;
    recordCapacity: number;
    buffers: {};
    pipelines: {};
    stats: {
        trainingPasses: number;
        commitPasses: number;
        records: number;
        uploadedBytes: number;
        clears: number;
    };
    usage(): any;
    create(name: any, size: any, usage: any): any;
    createBuffers(): void;
    clear(): this;
    settings(recordCount?: number): ArrayBuffer;
    ensurePipelines(): void;
    train(encoder: any, records: any): this;
    commit(encoder: any): this;
    samplingBindGroup(layout: any): any;
    report(): {
        backend: string;
        capacity: number;
        bins: number;
        zBins: number;
        phiBins: number;
        cellSize: number;
        minimumSamples: number;
        stats: {
            trainingPasses: number;
            commitPasses: number;
            records: number;
            uploadedBytes: number;
            clears: number;
        };
    };
    dispose(): this;
}
export const pathGuidingTrainWGSL: "\nstruct Cell { state:atomic<u32>, x:i32, y:i32, z:i32, samples:atomic<u32>, p0:u32, p1:u32, p2:u32 };\nstruct Record { position:vec4<f32>, direction:vec4<f32>, data:vec4<f32> };\nstruct Settings { values:vec4<f32>, dimensions:vec4<u32>, work:vec4<u32> };\n@group(0) @binding(0) var<storage,read_write> cells:array<Cell>;@group(0) @binding(1) var<storage,read_write> training:array<atomic<u32>>;@group(0) @binding(2) var<storage,read> records:array<Record>;@group(0) @binding(3) var<uniform> settings:Settings;\nfn hashCell(value:vec3<i32>)->u32{var h=2166136261u;h=(h^bitcast<u32>(value.x))*16777619u;h=(h^bitcast<u32>(value.y))*16777619u;h=(h^bitcast<u32>(value.z))*16777619u;return max(2u,h);}\nfn findCell(coordinate:vec3<i32>)->u32{let key=hashCell(coordinate);let start=key%settings.dimensions.x;for(var probe=0u;probe<settings.work.y;probe++){let index=(start+probe)%settings.dimensions.x;let state=atomicLoad(&cells[index].state);if(state==key&&cells[index].x==coordinate.x&&cells[index].y==coordinate.y&&cells[index].z==coordinate.z){return index;}if(state==1u){return 0xffffffffu;}if(state==0u){let claimed=atomicCompareExchangeWeak(&cells[index].state,0u,1u);if(claimed.exchanged){cells[index].x=coordinate.x;cells[index].y=coordinate.y;cells[index].z=coordinate.z;atomicStore(&cells[index].samples,0u);atomicStore(&cells[index].state,key);return index;}}}return 0xffffffffu;}\n@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) invocation:vec3<u32>){let recordIndex=invocation.x;if(recordIndex>=settings.work.x){return;}let record=records[recordIndex];if(!(record.data.y>0.0)||!(record.data.x>0.0)){return;}let coordinate=vec3<i32>(floor(record.position.xyz/settings.values.x));let cell=findCell(coordinate);if(cell==0xffffffffu){return;}let direction=normalize(record.direction.xyz);let z=min(settings.dimensions.z-1u,u32(clamp(direction.z*.5+.5,0.0,.999999)*f32(settings.dimensions.z)));let phi=fract(atan2(direction.y,direction.x)/6.28318530718+1.0);let p=min(settings.dimensions.w-1u,u32(phi*f32(settings.dimensions.w)));let bin=z*settings.dimensions.w+p;let importance=clamp(record.data.x/record.data.y*settings.values.y,0.0,4294960000.0);atomicAdd(&training[cell*settings.dimensions.y+bin],u32(importance));atomicAdd(&cells[cell].samples,1u);}";
export const pathGuidingCommitWGSL: "\nstruct Settings { values:vec4<f32>, dimensions:vec4<u32>, work:vec4<u32> };@group(0) @binding(0) var<storage,read_write> training:array<atomic<u32>>;@group(0) @binding(1) var<storage,read_write> weights:array<u32>;@group(0) @binding(2) var<storage,read_write> totals:array<atomic<u32>>;@group(0) @binding(3) var<uniform> settings:Settings;@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3<u32>){let count=settings.dimensions.x*settings.dimensions.y;if(id.x>=count){return;}let evidence=atomicExchange(&training[id.x],0u);let previous=weights[id.x];let next=u32(clamp(f32(previous)*settings.values.z+f32(evidence)+settings.values.w,1.0,4294960000.0));weights[id.x]=next;atomicAdd(&totals[id.x/settings.dimensions.y],next);}";
export function pathGuidingSamplingWGSL(group?: number): string;
