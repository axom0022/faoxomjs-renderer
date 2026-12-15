export class WebGPUVCMVertexConnector {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    candidates: number;
    mergeRadius: number;
    frame: number;
    capacities: {
        light: number;
        camera: number;
        visibility: number;
    };
    buffers: {};
    pipeline: any;
    stats: {
        dispatches: number;
        connections: number;
        lightUploads: number;
        resizes: number;
    };
    usage(): any;
    create(name: any, size: any, usage: any): void;
    allocate(light: any, camera: any): void;
    ensure(light: any, camera: any): void;
    encode(encoder: any, lightVertices: any, cameraVertices: any, options?: {}): {
        buffer: any;
        count: any;
        stride: number;
    };
    bindings(): {
        radiance: any;
        lightVertices: any;
        cameraVertices: any;
        radianceStride: number;
        vertexStride: number;
    };
    report(): {
        backend: string;
        candidates: number;
        mergeRadius: number;
        stats: {
            dispatches: number;
            connections: number;
            lightUploads: number;
            resizes: number;
        };
    };
    dispose(): this;
}
export const vcmVertexConnectionWGSL: "\nstruct Vertex{positionPdf:vec4<f32>,normalReverse:vec4<f32>,throughputForward:vec4<f32>,data:vec4<u32>};struct Settings{counts:vec4<u32>,values:vec4<f32>};@group(0)@binding(0)var<storage,read>lights:array<Vertex>;@group(0)@binding(1)var<storage,read>cameras:array<Vertex>;@group(0)@binding(2)var<storage,read>probability:array<f32>;@group(0)@binding(3)var<storage,read>aliases:array<u32>;@group(0)@binding(4)var<storage,read>selectionPdf:array<f32>;@group(0)@binding(5)var<storage,read>visibility:array<f32>;@group(0)@binding(6)var<storage,read_write>radiance:array<vec4<f32>>;@group(0)@binding(7)var<uniform>settings:Settings;fn hash(v:u32)->u32{var x=v;x=((x>>16u)^x)*0x45d9f3bu;x=((x>>16u)^x)*0x45d9f3bu;return(x>>16u)^x;}fn rnd(s:ptr<function,u32>)->f32{(*s)=hash((*s)+0x9e3779b9u);return f32(*s)/4294967296.0;}@compute @workgroup_size(64)fn main(@builtin(global_invocation_id)id:vec3<u32>){let cameraIndex=id.x;if(cameraIndex>=settings.counts.y){return;}let camera=cameras[cameraIndex];if(camera.data.y>0u||settings.counts.x==0u){radiance[cameraIndex]=vec4<f32>(0);return;}var state=hash(cameraIndex+settings.counts.w*747796405u);var sum=vec3<f32>(0);var accepted=0u;for(var sample=0u;sample<settings.counts.z;sample++){let column=min(settings.counts.x-1u,u32(rnd(&state)*f32(settings.counts.x)));let lightIndex=select(aliases[column],column,rnd(&state)<probability[column]);let light=lights[lightIndex];if(light.data.y>0u){continue;}let delta=light.positionPdf.xyz-camera.positionPdf.xyz;let distance2=max(dot(delta,delta),1e-8);let direction=delta*inverseSqrt(distance2);let cameraCosine=max(0.0,dot(camera.normalReverse.xyz,direction));let lightCosine=max(0.0,dot(light.normalReverse.xyz,-direction));if(!(cameraCosine>0.0&&lightCosine>0.0)){continue;}let proposal=max(selectionPdf[lightIndex],1e-20);let strategy=max(1e-20,camera.positionPdf.w*light.positionPdf.w*proposal);let mergePdf=max(0.0,camera.positionPdf.w*light.positionPdf.w*settings.values.x);let strategy2=strategy*strategy;let mis=strategy2/max(strategy2+mergePdf*mergePdf,1e-20);let geometry=cameraCosine*lightCosine/distance2;let visible=visibility[cameraIndex*settings.counts.z+sample];sum+=camera.throughputForward.xyz*light.throughputForward.xyz*(geometry*visible*mis/proposal);accepted+=select(0u,1u,visible>0.0);}radiance[cameraIndex]=vec4<f32>(sum/f32(max(settings.counts.z,1u)),f32(accepted));}";
