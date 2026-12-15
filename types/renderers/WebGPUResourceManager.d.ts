export class WebGPUResourceManager {
    constructor(zauna: any);
    device: any;
    buffers: WeakMap<object, any>;
    textures: WeakMap<object, any>;
    cubeTextures: WeakMap<object, any>;
    volumeTextures: WeakMap<object, any>;
    boneBuffers: WeakMap<object, any>;
    samplers: {};
    uniforms: any[];
    defaultTexture: any;
    defaultTextures: {};
    defaultCube: any;
    defaultBone: any;
    buffer(zauna: any, zaunb: any): any;
    uniform(zauna: any): any;
    sampler(zauna: any): any;
    writeTextureData(zauna: any, zaunb: any, zaunc: any, zaund: any, zaune: any): this;
    texture(zauna: any, zaunb: any): any;
    cubeTexture(zauna: any, zaunb: any): any;
    volumeTexture(zauna: any): any;
    defaultCubeResource(): any;
    boneResource(zauna: any): any;
    defaultBoneResource(): any;
    defaultTextureResource(zauna: any, zaunb: any): any;
    dispose(): void;
}
