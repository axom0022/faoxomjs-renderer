export class WebGPUReSTIRVisibilityPass {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    capacity: number;
    buffers: {};
    rayPipeline: any;
    resolvePipeline: any;
    frame: number;
    stats: {
        rayDispatches: number;
        resolveDispatches: number;
        rays: number;
        resizes: number;
    };
    usage(): any;
    allocate(): void;
    ensure(count: any): void;
    pipelines(): void;
    settings(count: any): void;
    encodeRays(encoder: any, reservoirs: any, surfaces: any, count: any): {
        buffer: any;
        count: any;
        stride: number;
    };
    resolve(encoder: any, reservoirs: any, surfaces: any, visibility: any, count: any): {
        buffer: any;
        count: any;
        stride: number;
    };
    bindings(): {
        rays: any;
        radiance: any;
        rayStride: number;
        radianceStride: number;
        capacity: number;
    };
    report(): {
        backend: string;
        capacity: number;
        stats: {
            rayDispatches: number;
            resolveDispatches: number;
            rays: number;
            resizes: number;
        };
    };
    dispose(): this;
}
export const restirShadowRayWGSL: "\nstruct Candidate{kind:u32,index:u32,source:u32,valid:u32,pdf:vec4<f32>,positionRadius:vec4<f32>,normalArea:vec4<f32>,emissionPower:vec4<f32>};struct Reservoir{sample:Candidate,data:vec4<f32>};struct Surface{positionValid:vec4<f32>,normalRoughness:vec4<f32>,albedoMetalness:vec4<f32>};struct ShadowRay{originTMin:vec4<f32>,directionTMax:vec4<f32>,data:vec4<u32>};struct Settings{count:u32,frame:u32,pad0:u32,pad1:u32};@group(0)@binding(0)var<storage,read>reservoirs:array<Reservoir>;@group(0)@binding(1)var<storage,read>surfaces:array<Surface>;@group(0)@binding(2)var<storage,read_write>rays:array<ShadowRay>;@group(0)@binding(3)var<uniform>settings:Settings;@compute @workgroup_size(64)fn main(@builtin(global_invocation_id)id:vec3<u32>){if(id.x>=settings.count){return;}let r=reservoirs[id.x];let s=surfaces[id.x];var ray:ShadowRay;ray.data=vec4<u32>(r.sample.kind,r.sample.index,r.sample.source,0u);if(r.sample.valid==0u||s.positionValid.w<=0.0){rays[id.x]=ray;return;}let delta=r.sample.positionRadius.xyz-s.positionValid.xyz;let distance=length(delta);if(distance<=1e-6){rays[id.x]=ray;return;}let direction=delta/distance;let epsilon=max(1e-4,1e-4*distance);ray.originTMin=vec4<f32>(s.positionValid.xyz+s.normalRoughness.xyz*epsilon,epsilon);ray.directionTMax=vec4<f32>(direction,max(epsilon,distance-select(0.0,r.sample.positionRadius.w,r.sample.kind==1u)-epsilon));ray.data.w=1u;rays[id.x]=ray;}";
export const restirVisibilityResolveWGSL: "\nstruct Candidate{kind:u32,index:u32,source:u32,valid:u32,pdf:vec4<f32>,positionRadius:vec4<f32>,normalArea:vec4<f32>,emissionPower:vec4<f32>};struct Reservoir{sample:Candidate,data:vec4<f32>};struct Surface{positionValid:vec4<f32>,normalRoughness:vec4<f32>,albedoMetalness:vec4<f32>};struct Settings{count:u32,frame:u32,pad0:u32,pad1:u32};@group(0)@binding(0)var<storage,read>reservoirs:array<Reservoir>;@group(0)@binding(1)var<storage,read>surfaces:array<Surface>;@group(0)@binding(2)var<storage,read>visibility:array<f32>;@group(0)@binding(3)var<storage,read_write>radiance:array<vec4<f32>>;@group(0)@binding(4)var<uniform>settings:Settings;@compute @workgroup_size(64)fn main(@builtin(global_invocation_id)id:vec3<u32>){if(id.x>=settings.count){return;}let r=reservoirs[id.x];let s=surfaces[id.x];if(r.sample.valid==0u||r.data.y<=0.0){radiance[id.x]=vec4<f32>(0);return;}let direction=normalize(r.sample.positionRadius.xyz-s.positionValid.xyz);let cosine=max(0.0,dot(s.normalRoughness.xyz,direction));let normalization=r.data.x/max(r.data.z*r.data.y,1e-20);let v=clamp(visibility[id.x],0.0,1.0);radiance[id.x]=vec4<f32>(s.albedoMetalness.xyz*r.sample.emissionPower.xyz*(cosine*normalization*v),v);}";
