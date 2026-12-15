export class WebGPUVirtualMaterialResolver {
    constructor(deviceOrRenderer: any, materialTable: any, residency: any, options?: {});
    device: any;
    materialTable: any;
    residency: any;
    capacity: number;
    handleCapacity: number;
    layers: Uint32Array<ArrayBuffer>;
    buffers: {};
    pipeline: any;
    stats: {
        dispatches: number;
        queries: number;
        mappings: number;
        resizes: number;
    };
    usage(): any;
    create(name: any, size: any, usage: any): void;
    allocate(): void;
    mapTexture(handle: any, layer: any): this;
    unmapTexture(handle: any): this;
    ensure(count: any): void;
    shader(): string;
    encode(encoder: any, queries: any): {
        buffer: any;
        count: any;
        stride: number;
    };
    bindings(): {
        results: any;
        queries: any;
        layers: any;
        resultStride: number;
        queryStride: number;
    };
    report(): {
        backend: string;
        capacity: number;
        mappedTextures: any;
        stats: {
            dispatches: number;
            queries: number;
            mappings: number;
            resizes: number;
        };
        residency: any;
    };
    dispose(): this;
}
export function virtualMaterialWGSL(config: any): string;
