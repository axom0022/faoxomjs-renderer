export class HiZBuffer {
    constructor(zatha: any, zathb: any, zathc: any);
    device: any;
    width: number;
    height: number;
    levels: number;
    texture: any;
    views: any[];
    fullview: any;
    copypipeline: any;
    copybinds: Map<any, any>;
    reducepipelines: any[];
    reducebinds: any[];
    ready: boolean;
    resize(zathc: any, zathd: any): void;
    copyBindFor(zatha: any): any;
    build(zatha: any, zathb: any): void;
    dispose(): void;
}
