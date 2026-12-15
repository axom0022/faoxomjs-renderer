export class WebGPULightTreeSampler {
    constructor(deviceOrRenderer: any, tree?: any, options?: {});
    device: any;
    capacity: number;
    maximumDepth: number;
    minimumDistance: number;
    tree: any;
    buffers: {};
    pipeline: any;
    bindGroup: any;
    stats: {
        treeUploads: number;
        uploadedBytes: number;
        dispatches: number;
        samples: number;
        resizes: number;
    };
    usage(): any;
    create(name: any, size: any, usage: any): any;
    createDynamicBuffers(): void;
    ensureCapacity(count: any): this;
    setTree(tree: any): this;
    settings(count: any): ArrayBuffer;
    ensurePipeline(): void;
    encode(encoder: any, positions: any): {
        buffer: any;
        count: any;
        stride: number;
    };
    samplingBindGroup(layout: any): any;
    bindings(): {
        nodes: any;
        order: any;
        lights: any;
        settings: any;
        candidates: any;
        capacity: number;
        candidateStride: number;
    };
    report(): {
        backend: string;
        nodes: any;
        lights: any;
        capacity: number;
        maximumDepth: number;
        stats: {
            treeUploads: number;
            uploadedBytes: number;
            dispatches: number;
            samples: number;
            resizes: number;
        };
    };
    dispose(): this;
}
export function lightTreeSamplingWGSL(group?: number): string;
export function lightTreeCandidateWGSL(): string;
