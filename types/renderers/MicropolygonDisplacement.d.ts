export class MicropolygonDisplacementTessellator {
    constructor(options?: {});
    pixelSize: number;
    maxLevel: number;
    displacementRate: number;
    stats: {
        patches: number;
        micropolygons: number;
        vertices: number;
        maxLevel: number;
        clamped: number;
    };
    level(triangle: any, project: any, options?: {}): number;
    dice(triangle: any, project: any, displace?: () => number, options?: {}): {
        vertices: any[];
        triangles: any[][];
        level: number;
        segments: number;
        bounds: {
            minimum: number[];
            maximum: number[];
        };
    };
    pack(result: any): {
        vertices: Float32Array<ArrayBuffer>;
        indices: Uint32Array<ArrayBuffer>;
        vertexStride: number;
    };
    report(): {
        pixelSize: number;
        maxLevel: number;
        displacementRate: number;
        stats: {
            patches: number;
            micropolygons: number;
            vertices: number;
            maxLevel: number;
            clamped: number;
        };
    };
}
