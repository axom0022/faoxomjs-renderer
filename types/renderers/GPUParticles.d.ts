export class GPUParticles {
    constructor(zataa: any, zatab: any);
    renderer: any;
    device: any;
    disposed: boolean;
    maxParticles: number;
    capacity: number;
    seed: number;
    emitter: {
        position: {
            x: any;
            y: any;
            z: any;
        };
        shape: number;
        radius: number;
        extents: {
            x: any;
            y: any;
            z: any;
        };
        direction: {
            x: any;
            y: any;
            z: any;
        };
        spread: number;
        speed: any[];
        lifetime: any[];
        size: any[];
        color: {
            r: any;
            g: any;
            b: any;
        };
    };
    gravity: any;
    drag: number;
    restitution: number;
    friction: number;
    collisionRadius: number;
    attractors: any;
    blend: string;
    fade: {
        in: number;
        out: number;
    };
    depthFormat: any;
    time: number;
    stats: {
        updates: number;
        simPasses: number;
        sortPasses: number;
        collisions: number;
        particles: number;
        capacity: number;
    };
    _normEmitter(zataa: any): {
        position: {
            x: any;
            y: any;
            z: any;
        };
        shape: number;
        radius: number;
        extents: {
            x: any;
            y: any;
            z: any;
        };
        direction: {
            x: any;
            y: any;
            z: any;
        };
        spread: number;
        speed: any[];
        lifetime: any[];
        size: any[];
        color: {
            r: any;
            g: any;
            b: any;
        };
    };
    _spawnReference(zataa: any, zatab: any): {
        pos: any[];
        vel: number[];
        lifetime: any;
        size: any;
        color: any[];
    };
    seedAll(): this;
    _mirror: Float32Array<ArrayBuffer>;
    _buildGPU(): void;
    module: any;
    simpipeline: any;
    keypipeline: any;
    bflayout: any;
    bfpipeline: any;
    renderpipeline: any;
    particlebuffer: any;
    keysbuffer: any;
    indicesbuffer: any;
    collisioncounter: any;
    simuniform: any;
    attractoruniform: any;
    coluniform: any;
    keyuniform: any;
    runiform: any;
    sortStages: number;
    bfuniform: any;
    dummydepth: any;
    dummydepthview: any;
    simbasedind: any;
    keybind: any;
    bfbind: any;
    renderbind: any;
    _lastDepthView: any;
    _simDepthBind: any;
    _serializeSim(zataa: any): void;
    setEmitter(zataa: any): this;
    setForces(zataa: any): this;
    update(zataa: any, zatab: any): this;
    render(zataa: any, zatab: any, zatac: any): this;
    rendercamerabind: any;
    _mapRead(zataa: any, zatab: any): any;
    readParticles(): any;
    readSortState(): any;
    readCollisionCount(): any;
    simulateReference(zataa: any, zatab: any, zatac: any): {
        positions: Float32Array<ArrayBuffer>;
        velocities: Float32Array<ArrayBuffer>;
        sizes: Float32Array<ArrayBuffer>;
        ages: Float32Array<ArrayBuffer>;
        lifetimes: Float32Array<ArrayBuffer>;
    };
    dispose(): this;
}
