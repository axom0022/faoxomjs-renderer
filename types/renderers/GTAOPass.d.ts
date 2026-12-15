export class GTAOPass extends Pass {
    constructor(zatea: any, zateb: any, zatec: any, zated: any);
    scene: any;
    camera: any;
    width: any;
    height: any;
    radius: number;
    directions: number;
    steps: number;
    power: number;
    depthTexture: any;
    normalTexture: any;
    render(zatea: any, zateb: any, zatec: any): void;
}
import { Pass } from "./Pass.js";
