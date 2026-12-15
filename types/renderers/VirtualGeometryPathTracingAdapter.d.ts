export class VirtualGeometryPathTracingAdapter {
    constructor(deviceOrRenderer: any, source: any, options?: {});
    device: any;
    source: any;
    providerOptions: any;
    providerFactory: any;
    retireFrames: number;
    active: {
        provider: any;
        snapshot: any;
        key: string;
        generation: number;
        state: string;
    };
    pending: {
        provider: any;
        snapshot: any;
        key: string;
        generation: number;
        state: string;
    };
    retired: any[];
    generation: number;
    frame: number;
    disposed: boolean;
    stats: {
        prepares: number;
        commits: number;
        refits: number;
        rebuilds: number;
        superseded: number;
        pageRequests: number;
        pagesRequested: number;
        retired: number;
        failures: number;
    };
    assertAlive(): void;
    capture(options?: {}): Promise<any>;
    prepare(options?: {}): Promise<{
        mode: string;
        key: string;
    }>;
    commit(): any;
    update(options?: {}): Promise<{
        mode: string;
        key: string;
    }>;
    provider(): any;
    encode(encoder: any, options?: {}): any;
    renderSample(scene: any, camera: any, options?: {}): any;
    bindings(): any;
    report(): {
        frame: number;
        active: {
            key: string;
            generation: number;
        };
        pending: {
            key: string;
            generation: number;
        };
        retired: number;
        provider: any;
        stats: {
            prepares: number;
            commits: number;
            refits: number;
            rebuilds: number;
            superseded: number;
            pageRequests: number;
            pagesRequested: number;
            retired: number;
            failures: number;
        };
        boundary: string;
    };
    dispose(): void;
}
