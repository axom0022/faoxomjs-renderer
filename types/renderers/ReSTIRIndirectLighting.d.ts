export class ReSTIRIndirectLighting {
    constructor(options?: {});
    width: number;
    height: number;
    candidates: number;
    spatialNeighbors: number;
    maxHistory: number;
    maxAge: number;
    mode: any;
    seed: number;
    previous: {
        primary: any;
        reservoirs: ReSTIRReservoir[];
    };
    frame: number;
    stats: {
        frames: number;
        rays: number;
        misses: number;
        temporalAccepted: number;
        spatialAccepted: number;
        reconnections: number;
        rejectedShifts: number;
        visibilityTests: number;
    };
    resize(width: any, height: any): this;
    jacobian(sourcePrimary: any, destinationPrimary: any, sample: any): number;
    validPrimary(a: any, b: any, options: any): boolean;
    target(sample: any, primary: any, callbacks: any, pixel: any): any;
    shift(source: any, destination: any, sample: any, callbacks: any, sourcePixel: any, destinationPixel: any): {
        sample: any;
        jacobian: any;
    };
    neighbors(pixel: any): number[];
    run(primary: any, callbacks?: {}, options?: {}): {
        reservoirs: ReSTIRReservoir[];
        estimates: any[];
        frame: number;
        mode: any;
    };
    reset(): this;
    report(): {
        width: number;
        height: number;
        mode: any;
        candidates: number;
        frame: number;
        stats: {
            frames: number;
            rays: number;
            misses: number;
            temporalAccepted: number;
            spatialAccepted: number;
            reconnections: number;
            rejectedShifts: number;
            visibilityTests: number;
        };
        backend: string;
    };
}
export const restirIndirectLightingWGSL: "\nstruct IndirectSample { secondaryPosition: vec4<f32>, secondaryNormal: vec4<f32>, radiancePdf: vec4<f32>, directionDistance: vec4<f32> };\nfn indirectReconnectionJacobian(sourcePrimary:vec3<f32>,destinationPrimary:vec3<f32>,sample:IndirectSample)->f32{\n let sourceDelta=sample.secondaryPosition.xyz-sourcePrimary;let destinationDelta=sample.secondaryPosition.xyz-destinationPrimary;\n let sourceDistance2=max(dot(sourceDelta,sourceDelta),1.0e-8);let destinationDistance2=max(dot(destinationDelta,destinationDelta),1.0e-8);\n let sourceCosine=max(abs(dot(sample.secondaryNormal.xyz,-normalize(sourceDelta))),1.0e-6);let destinationCosine=max(abs(dot(sample.secondaryNormal.xyz,-normalize(destinationDelta))),1.0e-6);\n return clamp((destinationCosine*sourceDistance2)/(sourceCosine*destinationDistance2),0.0,1.0e4);\n}\nfn indirectPairwiseMIS(selectedTarget:f32,neighborTarget:f32,selectedCount:f32,neighborCount:f32)->f32{\n let selected=selectedTarget*selectedCount;let neighbor=neighborTarget*neighborCount;return selected/max(selected+neighbor,1.0e-20);\n}";
import { ReSTIRReservoir } from "./ReSTIRDirectLighting.js";
