export class AnalyticPBRGradientProvider {
    constructor(samples?: any[], options?: {});
    samples: any[];
    parameterNames: any;
    stats: {
        renders: number;
        jacobianPixels: number;
        gradients: number;
    };
    setSamples(samples: any): this;
    value(parameters: any, name: any, fallback: any): any;
    dual(parameters: any, name: any, fallback: any, count: any, variables: any): Dual;
    renderWithJacobians(parameters?: {}, context?: {}): {
        image: Float32Array<ArrayBuffer>;
        jacobians: {
            [k: string]: any;
        };
        parameters: any;
        normalization: number;
    };
    render(parameters: any, context?: {}): Promise<Float32Array<ArrayBuffer>>;
    loss(image: any, target: any): number;
    gradient(parameters: any, target: any, context?: {}): Promise<{}>;
    report(): {
        samples: number;
        parameterNames: any;
        stats: {
            renders: number;
            jacobianPixels: number;
            gradients: number;
        };
        method: string;
    };
}
export class GPUJacobianGradientReducer {
    constructor(deviceOrRenderer: any);
    device: any;
    pipeline: any;
    buffers: any[];
    stats: {
        reductions: number;
        dispatches: number;
        uploadedBytes: number;
        readbacks: number;
    };
    usage(name: any, fallback: any): any;
    buffer(size: any, usage: any): any;
    reduce(image: any, target: any, jacobians: any, names?: string[], normalization?: any): Promise<{}>;
    report(): {
        stats: {
            reductions: number;
            dispatches: number;
            uploadedBytes: number;
            readbacks: number;
        };
        backend: string;
    };
    dispose(): void;
}
export class JacobianDifferentiableProvider {
    constructor(provider: any, options?: {});
    provider: any;
    reducer: any;
    stats: {
        renders: number;
        gradients: number;
        gpuGradients: number;
    };
    render(parameters: any, context?: {}): Promise<any>;
    loss(image: any, target: any): any;
    gradient(parameters: any, target: any, context?: {}): Promise<any>;
    report(): {
        provider: any;
        reducer: any;
        stats: {
            renders: number;
            gradients: number;
            gpuGradients: number;
        };
    };
}
export const gpuJacobianGradientWGSL: "\nstruct Parameters { elementCount: u32, parameterCount: u32, workgroups: u32, padding: u32 };\n@group(0) @binding(0) var<uniform> parameters: Parameters;\n@group(0) @binding(1) var<storage, read> rendered: array<f32>;\n@group(0) @binding(2) var<storage, read> target: array<f32>;\n@group(0) @binding(3) var<storage, read> jacobians: array<f32>;\n@group(0) @binding(4) var<storage, read_write> partials: array<f32>;\nvar<workgroup> shared: array<f32, 64>;\n@compute @workgroup_size(64)\nfn main(@builtin(global_invocation_id) global: vec3<u32>, @builtin(local_invocation_id) local: vec3<u32>, @builtin(workgroup_id) group: vec3<u32>) {\n  let parameter = group.y;\n  let index = global.x;\n  var value = 0.0;\n  if (index < parameters.elementCount && parameter < parameters.parameterCount) { value = 2.0 * (rendered[index] - target[index]) * jacobians[parameter * parameters.elementCount + index] / f32(parameters.padding); }\n  shared[local.x] = value;\n  workgroupBarrier();\n  var stride = 32u;\n  loop { if (local.x < stride) { shared[local.x] += shared[local.x + stride]; } workgroupBarrier(); if (stride == 1u) { break; } stride /= 2u; }\n  if (local.x == 0u) { partials[parameter * parameters.workgroups + group.x] = shared[0]; }\n}";
declare class Dual {
    static constant(value: any, count: any): Dual;
    static variable(value: any, count: any, index: any): Dual;
    constructor(value: any, gradient: any);
    value: any;
    gradient: any;
}
export {};
