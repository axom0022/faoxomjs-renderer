export class WebGPUPostProcessingComposer {
    constructor(zaula: any, zaulb: any);
    renderer: any;
    enabled: boolean;
    passes: any[];
    width: number;
    height: number;
    sceneTexture: any;
    sceneDepth: any;
    pingTexture: any;
    pongTexture: any;
    pipelineCache: {};
    addPass(zaula: any): this;
    removePass(zaula: any): this;
    resize(zaula: any, zaulb: any): this;
    pipelineFor(zaula: any, zaulb: any): any;
    drawPass(zaula: any, zaulb: any, zaulc: any, zauld: any): void;
    _passParamsBuffer: any;
    _passParamsData: Float32Array<ArrayBuffer>;
    render(zaula: any, zaulb: any): void;
    dispose(): void;
}
