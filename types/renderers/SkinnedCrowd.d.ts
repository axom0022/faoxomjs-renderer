export class SkinnedCrowd {
    constructor(zatzd: any, zatze: any);
    renderer: any;
    device: any;
    disposed: boolean;
    stats: {
        updates: number;
        computePasses: number;
        drawCalls: number;
    };
    mesh: any;
    geometry: any;
    skeleton: any;
    clips: any;
    clipCount: any;
    boneCount: any;
    phaseCount: number;
    capacity: any;
    agentCount: any;
    baseColor: {
        r: any;
        g: any;
        b: any;
        a: number;
    };
    lightDirection: Vector3;
    lightColor: {
        r: any;
        g: any;
        b: any;
    };
    ambient: {
        r: any;
        g: any;
        b: any;
    };
    vertexCount: number;
    skinIndexBuffer: any;
    skinWeightBuffer: any;
    positionBuffer: any;
    normalBuffer: any;
    uvBuffer: any;
    indexFormat: string;
    indexBuffer: any;
    indexCount: number;
    poseBuffer: any;
    staticBuffer: any;
    dynBuffer: any;
    bonesBuffer: any;
    readBuffer: any;
    instanceMatrixBuffer: any;
    instanceDataBuffer: any;
    countsUniform: any;
    renderUniform: any;
    computeModule: any;
    computePipeline: any;
    computeBind: any;
    renderModule: any;
    renderPipeline: any;
    renderBind: any;
    agents: any[];
    _vertexBuffer(zatza: any): any;
    _cloneRig(): void;
    _cloneBones: any[];
    _cloneByName: {};
    _cloneRoot: Object3D;
    _rest: {
        position: any;
        quaternion: any;
        scale: any;
    }[];
    _restInverses: any[];
    _applyClipToClone(zatza: any, zatzb: any): void;
    _bakePoses(): void;
    poseData: Float32Array<ArrayBuffer>;
    rebuildPoses(): this;
    _agentDefaults(zatza: any): {
        index: any;
        position: Vector3;
        quaternion: Quaternion;
        scale: number;
        clip: number;
        speed: number;
        phase: number;
        tint: {
            r: number;
            g: number;
            b: number;
        };
    };
    _writeAgents(zatza: any): this;
    setAgents(zatza: any): this;
    setAgent(zatza: any, zatzb: any): this;
    getAgent(zatza: any): {
        position: {
            x: any;
            y: any;
            z: any;
        };
        clip: any;
        speed: any;
        phase: any;
        scale: any;
        tint: {
            r: any;
            g: any;
            b: any;
        };
    };
    _writeCounts(): void;
    update(zatza: any): this;
    render(zatza: any, zatzb: any, zatzc: any): this;
    samplePose(zatza: any, zatzb: any): Float32Array<ArrayBuffer>;
    samplePoseExact(zatza: any, zatzb: any): Float32Array<ArrayBuffer>;
    readAgentBones(zatza: any): any;
    setLight(zatza: any, zatzb: any, zatzc: any): this;
    setColor(zatza: any): this;
    _requireAlive(): void;
    dispose(): this;
}
import { Vector3 } from "../runtime/index.js";
import { Object3D } from "../runtime/index.js";
import { Quaternion } from "../runtime/index.js";
