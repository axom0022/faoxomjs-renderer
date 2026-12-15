export class NonlinearNeuralMaterialCodec {
    constructor(options?: {});
    features: number;
    hidden: number;
    latent: number;
    parameters: {
        e1: Float64Array<ArrayBuffer>;
        eb1: Float64Array<ArrayBuffer>;
        e2: Float64Array<ArrayBuffer>;
        eb2: Float64Array<ArrayBuffer>;
        d1: Float64Array<ArrayBuffer>;
        db1: Float64Array<ArrayBuffer>;
        d2: Float64Array<ArrayBuffer>;
        db2: Float64Array<ArrayBuffer>;
    };
    trained: boolean;
    stats: {
        trains: number;
        epochs: number;
        samples: number;
        encodes: number;
        decodes: number;
        quantizations: number;
        lastMSE: number;
    };
    encode(features: any): Float32Array<ArrayBuffer>;
    decode(latent: any): Float32Array<ArrayBuffer>;
    train(samples: any, options?: {}): this;
    quantize(latents: any): {
        data: Int8Array<ArrayBuffer>;
        scales: Float32Array<ArrayBuffer>;
        count: any;
        latent: number;
        nonlinear: boolean;
    };
    dequantize(packet: any, index: any): Float32Array<ArrayBuffer>;
    packDecoder(): Float32Array<ArrayBuffer>;
    shader(): string;
    report(): {
        backend: string;
        features: number;
        hidden: number;
        latent: number;
        compressionRatio: number;
        parameters: number;
        trained: boolean;
        stats: {
            trains: number;
            epochs: number;
            samples: number;
            encodes: number;
            decodes: number;
            quantizations: number;
            lastMSE: number;
        };
    };
}
