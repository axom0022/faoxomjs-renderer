export class GPUFrameBudgetController {
    constructor(options?: {});
    targetFps: any;
    frameBudgetMs: number;
    levels: any;
    minLevel: number;
    maxLevel: number;
    level: number;
    degradeThreshold: any;
    upgradeThreshold: any;
    degradeFrames: number;
    upgradeFrames: number;
    cooldownFrames: number;
    alpha: any;
    passBudgets: any;
    sampleCapacity: number;
    samples: Float32Array<ArrayBuffer>;
    sampleCursor: number;
    sampleLength: number;
    ema: number;
    gpuEMA: number;
    overFrames: number;
    underFrames: number;
    cooldown: number;
    manual: boolean;
    targets: Map<any, any>;
    profiler: any;
    lastProfilerFrame: number;
    onChange: any;
    disposed: boolean;
    stats: {
        frames: number;
        gpuFrames: number;
        cpuFallbackFrames: number;
        changes: number;
        downgrades: number;
        upgrades: number;
        frameMs: number;
        gpuMs: number;
        p95Ms: number;
        pressure: number;
        passPressure: number;
        lastBottleneck: any;
        lastReason: string;
        source: string;
    };
    current(): any;
    registerTarget(name: any, target: any, apply: any): this;
    unregisterTarget(name: any): this;
    setProfiler(profiler: any): this;
    setPassBudget(name: any, milliseconds: any): this;
    applyTarget(name: any, entry: any, reason: any): void;
    apply(reason?: string): this;
    percentile(value: any): number;
    sample(metrics?: {}): this;
    sampleProfiler(profiler?: any): this;
    setLevel(level: any, reason?: string): this;
    forceLevel(level: any): this;
    releaseAuto(): this;
    reset(): this;
    serialize(): {
        version: number;
        level: number;
        manual: boolean;
        targetFps: any;
        passBudgets: any;
    };
    restore(state?: {}): this;
    report(): {
        targetFps: any;
        frameBudgetMs: number;
        level: number;
        levelName: any;
        manual: boolean;
        quality: {
            resolutionScale: any;
            settings: {
                [k: string]: any;
            };
        };
        passBudgets: any;
        targets: any[];
        timestampQueries: boolean;
        stats: {
            frames: number;
            gpuFrames: number;
            cpuFallbackFrames: number;
            changes: number;
            downgrades: number;
            upgrades: number;
            frameMs: number;
            gpuMs: number;
            p95Ms: number;
            pressure: number;
            passPressure: number;
            lastBottleneck: any;
            lastReason: string;
            source: string;
        };
    };
    dispose(): this;
}
export const DEFAULT_GPU_QUALITY_LEVELS: {
    name: string;
    resolutionScale: number;
    settings: {
        world: {
            lodBias: number;
            subpixelThreshold: number;
        };
        lighting: {
            qualityLevel: number;
        };
        radiance: {
            updateInterval: number;
        };
        reflections: {
            maxSteps: number;
        };
        opticalFlow: {
            searchRadius: number;
        };
        frameSynthesis: {
            enabled: boolean;
        };
    };
}[];
