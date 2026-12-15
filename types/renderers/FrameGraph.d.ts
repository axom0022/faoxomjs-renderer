export class FrameGraph {
    constructor(zasqa: any);
    renderer: any;
    device: any;
    resources: any[];
    resourceIndex: {};
    passes: any[];
    passIndex: {};
    textureSlots: any[];
    bufferSlots: any[];
    compiled: {
        order: any[];
        culled: any[];
        edges: {
            from: any;
            to: any;
            resource: any;
            kind: string;
        }[];
        layers: {
            track: string;
            passes: any[];
        }[];
        barriers: {
            resource: any;
            producer: any;
            consumer: any;
            kind: string;
            fromLayer: any;
            toLayer: any;
        }[];
        lifetimes: {};
        alias: {};
        textureSlots: number;
        bufferSlots: number;
    };
    _views: {};
    stats: {
        compiles: number;
        executes: number;
        passesExecuted: number;
        texturesCreated: number;
        buffersCreated: number;
        slotReused: number;
    };
    addTexture(zasqa: any, zasqb: any): this;
    addBuffer(zasqa: any, zasqb: any): this;
    importTexture(zasqa: any, zasqb: any): this;
    importBuffer(zasqa: any, zasqb: any): this;
    addPass(zasqa: any, zasqb: any): this;
    compile(): this;
    _resource(zasqa: any): any;
    texture(zasqa: any): any;
    buffer(zasqa: any): any;
    view(zasqa: any): any;
    execute(): this;
    clear(): this;
    dispose(): this;
    compiledOrder(): any[];
    culledPasses(): any[];
    barriers(): {
        resource: any;
        producer: any;
        consumer: any;
        kind: string;
        fromLayer: any;
        toLayer: any;
    }[];
    aliasMap(): any;
    lifetimes(): any;
    layerTracks(): string[];
    slotCounts(): {
        textures: number;
        buffers: number;
    };
}
