export class NeuralRadianceCache {
    constructor(options?: {});
    frequencies: number;
    hidden: number;
    inputSize: number;
    replayCapacity: number;
    learningRate: any;
    beta1: any;
    beta2: any;
    epsilon: any;
    layers: {
        inputs: any;
        outputs: any;
        weights: Float32Array<ArrayBuffer>;
        bias: Float32Array<any>;
        mw: Float32Array<ArrayBuffer>;
        vw: Float32Array<ArrayBuffer>;
        mb: Float32Array<any>;
        vb: Float32Array<any>;
    }[];
    replay: any[];
    seen: number;
    step: number;
    stats: {
        records: number;
        replacements: number;
        batches: number;
        samples: number;
        queries: number;
        lastLoss: number;
    };
    layer(inputs: any, outputs: any, seed: any): {
        inputs: any;
        outputs: any;
        weights: Float32Array<ArrayBuffer>;
        bias: Float32Array<any>;
        mw: Float32Array<ArrayBuffer>;
        vw: Float32Array<ArrayBuffer>;
        mb: Float32Array<any>;
        vb: Float32Array<any>;
    };
    encode(sample: any): Float32Array<ArrayBuffer>;
    forward(input: any, training?: boolean): any;
    query(sample: any): any;
    record(sample: any, target: any, weight?: number, random?: () => number): this;
    trainBatch(count?: number, random?: () => number): number;
    pack(): Float32Array<ArrayBuffer>;
    snapshot(): {
        format: string;
        frequencies: number;
        hidden: number;
        step: number;
        weights: number[];
    };
    restore(snapshot: any): this;
    report(): {
        inputSize: number;
        hidden: number;
        parameters: number;
        replay: number;
        replayCapacity: number;
        step: number;
        stats: {
            records: number;
            replacements: number;
            batches: number;
            samples: number;
            queries: number;
            lastLoss: number;
        };
    };
}
export function neuralRadianceCacheWGSL(inputSize: any, hidden: any): string;
