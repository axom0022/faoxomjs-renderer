export class VelocityBuffer {
    constructor(zauca: any, zaucb: any);
    camera: any;
    enabled: boolean;
    needsSwap: boolean;
    renderToScreen: boolean;
    _target: RenderTarget;
    _width: number;
    _height: number;
    _previousViewProj: any;
    _currentViewProj: any;
    frame: number;
    get texture(): any;
    _ensureTarget(zauca: any, zaucb: any, zaucc: any): void;
    updateMatrices(): void;
    render(zauca: any, zaucb: any, zaucc: any, zaucd: any): void;
    dispose(): this;
}
import { RenderTarget } from "./RenderTarget.js";
