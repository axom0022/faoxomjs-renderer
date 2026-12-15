export class WebGPUDirectLightingPipeline {
    constructor(deviceOrRenderer: any, lightTreeSampler: any, emissiveSampler: any, options?: {});
    device: any;
    candidatesPerPixel: number;
    mixer: WebGPUDirectLightCandidateMixer;
    restir: WebGPUReSTIRDirectLighting;
    visibility: WebGPUReSTIRVisibilityPass;
    frame: number;
    stats: {
        frames: number;
        pixels: number;
        candidates: number;
        resets: number;
    };
    encode(encoder: any, inputs: any, options?: {}): {
        candidateBuffer: any;
        visibleRadiance: any;
        shadowRays: any;
        candidatesPerPixel: number;
        reservoirs: any;
        radiance: any;
        width: number;
        height: number;
        reservoirStride: number;
        radianceStride: number;
    };
    encodeShadowRays(encoder: any, surfaces: any): {
        buffer: any;
        count: any;
        stride: number;
    };
    resolveVisibility(encoder: any, surfaces: any, visibilityBuffer: any): {
        buffer: any;
        count: any;
        stride: number;
    };
    reset(): this;
    bindings(): {
        candidateBuffer: any;
        visibleRadiance: any;
        shadowRays: any;
        candidatesPerPixel: number;
        reservoirs: any;
        radiance: any;
        width: number;
        height: number;
        reservoirStride: number;
        radianceStride: number;
    };
    report(): {
        backend: string;
        candidatesPerPixel: number;
        mixer: {
            backend: string;
            capacity: number;
            maximumDepth: number;
            stats: {
                dispatches: number;
                candidates: number;
                resizes: number;
            };
        };
        restir: {
            backend: string;
            width: number;
            height: number;
            historyValid: boolean;
            candidatesPerPixel: number;
            spatialSamples: number;
            stats: {
                frames: number;
                initialDispatches: number;
                spatialDispatches: number;
                pixels: number;
                resizes: number;
            };
        };
        visibility: {
            backend: string;
            capacity: number;
            stats: {
                rayDispatches: number;
                resolveDispatches: number;
                rays: number;
                resizes: number;
            };
        };
        stats: {
            frames: number;
            pixels: number;
            candidates: number;
            resets: number;
        };
    };
    dispose(): this;
}
import { WebGPUDirectLightCandidateMixer } from "./WebGPUDirectLightCandidateMixer.js";
import { WebGPUReSTIRDirectLighting } from "./WebGPUReSTIRDirectLighting.js";
import { WebGPUReSTIRVisibilityPass } from "./WebGPUReSTIRVisibilityPass.js";
