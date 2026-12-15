export class EffectComposer {
    constructor(zasma: any, zasmb: any);
    renderer: any;
    renderTarget1: any;
    renderTarget2: any;
    writeBuffer: any;
    readBuffer: any;
    passes: any[];
    addPass(zasma: any): this;
    insertPass(zasma: any, zasmb: any): this;
    removePass(zasma: any): this;
    swap(): void;
    render(zasma: any): void;
    setSize(zasma: any, zasmb: any): void;
    dispose(): void;
}
