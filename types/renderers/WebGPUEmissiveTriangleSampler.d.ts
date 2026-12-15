export class WebGPUEmissiveTriangleSampler {
    constructor(deviceOrRenderer: any, sampler?: any, options?: {});
    device: any;
    capacity: number;
    frame: any;
    sampler: any;
    buffers: {};
    pipeline: any;
    bindGroup: any;
    stats: {
        uploads: number;
        uploadedBytes: number;
        dispatches: number;
        samples: number;
        resizes: number;
    };
    usage(): any;
    create(name: any, size: any, usage: any): any;
    createDynamic(): void;
    ensureCapacity(count: any): this;
    setSampler(sampler: any): this;
    settings(count: any, frame: any): ArrayBuffer;
    ensurePipeline(): void;
    samplingBindGroup(layout: any, includeCandidates?: boolean): any;
    encode(encoder: any, count: any, options?: {}): {
        buffer: any;
        count: any;
        stride: number;
    };
    bindings(): {
        triangles: any;
        probability: any;
        aliases: any;
        sources: any;
        settings: any;
        candidates: any;
        capacity: number;
        candidateStride: number;
    };
    report(): {
        backend: string;
        triangles: any;
        capacity: number;
        stats: {
            uploads: number;
            uploadedBytes: number;
            dispatches: number;
            samples: number;
            resizes: number;
        };
    };
    dispose(): this;
}
export function emissiveTriangleSamplingWGSL(group?: number): string;
export function emissiveTriangleCandidateWGSL(): string;
