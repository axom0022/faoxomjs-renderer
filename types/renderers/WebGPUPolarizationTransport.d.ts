export class WebGPUPolarizationTransport {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    capacity: number;
    buffers: {};
    stage: any;
    stats: {
        stateUploads: number;
        eventUploads: number;
        uploadedBytes: number;
        attachments: number;
    };
    usage(): any;
    createBuffers(): void;
    uploadStates(states: any, offset?: number): this;
    uploadEvents(events: any, offset?: number): this;
    attach(wavefront: any, options?: {}): this;
    bindings(): {
        states: any;
        events: any;
        capacity: number;
        stateStride: number;
        eventStride: number;
    };
    report(): {
        backend: string;
        capacity: number;
        attachedStage: any;
        events: {
            reflection: number;
            polarizer: number;
            diffuse: number;
            retarder: number;
        };
        stats: {
            stateUploads: number;
            eventUploads: number;
            uploadedBytes: number;
            attachments: number;
        };
    };
    dispose(): this;
}
export const polarizationWavefrontStageWGSL: "\nstruct PolarizationState { stokes:vec4<f32>, basis:vec4<f32> };struct PolarizationEvent { normalDispersion:vec4<f32>, directionEta:vec4<f32>, parameters:vec4<f32> };@group(1) @binding(0) var<storage,read_write> polarizationStates:array<PolarizationState>;@group(1) @binding(1) var<storage,read> polarizationEvents:array<PolarizationEvent>;\nfn rotateStokes(stokes:vec4<f32>,angle:f32)->vec4<f32>{let c=cos(2.0*angle);let s=sin(2.0*angle);return vec4<f32>(stokes.x,c*stokes.y+s*stokes.z,-s*stokes.y+c*stokes.z,stokes.w);}fn physicalStokes(stokes:vec4<f32>)->vec4<f32>{let intensity=max(0.0,stokes.x);let magnitude=length(stokes.yzw);let scale=select(1.0,intensity/max(magnitude,1e-20),magnitude>intensity);return vec4<f32>(intensity,stokes.yzw*scale);}\nfn dielectric(stokes:vec4<f32>,cosine:f32,etaI:f32,etaT:f32)->vec4<f32>{let ratio=etaI/etaT;let sinT2=ratio*ratio*max(0.0,1.0-cosine*cosine);if(sinT2>=1.0){let root=sqrt(max(0.0,sinT2-1.0));let phaseS=2.0*atan2(root,max(cosine,1e-6));let phaseP=2.0*atan2((etaT*etaT)/(etaI*etaI)*root,max(cosine,1e-6));let delta=phaseP-phaseS;return vec4<f32>(stokes.x,stokes.y,cos(delta)*stokes.z+sin(delta)*stokes.w,-sin(delta)*stokes.z+cos(delta)*stokes.w);}let cosT=sqrt(max(0.0,1.0-sinT2));let rs=(etaI*cosine-etaT*cosT)/(etaI*cosine+etaT*cosT);let rp=(etaT*cosine-etaI*cosT)/(etaT*cosine+etaI*cosT);let Rs=rs*rs;let Rp=rp*rp;let a=.5*(Rs+Rp);let b=.5*(Rs-Rp);let c=rs*rp;return vec4<f32>(a*stokes.x+b*stokes.y,b*stokes.x+a*stokes.y,c*stokes.z,c*stokes.w);}\nfn linearPolarizer(stokes:vec4<f32>,transmission:f32)->vec4<f32>{return transmission*.5*vec4<f32>(stokes.x+stokes.y,stokes.x+stokes.y,0,0);}fn retarder(stokes:vec4<f32>,retardance:f32)->vec4<f32>{let c=cos(retardance);let s=sin(retardance);return vec4<f32>(stokes.x,stokes.y,c*stokes.z+s*stokes.w,-s*stokes.z+c*stokes.w);}\n@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) invocation:vec3<u32>){let count=atomicLoad(&inputQueue.count);if(invocation.x>=count){return;}let path=invocationPath(invocation.x);var state=polarizationStates[path];let event=polarizationEvents[path];let eventType=u32(event.parameters.x);let reference=event.parameters.z-state.basis.x;var stokes=rotateStokes(state.stokes,reference);if(eventType==0u){let direction=normalize(event.directionEta.xyz);let normal=normalize(event.normalDispersion.xyz);let cosine=clamp(abs(dot(direction,normal)),0.0,1.0);let etaT=max(1.0,event.parameters.y+event.normalDispersion.w*(550.0-state.basis.w)/170.0);stokes=dielectric(stokes,cosine,max(1e-4,event.directionEta.w),etaT);}else if(eventType==1u){stokes=linearPolarizer(stokes,event.parameters.w);}else if(eventType==2u){stokes=vec4<f32>(stokes.x*event.parameters.w,0,0,0);}else if(eventType==3u){stokes=retarder(stokes,event.parameters.y)*event.parameters.w;}stokes=rotateStokes(stokes,-reference);state.stokes=physicalStokes(stokes);state.basis.x=event.parameters.z;polarizationStates[path]=state;enqueue(&outputA,path);}";
