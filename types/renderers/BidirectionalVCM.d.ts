export class VCMPathVertex {
    constructor(options?: {});
    position: number[];
    normal: number[];
    incoming: number[];
    throughput: number[];
    forwardPdf: number;
    reversePdf: number;
    pathPdf: number;
    depth: number;
    delta: boolean;
    medium: any;
    data: any;
}
export class VCMVertexMap {
    constructor(radius?: number);
    radius: number;
    inverse: number;
    cells: Map<any, any>;
    vertices: any[];
    key(position: any): string;
    clear(radius?: number): this;
    insert(vertex: any): any;
    query(position: any, radius?: number): {
        vertex: any;
        distanceSquared: number;
    }[];
}
export class BidirectionalVCMIntegrator {
    constructor(options?: {});
    radius: number;
    initialRadius: number;
    alpha: number;
    misPower: number;
    iteration: number;
    lightPaths: number;
    map: VCMVertexMap;
    stats: {
        iterations: number;
        lightVertices: number;
        cameraVertices: number;
        connections: number;
        connectionVisible: number;
        merges: number;
        emissionHits: number;
        rejected: number;
    };
    progressiveRadius(iteration?: number): number;
    buildLightCache(pathCount: any, generateLightPath: any, random?: () => number): this;
    connect(cameraVertex: any, lightVertex: any, evaluate: any, visible?: () => boolean): any;
    merge(cameraVertex: any, evaluate: any): number[];
    render(options?: {}): {
        pixels: Float32Array<ArrayBuffer>;
        radius: number;
        iteration: number;
    };
    report(): {
        radius: number;
        initialRadius: number;
        alpha: number;
        iteration: number;
        lightPaths: number;
        vertices: number;
        stats: {
            iterations: number;
            lightVertices: number;
            cameraVertices: number;
            connections: number;
            connectionVisible: number;
            merges: number;
            emissionHits: number;
            rejected: number;
        };
        strategies: string[];
    };
}
declare function balanceWeight(strategyPdf: any, alternatives: any, power?: number): number;
export { balanceWeight as vcmBalanceWeight };
