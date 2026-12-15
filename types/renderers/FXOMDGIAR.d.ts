export class FXOMDGIAR {
    constructor(zaspa: any, zaspb: any);
    renderer: any;
    rayQuery: any;
    device: any;
    origin: number[];
    spacing: number[];
    counts: number[];
    alpha: number;
    maxDist: number;
    maxLights: number;
    castpipeline: any;
    intpipeline: any;
    paramsbuffer: any;
    shadebuffer: any;
    dirsbuffer: any;
    lightbuffer: any;
    albedobuffer: any;
    rayoutbuffer: any;
    atlasbuffer: any;
    readbackbuffer: any;
    castbind: any;
    intbind: any;
    probes: number;
    frame: number;
    stats: {
        probes: number;
        rays: number;
        lights: number;
        updatems: number;
        frames: number;
    };
    configure(zaspd: any): this;
    writeparams(zaspa: any, zaspb: any): void;
    setAlbedo(zaspa: any): this;
    albedoCount: number;
    normalizeLights(zaspa: any): {
        position: any[];
        distance: any;
        color: any;
        intensity: any;
    }[];
    update(zaspa: any): this;
    readback(): any;
    dispose(): void;
}
