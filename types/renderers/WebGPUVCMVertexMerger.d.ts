export class WebGPUVCMVertexMerger {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    radius: number;
    alpha: number;
    normalThreshold: number;
    maxChain: number;
    iteration: number;
    lightCapacity: number;
    cameraCapacity: number;
    hashCapacity: number;
    lightCount: number;
    cameraCount: number;
    buffers: {};
    clearPipeline: any;
    buildPipeline: any;
    mergePipeline: any;
    stats: {
        builds: number;
        merges: number;
        lightVertices: number;
        cameraVertices: number;
        resizes: number;
    };
    usage(): any;
    create(name: any, size: any, usage: any): void;
    allocate(light: any, camera: any): void;
    ensure(light: any, camera: any): void;
    pipelines(): void;
    encode(encoder: any, lightVertices: any, cameraVertices: any, options?: {}): {
        buffer: any;
        count: number;
        stride: number;
        radius: any;
    };
    bindings(): {
        lightVertices: any;
        cameraVertices: any;
        radiance: any;
        lightStride: number;
        cameraStride: number;
        radianceStride: number;
    };
    report(): {
        backend: string;
        iteration: number;
        radius: number;
        lightCount: number;
        cameraCount: number;
        hashCapacity: number;
        stats: {
            builds: number;
            merges: number;
            lightVertices: number;
            cameraVertices: number;
            resizes: number;
        };
    };
    dispose(): this;
}
export const vcmHashBuildWGSL: "struct Vertex{positionPdf:vec4<f32>,normalReverse:vec4<f32>,throughputForward:vec4<f32>,data:vec4<u32>};struct Settings{counts:vec4<u32>,grid:vec4<f32>,origin:vec4<f32>,values:vec4<f32>};@group(0)@binding(0)var<storage,read>vertices:array<Vertex>;@group(0)@binding(1)var<storage,read_write>heads:array<atomic<u32>>;@group(0)@binding(2)var<storage,read_write>links:array<u32>;@group(0)@binding(3)var<uniform>settings:Settings;fn hashCell(c:vec3<i32>)->u32{return(u32(c.x)*73856093u^u32(c.y)*19349663u^u32(c.z)*83492791u)%settings.counts.z;}@compute @workgroup_size(64)fn clear(@builtin(global_invocation_id)id:vec3<u32>){if(id.x<settings.counts.z){atomicStore(&heads[id.x],0xffffffffu);}}@compute @workgroup_size(64)fn build(@builtin(global_invocation_id)id:vec3<u32>){if(id.x>=settings.counts.x){return;}let cell=vec3<i32>(floor((vertices[id.x].positionPdf.xyz-settings.origin.xyz)/settings.grid.x));let bucket=hashCell(cell);links[id.x]=atomicExchange(&heads[bucket],id.x);}";
export const vcmMergeWGSL: "struct Vertex{positionPdf:vec4<f32>,normalReverse:vec4<f32>,throughputForward:vec4<f32>,data:vec4<u32>};struct Settings{counts:vec4<u32>,grid:vec4<f32>,origin:vec4<f32>,values:vec4<f32>};@group(0)@binding(0)var<storage,read>lightVertices:array<Vertex>;@group(0)@binding(1)var<storage,read>cameraVertices:array<Vertex>;@group(0)@binding(2)var<storage,read>heads:array<u32>;@group(0)@binding(3)var<storage,read>links:array<u32>;@group(0)@binding(4)var<storage,read_write>radiance:array<vec4<f32>>;@group(0)@binding(5)var<uniform>settings:Settings;fn hashCell(c:vec3<i32>)->u32{return(u32(c.x)*73856093u^u32(c.y)*19349663u^u32(c.z)*83492791u)%settings.counts.z;}@compute @workgroup_size(64)fn main(@builtin(global_invocation_id)id:vec3<u32>){if(id.x>=settings.counts.y){return;}let camera=cameraVertices[id.x];let base=vec3<i32>(floor((camera.positionPdf.xyz-settings.origin.xyz)/settings.grid.x));let radius2=settings.grid.x*settings.grid.x;let kernel=1.0/(3.14159265359*radius2*max(1.0,f32(settings.counts.w)));var sum=vec3<f32>(0);var matches=0u;for(var z=-1;z<=1;z++){for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){var index=heads[hashCell(base+vec3<i32>(x,y,z))];var steps=0u;while(index!=0xffffffffu&&steps<settings.values.x){let light=lightVertices[index];let delta=light.positionPdf.xyz-camera.positionPdf.xyz;let d2=dot(delta,delta);if(d2<=radius2&&dot(light.normalReverse.xyz,camera.normalReverse.xyz)>=settings.values.y&&light.data.y==0u&&camera.data.y==0u){let mergePdf=max(1e-20,camera.positionPdf.w*light.positionPdf.w*kernel);let connectionPdf=max(0.0,camera.throughputForward.w*light.throughputForward.w);let merge2=mergePdf*mergePdf;let mis=merge2/max(merge2+connectionPdf*connectionPdf,1e-20);sum+=camera.throughputForward.xyz*light.throughputForward.xyz*(kernel*mis/max(mergePdf,1e-20));matches++;}index=links[index];steps++;}}}}radiance[id.x]=vec4<f32>(sum,f32(matches));}";
