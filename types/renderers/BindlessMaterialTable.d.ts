export class BindlessMaterialTable {
    constructor(device: any, options: any);
    device: any;
    capacity: number;
    floatStride: number;
    uintStride: number;
    floats: Float32Array<ArrayBuffer>;
    uints: Uint32Array<ArrayBuffer>;
    alive: Uint8Array<ArrayBuffer>;
    free: any[];
    nextid: number;
    count: number;
    textureHeap: any;
    floatBuffer: any;
    uintBuffer: any;
    dirtyStart: number;
    dirtyEnd: number;
    stats: {
        created: number;
        updated: number;
        removed: number;
        uploads: number;
        uploadedBytes: number;
        resizes: number;
    };
    usage(): number;
    ensure(id: any): void;
    create(material: any): any;
    texture(value: any, sampler: any): any;
    write(id: any, material: any): this;
    remove(id: any): boolean;
    pageForMaterial(id: any): number;
    groups(ids: any): Map<any, any>;
    ensurebuffers(): this;
    upload(): number;
    report(): {
        capacity: number;
        count: number;
        cpuBytes: number;
        textureHandles: number;
        texturePages: any;
        stats: {
            created: number;
            updated: number;
            removed: number;
            uploads: number;
            uploadedBytes: number;
            resizes: number;
        };
    };
    destroybuffers(): this;
    dispose(): this;
}
export class TextureHandleHeap {
    constructor(options: any);
    pageSize: number;
    maxPages: number;
    entries: any[];
    lookup: WeakMap<object, any>;
    free: any[];
    stats: {
        added: number;
        removed: number;
        reused: number;
        pages: number;
    };
    add(texture: any, sampler: any): any;
    remove(handle: any): boolean;
    get(handle: any): any;
    page(handle: any): number;
    slot(handle: any): number;
    pages(): any[][];
}
