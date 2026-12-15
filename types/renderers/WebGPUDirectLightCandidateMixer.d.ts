export class WebGPUDirectLightCandidateMixer {
    constructor(deviceOrRenderer: any, lightTreeSampler: any, emissiveSampler: any, options?: {});
    device: any;
    lightTreeSampler: any;
    emissiveSampler: any;
    capacity: number;
    maximumDepth: number;
    minimumDistance: number;
    frame: number;
    buffers: {};
    pipeline: any;
    stats: {
        dispatches: number;
        candidates: number;
        resizes: number;
    };
    usage(): any;
    create(name: any, size: any, usage: any): void;
    createBuffers(): void;
    ensureCapacity(count: any): void;
    ensurePipeline(): any;
    settings(count: any, frame: any): ArrayBuffer;
    encode(encoder: any, points: any, options?: {}): {
        buffer: any;
        count: any;
        stride: number;
    };
    bindings(): {
        points: any;
        candidates: any;
        settings: any;
        capacity: number;
        candidateStride: number;
    };
    report(): {
        backend: string;
        capacity: number;
        maximumDepth: number;
        stats: {
            dispatches: number;
            candidates: number;
            resizes: number;
        };
    };
    dispose(): this;
}
export const directLightCandidateWGSL: "\nstruct TreeNode{minimumPower:vec4<f32>,maximum:vec4<f32>,data:vec4<u32>};struct AnalyticLight{positionRadius:vec4<f32>,colorPower:vec4<f32>};struct EmissiveTriangle{a:vec4<f32>,b:vec4<f32>,cArea:vec4<f32>,emissionPower:vec4<f32>,padding:vec4<f32>};struct Settings{counts:vec4<u32>,values:vec4<f32>,sequence:vec4<u32>};struct Candidate{kind:u32,index:u32,source:u32,valid:u32,pdf:vec4<f32>,positionRadius:vec4<f32>,normalArea:vec4<f32>,emissionPower:vec4<f32>};\n@group(0) @binding(0)var<storage,read>nodes:array<TreeNode>;@group(0) @binding(1)var<storage,read>order:array<u32>;@group(0) @binding(2)var<storage,read>lights:array<AnalyticLight>;@group(0) @binding(3)var<storage,read>triangles:array<EmissiveTriangle>;@group(0) @binding(4)var<storage,read>aliasProbability:array<f32>;@group(0) @binding(5)var<storage,read>aliases:array<u32>;@group(0) @binding(6)var<storage,read>sources:array<u32>;@group(0) @binding(7)var<storage,read>shadingPoints:array<vec4<f32>>;@group(0) @binding(8)var<storage,read_write>candidates:array<Candidate>;@group(0) @binding(9)var<uniform>settings:Settings;\nfn hash(v:u32)->u32{var x=v;x=((x>>16u)^x)*0x45d9f3bu;x=((x>>16u)^x)*0x45d9f3bu;return(x>>16u)^x;}fn random(state:ptr<function,u32>)->f32{(*state)=hash((*state)+0x9e3779b9u);return f32(*state)/4294967296.0;}fn boxDistance2(p:vec3<f32>,a:vec3<f32>,b:vec3<f32>)->f32{let d=max(max(a-p,p-b),vec3<f32>(0));return dot(d,d);}fn bound(n:TreeNode,p:vec3<f32>)->f32{return n.minimumPower.w/max(settings.values.z*settings.values.z,boxDistance2(p,n.minimumPower.xyz,n.maximum.xyz));}\nfn analytic(point:vec3<f32>,state:ptr<function,u32>,mixture:f32)->Candidate{var nodeIndex=0u;var pdf=mixture;var lastBound=0.0;for(var depth=0u;depth<settings.sequence.y;depth++){let node=nodes[nodeIndex];lastBound=bound(node,point);if(node.data.w>0u){var total=0.0;for(var o=0u;o<node.data.w;o++){let light=lights[order[node.data.z+o]];let r=light.positionRadius.w;total+=light.colorPower.w/max(settings.values.z*settings.values.z,boxDistance2(point,light.positionRadius.xyz-vec3<f32>(r),light.positionRadius.xyz+vec3<f32>(r)));}var threshold=random(state)*total;var selected=order[node.data.z];var weight=0.0;for(var o=0u;o<node.data.w;o++){let i=order[node.data.z+o];let light=lights[i];let r=light.positionRadius.w;let w=light.colorPower.w/max(settings.values.z*settings.values.z,boxDistance2(point,light.positionRadius.xyz-vec3<f32>(r),light.positionRadius.xyz+vec3<f32>(r)));if(threshold<w||o+1u==node.data.w){selected=i;weight=w;break;}threshold-=w;}var conditional=1.0/f32(node.data.w);if(total>0.0){conditional=weight/total;}pdf*=conditional;let light=lights[selected];return Candidate(1u,selected,selected,1u,vec4<f32>(pdf,conditional,mixture,lastBound),light.positionRadius,vec4<f32>(0),light.colorPower);}let left=nodes[node.data.x];let right=nodes[node.data.y];let lb=bound(left,point);let rb=bound(right,point);let total=lb+rb;var probability=.5;if(total>0.0){probability=lb/total;}if(random(state)<probability){nodeIndex=node.data.x;pdf*=probability;}else{nodeIndex=node.data.y;pdf*=1.0-probability;}}return Candidate(0u,0u,0u,0u,vec4<f32>(0),vec4<f32>(0),vec4<f32>(0),vec4<f32>(0));}\nfn emissive(state:ptr<function,u32>,mixture:f32)->Candidate{let count=settings.counts.z;let column=min(count-1u,u32(random(state)*f32(count)));let selected=select(aliases[column],column,random(state)<aliasProbability[column]);let t=triangles[selected];let root=sqrt(random(state));let split=random(state);let bary=vec3<f32>(1.0-root,root*(1.0-split),root*split);let position=t.a.xyz*bary.x+t.b.xyz*bary.y+t.cArea.xyz*bary.z;let normal=normalize(cross(t.b.xyz-t.a.xyz,t.cArea.xyz-t.a.xyz));let selection=t.emissionPower.w/max(settings.values.y,1e-20);let area=selection/max(t.cArea.w,1e-20);return Candidate(2u,selected,sources[selected],1u,vec4<f32>(mixture*area,area,selection,mixture),vec4<f32>(position,bary.z),vec4<f32>(normal,t.cArea.w),t.emissionPower);}\n@compute @workgroup_size(64)fn main(@builtin(global_invocation_id)id:vec3<u32>){if(id.x>=settings.counts.w){return;}var state=hash(id.x+settings.sequence.x*747796405u+u32(shadingPoints[id.x].w*4294967295.0));let analyticMix=settings.values.x;let point=shadingPoints[id.x].xyz;if(settings.counts.y==0u){candidates[id.x]=emissive(&state,1.0);}else if(settings.counts.z==0u){candidates[id.x]=analytic(point,&state,1.0);}else if(random(&state)<analyticMix){candidates[id.x]=analytic(point,&state,analyticMix);}else{candidates[id.x]=emissive(&state,1.0-analyticMix);}}";
