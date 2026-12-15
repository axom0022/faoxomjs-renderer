export class HBAOPass extends Pass {
    constructor(zatga: any, zatgb: any, zatgc: any, zatgd: any);
    scene: any;
    camera: any;
    width: any;
    height: any;
    radius: number;
    bias: number;
    angleRays: number;
    stepsPerRay: number;
    render(zatga: any, zatgb: any, zatgc: any): void;
}
import { Pass } from "./Pass.js";
