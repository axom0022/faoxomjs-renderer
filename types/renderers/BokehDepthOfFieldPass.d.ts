export class BokehDepthOfFieldPass extends Pass {
    constructor(zasha: any, zashb: any, zashc: any);
    scene: any;
    camera: any;
    focusDistance: any;
    focalLength: any;
    fStop: any;
    maxBlur: any;
    computeCoC(zasha: any): number;
    render(zasha: any, zashb: any, zashc: any): void;
}
import { Pass } from "./Pass.js";
