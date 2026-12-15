export class DirectionalRadianceCache {
    constructor(options?: {});
    resolution: number;
    cascadeCount: number;
    baseExtent: number;
    extentScale: number;
    temporalBlend: number;
    propagationDecay: number;
    leakThreshold: number;
    maxRadiance: number;
    center: number[];
    frame: number;
    barrierProvider: any;
    uploadProvider: any;
    disposed: boolean;
    cascades: {
        index: number;
        extent: number;
        coefficients: Float32Array<ArrayBuffer>;
        pending: Float32Array<ArrayBuffer>;
        weights: Float32Array<ArrayBuffer>;
        validity: Float32Array<ArrayBuffer>;
        distance: Float32Array<ArrayBuffer>;
        pendingDistance: Float32Array<ArrayBuffer>;
        distanceWeights: Float32Array<ArrayBuffer>;
        age: Uint32Array<ArrayBuffer>;
        dirty: boolean;
    }[];
    stats: {
        frames: number;
        injections: number;
        rejected: number;
        probesUpdated: number;
        propagationSteps: number;
        propagatedProbes: number;
        invalidations: number;
        invalidatedProbes: number;
        samples: number;
        leakRejected: number;
        uploads: number;
    };
    assertAlive(): void;
    extent(cascade: any): number;
    cellSize(cascade: any): number;
    configure(center: any): this;
    coordinates(position: any, cascadeIndex: any): {
        grid: number[];
        minimum: number[];
        cell: number;
    };
    index(x: any, y: any, z: any): any;
    position(cascadeIndex: any, x: any, y: any, z: any): number[];
    chooseCascade(position: any): number;
    inject(sample: any): boolean;
    resolve(): this;
    propagate(iterations?: number): this;
    blocked(cascadeIndex: any, a: any, b: any, distanceA: any, distanceB: any): boolean;
    invalidate(bounds: any): number;
    evaluate(cascade: any, index: any, normal: any): number[];
    sample(position: any, normal?: number[]): number[];
    upload(): any;
    snapshot(): {
        version: number;
        center: number[];
        frame: number;
        cascades: {
            coefficients: Float32Array<ArrayBuffer>;
            validity: Float32Array<ArrayBuffer>;
            distance: Float32Array<ArrayBuffer>;
            age: Uint32Array<ArrayBuffer>;
        }[];
    };
    restore(state: any): this;
    report(): {
        center: number[];
        resolution: number;
        cascadeCount: number;
        extents: number[];
        validProbes: number[];
        directional: string;
        stats: {
            frames: number;
            injections: number;
            rejected: number;
            probesUpdated: number;
            propagationSteps: number;
            propagatedProbes: number;
            invalidations: number;
            invalidatedProbes: number;
            samples: number;
            leakRejected: number;
            uploads: number;
        };
        limitations: {
            basis: string;
            gpu: string;
        };
    };
    dispose(): this;
}
