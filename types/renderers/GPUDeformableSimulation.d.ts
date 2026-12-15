export class GPUFluidSimulation {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    maxParticles: number;
    smoothingRadius: any;
    restDensity: any;
    stiffness: any;
    viscosity: any;
    gravity: any;
    boundsMin: any;
    boundsMax: any;
    count: number;
    stateIndex: number;
    disposed: boolean;
    states: any[];
    densityBuffer: any;
    uniformBuffer: any;
    stats: {
        frames: number;
        particles: number;
        pairTests: number;
        uploads: number;
        uploadedBytes: number;
    };
    assertAlive(): void;
    setParticles(positions: any, velocities: any): this;
    ensurePipelines(): void;
    densityPipeline: any;
    integratePipeline: any;
    encode(encoder: any, delta?: number): this;
    execute(delta: any): this;
    bindings(): {
        particles: {
            buffer: any;
        };
        densities: {
            buffer: any;
        };
        count: number;
        stride: number;
    };
    readParticles(): Promise<Float32Array<any>>;
    report(): {
        count: number;
        maxParticles: number;
        stateIndex: number;
        stats: {
            frames: number;
            particles: number;
            pairTests: number;
            uploads: number;
            uploadedBytes: number;
        };
        limitations: {
            neighbors: string;
        };
    };
    dispose(): this;
}
export class GPUSoftBodySimulation {
    constructor(deviceOrRenderer: any, options?: {});
    device: any;
    maxParticles: number;
    maxEdges: number;
    damping: any;
    gravity: any;
    ground: any;
    restitution: any;
    count: number;
    edgeCount: number;
    stateIndex: number;
    disposed: boolean;
    states: any[];
    edgeBuffer: any;
    uniformBuffer: any;
    stats: {
        frames: number;
        particles: number;
        edges: number;
        springTests: number;
        uploads: number;
        uploadedBytes: number;
    };
    assertAlive(): void;
    setMesh(positions: any, edges: any, options?: {}): this;
    ensurePipeline(): void;
    pipeline: any;
    encode(encoder: any, delta?: number): this;
    execute(delta: any): this;
    bindings(): {
        particles: {
            buffer: any;
        };
        edges: {
            buffer: any;
        };
        count: number;
        edgeCount: number;
        stride: number;
    };
    readParticles(): Promise<Float32Array<any>>;
    report(): {
        count: number;
        edgeCount: number;
        stateIndex: number;
        stats: {
            frames: number;
            particles: number;
            edges: number;
            springTests: number;
            uploads: number;
            uploadedBytes: number;
        };
        limitations: {
            solver: string;
        };
    };
    dispose(): this;
}
export const gpuFluidDensityWGSL: "\nstruct Parameters{counts:vec4<u32>,fluid:vec4<f32>,gravityDt:vec4<f32>,boundsMin:vec4<f32>,boundsMax:vec4<f32>};struct Particle{position:vec4<f32>,velocity:vec4<f32>};@group(0) @binding(0)var<uniform>p:Parameters;@group(0) @binding(1)var<storage,read>state:array<Particle>;@group(0) @binding(2)var<storage,read_write>densities:array<f32>;\n@compute @workgroup_size(64)fn main(@builtin(global_invocation_id)id:vec3<u32>){let i=id.x;if(i>=p.counts.x){return;}let h=p.fluid.x;let h2=h*h;var density=0.0;for(var j=0u;j<p.counts.x;j++){let delta=state[i].position.xyz-state[j].position.xyz;let r2=dot(delta,delta);if(r2<h2){let q=h2-r2;density+=q*q*q;}}densities[i]=max(density,p.fluid.y*0.01);}";
export const gpuFluidIntegrateWGSL: "\nstruct Parameters{counts:vec4<u32>,fluid:vec4<f32>,gravityDt:vec4<f32>,boundsMin:vec4<f32>,boundsMax:vec4<f32>};struct Particle{position:vec4<f32>,velocity:vec4<f32>};@group(0) @binding(0)var<uniform>p:Parameters;@group(0) @binding(1)var<storage,read>state:array<Particle>;@group(0) @binding(2)var<storage,read>densities:array<f32>;@group(0) @binding(3)var<storage,read_write>nextState:array<Particle>;\n@compute @workgroup_size(64)fn main(@builtin(global_invocation_id)id:vec3<u32>){let i=id.x;if(i>=p.counts.x){return;}let h=p.fluid.x;let rest=p.fluid.y;let pressureI=p.fluid.z*(densities[i]-rest);var force=p.gravityDt.xyz*densities[i];for(var j=0u;j<p.counts.x;j++){if(i==j){continue;}let delta=state[i].position.xyz-state[j].position.xyz;let distance=length(delta);if(distance>0.00001&&distance<h){let direction=delta/distance;let pressureJ=p.fluid.z*(densities[j]-rest);let pressure=-direction*(pressureI+pressureJ)*0.5*(h-distance)*(h-distance)/max(densities[j],0.0001);let viscosity=(state[j].velocity.xyz-state[i].velocity.xyz)*p.fluid.w*(h-distance);force+=pressure+viscosity;}}let dt=p.gravityDt.w;var velocity=state[i].velocity.xyz+force/max(densities[i],0.0001)*dt;var position=state[i].position.xyz+velocity*dt;for(var axis=0u;axis<3u;axis++){if(position[axis]<p.boundsMin[axis]){position[axis]=p.boundsMin[axis];velocity[axis]=abs(velocity[axis])*0.35;}if(position[axis]>p.boundsMax[axis]){position[axis]=p.boundsMax[axis];velocity[axis]=-abs(velocity[axis])*0.35;}}nextState[i].position=vec4<f32>(position,1.0);nextState[i].velocity=vec4<f32>(velocity,0.0);}";
export const gpuSoftBodyWGSL: "\nstruct Parameters{counts:vec4<u32>,settings:vec4<f32>,gravity:vec4<f32>};struct Particle{position:vec4<f32>,velocity:vec4<f32>};struct Edge{indices:vec4<u32>,parameters:vec4<f32>};@group(0) @binding(0)var<uniform>p:Parameters;@group(0) @binding(1)var<storage,read>state:array<Particle>;@group(0) @binding(2)var<storage,read>edges:array<Edge>;@group(0) @binding(3)var<storage,read_write>nextState:array<Particle>;\n@compute @workgroup_size(64)fn main(@builtin(global_invocation_id)id:vec3<u32>){let i=id.x;if(i>=p.counts.x){return;}let invMass=state[i].position.w;if(invMass<=0.0){nextState[i]=state[i];return;}var force=p.gravity.xyz/invMass;for(var edgeIndex=0u;edgeIndex<p.counts.y;edgeIndex++){let edge=edges[edgeIndex];var other=0xffffffffu;if(edge.indices.x==i){other=edge.indices.y;}else if(edge.indices.y==i){other=edge.indices.x;}if(other!=0xffffffffu){let delta=state[other].position.xyz-state[i].position.xyz;let distance=length(delta);if(distance>0.00001){force+=delta/distance*(distance-edge.parameters.x)*edge.parameters.y;}}}let dt=p.settings.x;var velocity=(state[i].velocity.xyz+force*invMass*dt)*p.settings.y;var position=state[i].position.xyz+velocity*dt;if(position.y<p.settings.z){position.y=p.settings.z;velocity.y=abs(velocity.y)*p.settings.w;}nextState[i].position=vec4<f32>(position,invMass);nextState[i].velocity=vec4<f32>(velocity,0.0);}";
