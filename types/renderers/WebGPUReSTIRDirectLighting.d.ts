export class WebGPUReSTIRDirectLighting {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    candidatesPerPixel: number;
    spatialSamples: number;
    maxHistory: number;
    maxAge: number;
    positionThreshold: number;
    normalThreshold: number;
    width: number;
    height: number;
    frame: number;
    historyIndex: number;
    historyValid: boolean;
    buffers: {};
    initialPipeline: any;
    spatialPipeline: any;
    stats: {
        frames: number;
        initialDispatches: number;
        spatialDispatches: number;
        pixels: number;
        resizes: number;
    };
    usage(): any;
    resize(width: any, height: any): this;
    read(): any;
    write(): any;
    pipelines(): void;
    encode(encoder: any, inputs: any, options?: {}): this;
    reset(): this;
    bindings(): {
        reservoirs: any;
        radiance: any;
        width: number;
        height: number;
        reservoirStride: number;
        radianceStride: number;
    };
    report(): {
        backend: string;
        width: number;
        height: number;
        historyValid: boolean;
        candidatesPerPixel: number;
        spatialSamples: number;
        stats: {
            frames: number;
            initialDispatches: number;
            spatialDispatches: number;
            pixels: number;
            resizes: number;
        };
    };
    dispose(): this;
}
export const restirDirectInitialWGSL: "\nstruct Candidate{kind:u32,index:u32,source:u32,valid:u32,pdf:vec4<f32>,positionRadius:vec4<f32>,normalArea:vec4<f32>,emissionPower:vec4<f32>};struct Surface{positionValid:vec4<f32>,normalRoughness:vec4<f32>,albedoMetalness:vec4<f32>};struct Reservoir{sample:Candidate,data:vec4<f32>};struct Settings{dimensions:vec4<u32>,reuse:vec4<u32>,thresholds:vec4<f32>};\n@group(0)@binding(0)var<storage,read>candidates:array<Candidate>;@group(0)@binding(1)var<storage,read>surfaces:array<Surface>;@group(0)@binding(2)var<storage,read>previous:array<Reservoir>;@group(0)@binding(3)var<storage,read_write>initial:array<Reservoir>;@group(0)@binding(4)var<storage,read>reprojection:array<u32>;@group(0)@binding(5)var<uniform>settings:Settings;\nfn hash(v:u32)->u32{var x=v;x=((x>>16u)^x)*0x45d9f3bu;x=((x>>16u)^x)*0x45d9f3bu;return(x>>16u)^x;}fn rnd(s:ptr<function,u32>)->f32{(*s)=hash((*s)+0x9e3779b9u);return f32(*s)/4294967296.0;}fn target(c:Candidate,s:Surface)->f32{if(c.valid==0u||!(c.pdf.x>0.0)){return 0.0;}let d=c.positionRadius.xyz-s.positionValid.xyz;let d2=max(dot(d,d),1e-6);let cosine=max(0.0,dot(s.normalRoughness.xyz,normalize(d)));let lum=dot(max(c.emissionPower.xyz,vec3<f32>(0)),vec3<f32>(.2126,.7152,.0722));return cosine*lum/select(1.0,d2,c.kind==1u);}fn update(r:ptr<function,Reservoir>,c:Candidate,t:f32,w:f32,m:f32,x:f32){if(!(t>0.0)||!(w>0.0)||!(m>0.0)){return;}let weighted=w*m;(*r).data.x+=weighted;(*r).data.z+=m;if(x*(*r).data.x<weighted){(*r).sample=c;(*r).data.y=t;}}\n@compute @workgroup_size(64)fn main(@builtin(global_invocation_id)id:vec3<u32>){let pixel=id.x;if(pixel>=settings.dimensions.z){return;}let surface=surfaces[pixel];var r:Reservoir;r.data=vec4<f32>(0);r.sample.valid=0u;if(surface.positionValid.w<=0.0){initial[pixel]=r;return;}var state=hash(pixel+settings.dimensions.w*747796405u);for(var i=0u;i<settings.reuse.x;i++){let c=candidates[pixel*settings.reuse.x+i];let t=target(c,surface);update(&r,c,t,t/max(c.pdf.x,1e-20),1.0,rnd(&state));}if(settings.reuse.y>0u){let oldIndex=reprojection[pixel];if(oldIndex<settings.dimensions.z){let old=previous[oldIndex];let oldSurface=surfaces[oldIndex];let positionError=distance(surface.positionValid.xyz,oldSurface.positionValid.xyz);let normalMatch=dot(surface.normalRoughness.xyz,oldSurface.normalRoughness.xyz);if(old.sample.valid>0u&&old.data.w<settings.thresholds.w&&positionError<=settings.thresholds.x&&normalMatch>=settings.thresholds.y){let t=target(old.sample,surface);let count=min(old.data.z,settings.thresholds.z);let weight=old.data.x*t/max(old.data.y,1e-20)/max(count,1.0);update(&r,old.sample,t,weight,count,rnd(&state));r.data.w=old.data.w+1.0;}}}initial[pixel]=r;}";
export const restirDirectSpatialWGSL: "\nstruct Candidate{kind:u32,index:u32,source:u32,valid:u32,pdf:vec4<f32>,positionRadius:vec4<f32>,normalArea:vec4<f32>,emissionPower:vec4<f32>};struct Surface{positionValid:vec4<f32>,normalRoughness:vec4<f32>,albedoMetalness:vec4<f32>};struct Reservoir{sample:Candidate,data:vec4<f32>};struct Settings{dimensions:vec4<u32>,reuse:vec4<u32>,thresholds:vec4<f32>};@group(0)@binding(0)var<storage,read>input:array<Reservoir>;@group(0)@binding(1)var<storage,read>surfaces:array<Surface>;@group(0)@binding(2)var<storage,read_write>output:array<Reservoir>;@group(0)@binding(3)var<storage,read_write>radiance:array<vec4<f32>>;@group(0)@binding(4)var<uniform>settings:Settings;\nfn hash(v:u32)->u32{var x=v;x=((x>>16u)^x)*0x45d9f3bu;x=((x>>16u)^x)*0x45d9f3bu;return(x>>16u)^x;}fn target(c:Candidate,s:Surface)->f32{let d=c.positionRadius.xyz-s.positionValid.xyz;let d2=max(dot(d,d),1e-6);return max(0.0,dot(s.normalRoughness.xyz,normalize(d)))*dot(max(c.emissionPower.xyz,vec3<f32>(0)),vec3<f32>(.2126,.7152,.0722))/select(1.0,d2,c.kind==1u);}fn update(r:ptr<function,Reservoir>,c:Candidate,t:f32,w:f32,m:f32,x:f32){if(!(t>0.0)||!(w>0.0)||!(m>0.0)){return;}let q=w*m;(*r).data.x+=q;(*r).data.z+=m;if(x*(*r).data.x<q){(*r).sample=c;(*r).data.y=t;}}\n@compute @workgroup_size(64)fn main(@builtin(global_invocation_id)id:vec3<u32>){let p=id.x;if(p>=settings.dimensions.z){return;}let s=surfaces[p];var r=input[p];var seed=hash(p+settings.dimensions.w*1597334677u);let x=p%settings.dimensions.x;let y=p/settings.dimensions.x;for(var i=0u;i<settings.reuse.z;i++){seed=hash(seed);let dx=i32(seed%5u)-2;seed=hash(seed);let dy=i32(seed%5u)-2;let nx=u32(clamp(i32(x)+dx,0,i32(settings.dimensions.x)-1));let ny=u32(clamp(i32(y)+dy,0,i32(settings.dimensions.y)-1));let n=ny*settings.dimensions.x+nx;let ns=surfaces[n];if(distance(s.positionValid.xyz,ns.positionValid.xyz)>settings.thresholds.x||dot(s.normalRoughness.xyz,ns.normalRoughness.xyz)<settings.thresholds.y){continue;}let source=input[n];if(source.sample.valid==0u){continue;}let t=target(source.sample,s);let count=min(source.data.z,settings.thresholds.z);let w=source.data.x*t/max(source.data.y,1e-20)/max(count,1.0);update(&r,source.sample,t,w,count,f32(hash(seed))/4294967296.0);}output[p]=r;if(r.sample.valid==0u||r.data.y<=0.0){radiance[p]=vec4<f32>(0);return;}let d=normalize(r.sample.positionRadius.xyz-s.positionValid.xyz);let cosine=max(0.0,dot(s.normalRoughness.xyz,d));let normalization=r.data.x/max(r.data.z*r.data.y,1e-20);radiance[p]=vec4<f32>(s.albedoMetalness.xyz*r.sample.emissionPower.xyz*cosine*normalization,1.0);}";
