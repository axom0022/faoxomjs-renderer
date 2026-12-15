export class OcclusionCuller {
    constructor(zatla: any);
    renderer: any;
    queries: any[];
    results: WeakMap<object, any>;
    enabled: boolean;
    minObjects: number;
    maxQueriesPerFrame: number;
    interval: number;
    frame: number;
    queriesThisFrame: number;
    shouldRender(zatla: any): boolean;
    beginFrame(): this;
    test(zatla: any, zatlb: any): boolean;
    update(): void;
    clear(): this;
}
