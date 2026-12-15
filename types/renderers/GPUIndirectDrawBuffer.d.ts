export class GPUIndirectDrawBuffer {
    constructor(zasya: any, zasyb: any);
    device: any;
    count: any;
    buffer: any;
    byteLength: number;
    _argsData: Uint32Array<ArrayBuffer>;
    init(): this;
    writeArgs(zasya: any, zasyb: any, zasyc: any, zasyd: any, zasye: any): this;
    readArgs(): any;
}
