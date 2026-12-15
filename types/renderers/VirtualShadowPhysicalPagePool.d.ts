export class VirtualShadowPhysicalPagePool {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    pageSize: number;
    physicalPages: number;
    texture: any;
    view: any;
    sampler: any;
    free: number[];
    entries: Map<any, any>;
    owners: Map<any, any>;
    ownerIds: WeakMap<object, any>;
    nextOwner: number;
    frame: number;
    disposed: boolean;
    stats: {
        allocations: number;
        hits: number;
        evictions: number;
        releases: number;
        pinnedFailures: number;
        peakResident: number;
    };
    ownerId(owner: any): any;
    key(owner: any, pageId: any): string;
    allocate(owner: any, page?: {}): any;
    touch(owner: any, pageId: any, values?: {}): boolean;
    release(owner: any, pageId: any): boolean;
    releaseOwner(owner: any): number;
    pin(owner: any, pageId: any, pinned?: boolean): boolean;
    layer(tile: any): any;
    report(): {
        pageSize: number;
        physicalPages: number;
        resident: number;
        free: number;
        owners: number;
        stats: {
            allocations: number;
            hits: number;
            evictions: number;
            releases: number;
            pinnedFailures: number;
            peakResident: number;
        };
    };
    dispose(): this;
}
