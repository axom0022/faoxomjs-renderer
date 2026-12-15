export class OITRenderer {
    constructor(zatka: any, zatkb: any);
    renderer: any;
    width: number;
    height: number;
    nodeCapacity: number;
    far: number;
    SENTINEL: number;
    objects: any[];
    stats: {
        fragments: number;
        overflow: number;
        coveredPixels: number;
    };
    nodeStride: number;
    nodeBuffer: any;
    headBuffer: any;
    counterBuffer: any;
    counterStaging: any;
    cameraBuffer: any;
    sentinelFill: Uint32Array<ArrayBuffer>;
    internalDepth: any;
    compositeTexture: any;
    opaqueSampler: any;
    depthCompareSampler: any;
    dummyDepth: any;
    buildPipelines(): void;
    insertModule: any;
    insertPipeline: any;
    resolveModule: any;
    resolvePipeline: any;
    resolveLayout: any;
    insertLayout: any;
    add(zatka: any): this;
    remove(zatka: any): this;
    clear(): this;
    resize(zatka: any, zatkb: any): this;
    uploadObject(zatka: any, zatkb: any): any;
    writeModel(zatka: any): this;
    render(zatka: any, zatkb: any, zatkc: any): any;
    readStats(): Promise<{
        fragments: number;
        overflow: number;
        coveredPixels: number;
    }>;
    readbackState(): Promise<{
        counter: number;
        colors: Float32Array<ArrayBuffer>;
        viewZ: Float32Array<ArrayBuffer>;
        next: Uint32Array<ArrayBuffer>;
        heads: Uint32Array<ArrayBuffer>;
        stats: {
            fragments: number;
            overflow: number;
            coveredPixels: number;
        };
    }>;
    readPixels(zatka: any): Promise<Uint8Array<ArrayBuffer>>;
    dispose(): this;
}
