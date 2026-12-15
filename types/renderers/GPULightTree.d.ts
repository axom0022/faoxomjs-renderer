export class LightAliasTable {
    constructor(weights?: any[]);
    build(weights: any): this;
    count: any;
    total: any;
    probability: Float32Array<any>;
    alias: Uint32Array<any>;
    pdf: Float64Array<any>;
    sample(randomColumn: any, randomThreshold: any): {
        index: number;
        pdf: number;
    };
    pack(): {
        probability: Float32Array<ArrayBuffer>;
        alias: Uint32Array<ArrayBuffer>;
        pdf: Float32Array<ArrayBuffer>;
    };
}
export class EmissiveTriangleSampler {
    constructor(triangles?: any[], materials?: any[]);
    set(triangles: any, materials?: any[]): this;
    triangles: any[];
    alias: LightAliasTable;
    sample(randomLight: any, randomA: any, randomB: any): {
        triangle: any;
        position: number[];
        barycentric: number[];
        normal: number[];
        emission: any;
        areaPdf: number;
        selectionPdf: number;
    };
    pack(): {
        probability: Float32Array<ArrayBuffer>;
        alias: Uint32Array<ArrayBuffer>;
        pdf: Float32Array<ArrayBuffer>;
        records: Float32Array<ArrayBuffer>;
        indices: Uint32Array<ArrayBuffer>;
    };
}
export class GPULightTree {
    constructor(lights?: any[], options?: {});
    leafSize: number;
    minimumDistance: number;
    nodes: any[];
    order: any[];
    records: any[];
    stats: {
        builds: number;
        refits: number;
        samples: number;
        zeroBounds: number;
    };
    build(lights?: any[]): this;
    bound(node: any, point: any): number;
    sample(point: any, randomValues: any): {
        index: any;
        light: any;
        pdf: number;
        bound: number;
    };
    refit(lights: any): this;
    pack(): {
        nodes: ArrayBuffer;
        order: Uint32Array<ArrayBuffer>;
    };
    report(): {
        lights: number;
        nodes: number;
        leaves: number;
        leafSize: number;
        stats: {
            builds: number;
            refits: number;
            samples: number;
            zeroBounds: number;
        };
    };
}
