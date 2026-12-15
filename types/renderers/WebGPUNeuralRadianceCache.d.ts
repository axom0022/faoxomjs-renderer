export class WebGPUNeuralRadianceCache {
    constructor(deviceOrRenderer: any, model: any, options?: {});
    device: any;
    model: any;
    capacity: number;
    pipeline: any;
    bindGroup: any;
    buffers: {};
    stats: {
        uploads: number;
        uploadedBytes: number;
        dispatches: number;
        samples: number;
        readbacks: number;
        resizes: number;
        weightUpdates: number;
    };
    usage(): any;
    create(name: any, size: any, usage: any): any;
    createBuffers(capacity: any): this;
    ensureCapacity(count: any): this;
    updateWeights(): this;
    ensurePipeline(): this;
    encode(encoder: any, samples: any): {
        buffer: any;
        count: any;
        stride: number;
    };
    infer(samples: any): Promise<Float32Array<ArrayBuffer>>;
    bindings(): {
        output: any;
        capacity: number;
        stride: number;
        format: string;
    };
    report(): {
        backend: string;
        inputSize: any;
        hidden: any;
        capacity: number;
        parameters: any;
        stats: {
            uploads: number;
            uploadedBytes: number;
            dispatches: number;
            samples: number;
            readbacks: number;
            resizes: number;
            weightUpdates: number;
        };
    };
    dispose(): this;
}
export function neuralCacheInferenceWGSL(inputSize: any, hidden: any): string;
