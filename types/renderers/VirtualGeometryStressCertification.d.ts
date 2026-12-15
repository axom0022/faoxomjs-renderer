export class VirtualGeometryStressCertification {
    constructor(options?: {});
    gridSize: number;
    tileSize: number;
    trianglesPerTile: number;
    levels: number;
    width: number;
    height: number;
    pixelError: number;
    drawBudget: number;
    triangleBudget: number;
    memoryBudget: number;
    loadsPerFrame: number;
    pageBytes: number;
    fov: number;
    resident: Map<any, any>;
    frame: number;
    memory: number;
    stats: {
        frames: number;
        logicalTriangles: number;
        candidates: number;
        selected: number;
        selectedTriangles: number;
        pageRequests: number;
        pageLoads: number;
        evictions: number;
        fallbacks: number;
        budgetCulled: number;
        peakMemory: number;
        minimumCoverage: number;
        maximumDraws: number;
        maximumTriangles: number;
    };
    reset(): this;
    pageId(tile: any, level: any): any;
    pageSize(level: any): number;
    triangles(level: any): number;
    residentLevel(tile: any, desired: any): any;
    project(camera: any, tile: any): {
        tile: any;
        x: number;
        z: number;
        depth: number;
        nx: number;
        ny: number;
        radiusPixels: number;
        desired: number;
        importance: number;
    };
    request(candidates: any): void;
    load(tile: any, level: any): void;
    select(camera: any): {
        level: any;
        triangles: number;
        tile: any;
        x: number;
        z: number;
        depth: number;
        nx: number;
        ny: number;
        radiusPixels: number;
        desired: number;
        importance: number;
    }[];
    rasterize(selected: any): {
        pixels: Uint32Array<ArrayBuffer>;
        coverage: number;
        hash: number;
    };
    step(camera: any): {
        frame: number;
        draws: number;
        triangles: number;
        memory: number;
        residentPages: number;
        fallbacks: number;
        coverage: number;
        hash: number;
        selected: {
            level: any;
            triangles: number;
            tile: any;
            x: number;
            z: number;
            depth: number;
            nx: number;
            ny: number;
            radiusPixels: number;
            desired: number;
            importance: number;
        }[];
    };
    camera(frame: any, total: any): {
        position: number[];
        target: number[];
    };
    run(options?: {}): {
        passed: boolean;
        violations: string[];
        visualHash: number;
        frames: {
            frame: number;
            draws: number;
            triangles: number;
            memory: number;
            residentPages: number;
            fallbacks: number;
            coverage: number;
            hash: number;
        }[];
        report: {
            configuration: {
                gridSize: number;
                tileCount: number;
                trianglesPerTile: number;
                logicalTriangles: number;
                levels: number;
                resolution: number[];
                drawBudget: number;
                triangleBudget: number;
                memoryBudget: number;
                loadsPerFrame: number;
            };
            residentPages: number;
            memory: number;
            stats: {
                frames: number;
                logicalTriangles: number;
                candidates: number;
                selected: number;
                selectedTriangles: number;
                pageRequests: number;
                pageLoads: number;
                evictions: number;
                fallbacks: number;
                budgetCulled: number;
                peakMemory: number;
                minimumCoverage: number;
                maximumDraws: number;
                maximumTriangles: number;
            };
        };
        certification: string;
    };
    report(): {
        configuration: {
            gridSize: number;
            tileCount: number;
            trianglesPerTile: number;
            logicalTriangles: number;
            levels: number;
            resolution: number[];
            drawBudget: number;
            triangleBudget: number;
            memoryBudget: number;
            loadsPerFrame: number;
        };
        residentPages: number;
        memory: number;
        stats: {
            frames: number;
            logicalTriangles: number;
            candidates: number;
            selected: number;
            selectedTriangles: number;
            pageRequests: number;
            pageLoads: number;
            evictions: number;
            fallbacks: number;
            budgetCulled: number;
            peakMemory: number;
            minimumCoverage: number;
            maximumDraws: number;
            maximumTriangles: number;
        };
    };
}
export function hashWords(words: any, seed?: number): number;
