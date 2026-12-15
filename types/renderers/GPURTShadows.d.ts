export class GPURTShadows {
    constructor(zatca: any, zatcb: any);
    renderer: any;
    rayQuery: any;
    device: any;
    width: number;
    height: number;
    texture: any;
    pipeline: any;
    paramsbuffer: any;
    bvhbind: any;
    shadowbind: any;
    stats: {
        tracems: number;
        pixels: number;
    };
    bias: number;
    resize(zatca: any, zatcb: any): void;
    ensurepipeline(): void;
    resolveLight(zatca: any): {
        type: number;
        position: number[];
        direction: number[];
        distance: number;
    };
    render(zatca: any, zatcb: any, zatcc: any): this;
    shadowbindDepth: any;
    dispose(): void;
}
