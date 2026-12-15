export class ClusteredLighting {
    constructor(zasja: any);
    renderer: any;
    device: any;
    gridX: number;
    gridY: number;
    gridZ: number;
    near: number;
    far: number;
    maxPerCluster: number;
    maxLights: number;
    pipeline: any;
    paramsbuffer: any;
    lightbuffer: any;
    clusterbuffer: any;
    readbackbuffer: any;
    bind: any;
    stats: {
        froxels: number;
        lights: number;
        assigned: number;
        clustms: number;
    };
    configure(zasjb: any, zasjc: any): this;
    tanHalf: number;
    aspect: number;
    viewmatrix: any;
    stride: number;
    camera: any;
    normalizeLights(zasja: any): {
        position: any[];
        distance: any;
        color: any;
        intensity: any;
    }[];
    update(zasja: any): this;
    normalized: {
        position: any[];
        distance: any;
        color: any;
        intensity: any;
    }[];
    readback(): any;
    clusterOf(zasja: any): number;
    dispose(): void;
}
