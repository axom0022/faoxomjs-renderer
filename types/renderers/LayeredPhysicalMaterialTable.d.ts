export class LayeredPhysicalMaterialTable {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    maxMaterials: any;
    maxLayers: number;
    stride: number;
    buffer: any;
    countBuffer: any;
    materials: any[];
    disposed: boolean;
    stats: {
        materials: number;
        layers: number;
        uploads: number;
        uploadedBytes: number;
    };
    setMaterials(materials: any): this;
    wgsl(group?: number, firstBinding?: number, name?: string): string;
    bindings(): {
        layers: {
            buffer: any;
        };
        counts: {
            buffer: any;
        };
        maxLayers: number;
    };
    report(): {
        maxMaterials: any;
        maxLayers: number;
        stats: {
            materials: number;
            layers: number;
            uploads: number;
            uploadedBytes: number;
        };
        limitations: {
            layering: string;
        };
    };
    assertAlive(): void;
    dispose(): this;
}
