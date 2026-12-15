export class SparseVoxelOctreeReflections {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    maxNodes: any;
    maxSteps: number;
    stepSize: any;
    stepGrowth: any;
    boundsMin: number[];
    boundsMax: number[];
    levels: number;
    nodeCount: number;
    width: number;
    height: number;
    pipeline: any;
    disposed: boolean;
    uniformBuffer: any;
    nodeBuffer: any;
    stats: {
        uploads: number;
        uploadedBytes: number;
        nodes: number;
        voxels: number;
        frames: number;
        pixels: number;
        maxSteps: number;
    };
    build(voxels: any, options?: {}): this;
    resize(width: any, height: any): this;
    outputTexture: any;
    outputView: any;
    ensurePipeline(): void;
    encode(encoder: any, inputs: any, camera: any, options?: {}): this;
    execute(inputs: any, camera: any, options: any): this;
    bindings(): {
        reflectionView: any;
        reflectionTexture: any;
        nodeBuffer: any;
    };
    report(): {
        width: number;
        height: number;
        levels: number;
        boundsMin: number[];
        boundsMax: number[];
        stats: {
            uploads: number;
            uploadedBytes: number;
            nodes: number;
            voxels: number;
            frames: number;
            pixels: number;
            maxSteps: number;
        };
        limitations: {
            representation: string;
        };
    };
    assertAlive(): void;
    dispose(): this;
}
export const sparseVoxelReflectionWGSL: "\nstruct Uniforms { inverseViewProjection: mat4x4<f32>, camera: vec4<f32>, boundsMin: vec4<f32>, boundsMax: vec4<f32>, dimensions: vec4<u32>, settings: vec4<f32> };\nstruct Node { children0: vec4<u32>, children1: vec4<u32>, color: vec4<f32> };\n@group(0) @binding(0) var<uniform> uniforms: Uniforms;\n@group(0) @binding(1) var<storage, read> nodes: array<Node>;\n@group(0) @binding(2) var depthTexture: texture_depth_2d;\n@group(0) @binding(3) var normalRoughness: texture_2d<f32>;\n@group(0) @binding(4) var outputTexture: texture_storage_2d<rgba16float, write>;\nfn child(node: Node, index: u32) -> u32 { if (index < 4u) { return node.children0[index]; } return node.children1[index - 4u]; }\nfn worldPosition(pixel: vec2<u32>, depth: f32) -> vec3<f32> { let uv=(vec2<f32>(pixel)+0.5)/vec2<f32>(uniforms.dimensions.xy); let clip=vec4<f32>(uv.x*2.0-1.0,1.0-uv.y*2.0,depth,1.0); let world=uniforms.inverseViewProjection*clip; return world.xyz/world.w; }\nfn sampleTree(world: vec3<f32>) -> vec4<f32> { let size=uniforms.boundsMax.xyz-uniforms.boundsMin.xyz; var local=(world-uniforms.boundsMin.xyz)/size; if(any(local<vec3<f32>(0.0))||any(local>=vec3<f32>(1.0))){return vec4<f32>(0.0);} var index=0u; for(var level=0u;level<12u;level++){if(level>=uniforms.dimensions.z){break;} let octant=select(0u,1u,local.x>=0.5)+select(0u,2u,local.y>=0.5)+select(0u,4u,local.z>=0.5); let next=child(nodes[index],octant); if(next==0xffffffffu){return vec4<f32>(0.0);} index=next; local=fract(local*2.0);} return nodes[index].color; }\n@compute @workgroup_size(8,8)\nfn main(@builtin(global_invocation_id) id: vec3<u32>){ if(id.x>=uniforms.dimensions.x||id.y>=uniforms.dimensions.y){return;} let pixel=id.xy;let depth=textureLoad(depthTexture,vec2<i32>(pixel),0);if(depth>=0.999999){textureStore(outputTexture,vec2<i32>(pixel),vec4<f32>(0.0));return;}let material=textureLoad(normalRoughness,vec2<i32>(pixel),0);let normal=normalize(material.xyz*2.0-1.0);let world=worldPosition(pixel,depth);let direction=reflect(normalize(world-uniforms.camera.xyz),normal);var distance=uniforms.settings.x;var result=vec4<f32>(0.0);for(var step=0u;step<96u;step++){if(step>=uniforms.dimensions.w){break;}let sample=sampleTree(world+normal*0.01+direction*distance);if(sample.a>0.0){result=vec4<f32>(sample.rgb,sample.a*(1.0-material.w));break;}distance+=uniforms.settings.x*(1.0+f32(step)*uniforms.settings.y);}textureStore(outputTexture,vec2<i32>(pixel),result);}";
