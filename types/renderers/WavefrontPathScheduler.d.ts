export class WavefrontPathStore {
    constructor(capacity: any);
    capacity: number;
    origin: Float64Array<ArrayBuffer>;
    direction: Float64Array<ArrayBuffer>;
    throughput: Float64Array<ArrayBuffer>;
    radiance: Float64Array<ArrayBuffer>;
    wavelength: Float64Array<ArrayBuffer>;
    pixel: Uint32Array<ArrayBuffer>;
    depth: Uint16Array<ArrayBuffer>;
    randomState: Uint32Array<ArrayBuffer>;
    flags: Uint8Array<ArrayBuffer>;
    set(index: any, state: any): this;
    get(index: any, target?: {}): {};
    update(index: any, state: any): this;
    pack(): ArrayBuffer;
}
export class WavefrontQueue {
    constructor(capacity: any);
    capacity: number;
    indices: Uint32Array<ArrayBuffer>;
    count: number;
    overflow: number;
    push(index: any): boolean;
    clear(): this;
    values(): Uint32Array<ArrayBuffer>;
    pack(): ArrayBuffer;
}
export class WavefrontPathScheduler {
    constructor(options?: {});
    width: number;
    height: number;
    samplesPerPixel: number;
    maxDepth: number;
    rouletteDepth: number;
    seed: number;
    channels: number;
    capacity: number;
    store: WavefrontPathStore;
    queues: {
        active: WavefrontQueue;
        next: WavefrontQueue;
        shadow: WavefrontQueue;
    };
    shadowWork: any[];
    accumulation: Float64Array<ArrayBuffer>;
    stats: {
        runs: number;
        generated: number;
        intersections: number;
        misses: number;
        shades: number;
        shadowRays: number;
        visibleShadowRays: number;
        terminated: number;
        rouletteTerminated: number;
        maxObservedDepth: number;
        queueOverflow: number;
    };
    resize(width: any, height: any, samplesPerPixel?: number): this;
    add(pixel: any, value: any): void;
    run(callbacks?: {}, options?: {}): {
        pixels: Float32Array<ArrayBuffer>;
        width: number;
        height: number;
        stats: {
            runs: number;
            generated: number;
            intersections: number;
            misses: number;
            shades: number;
            shadowRays: number;
            visibleShadowRays: number;
            terminated: number;
            rouletteTerminated: number;
            maxObservedDepth: number;
            queueOverflow: number;
        };
    };
    gpuBuffers(): {
        paths: ArrayBuffer;
        active: ArrayBuffer;
        next: ArrayBuffer;
        shadow: ArrayBuffer;
        capacity: number;
        pathStride: number;
        queueHeaderBytes: number;
    };
    report(): {
        width: number;
        height: number;
        samplesPerPixel: number;
        maxDepth: number;
        rouletteDepth: number;
        capacity: number;
        stats: {
            runs: number;
            generated: number;
            intersections: number;
            misses: number;
            shades: number;
            shadowRays: number;
            visibleShadowRays: number;
            terminated: number;
            rouletteTerminated: number;
            maxObservedDepth: number;
            queueOverflow: number;
        };
        backend: string;
        wgslAvailable: boolean;
    };
}
export const wavefrontQueueWGSL: "\nstruct WavefrontQueue { count: atomic<u32>, capacity: u32, overflow: atomic<u32>, padding: u32, indices: array<u32> };\nstruct WavefrontPath {\n  origin: vec4<f32>, direction: vec4<f32>, throughput: vec4<f32>, radiance: vec4<f32>,\n  pixel: u32, depth: u32, randomState: u32, flags: u32\n};\nfn wavefrontHash(value: u32) -> u32 { var x=value; x=((x>>16u)^x)*0x45d9f3bu; x=((x>>16u)^x)*0x45d9f3bu; return (x>>16u)^x; }\nfn wavefrontRandom(state: ptr<function,u32>) -> f32 { (*state)=wavefrontHash((*state)+0x9e3779b9u); return f32(*state)/4294967296.0; }\nfn wavefrontEnqueue(queue: ptr<storage,read_write,WavefrontQueue>, pathIndex: u32) -> bool {\n  let destination=atomicAdd(&(*queue).count,1u);\n  if(destination>=(*queue).capacity){atomicAdd(&(*queue).overflow,1u);return false;}\n  (*queue).indices[destination]=pathIndex;return true;\n}\n";
