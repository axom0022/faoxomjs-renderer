export class FrameProfiler {
    constructor(zasra: any, zasrb: any);
    renderer: any;
    enabled: boolean;
    overlay: boolean;
    overlayTarget: any;
    historyLength: any;
    maxPasses: any;
    gpuTimestamps: boolean;
    timestampPeriod: any;
    ledger: any;
    history: any[];
    stats: {
        frames: number;
        sampled: number;
        gpuFrames: number;
        cpuFrames: number;
        avgGpuMs: number;
        avgFps: number;
    };
    frame: {
        frame: number;
        tsUs: number;
        passes: any[];
        totalGpuMs: number;
        totalCpuMs: number;
        draws: number;
        triangles: number;
        pipelines: number;
        ledger: any;
        fps: number;
        source: any;
    };
    lastReadback: any;
    _inFrame: boolean;
    _querySet: any;
    _resolveBuffer: any;
    _staging: any[];
    _stagingIndex: number;
    _slot: number;
    _pending: boolean;
    _watchedDevice: any;
    _gpuTimers: boolean;
    _lastFrameAt: number;
    _fpsEMA: number;
    _overlayCanvas: HTMLCanvasElement;
    _overlayContext: CanvasRenderingContext2D;
    _disposed: boolean;
    _now(): number;
    _nowUs(): number;
    _period(): any;
    _watchDevice(): void;
    passDescriptor(zasra: any, zasrb: any): any;
    beginFrame(): this;
    resolve(zasra: any): this;
    endFrame(zasra: any): this;
    _readTimestamps(): any;
    _finishFrame(frame?: any): void;
    _ensureOverlay(): HTMLCanvasElement;
    _drawOverlay(): void;
    exportTrace(): {
        traceEvents: ({
            name: string;
            cat: string;
            ph: string;
            ts: any;
            dur: number;
            pid: number;
            tid: number;
            args: {
                frame: any;
                timing: string;
                fps?: undefined;
                draws?: undefined;
                triangles?: undefined;
                gpuMs?: undefined;
            };
        } | {
            name: string;
            cat: string;
            ph: string;
            ts: any;
            pid: number;
            tid: number;
            args: {
                fps: number;
                draws: any;
                triangles: any;
                gpuMs: number;
                frame?: undefined;
                timing?: undefined;
            };
            dur?: undefined;
        })[];
        otherData: {
            generator: string;
            frames: number;
            source: string;
        };
    };
    downloadTrace(zasra: any): {
        traceEvents: ({
            name: string;
            cat: string;
            ph: string;
            ts: any;
            dur: number;
            pid: number;
            tid: number;
            args: {
                frame: any;
                timing: string;
                fps?: undefined;
                draws?: undefined;
                triangles?: undefined;
                gpuMs?: undefined;
            };
        } | {
            name: string;
            cat: string;
            ph: string;
            ts: any;
            pid: number;
            tid: number;
            args: {
                fps: number;
                draws: any;
                triangles: any;
                gpuMs: number;
                frame?: undefined;
                timing?: undefined;
            };
            dur?: undefined;
        })[];
        otherData: {
            generator: string;
            frames: number;
            source: string;
        };
    };
    frameSnapshot(): {
        frame: number;
        tsUs: number;
        passes: any[];
        totalGpuMs: number;
        totalCpuMs: number;
        draws: number;
        triangles: number;
        pipelines: number;
        ledger: any;
        fps: number;
        source: any;
    };
    dispose(): this;
}
