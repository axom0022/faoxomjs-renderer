export class WebGPUWavefrontPipeline {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    capacity: number;
    pathWords: number;
    payloadWords: number;
    workgroupSize: number;
    maximumBounces: number;
    buffers: {};
    stages: any[];
    preparePipeline: any;
    roleParity: number;
    stats: {
        encodes: number;
        bounces: number;
        stageDispatches: number;
        prepareDispatches: number;
        pathUploads: number;
        uploadedBytes: number;
        resizes: number;
    };
    usage(): any;
    create(name: any, size: any, usage: any): any;
    createBuffers(): this;
    initializeQueue(buffer: any, count: any, indices?: any): this;
    resize(capacity: any): this;
    registerStage(name: any, definition: any): this;
    ensurePrepare(): any;
    resolveRole(role: any, parity: any): any;
    uploadPaths(words: any, count: any): this;
    prepare(encoder: any, input: any, outputA: any, outputB: any): void;
    dispatchStage(encoder: any, stage: any, parity: any, bounce: any): void;
    encode(encoder: any, options?: {}): this;
    activeQueue(): any;
    bindings(): {
        paths: any;
        payloads: any;
        activeQueue: any;
        capacity: number;
        pathStride: number;
        payloadStride: number;
    };
    report(): {
        backend: string;
        capacity: number;
        workgroupSize: number;
        maximumBounces: number;
        stages: {
            name: any;
            input: any;
            outputs: any;
        }[];
        stats: {
            encodes: number;
            bounces: number;
            stageDispatches: number;
            prepareDispatches: number;
            pathUploads: number;
            uploadedBytes: number;
            resizes: number;
        };
    };
    dispose(): this;
}
export const wavefrontQueuePreparationWGSL: "\nstruct Queue { count:atomic<u32>, capacity:u32, overflow:atomic<u32>, padding:u32, indices:array<u32> };\nstruct DispatchArguments { x:u32, y:u32, z:u32, padding:u32 };\n@group(0) @binding(0) var<storage,read_write> inputQueue:Queue;\n@group(0) @binding(1) var<storage,read_write> outputA:Queue;\n@group(0) @binding(2) var<storage,read_write> outputB:Queue;\n@group(0) @binding(3) var<storage,read_write> arguments:DispatchArguments;\n@group(0) @binding(4) var<uniform> settings:vec4<u32>;\n@compute @workgroup_size(1)\nfn main(){let count=min(atomicLoad(&inputQueue.count),inputQueue.capacity);arguments.x=(count+settings.x-1u)/settings.x;arguments.y=1u;arguments.z=1u;atomicStore(&outputA.count,0u);atomicStore(&outputA.overflow,0u);atomicStore(&outputB.count,0u);atomicStore(&outputB.overflow,0u);}";
export function wavefrontStagePreludeWGSL(pathWords?: number, payloadWords?: number): string;
