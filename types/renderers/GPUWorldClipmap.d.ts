export class GPUWorldClipmap {
    constructor(deviceOrRenderer: any, provider: any, options?: {});
    device: any;
    provider: any;
    levelCount: number;
    resolution: number;
    baseSpacing: number;
    maxUpdatesPerFrame: number;
    levels: {
        level: number;
        spacing: number;
        center: number[];
        dirty: boolean;
        updates: number;
    }[];
    disposed: boolean;
    frame: number;
    texture: any;
    view: any;
    levelBuffer: any;
    stats: {
        frames: number;
        levelUpdates: number;
        heightSamples: number;
        uploadedBytes: number;
        pendingLevels: number;
    };
    assertAlive(): void;
    setProvider(provider: any): this;
    extent(level: any): number;
    snap(value: any, spacing: any): number;
    update(center: any): {
        updated: number[];
        pending: number;
    };
    uploadLevel(level: any): this;
    uploadMetadata(): void;
    sampleWGSL(group?: number, firstBinding?: number, name?: string): string;
    bindings(): {
        levels: {
            buffer: any;
        };
        texture: any;
        levelCount: number;
        resolution: number;
    };
    readHeight(level: any, x: any, y: any): Promise<number>;
    report(): {
        levelCount: number;
        resolution: number;
        baseSpacing: number;
        levels: {
            level: number;
            spacing: number;
            center: number[];
            extent: number;
            dirty: boolean;
            updates: number;
        }[];
        stats: {
            frames: number;
            levelUpdates: number;
            heightSamples: number;
            uploadedBytes: number;
            pendingLevels: number;
        };
        limitations: {
            representation: string;
        };
    };
    dispose(): this;
}
