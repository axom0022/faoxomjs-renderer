export class AutomaticMaterialDistiller {
    constructor(options?: {});
    maxTextures: any;
    errorThreshold: any;
    cache: Map<any, any>;
    strategies: any[];
    stats: {
        distilled: number;
        cacheHits: number;
        rejected: number;
        texturesRemoved: number;
        variants: number;
    };
    addStrategy(strategy: any): this;
    distill(material?: {}, context?: {}): any;
    texturePriority(name: any, material: any): any;
    invalidate(material: any): this;
    report(): {
        cacheEntries: number;
        strategies: number;
        stats: {
            distilled: number;
            cacheHits: number;
            rejected: number;
            texturesRemoved: number;
            variants: number;
        };
    };
}
export class AutomaticRenderPathCompiler {
    constructor(options?: {});
    paths: any;
    preferred: any;
    memoryBudgetMB: any;
    hysteresis: any;
    last: Readonly<{
        key: string;
        path: any;
        score: any;
        memoryMB: number;
        profile: {
            objects: any;
            lights: any;
            transparentRatio: number;
            materials: any;
            virtualGeometry: boolean;
            rayQueries: boolean;
            vr: boolean;
            cinematic: boolean;
            decals: boolean;
            screenSpace: boolean;
        };
        backend: any;
        candidates: ({
            name: any;
            valid: boolean;
            missing: any;
            score: number;
            memoryMB?: undefined;
        } | {
            name: any;
            valid: boolean;
            missing: string[];
            memoryMB: number;
            score: number;
        } | {
            name: any;
            valid: boolean;
            missing: any[];
            memoryMB: number;
            score: any;
        })[];
        features: {
            virtualGeometry: boolean;
            rayQueries: boolean;
            clusteredLighting: boolean;
        };
        reason: `${any} has the lowest capability-adjusted cost`;
    }>;
    cache: Map<any, any>;
    stats: {
        compiles: number;
        cacheHits: number;
        pathChanges: number;
        rejections: number;
    };
    capabilities(source?: {}): {
        backend: any;
        features: any;
        memoryBudgetMB: any;
        maxColorAttachments: any;
    };
    sceneProfile(scene?: {}): {
        objects: any;
        lights: any;
        transparentRatio: number;
        materials: any;
        virtualGeometry: boolean;
        rayQueries: boolean;
        vr: boolean;
        cinematic: boolean;
        decals: boolean;
        screenSpace: boolean;
    };
    score(name: any, path: any, profile: any, caps: any, goals: any): {
        name: any;
        valid: boolean;
        missing: any;
        score: number;
        memoryMB?: undefined;
    } | {
        name: any;
        valid: boolean;
        missing: string[];
        memoryMB: number;
        score: number;
    } | {
        name: any;
        valid: boolean;
        missing: any[];
        memoryMB: number;
        score: any;
    };
    compile(scene?: {}, capabilities?: {}, goals?: {}): any;
    invalidate(): this;
    report(): {
        last: any;
        cacheEntries: number;
        stats: {
            compiles: number;
            cacheHits: number;
            pathChanges: number;
            rejections: number;
        };
    };
}
export class BrowserPathTracedPhotoMode {
    constructor(provider: any, options?: {});
    provider: any;
    maxSamples: any;
    timeBudgetMs: any;
    state: string;
    samples: number;
    accumulation: Float32Array<any>;
    signature: any;
    stats: {
        starts: number;
        resets: number;
        samples: number;
        completed: number;
        cancelled: number;
    };
    start(scene: any, camera: any, options?: {}): this;
    scene: any;
    camera: any;
    reset(signature?: any): this;
    step(options?: {}): Promise<this>;
    invalidate(signature: any): this;
    cancel(): this;
    result(): Float32Array<any>;
    report(): {
        state: string;
        samples: number;
        maxSamples: any;
        stats: {
            starts: number;
            resets: number;
            samples: number;
            completed: number;
            cancelled: number;
        };
    };
}
export class DifferentiableRenderer {
    constructor(provider: any, options?: {});
    provider: any;
    epsilon: any;
    method: any;
    stats: {
        renders: number;
        gradientSteps: number;
        optimizationSteps: number;
    };
    loss(parameters: any, target: any, context: any): Promise<any>;
    gradient(parameters: any, target: any, context?: {}): Promise<any>;
    optimize(initial: any, target: any, options?: {}): Promise<{
        parameters: any;
        history: {
            iteration: number;
            loss: any;
            parameters: any;
        }[];
        loss: any;
    }>;
    report(): {
        method: any;
        epsilon: any;
        stats: {
            renders: number;
            gradientSteps: number;
            optimizationSteps: number;
        };
    };
}
export const MATERIAL_FEATURES: Readonly<{
    map: 1;
    normalMap: 2;
    roughnessMap: 4;
    metalnessMap: 8;
    emissiveMap: 16;
    transmissionMap: 32;
    clearcoat: 64;
    sheen: 128;
    iridescence: 256;
    anisotropy: 512;
    alphaTest: 1024;
    transparent: 2048;
    skinning: 4096;
    morphTargets: 8192;
}>;
export const RENDER_PATHS: Readonly<{
    forward: {
        required: any[];
        memory: number;
        baseCost: number;
        strengths: string[];
    };
    forwardPlus: {
        required: string[];
        memory: number;
        baseCost: number;
        strengths: string[];
    };
    deferred: {
        required: string[];
        memory: number;
        baseCost: number;
        strengths: string[];
    };
    visibility: {
        required: string[];
        memory: number;
        baseCost: number;
        strengths: string[];
    };
    hybrid: {
        required: string[];
        memory: number;
        baseCost: number;
        strengths: string[];
    };
}>;
export class ShaderHotSwapManager {
    constructor(options?: {});
    retireFrames: number;
    slots: Map<any, any>;
    pendingCommits: any[];
    frame: number;
    stats: {
        requests: number;
        compiled: number;
        committed: number;
        rejected: number;
        superseded: number;
        retired: number;
    };
    register(name: any, current: any, compile: any, dispose: any): this;
    request(name: any, source: any, metadata?: {}): Promise<{
        ok: boolean;
        error: any;
        version: number;
        superseded?: undefined;
        pending?: undefined;
    } | {
        ok: boolean;
        superseded: boolean;
        version: number;
        error?: undefined;
        pending?: undefined;
    } | {
        ok: boolean;
        pending: boolean;
        version: number;
        error?: undefined;
        superseded?: undefined;
    }>;
    beginFrame(): this;
    current(name: any): any;
    disposeCandidate(slot: any, value: any): void;
    report(): {
        frame: number;
        slots: {
            name: any;
            version: any;
            pending: boolean;
            retired: any;
            error: string;
        }[];
        stats: {
            requests: number;
            compiled: number;
            committed: number;
            rejected: number;
            superseded: number;
            retired: number;
        };
    };
    dispose(): this;
}
export class SmartQualityGovernor {
    constructor(options?: {});
    targetFrameMs: any;
    alpha: any;
    degradeFrames: any;
    upgradeFrames: any;
    knobs: any[];
    ema: number;
    over: number;
    under: number;
    stats: {
        samples: number;
        changes: number;
        degrades: number;
        upgrades: number;
        lastChange: any;
    };
    register(name: any, target: any, levels: any, apply: any): this;
    sample(metrics?: {}): this;
    adjust(direction: any, reason: any): this;
    set(name: any, index: any, reason?: string): this;
    report(): {
        targetFrameMs: any;
        frameEMA: number;
        knobs: {
            name: any;
            index: any;
            level: any;
        }[];
        stats: {
            samples: number;
            changes: number;
            degrades: number;
            upgrades: number;
            lastChange: any;
        };
    };
}
export class SpectralRenderingMode {
    constructor(options?: {});
    minimum: any;
    maximum: any;
    samples: number;
    wavelengths: Float32Array<ArrayBuffer>;
    rgbToSpectrum(rgb: any): Float32Array<ArrayBuffer>;
    blackbody(kelvin: any): Float32Array<ArrayBuffer>;
    multiply(a: any, b: any): Float32Array<ArrayBuffer>;
    spectrumToXYZ(spectrum: any): {
        x: number;
        y: number;
        z: number;
    };
    spectrumToRGB(spectrum: any): {
        r: number;
        g: number;
        b: number;
    };
    report(): {
        minimum: any;
        maximum: any;
        samples: number;
        wavelengths: number[];
    };
}
