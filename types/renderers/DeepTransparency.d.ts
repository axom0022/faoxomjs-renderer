export class DeepTransparencyResolver {
    constructor(width: any, height: any, options?: {});
    width: number;
    height: number;
    maxLayers: number;
    layers: any[][];
    overflow: {
        color: number[];
        weight: number;
        revealage: number;
    }[];
    stats: {
        fragments: number;
        insertions: number;
        overflows: number;
        resolves: number;
        refracted: number;
    };
    clear(): this;
    insert(pixel: any, fragment: any): boolean;
    fragmentTransmittance(fragment: any): any;
    resolvePixel(pixel: any, background?: number[], sampleBackground?: any): {
        color: number[];
        transmittance: number[];
        layers: number;
        overflow: boolean;
    };
    resolve(background?: number[], sampleBackground?: any): {
        color: number[];
        transmittance: number[];
        layers: number;
        overflow: boolean;
    }[];
    report(): {
        width: number;
        height: number;
        maxLayers: number;
        stats: {
            fragments: number;
            insertions: number;
            overflows: number;
            resolves: number;
            refracted: number;
        };
        storage: string;
    };
}
export const deepTransparencyWGSL: "\nstruct DeepFragment { depth:f32, alpha:f32, ior:f32, thickness:f32, color:vec4<f32>, absorption:vec4<f32>, normal:vec4<f32> };\nfn deepTransmittance(fragment:DeepFragment)->vec3<f32>{return (1.0-fragment.alpha)*exp(-max(fragment.absorption.xyz,vec3<f32>(0.0))*max(fragment.thickness,0.0));}\nfn insertDeepFragment(layers:ptr<function,array<DeepFragment,8>>,count:ptr<function,u32>,fragment:DeepFragment){var position=min(*count,7u);for(var i=0u;i<*count;i++){if(fragment.depth<(*layers)[i].depth){position=i;break;}}var cursor=min(*count,7u);loop{if(cursor<=position){break;}(*layers)[cursor]=(*layers)[cursor-1u];cursor-=1u;}(*layers)[position]=fragment;*count=min(*count+1u,8u);}";
