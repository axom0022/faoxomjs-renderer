export class VirtualShadowAlphaCasterPipeline {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    casters: any[];
    pipeline: any;
    fallbackTexture: any;
    fallbackView: any;
    fallbackSampler: any;
    stats: {
        casters: number;
        uploads: number;
        draws: number;
        cutoutDraws: number;
        stochasticDraws: number;
        skipped: number;
    };
    defaultThreshold: any;
    defaultStochastic: boolean;
    add(object: any, options?: {}): this;
    remove(object: any): boolean;
    ensureFallback(): void;
    ensurePipeline(): void;
    geometry(entry: any): any;
    resources(entry: any): any;
    encode(pass: any, context?: {}): this;
    disposeRecord(record: any): void;
    disposeEntry(entry: any): void;
    report(): {
        casters: number;
        defaultThreshold: any;
        defaultStochastic: boolean;
        stats: {
            casters: number;
            uploads: number;
            draws: number;
            cutoutDraws: number;
            stochasticDraws: number;
            skipped: number;
        };
        limitations: {
            translucency: string;
        };
    };
    dispose(): this;
}
export function alphaCoverage(alpha: any, opacity?: number, threshold?: number, stochastic?: boolean, x?: number, y?: number, seed?: number): boolean;
export const virtualShadowAlphaCasterWGSL: "\nstruct PageUniform { pageProjection: mat4x4<f32> };\nstruct CasterUniform { model: mat4x4<f32>, alpha: vec4<f32> };\n@group(0) @binding(0) var<uniform> page: PageUniform;\n@group(1) @binding(0) var<uniform> caster: CasterUniform;\n@group(1) @binding(1) var alphaTexture: texture_2d<f32>;\n@group(1) @binding(2) var alphaSampler: sampler;\nstruct VertexOutput { @builtin(position) position: vec4<f32>, @location(0) uv: vec2<f32> };\n@vertex fn vertexMain(@location(0) position: vec3<f32>, @location(1) uv: vec2<f32>) -> VertexOutput {\n  var output: VertexOutput;\n  output.position = page.pageProjection * caster.model * vec4<f32>(position, 1.0);\n  output.position.z = output.position.z * 0.5 + output.position.w * 0.5;\n  output.uv = uv;\n  return output;\n}\nfn noise(pixel: vec2<f32>, seed: f32) -> f32 {\n  return fract(sin(dot(pixel + vec2<f32>(seed, seed * 1.618), vec2<f32>(12.9898, 78.233))) * 43758.5453);\n}\n@fragment fn fragmentMain(input: VertexOutput) {\n  let sampled = textureSample(alphaTexture, alphaSampler, input.uv).a * caster.alpha.y;\n  if (caster.alpha.z > 0.5) {\n    if (sampled <= noise(input.position.xy, caster.alpha.w)) { discard; }\n  } else if (sampled < caster.alpha.x) { discard; }\n}";
