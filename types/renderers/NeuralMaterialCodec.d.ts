export class NeuralMaterialCodec {
    constructor(options?: {});
    features: number;
    latent: number;
    mean: Float64Array<ArrayBuffer>;
    decoder: any[];
    trained: boolean;
    stats: {
        trains: number;
        samples: number;
        encodes: number;
        decodes: number;
        quantizations: number;
        lastMSE: number;
    };
    train(samples: any, options?: {}): this;
    encode(features: any): Float32Array<ArrayBuffer>;
    decode(latent: any): Float32Array<ArrayBuffer>;
    quantize(latents: any): {
        data: Int8Array<ArrayBuffer>;
        scales: Float32Array<ArrayBuffer>;
        count: any;
        latent: number;
    };
    dequantize(packet: any, index: any): Float32Array<ArrayBuffer>;
    packDecoder(): Float32Array<ArrayBuffer>;
    shader(): string;
    report(): {
        features: number;
        latent: number;
        compressionRatio: number;
        trained: boolean;
        parameters: number;
        stats: {
            trains: number;
            samples: number;
            encodes: number;
            decodes: number;
            quantizations: number;
            lastMSE: number;
        };
    };
}
