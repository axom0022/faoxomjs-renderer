export class WebGPUTextureMemoryAdapter {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    width: number;
    height: number;
    format: any;
    bytesPerPixel: number;
    byteLength: number;
    allocationSize: number;
    handles: Set<any>;
    stats: {
        allocations: number;
        frees: number;
        uploads: number;
        uploadedBytes: number;
        paddedBytes: number;
        downloads: number;
    };
    usage(): any;
    allocate(size: any, usage: any, label: any): Promise<{
        texture: any;
        view: any;
        size: any;
        shadow: Uint8Array<ArrayBuffer>;
        label: any;
    }>;
    upload(handle: any, offset: any, data: any): Promise<void>;
    download(handle: any, offset: any, size: any): Promise<any>;
    free(handle: any): Promise<boolean>;
    createVirtualizer(options?: {}): GPUMemoryVirtualizer;
    report(): {
        backend: string;
        tile: number[];
        format: any;
        bytesPerPixel: number;
        byteLength: number;
        residentHandles: number;
        stats: {
            allocations: number;
            frees: number;
            uploads: number;
            uploadedBytes: number;
            paddedBytes: number;
            downloads: number;
        };
    };
    dispose(): Promise<this>;
}
import { GPUMemoryVirtualizer } from "./GPUMemoryVirtualizer.js";
