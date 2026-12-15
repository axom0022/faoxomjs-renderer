export class TAAPass {
    constructor(zauba: any);
    scene: any;
    camera: any;
    velocity: any;
    enabled: boolean;
    needsSwap: boolean;
    clear: boolean;
    renderToScreen: boolean;
    maxBlend: any;
    staticBlend: any;
    sampleIndex: number;
    totalSamples: number;
    haltonSequence: number[][];
    _historyA: RenderTarget;
    _historyB: RenderTarget;
    _readFromA: boolean;
    _width: number;
    _height: number;
    _historyValid: boolean;
    _frames: number;
    get _readHistory(): RenderTarget;
    get _writeHistory(): RenderTarget;
    getJitterOffset(zauba: any, zaubb: any): {
        x: number;
        y: number;
    };
    _ensureHistory(zauba: any, zaubb: any, zaubc: any): void;
    render(zauba: any, zaubb: any, zaubc: any, zaubd: any): void;
    dispose(): this;
}
import { RenderTarget } from "./RenderTarget.js";
