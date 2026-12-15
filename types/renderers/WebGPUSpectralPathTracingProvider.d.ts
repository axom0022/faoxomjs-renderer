export class WebGPUSpectralPathTracingProvider {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    width: number;
    height: number;
    maxBounces: number;
    seed: number;
    textureSize: number;
    baseTexture: any;
    baseTextureView: any;
    normalTexture: any;
    normalTextureView: any;
    roughnessTexture: any;
    roughnessTextureView: any;
    baseTextureSampler: any;
    pipeline: any;
    bindGroup: any;
    buffers: {};
    scene: any;
    camera: {
        origin: any[];
        forward: any;
        right: any;
        up: number[];
        fov: any;
    };
    counts: {
        materials: number;
        spheres: number;
        triangles: number;
    };
    stats: {
        sceneUploads: number;
        uploadedBytes: number;
        renders: number;
        dispatches: number;
        readbacks: number;
        pixels: number;
        textureUploads: number;
        textureBytes: number;
        bvhRefits: number;
        refitBytes: number;
    };
    usage(name: any, fallback: any): any;
    create(name: any, size: any, usage: any): any;
    resize(width: any, height: any): this;
    uploadTextureKind(materials: any, keys: any, name: any, format: any, fallback: any): {
        layers: Int32Array<any>;
        count: number;
    };
    uploadTextures(materials: any): {
        base: Int32Array<any>;
        normal: Int32Array<any>;
        roughness: Int32Array<any>;
    };
    textureLayerCount: number;
    textureCounts: {
        base: number;
        normal: number;
        roughness: number;
    };
    setScene(scene?: {}): this;
    bvhHierarchy: {
        triangles: any[];
        nodes: any[];
        order: any[];
    } | {
        triangles: any;
        nodes: any;
        order: any;
    };
    materialSources: any;
    environment: any[];
    refitTriangles(sourceTriangles: any): this;
    setCamera(camera?: {}): this;
    ensurePipeline(): void;
    uniforms(sample?: number): ArrayBuffer;
    encode(encoder: any, options?: {}): this;
    renderSample(scene: any, camera: any, options?: {}): Promise<Float32Array<ArrayBuffer>>;
    bindings(): {
        output: any;
        width: number;
        height: number;
        format: string;
    };
    report(): {
        width: number;
        height: number;
        maxBounces: number;
        scene: {
            materials: number;
            spheres: number;
            triangles: number;
        };
        stats: {
            sceneUploads: number;
            uploadedBytes: number;
            renders: number;
            dispatches: number;
            readbacks: number;
            pixels: number;
            textureUploads: number;
            textureBytes: number;
            bvhRefits: number;
            refitBytes: number;
        };
        backend: string;
        lighting: string;
        textures: {
            maximumSize: number;
            format: string;
            base?: number;
            normal?: number;
            roughness?: number;
        };
        limitations: {
            traversal: string;
            evidence: string;
        };
    };
    dispose(): this;
}
export function buildLinearBVH(source: any, leafSize?: number): {
    triangles: any[];
    nodes: any[];
    order: any[];
};
export function refitLinearBVH(hierarchy: any, source: any): {
    triangles: any;
    nodes: any;
    order: any;
};
export const webgpuSpectralPathTracingWGSL: "\nstruct Camera { origin: vec4<f32>, forward: vec4<f32>, right: vec4<f32>, up: vec4<f32>, params: vec4<u32>, environment: vec4<f32> };\nstruct Material { base: vec4<f32>, emission: vec4<f32>, surface: vec4<f32>, spectral: vec4<f32>, textures: vec4<u32> };\nstruct Sphere { centerRadius: vec4<f32>, data: vec4<u32> };\nstruct Triangle { a: vec4<f32>, b: vec4<f32>, c: vec4<f32>, uvAB: vec4<f32>, uvC: vec4<f32>, data: vec4<u32> };\nstruct BVHNode { minimum: vec4<f32>, maximum: vec4<f32>, data: vec4<u32> };\nstruct AreaLight { data: vec4<u32>, emissionArea: vec4<f32> };\nstruct Hit { distance: f32, normal: vec3<f32>, material: u32, front: u32, primitive: u32, uv: vec2<f32>, tangent: vec3<f32> };\n@group(0) @binding(0) var<uniform> camera: Camera;\n@group(0) @binding(1) var<storage, read> materials: array<Material>;\n@group(0) @binding(2) var<storage, read> spheres: array<Sphere>;\n@group(0) @binding(3) var<storage, read> triangles: array<Triangle>;\n@group(0) @binding(4) var<storage, read> bvhNodes: array<BVHNode>;\n@group(0) @binding(5) var<storage, read> areaLights: array<AreaLight>;\n@group(0) @binding(6) var<storage, read_write> outputPixels: array<vec4<f32>>;\n@group(0) @binding(7) var baseTextures: texture_2d_array<f32>;\n@group(0) @binding(8) var baseTextureSampler: sampler;\n@group(0) @binding(9) var normalTextures: texture_2d_array<f32>;\n@group(0) @binding(10) var roughnessTextures: texture_2d_array<f32>;\nfn hash(value: u32) -> u32 { var x=value; x=((x>>16u)^x)*0x45d9f3bu; x=((x>>16u)^x)*0x45d9f3bu; return (x>>16u)^x; }\nfn random(state: ptr<function,u32>) -> f32 { (*state)=hash((*state)+0x9e3779b9u); return f32(*state)/4294967296.0; }\nfn spectrum(rgb: vec3<f32>, wavelength: f32) -> f32 { let r=exp(-0.5*pow((wavelength-610.0)/42.0,2.0)); let g=exp(-0.5*pow((wavelength-545.0)/35.0,2.0)); let b=exp(-0.5*pow((wavelength-455.0)/28.0,2.0)); return max(0.0,dot(rgb,vec3<f32>(r,g,b))); }\nfn observer(w: f32) -> vec3<f32> { let x=1.056*exp(-0.5*pow((w-599.8)/37.9,2.0))+0.362*exp(-0.5*pow((w-442.0)/16.0,2.0))-0.065*exp(-0.5*pow((w-501.1)/20.4,2.0)); let y=0.821*exp(-0.5*pow((w-568.8)/46.9,2.0))+0.286*exp(-0.5*pow((w-530.9)/16.3,2.0)); let z=1.217*exp(-0.5*pow((w-437.0)/11.8,2.0))+0.681*exp(-0.5*pow((w-459.0)/26.0,2.0)); let rgb=vec3<f32>(3.2406*x-1.5372*y-0.4986*z,-0.9689*x+1.8758*y+0.0415*z,0.0557*x-0.204*y+1.057*z); return max(rgb,vec3<f32>(0.0)); }\nfn randomUnit(state: ptr<function,u32>) -> vec3<f32> { let z=random(state)*2.0-1.0; let a=random(state)*6.283185307; let r=sqrt(max(0.0,1.0-z*z)); return vec3<f32>(cos(a)*r,sin(a)*r,z); }\nfn cosineDirection(normal: vec3<f32>,state: ptr<function,u32>) -> vec3<f32> { let helper=select(vec3<f32>(1,0,0),vec3<f32>(0,1,0),abs(normal.x)>0.9); let tangent=normalize(cross(helper,normal)); let bitangent=cross(normal,tangent); let r1=random(state);let r2=random(state);let r=sqrt(r2);return normalize(tangent*cos(6.283185307*r1)*r+bitangent*sin(6.283185307*r1)*r+normal*sqrt(1.0-r2)); }\nfn hitBox(origin: vec3<f32>, inverseDirection: vec3<f32>, minimum: vec3<f32>, maximum: vec3<f32>, maximumDistance: f32) -> bool { let first=(minimum-origin)*inverseDirection;let second=(maximum-origin)*inverseDirection;let near=max(max(min(first.x,second.x),min(first.y,second.y)),max(0.0001,min(first.z,second.z)));let far=min(min(max(first.x,second.x),max(first.y,second.y)),min(max(first.z,second.z),maximumDistance));return far>=near; }\nfn intersectTriangle(origin: vec3<f32>,direction: vec3<f32>,triangle: Triangle,primitiveIndex: u32,maximumDistance: f32) -> Hit {let edgeA=triangle.b.xyz-triangle.a.xyz;let edgeB=triangle.c.xyz-triangle.a.xyz;let p=cross(direction,edgeB);let determinant=dot(edgeA,p);if(abs(determinant)<1e-8){return Hit(1e30,vec3<f32>(0),0u,0u,0xffffffffu,vec2<f32>(0),vec3<f32>(1,0,0));}let inverse=1.0/determinant;let delta=origin-triangle.a.xyz;let u=dot(delta,p)*inverse;if(u<0.0||u>1.0){return Hit(1e30,vec3<f32>(0),0u,0u,0xffffffffu,vec2<f32>(0),vec3<f32>(1,0,0));}let q=cross(delta,edgeA);let v=dot(direction,q)*inverse;if(v<0.0||u+v>1.0){return Hit(1e30,vec3<f32>(0),0u,0u,0xffffffffu,vec2<f32>(0),vec3<f32>(1,0,0));}let t=dot(edgeB,q)*inverse;if(t<=0.0001||t>=maximumDistance){return Hit(1e30,vec3<f32>(0),0u,0u,0xffffffffu,vec2<f32>(0),vec3<f32>(1,0,0));}let outward=normalize(cross(edgeA,edgeB));let front=dot(direction,outward)<0.0;let barycentric=vec3<f32>(1.0-u-v,u,v);let uv=triangle.uvAB.xy*barycentric.x+triangle.uvAB.zw*barycentric.y+triangle.uvC.xy*barycentric.z;let duvA=triangle.uvAB.zw-triangle.uvAB.xy;let duvB=triangle.uvC.xy-triangle.uvAB.xy;let uvDet=duvA.x*duvB.y-duvA.y*duvB.x;let fallback=cross(select(vec3<f32>(1,0,0),vec3<f32>(0,1,0),abs(outward.y)>0.9),outward);var tangent=normalize(fallback);if(abs(uvDet)>0.000001){tangent=normalize((edgeA*duvB.y-edgeB*duvA.y)/uvDet);}return Hit(t,select(-outward,outward,front),triangle.data.x,select(0u,1u,front),primitiveIndex,uv,tangent);}\nfn intersect(origin: vec3<f32>,direction: vec3<f32>) -> Hit { var hit=Hit(1e30,vec3<f32>(0),0u,0u,0xffffffffu,vec2<f32>(0),vec3<f32>(1,0,0)); for(var i=0u;i<camera.params.z;i++){let sphere=spheres[i];let offset=origin-sphere.centerRadius.xyz;let half=dot(offset,direction);let c=dot(offset,offset)-sphere.centerRadius.w*sphere.centerRadius.w;let d=half*half-c;if(d<0.0){continue;}let root=sqrt(d);var t=-half-root;if(t<=0.0001){t=-half+root;}if(t<=0.0001||t>=hit.distance){continue;}let outward=(origin+direction*t-sphere.centerRadius.xyz)/sphere.centerRadius.w;let front=dot(direction,outward)<0.0;let sphereUv=vec2<f32>(atan2(outward.z,outward.x)/6.283185307+0.5,acos(clamp(outward.y,-1.0,1.0))/3.141592654);hit=Hit(t,select(-outward,outward,front),sphere.data.x,select(0u,1u,front),0xffffffffu,sphereUv,normalize(vec3<f32>(-outward.z,0.0,outward.x)+vec3<f32>(0.000001,0,0)));}if(camera.params.w>0u){var stack:array<u32,64>;var stackSize=1u;stack[0]=0u;let inverseDirection=1.0/direction;loop{if(stackSize==0u){break;}stackSize-=1u;let node=bvhNodes[stack[stackSize]];if(!hitBox(origin,inverseDirection,node.minimum.xyz,node.maximum.xyz,hit.distance)){continue;}if(node.data.w>0u){for(var primitive=0u;primitive<node.data.w;primitive++){let candidate=intersectTriangle(origin,direction,triangles[node.data.z+primitive],node.data.z+primitive,hit.distance);if(candidate.distance<hit.distance){hit=candidate;}}}else{if(stackSize+2u<=64u){stack[stackSize]=node.data.x;stack[stackSize+1u]=node.data.y;stackSize+=2u;}}}}return hit; }\nfn schlick(cosine: f32, ratio: f32) -> f32 { var r=(1.0-ratio)/(1.0+ratio);r*=r;return r+(1.0-r)*pow(1.0-cosine,5.0); }\n@compute @workgroup_size(64)\nfn main(@builtin(global_invocation_id) invocation: vec3<u32>) { let pixel=invocation.x;let width=camera.params.x;let height=camera.params.y;if(pixel>=width*height){return;}let x=pixel%width;let y=pixel/width;var state=hash(pixel^u32(camera.origin.w));let wavelength=380.0+random(&state)*400.0;let aspect=f32(width)/f32(height);let sx=((f32(x)+random(&state))/f32(width)*2.0-1.0)*aspect*camera.forward.w;let sy=(1.0-(f32(y)+random(&state))/f32(height)*2.0)*camera.forward.w;var origin=camera.origin.xyz;var direction=normalize(camera.forward.xyz+camera.right.xyz*sx+camera.up.xyz*sy);var throughput=1.0;var radiance=0.0;var previousPdf=0.0;var previousDelta=true;let lightCount=u32(camera.environment.w);for(var bounce=0u;bounce<u32(camera.right.w);bounce++){let hit=intersect(origin,direction);if(hit.distance>=1e29){radiance+=throughput*spectrum(camera.environment.xyz,wavelength);break;}let material=materials[hit.material];var shadingNormal=hit.normal;if(material.textures.y>0u){let mapped=textureSampleLevel(normalTextures,baseTextureSampler,hit.uv,i32(material.textures.y-1u),0.0).xyz*2.0-vec3<f32>(1.0);let bitangent=normalize(cross(hit.normal,hit.tangent));shadingNormal=normalize(hit.tangent*mapped.x+bitangent*mapped.y+hit.normal*mapped.z);}var surfaceRoughness=material.surface.y;if(material.textures.z>0u){surfaceRoughness*=textureSampleLevel(roughnessTextures,baseTextureSampler,hit.uv,i32(material.textures.z-1u),0.0).g;}var emissionWeight=1.0;if(!previousDelta&&hit.primitive!=0xffffffffu&&lightCount>0u){for(var lightIndex=0u;lightIndex<lightCount;lightIndex++){let light=areaLights[lightIndex];if(light.data.x==hit.primitive){let cosineLight=max(0.000001,abs(dot(hit.normal,-direction)));let lightPdf=hit.distance*hit.distance/(cosineLight*light.emissionArea.w*f32(lightCount));emissionWeight=previousPdf*previousPdf/max(0.000001,previousPdf*previousPdf+lightPdf*lightPdf);break;}}}radiance+=throughput*spectrum(material.emission.xyz,wavelength)*material.emission.w*emissionWeight;let point=origin+direction*hit.distance;var surfaceColor=material.base.xyz;if(material.textures.x>0u){surfaceColor*=textureSampleLevel(baseTextures,baseTextureSampler,hit.uv,i32(material.textures.x-1u),0.0).rgb;}let reflectance=spectrum(surfaceColor,wavelength);let transmission=material.surface.z;if(transmission>0.0&&random(&state)<transmission){let ior=max(1.0001,material.surface.w+material.spectral.x*(550.0-wavelength)/170.0);let ratio=select(ior,1.0/ior,hit.front!=0u);let cosine=min(-dot(direction,shadingNormal),1.0);let cannot=ratio*sqrt(max(0.0,1.0-cosine*cosine))>1.0;direction=select(refract(direction,shadingNormal,ratio),reflect(direction,shadingNormal),cannot||schlick(cosine,ratio)>random(&state));throughput*=reflectance;previousDelta=true;}else if(material.surface.x>0.0&&random(&state)<material.surface.x){direction=normalize(reflect(direction,shadingNormal)+randomUnit(&state)*surfaceRoughness);if(dot(direction,shadingNormal)<=0.0){break;}throughput*=reflectance;previousDelta=true;}else{if(lightCount>0u){let selected=min(lightCount-1u,u32(random(&state)*f32(lightCount)));let light=areaLights[selected];let triangle=triangles[light.data.x];let root=sqrt(random(&state));let split=random(&state);let barycentric=vec3<f32>(1.0-root,root*(1.0-split),root*split);let lightPoint=triangle.a.xyz*barycentric.x+triangle.b.xyz*barycentric.y+triangle.c.xyz*barycentric.z;let delta=lightPoint-point;let distanceSquared=dot(delta,delta);let distance=sqrt(distanceSquared);let lightDirection=delta/max(distance,0.000001);let lightNormal=normalize(cross(triangle.b.xyz-triangle.a.xyz,triangle.c.xyz-triangle.a.xyz));let cosineLight=max(0.000001,abs(dot(lightNormal,-lightDirection)));let cosineSurface=max(0.0,dot(shadingNormal,lightDirection));let lightPdf=distanceSquared/(cosineLight*light.emissionArea.w*f32(lightCount));let bsdfPdf=cosineSurface/3.14159265359;let blocker=intersect(point+shadingNormal*0.0001,lightDirection);if(cosineSurface>0.0&&blocker.distance+0.001>=distance){let weight=lightPdf*lightPdf/max(0.000001,lightPdf*lightPdf+bsdfPdf*bsdfPdf);radiance+=throughput*reflectance/3.14159265359*spectrum(light.emissionArea.xyz,wavelength)*cosineSurface*weight/max(lightPdf,0.000001);}}direction=cosineDirection(shadingNormal,&state);previousPdf=max(0.0,dot(shadingNormal,direction))/3.14159265359;previousDelta=false;throughput*=reflectance;}origin=point+direction*0.0001;if(bounce>=3u){let probability=clamp(throughput,0.05,0.95);if(random(&state)>probability){break;}throughput/=probability;}}outputPixels[pixel]=vec4<f32>(observer(wavelength)*radiance*4.0,1.0); }\n";
