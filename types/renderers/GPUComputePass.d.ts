export class GPUComputePass {
    constructor(zasva: any, zasvb: any, zasvc: any);
    device: any;
    shaderCode: any;
    options: any;
    workgroupSize: any;
    pipeline: any;
    bindGroup: any;
    init(): this;
    dispatch(zasva: any, zasvb: any, zasvc: any, zasvd: any): void;
}
