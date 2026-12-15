export class GPUCullingPipeline {
    constructor(zaswa: any, zaswb: any);
    device: any;
    maxInstances: any;
    indirectBuffer: any;
    instanceVisibilityBuffer: any;
    instanceBuffer: any;
    uniformBuffer: any;
    pipeline: any;
    bindGroup: any;
    instanceStride: number;
    uploadedCount: number;
    culledCount: number;
    _uniformData: Float32Array<ArrayBuffer>;
    _uniformUint: Uint32Array<ArrayBuffer>;
    _drawArgsData: Uint32Array<ArrayBuffer>;
    buildCullShader(): string;
    init(): this;
    uploadInstances(zaswa: any): this;
    cull(zaswa: any, zaswb: any, zaswc: any): this;
    readVisible(): any;
}
