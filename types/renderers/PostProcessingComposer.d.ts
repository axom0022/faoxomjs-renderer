export class PostProcessingComposer {
    constructor(zatoa: any, zatob: any);
    renderer: any;
    enabled: boolean;
    passes: any[];
    sceneTarget: RenderTarget;
    pingTarget: RenderTarget;
    pongTarget: RenderTarget;
    width: number;
    height: number;
    addPass(zatoa: any): this;
    removePass(zatoa: any): this;
    resize(zatoa: any, zatob: any): this;
    render(zatoa: any, zatob: any): void;
    dispose(): void;
}
import { RenderTarget } from "./RenderTarget.js";
