export class WebGPUNeuralMaterialDecoder {
    constructor(deviceOrRenderer: any, codec: any, options?: {});
    device: any;
    codec: any;
    capacity: number;
    words: number;
    count: number;
    buffers: {};
    pipeline: any;
    bindGroup: any;
    stats: {
        uploads: number;
        uploadedBytes: number;
        dispatches: number;
        materials: number;
        readbacks: number;
        resizes: number;
    };
    usage(): any;
    create(name: any, size: any, usage: any): any;
    createBuffers(): void;
    ensureCapacity(count: any): this;
    updateDecoder(): this;
    upload(packet: any): this;
    ensurePipeline(): void;
    encode(encoder: any, count?: number): {
        buffer: any;
        count: number;
        stride: number;
    };
    decode(packet: any): Promise<Float32Array<ArrayBuffer>>;
    samplingBindGroup(layout: any): any;
    bindings(): {
        latents: any;
        scales: any;
        decoder: any;
        output: any;
        count: number;
        latentStride: number;
        featureStride: number;
    };
    report(): {
        backend: string;
        features: any;
        latent: any;
        capacity: number;
        count: number;
        compressionRatio: number;
        stats: {
            uploads: number;
            uploadedBytes: number;
            dispatches: number;
            materials: number;
            readbacks: number;
            resizes: number;
        };
    };
    dispose(): this;
}
export function neuralMaterialDecodeWGSL(features: any, latent: any, words: any): string;
export function neuralMaterialSamplingWGSL(features: any, latent: any, words: any, group?: number): string;
