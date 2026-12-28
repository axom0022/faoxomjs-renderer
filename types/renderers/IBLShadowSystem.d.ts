export class IBLShadowProbe {
    constructor(position: any, directionCount: any);
    position: any;
    staticVisibility: Float32Array<any>;
    dynamicVisibility: Float32Array<any>;
    visibility: Float32Array<any>;
    version: number;
    dirty: boolean;
}
export class IBLShadowSystem {
    constructor(options?: {});
    directionCount: number;
    maxDistance: number;
    bias: number;
    dynamicUpdateBudget: number;
    softness: number;
    temporalBlend: number;
    directions: Vector3[];
    probes: any[];
    staticOccluders: any[];
    dynamicOccluders: any[];
    dynamicCursor: number;
    raycaster: Raycaster;
    stats: {
        rays: number;
        staticBakes: number;
        dynamicUpdates: number;
    };
    isIBLShadowSystem: boolean;
    addProbe(position: any): IBLShadowProbe;
    removeProbe(probe: any): this;
    setStaticOccluders(objects?: any[]): this;
    setDynamicOccluders(objects?: any[]): this;
    _trace(probe: any, occluders: any, output: any, blend?: number): void;
    _combine(probe: any): void;
    bakeStatic(): this;
    updateDynamic(budget?: number): number;
    updateDynamicGPU(rayQuery: any, budget?: number): Promise<number>;
    samplePosition(position: any, normal: any, options?: {}): number;
    sample(probe: any, normal: any, options?: {}): number;
    applyToMaterial(probe: any, normal: any, material: any, options?: {}): any;
    invalidateStatic(probe?: any): this;
    dispose(): this;
}
export function fibonacciDirections(count: any): Vector3[];
import { Vector3 } from "../runtime/index.js";
import { Raycaster } from "../runtime/index.js";
