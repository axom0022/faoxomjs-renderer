export class ReSTIRReservoir {
    clear(): this;
    sample: any;
    weightSum: number;
    selectedTarget: any;
    sampleCount: number;
    age: number;
    source: string;
    update(sample: any, target: any, proposalPdf: any, random: any, multiplicity?: number, source?: string): boolean;
    updateWeighted(sample: any, target: any, weight: any, random: any, multiplicity?: number, source?: string): boolean;
    merge(source: any, targetAtDestination: any, random: any, options?: {}): boolean;
    normalization(): number;
    estimate(contribution: any, visibility?: number): number | any[];
    clone(): ReSTIRReservoir;
}
export class ReSTIRReservoirSampler {
    constructor(options?: {});
    width: number;
    height: number;
    candidates: number;
    spatialRounds: number;
    spatialNeighbors: number;
    maxTemporalAge: number;
    maxHistorySamples: number;
    maxSpatialSamples: number;
    seed: number;
    previous: {
        reservoirs: ReSTIRReservoir[];
        surfaces: any;
    };
    current: any[];
    frameIndex: number;
    stats: {
        frames: number;
        initialCandidates: number;
        acceptedInitial: number;
        temporalTests: number;
        temporalAccepted: number;
        spatialTests: number;
        spatialAccepted: number;
        visibilityTests: number;
        invalidCandidates: number;
        disocclusions: number;
    };
    resize(width: any, height: any): this;
    rng(pixel: any, stage?: number): {
        value: number;
    };
    defaultNeighbors(pixel: any, round: any): number[];
    run(surfaces: any, callbacks?: {}): {
        reservoirs: ReSTIRReservoir[];
        estimates: any[];
        frameIndex: number;
    };
    reset(): this;
    report(): {
        width: number;
        height: number;
        candidates: number;
        spatialRounds: number;
        spatialNeighbors: number;
        maxTemporalAge: number;
        frameIndex: number;
        stats: {
            frames: number;
            initialCandidates: number;
            acceptedInitial: number;
            temporalTests: number;
            temporalAccepted: number;
            spatialTests: number;
            spatialAccepted: number;
            visibilityTests: number;
            invalidCandidates: number;
            disocclusions: number;
        };
        backend: string;
        wgslAvailable: boolean;
    };
}
export const restirDirectLightingWGSL: "\nstruct ReSTIRReservoir {\n  sample: vec4<u32>,\n  weightSum: f32,\n  selectedTarget: f32,\n  sampleCount: f32,\n  age: u32,\n};\nfn restirHash(value: u32) -> u32 {\n  var x = value;\n  x = ((x >> 16u) ^ x) * 0x45d9f3bu;\n  x = ((x >> 16u) ^ x) * 0x45d9f3bu;\n  return (x >> 16u) ^ x;\n}\nfn restirRandom(state: ptr<function, u32>) -> f32 {\n  (*state) = restirHash((*state) + 0x9e3779b9u);\n  return f32(*state) / 4294967296.0;\n}\nfn restirUpdate(reservoir: ptr<function, ReSTIRReservoir>, sample: vec4<u32>, target: f32, weight: f32, count: f32, randomValue: f32) {\n  if (!(weight > 0.0) || !(target > 0.0) || !(count > 0.0)) { return; }\n  let weighted = weight * count;\n  (*reservoir).weightSum += weighted;\n  (*reservoir).sampleCount += count;\n  if (randomValue * (*reservoir).weightSum < weighted) {\n    (*reservoir).sample = sample;\n    (*reservoir).selectedTarget = target;\n  }\n}\nfn restirMerge(destination: ptr<function, ReSTIRReservoir>, source: ReSTIRReservoir, targetAtDestination: f32, jacobian: f32, randomValue: f32) {\n  if (!(source.selectedTarget > 0.0)) { return; }\n  let weight = targetAtDestination * source.weightSum / source.selectedTarget * clamp(jacobian, 0.0, 1.0e4);\n  restirUpdate(destination, source.sample, targetAtDestination, weight / max(source.sampleCount, 1.0), source.sampleCount, randomValue);\n}\nfn restirNormalization(reservoir: ReSTIRReservoir) -> f32 {\n  return reservoir.weightSum / max(reservoir.sampleCount * reservoir.selectedTarget, 1.0e-20);\n}\n";
