export class WebGPUParticipatingMedia {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    capacity: number;
    maximumSteps: number;
    buffers: {};
    volume: any;
    stage: any;
    stats: {
        stateUploads: number;
        uploadedBytes: number;
        volumeChanges: number;
        attachments: number;
        telemetryResets: number;
    };
    usage(): any;
    createBuffers(): void;
    uploadStates(states: any, offset?: number): this;
    setVolume(options: any): this;
    resetTelemetry(): this;
    attach(wavefront: any, options?: {}): this;
    sampler: any;
    bindings(): {
        states: any;
        events: any;
        telemetry: any;
        capacity: number;
        stateStride: number;
        eventStride: number;
    };
    report(): {
        backend: string;
        capacity: number;
        maximumSteps: number;
        volume: {
            minimum: any;
            maximum: any;
            sigmaA: any;
            sigmaS: any;
            majorant: any;
            anisotropy: any;
        };
        attachedStage: any;
        stats: {
            stateUploads: number;
            uploadedBytes: number;
            volumeChanges: number;
            attachments: number;
            telemetryResets: number;
        };
    };
    dispose(): this;
}
export const volumeWavefrontStageWGSL: "\nstruct VolumePathState { originDistance:vec4<f32>, directionWavelength:vec4<f32>, throughput:vec4<f32>, randomFlags:vec4<u32> };struct VolumeEvent { positionDistance:vec4<f32>, directionType:vec4<f32>, throughputAlbedo:vec4<f32>, phaseEmission:vec4<f32> };struct VolumeParameters { minimum:vec4<f32>, maximum:vec4<f32>, coefficients:vec4<f32>, settings:vec4<u32>, emission:vec4<f32> };struct VolumeTelemetry { scatter:atomic<u32>, absorb:atomic<u32>, nulls:atomic<u32>, escapes:atomic<u32>, stepLimits:atomic<u32>, padding0:u32, padding1:u32, padding2:u32 };\n@group(1) @binding(0) var<storage,read_write> volumePaths:array<VolumePathState>;@group(1) @binding(1) var<storage,read_write> volumeEvents:array<VolumeEvent>;@group(1) @binding(2) var densityTexture:texture_3d<f32>;@group(1) @binding(3) var densitySampler:sampler;@group(1) @binding(4) var<uniform> volume:VolumeParameters;@group(1) @binding(5) var<storage,read_write> volumeTelemetry:VolumeTelemetry;\nfn volumeHash(value:u32)->u32{var x=value;x=((x>>16u)^x)*0x45d9f3bu;x=((x>>16u)^x)*0x45d9f3bu;return(x>>16u)^x;}fn volumeRandom(state:ptr<function,u32>)->f32{(*state)=volumeHash((*state)+0x9e3779b9u);return f32(*state)/4294967296.0;}\nfn intersectVolume(origin:vec3<f32>,direction:vec3<f32>)->vec2<f32>{let inverse=1.0/direction;let first=(volume.minimum.xyz-origin)*inverse;let second=(volume.maximum.xyz-origin)*inverse;let near=max(max(min(first.x,second.x),min(first.y,second.y)),min(first.z,second.z));let far=min(min(max(first.x,second.x),max(first.y,second.y)),max(first.z,second.z));return vec2<f32>(max(0.0,near),far);}fn sampleHG(outgoing:vec3<f32>,g:f32,a:f32,b:f32)->vec3<f32>{var cosine=1.0-2.0*a;if(abs(g)>1e-3){let ratio=(1.0-g*g)/(1.0-g+2.0*g*a);cosine=clamp((1.0+g*g-ratio*ratio)/(2.0*g),-1.0,1.0);}let sine=sqrt(max(0.0,1.0-cosine*cosine));let phi=6.28318530718*b;let helper=select(vec3<f32>(1,0,0),vec3<f32>(0,1,0),abs(outgoing.x)>.9);let tangent=normalize(cross(helper,outgoing));let bitangent=cross(outgoing,tangent);return normalize(tangent*cos(phi)*sine+bitangent*sin(phi)*sine+outgoing*cosine);}\n@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) invocation:vec3<u32>){let queueCount=atomicLoad(&inputQueue.count);if(invocation.x>=queueCount){return;}let pathIndex=invocationPath(invocation.x);var state=volumePaths[pathIndex];var randomState=state.randomFlags.x;let origin=state.originDistance.xyz;let direction=normalize(state.directionWavelength.xyz);let interval=intersectVolume(origin,direction);let limit=min(interval.y,state.originDistance.w);if(interval.y<=interval.x||limit<=interval.x||!(volume.coefficients.w>0.0)){volumeEvents[pathIndex]=VolumeEvent(vec4<f32>(origin+direction*state.originDistance.w,state.originDistance.w),vec4<f32>(direction,0),state.throughput,vec4<f32>(volume.emission.xyz,0));enqueue(&outputB,pathIndex);atomicAdd(&volumeTelemetry.escapes,1u);return;}var distance=interval.x;for(var step=0u;step<volume.settings.x;step++){distance+=-log(max(1e-12,1.0-volumeRandom(&randomState)))/volume.coefficients.w;if(distance>=limit){state.randomFlags.x=randomState;volumePaths[pathIndex]=state;volumeEvents[pathIndex]=VolumeEvent(vec4<f32>(origin+direction*limit,limit),vec4<f32>(direction,0),state.throughput,vec4<f32>(volume.emission.xyz,0));enqueue(&outputB,pathIndex);atomicAdd(&volumeTelemetry.escapes,1u);return;}let position=origin+direction*distance;let uv=(position-volume.minimum.xyz)/(volume.maximum.xyz-volume.minimum.xyz);let density=max(0.0,textureSampleLevel(densityTexture,densitySampler,uv,0.0).r)*volume.minimum.w;let extinction=density*(volume.coefficients.x+volume.coefficients.y);if(volumeRandom(&randomState)<extinction/volume.coefficients.w){let albedo=select(0.0,volume.coefficients.y/(volume.coefficients.x+volume.coefficients.y),volume.coefficients.x+volume.coefficients.y>0.0);if(volumeRandom(&randomState)<albedo){let scattered=sampleHG(-direction,clamp(volume.coefficients.z,-.999,.999),volumeRandom(&randomState),volumeRandom(&randomState));state.originDistance=vec4<f32>(position,state.originDistance.w-distance);state.directionWavelength=vec4<f32>(scattered,state.directionWavelength.w);state.randomFlags.x=randomState;volumePaths[pathIndex]=state;volumeEvents[pathIndex]=VolumeEvent(vec4<f32>(position,distance),vec4<f32>(scattered,1),state.throughput,vec4<f32>(volume.emission.xyz,albedo));enqueue(&outputA,pathIndex);atomicAdd(&volumeTelemetry.scatter,1u);}else{volumeEvents[pathIndex]=VolumeEvent(vec4<f32>(position,distance),vec4<f32>(direction,2),state.throughput,vec4<f32>(volume.emission.xyz,albedo));atomicAdd(&volumeTelemetry.absorb,1u);}return;}atomicAdd(&volumeTelemetry.nulls,1u);}state.originDistance=vec4<f32>(origin+direction*distance,max(0.0,state.originDistance.w-distance));state.randomFlags.x=randomState;volumePaths[pathIndex]=state;volumeEvents[pathIndex]=VolumeEvent(vec4<f32>(state.originDistance.xyz,distance),vec4<f32>(direction,3),state.throughput,vec4<f32>(volume.emission.xyz,0));enqueue(&outputA,pathIndex);atomicAdd(&volumeTelemetry.stepLimits,1u);}";
