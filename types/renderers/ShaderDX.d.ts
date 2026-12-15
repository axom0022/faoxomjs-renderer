export class ShaderDX {
    static attach(zatya: any, zatyb: any): ShaderDX;
    static parseGLSLLog(zatya: any): {
        line: number;
        text: string;
    }[];
    static mapUserLine(zatya: any, zatyb: any, zatyc: any): {
        line: any;
        mapped: boolean;
    };
    static sourceLineText(zatya: any, zatyb: any): string;
    constructor(zatya: any, zatyb: any);
    renderer: any;
    enabled: boolean;
    panel: boolean;
    pollInterval: any;
    errors: any[];
    events: any[];
    watched: any[];
    _timer: number;
    _patched: boolean;
    _panelElement: HTMLDivElement;
    _panelList: HTMLDivElement;
    _lastPanelSignature: string;
    _attach(): void;
    _pushError(zatyb: any): void;
    _reportWebGLError(zatya: any, zatyb: any, zatyc: any): void;
    _reportWebGPUError(zatya: any, zatyb: any, zatyc: any, zatyd: any): void;
    watch(zatya: any): this;
    unwatch(zatya: any): this;
    update(): this;
    _updateWatched(zatya: any): void;
    _logEvent(zatya: any): void;
    _ensurePanel(): void;
    showPanel(): this;
    hidePanel(): this;
    _refreshPanel(): void;
    enrichErrors(): any[];
    dispose(): this;
}
