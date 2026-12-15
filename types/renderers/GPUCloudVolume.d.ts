export class GPUCloudVolume {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    width: number;
    height: number;
    depth: number;
    baseScale: number;
    detailScale: number;
    density: number;
    erosion: number;
    seed: number;
    disposed: boolean;
    parameterBuffer: any;
    texture: any;
    view: any;
    module: any;
    pipeline: any;
    bindGroup: any;
    stats: {
        updates: number;
        voxelsGenerated: number;
        dispatches: number;
        uploadedBytes: number;
    };
    lastState: {
        time: any;
        windX: number;
        windZ: number;
        coverage: number;
        humidity: number;
        storm: number;
    };
    assertAlive(): void;
    update(weather: any, options?: {}): this;
    samplingWGSL(group?: number, binding?: number, name?: string): string;
    bindings(): {
        texture: any;
        dimensions: number[];
        format: string;
    };
    readDensity(x: any, y: any, z: any): Promise<number>;
    report(): {
        dimensions: number[];
        lastState: {
            time: any;
            windX: number;
            windZ: number;
            coverage: number;
            humidity: number;
            storm: number;
        };
        stats: {
            updates: number;
            voxelsGenerated: number;
            dispatches: number;
            uploadedBytes: number;
        };
        limitations: {
            clouds: string;
        };
    };
    dispose(): this;
}
export const gpuCloudVolumeWGSL: "\nstruct CloudParams { dimensionsTime: vec4<f32>, windCoverage: vec4<f32>, shape: vec4<f32>, layer: vec4<f32> };\n@group(0) @binding(0) var<uniform> params: CloudParams;\n@group(0) @binding(1) var cloudDensity: texture_storage_3d<r32float, write>;\nfn hash3(p: vec3<i32>) -> f32 { var n = (u32(p.x) * 73856093u) ^ (u32(p.y) * 19349663u) ^ (u32(p.z) * 83492791u) ^ u32(params.layer.w); n = (n ^ (n >> 13u)) * 1274126177u; return f32(n ^ (n >> 16u)) / 4294967295.0; }\nfn valueNoise(p: vec3<f32>) -> f32 { let i = vec3<i32>(floor(p)); let f = fract(p); let u = f * f * (3.0 - 2.0 * f); var result = 0.0; for(var z=0;z<2;z++){for(var y=0;y<2;y++){for(var x=0;x<2;x++){let corner=vec3<i32>(x,y,z);let weight=mix(vec3<f32>(1.0)-u,u,vec3<f32>(corner));result += hash3(i+corner)*weight.x*weight.y*weight.z;}}} return result; }\nfn fbm(p0: vec3<f32>) -> f32 { var p=p0; var amplitude=0.5; var total=0.0; for(var octave=0;octave<4;octave++){total += valueNoise(p)*amplitude;p=p*2.03+vec3<f32>(17.1,9.2,13.7);amplitude*=0.5;} return total; }\n@compute @workgroup_size(4,4,4) fn cloudMain(@builtin(global_invocation_id) id: vec3<u32>) { let dims=vec3<u32>(params.dimensionsTime.xyz); if(any(id>=dims)){return;} let uvw=(vec3<f32>(id)+0.5)/vec3<f32>(dims); let wind=vec3<f32>(params.windCoverage.x,0.0,params.windCoverage.y)*params.dimensionsTime.w*0.001; let base=fbm(uvw*params.shape.x+wind); let detail=fbm(uvw*params.shape.y-wind*1.7); let heightProfile=smoothstep(0.0,params.layer.x,uvw.y)*(1.0-smoothstep(params.layer.y,1.0,uvw.y)); let threshold=1.0-params.windCoverage.z; let humidity=mix(0.65,1.1,params.windCoverage.w); let shaped=(base*humidity-threshold)*params.shape.z-detail*params.shape.w; let stormBoost=mix(1.0,1.7,params.layer.z); let density=clamp(shaped*heightProfile*stormBoost,0.0,1.0); textureStore(cloudDensity,vec3<i32>(id),vec4<f32>(density,0.0,0.0,1.0)); }\n";
