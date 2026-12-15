export class DirectionalGuidingDistribution {
    constructor(options?: {});
    zBins: number;
    phiBins: number;
    binCount: number;
    solidAngle: number;
    prior: number;
    training: Float64Array<ArrayBuffer>;
    weights: Float64Array<ArrayBuffer>;
    samples: number;
    weight: number;
    alias: LightAliasTable;
    commits: number;
    index(direction: any): number;
    record(direction: any, contribution: any, samplingPdf?: number): boolean;
    commit(options?: {}): this;
    sample(randomBin: any, randomAlias: any, randomA: any, randomB: any): {
        direction: number[];
        pdf: number;
        bin: number;
    };
    pdf(direction: any): number;
    report(): {
        zBins: number;
        phiBins: number;
        samples: number;
        weight: number;
        commits: number;
        entropy: number;
    };
    entropy(): number;
}
export class PathGuidingField {
    constructor(options?: {});
    cellSize: number;
    zBins: number;
    phiBins: number;
    prior: any;
    minimumSamples: number;
    guidedFraction: number;
    maximumCells: number;
    cells: Map<any, any>;
    clock: number;
    stats: {
        records: number;
        rejected: number;
        cellsCreated: number;
        cellsEvicted: number;
        commits: number;
        guidedSamples: number;
        bsdfSamples: number;
        fallbackSamples: number;
    };
    key(position: any): string;
    cell(position: any, create?: boolean): any;
    evict(): void;
    record(position: any, direction: any, contribution: any, samplingPdf?: number): any;
    commit(options?: {}): this;
    pdf(position: any, direction: any, bsdfPdf?: number): number;
    sample(position: any, randoms: any, bsdfSample: any, bsdfPdf: any): any;
    report(): {
        cellSize: number;
        cells: number;
        maximumCells: number;
        minimumSamples: number;
        guidedFraction: number;
        distributions: any[];
        stats: {
            records: number;
            rejected: number;
            cellsCreated: number;
            cellsEvicted: number;
            commits: number;
            guidedSamples: number;
            bsdfSamples: number;
            fallbackSamples: number;
        };
    };
}
import { LightAliasTable } from "./GPULightTree.js";
