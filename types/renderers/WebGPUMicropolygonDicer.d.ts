export class WebGPUMicropolygonDicer {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    patchCapacity: number;
    edgeCapacity: number;
    vertexCapacity: number;
    indexCapacity: number;
    maxLevel: number;
    pixelSize: number;
    relaxationPasses: number;
    patchCount: number;
    buffers: {};
    pipelines: {};
    sampler: any;
    stats: {
        frames: number;
        uploads: number;
        uploadedBytes: number;
        clearDispatches: number;
        edgeDispatches: number;
        relaxDispatches: number;
        diceDispatches: number;
    };
    usage(): any;
    createBuffers(): void;
    uploadPatches(patches: any): this;
    ensurePipelines(): void;
    uniform(camera: any, width: any, height: any, options: any): ArrayBuffer;
    encode(encoder: any, inputs: any, camera: any, options?: {}): this;
    bindings(): {
        vertices: any;
        indices: any;
        counters: any;
        vertexCapacity: number;
        indexCapacity: number;
        vertexStride: number;
        indexFormat: string;
    };
    report(): {
        backend: string;
        patches: number;
        maxLevel: number;
        pixelSize: number;
        relaxationPasses: number;
        capacities: {
            patches: number;
            edges: number;
            vertices: number;
            indices: number;
        };
        stats: {
            frames: number;
            uploads: number;
            uploadedBytes: number;
            clearDispatches: number;
            edgeDispatches: number;
            relaxDispatches: number;
            diceDispatches: number;
        };
    };
    dispose(): this;
}
export const micropolygonEdgeWGSL: "\nstruct Patch { p0:vec4<f32>,p1:vec4<f32>,p2:vec4<f32>,n0:vec4<f32>,n1:vec4<f32>,n2:vec4<f32>,uv0:vec4<f32>,uv1:vec4<f32>,uv2:vec4<f32>,metadata:vec4<f32>,edges:vec4<u32> };struct Uniforms { viewProjection:mat4x4<f32>, dimensions:vec4<u32>, settings:vec4<f32> };@group(0) @binding(0) var<storage,read> patches:array<Patch>;@group(0) @binding(1) var<storage,read_write> edgeLevels:array<atomic<u32>>;@group(0) @binding(2) var<uniform> uniforms:Uniforms;fn screen(position:vec3<f32>)->vec2<f32>{let clip=uniforms.viewProjection*vec4<f32>(position,1);let ndc=clip.xy/max(abs(clip.w),1e-8);return(ndc*.5+.5)*uniforms.settings.xy;}@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3<u32>){if(id.x>=uniforms.dimensions.x){return;}let patch=patches[id.x];let a=screen(patch.p0.xyz);let b=screen(patch.p1.xyz);let c=screen(patch.p2.xyz);let edge=max(length(a-b),max(length(b-c),length(c-a)));let required=max(1.0,max(edge/uniforms.settings.z,patch.metadata.x/uniforms.settings.z));let level=min(uniforms.dimensions.z,u32(ceil(log2(required))));for(var i=0u;i<3u;i++){let edgeId=patch.edges[i];if(edgeId<uniforms.dimensions.y){atomicMax(&edgeLevels[edgeId],level);}}}";
export const micropolygonRelaxWGSL: "\nstruct Patch { p0:vec4<f32>,p1:vec4<f32>,p2:vec4<f32>,n0:vec4<f32>,n1:vec4<f32>,n2:vec4<f32>,uv0:vec4<f32>,uv1:vec4<f32>,uv2:vec4<f32>,metadata:vec4<f32>,edges:vec4<u32> };struct Uniforms { viewProjection:mat4x4<f32>, dimensions:vec4<u32>, settings:vec4<f32> };@group(0) @binding(0) var<storage,read> patches:array<Patch>;@group(0) @binding(1) var<storage,read_write> edgeLevels:array<atomic<u32>>;@group(0) @binding(2) var<uniform> uniforms:Uniforms;@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3<u32>){if(id.x>=uniforms.dimensions.x){return;}let edges=patches[id.x].edges;let level=max(atomicLoad(&edgeLevels[edges.x]),max(atomicLoad(&edgeLevels[edges.y]),atomicLoad(&edgeLevels[edges.z])));atomicMax(&edgeLevels[edges.x],level);atomicMax(&edgeLevels[edges.y],level);atomicMax(&edgeLevels[edges.z],level);}";
export const micropolygonDiceWGSL: "\nstruct Patch { p0:vec4<f32>,p1:vec4<f32>,p2:vec4<f32>,n0:vec4<f32>,n1:vec4<f32>,n2:vec4<f32>,uv0:vec4<f32>,uv1:vec4<f32>,uv2:vec4<f32>,metadata:vec4<f32>,edges:vec4<u32> };struct Vertex { position:vec4<f32>,normal:vec4<f32>,uvBary:vec4<f32> };struct Counters { vertices:atomic<u32>,indices:atomic<u32>,overflows:atomic<u32>,patches:atomic<u32> };struct Uniforms { viewProjection:mat4x4<f32>, dimensions:vec4<u32>, settings:vec4<f32> };@group(0) @binding(0) var<storage,read> patches:array<Patch>;@group(0) @binding(1) var<storage,read_write> edgeLevels:array<atomic<u32>>;@group(0) @binding(2) var<storage,read_write> vertices:array<Vertex>;@group(0) @binding(3) var<storage,read_write> indices:array<u32>;@group(0) @binding(4) var<storage,read_write> counters:Counters;@group(0) @binding(5) var displacementTexture:texture_2d<f32>;@group(0) @binding(6) var displacementSampler:sampler;@group(0) @binding(7) var<uniform> uniforms:Uniforms;fn localIndex(i:u32,j:u32,segments:u32)->u32{return j*(2u*segments+3u-j)/2u+i;}fn reserve(counter:ptr<storage,atomic<u32>,read_write>,count:u32,capacity:u32)->u32{loop{let current=atomicLoad(counter);if(current+count>capacity){return 0xffffffffu;}let result=atomicCompareExchangeWeak(counter,current,current+count);if(result.exchanged){return current;}}}@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3<u32>){if(id.x>=uniforms.dimensions.x){return;}let patch=patches[id.x];let level=max(atomicLoad(&edgeLevels[patch.edges.x]),max(atomicLoad(&edgeLevels[patch.edges.y]),atomicLoad(&edgeLevels[patch.edges.z])));let segments=1u<<level;let vertexCount=(segments+1u)*(segments+2u)/2u;let indexCount=segments*segments*3u;let vertexBase=reserve(&counters.vertices,vertexCount,uniforms.dimensions.w);if(vertexBase==0xffffffffu){atomicAdd(&counters.overflows,1u);return;}let indexBase=reserve(&counters.indices,indexCount,u32(uniforms.settings.w));if(indexBase==0xffffffffu){atomicAdd(&counters.overflows,1u);return;}for(var j=0u;j<=segments;j++){for(var i=0u;i<=segments-j;i++){let b=vec3<f32>(1.0-f32(i+j)/f32(segments),f32(i)/f32(segments),f32(j)/f32(segments));let position=patch.p0.xyz*b.x+patch.p1.xyz*b.y+patch.p2.xyz*b.z;let normal=normalize(patch.n0.xyz*b.x+patch.n1.xyz*b.y+patch.n2.xyz*b.z);let uv=patch.uv0.xy*b.x+patch.uv1.xy*b.y+patch.uv2.xy*b.z;let height=textureSampleLevel(displacementTexture,displacementSampler,uv,0.0).r*patch.metadata.y;let destination=vertexBase+localIndex(i,j,segments);vertices[destination].position=vec4<f32>(position+normal*height,1);vertices[destination].normal=vec4<f32>(normal,0);vertices[destination].uvBary=vec4<f32>(uv,b.xy);}}var cursor=indexBase;for(var row=0u;row<segments;row++){for(var column=0u;column<segments-row;column++){let a=vertexBase+localIndex(column,row,segments);let b=vertexBase+localIndex(column+1u,row,segments);let c=vertexBase+localIndex(column,row+1u,segments);indices[cursor]=a;indices[cursor+1u]=b;indices[cursor+2u]=c;cursor+=3u;if(column+row<segments-1u){let d=vertexBase+localIndex(column+1u,row+1u,segments);indices[cursor]=b;indices[cursor+1u]=d;indices[cursor+2u]=c;cursor+=3u;}}}atomicAdd(&counters.patches,1u);}";
