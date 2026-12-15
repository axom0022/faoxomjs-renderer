export class GPURTReflections {
    constructor(zatba: any, zatbb: any);
    renderer: any;
    rayQuery: any;
    device: any;
    width: number;
    height: number;
    texture: any;
    pipeline: any;
    paramsbuffer: any;
    bvhbind: any;
    reflbind: any;
    reflbindDepth: any;
    stats: {
        tracems: number;
        pixels: number;
    };
    bias: number;
    strength: number;
    ambient: number;
    hitColor: number[];
    fallbackColor: number[];
    lightDirection: number[];
    resize(zatba: any, zatbb: any): void;
    ensurepipeline(): void;
    render(zatba: any, zatbb: any, zatbc: any): this;
    dispose(): void;
}
