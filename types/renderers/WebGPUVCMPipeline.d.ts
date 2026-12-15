export class WebGPUVCMPipeline {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    connector: WebGPUVCMVertexConnector;
    merger: WebGPUVCMVertexMerger;
    capacity: number;
    buffers: {};
    pipeline: any;
    stats: {
        iterations: number;
        lightVertices: number;
        cameraVertices: number;
        resizes: number;
    };
    usage(): any;
    allocate(): void;
    ensure(count: any): void;
    encode(encoder: any, lightVertices: any, cameraVertices: any, options?: {}): {
        buffer: any;
        count: any;
        stride: number;
        radius: any;
    };
    bindings(): {
        radiance: any;
        count: number;
        stride: number;
    };
    report(): {
        backend: string;
        connector: {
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
        merger: {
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
        stats: {
            iterations: number;
            lightVertices: number;
            cameraVertices: number;
            resizes: number;
        };
    };
    dispose(): this;
}
export const vcmCompositeWGSL: "struct Settings{count:u32,pad0:u32,pad1:u32,pad2:u32};@group(0)@binding(0)var<storage,read>connections:array<vec4<f32>>;@group(0)@binding(1)var<storage,read>merges:array<vec4<f32>>;@group(0)@binding(2)var<storage,read_write>output:array<vec4<f32>>;@group(0)@binding(3)var<uniform>settings:Settings;@compute @workgroup_size(64)fn main(@builtin(global_invocation_id)id:vec3<u32>){if(id.x>=settings.count){return;}let a=connections[id.x];let b=merges[id.x];output[id.x]=vec4<f32>(a.xyz+b.xyz,a.w+b.w);}";
import { WebGPUVCMVertexConnector } from "./WebGPUVCMVertexConnector.js";
import { WebGPUVCMVertexMerger } from "./WebGPUVCMVertexMerger.js";
