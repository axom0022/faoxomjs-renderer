export class GPUMeshletCuller {
    constructor(zasza: any, zaszb: any);
    renderer: any;
    device: any;
    meshletSet: any;
    pipeline: any;
    paramsbuffer: any;
    meshletbuffer: any;
    visibility: any;
    readbackbuffer: any;
    bind: any;
    count: number;
    stats: {
        cullms: number;
        visible: number;
        total: number;
    };
    useCone: boolean;
    ensurepipeline(): void;
    cull(zasza: any): this;
    readback(): any;
    dispose(): void;
}
