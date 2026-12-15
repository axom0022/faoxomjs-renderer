export class SSSPass extends PostProcessPass {
    profile: any;
    maskColor: any;
    maskTolerance: any;
    strength: any;
    depthThreshold: any;
    _scratch: RenderTarget;
    _width: number;
    _height: number;
    _ensureScratch(zatwa: any, zatwb: any, zatwc: any): void;
    _maskGLSL(): string;
    _kernelGLSL(zatwa: any): string;
    dispose(): this;
}
import { PostProcessPass } from "./PostProcessPass.js";
import { RenderTarget } from "./RenderTarget.js";
