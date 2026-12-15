export class GPUMemoryVirtualizer {
    constructor(adapter: any, options?: {});
    adapter: any;
    pageSize: number;
    budget: number;
    keepShadow: boolean;
    allocations: Map<any, any>;
    residentBytes: number;
    clock: number;
    nextId: number;
    deviceGeneration: number;
    lost: boolean;
    stats: {
        allocations: number;
        frees: number;
        pageIns: number;
        pageOuts: number;
        evictions: number;
        uploadedBytes: number;
        downloadedBytes: number;
        deviceLosses: number;
        recoveries: number;
        failedResidency: number;
    };
    create(size: any, options?: {}): any;
    record(id: any): any;
    write(id: any, offset: any, data: any): this;
    read(id: any, offset: number, size: any): any;
    ensureResident(id: any): Promise<any>;
    makeSpace(bytes: any, excluded: any): Promise<void>;
    evict(id: any): Promise<boolean>;
    pin(id: any, value?: boolean): this;
    destroy(id: any): Promise<boolean>;
    transaction(callback: any): Promise<any>;
    deviceLost(): this;
    recover(adapter?: any, prewarm?: any[]): Promise<this>;
    report(): {
        budget: number;
        pageSize: number;
        residentBytes: number;
        virtualBytes: any;
        allocations: {
            id: any;
            size: any;
            aligned: any;
            resident: any;
            pinned: any;
            priority: any;
            generation: any;
        }[];
        deviceGeneration: number;
        lost: boolean;
        stats: {
            allocations: number;
            frees: number;
            pageIns: number;
            pageOuts: number;
            evictions: number;
            uploadedBytes: number;
            downloadedBytes: number;
            deviceLosses: number;
            recoveries: number;
            failedResidency: number;
        };
    };
}
