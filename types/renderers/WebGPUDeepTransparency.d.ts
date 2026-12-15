export class WebGPUDeepTransparency {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    width: number;
    height: number;
    maxLayers: number;
    fragmentCapacity: number;
    fragmentCount: number;
    buffers: {};
    textures: {};
    pipelines: {};
    sampler: any;
    stats: {
        frames: number;
        uploads: number;
        uploadedBytes: number;
        clearDispatches: number;
        buildDispatches: number;
        resolveDispatches: number;
        resizes: number;
    };
    usage(): {
        B: any;
        T: any;
    };
    resize(width: any, height: any): this;
    outputTexture: any;
    outputView: any;
    uploadFragments(fragments: any): this;
    ensurePipelines(): void;
    encode(encoder: any, inputs: any, options?: {}): this;
    fragmentBindings(): {
        buffer: any;
        capacity: number;
        stride: number;
    };
    bindings(): {
        output: any;
        view: any;
        width: number;
        height: number;
        format: string;
    };
    report(): {
        backend: string;
        width: number;
        height: number;
        maxLayers: number;
        fragmentCapacity: number;
        fragmentCount: number;
        stats: {
            frames: number;
            uploads: number;
            uploadedBytes: number;
            clearDispatches: number;
            buildDispatches: number;
            resolveDispatches: number;
            resizes: number;
        };
    };
    dispose(): this;
}
export const deepTransparencyClearWGSL: "\nstruct PixelState { lock:atomic<u32>, count:u32, overflowWeight:f32, revealage:f32, overflowColor:vec4<f32> };struct Telemetry { fragments:atomic<u32>, overflows:atomic<u32>, lockFailures:atomic<u32>, resolved:atomic<u32> };struct Settings { dimensions:vec4<u32>, values:vec4<f32> };@group(0) @binding(0) var<storage,read_write> states:array<PixelState>;@group(0) @binding(1) var<storage,read_write> telemetry:Telemetry;@group(0) @binding(2) var<uniform> settings:Settings;@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3<u32>){let pixels=settings.dimensions.x*settings.dimensions.y;if(id.x<pixels){atomicStore(&states[id.x].lock,0u);states[id.x].count=0u;states[id.x].overflowWeight=0.0;states[id.x].revealage=1.0;states[id.x].overflowColor=vec4<f32>(0);}if(id.x==0u){atomicStore(&telemetry.fragments,0u);atomicStore(&telemetry.overflows,0u);atomicStore(&telemetry.lockFailures,0u);atomicStore(&telemetry.resolved,0u);}}";
export const deepTransparencyBuildWGSL: "\nstruct Fragment { pixel:u32, depth:f32, alpha:f32, ior:f32, color:vec4<f32>, absorptionThickness:vec4<f32>, normalScale:vec4<f32> };struct PixelState { lock:atomic<u32>, count:u32, overflowWeight:f32, revealage:f32, overflowColor:vec4<f32> };struct Telemetry { fragments:atomic<u32>, overflows:atomic<u32>, lockFailures:atomic<u32>, resolved:atomic<u32> };struct Settings { dimensions:vec4<u32>, values:vec4<f32> };@group(0) @binding(0) var<storage,read> fragments:array<Fragment>;@group(0) @binding(1) var<storage,read_write> states:array<PixelState>;@group(0) @binding(2) var<storage,read_write> layers:array<Fragment>;@group(0) @binding(3) var<storage,read_write> telemetry:Telemetry;@group(0) @binding(4) var<uniform> settings:Settings;\nfn accumulateOverflow(pixel:u32,fragment:Fragment){let weight=max(1e-4,fragment.alpha*(1e-2+pow(1.0-clamp(fragment.depth,0.0,1.0),3.0)));states[pixel].overflowColor.xyz+=fragment.color.xyz*fragment.alpha*weight;states[pixel].overflowWeight+=weight;states[pixel].revealage*=1.0-fragment.alpha;atomicAdd(&telemetry.overflows,1u);}\n@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3<u32>){if(id.x>=settings.dimensions.z){return;}let fragment=fragments[id.x];let pixels=settings.dimensions.x*settings.dimensions.y;if(fragment.pixel>=pixels||fragment.depth!=fragment.depth||abs(fragment.depth)>1e20){return;}var acquired=false;for(var spin=0u;spin<64u;spin++){let result=atomicCompareExchangeWeak(&states[fragment.pixel].lock,0u,1u);if(result.exchanged){acquired=true;break;}}if(!acquired){atomicAdd(&telemetry.lockFailures,1u);return;}let maximum=settings.dimensions.w;let count=min(states[fragment.pixel].count,maximum);var position=count;for(var index=0u;index<count;index++){if(fragment.depth<layers[fragment.pixel*maximum+index].depth){position=index;break;}}if(count<maximum){var cursor=count;loop{if(cursor<=position){break;}layers[fragment.pixel*maximum+cursor]=layers[fragment.pixel*maximum+cursor-1u];cursor-=1u;}layers[fragment.pixel*maximum+position]=fragment;states[fragment.pixel].count=count+1u;}else if(position<maximum){let removed=layers[fragment.pixel*maximum+maximum-1u];accumulateOverflow(fragment.pixel,removed);var cursor=maximum-1u;loop{if(cursor<=position){break;}layers[fragment.pixel*maximum+cursor]=layers[fragment.pixel*maximum+cursor-1u];cursor-=1u;}layers[fragment.pixel*maximum+position]=fragment;}else{accumulateOverflow(fragment.pixel,fragment);}atomicAdd(&telemetry.fragments,1u);atomicStore(&states[fragment.pixel].lock,0u);}";
export const deepTransparencyResolveWGSL: "\nstruct Fragment { pixel:u32, depth:f32, alpha:f32, ior:f32, color:vec4<f32>, absorptionThickness:vec4<f32>, normalScale:vec4<f32> };struct PixelState { lock:atomic<u32>, count:u32, overflowWeight:f32, revealage:f32, overflowColor:vec4<f32> };struct Telemetry { fragments:atomic<u32>, overflows:atomic<u32>, lockFailures:atomic<u32>, resolved:atomic<u32> };struct Settings { dimensions:vec4<u32>, values:vec4<f32> };@group(0) @binding(0) var<storage,read_write> states:array<PixelState>;@group(0) @binding(1) var<storage,read> layers:array<Fragment>;@group(0) @binding(2) var backgroundTexture:texture_2d<f32>;@group(0) @binding(3) var backgroundSampler:sampler;@group(0) @binding(4) var outputTexture:texture_storage_2d<rgba16float,write>;@group(0) @binding(5) var<storage,read_write> telemetry:Telemetry;@group(0) @binding(6) var<uniform> settings:Settings;\n@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3<u32>){if(any(id.xy>=settings.dimensions.xy)){return;}let pixel=id.y*settings.dimensions.x+id.x;let uv=(vec2<f32>(id.xy)+.5)/vec2<f32>(settings.dimensions.xy);let background=textureSampleLevel(backgroundTexture,backgroundSampler,uv,0.0).rgb;var color=vec3<f32>(0);var transmittance=vec3<f32>(1);let count=min(states[pixel].count,settings.dimensions.w);for(var index=0u;index<count;index++){let fragment=layers[pixel*settings.dimensions.w+index];var behind=background;if(fragment.ior>1.0){let normal=normalize(fragment.normalScale.xyz);let eta=1.0/fragment.ior;let cosine=-normal.z;let k=1.0-eta*eta*(1.0-cosine*cosine);let refracted=select(vec3<f32>(0,0,1),eta*vec3<f32>(0,0,-1)+(eta*cosine-sqrt(max(k,0.0)))*normal,k>=0.0);let offset=refracted.xy*fragment.absorptionThickness.w*fragment.normalScale.w/vec2<f32>(settings.dimensions.xy);behind=textureSampleLevel(backgroundTexture,backgroundSampler,clamp(uv+offset,vec2<f32>(0),vec2<f32>(1)),0.0).rgb;}color+=transmittance*fragment.alpha*(fragment.color.xyz+select(vec3<f32>(0),behind*.02,fragment.ior>1.0));transmittance*=(1.0-fragment.alpha)*exp(-max(fragment.absorptionThickness.xyz,vec3<f32>(0))*max(fragment.absorptionThickness.w,0.0));}if(states[pixel].overflowWeight>0.0){let tail=states[pixel].overflowColor.xyz/states[pixel].overflowWeight;color+=transmittance*tail*(1.0-states[pixel].revealage);transmittance*=states[pixel].revealage;}color+=transmittance*background;textureStore(outputTexture,vec2<i32>(id.xy),vec4<f32>(color,1));atomicAdd(&telemetry.resolved,1u);}";
