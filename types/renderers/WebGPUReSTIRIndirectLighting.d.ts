export class WebGPUReSTIRIndirectLighting {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    width: number;
    height: number;
    spatialSamples: number;
    maxHistory: number;
    maxAge: number;
    frame: number;
    historyIndex: number;
    historyValid: boolean;
    buffers: {};
    textures: {};
    candidatePipeline: any;
    spatialPipeline: any;
    previousInverse: Matrix4;
    stats: {
        frames: number;
        candidateDispatches: number;
        spatialDispatches: number;
        pixels: number;
        resizes: number;
        resets: number;
    };
    usage(): {
        B: any;
        T: any;
    };
    resize(width: any, height: any): this;
    outputTexture: any;
    outputView: any;
    historyRead(): any;
    historyWrite(): any;
    depthRead(): any;
    depthWrite(): any;
    ensurePipelines(): void;
    encode(encoder: any, inputs: any, camera: any, options?: {}): this;
    reset(): this;
    bindings(): {
        output: any;
        view: any;
        width: number;
        height: number;
        format: string;
    };
    report(): {
        backend: string;
        width: number;
        height: number;
        historyValid: boolean;
        spatialSamples: number;
        maxHistory: number;
        stats: {
            frames: number;
            candidateDispatches: number;
            spatialDispatches: number;
            pixels: number;
            resizes: number;
            resets: number;
        };
    };
    dispose(): this;
}
export const restirIndirectCandidateWGSL: "\nstruct Uniforms { currentInverse:mat4x4<f32>, previousInverse:mat4x4<f32>, dimensions:vec4<u32>, settings:vec4<f32> };\nstruct Reservoir { secondaryPosition:vec4<f32>, secondaryNormal:vec4<f32>, radiancePdf:vec4<f32>, data:vec4<f32> };\n@group(0) @binding(0) var<uniform> uniforms:Uniforms;\n@group(0) @binding(1) var currentDepth:texture_depth_2d;\n@group(0) @binding(2) var currentNormal:texture_2d<f32>;\n@group(0) @binding(3) var velocityTexture:texture_2d<f32>;\n@group(0) @binding(4) var secondaryPositionTexture:texture_2d<f32>;\n@group(0) @binding(5) var secondaryNormalTexture:texture_2d<f32>;\n@group(0) @binding(6) var radianceTexture:texture_2d<f32>;\n@group(0) @binding(7) var proposalPdfTexture:texture_2d<f32>;\n@group(0) @binding(8) var<storage,read> previousReservoirs:array<Reservoir>;\n@group(0) @binding(9) var<storage,read_write> candidateReservoirs:array<Reservoir>;\n@group(0) @binding(10) var previousDepth:texture_2d<f32>;\n@group(0) @binding(11) var nextDepth:texture_storage_2d<r32float,write>;\nfn hash(value:u32)->u32{var x=value;x=((x>>16u)^x)*0x45d9f3bu;x=((x>>16u)^x)*0x45d9f3bu;return(x>>16u)^x;}\nfn random(state:ptr<function,u32>)->f32{(*state)=hash((*state)+0x9e3779b9u);return f32(*state)/4294967296.0;}\nfn worldPosition(pixel:vec2<u32>,depth:f32,inverse:mat4x4<f32>)->vec3<f32>{let uv=(vec2<f32>(pixel)+.5)/vec2<f32>(uniforms.dimensions.xy);let clip=vec4<f32>(uv.x*2.0-1.0,1.0-uv.y*2.0,depth,1.0);let world=inverse*clip;return world.xyz/world.w;}\nfn target(sample:Reservoir,primary:vec3<f32>,normal:vec3<f32>)->f32{let direction=normalize(sample.secondaryPosition.xyz-primary);let cosine=max(0.0,dot(normal,direction));return cosine*dot(max(sample.radiancePdf.xyz,vec3<f32>(0)),vec3<f32>(.2126,.7152,.0722));}\nfn update(reservoir:ptr<function,Reservoir>,sample:Reservoir,value:f32,weight:f32,count:f32,randomValue:f32){if(!(weight>0.0)||!(value>0.0)||!(count>0.0)){return;}let accepted=min(count,max(0.0,uniforms.settings.z-(*reservoir).data.z));if(!(accepted>0.0)){return;}let adjusted=weight*accepted/count;(*reservoir).data.x+=adjusted;(*reservoir).data.z+=accepted;if(randomValue*(*reservoir).data.x<adjusted){(*reservoir).secondaryPosition=sample.secondaryPosition;(*reservoir).secondaryNormal=sample.secondaryNormal;(*reservoir).radiancePdf=sample.radiancePdf;(*reservoir).data.y=value;}}\nfn jacobian(sample:Reservoir,sourcePrimary:vec3<f32>,destinationPrimary:vec3<f32>)->f32{let source=sample.secondaryPosition.xyz-sourcePrimary;let destination=sample.secondaryPosition.xyz-destinationPrimary;let sourceD=max(dot(source,source),1e-8);let destinationD=max(dot(destination,destination),1e-8);let sourceC=max(abs(dot(sample.secondaryNormal.xyz,-normalize(source))),1e-6);let destinationC=max(abs(dot(sample.secondaryNormal.xyz,-normalize(destination))),1e-6);return clamp(destinationC*sourceD/(sourceC*destinationD),0.0,1e4);}\n@compute @workgroup_size(8,8)\nfn main(@builtin(global_invocation_id) invocation:vec3<u32>){if(any(invocation.xy>=uniforms.dimensions.xy)){return;}let pixel=invocation.xy;let index=pixel.y*uniforms.dimensions.x+pixel.x;let depth=textureLoad(currentDepth,vec2<i32>(pixel),0);textureStore(nextDepth,vec2<i32>(pixel),vec4<f32>(depth));var reservoir=Reservoir(vec4<f32>(0),vec4<f32>(0),vec4<f32>(0),vec4<f32>(0));if(depth>=.999999){candidateReservoirs[index]=reservoir;return;}let primary=worldPosition(pixel,depth,uniforms.currentInverse);let normal=normalize(textureLoad(currentNormal,vec2<i32>(pixel),0).xyz*2.0-1.0);var seed=hash(index+uniforms.dimensions.z*7919u);let position=textureLoad(secondaryPositionTexture,vec2<i32>(pixel),0);let radiance=textureLoad(radianceTexture,vec2<i32>(pixel),0);let pdf=textureLoad(proposalPdfTexture,vec2<i32>(pixel),0).r;if(position.w>0.0&&pdf>0.0){var sample=Reservoir(position,vec4<f32>(normalize(textureLoad(secondaryNormalTexture,vec2<i32>(pixel),0).xyz*2.0-1.0),0),vec4<f32>(radiance.xyz,pdf),vec4<f32>(0));let value=target(sample,primary,normal);update(&reservoir,sample,value,value/pdf,1.0,random(&seed));}\n if(uniforms.settings.x>.5){let uv=(vec2<f32>(pixel)+.5)/vec2<f32>(uniforms.dimensions.xy);let previousUv=uv-textureLoad(velocityTexture,vec2<i32>(pixel),0).xy;if(all(previousUv>vec2<f32>(0))&&all(previousUv<vec2<f32>(1))){let previousPixel=min(vec2<u32>(previousUv*vec2<f32>(uniforms.dimensions.xy)),uniforms.dimensions.xy-vec2<u32>(1u));let previousIndex=previousPixel.y*uniforms.dimensions.x+previousPixel.x;let old=previousReservoirs[previousIndex];let oldDepth=textureLoad(previousDepth,vec2<i32>(previousPixel),0).r;if(old.data.z>0.0&&old.data.w<uniforms.settings.w&&abs(oldDepth-depth)<.03){let oldPrimary=worldPosition(previousPixel,oldDepth,uniforms.previousInverse);let value=target(old,primary,normal);let weight=old.data.x*value/max(old.data.y,1e-8)*jacobian(old,oldPrimary,primary);update(&reservoir,old,value,weight,old.data.z,random(&seed));reservoir.data.w=old.data.w+1.0;}}}candidateReservoirs[index]=reservoir;}";
export const restirIndirectSpatialWGSL: "\nstruct Uniforms { currentInverse:mat4x4<f32>, previousInverse:mat4x4<f32>, dimensions:vec4<u32>, settings:vec4<f32> };\nstruct Reservoir { secondaryPosition:vec4<f32>, secondaryNormal:vec4<f32>, radiancePdf:vec4<f32>, data:vec4<f32> };\n@group(0) @binding(0) var<uniform> uniforms:Uniforms;@group(0) @binding(1) var depthTexture:texture_depth_2d;@group(0) @binding(2) var normalTexture:texture_2d<f32>;@group(0) @binding(3) var visibilityTexture:texture_2d<f32>;@group(0) @binding(4) var<storage,read> candidates:array<Reservoir>;@group(0) @binding(5) var<storage,read_write> outputReservoirs:array<Reservoir>;@group(0) @binding(6) var outputTexture:texture_storage_2d<rgba16float,write>;\nfn hash(value:u32)->u32{var x=value;x=((x>>16u)^x)*0x45d9f3bu;x=((x>>16u)^x)*0x45d9f3bu;return(x>>16u)^x;}fn worldPosition(pixel:vec2<u32>,depth:f32)->vec3<f32>{let uv=(vec2<f32>(pixel)+.5)/vec2<f32>(uniforms.dimensions.xy);let clip=vec4<f32>(uv.x*2.0-1.0,1.0-uv.y*2.0,depth,1);let world=uniforms.currentInverse*clip;return world.xyz/world.w;}fn target(sample:Reservoir,primary:vec3<f32>,normal:vec3<f32>)->f32{return max(0.0,dot(normal,normalize(sample.secondaryPosition.xyz-primary)))*dot(max(sample.radiancePdf.xyz,vec3<f32>(0)),vec3<f32>(.2126,.7152,.0722));}\n@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) invocation:vec3<u32>){if(any(invocation.xy>=uniforms.dimensions.xy)){return;}let pixel=invocation.xy;let index=pixel.y*uniforms.dimensions.x+pixel.x;let depth=textureLoad(depthTexture,vec2<i32>(pixel),0);var reservoir=candidates[index];if(depth>=.999999||reservoir.data.z<=0.0){outputReservoirs[index]=reservoir;textureStore(outputTexture,vec2<i32>(pixel),vec4<f32>(0));return;}let primary=worldPosition(pixel,depth);let normal=normalize(textureLoad(normalTexture,vec2<i32>(pixel),0).xyz*2.0-1.0);var seed=hash(index+uniforms.dimensions.z*3571u);let samples=u32(uniforms.settings.y);for(var i=0u;i<samples;i++){seed=hash(seed);let ox=i32(seed%5u)-2;seed=hash(seed);let oy=i32(seed%5u)-2;let neighborPixel=vec2<u32>(clamp(vec2<i32>(pixel)+vec2<i32>(ox,oy),vec2<i32>(0),vec2<i32>(uniforms.dimensions.xy)-vec2<i32>(1)));let neighborDepth=textureLoad(depthTexture,vec2<i32>(neighborPixel),0);let neighborNormal=normalize(textureLoad(normalTexture,vec2<i32>(neighborPixel),0).xyz*2.0-1.0);if(abs(neighborDepth-depth)>.03||dot(normal,neighborNormal)<.8){continue;}let neighbor=candidates[neighborPixel.y*uniforms.dimensions.x+neighborPixel.x];if(neighbor.data.z<=0.0){continue;}let value=target(neighbor,primary,normal);let count=min(neighbor.data.z,max(0.0,uniforms.settings.z-reservoir.data.z));if(count<=0.0){continue;}let weight=neighbor.data.x*value/max(neighbor.data.y,1e-8)*count/neighbor.data.z;reservoir.data.x+=weight;reservoir.data.z+=count;if(f32(hash(seed))/4294967296.0*reservoir.data.x<weight){reservoir.secondaryPosition=neighbor.secondaryPosition;reservoir.secondaryNormal=neighbor.secondaryNormal;reservoir.radiancePdf=neighbor.radiancePdf;reservoir.data.y=value;}}\n let normalization=reservoir.data.x/max(reservoir.data.z*reservoir.data.y,1e-8);let visibility=textureLoad(visibilityTexture,vec2<i32>(pixel),0).r;textureStore(outputTexture,vec2<i32>(pixel),vec4<f32>(reservoir.radiancePdf.xyz*normalization*visibility,1));outputReservoirs[index]=reservoir;}";
import { Matrix4 } from "../runtime/index.js";
