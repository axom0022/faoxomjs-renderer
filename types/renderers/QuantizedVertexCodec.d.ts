export class QuantizedVertexCodec {
    constructor(options?: {});
    positionBits: number;
    normalBits: number;
    uvBits: number;
    stride: number;
    clampUV: boolean;
    array(value: any, name: any): any;
    encode(attributes: any): {
        bytes: Uint8Array<ArrayBuffer>;
        vertexCount: number;
        stride: number;
        format: string;
        offset: number[];
        scale: number[];
        bounds: {
            minimum: number[];
            maximum: number[];
        };
        sourceBytes: any;
        encodedBytes: number;
    };
    decode(encoded: any): {
        positions: Float32Array<ArrayBuffer>;
        normals: Float32Array<ArrayBuffer>;
        uvs: Float32Array<ArrayBuffer>;
    };
}
export const QUANTIZED_VERTEX_FORMAT: "quantized-v1";
export const QUANTIZED_VERTEX_STRIDE: 20;
export const QUANTIZED_GEOMETRY_FLAG: 1;
export const quantizedVertexDecodeWGSL: "\nstruct QuantizedVertex {\n    position: vec4<i32>,\n    normal: vec4<f32>,\n    uv: vec2<f32>,\n};\nfn decodeQuantizedPosition(value: vec4<i32>, offset: vec3<f32>, scale: vec3<f32>) -> vec3<f32> {\n    return offset + clamp(vec3<f32>(value.xyz) / 32767.0, vec3<f32>(-1.0), vec3<f32>(1.0)) * scale;\n}\nfn decodeQuantizedNormal(value: vec4<f32>) -> vec3<f32> {\n    return normalize(value.xyz);\n}";
