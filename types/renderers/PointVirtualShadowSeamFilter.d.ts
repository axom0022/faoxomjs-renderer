export class PointVirtualShadowSeamFilter {
    constructor(options?: {});
    seamWidth: number;
    bias: any;
    group: any;
    firstBinding: any;
    stats: {
        samples: number;
        seamSamples: number;
        singleFaceSamples: number;
    };
    faceWeights(direction: any, seamWidth?: number): number[];
    sampleCPU(worldPosition: any, lightPosition: any, samplers: any, seamWidth?: number): number;
    bindings(views: any): {
        pageTables: any;
        physicalPages: any;
        sampler: any;
        clipMatrices: any;
        pagesPerSide: any;
    };
    sampleWGSL(name?: string): string;
    uniformData(position: any, matrices: any, pagesPerSide: any, seamWidth?: number): ArrayBuffer;
    report(): {
        seamWidth: number;
        bias: any;
        group: any;
        firstBinding: any;
        stats: {
            samples: number;
            seamSamples: number;
            singleFaceSamples: number;
        };
    };
}
